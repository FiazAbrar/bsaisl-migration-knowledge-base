/**
 * The system prompt: prompts/system.md (written and tested with the knowledge-base team) with its
 * placeholders filled (including the shared guides' contents lists), then what the bot remembers about this person, then the contents list of the
 * chosen country's guide (so the AI can open sections straight away). The fixed part comes first so
 * providers that cache prompts can reuse it.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { BOT_ROOT } from "../config.ts";
import type { ConversationContext } from "../conversation/context.ts";
import { profileCard } from "../conversation/context.ts";
import type { KnowledgeBase } from "../kb/index.ts";
import { contentsList } from "./tools.ts";

let template: string | undefined;

export function promptTemplate(): string {
  template ??= readFileSync(path.join(BOT_ROOT, "prompts", "system.md"), "utf-8");
  return template;
}

const title = (t: string) => (t.split(":")[0] ?? t).trim();

/** Contents lists of every shared guide (about 4,300 tokens in all). Same for everyone, so it caches. */
function sharedContents(kb: KnowledgeBase): string {
  return kb
    .listGuides("shared")
    .map((g) => `### ${title(g.title)} (${g.slug})\n${contentsList(kb, g.slug)}`)
    .join("\n\n");
}

/**
 * Every country guide's own "In one minute" summary, side by side (about 5,700 words in all), so the bot can
 * answer "where could I go?" without opening 21 guides. Same for everyone, so it caches.
 */
export function countrySummaries(kb: KnowledgeBase): string {
  return kb
    .listGuides("country")
    .map((g) => {
      const text = kb.sections
        .filter((s) => s.slug === g.slug && s.heading === "In one minute")
        .map((s) => s.text)
        .join("\n\n");
      return text && `### ${title(g.title)} (${g.slug})\n${text}`;
    })
    .filter(Boolean)
    .join("\n\n");
}

export interface PromptContext {
  /** "en" when the person asked for answers in English (conversation/language.ts); Bangla otherwise. */
  lang?: "en" | "bn";
  context: ConversationContext;
  country: string | undefined;
  channel: string;
}

/** The whole system prompt as one text (for tests and inspection). */
export function systemPrompt(kb: KnowledgeBase, ctx: PromptContext, today = new Date()): string {
  const { fixed, conversation } = systemPromptParts(kb, ctx, today);
  return `${fixed}\n\n${conversation}`;
}

/**
 * The system prompt in two parts. `fixed` is the same for everyone on a given day (rules, guide list,
 * shared contents): the answerer marks it for prompt caching so every conversation reuses it.
 * `conversation` is this person's: memory and the chosen country's contents.
 */
export function systemPromptParts(
  kb: KnowledgeBase,
  ctx: PromptContext,
  today = new Date(),
): { fixed: string; conversation: string } {
  const countries = kb
    .listGuides("country")
    .map((g) => `${title(g.title)} (${g.slug})`)
    .join(", ");
  const shared = kb
    .listGuides("shared")
    .map((g) => `${title(g.title)} (${g.slug})`)
    .join(", ");
  const filled = promptTemplate()
    .replaceAll("{{TODAY}}", today.toISOString().slice(0, 10))
    .replaceAll("{{COUNTRIES}}", countries)
    .replaceAll("{{SHARED_GUIDES}}", shared)
    .replaceAll("{{COUNTRY_SUMMARIES}}", countrySummaries(kb))
    .replaceAll("{{KB_BUILT_AT}}", kb.meta.guidesUpdated)
    .replaceAll("{{SHARED_CONTENTS}}", sharedContents(kb));

  const memory: string[] = [];
  memory.push(`Channel: ${ctx.channel}.`);
  if (ctx.lang === "en")
    memory.push(
      "Reply language: English. This person asked for answers in English: reply in plain, simple English (short sentences, everyday words), not Bangla.",
    );
  if (ctx.country) memory.push(`Guide chosen in this conversation: ${ctx.country}.`);
  const card = profileCard(ctx.context.profile);
  if (card)
    memory.push(`What you know about this person from earlier messages (may be out of date):\n${card}`);
  if (ctx.context.summary) memory.push(`Summary of the earlier conversation:\n${ctx.context.summary}`);
  const guide = ctx.country ? kb.guide(ctx.country) : undefined;
  if (guide)
    memory.push(
      `Contents of the ${title(guide.title)} guide (${guide.slug}). Open sections with read_sections and their [id]:\n` +
        contentsList(kb, guide.slug),
    );
  return { fixed: filled, conversation: `## This conversation\n\n${memory.join("\n\n")}` };
}
