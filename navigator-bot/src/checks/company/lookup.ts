/**
 * One employer check for any destination, whatever can be done there (the API's core, used by
 * src/checks/api/company-api.ts). The effective mode decides:
 * - automatic: a source is switched on: search it (service.check) and return the verdict;
 * - guided: the official search works for a person but not for a program: "needs_your_step", with the
 *   official page, what to type and what a good result looks like (plus any other advice for the country);
 * - fallback: no usable public search: "cannot_check", with what to do instead (and any official page,
 *   such as a register that covers only some companies);
 * - coming_soon: a source is written but not switched on yet (terms not cleared): the official page if
 *   there is one, else what to do meanwhile;
 * - not_researched: nobody has looked yet.
 * Never says a company or job is safe; only what was checked and where.
 */

import { bnIn, bnOf } from "../bangla.ts";
import { COMMON_FALLBACK } from "../visa/catalog.ts";
import { HELP, renderResult } from "./answer.ts";
import { BMET_LETTER } from "./catalog.ts";
import type { CheckMode, CountryCatalogEntry, OfficialCheck } from "./catalog-types.ts";
import { findNumber } from "./core/ids.ts";
import type { VerifyService } from "./service.ts";
import type { CheckResult, Lang, Verdict, VerdictReason } from "./types.ts";

export type LookupVerdict = Verdict | "needs_your_step";
export type LookupReason =
  | VerdictReason
  | "manual_check"
  | "not_researched"
  | "source_not_ready"
  | "invalid_number";
export type EffectiveMode = CheckMode | "coming_soon";

export interface LookupRequest {
  /** Country id ("sg"), English name or any alias people type ("সিঙ্গাপুর"). */
  country: string;
  number?: string;
  name?: string;
  /** The name in the country's own script, where a register searches in it. */
  nameLocal?: string;
}

export interface LookupResponse {
  version: 1;
  country: { id: string; name: Record<Lang, string>; mode: EffectiveMode };
  verdict: LookupVerdict;
  reason: LookupReason;
  /** The full result of an automatic search: every source searched, candidates and reasons. */
  result?: CheckResult;
  /** Official pages a person can open: the check itself in guided countries, a second check elsewhere. */
  official: OfficialCheck[];
  /** Other advice for the country (what to do instead, warnings such as a suspended route). */
  fallback: string[];
  /** A ready-made reply in the requested language (Markdown). */
  message: string;
  checkedAt: string;
}

export class UnknownCountryError extends Error {
  constructor(country: string) {
    super(`Unknown country: ${country}`);
    this.name = "UnknownCountryError";
  }
}

/** The catalogue entry for an id, a name or an alias ("sg", "Singapore", "সিঙ্গাপুর"). */
export function findCountry(
  input: string,
  catalog: readonly CountryCatalogEntry[],
): CountryCatalogEntry | undefined {
  // NFC also evens out the two ways of writing য় (one code point, or য + nukta).
  const norm = (s: string) => s.normalize("NFC").trim().toLowerCase();
  const q = norm(input);
  if (!q) return undefined;
  return catalog.find(
    (c) =>
      c.id === q || norm(c.name.en) === q || norm(c.name.bn) === q || c.aliases.some((a) => norm(a) === q),
  );
}

/** What can actually be done for a country right now: the same answer in /countries and /verify. */
export function effectiveMode(entry: CountryCatalogEntry, service: VerifyService): EffectiveMode {
  if (service.sourcesFor(entry.id).length > 0) return "automatic";
  return entry.mode === "automatic" ? "coming_soon" : entry.mode;
}

