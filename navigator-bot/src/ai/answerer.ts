/**
 * Answers with the AI model (through OpenRouter, so models can be compared and swapped by setting
 * models.ts). The model picks sections from the guides' contents lists and reads them with read-only tools, then answers following
 * prompts/system.md. Code-side safeguards: a step limit, an output-length cap, a timeout with a fallback
 * model, cost recorded against the daily budget, and the number check.
 */
import {
  generateText,
  type LanguageModel,
  type ModelMessage,
  type SystemModelMessage,
  stepCountIs,
  streamText,
} from "ai";
import type { Answer, Answerer, AnswerInput, LiveStep } from "../conversation/answerer.ts";
import { withoutRefs } from "../kb/parse.ts";
import { describeError, logger } from "../ops/logger.ts";
import { answersUs, asksForIt, hasTheList, roadShown, wantsAll, wantsToGo } from "./leading.ts";
import { LiveGate } from "./live-gate.ts";
import { withNewsLinks, withNewsMarks } from "./news-line.ts";
import { hasAmount, unsupportedLinks, unsupportedNumbers, withoutLinks } from "./numbers.ts";
import { countrySummaries, promptTemplate, questionsAsked, systemPromptParts } from "./prompt.ts";
import { withSourceNames } from "./source-line.ts";
import { guideTools, type ToolSession } from "./tools.ts";
import { newsCountry, searchNews } from "./trusted-news.ts";
import { withVideo } from "./video-line.ts";

export const MAX_STEPS = 8;
/**
 * Past 100,000 input tokens in one request Haiku 5.5 bills every token at five times the price, cached ones included.
 * A step after one this big is told to write now, leaving room for the tool results it adds.
 */
export const STEP_TOKENS_GUARD = 88_000;

/** Every input token of one step: cache reads and writes included, whichever way the provider counts them. */
export function stepInputTokens(usage: {
  inputTokens?: number | undefined;
  inputTokenDetails?: {
    noCacheTokens?: number | undefined;
    cacheReadTokens?: number | undefined;
    cacheWriteTokens?: number | undefined;
  };
}): number {
  const d = usage.inputTokenDetails ?? {};
  const noCache = d.noCacheTokens ?? 0;
  const read = d.cacheReadTokens ?? 0;
  const write = d.cacheWriteTokens ?? 0;
  if (noCache + read + write === 0) return usage.inputTokens ?? 0;
  // Through OpenRouter the tokens written to the cache are also counted as uncached, and inputTokens adds them a third
  // time: a step that read 69,322 and wrote 17,943 reported 17,955 uncached and 105,220 in all, yet was billed below
  // 100k (local test, 20 Dec 2026). Where the uncached part already holds the writes, don't add them again.
  return noCache >= write ? noCache + read : noCache + read + write;
}
const NO_TEXT = "The model returned no text";
const CUT_OFF =
  "A first draft was cut off at the length limit. Write the whole answer shorter, with its source line.";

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
  /** Writes the answer when the first model fails or takes too long, so a person isn't told to try again. */
  fallback?: LanguageModel;
  /** Searches the web (web-search.ts); without it the AI has no web_search. */
  search?: LanguageModel;
  /** Searches only trusted sites for what is new (trusted-news.ts); without it there is no such search. */
  news?: LanguageModel;
  /** Only for tests: the bot sets no limit (models.ts). */
  maxOutputTokens?: number;
  timeoutMs: number;
  /** Extra options passed to the provider (OpenRouter: privacy and usage accounting). */
  providerOptions?: Record<string, Record<string, unknown>>;
  /** How freely words are picked (models.ts); the provider's default when not given. */
  temperature?: number;
  /** After reading guide text, the model must open a source or say why what it read is enough (factory.ts turns it on). */
  decideSources?: boolean;
  /** Whether the answering models think before answering (a reasoning budget is set). */
  thinks?: boolean;
}

