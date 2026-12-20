/**
 * Runs one automatic visa check and decides the verdict by fixed rules. The worst failure is a false
 * "valid", so:
 * - "valid" needs the official site to find the permit or application AND show a status we know means
 *   issued or approved, AND no expiry date in the past;
 * - not found, rejected, cancelled or expired → red flag (the answer asks to check the typing once);
 * - being processed, deferred, or a status we can't read → couldn't confirm;
 * - a site that fails or changed → couldn't check, never "not found". Failures aren't cached.
 *
 * The person's details (permit number, first name, application number) go only to the official site. The
 * cache key is a SHA-256 hash of them, and nothing about them is logged.
 */
import { createHash } from "node:crypto";
import { TtlCache } from "../company/core/cache.ts";
import { withinLimit } from "../company/core/http.ts";
import type { HttpLike } from "../company/types.ts";
import { VISA_SOURCES, visaSourcesFor } from "./sources.ts";
import type { FieldSpec, VisaCheckResult, VisaReason, VisaSource, VisaVerdict } from "./types.ts";

const FOUND_TTL_MS = 30 * 60_000;
const MISS_TTL_MS = 10 * 60_000;
/** The most one official site's search may take, all its requests together (see withinLimit). */
const SEARCH_LIMIT_MS = 30_000;

export interface VisaServiceOptions {
  http: HttpLike;
  sources?: readonly VisaSource[];
  now?: () => Date;
  onUnmappedStatus?: (sourceId: string, raw: string) => void;
  onSourceError?: (sourceId: string, err: unknown) => void;
  /** The most one official site's search may take (default 30 s). */
  searchLimitMs?: number;
}

/** Every field normalised, or the ids of the ones missing or invalid. */
export function normaliseFields(
  specs: readonly FieldSpec[],
  raw: Record<string, string | undefined>,
): { ok: true; fields: Record<string, string> } | { ok: false; invalid: string[] } {
  const fields: Record<string, string> = {};
  const invalid: string[] = [];
  for (const spec of specs) {
    const value = raw[spec.id];
    const n = value ? spec.normalise(value) : undefined;
    if (n) fields[spec.id] = n;
    else invalid.push(spec.id);
  }
  return invalid.length ? { ok: false, invalid } : { ok: true, fields };
}

export class VisaService {
  private readonly opts: VisaServiceOptions;
  private readonly sources: readonly VisaSource[];
  private readonly now: () => Date;
  private readonly cache = new TtlCache<VisaCheckResult>();

  constructor(opts: VisaServiceOptions) {
    this.opts = opts;
    this.sources = opts.sources ?? VISA_SOURCES;
    this.now = opts.now ?? (() => new Date());
  }

  sourcesFor(country: string): VisaSource[] {
    return visaSourcesFor(country, this.sources);
  }

  /** Every source, switched on or not (for the API's source list). */
  allSources(): readonly VisaSource[] {
    return this.sources;
  }

  isPaused(sourceId: string): boolean {
    const http = this.opts.http as HttpLike & { isOpen?: (id: string) => boolean };
    return http.isOpen?.(sourceId) ?? false;
  }

  /** The fields to ask for in a country checked automatically (its first source in use). */
  fieldsFor(country: string): readonly FieldSpec[] {
    return this.sourcesFor(country)[0]?.manifest.fields ?? [];
  }

  async check(country: string, raw: Record<string, string | undefined>): Promise<VisaCheckResult> {
    const checkedAt = this.now().toISOString();
    const out = (verdict: VisaVerdict, reason: VisaReason, extra: Partial<VisaCheckResult> = {}) => ({
      version: 1 as const,
      country,
      verdict,
      reason,
      ...extra,
      checkedAt,
    });
    const source = this.sourcesFor(country)[0];
    if (!source) return out("cannot_check", "no_source");
    const m = source.manifest;
    const norm = normaliseFields(m.fields, raw);
    if (!norm.ok) return out("cannot_confirm", "invalid_input", { sourceId: m.id });

    const key = createHash("sha256")
      .update(JSON.stringify([m.id, m.version, norm.fields]))
      .digest("hex");
    const cached = this.cache.get(key);
    if (cached) return cached;

    let result: VisaCheckResult;
    try {
      const found = await withinLimit(
        source.search(norm.fields, {
          http: this.opts.http,
          now: this.now,
          onUnmappedStatus: (id, rawStatus) => this.opts.onUnmappedStatus?.(id, rawStatus),
        }),
        this.opts.searchLimitMs ?? SEARCH_LIMIT_MS,
      );
      const record = found.record;
      if (!found.found || !record) result = out("red_flag", "not_found", { sourceId: m.id });
      else if (record.status === "problem") result = out("red_flag", "problem", { sourceId: m.id, record });
      else if (record.validUntil && record.validUntil < checkedAt.slice(0, 10))
        result = out("red_flag", "expired", { sourceId: m.id, record });
      else if (record.status === "valid") result = out("valid", "valid", { sourceId: m.id, record });
      else if (record.status === "pending")
        result = out("cannot_confirm", "pending", { sourceId: m.id, record });
      else result = out("cannot_confirm", "status_unknown", { sourceId: m.id, record });
    } catch (err) {
      this.opts.onSourceError?.(m.id, err);
      const e = err as { kind?: string; message?: string };
      return out("cannot_check", "source_unavailable", { sourceId: m.id, error: e.kind ?? "error" });
    }
    this.cache.set(key, result, result.record ? FOUND_TTL_MS : MISS_TTL_MS);
    return result;
  }
}
