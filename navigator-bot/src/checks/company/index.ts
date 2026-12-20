/**
 * The employer check, as the rest of the bot sees it. Nothing else in src/checks/company is imported from outside,
 * and src/checks/company imports nothing from the bot (logging is passed in), so it can become its own service.
 * Plan and rules: verification/company/build-plan.md.
 */
import { HttpClient } from "./core/http.ts";
import { VerifyService } from "./service.ts";
import { SOURCES } from "./sources.ts";
import type { RegisterStore, Source } from "./types.ts";

export { renderResult } from "./answer.ts";
export { refreshBulk } from "./bulk.ts";
export { findNumber, numberSpans } from "./core/ids.ts";
export { isSearchableName } from "./core/match.ts";
export type { VerifyService } from "./service.ts";
export type { CountryInfo } from "./sources.ts";
export { detectCountry, SOURCES, supportedCountries } from "./sources.ts";
export type { CheckRequest, CheckResult, Lang, RegisterStore, Source } from "./types.ts";

export const USER_AGENT = "BSAISL-Migration-Navigator/1.0 (BRAC IT; employer check for migrant workers)";

export interface VerifierOptions {
  sources?: readonly Source[];
  fetchFn?: typeof fetch;
  /** Downloaded registers (Serbia, Mongolia); without it those sources answer "couldn't check". */
  store?: RegisterStore;
  /** Where warnings go (the bot passes its logger). */
  warn?: (details: Record<string, unknown>, message: string) => void;
}

export function createVerifier(opts: VerifierOptions = {}): VerifyService {
  const sources = opts.sources ?? SOURCES;
  const warn = opts.warn ?? (() => undefined);
  const http = new HttpClient(
    sources.map((s) => s.manifest),
    { userAgent: USER_AGENT, ...(opts.fetchFn ? { fetchFn: opts.fetchFn } : {}) },
  );
  return new VerifyService({
    http,
    sources,
    ...(opts.store ? { store: opts.store } : {}),
    onUnmappedStatus: (sourceId, raw) => warn({ sourceId, raw }, "Employer check: unmapped registry status"),
    onSourceError: (sourceId, err) =>
      warn({ sourceId, error: (err as Error)?.message ?? String(err) }, "Employer check: a source failed"),
  });
}
