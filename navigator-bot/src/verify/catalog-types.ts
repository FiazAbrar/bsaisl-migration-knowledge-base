/**
 * What the employer check can do for each destination, including the ones no machine can search
 * (company-verification/automation-research.md). The API returns this guidance when there is no
 * automatic source, so a caller can always tell the person their next step.
 */
import type { Lang, NumberFormat } from "./types.ts";

/**
 * - automatic: a source in sources.ts searches it (when switched on);
 * - guided: the official search works for a person but not for a program (a CAPTCHA, a login the person
 *   has, or terms that forbid automation): the person checks it there, guided step by step;
 * - fallback: no usable public search: other ways to check (the embassy's labour wing, BMET);
 * - not_researched: nobody has looked yet.
 */
export type CheckMode = "automatic" | "guided" | "fallback" | "not_researched";

export interface OfficialCheck {
  /** Who runs it, e.g. "Ministry of Commerce (MOCI)". */
  authority: Record<Lang, string>;
  /**
   * The page the person opens, exactly as given in the research notes. Leave it out when the check is on a
   * paper, not a website (a QR code on a certificate): a link to a news page only confuses people.
   */
  url?: string;
  /**
   * Other web addresses this check's result can show (a QR code opens a page elsewhere). "gov.sa" also
   * accepts every address ending in .gov.sa. Used to tell an official page from a fake in a screenshot.
   */
  hosts?: string[];
  /** What to type or choose, in order. Short lines. */
  steps: Record<Lang, string[]>;
  /** What a good result looks like (status words to look for). */
  goodResult: Record<Lang, string>;
  /** Why a program can't do it ("CAPTCHA on every search"). */
  whyManual: Record<Lang, string>;
}

/** What the country's guide says a genuine work permit looks like, and how to have one checked. */
export interface WorkPermitRules {
  name: Record<Lang, string>;
  /** Longest validity from the day of issue, in months. */
  maxMonths: number;
  /** What can keep an older one valid, as a full sentence. */
  olderOk: Record<Lang, string>;
  /** Type codes (letters only) that brokers misuse, and what to know about each. */
  codes?: { code: string; text: Record<Lang, string> }[];
  /** How to have it checked, as full sentences. */
  check: Record<Lang, string>;
}

export interface CountryRules {
  /** Most hours a day the labour law allows for most jobs. */
  maxHoursPerDay?: number;
  /** Most hours a day for house (domestic) workers, when their rule differs. */
  domesticMaxHoursPerDay?: number;
  /** The government's maximum migration cost for this country, in taka, everything included. */
  feeCapBdt?: number;
  /** The law never lets the employer keep the worker's passport. */
  passportKeepingBanned?: boolean;
  /** The work permission an employer there gets for the worker (Italy's nulla osta). */
  workPermit?: WorkPermitRules;
  /** The fact ids behind these numbers (countries/<guide>/facts.csv). */
  facts: string[];
}

export interface CountryCatalogEntry {
  /** ISO 3166-1 alpha-2, lower case (same ids as sources.ts). */
  id: string;
  name: Record<Lang, string>;
  /** Words people type for it, in English, Bangla and Banglish. */
  aliases: string[];
  /** The knowledge-base guide, if any (countries/<slug>). */
  guide?: string;
  mode: CheckMode;
  /** For guided countries, and as a second check elsewhere. */
  official?: OfficialCheck[];
  /**
   * For guided countries: the company number people type (Saudi Arabia's 10-digit unified or CR number). It is
   * kept out of personal-number masking in a check for this country, and saved in the screenshot session so
   * the screenshot can be compared with it.
   */
  companyNumbers?: NumberFormat[];
  /**
   * The same number can belong to different companies here (the UAE: each licensing authority, mainland or
   * free zone, numbers its own licences). A screenshot with the same number then also needs the same name.
   */
  numbersNotUnique?: boolean;
  /**
   * The register's result shows no status word: a company is active unless an end date is shown (Russia's
   * EGRUL list). A screenshot with no status and no end date then counts as active.
   */
  activeWithoutStatus?: boolean;
  /** For fallback countries: what to do instead, short lines. */
  fallback?: Record<Lang, string[]>;
  /** Rules a job document can break, each cited in the country's knowledge-base guide. */
  rules?: CountryRules;
  /** Where the facts above come from (research file and section), for reviewers. */
  evidence: string;
  /** Date the facts were checked (YYYY-MM-DD). */
  checkedOn: string;
}
