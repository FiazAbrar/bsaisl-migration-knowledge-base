/**
 * The sources a reply used, from the marks the model puts after a sentence, the way Claude or ChatGPT show what they
 * looked up. One mechanism for every kind of source:
 *
 * - a guide's facts, copied from the reference the section text carries: "⟨src saudi-arabia/A0001 N0002⟩" (parse.ts);
 * - a note of what someone said in a video: "[PN0123]" (people-like-you.ts);
 * - a page the model's own web search returned for this reply: "⟨web https://… 2026-12-12⟩", the address with the
 *   page's date if it showed one (web-search.ts). An address it wrote out plainly, or as a link, becomes the same.
 *
 * Each mark is resolved here against what was loaded or given: the fact's row in facts.csv and its source in
 * sources.csv, the note, the page the search returned. One that resolves to nothing is dropped without a trace, so no raw id ever
 * reaches the person and no source is shown that nobody checked. Several marks after one sentence are one group.
 * Sources are numbered in the order first used, one number per source (the same page or the same minute of a video
 * keeps its number), and the marks become "[1]", "[2]" before the sentence's full stop: "…1.65 লাখ টাকা [1]।".
 *
 * Two renderings of the same marks:
 * - web: a list under the reply, one line a source, "[1] ✓ [BMET, 5 নভেম্বর 2026](https://… "title «quote»")"; the
 *   page shows each group as a chip with a card (web/src/main.ts) and hides the list; copy and share keep it.
 * - chat (WhatsApp, Telegram): no chips; at most CHAT_MAX sources, and under the reply "সূত্র:" then
 *   "[1] BMET (সরকারি), 5 নভেম্বর 2026 · https://…", a link the app makes tappable.
 */
import type { KnowledgeBase } from "../kb/index.ts";
import type { PersonNote } from "../kb/people.ts";
import { videoId } from "../kb/videos.ts";
import { publisher, readableDate } from "./news-line.ts";
import { siteKind } from "./trusted-news.ts";
import type { WebResult } from "./web-search.ts";

type Lang = "en" | "bn";

export interface Cited {
  /** One number per key: the page, or the minute of a video. */
  key: string;
  /** Who published it: "BMET", "Prothom Alo", a YouTube channel. */
  name: string;
  /** YYYY-MM-DD, YYYY-MM or YYYY; empty if not known. */
  date: string;
  url: string;
  /** The page's or the video's title. */
  title: string;
  /** The source's own words for the fact, when short enough for a card; else empty. */
  quote: string;
  official: boolean;
  video: boolean;
}

export interface CiteSources {
  kb?: KnowledgeBase;
  /** The pages the model's web searches returned for this reply. */
  web?: readonly WebResult[];
  /** The notes of people given to the model for this reply. */
  notes?: readonly PersonNote[];
}

/** WhatsApp and Telegram list at most this many sources. */
export const CHAT_MAX = 4;
/** One sentence shows at most this many sources: nine after one sentence were seen (manual test, 21 Dec 2026). */
export const PER_SENTENCE = 3;
/** A quote longer than this isn't shown on a card. */
const SHORT_QUOTE = 180;

const LIST_LABEL = { bn: "📚 সূত্র:", en: "📚 Sources:" };
const CHAT_LABEL = { bn: "সূত্র:", en: "Sources:" };
const OFFICIAL_WORD = { bn: "সরকারি", en: "official" };

// The marks. Fact ids are 1-3 capitals and 3-5 digits; PN0123 is a note's id; ⟨web …⟩ a page from a web search.
const ID = String.raw`(?:[A-Z]{1,3}\d{3,5})`;
const SLUG_ID = String.raw`(?:[a-z0-9-]+\/)?${ID}`;
const ANGLE = String.raw`⟨[^⟩\n]*⟩`;
const IN_BRACKETS = String.raw`\[\s*(?:src\s+)?${SLUG_ID}(?:[\s,;]+${SLUG_ID})*\s*\]`;
const IN_PARENS = String.raw`\(\s*PN\d{4,5}\s*\)`;
const BARE = String.raw`(?<![\w./:-])(?:PN\d{4,5}|[a-z0-9-]+\/[A-Z]{1,3}\d{3,5})(?![\w/])`;
const ONE = `(?:${ANGLE}|${IN_BRACKETS}|${IN_PARENS}|${BARE})`;
const GROUP_SRC = `(?:[ \\t]*${ONE})+`;
const GROUP = new RegExp(GROUP_SRC, "gu");
/** A group written after the sentence's full stop: moved before it, where the number goes. */
const AFTER_STOP = new RegExp(`([।.!?])(${GROUP_SRC})(?=\\s|$)`, "gu");

