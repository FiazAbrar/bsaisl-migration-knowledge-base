/**
 * Turn one guide's doc.md into sections the bot can search and quote. The rules are written down for the
 * knowledge-base team in KB-STRUCTURE.md; keep the two in step.
 *
 * - `#` is the guide's title; every `##`..`######` heading starts a section whose path is its parent
 *   headings plus itself ("Work visa > Step 1 > Documents"). Text before the first heading is "Introduction".
 * - Citations like `[A0123, N0045]` are removed. When only news or NGO sources back a sentence it is marked
 *   "(news report)", and when only YouTube videos do, "(video, worker)": who speaks (videos.ts). One that also
 *   cites an official source is "(partly news report)" or "(partly video, worker)", followed by the unofficial facts'
 *   own claims ("; only this is reported: «…»"), so the official rest of the sentence still reads as official. A year
 *   is added when the newest source, official or not, is older than 2025.
 * - Every citation, official or not, ends in a reference for the model alone, ` ⟨src saudi-arabia/A0001 N0002⟩`: the
 *   guide and the fact ids, which open_source (src/ai/tools.ts) turns into the saved text of each source. It is never
 *   counted in a section's length, never read as a figure (numbers.ts), and taken out of every reply (answerer.ts).
 * - A `> **Need to know**` block becomes OPEN QUESTIONS, which the bot must never state as fact.
 * - Sections longer than MAX_WORDS are split into parts.
 */

export const MAX_WORDS = 900;

