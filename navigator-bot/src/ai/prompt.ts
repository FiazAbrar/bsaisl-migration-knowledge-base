/**
 * The system prompt: prompts/system.md (written and tested with the knowledge-base team) with its
 * placeholders filled (including the shared guides' contents lists), then what the bot remembers about this person. The fixed part comes first so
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

/** The contents of every guide of one kind: each section's [id] and heading. Same for everyone, so it caches. */
function contentsOf(kb: KnowledgeBase, kind: "shared" | "country"): string {
  return kb
    .listGuides(kind)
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
  channel: string;
}

/** The whole system prompt as one text (for tests and inspection). */
export function systemPrompt(kb: KnowledgeBase, ctx: PromptContext, today = new Date()): string {
  const { fixed, conversation } = systemPromptParts(kb, ctx, today);
  return `${fixed}\n\n${conversation}`;
}

/**
 * The system prompt in two parts. `fixed` is the same for everyone on a given day (rules, guide list,
 * every guide's contents): the answerer marks it for prompt caching so every conversation reuses it.
 * `conversation` is this person's: what the bot remembers about them.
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
    .replaceAll("{{SHARED_CONTENTS}}", contentsOf(kb, "shared"))
    .replaceAll("{{COUNTRY_CONTENTS}}", contentsOf(kb, "country"));

  // Here, next to the messages, because the model kept missing these two rules in the long fixed part, and a reply
  // written without opening a guide never sees the reminder in tools.ts.
  const memory: string[] = [
    'How to sound, every time: never use the word স্বাভাবিক (normal) about a feeling, not even to say it is not normal, and never write "বুঝতে পারছি"; say something about this person\'s own case ' +
      "instead. Never state as known what they haven't told you (who the sponsor is, that they were cheated). If " +
      "their message only says thanks, that they feel better, or good night, with no question about going abroad, the " +
      "whole reply is one or two warm lines: no advice, no reminder about money, papers or what to do tomorrow.",
  ];
  memory.push(`Channel: ${ctx.channel}.`);
  if (ctx.lang === "en")
    memory.push(
      "Reply language: English. This person asked for answers in English: reply in plain, simple English (short sentences, everyday words), not Bangla.",
    );
  const card = profileCard(ctx.context.profile);
  if (card)
    memory.push(`What you know about this person from earlier messages (may be out of date):\n${card}`);
  if (ctx.context.summary) memory.push(`Summary of the earlier conversation:\n${ctx.context.summary}`);
  return { fixed: filled, conversation: `## This conversation\n\n${memory.join("\n\n")}` };
}