const T = {
  en: {
    guided: (country: string) =>
      `${country}: only a person can use the official company search. Check it yourself:`,
    secondCheck: "You can also check it yourself on the official page:",
    good: "A good result:",
    why: "Why we can't check it for you:",
    fallback: (country: string) =>
      `${country} has no public company search we can use. What you can do instead:`,
    comingSoon: (country: string) =>
      `An automatic check for ${country} is being set up and isn't on yet. Until then, ask the agency for the employer's registration number and a copy of its licence, and check that the employer's name and city match your BMET permission letter.`,
    notResearched: (country: string) =>
      `We haven't yet found how to check employers in ${country}. What you can do instead:`,
    askPapers: "Ask the agency for the employer's registration number and a copy of its licence.",
    invalidNumber: (labels: string) =>
      `This doesn't look like a valid registration number here (${labels}). Check it against the letter, or send the company's name instead.`,
    also: "Also:",
    noSafe:
      "This only shows whether the company is registered. It doesn't prove the job offer is real. Also check that the employer's name and city match your BMET permission letter.",
  },
  bn: {
    guided: (country: string) =>
      `${country}: সরকারি কোম্পানি খোঁজার ওয়েবসাইট শুধু মানুষ নিজে ব্যবহার করতে পারেন। নিজেই যাচাই করুন:`,
    secondCheck: "সরকারি পেজে নিজেও যাচাই করতে পারেন:",
    good: "ঠিক থাকলে যা দেখবেন:",
    why: "কেন আমরা যাচাই করে দিতে পারি না:",
    fallback: (country: string) =>
      `${bnIn(country)} কোম্পানি খোঁজার এমন কোনো সরকারি ওয়েবসাইট নেই যা আমরা ব্যবহার করতে পারি। এর বদলে যা করতে পারেন:`,
    comingSoon: (country: string) =>
      `${bnOf(country)} জন্য স্বয়ংক্রিয় যাচাই তৈরি হচ্ছে, এখনো চালু হয়নি। ততদিন এজেন্সির কাছে নিয়োগকর্তার নিবন্ধন নম্বর ও লাইসেন্সের কপি চান, আর আপনার BMET অনুমতিপত্রে নিয়োগকর্তার নাম ও শহর মিলিয়ে দেখুন।`,
    notResearched: (country: string) =>
      `${bnIn(country)} নিয়োগকর্তা কীভাবে যাচাই করা যায়, তা আমরা এখনো খুঁজে বের করিনি। এর বদলে যা করতে পারেন:`,
    askPapers: "এজেন্সির কাছে নিয়োগকর্তার নিবন্ধন নম্বর ও লাইসেন্সের কপি চান।",
    invalidNumber: (labels: string) =>
      `এটি এখানে সঠিক নিবন্ধন নম্বর মনে হচ্ছে না (${labels})। চিঠির সঙ্গে মিলিয়ে দেখুন, অথবা কোম্পানির নাম পাঠান।`,
    also: "আরও:",
    noSafe:
      "এতে শুধু দেখা যায় কোম্পানিটি নিবন্ধিত কি না। চাকরির প্রস্তাব সত্যি কি না, তা প্রমাণ হয় না। আপনার BMET অনুমতিপত্রে নিয়োগকর্তার নাম ও শহর মিলিয়ে দেখুন।",
  },
};

/**
 * A country the employer check doesn't cover: say so at once, with what to do instead. Only steps that work for any
 * destination: the agency's papers, BMET's permission letter, BMET's free visa check, not paying first, the helpline.
 * Not the embassy's labour wing: Bangladesh has one in some countries only.
 */
export function notCoveredMessage(country: string, lang: Lang): string {
  const t = T[lang];
  const steps = bullets([t.askPapers, BMET_LETTER[lang], ...COMMON_FALLBACK[lang]]);
  return `${t.notResearched(country)}\n${steps}\n\n${HELP_LINE[lang](HELP[lang])}`;
}

const HELP_LINE: Record<Lang, (help: string) => string> = {
  en: (help) => `Help: ${help}.`,
  bn: (help) => `সাহায্য: ${help}।`,
};

