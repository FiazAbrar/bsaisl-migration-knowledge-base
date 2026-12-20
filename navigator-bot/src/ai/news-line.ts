/**
 * The news a reply used, as numbered links under it, the way Claude or ChatGPT show what they looked up. The model
 * ends a sentence that uses a news line with the line's id, "[NW1]" (trusted-news.ts); code turns each into "[1]" in
 * the text and writes the list:
 *
 *   📰 খবরের সূত্র:
 *   [1] [দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026](https://www.tbsnews.net/… "what it says")
 *
 * The web page shows the name as the link and makes "[1]" in the text open it too; WhatsApp and Telegram, which
 * can't show a link under a name, get "name: address" (plainLinks).
 *
 * Section ids the model sometimes writes inside a sentence ("[2526, 2505]") mean nothing to a reader and are taken
 * out; the source line at the end keeps its ids, which source-line.ts names.
 *
 * Only lines the model was given are linked, so it can't link a page nobody checked. A web address of a given line
 * the model wrote itself becomes its number too; an id it wasn't given is dropped.
 */
import type { NewsLine } from "./trusted-news.ts";

// With the space before it, so a dropped id leaves none.
const ID = /[ \t]*\[?\(?\bNW(\d{1,2})\b\)?\]?/g;
// "[NW1, NW2]" or "[NW1][NW2]": one mark per id, so each is counted and replaced alone.
const GROUP = /\[\s*NW\d{1,2}(?:\s*[,;]\s*NW\d{1,2})+\s*\]/g;
/** A tag the model made up for the guide, copying the news ids: "[গাইড]" (live test, 20 Dec 2026). */
const GUIDE_TAG = /[ \t]*\[(?:গাইড|guide|Guide|সূত্র|source)\]/gu;
const SOURCE_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)[ \t]*:/mu;
const VIDEO_LINE = /^\s*🎥/mu;

const LABEL = { bn: "📰 খবরের সূত্র:", en: "📰 News sources:" };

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

const sameUrl = (a: string, b: string) => a.replace(/[/#?.,)।]+$/u, "") === b.replace(/[/#?.,)।]+$/u, "");

/** The reply with its news marks numbered, without the list: what the web page shows while the reply is written. */
export function withNewsMarks(text: string, given: readonly NewsLine[]): string {
  return numbered(text, given).out;
}

/** The reply with its news marks numbered and the list of links under the text, above the video and source lines. */
export function withNewsLinks(text: string, given: readonly NewsLine[], lang: "en" | "bn" = "bn"): string {
  const { out, order } = numbered(text, given);
  if (order.length === 0) return out;
  const list = [
    LABEL[lang],
    ...order.map((i, k) => {
      const l = given[i] as NewsLine;
      const name = [publisher(l.url, lang), readableDate(l.date, lang)].filter(Boolean).join(", ");
      return `[${k + 1}] [${name.replace(/[[\]]/g, "")}](${l.url} "${titleOf(l.says)}")`;
    }),
  ].join("\n");
  const at = [out.search(VIDEO_LINE), out.search(SOURCE_LINE)].filter((n) => n >= 0);
  const where = at.length > 0 ? Math.min(...at) : -1;
  return where < 0
    ? `${out.trimEnd()}\n\n${list}`
    : `${out.slice(0, where).trimEnd()}\n\n${list}\n\n${out.slice(where)}`;
}

/** Each id or written address of a given line turned into "[1]", "[2]" in the order first used; other ids dropped. */
function numbered(text: string, given: readonly NewsLine[]): { out: string; order: number[] } {
  const clean = withoutSectionIds(text).replace(GUIDE_TAG, "");
  if (given.length === 0) return { out: clean.replace(GROUP, "").replace(ID, ""), order: [] };
  const order: number[] = [];
  const mark = (i: number) => {
    const same = order.find((j) => sameUrl((given[j] as NewsLine).url, (given[i] as NewsLine).url));
    if (same !== undefined) return ` [${order.indexOf(same) + 1}]`;
    order.push(i);
    return ` [${order.length}]`;
  };
  const out = clean
    .replace(GROUP, (group) => group.replace(/[[\]\s]/g, "").replace(/[,;]/g, "]["))
    .replace(ID, (_all, n: string) => {
      const i = Number(n) - 1;
      return given[i] ? mark(i) : "";
    })
    // A web address of a given line, written out: its number instead.
    .replace(/[ \t]*\(?<?\bhttps?:\/\/[^\s<>)\]]+>?\)?/g, (all) => {
      const address = all.trim().replace(/^\(?<?|>?\)?$/g, "");
      const i = given.findIndex((l) => sameUrl(l.url, address));
      return i < 0 ? all : mark(i);
    })
    // " [1] [1]" when the model gave both the id and the address; " [1] [2]" written as " [1][2]".
    .replace(/ \[\d\](?:\s*\[\d\])+/g, (all) => ` ${[...new Set(all.match(/\[\d\]/g))].join("")}`);
  return { out, order };
}

// Section ids written in the text, "[2527]" or "[2526, 2505]": the model's habit from its source line (source-line.ts).
const SECTION_CITE = /[ \t]*\[\s*\d{3,5}(?:\s*[,;]\s*\d{3,5})*\s*\]/g;
const SOURCE_LINE_START = /^[ \t]*\**[ \t]*(?:সূত্র|Source)/u;

/**
 * The text without section ids written inside it, which mean nothing to a reader (live test, 20 Dec 2026). The source
 * line at the end keeps its ids: source-line.ts names them.
 */
function withoutSectionIds(text: string): string {
  return text.replace(SECTION_CITE, (all, at: number) => {
    const lineStart = text.lastIndexOf("\n", at) + 1;
    return SOURCE_LINE_START.test(text.slice(lineStart, at + 1)) ? all : "";
  });
}

/** What the article says, as a link's title: the web page shows it when the number is pointed at. */
const titleOf = (says: string) =>
  says
    .replace(/["\n\r]+/g, " ")
    .trim()
    .slice(0, 240);

/** A link written "[name](address)", maybe with a title: "[name](address "title")". */
const NAMED_LINK = /\[([^\]\n]+)\]\((https:\/\/[^\s)]+)(?: "[^"\n]*")?\)/g;

/** For a chat that can't show a link under a name: "name: address". */
export function plainLinks(text: string): string {
  return text.replace(NAMED_LINK, "$1: $2");
}

/** A line of the list, so an earlier reply read back as context, or its buttons, leave it out. */
export const NEWS_LIST_LINE = /^\s*(?:📰|\[\d\]\s.*https?:\/\/)/u;
