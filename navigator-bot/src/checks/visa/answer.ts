/**
 * What the person is told about a visa, from fixed templates only. The AI never words a result. Text from an
 * official site is untrusted: it is stripped of Markdown and shortened before it is quoted.
 *
 * Every answer names the official check, links to it, gives the date, quotes the site's own status words,
 * and says what the check does not prove. It never says "safe" or "the job is real".
 */

import { bnIn, bnOf } from "../bangla.ts";
import { COMMON_FALLBACK } from "./catalog.ts";
import type { VisaCatalogEntry, VisaOfficialCheck } from "./catalog-types.ts";
import { STATUS_MEANING } from "./sources/my-imms.ts";
import { plain } from "./sources/read.ts";
import type { Lang, VisaCheckResult, VisaSourceManifest } from "./types.ts";

export const HELP: Record<Lang, string> = {
  en: "Probashi helpline 16135 (free from Bangladesh) or +880 9610102030 from abroad",
  bn: "প্রবাসী হেল্পলাইন 16135 (বাংলাদেশ থেকে বিনামূল্যে), বিদেশ থেকে +880 9610102030",
};

const T = {
  en: {
    valid: "**Found on the official check, with a valid status.**",
    pending: "**Found, but not decided yet: the application is still being processed.**",
    statusUnknown: "**Found, but I couldn't read its status.** Open the official page yourself to see it.",
    notFound:
      "**Warning: the official check found nothing for these details.** Check once that you typed them exactly as on the papers. If they are right, treat the visa as not genuine.",
    problem: "**Warning: the official check shows this visa or permit as rejected or cancelled.**",
    expired: "**Warning: the official check shows this visa or permit as expired.**",
    invalid: (need: string) => `I need these, exactly as on the papers: ${need}.`,
    unavailable:
      "**Couldn't check right now: the official site didn't answer.** Please try again later, or check yourself:",
    noSource: "**I can't check visas for this country automatically.**",
    status: "Status",
    type: "Type",
    employer: "Employer",
    occupation: "Job",
    validUntil: "Valid until",
    checked: (name: string, url: string, date: string) => `Checked on ${name} (${url}), ${date}.`,
    notProof:
      "This shows only what the official check holds. It doesn't prove the job is real: also match the employer, job and salary with your BMET permission letter and contract.",
    redNext: (help: string) =>
      `**Don't pay anyone and don't hand over your passport.** Contact BMET, the ${help}, or the Bangladesh embassy's labour wing.`,
    guided: (country: string) =>
      `${country}: only a person can use the official visa check. Check it yourself:`,
    notReady: (country: string) =>
      `${country}: the automatic check is built but not switched on yet. Check it yourself on the same official page:`,
    fallback: (country: string) =>
      `${country} has no official online visa check a worker can use. What you can do instead:`,
    notResearched: (country: string) =>
      `We haven't found an official online visa check for ${country} yet. What you can do instead:`,
    afterArrival: "Once you are in the country:",
    need: "You need:",
    good: "A good result:",
    bad: "Stop if:",
    why: "Why the bot can't check it for you:",
    also: "Also:",
    watch: "Watch out:",
    help: (h: string) => `Help: ${h}.`,
  },
  bn: {
    valid: "**সরকারি যাচাইয়ে পাওয়া গেছে, অবস্থা বৈধ।**",
    pending: "**পাওয়া গেছে, তবে এখনো সিদ্ধান্ত হয়নি: আবেদনের প্রক্রিয়া চলছে।**",
    statusUnknown: "**পাওয়া গেছে, তবে এর অবস্থা পড়তে পারিনি।** সরকারি পেজটি নিজে খুলে দেখুন।",
    notFound:
      "**সতর্কতা: এই তথ্য দিয়ে সরকারি যাচাইয়ে কিছুই পাওয়া যায়নি।** কাগজে যেভাবে আছে হুবহু সেভাবে লিখেছেন কি না একবার মিলিয়ে দেখুন। ঠিক থাকলে ভিসাটিকে আসল নয় বলে ধরে নিন।",
    problem: "**সতর্কতা: সরকারি যাচাইয়ে এই ভিসা বা পারমিট প্রত্যাখ্যাত বা বাতিল দেখাচ্ছে।**",
    expired: "**সতর্কতা: সরকারি যাচাইয়ে এই ভিসা বা পারমিটের মেয়াদ শেষ দেখাচ্ছে।**",
    invalid: (need: string) => `কাগজে যেভাবে আছে হুবহু সেভাবে এগুলো লাগবে: ${need}।`,
    unavailable: "**এখন যাচাই করা গেল না: সরকারি সাইট উত্তর দেয়নি।** পরে আবার চেষ্টা করুন, অথবা নিজে যাচাই করুন:",
    noSource: "**এই দেশের ভিসা স্বয়ংক্রিয়ভাবে যাচাই করতে পারি না।**",
    status: "অবস্থা",
    type: "ধরন",
    employer: "নিয়োগকর্তা",
    occupation: "কাজ",
    validUntil: "মেয়াদ",
    checked: (name: string, url: string, date: string) => `যাচাই করা হয়েছে: ${name} (${url}), ${date}।`,
    notProof:
      "এতে শুধু সরকারি যাচাইয়ে যা আছে তা দেখা যায়। চাকরি সত্যি কি না তা প্রমাণ হয় না: বিএমইটি অনুমতিপত্র ও চুক্তির সঙ্গে নিয়োগকর্তা, কাজ ও বেতনও মিলিয়ে নিন।",
    redNext: (help: string) =>
      `**কাউকে টাকা দেবেন না, পাসপোর্টও দেবেন না।** বিএমইটি, ${help}, অথবা বাংলাদেশ দূতাবাসের শ্রম উইংয়ে যোগাযোগ করুন।`,
    guided: (country: string) => `${country}: সরকারি ভিসা যাচাই শুধু মানুষ নিজে ব্যবহার করতে পারেন। নিজেই যাচাই করুন:`,
    notReady: (country: string) =>
      `${country}: স্বয়ংক্রিয় যাচাই তৈরি হয়েছে, কিন্তু এখনো চালু হয়নি। একই সরকারি পেজে নিজে যাচাই করুন:`,
    fallback: (country: string) =>
      `${bnIn(country)} কর্মী ব্যবহার করতে পারেন এমন কোনো সরকারি অনলাইন ভিসা যাচাই নেই। এর বদলে যা করতে পারেন:`,
    notResearched: (country: string) =>
      `${bnOf(country)} ভিসা যাচাইয়ের কোনো সরকারি অনলাইন ব্যবস্থা আমরা এখনো পাইনি। এর বদলে যা করতে পারেন:`,
    afterArrival: "দেশে পৌঁছানোর পর:",
    need: "যা লাগবে:",
    good: "ঠিক থাকলে যা দেখবেন:",
    bad: "থেমে যান যদি:",
    why: "কেন বট আপনার হয়ে যাচাই করতে পারে না:",
    also: "আরও:",
    watch: "সাবধান:",
    help: (h: string) => `সাহায্য: ${h}।`,
  },
};

