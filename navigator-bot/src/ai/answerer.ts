/**
 * Answers with the AI model (through OpenRouter, so models can be compared and swapped by setting
 * models.ts). The model picks sections from the guides' contents lists and reads them with read-only tools, then answers following
 * prompts/system.md. Code-side safeguards: a step limit, an output-length cap, a timeout with a fallback
 * model, providers that don't keep data, cost recorded against the daily budget, and the number check.
 */
import {
  generateText,
  type LanguageModel,
  type ModelMessage,
  type SystemModelMessage,
  stepCountIs,
} from "ai";
import type { Answer, Answerer, AnswerInput } from "../conversation/answerer.ts";
import { withoutNamedParts } from "../kb/parse.ts";
import { logger } from "../ops/logger.ts";
import {
  answersUs,
  asksForIt,
  chargeLeftOut,
  EDITOR,
  editRequest,
  hasTheList,
  keepsTheList,
  listChanges,
  NO_ROAD,
  notAskedFor,
  oneQuestion,
  registeringLeftOut,
  roadShown,
  showsRoad,
  wantsAll,
  wantsToGo,
  womenTold,
} from "./leading.ts";
import { hasAmount, unsupportedNumbers } from "./numbers.ts";
import { countrySummaries, systemPromptParts } from "./prompt.ts";
import { withSourceNames } from "./source-line.ts";
import { guideTools, type ToolSession } from "./tools.ts";

export const MAX_STEPS = 8;
const NO_TEXT = "The model returned no text";
const CUT_OFF =
  "A first draft was cut off at the length limit. Write the whole answer shorter, with its source line.";

const NOTHING_OPENED =
  "A first draft answered without opening any guide section, so it could only say what anyone could. Call " +
  "read_sections first, with the sections that hold what this person doesn't know, then write.";

/**
 * Asks for the reply again after a failed check. The note goes in the instructions, and the draft stays out of
 * the conversation: with the draft there as a sent message and the note after it as the person's, the model
 * answered its own draft ("your calculation is right") instead of the person.
 */
function askAgain(system: SystemModelMessage[], note: string): SystemModelMessage[] {
  return [
    ...system,
    {
      role: "system",
      content:
        `# Writing this reply again\n\n${note}\n\nThe person never saw that draft. Write the reply to their last ` +
        "message as if for the first time: don't mention a draft, a check or a correction.",
    },
  ];
}

export interface AiAnswererOptions {
  model: LanguageModel;
  /** Only for tests: the bot sets no limit (models.ts). */
  maxOutputTokens?: number;
  timeoutMs: number;
  /** Extra options passed to the provider (OpenRouter: privacy and usage accounting). */
  providerOptions?: Record<string, Record<string, unknown>>;
  /** How freely words are picked (models.ts); the provider's default when not given. */
  temperature?: number;
}

