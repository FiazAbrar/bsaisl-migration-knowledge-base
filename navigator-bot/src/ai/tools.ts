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
}

/** Most sections one read_sections call opens (each is at most 900 words). */
export const MAX_SECTIONS_PER_READ = 6;

/**
 * A guide's contents as an indented list, one line per section: `[id] heading`, indented by depth,
 * with "(part n)" on the second and later parts of a long section. About 1,000 to 3,000 tokens a guide.
 */
export function contentsList(kb: KnowledgeBase, slug: string): string {
  return kb
    .contents(slug)
    .map((s) => {
      const headings = s.path.split(" > ");
      const depth = Math.max(0, headings.length - 1);
      const part = s.part > 1 ? ` (part ${s.part})` : "";
      return `${"  ".repeat(depth)}[${s.id}] ${headings.at(-1)}${part}`;
    })
    .join("\n");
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
        "each section's sources. Open everything you need in one call where you can.",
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
          const opened = {
            section_id: id,
            guide: s.guide,
            section: s.path,
            part: s.part,
            text: s.text,
            sources: [...new Set(sources)].join("; "),
          };
          session.seen.push(JSON.stringify(opened));
          session.sections.push(`${s.slug} > ${s.path}${s.part > 1 ? ` (part ${s.part})` : ""}`);
          return opened;
        }),
    }),
  };
}
