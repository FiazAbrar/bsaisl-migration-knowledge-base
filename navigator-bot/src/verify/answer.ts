/**
 * What the person is told, from fixed templates only (build-plan.md section 6). The AI never words a check
 * result. Registry text (names, addresses) is untrusted data: Markdown and line breaks are stripped and it
 * is shortened before it goes into a message.
 *
 * Every answer names the register, links to it, gives the date, quotes the register's own status words, and
 * says what the check does not prove. It never says "safe" or "the job is real".
 */
import type { CheckResult, Lang, RegistryRecord, SourceManifest } from "./types.ts";

const HELP: Record<Lang, string> = {
  en: "Probashi helpline 16135 (free from Bangladesh) or +880 9610102030 from abroad",
  bn: "প্রবাসী হেল্পলাইন 16135 (বাংলাদেশ থেকে বিনামূল্যে), বিদেশ থেকে +880 9610102030",
};

const T = {
  en: {
    found: "**Found in the official register, and active.**",
    closed: "**Warning: the register shows this company as closed.**",
    distressed: "**Warning: the register shows this company in liquidation or being closed.**",
    mismatch: "**Warning: this number belongs to a company with a different name.**",
    numberNotFound: "**Warning: no company with this number is in the official register.**",
    nameNotFound: "**Couldn't confirm: no company with this name was found in the register.**",
    several: "**Couldn't confirm: several companies have this or a very similar name.**",
    closeOnly: "**Couldn't confirm: only companies with similar names were found.**",
    statusUnknown: "**Couldn't confirm: the register doesn't show this company's status.**",
    unavailable:
      "**Couldn't check right now: the register didn't answer.** Please try again later, or check yourself:",
    noSource: "**I can't check companies in this country automatically yet.**",
    name: "Name",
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
      `Don't pay anyone until this is cleared up. Ask the agency to explain, and report it to BMET or the ${help}.`,
    register: (name: string, url: string, date: string) => `Register: ${name} – ${url} (checked ${date})`,
  },
  bn: {
    found: "**সরকারি নিবন্ধন তালিকায় পাওয়া গেছে, এবং কোম্পানিটি চালু আছে।**",
    closed: "**সতর্কতা: নিবন্ধন তালিকায় কোম্পানিটি বন্ধ দেখাচ্ছে।**",
    distressed: "**সতর্কতা: নিবন্ধন তালিকায় কোম্পানিটি অবসায়ন বা বন্ধের প্রক্রিয়ায় দেখাচ্ছে।**",
    mismatch: "**সতর্কতা: এই নম্বরটি অন্য নামের একটি কোম্পানির।**",
    numberNotFound: "**সতর্কতা: সরকারি নিবন্ধন তালিকায় এই নম্বরের কোনো কোম্পানি নেই।**",
    nameNotFound: "**নিশ্চিত করা গেল না: এই নামের কোনো কোম্পানি নিবন্ধন তালিকায় পাওয়া যায়নি।**",
    several: "**নিশ্চিত করা গেল না: এই নামে বা খুব কাছাকাছি নামে একাধিক কোম্পানি আছে।**",
    closeOnly: "**নিশ্চিত করা গেল না: শুধু কাছাকাছি নামের কোম্পানি পাওয়া গেছে।**",
    statusUnknown: "**নিশ্চিত করা গেল না: নিবন্ধন তালিকায় কোম্পানিটির অবস্থা দেখানো নেই।**",
    unavailable: "**এখন যাচাই করা গেল না: নিবন্ধন তালিকার সাইট সাড়া দেয়নি।** পরে আবার চেষ্টা করুন, অথবা নিজে দেখুন:",
    noSource: "**এই দেশের কোম্পানি এখনো স্বয়ংক্রিয়ভাবে যাচাই করতে পারি না।**",
    name: "নাম",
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
      `বিষয়টি পরিষ্কার না হওয়া পর্যন্ত কাউকে টাকা দেবেন না। এজেন্সির কাছে ব্যাখ্যা চান, এবং বিএমইটি বা ${help}-এ জানান।`,
    register: (name: string, url: string, date: string) => `তালিকা: ${name} – ${url} (যাচাইয়ের তারিখ ${date})`,
  },
};

/** Registry text made safe to put in a message: no Markdown, no line breaks, not too long. */
export function safeText(s: string, max = 120): string {
  const flat = s
    .replace(/[*_`[\]<>|#~\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

function details(r: RegistryRecord, lang: Lang): string[] {
  const t = T[lang];
  const lines = [
    `${t.name}: ${safeText(r.name)}`,
    `${t.number}: ${safeText(r.id, 40)}`,
    `${t.status}: ${safeText(r.statusRaw, 60)}`,
  ];
  const place = r.address ?? r.town;
  if (place) lines.push(`${t.address}: ${safeText(place)}`);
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
    case "name_not_found":
      parts.push(t.nameNotFound);
      if (primary) parts.push(primary.coverage[lang]);
      parts.push(t.sendNumber);
      break;
    case "several_candidates":
    case "close_name_only": {
      parts.push(result.reason === "several_candidates" ? t.several : t.closeOnly);
      const shown = result.sources.flatMap((s) => s.candidates).slice(0, 3);
      if (shown.length) {
        parts.push(
          [
            t.which,
            ...shown.map(
              (c) =>
                `- ${safeText(c.record.name)} (${safeText(c.record.id, 40)}), ${safeText(c.record.statusRaw, 40)}${c.record.town ? `, ${safeText(c.record.town, 40)}` : ""}`,
            ),
          ].join("\n"),
        );
      }
      parts.push(t.sendNumber);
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

  if (result.chosen) parts.push(details(result.chosen.record, lang).join("\n"));
  if (result.verdict === "red_flag") parts.push(t.redFlagSteps(HELP[lang]));
  if (primary && result.reason !== "source_unavailable" && result.reason !== "no_source") {
    parts.push(t.register(primary.name[lang], result.chosen?.record.sourceUrl ?? primary.publicUrl, date));
  }
  if (result.verdict !== "cannot_check") parts.push(t.notProof);
  return parts.join("\n\n");
}
