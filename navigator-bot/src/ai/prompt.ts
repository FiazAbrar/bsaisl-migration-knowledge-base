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
import { countriesIn, DISPLAY } from "../kb/countries.ts";
import type { KnowledgeBase } from "../kb/index.ts";
import { withoutRefs } from "../kb/parse.ts";
import { SOURCE_LIST_LINE, withoutSourceList } from "./cited.ts";
import { SOURCE_LINE } from "./source-line.ts";
import { contentsList, topLevelContents } from "./tools.ts";

let template: string | undefined;

export function promptTemplate(): string {
  template ??= readFileSync(path.join(BOT_ROOT, "prompts", "system.md"), "utf-8");
  return template;
}

const title = (t: string) => (t.split(":")[0] ?? t).trim();

/** The full contents of every shared guide: each section's [id] and heading. Same for everyone, so it caches. */
function contentsOf(kb: KnowledgeBase, kind: "shared" | "country"): string {
  return kb
    .listGuides(kind)
    .map((g) => `### ${title(g.title)} (${g.slug})\n${contentsList(kb, g.slug)}`)
    .join("\n\n");
}

/**
 * The country guides' contents, top-level headings only, each with its [id] (a heading with no text of its own shows
 * the range of ids under it). About 5,000 tokens for all of them, where the full lists were about 48,000 and took every
 * request over 100,000 input tokens, the point past which Haiku 5.5 bills each token at five times the price (20 Dec
 * 2026). The full list of a country in this conversation comes in the conversation's part (contentsHere); any other
 * through guide_contents, or with the first section read_sections opens from it (tools.ts).
 */
function countryMap(kb: KnowledgeBase): string {
  return kb
    .listGuides("country")
    .map((g) => `### ${title(g.title)} (${g.slug})\n${topLevelContents(kb, g.slug)}`)
    .join("\n\n");
}

/** Most country guides whose full contents are given with a conversation (each 1,500 to 4,500 tokens). */
export const MAX_CONTENTS_HERE = 3;

/**
 * The country guides this conversation is about, picked by code with no model: the countries the new message names,
 * then those the last reply's source line drew on, then the one in their remembered profile, then those named earlier
 * in the conversation, newest first. At most MAX_CONTENTS_HERE, and only countries with a guide.
 */
export function countriesHere(kb: KnowledgeBase, context: ConversationContext, message = ""): string[] {
  const guides = new Set(kb.listGuides("country").map((g) => g.slug));
  const last = context.turns.filter((t) => t.role === "bot").at(-1)?.text ?? "";
  const profile = context.profile as { destination?: unknown };
  const earlier = [...context.turns]
    .reverse()
    .flatMap((t) => countriesIn(t.role === "bot" ? (sourceOf(t.text) ?? "") : t.text));
  const picked = [
    ...countriesIn(message),
    ...countriesIn(sourceOf(last) ?? ""),
    ...countriesIn(typeof profile.destination === "string" ? profile.destination : ""),
    ...earlier,
  ];
  return [...new Set(picked)].filter((s) => guides.has(s)).slice(0, MAX_CONTENTS_HERE);
}

/** The full contents of the given country guides, for the conversation's part of the prompt. */
export function contentsHere(kb: KnowledgeBase, slugs: readonly string[]): string {
  if (slugs.length === 0) return "";
  const lists = slugs
    .map((slug) => `### ${title(kb.guide(slug)?.title ?? slug)} (${slug})\n${contentsList(kb, slug)}`)
    .join("\n\n");
  return (
    "Full contents of the country guides this conversation is about (every section with its [id]). For any other " +
    `country, call guide_contents before read_sections:\n\n${lists}`
  );
}

/**
 * Every country guide's own "In one minute" summary, side by side (about 5,700 words in all), so the bot can
 * answer "where could I go?" without opening 21 guides. Same for everyone, so it caches. Without the references to
 * sources (about 7,000 characters on every answer): opening the section gives them.
 */
export function countrySummaries(kb: KnowledgeBase): string {
  return kb
    .listGuides("country")
    .map((g) => {
      const text = kb.sections
        .filter((s) => s.slug === g.slug && s.heading === "In one minute")
        .map((s) => withoutRefs(s.text))
        .join("\n\n");
      return text && `### ${title(g.title)} (${g.slug})\n${text}`;
    })
    .filter(Boolean)
    .join("\n\n");
}

