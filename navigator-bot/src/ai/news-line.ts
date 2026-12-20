/**
 * Names and dates of sources as a reader knows them, for the lists of sources under a reply (cited.ts), and the
 * plain form of a named link for a chat that can't show one.
 */

/** The paper or site, as a reader knows it. */
const NAMES: Record<string, { en: string; bn: string }> = {
  "thedailystar.net": { en: "The Daily Star", bn: "দ্য ডেইলি স্টার" },
  "prothomalo.com": { en: "Prothom Alo", bn: "প্রথম আলো" },
  "tbsnews.net": { en: "The Business Standard", bn: "দ্য বিজনেস স্ট্যান্ডার্ড" },
  "bdnews24.com": { en: "bdnews24.com", bn: "bdnews24.com" },
  "dhakatribune.com": { en: "Dhaka Tribune", bn: "ঢাকা ট্রিবিউন" },
  "newagebd.net": { en: "New Age", bn: "নিউ এজ" },
  "bssnews.net": { en: "BSS (Bangladesh's state news agency)", bn: "বাসস" },
};

const MONTHS = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  bn: [
    "জানুয়ারি",
    "ফেব্রুয়ারি",
    "মার্চ",
    "এপ্রিল",
    "মে",
    "জুন",
    "জুলাই",
    "আগস্ট",
    "সেপ্টেম্বর",
    "অক্টোবর",
    "নভেম্বর",
    "ডিসেম্বর",
  ],
};

/** "The Business Standard" for a newspaper; the site itself ("bmet.gov.bd") for an official page. */
export function publisher(url: string, lang: "en" | "bn" = "bn"): string {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return url;
  }
  const site = Object.keys(NAMES).find((s) => host === s || host.endsWith(`.${s}`));
  return site ? (NAMES[site]?.[lang] ?? host) : host;
}

/** "13 ডিসেম্বর 2026" or "13 December 2026"; "ডিসেম্বর 2026" for a month; "" for none ("undated"). */
export function readableDate(date: string, lang: "en" | "bn" = "bn"): string {
  const [y, m, d] = date.split("-").map(Number);
  const month = MONTHS[lang][(m ?? 0) - 1];
  if (y && month && d) return `${d} ${month} ${y}`;
  if (y && month) return `${month} ${y}`;
  return /^\d{4}$/.test(date) ? date : "";
}

/** The id the model is shown for a line: "NW1" for the first. */
export const newsId = (i: number) => `NW${i + 1}`;

/** A link written "[name](address)", maybe with a title: "[name](address "title")". */
const NAMED_LINK = /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)(?: "[^"\n]*")?\)/g;

/** For a chat that can't show a link under a name: "name: address". */
export function plainLinks(text: string): string {
  return text.replace(NAMED_LINK, "$1: $2");
}
