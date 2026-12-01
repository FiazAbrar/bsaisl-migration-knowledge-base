/**
 * Runs a check: every enabled source for the country, then one verdict by fixed rules
 * (company-verification/build-plan.md, sections 1 and 6).
 *
 * - A number is searched before a name. A number that is valid but not in the register is a red flag;
 *   a name that isn't found is only "couldn't confirm" (trading names, sole traders, spelling).
 * - A closed or distressed company, or a number whose company has a different name, is a red flag.
 * - Several close names (including the same name both active and closed) → the person must choose.
 * - A source that fails makes the answer "couldn't check", never "not found". Failures aren't cached.
 */
import { TtlCache } from "./core/cache.ts";
import { findNumber } from "./core/ids.ts";
import { bandRank, matchName } from "./core/match.ts";
import { type CountryInfo, detectCountry, SOURCES, sourcesFor, supportedCountries } from "./sources.ts";
import type {
  Candidate,
  CheckRequest,
  CheckResult,
  HttpLike,
  RegistryRecord,
  Source,
  SourceContext,
  SourceResult,
  VerdictReason,
} from "./types.ts";

const HIT_TTL_MS = 24 * 3600_000;
const MISS_TTL_MS = 3600_000;
const MAX_CANDIDATES = 5;

export interface VerifyOptions {
  http: HttpLike;
  sources?: readonly Source[];
  now?: () => Date;
  cache?: TtlCache<CheckResult>;
  /** A registry status value no manifest maps: the source needs updating. */
  onUnmappedStatus?: (sourceId: string, raw: string) => void;
  onSourceError?: (sourceId: string, err: unknown) => void;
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

  /** Countries this checker can search. */
  countries(): CountryInfo[] {
    return supportedCountries(this.sources);
  }

  /** The searchable country named in a message, if any. */
  detectCountry(text: string): CountryInfo | undefined {
    return detectCountry(text, this.sources);
  }

  async check(request: CheckRequest): Promise<CheckResult> {
    const key = JSON.stringify([
      request.country,
      request.number ?? "",
      norm(request.nameLatin),
      norm(request.nameLocal),
    ]);
    const cached = this.cache.get(key);
    if (cached) return cached;

    const sources = this.sourcesFor(request.country);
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
    };
    let records: RegistryRecord[];
    try {
      records = await source.search(number ? { number } : { name: name as string }, ctx);
    } catch (err) {
      this.opts.onSourceError?.(m.id, err);
      return { sourceId: m.id, searchedBy, outcome: "unavailable", candidates: [], error: errorText(err) };
    }

    if (number) {
      const hits = records.filter((r) => r.id === number);
      const candidates: Candidate[] = hits.map((record) => ({
        record,
        band: "exact",
        score: 1,
        reasons: ["number_matches"],
      }));
      const top = hits[0];
      const nameCheck = top && name ? bestNameMatch(name, top).band : undefined;
      return {
        sourceId: m.id,
        searchedBy,
        outcome: hits.length ? "match" : "none_by_number",
        candidates: candidates.slice(0, MAX_CANDIDATES),
        ...(nameCheck ? { nameCheck } : {}),
      };
    }

    const candidates = records
      .map((record) => {
        const match = bestNameMatch(name as string, record);
        return { record, ...match } satisfies Candidate;
      })
      .filter((c) => c.band !== "none")
      .sort((a, b) => bandRank(b.band) - bandRank(a.band) || b.score - a.score)
      .slice(0, MAX_CANDIDATES);
    const close = candidates.filter((c) => c.band === "exact" || c.band === "strong");
    const outcome = close.length === 1 ? "match" : candidates.length ? "possible" : "none_by_name";
    return { sourceId: m.id, searchedBy, outcome, candidates };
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
      if (match.searchedBy === "number" && match.nameCheck === "none") {
        return out("red_flag", "number_name_mismatch", chosen);
      }
      switch (chosen.record.status) {
        case "closed":
          return out("red_flag", "closed", chosen);
        case "distressed":
          return out("red_flag", "distressed", chosen);
        case "unknown":
          return out("cannot_confirm", "status_unknown", chosen);
        default:
          return out("found_active", "active", chosen);
      }
    }
    // Without a match, any failed source means we can't say more.
    if (results.some((r) => r.outcome === "unavailable")) return out("cannot_check", "source_unavailable");
    if (results.some((r) => r.outcome === "none_by_number")) return out("red_flag", "number_not_found");
    const possible = results.find((r) => r.outcome === "possible");
    if (possible) {
      const top = possible.candidates[0];
      const several = top && (top.band === "exact" || top.band === "strong");
      return out("cannot_confirm", several ? "several_candidates" : "close_name_only");
    }
    return out("cannot_confirm", "name_not_found");
  }
}

/** The record's best name match, trying its former names too. */
function bestNameMatch(query: string, record: RegistryRecord) {
  let best = matchName(query, record.name);
  for (const former of record.formerNames ?? []) {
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
