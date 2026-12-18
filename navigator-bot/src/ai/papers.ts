/**
 * Every "You'll need" of a visa's steps, for someone who asks which papers they need. The guides spread them over the
 * steps, and the model opened two or three of those and gave that as the whole list (18 Dec 2026).
 */
import type { KnowledgeBase, Section } from "../kb/index.ts";
import { clip } from "../kb/parse.ts";

export interface Papers {
  section: Section;
  /** The action they are for, as the guide words it. */
  whatFor: string;
  needs: string;
}

/** "Agencies ask for:" before a list, and "If the job needs your education certificates", are papers too. */
const NEED =
  /you'll need\b|\b(?:asks?(?: you)? for|needs?|bring)\b[^.]*:\s*(?:\[[^\]]*\]\s*)*$|needs your education certificates/i;
const STEP = / > Step \d/;
/** Getting money back, or a visa from a relative: not papers for going. */
const OTHER = / > If /;
const MAX_CHARS = 500;

const visaOf = (path: string) => path.split(" > ")[0] ?? "";

/** The visa they are asking about: the one whose sections were opened most, else the country's first work visa. */
function visaFor(kb: KnowledgeBase, opened: readonly number[]): { slug: string; visa: string } | undefined {
  const countries = new Set(kb.listGuides("country").map((g) => g.slug));
  const sections = opened.map((id) => kb.section(id)).filter((s) => s !== undefined && countries.has(s.slug));
  const slug = sections[0]?.slug;
  if (!slug) return undefined;
  const withSteps = new Set(
    kb.sections.filter((s) => s.slug === slug && STEP.test(s.path)).map((s) => visaOf(s.path)),
  );
  const count = new Map<string, number>();
  for (const s of sections) {
    const visa = visaOf(s?.path ?? "");
    if (s?.slug === slug && withSteps.has(visa)) count.set(visa, (count.get(visa) ?? 0) + 1);
  }
  const most = [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  const visa = most ?? [...withSteps].find((v) => v.startsWith("Work visa"));
  return visa ? { slug, visa } : undefined;
}

export function papersFor(kb: KnowledgeBase, opened: readonly number[]): Papers[] {
  const asked = visaFor(kb, opened);
  if (!asked) return [];
  const out: Papers[] = [];
  for (const section of kb.sections) {
    if (section.slug !== asked.slug || visaOf(section.path) !== asked.visa) continue;
    if (!STEP.test(section.path) || OTHER.test(section.path)) continue;
    const lines = section.text.split("\n");
    let action = "";
    for (const [i, line] of lines.entries()) {
      if (/^(?:\d+\.|\*\*)/.test(line) && !NEED.test(line))
        action = line.replace(/^\d+\.\s*/, "").slice(0, 120);
      if (!NEED.test(line) || /from the relative/i.test(line)) continue;
      const needs = [line.trim()];
      if (/[:,]\W*$/.test(line.trim()))
        for (let k = i + 1; k < lines.length && /^\s*(?:-\s|$)/.test(lines[k] ?? ""); k++)
          if (lines[k]?.trim()) needs.push((lines[k] ?? "").trim());
      out.push({ section, whatFor: action, needs: clip(needs.join(" "), MAX_CHARS) });
    }
  }
  return out;
}

export interface Cost {
  section: Section;
  about: "what_they_pay_themselves" | "the_most_an_agency_may_take" | "what_people_really_pay";
  text: string;
}

const COSTS: [Cost["about"], RegExp, number][] = [
  ["what_they_pay_themselves", / > Who pays what[^>]*(?: > What you pay)?$/, 2800],
  [
    "the_most_an_agency_may_take",
    / > (?:The cap|The Bangladesh maximum|The official cost|The legal maximum[^>]*)$/,
    900,
  ],
  [
    "what_people_really_pay",
    / > (?:What people really pay|The legal maximum and what people really pay)$/,
    900,
  ],
];

/**
 * What going costs, for someone who wants to know everything: their own fees, the most an agency may take, and what
 * people really pay. Left to find it, the bot added up the small fees and never said an agency takes lakhs.
 */
export function costsOf(kb: KnowledgeBase, opened: readonly number[]): Cost[] {
  const asked = visaFor(kb, opened);
  if (!asked) return [];
  const out: Cost[] = [];
  for (const [about, path, max] of COSTS) {
    const found = kb.sections.filter((s) => s.slug === asked.slug && s.part === 1 && path.test(s.path));
    const section =
      found.find((s) => visaOf(s.path) === asked.visa && / > What you pay$/.test(s.path)) ??
      found.find((s) => visaOf(s.path) === asked.visa) ??
      found.find((s) => visaOf(s.path) === "Background");
    if (!section) continue;
    // One section on both: what people pay stands under its own lead-in.
    const from = about === "what_people_really_pay" ? section.text.indexOf("**What people really pay**") : 0;
    out.push({ section, about, text: clip(section.text.slice(Math.max(0, from)), max) });
  }
  return out;
}

const MAX_HOW = 2200;

/**
 * How to register on the government's list, from the country's own guide: nearly always the first step, and the model
 * kept saying "register" without where, with what or for how much when it hadn't opened that section.
 */
export function howToRegister(
  kb: KnowledgeBase,
  opened: readonly number[],
): { section: Section; text: string } | undefined {
  const slug = visaFor(kb, opened)?.slug;
  const section = kb.sections.find((s) => s.slug === slug && /employee\.oep\.gov\.bd/.test(s.text));
  if (!section) return undefined;
  const paragraphs = section.text.split("\n");
  const site = paragraphs.findIndex((p) => /employee\.oep\.gov\.bd/.test(p));
  let from = site;
  // Back to what they'll need and why, which stand just above the address.
  while (
    from > 0 &&
    site - from < 14 &&
    !/regist/i.test(paragraphs[from - 1]?.match(/^(?:\d+\.\s*)?\*\*[^*]+\*\*/)?.[0] ?? "")
  )
    from--;
  if (from > 0) from--;
  return { section, text: clip(paragraphs.slice(from).join("\n"), MAX_HOW) };
}