const bullets = (lines: readonly string[]) => lines.map((l) => `• ${l}`).join("\n");

function checkText(c: VisaOfficialCheck, lang: Lang, withWhy: boolean): string {
  const t = T[lang];
  const steps = c.steps[lang].map((s, i) => `${i + 1}. ${s}`).join("\n");
  const lines = [
    `**${c.authority[lang]}**${c.url ? `: ${c.url}` : ""}`,
    `${t.need} ${c.needs[lang]}`,
    steps,
    `${t.good} ${c.goodResult[lang]}`,
    `${t.bad} ${c.badResult[lang]}`,
  ];
  if (withWhy) lines.push(`${t.why} ${c.whyManual[lang]}`);
  return lines.join("\n");
}

/** The official checks, before-travel ones first, each with steps, a good and a bad result. */
export function officialText(checks: readonly VisaOfficialCheck[], lang: Lang, withWhy: boolean): string {
  const before = checks.filter((c) => c.when === "before_travel");
  const after = checks.filter((c) => c.when === "after_arrival");
  const parts = before.map((c) => checkText(c, lang, withWhy));
  if (after.length)
    parts.push(`${T[lang].afterArrival}\n\n${after.map((c) => checkText(c, lang, withWhy)).join("\n\n")}`);
  return parts.join("\n\n");
}