// What the model sometimes writes that no person should see.
/** "[1]" written by the model itself (copied from an earlier reply): it points at nothing in this one. */
const OWN_NUMBER = /(?<=\S)[ \t]*\[\d{1,2}\](?=[\s।.!?,;:)[]|$)/gu;
/** Section ids, "[2527]" or "[2526, 2505]". */
const SECTION_IDS = /[ \t]*\[\s*\d{3,5}(?:\s*[,;]\s*\d{3,5})*\s*\]/g;
/** A tag it made up for the guide: "[গাইড]" (live test, 20 Dec 2026). */
const GUIDE_TAG = /[ \t]*\[(?:গাইড|guide|Guide|সূত্র|source)\]/gu;
/** "(video, worker)", "(video, 2022)", the older "(YouTube video)": the guides' marks of who speaks. */
const VIDEO_MARK = /[ \t]*\((?:YouTube |ইউটিউব )?(?:[Vv]ideo|ভিডিও)(?:,[^)\n]*)?\)/gu;
/** A video line, or a YouTube link it wrote or copied: the video is a chip now. */
const VIDEO_LINE = /^.*🎥.*$/gmu;
const YOUTUBE_LINK = /[ \t]*<?https?:\/\/(?:[\w-]+\.)*(?:youtube\.com|youtu\.be)\/[^\s)>\]]*>?/giu;
/** A source line it wrote, as the bot used to ask: "সূত্র: [212]" or "Source: BRAC Oman guide › …". */
const OWN_SOURCE_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)\**[ \t]*:\**[ \t]*\S.*$/gmu;
/** Whatever is left of a reference: an unclosed "⟨src …" at the end, a lone bracket. */
const LEFT_OVER = /[ \t]*⟨[^⟩\n]*⟩?|⟩/gu;

/** A line of a list of sources, in either rendering, or its heading: left out wherever a reply is read back. */
export const SOURCE_LIST_LINE =
  /^\s*(?:📰|📚|(?:সূত্র|Sources):\s*$|\[\d{1,2}\]\s+(?:✓\s+)?\[[^\]\n]*\]\(https?:\/\/|\[\d{1,2}\]\s.*·\s*https?:\/\/\S+\s*$)/u;

/** One source a mark names. */
export type Token =
  | { kind: "fact"; slug: string | undefined; id: string }
  | { kind: "note"; id: string }
  | { kind: "web"; url: string; date: string };

/** What one mark names, in order. "⟨src oman/A0001 N0002⟩" is two facts of the Oman guide. */
export function tokensIn(mark: string): Token[] {
  const inner = mark
    .trim()
    .replace(/^[⟨[(]\s*/u, "")
    .replace(/\s*[⟩\])]$/u, "")
    .replace(/^src\b\s*/i, "");
  const web = /^web\s+<?(https?:\/\/[^\s<>]+?)>?[,;]?(?:\s+(\d{4}(?:-\d{2}){0,2}))?\s*$/iu.exec(inner);
  if (web?.[1]) return [{ kind: "web", url: web[1], date: web[2] ?? "" }];
  const out: Token[] = [];
  let slug: string | undefined;
  for (const piece of inner.split(/[\s,;]+/)) {
    const m = /^(?:([a-z0-9-]+)\/)?([A-Z]{1,3}\d{1,5})$/.exec(piece);
    if (!m?.[2]) continue;
    if (m[1]) slug = m[1];
    const id = m[2];
    if (/^PN\d{4,5}$/.test(id)) out.push({ kind: "note", id });
    else if (/^[A-Z]{1,3}\d{3,5}$/.test(id)) out.push({ kind: "fact", slug, id });
  }
  return out;
}

/** "Saudi Ministry of … (MHRSD)" as "MHRSD"; "Real Life Ujjal (YouTube, a worker in Saudi Arabia)" as "Real Life Ujjal". */
export function shortName(name: string): string {
  const trimmed = name.replace(/\s+/g, " ").trim();
  const paren = /^(.+?)\s*\(([^()]*)\)\s*$/.exec(trimmed);
  if (!paren) return trimmed;
  return /^[A-Z]{2,8}$/.test(paren[2] ?? "") ? (paren[2] ?? "") : (paren[1] ?? trimmed);
}

/** A YouTube address at its minute, in the short form; any other address as it is. */
function minuteLink(url: string): string {
  const id = videoId(url);
  if (!id) return url;
  const t = /[?&]t=(\d+)s?(?:&|$)/.exec(url)?.[1];
  return t ? `https://youtu.be/${id}?t=${t}` : `https://youtu.be/${id}`;
}

