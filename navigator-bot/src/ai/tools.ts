/**
 * The only things the AI can do: read a guide's contents list, and open sections from it. Both read-only,
 * both from the bot's own copy of the guides; no web access, no keyword search. The chosen country's
 * contents list is already in the system prompt (src/ai/prompt.ts), so for most questions the AI goes
 * straight to read_sections. Every section text returned is also collected (`seen`), so the answer's
 * numbers can be checked against what the AI actually read.
 */
import { tool } from "ai";
import { z } from "zod";
import type { KnowledgeBase } from "../kb/index.ts";

export interface ToolSession {
  /** Text of everything the tools returned for this question. */
  seen: string[];
  /** Heading paths of the sections opened, in order (for the evals and logs). */
  sections: string[];
  /** Ids of the sections opened, for the source line. */
  ids: number[];
}

/** Most sections one read_sections call opens (each is at most 900 words). */
export const MAX_SECTIONS_PER_READ = 6;

/** A section shorter than this is mostly a lead-in, so reading it also lists the sections under it. */
export const SHORT_PARENT_WORDS = 60;

/**
 * A guide's contents as an indented list, one line per section: `[id] heading`, indented by depth,
 * with "(part n)" on the second and later parts of a long section. A heading with no text of its own (a
 * visa's H2 over its steps) is not a section, so it has no id, but it is listed as a label so the sections
 * under it read in context. About 1,000 to 3,000 tokens a guide.
 */
export function contentsList(kb: KnowledgeBase, slug: string): string {
  const lines: string[] = [];
  const listed = new Set<string>();
  for (const s of kb.contents(slug)) {
    const headings = s.path.split(" > ");
    for (let i = 1; i < headings.length; i++) {
      const parent = headings.slice(0, i).join(" > ");
      if (listed.has(parent)) continue;
      listed.add(parent);
      lines.push(`${"  ".repeat(i - 1)}${headings[i - 1]}`);
    }
    listed.add(s.path);
    const depth = Math.max(0, headings.length - 1);
    const part = s.part > 1 ? ` (part ${s.part})` : "";
    lines.push(`${"  ".repeat(depth)}[${s.id}] ${headings.at(-1)}${part}`);
  }
  return lines.join("\n");
}

/**
 * The sections directly under a short one (a lead-in only), as "[id] heading", so the model sees that the
 * text it wants is one level down. Empty for a section of SHORT_PARENT_WORDS or more. Opening them all
 * instead was tried (12 Dec 2026): answers read up to 17 sections, cost 31% more, and passed no more often.
 */
export function subsectionsOf(kb: KnowledgeBase, id: number): string[] {
  const s = kb.section(id);
  if (!s || s.words >= SHORT_PARENT_WORDS) return [];
  const depth = s.path.split(" > ").length + 1;
  const out: string[] = [];
  for (let next = id + 1; ; next++) {
    const c = kb.section(next);
    if (!c || c.slug !== s.slug || !c.path.startsWith(`${s.path} > `)) break;
    const headings = c.path.split(" > ");
    if (headings.length === depth && c.part === 1) out.push(`[${c.id}] ${headings.at(-1)}`);
  }
  return out;
}

export function guideTools(kb: KnowledgeBase, session: ToolSession) {
  const guideIds = kb.guides.map((g) => g.slug);

  return {
    list_guide_sections: tool({
      description:
        "The contents list of one guide: every section's [id] and heading, indented by level. Use it for a " +
        "shared guide, or for a country whose contents are not already in your instructions.",
      inputSchema: z.object({ guide: z.string().describe(`Guide id, one of: ${guideIds.join(", ")}`) }),
      execute: async ({ guide }) =>
        guideIds.includes(guide)
          ? { guide, contents: contentsList(kb, guide) }
          : { error: `No guide called '${guide}'. Guides: ${guideIds.join(", ")}` },
    }),

    read_sections: tool({
      description:
        `Open up to ${MAX_SECTIONS_PER_READ} sections in full, by their [id] from a contents list, with ` +
        "each section's sources. Open everything you need in one call where you can. A short section that " +
        "leads into others lists them under subsections: open the ones the question needs.",
      inputSchema: z.object({
        section_ids: z.array(z.number().int().positive()).min(1).max(MAX_SECTIONS_PER_READ),
      }),
      execute: async ({ section_ids }) =>
        [...new Set(section_ids)].map((id) => {
          const s = kb.section(id);
          if (!s) return { section_id: id, error: `No section ${id}` };
          // One short line per source ("Prothom Alo (news, 2026-09-12)") rather than JSON objects: the same
          // facts in about half the tokens, read on every step of every answer.
          const sources = kb
            .sourcesFor(s.slug, s.facts)
            .map(
              (f) => `${f.publisher || "unknown"} (${[f.sourceType, f.pageDate].filter(Boolean).join(", ")})`,
            );
          const subsections = subsectionsOf(kb, id);
          const opened = {
            section_id: id,
            guide: s.guide,
            section: s.path,
            part: s.part,
            text: s.text,
            sources: [...new Set(sources)].join("; "),
            // A short lead-in: the answer is usually in a section under it.
            ...(subsections.length > 0 ? { subsections: subsections.join("; ") } : {}),
          };
          session.seen.push(JSON.stringify(opened));
          session.ids.push(id);
          session.sections.push(`${s.slug} > ${s.path}${s.part > 1 ? ` (part ${s.part})` : ""}`);
          return opened;
        }),
    }),
  };
}
