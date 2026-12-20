/**
 * The visa check, as the rest of the bot sees it. Like src/checks/company, it imports nothing from the bot (logging
 * is passed in), so it can become its own service. Plan and rules: verification/visa/build-plan.md.
 */
import { HttpClient } from "../company/core/http.ts";
import { VisaService } from "./service.ts";
import { VISA_SOURCES } from "./sources.ts";
import type { VisaSource } from "./types.ts";

export { detectVisaCountry, findVisaCountry, VISA_CATALOG } from "./catalog.ts";
export { UnknownVisaCountryError, visaLookup, visaMode } from "./lookup.ts";
export type { VisaService } from "./service.ts";
export type { VisaCheckResult, VisaSource } from "./types.ts";

export const VISA_USER_AGENT = "BSAISL-Migration-Navigator/1.0 (BRAC IT; visa check for migrant workers)";

export interface VisaCheckerOptions {
  sources?: readonly VisaSource[];
  fetchFn?: typeof fetch;
  now?: () => Date;
  warn?: (details: Record<string, unknown>, message: string) => void;
}

export function createVisaChecker(opts: VisaCheckerOptions = {}): VisaService {
  const sources = opts.sources ?? VISA_SOURCES;
  const warn = opts.warn ?? (() => undefined);
  const http = new HttpClient(
    sources.map((s) => s.manifest),
    // The Malaysian page is slow: allow 15 s before "couldn't check".
    { userAgent: VISA_USER_AGENT, timeoutMs: 15_000, ...(opts.fetchFn ? { fetchFn: opts.fetchFn } : {}) },
  );
  return new VisaService({
    http,
    sources,
    ...(opts.now ? { now: opts.now } : {}),
    onUnmappedStatus: (sourceId, raw) => warn({ sourceId, raw }, "Visa check: unmapped status"),
    onSourceError: (sourceId, err) =>
      warn({ sourceId, error: (err as Error)?.message ?? String(err) }, "Visa check: a source failed"),
  });
}
