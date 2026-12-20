/**
 * Runs a check: every enabled source for the country, then one verdict by fixed rules
 * (verification/company/build-plan.md, sections 1 and 6). The worst failure is a false "found and active",
 * so the rules are strict about what can produce it:
 *
 * - By number: the number must be in the register. If the person also typed a name, it must match the
 *   registered name closely (exact or a small spelling slip) to be "found". A different name is "couldn't
 *   confirm", never "found": a partly different one ("Orange Recruitment" for "ORANGE") is name_differs, a
 *   completely different one number_name_mismatch. Not a red flag, because people often type a brand name
 *   ("Dhiraagu" for DHIVEHI RAAJJEYGE GULHUN Plc); the answer shows the registered name to compare with the
 *   letter. Borrowing a real company's number is the classic fake-letter trick, so a name printed on a
 *   document (src/checks/documents/assess.ts) that differs completely is still a red flag there.
 * - By name only: "found" needs exactly one exact match among all the register's results. A near spelling,
 *   several matches, or results cut off after the first page → "couldn't confirm", asking for the number.
 * - Closed or distressed → red flag, checked before the name: a name mismatch never hides it. A valid number not in the register → red flag. A name not found →
 *   only "couldn't confirm" (trading names, sole traders, spelling).
 * - A source that fails makes the answer "couldn't check", never "not found". Failures aren't cached.
 */
import { TtlCache } from "./core/cache.ts";
import { withinLimit } from "./core/http.ts";
import { findNumber } from "./core/ids.ts";
import { bandRank, matchName, sameScript } from "./core/match.ts";
import { type CountryInfo, detectCountry, SOURCES, sourcesFor, supportedCountries } from "./sources.ts";
import type {
  Candidate,
  CheckRequest,
  CheckResult,
  HttpLike,
  RegisterStore,
  RegistryRecord,
  SearchResult,
  Source,
  SourceContext,
  SourceResult,
  VerdictReason,
} from "./types.ts";

const HIT_TTL_MS = 24 * 3600_000;
const MISS_TTL_MS = 3600_000;
const MAX_CANDIDATES = 5;
/** The most one register's search may take, all its requests together (see withinLimit). */
const SEARCH_LIMIT_MS = 25_000;

export interface VerifyOptions {
  http: HttpLike;
  sources?: readonly Source[];
  now?: () => Date;
  cache?: TtlCache<CheckResult>;
  /** Downloaded registers, for sources searched locally (Serbia, Mongolia). */
  store?: RegisterStore;
  /** A registry status value no manifest maps: the source needs updating. */
  onUnmappedStatus?: (sourceId: string, raw: string) => void;
  onSourceError?: (sourceId: string, err: unknown) => void;
  /** The most one register's search may take (default 25 s). */
  searchLimitMs?: number;
}

export class VerifyService {
  private readonly opts: VerifyOptions;
  private readonly sources: readonly Source[];
  private readonly cache: TtlCache<CheckResult>;
  private readonly now: () => Date;

  constructor(opts: VerifyOptions) {
    this.opts = opts;
    this.sources = opts.sources ?? SOURCES;
    this.cache = opts.cache ?? new TtlCache<CheckResult>();
    this.now = opts.now ?? (() => new Date());
  }

  sourcesFor(country: string): Source[] {
    return sourcesFor(country, this.sources);
  }

  /** Every source this checker knows, switched on or not (for the API's source list). */
  allSources(): readonly Source[] {
    return this.sources;
  }

  /** True while a source is paused after repeated outages (its circuit breaker is open). */
  isPaused(sourceId: string): boolean {
    const http = this.opts.http as HttpLike & { isOpen?: (id: string) => boolean };
    return http.isOpen?.(sourceId) ?? false;
  }

  /** Countries this checker can search. */
  countries(): CountryInfo[] {
    return supportedCountries(this.sources);
  }

  /** The searchable country named in a message, if any. */
  detectCountry(text: string): CountryInfo | undefined {
    return detectCountry(text, this.sources);
  }

  async check(request: CheckRequest): Promise<CheckResult> {
    const sources = this.sourcesFor(request.country);
    // The cache key uses the number in its canonical form ("380 129 866" = "380129866").
    const formats = sources.flatMap((s) => s.manifest.numberFormats);
    const number = request.number ? (findNumber(request.number, formats) ?? request.number) : "";
    const key = JSON.stringify([request.country, number, norm(request.nameLatin), norm(request.nameLocal)]);
    const cached = this.cache.get(key);
    if (cached) return cached;

    const results = await Promise.all(sources.map((s) => this.runSource(s, request)));
    const result = this.verdict(request, results);

    const failed = results.some((r) => r.outcome === "unavailable");
    if (!failed && result.verdict !== "cannot_check") {
      this.cache.set(key, result, result.chosen ? HIT_TTL_MS : MISS_TTL_MS);
    }
    return result;
  }

