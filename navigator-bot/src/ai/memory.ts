/**
 * Long-term memory, written after the reply is sent (it never delays an answer):
 * - the profile card: a few facts about the person's situation, updated from the latest exchange;
 * - the summary: when older messages no longer fit the context budget, a small model folds them into
 *   a short running summary, so nothing important is forgotten.
 * Both use a small, cheap model (models.ts) and never store ID numbers (they are removed earlier).
 */
import { generateText, type LanguageModel, Output } from "ai";
import { z } from "zod";
import { buildContext } from "../conversation/context.ts";
import type { Lang } from "../conversation/i18n.ts";
import type { Guard } from "../guard/guard.ts";
import type { Channel, MemoryStore } from "../memory/store.ts";
import { costOf } from "./answerer.ts";

/**
 * What helps the bot help this person next time, written in the same call after each reply (no call of its own).
 * What they said about themselves is kept apart from guesses, and the bot's own replies are noted in `told`, so the
 * next reply neither assumes an offer or a district nor says again what was already said (18 Dec 2026). The reply
 * language is not here: code works it out from what they write (conversation/language.ts).
 */
export const profileSchema = z.object({
  goal: z
    .string()
    .max(120)
    .optional()
    .describe(
      'What they are trying to do, as they put it: "go to Oman as a cleaner", "get back money paid to a dalal"',
    ),
  destination: z.string().max(60).optional().describe("Country they want to go to or are in"),
  job: z.string().max(80).optional().describe("Job or visa type they mention"),
  experience: z
    .string()
    .max(80)
    .optional()
    .describe("Work they have done, and for how long, as they said it"),
  district: z
    .string()
    .max(40)
    .optional()
    .describe("Their home district or town in Bangladesh, only if they named it"),
  stage: z
    .enum([
      "thinking",
      "talking to an agency or dalal",
      "papers in progress",
      "visa received",
      "abroad",
      "back home",
    ])
    .optional(),
  hasPassport: z.enum(["yes", "no"]).optional().describe("Only if they said"),
  oepRegistered: z.enum(["yes", "no"]).optional().describe("Registered on OEP, only if they said"),
  hasOffer: z
    .enum(["yes", "no"])
    .optional()
    .describe(
      "yes only if they said someone offered them a job or a visa; no only if they said there is none",
    ),
  moneyPaid: z.string().max(80).optional().describe("Amount paid so far and to whom, as they said it"),
  agency: z.string().max(80).optional().describe("Agency or dalal they named"),
  sex: z.enum(["woman", "man"]).optional(),
  worries: z
    .array(z.string().max(100))
    .max(4)
    .optional()
    .describe(
      "Their worries, and questions of theirs not answered yet. Drop one once a reply has answered it.",
    ),
  told: z
    .array(z.string().max(80))
    .max(10)
    .optional()
    .describe(
      "What the bot has already told them, one short note each: a fact, a figure, a step or a list " +
        '("Oman shut to new work visas", "full papers list for Saudi", "OEP: how to register, Tk 200"). Keep the ' +
        "earlier notes, add the latest reply's; at most 10, the most useful.",
    ),
  guesses: z
    .array(z.string().max(80))
    .max(3)
    .optional()
    .describe("What seems likely but they did NOT say. A guess never goes in another field."),
});
export type Profile = z.infer<typeof profileSchema>;

type Field = z.ZodString | z.ZodEnum | z.ZodArray<z.ZodString>;
const fieldsOf = () =>
  Object.entries(profileSchema.shape).map(([key, f]) => [key, f.unwrap() as Field, f.description] as const);

/**
 * What the model fills in after each reply: the profile's fields, every one required, with "" or [] or "unknown"
 * when it isn't known, and no limits on length (fitProfile applies them). The providers that serve Claude compile a
 * structured-output schema, and refuse one with this many optional fields ("Schema is too complex"): from 18 Dec
 * 2026 every memory update failed that way, so nothing the person said and nothing the bot told them was kept.
 */
export const profileOutput = z.object(
  Object.fromEntries(
    fieldsOf().map(([key, f, about]) => {
      const plain =
        f instanceof z.ZodString
          ? z.string()
          : f instanceof z.ZodArray
            ? z.array(z.string())
            : z.enum([...(f.options as string[]), "unknown"]);
      return [key, about ? plain.describe(about) : plain];
    }),
  ),
);

