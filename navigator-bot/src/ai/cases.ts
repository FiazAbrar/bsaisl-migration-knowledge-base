/**
 * Finds the lines in the guides closest to a person's own case. The model picks sections by their headings, and a
 * heading doesn't show what is inside: a man asking about SR 1,000 at a restaurant chain never heard that the guide
 * has a man with that very job. So each read also returns the few lines that share most of the case's words.
 */
import type { KnowledgeBase, Section } from "../kb/index.ts";
import { withoutNamedParts } from "../kb/parse.ts";

const MAX_LINES = 8;
const MAX_PER_SECTION = 2;
const MAX_CHARS = 450;

export interface CaseLine {
  section: Section;
  line: string;
}

/** Words that say nothing about a case. */
const COMMON = new Set(
  (
    "about after and ask asked asks any are back been before but can country could did does for from get got had has have " +
    "her him his how into its job long man month months much need needs never not now one out own people person said says " +
    "she some than that the their them then there they this time two until want wants was way were what when where which " +
    "who why will with without woman work worker year years you your day days taka lakh visa money pay paid"
  ).split(" "),
);

/** "1,000" and "1000" are the same number. */
const plain = (text: string) => text.replace(/(?<=\d),(?=\d)/g, "");

/**
 * The words to look for. The model writes phrases ("husband detained in camp"), which no guide has word for word,
 * so each is split, and endings are dropped ("detained" also finds "detention depot" through "detain", "cleaner"
 * finds "cleaning").
 */
export function termsOf(phrases: readonly string[]): RegExp[] {
  const terms = new Set<string>();
  for (const word of plain(phrases.join(" ").toLowerCase()).split(/[^\p{L}\p{N}-]+/u)) {
    if (word.length < 3 || COMMON.has(word)) continue;
    const stem = word.replace(/(?:iers?|ers?|ings?|tion|ed|ees?|ies|y|s)$/, "");
    terms.add(stem.length >= 4 ? stem : word);
  }
  return [...terms].map((t) => new RegExp(`(?<![\\p{L}\\p{N}])${t}`, "iu"));
}

/**
 * A long paragraph, cut to the sentences around the matches. A case is told as it was before claims were named in
 * "partly" markers, so that naming them shortens no case.
 */
function clipped(whole: string, tests: readonly RegExp[]): string {
  const line = withoutNamedParts(whole);
  if (line.length <= MAX_CHARS) return line;
  const sentences = line.split(/(?<=[.:;]) /);
  const first = Math.max(0, sentences.findIndex((s) => tests.some((t) => t.test(plain(s)))) - 1);
  let out = "";
  for (const s of sentences.slice(first)) {
    if (out && out.length + s.length > MAX_CHARS) break;
    out += (out ? " " : "") + s;
  }
  return `${first > 0 ? "… " : ""}${out.slice(0, MAX_CHARS * 1.5)}${first > 0 || out.length < line.length ? " …" : ""}`;
}

/**
 * The lines that match best, rarest words counting most. Only the guides in `slugs` are searched, so one
 * country's case is never given for another's; sections in `skip` were just read in full.
 */