/** The prompt asks for WhatsApp-style *bold*; replies are Markdown, where bold is **bold**. */
export function toMarkdownBold(text: string): string {
  return text.replace(/(?<![*\w])\*(?![\s*])([^*\n]+?)(?<!\s)\*(?![*\w])/g, "**$1**");
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/**
 * The guides write numbers in English digits, and the prompt asks for the same, so a reply never mixes
 * "১৫ নভেম্বর 2026". Bangla digits the model still writes are turned into English ones: phone numbers stay
 * tappable and every figure reads the same as in the guide.
 */
export function englishDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/**
 * The guides' marker for a news-only claim, "(news report)" or "(news report, 2021)", sometimes slips into a
 * Bangla reply as is. It is kept, in Bangla, so the claim still reads as a report.
 */
export function banglaNewsMarkers(text: string): string {
  return text
    .replace(/\(partly news report, (\d{4})\)/gi, "(আংশিক $1 সালের খবর অনুযায়ী)")
    .replace(/\(partly news report\)/gi, "(আংশিক খবর অনুযায়ী)")
    .replace(/\(partly YouTube video, (\d{4})\)/gi, "(আংশিক $1 সালের ইউটিউব ভিডিও থেকে)")
    .replace(/\(partly YouTube video\)/gi, "(আংশিক ইউটিউব ভিডিও থেকে)")
    .replace(/\(news report, (\d{4})\)/gi, "($1 সালের খবর অনুযায়ী)")
    .replace(/\(news report\)/gi, "(খবর অনুযায়ী)")
    .replace(/\(YouTube video, (\d{4})\)/gi, "($1 সালের ইউটিউব ভিডিও থেকে)")
    .replace(/\(YouTube video\)/gi, "(ইউটিউব ভিডিও থেকে)");
}

const HOW_LONG = /(?:[0-9০-৯]+|এক|দুই|তিন|চার|পাঁচ|ছয়|ছয়|সাত|আট|নয়|নয়|দশ|কয়েক|কয়েক)\s*(?:বছর|মাস|সপ্তাহ|দিন)/;
const FEELING = /কষ্ট|কঠিন|দুশ্চিন্তা|চাপ|ভয়|ভয়|ভয়ের|আশায়|আশায়|অপেক্ষা|একা/;
/**
 * A first sentence that also tells them to do something, or gives a fact, stays. "তিন মাস বেতন বন্ধ থাকা খুব
 * কষ্টের, আর ভাইয়ের প্রথম কাজ হলো … প্রমাণ জমানো" was dropped whole, warmth and first step together (18 Dec 2026).
 */
const SAYS_MORE = /:|করুন|দেবেন|যাবেন|নেবেন|টাকা|জরিমানা|প্রথম কাজ|প্রথমে|আজই|জমা|[A-Za-z]{2}|[0-9]{3}/;

/**
 * Drops an opening line of sympathy that repeats a length of time ("two years without news is hard"). The model
 * often ties the time to the wrong thing (he was undocumented for two years, not missing), in spite of being told
 * not to, and the person knows how long it has been.
 */
export function withoutGarbledSympathy(text: string): string {
  const first = /^\s*([^।\n]+।)\s*(?=\S)/.exec(text);
  const line = first?.[1];
  if (!first || !line || !HOW_LONG.test(line) || !FEELING.test(line) || SAYS_MORE.test(line)) return text;
  return text.slice(first[0].length).replace(/^(?:তবুও|তবু|তবে|কিন্তু|তাই),?\s+/, "");
}

/**
 * The final reply: English digits, news markers in Bangla (an English reply keeps "(news report)"), WhatsApp
 * bold as Markdown bold, no stray blank lines.
 */
export function tidyAnswer(text: string, lang: "en" | "bn" = "bn"): string {
  // A marker copied whole loses the claims it names: the reply has said them already.
  const digits = englishDigits(withoutNamedParts(text.trim()));
  return toMarkdownBold(lang === "en" ? digits : banglaNewsMarkers(digits)).replace(/\n{3,}/g, "\n\n");
}

const CACHE_5M = { openrouter: { cacheControl: { type: "ephemeral" } } };

/** A tool result without the cache mark an earlier step may have left on it. */
function withoutMark<T>(part: T): T {
  const { providerOptions, ...rest } = part as T & {
    providerOptions?: { openrouter?: Record<string, unknown> };
  };
  if (!providerOptions?.openrouter?.cacheControl) return part;
  const { openrouter, ...others } = providerOptions;
  const { cacheControl: _dropped, ...kept } = openrouter;
  const options = { ...others, ...(Object.keys(kept).length > 0 ? { openrouter: kept } : {}) };
  return (Object.keys(options).length > 0 ? { ...rest, providerOptions: options } : rest) as T;
}

/**
 * The step's messages with one 5-minute cache point, on the newest message, so the next step reads the
 * whole conversation and the tool results so far from the cache. Earlier points are taken off: Anthropic
 * allows four in all, and the system part already has two.
 */
export function withCachePoint(messages: ModelMessage[]): ModelMessage[] {
  return messages.map((m, i) => {
    const { openrouter, ...otherProviders } = (m.providerOptions ?? {}) as Record<
      string,
      Record<string, unknown>
    >;
    const { cacheControl: _dropped, ...restOpenrouter } = openrouter ?? {};
    const kept = {
      ...otherProviders,
      ...(Object.keys(restOpenrouter).length > 0 ? { openrouter: restOpenrouter } : {}),
    };
    // OpenRouter sends each result of a tool message as a message of its own and copies the message's mark onto
    // every one. With three sections opened side by side that made five marks, and the request was refused. So
    // the mark goes on the last result alone.
    if (i === messages.length - 1 && m.role === "tool") {
      const content = m.content.map((part, j) => {
        if (j < m.content.length - 1) return part;
        const own = (part as { providerOptions?: Record<string, unknown> }).providerOptions ?? {};
        return { ...part, providerOptions: { ...own, ...CACHE_5M } };
      });
      const { providerOptions: _old, ...rest } = m;
      return {
        ...rest,
        ...(Object.keys(kept).length > 0 ? { providerOptions: kept } : {}),
        content,
      } as ModelMessage;
    }
    if (i === messages.length - 1) return { ...m, providerOptions: { ...kept, ...CACHE_5M } } as ModelMessage;
    const { providerOptions: _old, ...rest } = m;
    const clean = m.role === "tool" ? { ...rest, content: m.content.map(withoutMark) } : rest;
    return (Object.keys(kept).length > 0 ? { ...clean, providerOptions: kept } : clean) as ModelMessage;
  });
}

/** What the model was charged, when the provider reports it (OpenRouter usage accounting). */
export function costOf(providerMetadata: unknown): number {
  const cost = (providerMetadata as { openrouter?: { usage?: { cost?: unknown } } } | undefined)?.openrouter
    ?.usage?.cost;
  return typeof cost === "number" && Number.isFinite(cost) ? cost : 0;
}

export class AiAnswerer implements Answerer {
  private readonly opts: AiAnswererOptions;

  constructor(opts: AiAnswererOptions) {
    this.opts = opts;
  }

  async answer(input: AnswerInput): Promise<Answer> {
    const session: ToolSession = {
      seen: [],
      sections: [],
      ids: [],
      roadShown: roadShown(input.context.turns),
      asksForIt: asksForIt(input.text, input.context.turns),
      hasTheList: hasTheList(input.text, input.context.turns),
      wantsAll: wantsAll(input.text),
      theySaid: [
        input.text,
        ...input.context.turns.filter((t) => t.role === "user").map((t) => t.text),
        input.context.summary,
        JSON.stringify(input.context.profile),
      ].join("\n"),
      wantsToGo: wantsToGo(input.text) || answersUs(input.text, input.context.turns),
    };
    const parts = systemPromptParts(input.kb, {
      lang: input.lang,
      context: input.context,
      channel: input.channel,
      message: input.text,
    });
    // A cache point at the end of the fixed part, kept 1 hour, so every conversation reuses it (reads cost
    // a tenth of normal input on Anthropic; a 1-hour write costs 2x, but this part is written rarely). A
    // 5-minute one ends this person's part, and each tool step moves one onto the newest message (see
    // withCachePoint): the zero-retention routes (Google Vertex, Amazon Bedrock) honour only explicit points.
    const system: SystemModelMessage[] = [
      {
        role: "system",
        content: parts.fixed,
        providerOptions: { openrouter: { cacheControl: { type: "ephemeral", ttl: "1h" } } },
      },
      { role: "system", content: parts.conversation, providerOptions: CACHE_5M },
    ];
    const messages: ModelMessage[] = [
      ...input.context.turns.map(
        (t): ModelMessage =>
          t.role === "user" ? { role: "user", content: t.text } : { role: "assistant", content: t.text },
      ),
      { role: "user", content: input.text },
    ];

    // Now and then the model ends without writing a reply (seen once in 41 eval answers): try once more
    // before the person gets an error message.
    const first = await this.generate(system, messages, input, session).catch((err: Error) => {
      if (err.message !== NO_TEXT) throw err;
      logger.warn("The model returned no text; asking again");
      return this.generate(system, messages, input, session);
    });
    let { text, cost } = first;
    const usage = { steps: first.steps, inputTokens: first.inputTokens, outputTokens: first.outputTokens };
    // A reply that stopped at the output cap ends mid-sentence: ask once for a shorter one.
    if (first.cutOff) {
      logger.warn("The answer was cut off at the length limit; asking again");
      const again = await this.generate(askAgain(system, CUT_OFF), messages, input, session).catch(
        () => undefined,
      );
      if (again) {
        text = again.text;
        cost += again.cost;
        usage.steps += again.steps;
        usage.inputTokens += again.inputTokens;
        usage.outputTokens += again.outputTokens;
      }
    }
    // A price, a pay or any other figure, in the question or the reply, is something to look up: a reply written
    // without opening a guide came from the short country summaries alone, and said nothing new.
    if (session.ids.length === 0 && (hasAmount(input.text) || hasAmount(text))) {
      logger.warn("The answer used figures but opened no guide section; asking again");
      const again = await this.generate(
        askAgain(system, NOTHING_OPENED),
        messages,
        input,
        session,
        true,
      ).catch(() => undefined);
      if (again) {
        text = again.text;
        cost += again.cost;
        usage.steps += again.steps;
        usage.inputTokens += again.inputTokens;
        usage.outputTokens += again.outputTokens;
      }
    }
    if (session.theyAre === "starting" && !session.roadShown && session.ids.length > 0 && !showsRoad(text)) {
      logger.info("A first reply left out the way; asking again");
      const again = await this.generate(askAgain(system, NO_ROAD), messages, input, session).catch(
        () => undefined,
      );
      if (again) {
        text = again.text;
        cost += again.cost;
        usage.steps += again.steps;
        usage.inputTokens += again.inputTokens;
        usage.outputTokens += again.outputTokens;
      }
    }
    // A number the person wrote (a dalal's price, their age) may be repeated back; so may one from the
    // conversation so far.
    const checkedAgainst = () => [
      ...session.seen,
      countrySummaries(input.kb),
      input.text,
      ...input.context.turns.map((t) => t.text),
    ];
    let unsupported = unsupportedNumbers(text, checkedAgainst());
    const retried = unsupported.length > 0;
    if (retried) {
      const missing = unsupported;
      logger.warn({ count: missing.length }, "Answer had numbers not found in the guides; asking again");
      const retry = await this.generate(
        askAgain(
          system,
          `A first draft used numbers that are not in the guide text it read: ${missing.join(", ")}. Open the ` +
            "sections you need. Use one of these numbers only if you find it there, or if it is your own sum and " +
            "you show the numbers it comes from.",
        ),
        messages,
        input,
        session,
      );
      cost += retry.cost;
      usage.steps += retry.steps;
      usage.inputTokens += retry.inputTokens;
      usage.outputTokens += retry.outputTokens;
      unsupported = unsupportedNumbers(retry.text, checkedAgainst());
      if (unsupported.length > 0)
        logger.warn({ count: unsupported.length }, "Numbers still unconfirmed after a retry");
      text = retry.text;
    }
    const asking = session.theyAre === "asking";
    if (asking || session.theyAre === "starting") {
      text = oneQuestion(text);
      const changes = asking
        ? listChanges(text, session.hasTheList, session.seen.join("\n"))
        : notAskedFor(
            text,
            input.text,
            session.roadShown ?? false,
            womenTold(input.context.turns) ? undefined : session.womenRule,
          );
      const how = asking
        ? chargeLeftOut(text, session.agencyCharge)
        : registeringLeftOut(text, input.text, input.context.turns, session.howToRegister);
      if (how) changes.push(how);
      if (changes.length > 0) {
        logger.info({ changes: changes.length }, "Editing a reply to someone finding their way");
        const edited = await this.edit(editRequest(text, input.text, changes)).catch(() => undefined);
        // An edit that brings in a number the guides don't have, or loses a paper from the list, is not used.
        if (
          edited &&
          unsupportedNumbers(edited.text, checkedAgainst()).length === 0 &&
          (!asking || session.hasTheList || keepsTheList(text, edited.text))
        )
          text = edited.text;
        if (edited) {
          cost += edited.cost;
          usage.steps += 1;
          usage.inputTokens += edited.inputTokens;
          usage.outputTokens += edited.outputTokens;
        }
      }
    }
    return {
      text: withoutGarbledSympathy(
        tidyAnswer(withSourceNames(text, input.kb, session.ids, input.lang), input.lang),
      ),
      costUsd: cost,
      trace: {
        seen: session.seen,
        sections: session.sections,
        rawText: text,
        retried,
        unsupported,
        ...usage,
      },
    };
  }

  /** One short call with none of the guides: it rewords the reply it is given. */
  private async edit(
    request: string,
  ): Promise<{ text: string; cost: number; inputTokens: number; outputTokens: number } | undefined> {
    const result = await generateText({
      model: this.opts.model,
      instructions: EDITOR,
      messages: [{ role: "user", content: request }],
      ...(this.opts.temperature === undefined ? {} : { temperature: this.opts.temperature }),
      ...(this.opts.maxOutputTokens ? { maxOutputTokens: this.opts.maxOutputTokens } : {}),
      abortSignal: AbortSignal.timeout(this.opts.timeoutMs),
      maxRetries: 1,
      ...(this.opts.providerOptions ? { providerOptions: this.opts.providerOptions as never } : {}),
    });
    const text = result.text.trim();
    if (!text || result.finishReason === "length") return undefined;
    return {
      text,
      cost: result.steps.reduce((sum, step) => sum + costOf(step.providerMetadata), 0),
      inputTokens: result.totalUsage.inputTokens ?? 0,
      outputTokens: result.totalUsage.outputTokens ?? 0,
    };
  }

  private async generate(
    system: SystemModelMessage[],
    messages: ModelMessage[],
    input: AnswerInput,
    session: ToolSession,
    mustRead = false,
  ): Promise<{
    text: string;
    cost: number;
    steps: number;
    inputTokens: number;
    outputTokens: number;
    cutOff: boolean;
  }> {
    const result = await generateText({
      model: this.opts.model,
      instructions: system,
      messages,
      tools: guideTools(input.kb, session),
      stopWhen: stepCountIs(MAX_STEPS),
      prepareStep: ({ stepNumber, messages: stepMessages }) => ({
        messages: withCachePoint(stepMessages),
        // On the last step allowed, no more tools: the model must write its reply rather than stop without one.
        ...(stepNumber >= MAX_STEPS - 1 ? { toolChoice: "none" as const } : {}),
        // A second try after a reply that opened nothing starts by opening sections: asked nicely, it didn't always.
        ...(mustRead && stepNumber === 0
          ? { toolChoice: { type: "tool" as const, toolName: "read_sections" } }
          : {}),
      }),
      ...(this.opts.temperature === undefined ? {} : { temperature: this.opts.temperature }),
      ...(this.opts.maxOutputTokens ? { maxOutputTokens: this.opts.maxOutputTokens } : {}),
      abortSignal: AbortSignal.timeout(this.opts.timeoutMs),
      maxRetries: 1,
      ...(this.opts.providerOptions ? { providerOptions: this.opts.providerOptions as never } : {}),
    });
    const cost = result.steps.reduce((sum, step) => sum + costOf(step.providerMetadata), 0);
    const u = result.totalUsage;
    logger.info(
      {
        steps: result.steps.length,
        inputTokens: u.inputTokens,
        cacheReadTokens: u.inputTokenDetails?.cacheReadTokens,
        cacheWriteTokens: u.inputTokenDetails?.cacheWriteTokens,
        outputTokens: u.outputTokens,
        costUsd: cost,
      },
      "AI answer usage",
    );
    if (!result.text.trim()) throw new Error(NO_TEXT);
    return {
      text: result.text,
      cost,
      steps: result.steps.length,
      inputTokens: u.inputTokens ?? 0,
      outputTokens: u.outputTokens ?? 0,
      cutOff: result.finishReason === "length",
    };
  }
}
