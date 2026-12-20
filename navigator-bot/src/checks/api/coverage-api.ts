/**
 * What can be checked where, both checks in one answer, so a caller learns before asking for anyone's details
 * whether a check is possible (the bot's chat does the same: src/checks/chat):
 *
 *   GET /api/v1/coverage                every destination either check knows
 *   GET /api/v1/coverage?country=qatar  one destination, by id, English name or any alias people type
 *
 * For each check: "automatic" (the bot searches the official site), "guided" (only a person can; they send a
 * screenshot), "fallback" (no official online check: what to do instead), "coming_soon" (built, not on yet),
 * or "none" (that check doesn't cover the country). Registered after the employer-check API, so the same keys
 * and limits apply.
 */
import type { Hono } from "hono";
import { namedCountry } from "../chat/countries.ts";
import { CATALOG } from "../company/catalog.ts";
import { effectiveMode } from "../company/lookup.ts";
import type { VerifyService } from "../company/service.ts";
import { VISA_CATALOG } from "../visa/catalog.ts";
import { visaMode } from "../visa/lookup.ts";
import type { VisaService } from "../visa/service.ts";
import { problem } from "./company-api.ts";

export interface CountryCoverage {
  id: string;
  name: { en: string; bn: string };
  company: string;
  visa: string;
}

/** Every destination either check knows, with what each can do there now. */
export function coverage(verifier: VerifyService, visa?: VisaService): CountryCoverage[] {
  const byName = new Map<string, CountryCoverage>();
  const entry = (id: string, name: { en: string; bn: string }) => {
    const key = name.en.toLowerCase();
    const found = byName.get(key) ?? { id, name, company: "none", visa: "none" };
    byName.set(key, found);
    return found;
  };
  for (const e of CATALOG) entry(e.id, e.name).company = effectiveMode(e, verifier);
  if (visa) for (const e of VISA_CATALOG) entry(e.id, e.name).visa = visaMode(e, visa);
  return [...byName.values()].sort((a, b) => a.name.en.localeCompare(b.name.en));
}

export function registerCoverageApi(app: Hono, opts: { verifier: VerifyService; visa?: VisaService }): void {
  app.get("/api/v1/coverage", (c) => {
    const all = coverage(opts.verifier, opts.visa);
    const asked = c.req.query("country")?.trim().slice(0, 60);
    if (!asked) return c.json({ version: 1, countries: all });
    const lower = asked.toLowerCase();
    const named = namedCountry(asked);
    const one =
      all.find((e) => e.id === lower || e.name.en.toLowerCase() === lower) ??
      (named ? all.find((e) => e.name.en === named.name.en) : undefined);
    if (one) return c.json({ version: 1, countries: [one] });
    // A destination the bot knows of (it has a guide) that neither check covers.
    if (named) return c.json({ version: 1, countries: [{ ...named, company: "none", visa: "none" }] });
    return problem(
      c,
      404,
      "Unknown country",
      "See GET /api/v1/coverage for the destinations either check knows.",
    );
  });
}