export function casesLike(
  kb: KnowledgeBase,
  words: readonly string[],
  slugs: ReadonlySet<string>,
  skip: ReadonlySet<number>,
  max = MAX_LINES,
): CaseLine[] {
  const tests = termsOf(words);
  if (tests.length === 0) return [];
  const lines: { section: Section; line: string; own: boolean[]; heading: boolean[] }[] = [];
  const counts = tests.map(() => 0);
  let total = 0;
  for (const section of kb.sections) {
    if (!slugs.has(section.slug)) continue;
    const heading = tests.map((t) => t.test(section.path));
    const all = section.text.split("\n");
    for (const [n, text] of all.entries()) {
      // Table rules, and questions the guides ask rather than answer.
      if (text.length < 30 || /^[\s|:-]+$/.test(text) || text.trimEnd().endsWith("?")) continue;
      // The next row of a table often goes on with the same person ("The same man, a year and a half on").
      const next = all[n + 1];
      const line = text.startsWith("|") && next?.startsWith("|") ? `${text}\n${next}` : text;
      total++;
      const bare = plain(line);
      const own = tests.map((t) => t.test(bare));
      own.forEach((hit, i) => {
        if (hit) counts[i] = (counts[i] ?? 0) + 1;
      });
      if (!skip.has(section.id) && own.some(Boolean)) lines.push({ section, line, own, heading });
    }
  }
  const weight = counts.map((c) => Math.log(1 + total / (1 + c)));
  // A line has to share two of the words, itself or with its heading, unless only one was given.
  const need = Math.min(2, tests.length);
  // One everyday word on its own ("waiting") finds everything and nothing.
  if (tests.length === 1 && (counts[0] ?? 0) > 25) return [];
  const scored = lines
    .map((l) => {
      const hits = tests.map((_, i) => (l.own[i] ? 1 : l.heading[i] ? 0.6 : 0));
      return {
        ...l,
        matched: hits.filter((h) => h > 0).length,
        // A long paragraph holds many words by chance.
        score: hits.reduce<number>((sum, h, i) => sum + h * (weight[i] ?? 0), 0) / (1 + l.line.length / 900),
      };
    })
    .filter((l) => l.matched >= need)
    .sort((a, b) => b.score - a.score);
  const out: CaseLine[] = [];
  const perSection = new Map<number, number>();
  for (const { section, line } of scored) {
    const used = perSection.get(section.id) ?? 0;
    if (used >= MAX_PER_SECTION) continue;
    perSection.set(section.id, used + 1);
    out.push({ section, line: clipped(line, tests) });
    if (out.length === max) break;
  }
  return out;
}

/** A line that says what is allowed, rather than what happened to somebody. */
const RULE = /\b(?:may not|may only|may work only|not allowed|can't work|cannot work|don't count on)\b/i;
/** Somebody's price, pay or loan. */
const MONEY = /\b(?:Tk|RM|SR|QR|KD|AED|OMR|USD|EUR|lakh)(?![a-z])|[€$]/;
/** A word on more than this share of a guide's lines ("worker", "employer", "pass") names no job. */
const MAX_SHARE = 0.02;

/**
 * What a job's permit allows there ("Don't count on a cashier's job. Work-pass holders may not do customer-facing
 * work"), for someone at the start. The job itself has to be named in the line. Closeness alone, as in casesLike,
 * once handed over the warning to women and a line about an online shop as facts about supermarket work, and the
 * reply opened with them (17 Dec 2026). Rules about women come from womenRule.
 */
export function jobRules(
  kb: KnowledgeBase,
  words: readonly string[],
  slugs: ReadonlySet<string>,
  max = 1,
): CaseLine[] {
  const lines = kb.sections
    .filter((s) => slugs.has(s.slug))
    .flatMap((section) => section.text.split("\n").map((line) => ({ section, line, bare: plain(line) })))
    .filter(({ line }) => line.length >= 30);
  const tests = termsOf(words)
    .map((test) => ({ test, share: lines.filter((l) => test.test(l.bare)).length / (lines.length || 1) }))
    .filter(({ share }) => share > 0 && share <= MAX_SHARE);
  return lines
    .filter(({ line }) => RULE.test(line) && !MONEY.test(line) && !/\bwom[ae]n\b/i.test(line))
    .map((l) => ({
      ...l,
      score:
        tests.reduce((sum, { test, share }) => sum + (test.test(l.bare) ? -Math.log(share) : 0), 0) /
        (1 + withoutNamedParts(l.line).length / 300),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ section, line }) => ({
      section,
      line: clipped(
        line,
        tests.map((t) => t.test),
      ),
    }));
}

/** The embassy's or High Commission's word to women not to go to this country, where the guide has one. */
export function womenRule(kb: KnowledgeBase, slugs: ReadonlySet<string>): CaseLine | undefined {
  for (const section of kb.sections) {
    if (!slugs.has(section.slug)) continue;
    // The sentence alone: the rest of the paragraph points to other sections, and the pointers got into a reply.
    const line = section.text
      .split(/\n|(?<=\.(?: \([^)]*\)\.?)?) (?=[A-Z])/)
      .find((l) => /women not to go/.test(l));
    if (line) return { section, line };
  }
  return undefined;
}
