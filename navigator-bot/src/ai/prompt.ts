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
import { NEWS_LIST_LINE } from "./news-line.ts";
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
  const body = reply
    .split("\n")
    .filter((line) => !/^[ \t]*\**[ \t]*(?:সূত্র|Source)\**:/u.test(line))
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
    const body = turn.text
      .split("\n")
      .filter(
        (line) => !/^[ \t]*\**[ \t]*(?:সূত্র|Source)\**:|^\s*🎥/u.test(line) && !NEWS_LIST_LINE.test(line),
      )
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
  return reply.match(/^[ \t]*\**[ \t]*(?:সূত্র|Source)\**:?\**[ \t]*(.+)$/mu)?.[1]?.trim();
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
      "instead. Never state as known what they haven't told you: that they have an offer, where they live, who the " +
      "sponsor is, that they were cheated. If it matters for your answer, ask. If " +
      "their message only says thanks, that they feel better, or good night, with no question about going abroad, the " +
      "whole reply is one or two warm lines: no advice, no reminder about money, papers or what to do tomorrow.",
    "If they want to go and ask how, what they need or where to begin (see Lead them): as soon as they have named a " +
      "country or a kind of work, open that guide before you answer, also when the country is shut. In those replies no " +
      "number of people, no date, no price and no pay unless they asked; don't ask what they have just told you, and " +
      "never write that you haven't looked at something yet: look.",
  ];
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
  return { fixed: filled, conversation: `## This conversation\n\n${memory.join("\n\n")}` };
}
