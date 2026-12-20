/**
 * The source line under a factual answer. The model ends its reply with "সূত্র: [212, 230]", the ids of the
 * sections it used; this turns them into the guide's Bangla name and the section's heading path, so a
 * reviewer can find the text: "সূত্র: BRAC সৌদি আরব গাইড › Background › In one minute". Code does it because
 * the model often misquoted headings. Ids the model did not open are dropped, so a source it never read can't be
 * named. Sometimes the model copies the finished form from its earlier replies and writes the names itself: those
 * are checked too, against the sections it opened and the "In one minute" summaries in its prompt.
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

/** The finished source line, "সূত্র: …" or "Source: …", bold or not. */
const SHOWN_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)\**[ \t]*:.*$/gmu;

/** The answer has a source line, so it is a factual answer from the guides. */
export function hasSourceLine(text: string): boolean {
  return new RegExp(SHOWN_LINE.source, "mu").test(text);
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
 * Replaces the model's source line with checked names. Sections it never read are dropped; if none is left, so is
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
