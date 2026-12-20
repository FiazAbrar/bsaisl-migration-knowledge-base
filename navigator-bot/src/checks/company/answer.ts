/**
 * What the person is told, from fixed templates only (build-plan.md section 6). The AI never words a check
 * result. Registry text (names, addresses) is untrusted data: Markdown and line breaks are stripped and it
 * is shortened before it goes into a message.
 *
 * Every answer names the register, links to it, gives the date, quotes the register's own status words, and
 * says what the check does not prove. It never says "safe" or "the job is real".
 */
import { BMET_COMPLAINT } from "../visa/catalog.ts";
import type { CheckResult, Lang, RegistryRecord, SourceManifest } from "./types.ts";

export const HELP: Record<Lang, string> = {
  en: "Probashi helpline 16135 (free from Bangladesh) or +880 9610102030 from abroad",
  bn: "প্রবাসী হেল্পলাইন 16135 (বাংলাদেশ থেকে বিনামূল্যে), বিদেশ থেকে +880 9610102030",
};

const T = {
  en: {
    found: "**Found in the official register, and active.**",
    closed: "**Warning: the register shows this company as closed.**",
    distressed: "**Warning: the register shows this company in liquidation or being closed.**",
    mismatch:
      "**Couldn't confirm: this number belongs to a company with a completely different name (below).** " +
      "If your job offer or BMET letter shows the name below, you may have typed a short or brand name. " +
      "If your papers show another name, don't pay: a real company's number on a letter with another name is a common trick.",
    numberNotFound: "**Warning: no company with this number is in the official register.**",
    numberNotFoundWeak: "**Couldn't confirm: this number wasn't found, but here that isn't proof.**",
    nameNotFound: "**Couldn't confirm: no company with this name was found in the register.**",
    several: "**Couldn't confirm: several companies have this or a very similar name.**",
    closeOnly: "**Couldn't confirm: only companies with similar names were found.**",
    statusUnknown: "**Couldn't confirm: the register doesn't show this company's status.**",
    nameDiffers:
      "**Couldn't confirm: this number is in the register, but under a different name from the one you sent.** " +
      "A real company's number on a letter with another name is a common trick. Compare the name below with your letter, word for word.",
    similar:
      "**Couldn't confirm: a company with a very similar name is in the register**, but not exactly the name you sent.",
    numberOnly: (name: string) =>
      `Check that the name on your job offer and BMET letter is exactly “${name}”. If it is different, this number may have been borrowed from a real company.`,
    unavailable:
      "**Couldn't check right now: the register didn't answer.** Please try again later, or check yourself:",
    noSource: "**I can't check companies in this country automatically yet.**",
    name: "Name",
    englishName: "Registered English name",
    number: "Number",
    status: "Status in the register",
    address: "Address",
    since: "Registered since",
    which: "Possible matches:",
    sendNumber: "Send the company's registration number (ask the agency for it) to check the right one.",
    notProof:
      "This only shows whether the company is in the register. It does not prove the job offer is real. " +
      "Also check the BMET permission letter for your job: the employer's name, number and city must match.",
    redFlagSteps: (help: string) =>
      `**Don't pay anyone and don't hand over your passport until this is cleared up.** Ask the agency to explain. ${BMET_COMPLAINT.en} Help: the ${help}.`,
    register: (name: string, url: string, date: string) => `Register: ${name} – ${url} (checked ${date})`,
  },
  bn: {
    found: "**সরকারি নিবন্ধন তালিকায় পাওয়া গেছে, এবং কোম্পানিটি চালু আছে।**",
    closed: "**সতর্কতা: নিবন্ধন তালিকায় কোম্পানিটি বন্ধ দেখাচ্ছে।**",
    distressed: "**সতর্কতা: নিবন্ধন তালিকায় কোম্পানিটি অবসায়ন বা বন্ধের প্রক্রিয়ায় দেখাচ্ছে।**",
    mismatch:
      "**নিশ্চিত করা গেল না: এই নম্বরটি সম্পূর্ণ ভিন্ন নামের একটি কোম্পানির (নিচে দেখুন)।** " +
      "আপনার চাকরির প্রস্তাব বা বিএমইটি চিঠিতে নিচের নামটিই থাকলে হয়তো আপনি কোম্পানির ছোট নাম বা ব্র্যান্ড নাম লিখেছেন। " +
      "কাগজে অন্য নাম থাকলে টাকা দেবেন না: আসল কোম্পানির নম্বর অন্য নামের চিঠিতে বসানো একটি পরিচিত প্রতারণা।",
    numberNotFound: "**সতর্কতা: সরকারি নিবন্ধন তালিকায় এই নম্বরের কোনো কোম্পানি নেই।**",
    numberNotFoundWeak: "**নিশ্চিত করা গেল না: নম্বরটি পাওয়া যায়নি, তবে এখানে তা প্রমাণ নয়।**",
    nameNotFound: "**নিশ্চিত করা গেল না: এই নামের কোনো কোম্পানি নিবন্ধন তালিকায় পাওয়া যায়নি।**",
    several: "**নিশ্চিত করা গেল না: এই নামে বা খুব কাছাকাছি নামে একাধিক কোম্পানি আছে।**",
    closeOnly: "**নিশ্চিত করা গেল না: শুধু কাছাকাছি নামের কোম্পানি পাওয়া গেছে।**",
    statusUnknown: "**নিশ্চিত করা গেল না: নিবন্ধন তালিকায় কোম্পানিটির অবস্থা দেখানো নেই।**",
    nameDiffers:
      "**নিশ্চিত করা গেল না: এই নম্বরটি নিবন্ধন তালিকায় আছে, কিন্তু আপনার পাঠানো নামের চেয়ে ভিন্ন নামে।** " +
      "আসল কোম্পানির নম্বর অন্য নামের চিঠিতে বসানো একটি পরিচিত প্রতারণা। নিচের নামটি আপনার চিঠির সঙ্গে প্রতিটি শব্দ মিলিয়ে দেখুন।",
    similar: "**নিশ্চিত করা গেল না: খুব কাছাকাছি নামের একটি কোম্পানি নিবন্ধন তালিকায় আছে**, কিন্তু হুবহু আপনার পাঠানো নামে নয়।",
    numberOnly: (name: string) =>
      `আপনার চাকরির প্রস্তাব ও বিএমইটি চিঠিতে নামটি হুবহু “${name}” কি না মিলিয়ে দেখুন। নাম ভিন্ন হলে নম্বরটি কোনো আসল কোম্পানির কাছ থেকে ধার করা হতে পারে।`,
    unavailable: "**এখন যাচাই করা গেল না: নিবন্ধন তালিকার সাইট সাড়া দেয়নি।** পরে আবার চেষ্টা করুন, অথবা নিজে দেখুন:",
    noSource: "**এই দেশের কোম্পানি এখনো স্বয়ংক্রিয়ভাবে যাচাই করতে পারি না।**",
    name: "নাম",
    englishName: "নিবন্ধিত ইংরেজি নাম",
    number: "নম্বর",
    status: "তালিকায় অবস্থা",
    address: "ঠিকানা",
    since: "নিবন্ধনের তারিখ",
    which: "যেগুলো মিলতে পারে:",
    sendNumber: "সঠিক কোম্পানিটি যাচাই করতে কোম্পানির নিবন্ধন নম্বর পাঠান (এজেন্সির কাছে চেয়ে নিন)।",
    notProof:
      "এটি শুধু দেখায় কোম্পানিটি নিবন্ধন তালিকায় আছে কি না। চাকরির প্রস্তাবটি সত্যি কি না, তা প্রমাণ করে না। " +
      "আপনার চাকরির বিএমইটি অনুমতিপত্রও মিলিয়ে দেখুন: নিয়োগকর্তার নাম, নম্বর ও শহর মিলতে হবে।",
    redFlagSteps: (help: string) =>
      `**বিষয়টি পরিষ্কার না হওয়া পর্যন্ত কাউকে টাকা দেবেন না, পাসপোর্টও দেবেন না।** এজেন্সির কাছে ব্যাখ্যা চান। ${BMET_COMPLAINT.bn} সাহায্য: ${help}।`,
    register: (name: string, url: string, date: string) => `তালিকা: ${name} – ${url} (যাচাইয়ের তারিখ ${date})`,
  },
};