/** What to do besides the official page, and the country's own warnings. */
export function adviceText(entry: VisaCatalogEntry, lang: Lang): string {
  const t = T[lang];
  const parts = [`${t.also}\n${bullets([...entry.fallback[lang], ...COMMON_FALLBACK[lang]])}`];
  if (entry.warnings[lang].length) parts.push(`${t.watch}\n${bullets(entry.warnings[lang])}`);
  return parts.join("\n\n");
}

export function guidedMessage(entry: VisaCatalogEntry, lang: Lang, notReady = false): string {
  const t = T[lang];
  const head = notReady ? t.notReady(entry.name[lang]) : t.guided(entry.name[lang]);
  return [
    head,
    officialText(entry.checks, lang, true),
    adviceText(entry, lang),
    t.notProof,
    t.help(HELP[lang]),
  ].join("\n\n");
}

export function fallbackMessage(entry: VisaCatalogEntry, lang: Lang): string {
  const t = T[lang];
  const parts = [
    `${t.fallback(entry.name[lang])}\n${bullets([...entry.fallback[lang], ...COMMON_FALLBACK[lang]])}`,
  ];
  if (entry.warnings[lang].length) parts.push(`${t.watch}\n${bullets(entry.warnings[lang])}`);
  parts.push(t.help(HELP[lang]));
  return parts.join("\n\n");
}

/** A country no visa check covers yet: say so at once, with what works for any visa (BMET's check). */
export function notCoveredMessage(country: string, lang: Lang): string {
  const t = T[lang];
  return [`${t.notResearched(country)}\n${bullets(COMMON_FALLBACK[lang])}`, t.help(HELP[lang])].join("\n\n");
}

/** The fields a source needs, as one line ("work permit number (…), first name, …"). */
export function fieldsText(manifest: VisaSourceManifest, lang: Lang): string {
  return manifest.fields.map((f) => f.label[lang]).join("; ");
}

export function renderVisaResult(
  result: VisaCheckResult,
  manifest: VisaSourceManifest | undefined,
  entry: VisaCatalogEntry,
  lang: Lang,
): string {
  const t = T[lang];
  const parts: string[] = [];
  const r = result.record;
  switch (result.reason) {
    case "valid":
      parts.push(t.valid);
      break;
    case "pending":
      parts.push(t.pending);
      break;
    case "status_unknown":
      parts.push(t.statusUnknown);
      break;
    case "not_found":
      parts.push(t.notFound);
      break;
    case "problem":
      parts.push(t.problem);
      break;
    case "expired":
      parts.push(t.expired);
      break;
    case "invalid_input":
      parts.push(t.invalid(manifest ? fieldsText(manifest, lang) : ""));
      break;
    case "source_unavailable":
      parts.push(`${t.unavailable}\n\n${officialText(entry.checks, lang, false)}`);
      break;
    default:
      parts.push(t.noSource);
  }
  if (r) {
    const raw = plain(r.statusRaw, 40) ?? "";
    const meaning = manifest?.id === "my-imms" ? STATUS_MEANING[raw]?.[lang] : undefined;
    const lines = [`${t.status}: ${raw}${meaning ? ` (${meaning})` : ""}`];
    const type = plain(r.documentType);
    const employer = plain(r.employer);
    const occupation = plain(r.occupation);
    if (type) lines.push(`${t.type}: ${type}`);
    if (employer) lines.push(`${t.employer}: ${employer}`);
    if (occupation) lines.push(`${t.occupation}: ${occupation}`);
    if (r.validUntil) lines.push(`${t.validUntil}: ${r.validUntil}`);
    parts.push(lines.join("\n"));
  }
  if (manifest && result.reason !== "invalid_input") {
    parts.push(t.checked(manifest.name[lang], manifest.publicUrl, result.checkedAt.slice(0, 10)));
    parts.push(manifest.coverage[lang]);
  }
  if (result.verdict === "red_flag") parts.push(t.redNext(HELP[lang]));
  if (result.verdict === "valid" || result.verdict === "cannot_confirm") parts.push(t.notProof);
  if (entry.warnings[lang].length && result.reason !== "invalid_input")
    parts.push(`${t.watch}\n${bullets(entry.warnings[lang])}`);
  return parts.join("\n\n");
}