export interface PromptContext {
  /** The language to reply in, worked out from what they write (conversation/language.ts). Bangla if not given. */
  lang?: "en" | "bn";
  context: ConversationContext;
  channel: string;
  /** Their new message, to notice a change of country. */
  message?: string;
}

const COUNTRY_NAME = new Map(DISPLAY.map(([slug, en]) => [slug, en]));
const named = (slugs: readonly string[]) => slugs.map((s) => COUNTRY_NAME.get(s) ?? s).join(", ");

const AMOUNT = String.raw`\d[\d,]*(?:\.\d+)?(?:\s?(?:-|–|থেকে|to)\s?\d[\d,]*(?:\.\d+)?)?`;
const FIGURE = new RegExp(
  String.raw`(?:Tk|SR|RO|QR|RM|USD|AED|KWD)\s?${AMOUNT}(?:\s?(?:লাখ|lakh))?|` +
    String.raw`${AMOUNT}\s?(?:লাখ টাকা|লাখ|lakh|টাকা|রিয়াল|riyals?|মাস|months?|বছর|years?|%)`,
  "giu",
);

/**
 * The money and time figures a reply gave (fees, pay, debts, months), at most 12, leaving out its source line. The
 * next reply is shown them, because the memory note of what was said is written after a reply and can be a turn late:
 * an offer's price, pay and months to repay came back almost word for word in the follow-up (18 Dec 2026).
 */
export function figuresIn(reply: string): string[] {
  const body = withoutSourceList(reply)
    .split("\n")
    .filter((line) => !SOURCE_LINE.test(line))
    .join("\n");
  const found = [...body.matchAll(FIGURE)].map((m) => m[0].replace(/\s+/g, " ").trim());
  return [...new Set(found)].slice(0, 12);
}

/**
 * Where the conversation is: the guides and sections the last reply drew on (its source line, written by code, see
 * source-line.ts), the figures it gave, and whether the new message names a different country. Worked out here, with
 * no call to a model.
 */
export function whereWeAre(context: ConversationContext, message = ""): string[] {
  const last = context.turns.filter((t) => t.role === "bot").at(-1)?.text ?? "";
  const source = sourceOf(last);
  const out: string[] = [];
  if (source) out.push(`The last reply drew on: ${source}`);
  const told = statusToldFor(context);
  if (told.length > 0)
    out.push(
      `Earlier replies already told them whether ${named(told)} is open now. Don't say it again, unless they ask to ` +
        "go there or to pay for a job there; then a few words are enough.",
    );
  const given = figuresIn(last);
  if (given.length > 0)
    out.push(
      `Figures the last reply already gave: ${given.join("; ")}. Don't give them again; if the new question needs ` +
        "one, refer back to it in a few words.",
    );
  const asked = questionsAsked(context);
  if (asked.length > 0)
    out.push(
      `Questions earlier replies asked: ${asked.map((q) => `«${q}»`).join("; ")}. Don't ask any of them again. If ` +
        "they answered one, use the answer; if not, go on without it.",
    );
  const before = countriesIn(source ?? "");
  const now = countriesIn(message);
  if (before.length > 0 && now.length > 0 && !now.some((c) => before.includes(c)))
    out.push(
      `Their new message names ${named(now)}, and the last reply was about ${named(before)}. If they have moved on, ` +
        `follow them, and carry over nothing that holds only for ${named(before)}.`,
    );
  return out;
}

/**
 * The question each of the last four replies ended on, oldest first, without repeats. The bot asked "what work do you
 * do?" in three replies of one conversation the person never answered (manual test, 19 Dec 2026).
 */
export function questionsAsked(context: ConversationContext): string[] {
  const out: string[] = [];
  for (const turn of context.turns.filter((t) => t.role === "bot").slice(-4)) {
    const body = withoutSourceList(turn.text)
      .split("\n")
      .filter((line) => !SOURCE_LINE.test(line) && !/^\s*🎥/u.test(line) && !SOURCE_LIST_LINE.test(line))
      .join(" ");
    const question = body
      .split(/(?<=[.!?।])\s+/u)
      .filter((s) => /[?？]\s*$/u.test(s))
      .at(-1)
      ?.replace(/\s+/g, " ")
      .trim();
    if (question && !out.includes(question))
      out.push(question.length > 160 ? `${question.slice(0, 157)}…` : question);
  }
  return out;
}

/** The source line at the bottom of a reply: guides joined by " | ", each "BRAC … guide › section; section". */
function sourceOf(reply: string): string | undefined {
  return SOURCE_LINE.exec(reply)?.[1]?.trim();
}