/**
 * Registry text made safe to put in a message: no Markdown, no line breaks, no invisible or
 * direction-changing characters (which can make text display differently from what it is), not too long.
 */
export function safeText(s: string, max = 120): string {
  const flat = s
    .replace(/[​-‏‪-‮⁠-⁩﻿]/g, "")
    .replace(/[*_`[\]<>|#~\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

/** A register's word with its meaning, when the source gives one: "قائمة (সক্রিয়)". */
function glossed(word: string, m: SourceManifest | undefined, lang: Lang, max: number): string {
  const meaning = m?.gloss?.(word.trim(), lang);
  return meaning ? `${safeText(word, max)} (${safeText(meaning, 80)})` : safeText(word, max);
}

function details(r: RegistryRecord, lang: Lang, m?: SourceManifest): string[] {
  const t = T[lang];
  const lines = [
    ...(r.name ? [`${t.name}: ${safeText(r.name)}`] : []),
    // Japan: the English name a company registered beside its Japanese one.
    ...(r.extra?.englishName ? [`${t.englishName}: ${safeText(r.extra.englishName)}`] : []),
    // A list with no numbers (the UK sponsor register) has only an internal id: not shown.
    ...(m?.searchBy.number === false ? [] : [`${t.number}: ${safeText(r.id, 40)}`]),
    `${t.status}: ${glossed(r.statusRaw, m, lang, 60)}`,
  ];
  const place = r.address ?? r.town;
  // A full address starts with its town (Mongolia: "Улаанбаатар, Баянзүрх, …"): the town's meaning follows it.
  const townMeaning = r.address && r.town ? m?.gloss?.(r.town.trim(), lang) : undefined;
  if (place)
    lines.push(
      `${t.address}: ${townMeaning ? `${safeText(place)} (${safeText(townMeaning, 80)})` : glossed(place, m, lang, 120)}`,
    );
  if (r.incorporatedOn) lines.push(`${t.since}: ${safeText(r.incorporatedOn, 20)}`);
  return lines.map((l) => `- ${l}`);
}

export function renderResult(result: CheckResult, manifests: readonly SourceManifest[], lang: Lang): string {
  const t = T[lang];
  // The date in Bangladesh (UTC+6), where the person is or their family is.
  const date = new Date(Date.parse(result.checkedAt) + 6 * 3600_000).toISOString().slice(0, 10);
  const parts: string[] = [];
  const primary = manifests.find((m) => m.id === result.sources[0]?.sourceId) ?? manifests[0];

  switch (result.reason) {
    case "active":
      parts.push(t.found);
      break;
    case "closed":
      parts.push(t.closed);
      break;
    case "distressed":
      parts.push(t.distressed);
      break;
    case "number_name_mismatch":
      parts.push(t.mismatch);
      break;
    case "number_not_found":
      parts.push(t.numberNotFound);
      break;
    case "number_not_found_weak": {
      parts.push(t.numberNotFoundWeak);
      const weak = manifests.find((m) =>
        result.sources.some((s) => s.sourceId === m.id && s.outcome === "none_by_number_weak"),
      );
      if (weak?.weakNumberMiss) parts.push(weak.weakNumberMiss[lang]);
      break;
    }
    case "name_not_found":
      parts.push(t.nameNotFound);
      if (primary) parts.push(primary.coverage[lang]);
      if (primary?.searchBy.number !== false) parts.push(t.sendNumber);
      break;
    case "name_differs":
      parts.push(t.nameDiffers);
      break;
    case "several_candidates":
    case "similar_name":
    case "close_name_only": {
      parts.push(
        result.reason === "several_candidates"
          ? t.several
          : result.reason === "similar_name"
            ? t.similar
            : t.closeOnly,
      );
      const shown = result.sources.flatMap((s) => s.candidates).slice(0, 3);
      if (shown.length) {
        parts.push(
          [
            t.which,
            ...shown.map(
              (c) =>
                `- ${safeText(c.record.name)}${primary?.searchBy.number === false ? "" : ` (${safeText(c.record.id, 40)})`}, ${glossed(c.record.statusRaw, primary, lang, 40)}${c.record.town ? `, ${glossed(c.record.town, primary, lang, 40)}` : ""}`,
            ),
          ].join("\n"),
        );
      }
      if (primary?.searchBy.number !== false) parts.push(t.sendNumber);
      break;
    }
    case "status_unknown":
      parts.push(t.statusUnknown);
      break;
    case "source_unavailable":
      parts.push(`${t.unavailable} ${primary?.publicUrl ?? ""}`.trim());
      break;
    case "no_source":
      parts.push(t.noSource);
      break;
  }

  const chosenSource = manifests.find((m) =>
    result.sources.some((s) => s.sourceId === m.id && s.candidates[0] === result.chosen),
  );
  if (result.chosen) parts.push(details(result.chosen.record, lang, chosenSource).join("\n"));
  // A coarse register ("Registered" only): say what "active" there can't show.
  if (result.verdict === "found_active" && chosenSource?.foundCaveat)
    parts.push(chosenSource.foundCaveat[lang]);
  // Checked by number with no name to compare (none sent, or one in another alphabet): the person must
  // compare the registered name with their letter.
  const byNumberOnly = result.sources.some(
    (s) => s.searchedBy === "number" && s.outcome === "match" && !s.nameCheck,
  );
  const spellingDiffers =
    result.sources.some((s) => s.searchedBy === "number" && s.nameCheck === "strong") &&
    result.verdict === "found_active";
  if ((byNumberOnly || spellingDiffers) && result.chosen?.record.name && result.verdict !== "red_flag") {
    parts.push(t.numberOnly(safeText(result.chosen.record.name)));
  }
  if (result.verdict === "red_flag") parts.push(t.redFlagSteps(HELP[lang]));
  if (primary && result.reason !== "source_unavailable" && result.reason !== "no_source") {
    parts.push(t.register(primary.name[lang], result.chosen?.record.sourceUrl ?? primary.publicUrl, date));
  }
  if (result.verdict !== "cannot_check") parts.push(t.notProof);
  return parts.join("\n\n");
}