  private async runSource(source: Source, request: CheckRequest): Promise<SourceResult> {
    const m = source.manifest;
    const number =
      request.number && m.searchBy.number ? findNumber(request.number, m.numberFormats) : undefined;
    const name =
      (m.scripts.includes("local") ? request.nameLocal : undefined) ?? request.nameLatin ?? request.nameLocal;
    const searchedBy: "number" | "name" = number ? "number" : "name";
    if (!number && !(name && m.searchBy.name)) {
      return {
        sourceId: m.id,
        searchedBy,
        outcome: "unavailable",
        candidates: [],
        error: "nothing to search with",
      };
    }
    const ctx: SourceContext = {
      http: this.opts.http,
      now: this.now,
      onUnmappedStatus: (id, raw) => this.opts.onUnmappedStatus?.(id, raw),
      ...(this.opts.store ? { store: this.opts.store } : {}),
    };
    let found: SearchResult;
    try {
      found = await withinLimit(
        source.search(number ? { number } : { name: name as string }, ctx),
        this.opts.searchLimitMs ?? SEARCH_LIMIT_MS,
      );
    } catch (err) {
      this.opts.onSourceError?.(m.id, err);
      return { sourceId: m.id, searchedBy, outcome: "unavailable", candidates: [], error: errorText(err) };
    }
    const records = found.records;

    if (number) {
      const hits = records.filter((r) => r.id === number);
      const candidates: Candidate[] = hits.map((record) => ({
        record,
        band: "exact",
        score: 1,
        reasons: ["number_matches"],
      }));
      const top = hits[0];
      // A company that hid its details has no name to compare: its status decides (unknown). A name in
      // another alphabet can't be compared either (the person is then asked to compare it with their letter).
      const comparable =
        top?.name && name && [top.name, ...(top.formerNames ?? [])].some((n) => sameScript(name, n));
      const nameCheck = comparable && name && top ? bestNameMatch(name, top).band : undefined;
      return {
        sourceId: m.id,
        searchedBy,
        outcome: hits.length ? "match" : m.weakNumberMiss ? "none_by_number_weak" : "none_by_number",
        candidates: candidates.slice(0, MAX_CANDIDATES),
        ...(nameCheck ? { nameCheck } : {}),
      };
    }

    const candidates = records
      .map((record) => ({ record, ...bestNameMatch(name as string, record) }) satisfies Candidate)
      .filter((c) => c.band !== "none")
      .sort((a, b) => bandRank(b.band) - bandRank(a.band) || b.score - a.score)
      .slice(0, MAX_CANDIDATES);
    const truncated = found.total !== undefined && found.total > records.length;
    const exact = candidates.filter((c) => c.band === "exact");
    // Found by name only with one exact match among everything the register has for that name.
    const outcome =
      exact.length === 1 && !truncated ? "match" : candidates.length ? "possible" : "none_by_name";
    return { sourceId: m.id, searchedBy, outcome, candidates, ...(truncated ? { truncated } : {}) };
  }

  private verdict(request: CheckRequest, results: SourceResult[]): CheckResult {
    const base = { version: 1 as const, request, sources: results, checkedAt: this.now().toISOString() };
    const out = (
      verdict: CheckResult["verdict"],
      reason: VerdictReason,
      chosen?: Candidate,
    ): CheckResult => ({
      ...base,
      verdict,
      reason,
      ...(chosen ? { chosen } : {}),
    });

    if (results.length === 0) return out("cannot_check", "no_source");
    const match = results.find((r) => r.outcome === "match");
    if (match) {
      const chosen = match.candidates[0] as Candidate;
      // A closed or failing company is always said, whatever the name match: whoever's name is on the
      // letter, a number that leads to a closed company is a warning the person must see.
      if (chosen.record.status === "closed") return out("red_flag", "closed", chosen);
      if (chosen.record.status === "distressed") return out("red_flag", "distressed", chosen);
      if (match.searchedBy === "number" && match.nameCheck) {
        if (match.nameCheck === "none") return out("cannot_confirm", "number_name_mismatch", chosen);
        if (match.nameCheck === "possible") return out("cannot_confirm", "name_differs", chosen);
      }
      if (chosen.record.status === "unknown") return out("cannot_confirm", "status_unknown", chosen);
      return out("found_active", "active", chosen);
    }
    // Without a match, any failed source means we can't say more.
    if (results.some((r) => r.outcome === "unavailable")) return out("cannot_check", "source_unavailable");
    if (results.some((r) => r.outcome === "none_by_number")) return out("red_flag", "number_not_found");
    if (results.some((r) => r.outcome === "none_by_number_weak"))
      return out("cannot_confirm", "number_not_found_weak");
    const possible = results.find((r) => r.outcome === "possible");
    if (possible) {
      const close = possible.candidates.filter((c) => c.band === "exact" || c.band === "strong");
      if (close.length > 1 || possible.candidates[0]?.band === "exact")
        return out("cannot_confirm", "several_candidates");
      if (close.length === 1) return out("cannot_confirm", "similar_name");
      return out("cannot_confirm", "close_name_only");
    }
    return out("cannot_confirm", "name_not_found");
  }
}

/**
 * The record's best name match, trying its former names too (not acronyms: see the sources), and its Latin
 * spelling when the register writes names in another alphabet (Mongolia). Name searches only.
 */
function bestNameMatch(query: string, record: RegistryRecord) {
  let best = matchName(query, record.name);
  for (const former of [...(record.formerNames ?? []), ...(record.latinName ? [record.latinName] : [])]) {
    const m = matchName(query, former);
    if (bandRank(m.band) > bandRank(best.band)) best = m;
  }
  return best;
}

function norm(s: string | undefined): string {
  return (s ?? "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

function errorText(err: unknown): string {
  const e = err as { kind?: string; message?: string };
  return e.kind ?? e.message ?? "error";
}