/**
 * The person's new message. A photo or PDF they sent is part of it, as in any chat app: the model reads the file with
 * their caption. It comes last, after every cache point but the step's own (withCachePoint), and is never stored.
 */
export function userMessage(input: Pick<AnswerInput, "text" | "file">): ModelMessage {
  if (!input.file) return { role: "user", content: input.text };
  return {
    role: "user",
    content: [
      { type: "file", data: input.file.data, mediaType: input.file.mediaType },
      ...(input.text.trim() ? [{ type: "text" as const, text: input.text }] : []),
    ],
  };
}

/** The prompt asks for WhatsApp-style *bold*; replies are Markdown, where bold is **bold**. */
export function toMarkdownBold(text: string): string {
  return text.replace(/(?<![*\w])\*(?![\s*])([^*\n]+?)(?<!\s)\*(?![*\w])/g, "**$1**");
}

/** The final reply: WhatsApp bold as Markdown bold, no stray blank lines. The model's words are left as written. */
export function tidyAnswer(text: string): string {
  // A reference to a source is for the model alone; one copied into the reply is taken out.
  return toMarkdownBold(withoutRefs(text).trim()).replace(/\n{3,}/g, "\n\n");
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

type GenerateArgs = [
  system: SystemModelMessage[],
  messages: ModelMessage[],
  input: AnswerInput,
  session: ToolSession,
  /** The first step must open guide sections. */
  mustRead?: boolean,
  /** The web page's live view: what the bot is doing, and the reply as it is written (live-gate.ts). */
  live?: Live,
];

interface Live {
  step: (step: LiveStep) => void;
  gate?: LiveGate;
}

/** What each tool call is doing, as the web page says it. */
const TOOL_STEP: Record<string, LiveStep> = {
  read_sections: "reading",
  guide_contents: "reading",
  open_page: "reading",
  who_hires: "employers",
  web_search: "searching",
  people_like_you: "people",
};

type Tools = ReturnType<typeof guideTools>;
type CallOptions = Parameters<typeof generateText<Tools>>[0];

interface Generated {
  text: string;
  cost: number;
  steps: number;
  inputTokens: number;
  outputTokens: number;
  cutOff: boolean;
  /** What it looked up on the way: its tool calls and their results, without the reply. */
  read: ModelMessage[];
}

/**
 * Whether a tool may be forced on this model. Anthropic refuses a forced tool choice ("required" or one named tool) when
 * the model is thinking, and Sonnet and Opus 5.5 think by default: forced, every answer from Sonnet, the fallback
 * model, failed (local test, 20 Dec 2026). Those are left to choose for themselves (toolChoice auto).
 */
export function canForceTools(model: LanguageModel, thinks = false): boolean {
  const id = typeof model === "string" ? model : ((model as { modelId?: string }).modelId ?? "");
  return !thinks && !/claude-(sonnet|opus)/i.test(id);
}

export class AiAnswerer implements Answerer {
  private readonly opts: AiAnswererOptions;

  constructor(opts: AiAnswererOptions) {
    this.opts = opts;
  }

  async answer(input: AnswerInput): Promise<Answer> {
    const session: ToolSession = {
      ...(this.opts.decideSources ? { decideSources: true } : {}),
      seen: [],
      startedAt: Date.now(),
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
      askedBefore: questionsAsked(input.context),
    };
    // Started now, read with the first sections the model opens, so it runs while the model thinks.
    const lastReply = input.context.turns.filter((t) => t.role === "bot").at(-1)?.text;
    const newsFor = this.opts.news ? newsCountry(input.text, lastReply) : undefined;
    let newsCost = 0;
    if (this.opts.news && newsFor)
      session.news = searchNews(this.opts.news, newsFor).then((n) => {
        newsCost = n.cost;
        return n;
      });
    const parts = systemPromptParts(input.kb, {
      lang: input.lang,
      context: input.context,
      channel: input.channel,
      message: input.text,
    });
    session.contentsShown = [...parts.contentsShown];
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
      userMessage(input),
    ];

    // A number the person wrote (a dalal's price, their age) may be repeated back; so may one from the
    // conversation so far.
    const checkedAgainst = () => [
      ...session.seen,
      countrySummaries(input.kb),
      input.text,
      ...input.context.turns.map((t) => t.text),
    ];
    const live: Live | undefined = input.live && {
      step: input.live.step,
      ...(input.live.text ? { gate: this.liveGate(input, session, checkedAgainst, input.live.text) } : {}),
    };
    // Now and then the model ends without writing a reply (seen once in 41 eval answers): try once more
    // before the person gets an error message.
    const first = await this.generate(system, messages, input, session, false, live).catch((err: Error) => {
      if (err.message !== NO_TEXT) throw err;
      logger.warn("The model returned no text; asking again");
      return this.generate(system, messages, input, session, false, live);
    });
    live?.gate?.stop();
    let { text, cost } = first;
    const usage = { steps: first.steps, inputTokens: first.inputTokens, outputTokens: first.outputTokens };
    /** Asks for the reply once more, with a note on what was wrong; if that fails, the draft stands. */
    let read = first.read;
    const redone: string[] = [];
    const again = async (why: string, note: string, mustRead = false) => {
      redone.push(why);
      input.live?.step("checking");
      // What it looked up stays in front of it, so the second try is one step, not the whole search once more.
      const next = await this.generate(
        askAgain(system, note),
        [...messages, ...read],
        input,
        session,
        mustRead,
      ).catch(() => undefined);
      if (!next) return;
      read = [...read, ...next.read];
      text = next.text;
      cost += next.cost;
      usage.steps += next.steps;
      usage.inputTokens += next.inputTokens;
      usage.outputTokens += next.outputTokens;
    };
    // A reply that stopped at the output cap ends mid-sentence: ask once for a shorter one.
    if (first.cutOff) {
      logger.warn("The answer was cut off at the length limit; asking again");
      await again("cut-off", CUT_OFF);
    }
    // Ids in square brackets are for the source and video lines: code checks those by itself, and a section id it
    // didn't open was taken for an invented figure, which cost a whole second try.
    // A paper they sent shows its own figures (a salary, a fee), and nothing here can check those against it: with a
    // file the number check is off, so the reply can say what the paper says. Links are still checked.
    const badNumbers = () =>
      input.file
        ? []
        : unsupportedNumbers(
            text.replace(/\[[^\]\n]*\]|(?:সূত্র|Source)[:* \t]+[\d, ]+$/gm, " "),
            checkedAgainst(),
          );
    const badLinks = () => unsupportedLinks(text, [...checkedAgainst(), promptTemplate()]);
    let unsupported = badNumbers();
    const links = badLinks();
    const retried = unsupported.length > 0 || links.length > 0;
    if (retried) {
      logger.warn(
        { numbers: unsupported.length, links: links.length },
        "Answer failed a check; asking again",
      );
      await again(
        [unsupported.length > 0 && "numbers", links.length > 0 && "links"].filter(Boolean).join("+"),
        [
          unsupported.length > 0 &&
            `A first draft used numbers that are in nothing it read: ${unsupported.join(", ")}. Open the ` +
              "sections you need. Use one of these numbers only if you find it there, or if it is your own sum and " +
              "you show the numbers it comes from.",
          links.length > 0 &&
            `A first draft gave web addresses that are in nothing it read: ${links.join(", ")}. Give only an ` +
              "address you find in a guide or a search result.",
        ]
          .filter(Boolean)
          .join("\n\n"),
      );
      unsupported = badNumbers();
      if (unsupported.length > 0)
        logger.warn({ count: unsupported.length }, "Numbers still unconfirmed after a retry");
      text = withoutLinks(text, badLinks());
    }
    // One line for every answer, so a log shows how often a first draft stood, by who it was for.
    const linked = withNewsLinks(text, session.newsLines ?? [], input.lang);
    const newsUsed = (session.newsGiven ?? []).filter((u) => linked.includes(u));
    logger.info({ redone, newsFor, newsGiven: session.newsGiven?.length ?? 0, newsUsed }, "Reply checked");
    const withVideoLink = withVideo(linked, session.people ?? [], input.lang);
    return {
      text: tidyAnswer(withSourceNames(withVideoLink, input.kb, session.ids, input.lang)),
      costUsd: cost + (session.searchCost ?? 0) + newsCost,
      trace: {
        seen: session.seen,
        sections: session.sections,
        rawText: text,
        retried,
        unsupported,
        redone,
        ...(session.newsGiven?.length ? { news: session.newsGiven } : {}),
        ...usage,
      },
    };
  }

  /**
   * The web page's live view: a sentence is shown once its numbers, links and ratios are found in what was read, and
   * tidied as the finished reply is. A reply that will be asked for again (figures without opening a guide, the
   * wrong language) isn't shown at all,. They see what the bot is doing instead.
   */
  private liveGate(
    input: AnswerInput,
    session: ToolSession,
    checkedAgainst: () => string[],
    emit: (text: string) => void,
  ): LiveGate {
    return new LiveGate({
      emit,
      passes: (raw) => {
        if (session.seen.length === 0 && !input.file && (hasAmount(input.text) || hasAmount(raw)))
          return false;
        const against = checkedAgainst();
        return (
          (input.file !== undefined ||
            unsupportedNumbers(raw.replace(/\[[^\]\n]*\]/g, " "), against).length === 0) &&
          unsupportedLinks(raw, [...against, promptTemplate()]).length === 0
        );
      },
      tidy: (raw) => tidyAnswer(withVideo(withNewsMarks(raw, session.newsLines ?? []), [], input.lang)),
    });
  }

  /** One reply from the first model; if that fails (rate-limited, down, too slow), from the second. */
  private async generate(...args: GenerateArgs): Promise<Generated> {
    try {
      return await this.generateWith(this.opts.model, ...args);
    } catch (err) {
      if (!this.opts.fallback || (err as Error).message === NO_TEXT) throw err;
      logger.warn({ err: describeError(err) }, "The answering model failed; using the second one");
      return this.generateWith(this.opts.fallback, ...args);
    }
  }

  private async generateWith(
    model: LanguageModel,
    system: SystemModelMessage[],
    messages: ModelMessage[],
    input: AnswerInput,
    session: ToolSession,
    mustRead = false,
    live?: Live,
  ): Promise<Generated> {
    const forcing = canForceTools(model, this.opts.thinks);
    const options: CallOptions = {
      model,
      instructions: system,
      messages,
      tools: guideTools(input.kb, session, this.opts.search),
      stopWhen: [
        stepCountIs(MAX_STEPS),
        // A step that writes the reply and, with it, says what it read is enough has answered: another step would
        // write the reply a second time (local test, 20 Dec 2026).
        ({ steps }) => {
          const last = steps.at(-1);
          return (
            last !== undefined &&
            last.text.trim().length > 40 &&
            last.toolCalls.length > 0 &&
            last.toolCalls.every((c) => c.toolName === "sources_enough")
          );
        },
      ],
      prepareStep: ({ stepNumber, steps, messages: stepMessages }) => {
        // The tools sent never change within an answer (no activeTools): a change to them invalidates the cached
        // system prompt. Only toolChoice changes, which invalidates just the messages' cache.
        const before = steps.at(-1);
        const tooBig = before !== undefined && stepInputTokens(before.usage) > STEP_TOKENS_GUARD;
        if (tooBig)
          logger.warn(
            { stepNumber, inputTokens: stepInputTokens(before.usage) },
            "The last step was near 100k input tokens: writing the reply now",
          );
        // Once guide text has been read, the model decides out loud whether to open a source behind it: offered as a
        // choice, it never looked (20 Dec 2026). It may open one, or say in a line why what it read is enough. Asked
        // once an answer: if it reads more instead, it isn't forced again.
        const decide =
          session.decideSources &&
          !session.sourcesDecided &&
          !session.decisionAsked &&
          session.ids.length > 0 &&
          stepNumber > 0 &&
          stepNumber < MAX_STEPS - 2;
        if (decide) session.decisionAsked = true;
        return {
          messages: withCachePoint(stepMessages),
          // A second try after a reply that opened nothing starts by opening sections: asked nicely, it didn't always.
          ...(mustRead && stepNumber === 0 && forcing
            ? { toolChoice: { type: "tool" as const, toolName: "read_sections" } }
            : {}),
          // Forced only where the model allows it; a thinking model is left to choose (canForceTools).
          ...(decide && forcing ? { toolChoice: "required" as const } : {}),
          // On the last step allowed, or after a step near the price limit, no more tools: the model must write.
          ...(stepNumber >= MAX_STEPS - 1 || tooBig ? { toolChoice: "none" as const } : {}),
        };
      },
      ...(this.opts.temperature === undefined ? {} : { temperature: this.opts.temperature }),
      ...(this.opts.maxOutputTokens ? { maxOutputTokens: this.opts.maxOutputTokens } : {}),
      abortSignal: AbortSignal.timeout(this.opts.timeoutMs),
      maxRetries: 1,
      ...(this.opts.providerOptions ? { providerOptions: this.opts.providerOptions as never } : {}),
    };
    const result = live ? await streamed(options, live) : await generateText(options);
    const cost = result.steps.reduce((sum, step) => sum + costOf(step.providerMetadata), 0);
    const u = result.totalUsage;
    // Each step's input, so the logs show that no request crossed 100k (STEP_TOKENS_GUARD).
    const perStep = result.steps.map((step, i) => ({
      step: i,
      inputTokens: stepInputTokens(step.usage),
      cacheReadTokens: step.usage.inputTokenDetails?.cacheReadTokens,
      cacheWriteTokens: step.usage.inputTokenDetails?.cacheWriteTokens,
    }));
    for (const s of perStep) logger.info(s, "AI step usage");
    const largestStep = Math.max(0, ...perStep.map((s) => s.inputTokens));
    logger.info(
      {
        steps: result.steps.length,
        inputTokens: u.inputTokens,
        cacheReadTokens: u.inputTokenDetails?.cacheReadTokens,
        cacheWriteTokens: u.inputTokenDetails?.cacheWriteTokens,
        outputTokens: u.outputTokens,
        largestStepInputTokens: largestStep,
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
      read: result.responseMessages.slice(
        0,
        result.responseMessages.findLastIndex((m) => m.role === "tool") + 1,
      ),
    };
  }
}

/**
 * The same call as generateText, streamed: each tool call is told to the page as a step, and the reply's text goes
 * through the gate as it is written. An error from the model is thrown, as generateText would, so the second model
 * still takes over.
 */
async function streamed(options: CallOptions, { step, gate }: Live) {
  const result = streamText({
    ...(options as Parameters<typeof streamText<Tools>>[0]),
    onError: () => undefined,
  });
  for await (const part of result.fullStream) {
    if (part.type === "start-step") gate?.newStep();
    // Some providers send the call whole, without "tool-input-start" first; the page shows a step once.
    else if (part.type === "tool-input-start" || part.type === "tool-call")
      step(TOOL_STEP[part.toolName] ?? "reading");
    else if (part.type === "text-delta") {
      step("writing");
      gate?.write(part.text);
    } else if (part.type === "error")
      throw part.error instanceof Error ? part.error : new Error(String(part.error));
    else if (part.type === "abort") throw new Error("The answer was stopped");
  }
  const [steps, totalUsage, text, finishReason, responseMessages] = await Promise.all([
    result.steps,
    result.totalUsage,
    result.text,
    result.finishReason,
    result.responseMessages,
  ]);
  return { steps, totalUsage, text, finishReason, responseMessages };
}