const maxItems = (list: z.ZodArray<z.ZodString>): number =>
  (list.def.checks ?? [])
    .map((c) => c._zod.def as { check?: string; maximum?: number })
    .find((d) => d.check === "max_length")?.maximum ?? 10;

/** The model's answer as a profile: blanks and "unknown" left out, text and lists cut to the profile's limits. */
export function fitProfile(output: Record<string, unknown>): Record<string, unknown> {
  const kept: Record<string, unknown> = {};
  for (const [key, f] of fieldsOf()) {
    const value = output[key];
    if (f instanceof z.ZodString) {
      if (typeof value === "string" && value.trim()) kept[key] = value.trim().slice(0, f.maxLength ?? 120);
    } else if (f instanceof z.ZodArray) {
      const each = f.element.maxLength ?? 100;
      const items = (Array.isArray(value) ? value : [])
        .filter((v): v is string => typeof v === "string" && v.trim() !== "")
        .map((v) => v.trim().slice(0, each));
      if (items.length > 0) kept[key] = items.slice(0, maxItems(f));
    } else if (typeof value === "string" && (f.options as string[]).includes(value)) kept[key] = value;
  }
  return kept;
}

const PROFILE_INSTRUCTIONS =
  "You keep a short profile of a person asking a migration help bot, so the bot can help them next time. " +
  "Update the profile from the latest exchange. Keep what is still true, change what they corrected, and " +
  "fill a field only from what the person said about themselves, never from what the bot said or assumed: the bot " +
  'writing "the offer you got" does not mean they have an offer. Anything likely but not said goes in "guesses". ' +
  'In "told", note what the bot\'s latest reply gave them, and keep the earlier notes. In "worries", drop what the ' +
  'reply answered. A situation they put as "suppose" or "if" is a what-if, not theirs: record none of it. ' +
  "Never record names, phone, NID, passport or bank numbers. When a field is unknown, " +
  'give "" for text, [] for a list or "unknown" for a choice.';

const SUMMARY_INSTRUCTIONS =
  "Fold the older messages into the running summary of a conversation between a person and a migration " +
  "help bot. Keep the person's situation, what they asked, what the bot told them (facts, steps, warnings) " +
  "and anything left open. At most 120 words. Plain English. No names, phone, NID, passport or bank numbers.";

export interface MemoryUpdaterOptions {
  model: LanguageModel;
  store: MemoryStore;
  guard: Guard;
  contextTokenBudget: number;
  timeoutMs: number;
  providerOptions?: Record<string, Record<string, unknown>>;
}

export function createMemoryUpdater(opts: MemoryUpdaterOptions) {
  const common = {
    model: opts.model,
    maxRetries: 1,
    ...(opts.providerOptions ? { providerOptions: opts.providerOptions as never } : {}),
  };

  return async function afterAnswer({ userKey, channel }: { userKey: string; lang: Lang; channel: Channel }) {
    const user = await opts.store.get(userKey);
    if (!user) return; // deleted meanwhile
    const latest = await opts.store.recentTurns(userKey, 2);
    if (latest.length > 0) {
      const result = await generateText({
        ...common,
        system: PROFILE_INSTRUCTIONS,
        prompt:
          `Current profile (JSON): ${JSON.stringify(user.profile)}\n\nLatest exchange:\n` +
          latest.map((t) => `${t.role === "user" ? "Person" : "Bot"}: ${t.text}`).join("\n"),
        output: Output.object({ schema: profileOutput }),
        abortSignal: AbortSignal.timeout(opts.timeoutMs),
      });
      await opts.store.setProfile(userKey, fitProfile(result.output as Record<string, unknown>));
      await opts.guard.addCost(channel, costOf(result.providerMetadata));
    }

    const context = await buildContext(opts.store, user, opts.contextTokenBudget);
    if (!context.overflow) return;
    const older = await opts.store.turnsBetween(userKey, context.overflow.fromId, context.overflow.toId);
    if (older.length === 0) return;
    const result = await generateText({
      ...common,
      system: SUMMARY_INSTRUCTIONS,
      prompt:
        `Running summary so far:\n${user.summary || "(none)"}\n\nOlder messages to fold in:\n` +
        older.map((t) => `${t.role === "user" ? "Person" : "Bot"}: ${t.text}`).join("\n"),
      abortSignal: AbortSignal.timeout(opts.timeoutMs),
    });
    await opts.store.setSummary(userKey, result.text.trim(), context.overflow.toId);
    await opts.guard.addCost(channel, costOf(result.providerMetadata));
  };
}