const CITE_RE = /\s?\[((?:[A-Z]{1,3}\d{3,5})(?:\s*,\s*[A-Z]{1,3}\d{3,5})*)\]/g;
const HEADING_RE = /^(#{1,6})\s+(.*?)\s*$/;

export const OPEN_QUESTIONS_LABEL = "OPEN QUESTIONS (not confirmed; never state these as facts):";

/**
 * For each fact id: its source type ("official", "news", ...), the year of its page, for a video who speaks, and what
 * it claims.
 */
export type FactKinds = ReadonlyMap<
  string,
  { sourceType: string; year: string; speaker?: string; claim?: string }
>;
/** The news facts' claims a "partly" marker names. They are left out when a section's length is counted. */
const NAMED_PARTS = /; only this is (?:reported|from the video): «[^»]*»(?:; «[^»]*»)*/g;

/** A marker without the claims it names: what a reply that copied one keeps, and what a length counts. */
export function withoutNamedParts(text: string): string {
  return text.replace(NAMED_PARTS, "");
}

/** The model's references to the sources behind a sentence: " ⟨src saudi-arabia/A0001 N0002⟩". */
export const REFS = / ?⟨src [^⟩\n]*⟩/g;

/** One reference: the guide, then one or more fact ids. */
const REF = /^⟨src ([a-z0-9-]+)\/([A-Z]{1,3}\d{3,5}(?: [A-Z]{1,3}\d{3,5})*)⟩$/;

/** A text without the references to its sources: what a person may see, and what a length or a figure counts. */
export function withoutRefs(text: string): string {
  return text.replace(REFS, "");
}

/** The words a section's length is counted in: not the claims a marker names, not the references. */
export function countedText(text: string): string {
  return withoutRefs(withoutNamedParts(text));
}

/** The reference for some of a guide's facts. */
export function sourceRef(slug: string, ids: readonly string[]): string {
  return ids.length > 0 && slug ? ` ⟨src ${slug}/${ids.join(" ")}⟩` : "";
}

/** "saudi-arabia/A0001", one for each fact a reference names. */
export function refsIn(text: string): string[] {
  return [...text.matchAll(REFS)].flatMap((m) => {
    const [, slug, ids] = REF.exec(m[0].trim()) ?? [];
    return slug && ids ? ids.split(" ").map((id) => `${slug}/${id}`) : [];
  });
}

const FREE = new RegExp(`${NAMED_PARTS.source}|${REFS.source}`, "g");

/**
 * The start of a text, up to `max` characters of the guide's own words: the claims a marker names, and the references,
 * come free.
 */
export function clip(text: string, max: number): string {
  let out = "";
  let kept = 0;
  let last = 0;
  for (const m of text.matchAll(FREE)) {
    const before = text.slice(last, m.index);
    if (kept + before.length >= max) return out + before.slice(0, max - kept);
    out += before + m[0];
    kept += before.length;
    last = m.index + m[0].length;
  }
  return out + text.slice(last, last + max - kept);
}

export interface ParsedSection {
  path: string;
  heading: string;
  level: number;
  part: number;
  text: string;
  facts: string[];
  openQuestions: boolean;
}

export interface ParsedDoc {
  title: string;
  sections: ParsedSection[];
}

export function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function splitIds(group: string): string[] {
  return group.split(",").map((id) => id.trim());
}

/**
 * What the reader sees in place of a citation: who says it, and, with the guide's slug, the reference the model opens
 * the sources with.
 */
export function citationMarker(ids: string[], kinds: FactKinds, slug = ""): string {
  const known = ids.filter((id) => kinds.has(id));
  const label = citationLabel(known, kinds);
  return label + sourceRef(slug, [...new Set(known)]);
}

function citationLabel(ids: string[], kinds: FactKinds): string {
  const found = ids.map((id) => kinds.get(id)).filter((k) => k !== undefined);
  if (found.length === 0) return "";
  // The newest of all the sources, not only the official ones: a sentence with the 2019 legal maximum and a 2026
  // report of the real price was marked "(2019)", and the bot told people the price was from 2019.
  const years = found.map((k) => k.year).filter((y) => /^\d+$/.test(y));
  const year = years.length > 0 ? String(Math.max(...years.map(Number))) : "";
  const old = year && Number(year) < 2025 ? year : "";
  const unofficial = found.filter((k) => !k.sourceType.startsWith("official"));
  if (unofficial.length === 0) return old ? ` (${old})` : "";
  const video = unofficial.every((k) => k.speaker !== undefined);
  const kind = video
    ? ["video", unofficial.find((k) => k.speaker)?.speaker].filter(Boolean).join(", ")
    : "news report";
  // A sentence backed by both an official source and a report is "partly" a report: the citation can't say which
  // part is which. Unmarked, Oman's "book on wafid.com; the medical should cost no more than Tk 8,500 to 9,000"
  // (the Wafid site and a newspaper) led the bot to call the newspaper's figure the government's limit; marked as a
  // plain report, some 1,500 official rules backed up by the news would have read as hearsay (18 Dec 2026).
  const partly = unofficial.length < found.length;
  const label = partly ? `partly ${kind}` : kind;
  const dated = old ? `${label}, ${old}` : label;
  // Which part is the report: its own claim. Without it the bot called Saudi Arabia's official Najiz wage rule
  // "news, not confirmed", because one news report backed the same sentence (Phase 3 check, 18 Dec 2026).
  const claims = partly
    ? unofficial.map((k) => (k.claim ?? "").replace(/[«»]/g, '"').replace(/\s+/g, " ").trim()).filter(Boolean)
    : [];
  if (claims.length === 0) return ` (${dated})`;
  return ` (${dated}; only this is ${video ? "from the video" : "reported"}: ${claims.map((c) => `«${c}»`).join("; ")})`;
}

/** A section's markdown as plain text, the fact ids it cites, and whether it holds open questions. */
export function cleanSection(
  lines: readonly string[],
  kinds: FactKinds = new Map(),
  slug = "",
): { body: string; facts: string[]; openQuestions: boolean } {
  const out: string[] = [];
  const facts: string[] = [];
  let openQuestions = false;
  let inNeedToKnow = false;
  for (const line of lines) {
    for (const m of line.matchAll(CITE_RE)) facts.push(...splitIds(m[1] ?? ""));
    const text = line
      .replace(CITE_RE, (_all, group: string) => citationMarker(splitIds(group), kinds, slug))
      .trimEnd();
    const stripped = text.replace(/^[> ]+/, "").trim();
    // A Need to know block may sit inside a numbered step, indented under it ("   > **Need to know**").
    const indent = /^ */.exec(text)?.[0] ?? "";
    const quoted = text.trimStart().startsWith(">");
    if (quoted && stripped.toLowerCase().includes("need to know")) {
      inNeedToKnow = true;
      openQuestions = true;
      out.push(`${indent}${OPEN_QUESTIONS_LABEL}`);
      continue;
    }
    if (inNeedToKnow && quoted) {
      out.push(`${indent}  ${stripped}`);
      continue;
    }
    inNeedToKnow = false;
    out.push(text);
  }
  const body = out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { body, facts: [...new Set(facts)], openQuestions };
}

/**
 * Split a long section into parts of at most MAX_WORDS, at blank lines (or at lines inside a long list). The claims
 * a "partly" marker names and the references aren't counted, so adding them moves no section's parts.
 */
export function splitLong(body: string): string[] {
  const words = (text: string) => wordCount(countedText(text));
  if (words(body) <= MAX_WORDS) return [body];
  const blocks: string[] = [];
  for (const block of body.split("\n\n")) {
    if (words(block) > MAX_WORDS) blocks.push(...block.split("\n"));
    else blocks.push(block);
  }
  const parts: string[] = [];
  let current: string[] = [];
  let count = 0;
  for (const block of blocks) {
    const n = words(block);
    if (current.length > 0 && count + n > MAX_WORDS) {
      parts.push(current.join("\n\n"));
      current = [];
      count = 0;
    }
    current.push(block);
    count += n;
  }
  if (current.length > 0) parts.push(current.join("\n\n"));
  return parts;
}

export function parseDoc(markdown: string, slug: string, kinds: FactKinds = new Map()): ParsedDoc {
  const lines = markdown.split(/\r\n|\r|\n/);
  // Python's splitlines() drops the empty string after a final newline; keep the two in step.
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  let title = slug;
  let stack = new Map<number, string>();
  const sections: ParsedSection[] = [];
  let current = { heading: "Introduction", level: 1, lines: [] as string[] };

  const flush = () => {
    const { body, facts, openQuestions } = cleanSection(current.lines, kinds, slug);
    if (!body) return;
    const parents = [...stack.entries()]
      .filter(([level]) => level < current.level)
      .sort(([a], [b]) => a - b)
      .map(([, heading]) => heading);
    const path = [...parents, current.heading].join(" > ");
    splitLong(body).forEach((text, i) => {
      sections.push({
        path,
        heading: current.heading,
        level: current.level,
        part: i + 1,
        text,
        facts,
        openQuestions,
      });
    });
  };

  for (const line of lines) {
    const m = HEADING_RE.exec(line);
    if (!m) {
      current.lines.push(line);
      continue;
    }
    const level = (m[1] ?? "").length;
    const heading = (m[2] ?? "").replace(CITE_RE, "").trim();
    if (level === 1) {
      title = heading;
      continue;
    }
    flush();
    stack = new Map([...stack].filter(([l]) => l < level));
    stack.set(level, heading);
    current = { heading, level, lines: [] };
  }
  flush();
  return { title, sections };
}
