/**
 * The visa sources a program may use. Adding one: write its file in sources/, add it here, and set the
 * country's mode to "automatic" in catalog.ts (visa-verification/build-plan.md, "Adding a country").
 */
import { mvXpat } from "./sources/mv-xpat.ts";
import { myImms } from "./sources/my-imms.ts";
import type { VisaSource } from "./types.ts";

export const VISA_SOURCES: readonly VisaSource[] = [myImms, mvXpat];

/** Sources in use for a country: switched on, terms read, and automated use allowed by those terms. */
export function visaSourcesFor(country: string, sources: readonly VisaSource[] = VISA_SOURCES): VisaSource[] {
  return sources.filter(
    (s) =>
      s.manifest.country === country &&
      s.manifest.enabled &&
      Boolean(s.manifest.terms.reviewedOn) &&
      s.manifest.terms.automationAllowed,
  );
}