/** Every country guide answers "can I go now?" under these headings (KB-STRUCTURE.md, CLAUDE.md's Background). */
const STATUS_SECTION = /› (?:Is it open now|Can you go now)/u;

/**
 * Countries whose "is it open now" section an earlier reply cited, read from the source lines the bot itself wrote,
 * so the fact is known from the sections used, not from the reply's wording. Oman's closure came back in nearly
 * every reply of a 10-question test (18 Dec 2026), a salary question and a what-if included.
 */
export function statusToldFor(context: ConversationContext): string[] {
  const told = new Set<string>();
  for (const turn of context.turns) {
    if (turn.role !== "bot") continue;
    for (const guide of (sourceOf(turn.text) ?? "").split(" | "))
      if (STATUS_SECTION.test(guide)) for (const c of countriesIn(guide.split("›")[0] ?? "")) told.add(c);
  }
  return [...told];
}

/** The whole system prompt as one text (for tests and inspection). */
export function systemPrompt(kb: KnowledgeBase, ctx: PromptContext, today = new Date()): string {
  const { fixed, conversation } = systemPromptParts(kb, ctx, today);
  return `${fixed}\n\n${conversation}`;
}

/**
 * The system prompt in two parts. `fixed` is the same for everyone on a given day (rules, guide list,
 * the shared guides' contents, the country guides' top-level headings): the answerer marks it for prompt caching so
 * every conversation reuses it.
 * `conversation` is this person's: what the bot remembers about them, and the full contents of the countries it is
 * about (`contentsShown`).
 */
/**
 * Puts each value into its {{SLOT}} in prompts/system.md. Stops if the prompt lost a slot the code fills, or has one the
 * code doesn't: either would quietly cut the guides out of what the model sees.
 */
export function fillSlots(template: string, slots: Record<string, string>): string {
  const missing = Object.keys(slots).filter((s) => !template.includes(s));
  if (missing.length > 0) throw new Error(`prompts/system.md has lost ${missing.join(", ")}`);
  let out = template;
  for (const [slot, value] of Object.entries(slots)) out = out.replaceAll(slot, value);
  const left = out.match(/\{\{[A-Z_]+\}\}/g);
  if (left)
    throw new Error(`prompts/system.md has slots the code doesn't fill: ${[...new Set(left)].join(", ")}`);
  return out;
}

export function systemPromptParts(
  kb: KnowledgeBase,
  ctx: PromptContext,
  today = new Date(),
): { fixed: string; conversation: string; contentsShown: string[] } {
  const countries = kb
    .listGuides("country")
    .map((g) => `${title(g.title)} (${g.slug})`)
    .join(", ");
  const shared = kb
    .listGuides("shared")
    .map((g) => `${title(g.title)} (${g.slug})`)
    .join(", ");
  const slots: Record<string, string> = {
    "{{TODAY}}": today.toISOString().slice(0, 10),
    "{{COUNTRIES}}": countries,
    "{{SHARED_GUIDES}}": shared,
    "{{COUNTRY_SUMMARIES}}": countrySummaries(kb),
    "{{KB_BUILT_AT}}": kb.meta.guidesUpdated,
    "{{SHARED_CONTENTS}}": contentsOf(kb, "shared"),
    "{{COUNTRY_CONTENTS}}": countryMap(kb),
  };
  const filled = fillSlots(promptTemplate(), slots);

  // Here, next to the messages, because the model kept missing these two rules in the long fixed part, and a reply
  // written without opening a guide never sees the reminder in tools.ts.
  const memory: string[] = [];
  memory.push(`Channel: ${ctx.channel}.`);
  memory.push(
    ctx.lang === "en"
      ? "Reply language: English. They write in English: reply in plain, simple English (short sentences, everyday words), not Bangla."
      : "Reply language: Bangla, in Bangla script, whether they wrote in Bangla script or in Banglish.",
  );
  const card = profileCard(ctx.context.profile);
  if (card)
    memory.push(
      `What you know about this person, noted after each of your replies (their newest messages win over it):\n${card}`,
    );
  memory.push(...whereWeAre(ctx.context, ctx.message));
  if (ctx.context.summary) memory.push(`Summary of the earlier conversation:\n${ctx.context.summary}`);
  const contentsShown = countriesHere(kb, ctx.context, ctx.message);
  const contents = contentsHere(kb, contentsShown);
  if (contents) memory.push(contents);
  return { fixed: filled, conversation: `## This conversation\n\n${memory.join("\n\n")}`, contentsShown };
}
