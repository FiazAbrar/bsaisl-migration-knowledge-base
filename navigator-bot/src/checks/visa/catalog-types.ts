/**
 * What the visa check can do for each destination (verification/visa/automation-status-2026-12-06.html),
 * including the ones no program can check. The answer always tells the person their next step.
 */
import type { Lang } from "./types.ts";

/**
 * - automatic: a source in src/checks/visa/sources.ts checks it (when its terms allow; until then, guided);
 * - guided: an official check works for a person but not for a program (a CAPTCHA, a login, terms): the
 *   person checks it there, step by step, and can send a screenshot for the bot to read;
 * - fallback: no official online check a worker can use: other ways to check.
 */
export type VisaCheckMode = "automatic" | "guided" | "fallback";

/** For the status page: what it would take to make the country automatic. */
export type AutomationPath = "free" | "permission" | "unknown" | "blocked" | "no_public_check";

export interface VisaOfficialCheck {
  id: string;
  /** Who runs it. */
  authority: Record<Lang, string>;
  /** The page the person opens, exactly as in the country guide. */
  url?: string;
  /** Other addresses its result can show on (a subdomain, a payment host). "gov.qa" accepts *.gov.qa. */
  hosts?: string[];
  /** Which visas or permits it covers. */
  covers: Record<Lang, string>;
  /** Before travel (from Bangladesh) or only once in the country. */
  when: "before_travel" | "after_arrival";
  /** What the person needs at hand. */
  needs: Record<Lang, string>;
  /** What to type or choose, in order. Short lines. */
  steps: Record<Lang, string[]>;
  /** What a good result looks like. */
  goodResult: Record<Lang, string>;
  /** What should stop the person from paying or flying. */
  badResult: Record<Lang, string>;
  /** What stops a program from using it. */
  barrier: "none" | "captcha" | "login" | "email_code" | "terms";
  whyManual: Record<Lang, string>;
  /** Fact ids in countries/<guide>/facts.csv. */
  facts: string[];
}

export interface VisaCatalogEntry {
  id: string;
  name: Record<Lang, string>;
  aliases: string[];
  guide: string;
  mode: VisaCheckMode;
  checks: VisaOfficialCheck[];
  /** Other ways to check, for every mode. */
  fallback: Record<Lang, string[]>;
  /** Visa tricks specific to this country, shown with every answer. */
  warnings: Record<Lang, string[]>;
  automation: { path: AutomationPath; next: Record<Lang, string> };
  facts: string[];
  /** Date the facts were checked (YYYY-MM-DD). */
  checkedOn: string;
}