function officialText(checks: OfficialCheck[], lang: Lang, withWhy: boolean): string {
  const t = T[lang];
  return checks
    .map((c) => {
      const steps = c.steps[lang].map((s, i) => `${i + 1}. ${s}`).join("\n");
      const why = withWhy ? `\n${t.why} ${c.whyManual[lang]}` : "";
      return `**${c.authority[lang]}**${c.url ? `: ${c.url}` : ""}\n${steps}\n${t.good} ${c.goodResult[lang]}${why}`;
    })
    .join("\n\n");
}

const bullets = (lines: string[]) => lines.map((l) => `• ${l}`).join("\n");

export async function lookup(
  service: VerifyService,
  catalog: readonly CountryCatalogEntry[],
  req: LookupRequest,
  lang: Lang,
  now: () => Date = () => new Date(),
): Promise<LookupResponse> {
  const entry = findCountry(req.country, catalog);
  if (!entry) throw new UnknownCountryError(req.country);
  const t = T[lang];
  const countryName = entry.name[lang];
  const official = entry.official ?? [];
  const fallback = entry.fallback?.[lang] ?? [];
  const mode = effectiveMode(entry, service);
  const base = {
    version: 1 as const,
    country: { id: entry.id, name: entry.name, mode },
    official,
    fallback,
  };

  if (mode === "automatic") {
    const manifests = service.sourcesFor(entry.id).map((s) => s.manifest);
    // A number that no source accepts, with no name to fall back on: say so, instead of "register down".
    if (req.number && !req.name && !req.nameLocal) {
      const formats = manifests.flatMap((m) => (m.searchBy.number ? m.numberFormats : []));
      if (formats.length > 0 && !findNumber(req.number, formats)) {
        const labels = formats.map((f) => f.label[lang]).join(", ");
        return {
          ...base,
          verdict: "cannot_confirm",
          reason: "invalid_number",
          message: t.invalidNumber(labels),
          checkedAt: now().toISOString(),
        };
      }
    }
    const request = {
      country: entry.id,
      ...(req.number ? { number: req.number } : {}),
      ...(req.name ? { nameLatin: req.name } : {}),
      ...(req.nameLocal ? { nameLocal: req.nameLocal } : {}),
    };
    // Cached results are shared between callers: report this caller's own request.
    const result: CheckResult = { ...(await service.check(request)), request };
    let message = renderResult(result, manifests, lang);
    if (official.length > 0 && result.verdict !== "found_active")
      message += `\n\n${t.secondCheck}\n${officialText(official, lang, false)}`;
    if (fallback.length > 0 && result.verdict === "cannot_check")
      message += `\n\n${t.also}\n${bullets(fallback)}`;
    return {
      ...base,
      verdict: result.verdict,
      reason: result.reason,
      result,
      message,
      checkedAt: result.checkedAt,
    };
  }

  const checkedAt = now().toISOString();
  if (mode === "guided" && official.length > 0) {
    const extra = fallback.length > 0 ? `\n\n${t.also}\n${bullets(fallback)}` : "";
    const message = `${t.guided(countryName)}\n\n${officialText(official, lang, true)}${extra}\n\n${t.noSafe}`;
    return { ...base, verdict: "needs_your_step", reason: "manual_check", message, checkedAt };
  }
  if (mode === "coming_soon") {
    const message =
      official.length > 0
        ? `${t.comingSoon(countryName)}\n\n${t.secondCheck}\n${officialText(official, lang, false)}`
        : t.comingSoon(countryName);
    return { ...base, verdict: "cannot_check", reason: "source_not_ready", message, checkedAt };
  }
  if (mode === "not_researched") {
    return {
      ...base,
      verdict: "cannot_check",
      reason: "not_researched",
      message: t.notResearched(countryName),
      checkedAt,
    };
  }
  // Fallback (or guided with no page): what to do instead first, then any partial official page.
  const parts = [
    t.fallback(countryName),
    bullets(fallback.length > 0 ? fallback : [t.notResearched(countryName)]),
  ];
  if (official.length > 0) parts.push(`${t.secondCheck}\n${officialText(official, lang, true)}`);
  return { ...base, verdict: "cannot_check", reason: "no_source", message: parts.join("\n\n"), checkedAt };
}