const isShort = (quote: string) => {
  const q = quote.replace(/\s+/g, " ").trim();
  return q.length > 0 && q.length <= SHORT_QUOTE ? q : "";
};

/** One token as a source, or undefined: an id nothing loaded holds, or a video that may not be sent. */
export function resolve(token: Token, from: CiteSources, lang: Lang): Cited | undefined {
  if (token.kind === "web") {
    // Only a page a search really returned for this reply: an address the model made up shows nothing.
    const w = from.web?.find((r) => sameUrl(r.url, token.url));
    if (!w) return undefined;
    return {
      key: w.url,
      name: publisher(w.url, lang),
      date: token.date,
      url: w.url,
      title: w.title,
      quote: "",
      official: siteKind(w.url) === "official",
      video: false,
    };
  }
  if (token.kind === "note") {
    // Only a note given for this reply, and only one whose video may be sent (people.ts: not a seller's, not an
    // irregular road told as a way).
    const n = from.notes?.find((m) => m.id === token.id);
    if (!n?.link) return undefined;
    return {
      key: n.link,
      name: shortName(n.channel) || "YouTube",
      date: n.date,
      url: n.link,
      title: n.title || n.who,
      quote: isShort(n.quote),
      official: false,
      video: true,
    };
  }
  const kb = from.kb;
  if (!kb) return undefined;
  const guides = token.slug ? [token.slug] : kb.guidesWithFact(token.id);
  if (guides.length !== 1) return undefined;
  const found = kb.fact(guides[0] ?? "", token.id);
  if (!found || !/^https?:\/\//.test(found.url)) return undefined;
  // Some saved sources (a Facebook post, a circular saved as a PDF) have a note after the address in sources.csv,
  // "https://www.facebook.com/ (verified page …)": the link is the address alone, the note is never part of it.
  const fact = { ...found, url: found.url.trim().split(/\s+/)[0] ?? found.url };
  const video = videoId(fact.url) !== undefined;
  const url = minuteLink(fact.url);
  // A known newspaper by its own name (in Bangla for a Bangla reply); else the publisher sources.csv gives.
  const paper = publisher(fact.url, lang);
  const host = (() => {
    try {
      return new URL(fact.url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  })();
  const name = (paper !== host ? paper : "") || shortName(fact.publisher) || host;
  return {
    key: url,
    name,
    date: fact.pageDate,
    url,
    title: fact.title,
    quote: isShort(fact.quote),
    official: fact.sourceType.startsWith("official"),
    video,
  };
}

const sameUrl = (a: string, b: string) => a.replace(/[/#?.,)।]+$/u, "") === b.replace(/[/#?.,)।]+$/u, "");

/** A link it wrote, "[The Daily Star](https://…)". */
const MD_LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)(?:\s+"[^"\n]*")?\)/g;
/** An address it wrote out, maybe in brackets; not one already inside a ⟨web …⟩ mark. */
const WRITTEN_URL = /(?<!⟨web[ \t]*)[ \t]*\(?<?\bhttps?:\/\/[^\s<>)\]⟩]+>?\)?/gu;

/** The reply without what the model may write that is never shown: its own numbers, ids, tags, video lines and links. */
function cleaned(text: string, web: readonly WebResult[]): string {
  const returned = (address: string) => web.find((r) => sameUrl(r.url, address));
  return (
    text
      .replace(OWN_SOURCE_LINE, "")
      .replace(VIDEO_LINE, "")
      .split("\n")
      .filter((line) => !SOURCE_LIST_LINE.test(line))
      .join("\n")
      .replace(OWN_NUMBER, "")
      .replace(SECTION_IDS, "")
      .replace(GUIDE_TAG, "")
      .replace(VIDEO_MARK, "")
      .replace(YOUTUBE_LINK, "")
      // The address of a page a search returned, written out or as a link: its mark, so it becomes its number.
      .replace(MD_LINK, (all, name: string, address: string) =>
        returned(address) ? `${name} ⟨web ${address}⟩` : all,
      )
      .replace(WRITTEN_URL, (all) => {
        const address = all.trim().replace(/^\(?<?|>?\)?$/g, "");
        return returned(address) ? ` ⟨web ${address}⟩` : all;
      })
  );
}

export interface Numbered {
  /** The reply with "[1]" where its marks were, nothing raw left. */
  text: string;
  /** The sources, the first being [1]. */
  sources: Cited[];
}

/**
 * Each group of marks resolved and turned into its numbers, before the sentence's full stop. With `max`, sources past it
 * are dropped, numbers and all.
 */
export function numberMarks(raw: string, from: CiteSources, lang: Lang, max = Infinity): Numbered {
  const sources: Cited[] = [];
  const text = cleaned(raw, from.web ?? [])
    .replace(AFTER_STOP, (_all, stop: string, group: string) => `${group}${stop}`)
    .replace(GROUP, (group) => {
      const found: Cited[] = [];
      for (const mark of group.match(new RegExp(ONE, "gu")) ?? [])
        for (const token of tokensIn(mark)) {
          const source = resolve(token, from, lang);
          if (source && !found.some((f) => f.key === source.key)) found.push(source);
        }
      // At most PER_SENTENCE after one sentence, official ones first, then in the order the model wrote them.
      const kept = [...found.filter((f) => f.official), ...found.filter((f) => !f.official)].slice(
        0,
        PER_SENTENCE,
      );
      const numbers: number[] = [];
      for (const source of kept) {
        let at = sources.findIndex((s) => s.key === source.key);
        if (at < 0 && sources.length < max) {
          sources.push(source);
          at = sources.length - 1;
        }
        if (at >= 0 && !numbers.includes(at + 1)) numbers.push(at + 1);
      }
      return numbers.length > 0 ? ` ${numbers.map((n) => `[${n}]`).join("")}` : "";
    })
    .replace(LEFT_OVER, "")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { text, sources };
}

/** A link's title as the page reads it: the title, then the quote in «». */
const linkTitle = (s: Cited) =>
  [s.title, s.quote ? `«${s.quote.replace(/[«»]/g, "")}»` : ""]
    .filter(Boolean)
    .join(" ")
    .replace(/["\n\r]+/g, " ")
    .trim()
    .slice(0, 400);

/** An address safe inside "(…)": brackets and spaces encoded. */
const safeUrl = (url: string) => url.replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/\s/g, "%20");

function label(s: Cited, lang: Lang): string {
  return [s.name, readableDate(s.date, lang)].filter(Boolean).join(", ").replace(/[[\]]/g, "");
}

/** The web page's list: one line a source, the page shows it as chips and cards. */
export function webList(sources: readonly Cited[], lang: Lang): string {
  if (sources.length === 0) return "";
  return [
    LIST_LABEL[lang],
    ...sources.map((s, i) => {
      const title = linkTitle(s);
      return `[${i + 1}] ${s.official ? "✓ " : ""}[${label(s, lang)}](${safeUrl(s.url)}${title ? ` "${title}"` : ""})`;
    }),
  ].join("\n");
}

/** WhatsApp's and Telegram's block: "সূত্র:", then "[1] BMET (সরকারি), 5 নভেম্বর 2026 · https://…". */
export function chatList(sources: readonly Cited[], lang: Lang): string {
  if (sources.length === 0) return "";
  return [
    CHAT_LABEL[lang],
    ...sources.map((s, i) => {
      const name = s.official ? `${s.name} (${OFFICIAL_WORD[lang]})` : s.name;
      const date = readableDate(s.date, lang);
      return `[${i + 1}] ${[name, date].filter(Boolean).join(", ")} · ${s.url.replace(/\s/g, "%20")}`;
    }),
  ].join("\n");
}

/** The reply as it is sent: numbered marks and the list under the text, for the web page or for a chat app. */
export function withSources(raw: string, from: CiteSources, lang: Lang, chat: boolean): Numbered {
  const { text, sources } = numberMarks(raw, from, lang, chat ? CHAT_MAX : Infinity);
  const list = chat ? chatList(sources, lang) : webList(sources, lang);
  return { text: list ? `${text}\n\n${list}` : text, sources };
}

/**
 * A reply read back as context, for the model or for code that reads what it said: without its list of sources and
 * its numbers, which mean nothing outside the reply they belong to.
 */
export function withoutSourceList(text: string): string {
  return text
    .split("\n")
    .filter((line) => !SOURCE_LIST_LINE.test(line))
    .join("\n")
    .replace(OWN_NUMBER, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** The guide facts a reply cites, "saudi-arabia/A0001", in order: for the line naming the sections it drew on. */
export function citedFacts(raw: string, kb: KnowledgeBase): { slug: string; id: string }[] {
  const out: { slug: string; id: string }[] = [];
  for (const mark of raw.match(new RegExp(ONE, "gu")) ?? []) {
    for (const token of tokensIn(mark)) {
      if (token.kind !== "fact") continue;
      const guides = token.slug ? [token.slug] : kb.guidesWithFact(token.id);
      const slug = guides.length === 1 ? guides[0] : undefined;
      if (slug && kb.fact(slug, token.id) && !out.some((f) => f.slug === slug && f.id === token.id))
        out.push({ slug, id: token.id });
    }
  }
  return out;
}
