/**
 * The line naming the guide sections a reply drew on, kept with the saved reply and never shown: "*সূত্র:* BRAC সৌদি
 * আরব গাইড › Background › Is it open now?". Code writes it from the guide facts the reply cites (cited.ts): each fact's
 * section, one the model opened if it can be. The bot reads it back (prompt.ts: what the last reply drew on, which
 * countries' status it already told, the country to look up news for), and it marks a factual answer, which may be
 * asked "was this useful?" (pipeline.ts, web/history.ts). The model no longer writes it: the sources a person sees are
 * the chips and the list (cited.ts).
 */
import { DISPLAY } from "../kb/countries.ts";
import type { KnowledgeBase } from "../kb/index.ts";

/** At most this many sections named. */
const MAX_SOURCES = 3;

const SHARED_BN: Record<string, string> = {
  agencies: "রিক্রুটিং এজেন্সি",
  "dalal-scams": "দালাল ও প্রতারণা",
  departure: "বিদেশ যাওয়া ও ফেরা",
  faq: "প্রশ্নোত্তর",
  "illegal-routes": "অবৈধ পথ",
  money: "দেশে টাকা পাঠানো",
  "other-destinations": "অন্যান্য দেশ",
  services: "প্রবাসীদের সেবা",
  skills: "কাজ শেখা ও প্রশিক্ষণ",
  women: "বিদেশগামী নারী",
  "coming-home": "দেশে ফেরা",
  "how-it-works": "বিদেশে কাজের পুরো প্রক্রিয়া",
};
const COUNTRY_BN = new Map(DISPLAY.map(([slug, , bn]) => [slug, bn]));

const COUNTRY_EN = new Map(DISPLAY.map(([slug, en]) => [slug, en]));

/** "BRAC Saudi Arabia guide" for a guide id: for a reply in English. */
export function guideNameEn(kb: KnowledgeBase, slug: string): string {
  const title = kb.guide(slug)?.title ?? slug;
  return `BRAC ${COUNTRY_EN.get(slug) ?? (title.split(":")[0] ?? title).trim()} guide`;
}

/** "BRAC সৌদি আরব গাইড" for a guide id; the English title if no Bangla name is known. */
export function guideNameBn(kb: KnowledgeBase, slug: string): string {
  const name = COUNTRY_BN.get(slug) ?? SHARED_BN[slug] ?? kb.guide(slug)?.title ?? slug;
  return `BRAC ${name} গাইড`;
}

// The model's line: "সূত্র: [212, 230]", maybe in bold, maybe with "[212] [230]" or no brackets at all.
const ID_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)[ \t]*:?[ \t]*\**[ \t]*([[\], \t;]*\d[[\]\d, \t;]*)$/mu;

// The same line written with names: "সূত্র: BRAC সৌদি আরব গাইড › Current situation".
const NAME_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)[ \t]*:[ \t]*\**[ \t]*(?=.*(?:BRAC|›|গাইড|guide))(.+)$/mu;

/** The sections a line of names really points to: ones the model read, whose guide and heading it names. */
function namedSections(line: string, kb: KnowledgeBase, opened: readonly number[]): number[] {
  const read = [
    ...opened,
    ...kb.sections.filter((s) => s.heading === "In one minute" && kb.guide(s.slug)).map((s) => s.id),
  ];
  // "BRAC X গাইড › A; B | BRAC Y গাইড › C": each guide's name, with the headings up to the next one.
  const pieces = line.split(/(?=BRAC )/u);
  const seen = new Set<string>();
  return read.filter((id) => {
    const s = kb.section(id);
    if (!s) return false;
    const names = [guideNameBn(kb, s.slug), guideNameEn(kb, s.slug)];
    const named = pieces.some((p) => names.some((n) => p.startsWith(n)) && p.includes(s.heading));
    if (!named || seen.has(`${s.slug} ${s.path}`)) return false;
    seen.add(`${s.slug} ${s.path}`);
    return true;
  });
}

/**
 * The finished source line, "সূত্র: …" or "Source: …", bold or not, with something after the colon. The heading of the
 * chat apps' list of sources, "সূত্র:" or "Sources:" alone on its line (cited.ts), is not one.
 */
export const SOURCE_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)\**[ \t]*:\**[ \t]*(\S.*)$/mu;
const SHOWN_LINE = new RegExp(SOURCE_LINE.source, "gmu");

/** The answer has a source line, so it is a factual answer from the guides. */
export function hasSourceLine(text: string): boolean {
  return SOURCE_LINE.test(text);
}

/**
 * The answer as people see it: without its source line. The line names guide headings, which mean nothing to
 * someone asking, so it stays only in the saved conversation, where the bot reads which sections it used
 * (prompt.ts) and a reviewer can find the text.
 */
export function withoutSourceLine(text: string): string {
  return text
    .replace(SHOWN_LINE, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Replaces a line of section ids ("সূত্র: [212, 230]") with checked names. Sections it never read are dropped; if none is left, so is
 * the line.
 */
export function withSourceNames(
  text: string,
  kb: KnowledgeBase,
  opened: readonly number[],
  lang: "en" | "bn" = "bn",
): string {
  const byId = ID_LINE.exec(text);
  const m = byId ?? NAME_LINE.exec(text);
  if (!m) return text;
  const ids = (
    byId
      ? [...new Set([...(m[1] ?? "").matchAll(/\d+/g)].map((d) => Number(d[0])))].filter((id) =>
          opened.includes(id),
        )
      : namedSections(m[1] ?? "", kb, opened)
  ).slice(0, MAX_SOURCES);
  const byGuide = new Map<string, string[]>();
  for (const id of ids) {
    const s = kb.section(id);
    if (!s) continue;
    const path = s.path.split(" > ").join(" › ");
    const list = byGuide.get(s.slug) ?? [];
    if (!list.includes(path)) list.push(path);
    byGuide.set(s.slug, list);
  }
  const guide = lang === "en" ? guideNameEn : guideNameBn;
  const named = [...byGuide].map(([slug, paths]) => `${guide(kb, slug)} › ${paths.join("; ")}`);
  const line = named.length > 0 ? `*${lang === "en" ? "Source" : "সূত্র"}:* ${named.join(" | ")}` : "";
  return `${text.slice(0, m.index)}${line}${text.slice(m.index + m[0].length)}`.trimEnd();
}

/**
 * The source line for the guide facts a reply cites: the section of each, in the order first cited, one the model
 * opened when the fact is in several, at most MAX_SOURCES. Empty when it cites none.
 */
export function sourceLineFor(
  kb: KnowledgeBase,
  facts: readonly { slug: string; id: string }[],
  opened: readonly number[],
  lang: "en" | "bn" = "bn",
): string {
  const ids: number[] = [];
  for (const f of facts) {
    const holding = kb.sections.filter((s) => s.slug === f.slug && s.facts.includes(f.id));
    const section = holding.find((s) => opened.includes(s.id)) ?? holding[0];
    if (section && !ids.includes(section.id)) ids.push(section.id);
    if (ids.length === MAX_SOURCES) break;
  }
  if (ids.length === 0) return "";
  return withSourceNames(`সূত্র: [${ids.join(", ")}]`, kb, ids, lang);
}
