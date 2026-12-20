/**
 * Which sources exist, and which countries they cover. Adding a country: write its source file in
 * sources/, add it to SOURCES, and add the country to COUNTRIES (names people type, in English, Bangla and
 * Banglish). Checklist: verification/company/build-plan.md, section 8.
 */
import { CATALOG } from "./catalog.ts";
import { bnOcp } from "./sources/bn-ocp.ts";
import { byGrp } from "./sources/by-grp.ts";
import { cyDrcor } from "./sources/cy-drcor.ts";
import { fjRoc } from "./sources/fj-roc.ts";
import { frRne } from "./sources/fr-rne.ts";
import { gbSponsors } from "./sources/gb-sponsors.ts";
import { joCcd } from "./sources/jo-ccd.ts";
import { jpNta } from "./sources/jp-nta.ts";
import { khMoc } from "./sources/kh-moc.ts";
import { mnGasr } from "./sources/mn-gasr.ts";
import { mvMbr } from "./sources/mv-mbr.ts";
import { roAnaf } from "./sources/ro-anaf.ts";
import { rsApr } from "./sources/rs-apr.ts";
import { sgAcra } from "./sources/sg-acra.ts";
import type { Lang, Source } from "./types.ts";

export const SOURCES: readonly Source[] = [
  frRne,
  sgAcra,
  cyDrcor,
  mvMbr,
  khMoc,
  fjRoc,
  byGrp,
  roAnaf,
  rsApr,
  mnGasr,
  bnOcp,
  joCcd,
  gbSponsors,
  jpNta,
];

export interface CountryInfo {
  /** Country id used by the sources (ISO 3166-1 alpha-2, lower case). */
  id: string;
  name: Record<Lang, string>;
  /** Words people type for it. Bangla matched anywhere; Latin as whole words. */
  aliases: string[];
  /** The knowledge-base guide for it, if there is one. */
  guide?: string;
}

/** Every destination the checker knows (src/checks/company/catalog.ts); only those with a source in use are searched. */
export const COUNTRIES: readonly CountryInfo[] = CATALOG;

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
  // NFC evens out the two ways of writing য় (one code point, or য + nukta).
  const lower = text.normalize("NFC").toLowerCase();
  return supportedCountries(sources).find((c) =>
    c.aliases.some((alias) => {
      const a = alias.normalize("NFC").toLowerCase();
      return /[ঀ-৿]/.test(a)
        ? lower.includes(a)
        : new RegExp(`(^|[^\\p{L}])${a}([^\\p{L}]|$)`, "u").test(lower);
    }),
  );
}
