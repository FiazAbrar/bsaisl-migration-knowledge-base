/**
 * The source line under a factual answer. The model ends its reply with "সূত্র: [212, 230]", the ids of the
 * sections it used; this turns them into the guide's Bangla name and the section's heading path, so a
 * reviewer can find the text: "সূত্র: BRAC সৌদি আরব গাইড › Background › In one minute". Code does it because
 * the model often misquoted headings, and the line cost about 24 words of the 180. Ids the model did not
 * open are dropped, so a source it never read can't be named.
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

// The model's line: "সূত্র: [212, 230]", maybe in bold, maybe with "[212] [230]".
const ID_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)[ \t]*:?[ \t]*\**[ \t]*((?:\[[\d,\s]+\][ \t,;]*)+)[ \t]*$/mu;

/**
 * Replaces the model's "সূত্র: [ids]" line with names. Ids it never opened (`opened`) are dropped; if none is
 * left, so is the line. A source line written another way is left as it is.
 */
export function withSourceNames(
  text: string,
  kb: KnowledgeBase,
  opened: readonly number[],
  lang: "en" | "bn" = "bn",
): string {
  const m = ID_LINE.exec(text);
  if (!m) return text;
  const ids = [...new Set([...(m[1] ?? "").matchAll(/\d+/g)].map((d) => Number(d[0])))]
    .filter((id) => opened.includes(id))
    .slice(0, MAX_SOURCES);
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
