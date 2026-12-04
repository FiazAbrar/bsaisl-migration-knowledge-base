/**
 * Which sources exist, and which countries they cover. Adding a country: write its source file in
 * sources/, add it to SOURCES, and add the country to COUNTRIES (names people type, in English, Bangla and
 * Banglish). Checklist: company-verification/build-plan.md, section 8.
 */
import { frRne } from "./sources/fr-rne.ts";
import type { Lang, Source } from "./types.ts";

export const SOURCES: readonly Source[] = [frRne];

export interface CountryInfo {
  /** Country id used by the sources (ISO 3166-1 alpha-2, lower case). */
  id: string;
  name: Record<Lang, string>;
  /** Words people type for it. Bangla matched anywhere; Latin as whole words. */
  aliases: string[];
  /** The knowledge-base guide for it, if there is one. */
  guide?: string;
}

export const COUNTRIES: readonly CountryInfo[] = [
  { id: "fr", name: { en: "France", bn: "ফ্রান্স" }, aliases: ["france", "french", "paris", "ফ্রান্স", "ফ্রান্সে"] },
];

/**
 * Sources in use for one country (a country can have several: registers and labour lists): switched on,
 * terms reviewed, and automated access allowed by those terms.
 */
export function sourcesFor(country: string, sources: readonly Source[] = SOURCES): Source[] {
  return sources.filter(
    (s) =>
      s.manifest.country === country &&
      s.manifest.enabled &&
      Boolean(s.manifest.terms.reviewedOn) &&
      s.manifest.terms.automationAllowed,
  );
}

/** Countries with at least one enabled source. */
export function supportedCountries(sources: readonly Source[] = SOURCES): CountryInfo[] {
  return COUNTRIES.filter((c) => sourcesFor(c.id, sources).length > 0);
}

/** The supported country named in a message, if any. */
export function detectCountry(text: string, sources: readonly Source[] = SOURCES): CountryInfo | undefined {
  const lower = text.toLowerCase();
  return supportedCountries(sources).find((c) =>
    c.aliases.some((a) =>
      /[ঀ-৿]/.test(a) ? lower.includes(a) : new RegExp(`(^|[^\\p{L}])${a}([^\\p{L}]|$)`, "u").test(lower),
    ),
  );
}
