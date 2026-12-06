/**
 * One visa check for any covered destination, whatever can be done there (the API's core, and the chat's):
 * - automatic: a source is in use: check it and return the verdict;
 * - guided: only a person can use the official check (a CAPTCHA, a login, terms; or a source written but not
 *   switched on yet): "needs_your_step", with the page, what to type, and good and bad results;
 * - fallback: no official online check a worker can use: "cannot_check", with what to do instead.
 * Never says a visa or a job is safe; only what was checked and where.
 */
import { fallbackMessage, guidedMessage, renderVisaResult } from "./answer.ts";
import { findVisaCountry } from "./catalog.ts";
import type { VisaCatalogEntry, VisaCheckMode, VisaOfficialCheck } from "./catalog-types.ts";
import type { VisaService } from "./service.ts";
import type { Lang, VisaCheckResult, VisaReason, VisaVerdict } from "./types.ts";

export class UnknownVisaCountryError extends Error {
  constructor(country: string) {
    super(`Unknown country: ${country}`);
    this.name = "UnknownVisaCountryError";
  }
}

export interface VisaLookupRequest {
  /** Country id ("my"), English name or any alias people type ("মালয়েশিয়া"). */
  country: string;
  /** For automatic countries: the source's fields by id (see GET /api/v1/visa/countries, `fields`). */
  fields?: Record<string, string | undefined>;
}

export interface VisaLookupResponse {
  version: 1;
  country: { id: string; name: Record<Lang, string>; mode: VisaCheckMode };
  verdict: VisaVerdict;
  reason: VisaReason;
  result?: VisaCheckResult;
  /** The fields an automatic check needs, with where to find them. */
  fields: { id: string; label: Record<Lang, string>; where: Record<Lang, string> }[];
  official: VisaOfficialCheck[];
  fallback: string[];
  warnings: string[];
  /** A ready-made reply in the requested language (Markdown). */
  message: string;
  checkedAt: string;
}

/** What can be done for a country right now: automatic only while a source is in use. */
export function visaMode(entry: VisaCatalogEntry, service: VisaService): VisaCheckMode {
  if (service.sourcesFor(entry.id).length > 0) return "automatic";
  if (entry.mode === "automatic") return entry.checks.length > 0 ? "guided" : "fallback";
  return entry.mode;
}

export async function visaLookup(
  service: VisaService,
  catalog: readonly VisaCatalogEntry[],
  req: VisaLookupRequest,
  lang: Lang,
  now: () => Date = () => new Date(),
): Promise<VisaLookupResponse> {
  const entry = findVisaCountry(req.country, catalog);
  if (!entry) throw new UnknownVisaCountryError(req.country);
  const mode = visaMode(entry, service);
  const manifest = service.sourcesFor(entry.id)[0]?.manifest;
  const base = {
    version: 1 as const,
    country: { id: entry.id, name: entry.name, mode },
    fields: (manifest?.fields ?? []).map((f) => ({ id: f.id, label: f.label, where: f.where })),
    official: entry.checks,
    fallback: entry.fallback[lang],
    warnings: entry.warnings[lang],
  };

  if (mode === "automatic") {
    const result = await service.check(entry.id, req.fields ?? {});
    return {
      ...base,
      verdict: result.verdict,
      reason: result.reason,
      result,
      message: renderVisaResult(result, manifest, entry, lang),
      checkedAt: result.checkedAt,
    };
  }
  const checkedAt = now().toISOString();
  if (mode === "guided") {
    const notReady = entry.mode === "automatic";
    return {
      ...base,
      verdict: "needs_your_step",
      reason: notReady ? "source_not_ready" : "manual_check",
      message: guidedMessage(entry, lang, notReady),
      checkedAt,
    };
  }
  return {
    ...base,
    verdict: "cannot_check",
    reason: "no_source",
    message: fallbackMessage(entry, lang),
    checkedAt,
  };
}
