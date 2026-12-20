/**
 * Answers with the AI model (through OpenRouter, so models can be compared and swapped by setting
 * models.ts). The model picks sections from the guides' contents lists and reads them with read-only tools, then answers following
 * prompts/system.md. Code-side safeguards: a step limit, an output-length cap, a timeout with a fallback
 * model, cost recorded against the daily budget, and the phone and link check (numbers.ts).
 */
import {
  generateText,
  hasToolCall,
  type LanguageModel,
  type ModelMessage,
  type SystemModelMessage,
  stepCountIs,
  streamText,
  type Tool,
} from "ai";
import type { Answer, Answerer, AnswerInput, LiveStep } from "../conversation/answerer.ts";
import { withoutRefs } from "../kb/parse.ts";
import { describeError, logger } from "../ops/logger.ts";
import { type CiteSources, citedFacts, numberMarks, withoutSourceList, withSources } from "./cited.ts";
import { LiveGate } from "./live-gate.ts";
import { unsupportedNumbers, withoutUnconfirmed } from "./numbers.ts";
import { countrySummaries, promptTemplate, systemPromptParts } from "./prompt.ts";
import { sourceLineFor } from "./source-line.ts";
import { guideTools, type ToolSession } from "./tools.ts";
import {
  MAX_SEARCHES_PER_ANSWER,
  recordWeb,
  searchesIn,
  webSoFar,
  withoutPastedExcerpts,
} from "./web-search.ts";

export const MAX_STEPS = 8;
/**
 * Only a safety line against running out of room: a step after one this big is told to write now. It used to sit under
 * 100k, where Haiku 5.5 bills every token at five times the price, but that stopped the model searching or reading
 * more once the guides were open (21 Dec 2026: 0 searches in 3 questions). A good answer comes before that price
 * (Abrar, 21 Dec 2026).
 */
export const STEP_TOKENS_GUARD = 170_000;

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
/**
 * The size of the last request in a step. A step that searched the web holds several requests (OpenRouter runs the
 * search and asks the model again), and the usage adds them up: two requests of 76k and 100k showed as 177k (manual
 * test, 21 Dec 2026). Each request repeats the step's first one, about `prefix` tokens, so the ones before the last
 * are taken off.
 */
export function lastRequestTokens(total: number, prefix: number): number {
  if (prefix <= 0 || total < prefix * 1.5) return total;
  const requests = Math.round(total / prefix);
  return total - (requests - 1) * prefix;
}

/** A step's own text this long is a reply, if the last step wrote none. */
const REPLY_CHARS = 200;

const NO_TEXT = "The model returned no text";

/** No reply was written; what was looked up on the way is kept, so asking again goes on from there. */
class NoText extends Error {
  readonly read: ModelMessage[];
  constructor(read: ModelMessage[]) {
    super(NO_TEXT);
    this.read = read;
  }
}
const CUT_OFF =
  "A first draft was cut off at the length limit. Write the whole answer shorter, with the same source marks.";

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
  /** The provider's web search, which the answering model runs itself (web-search.ts); without it, no web_search. */
  webSearch?: Tool;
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
  start_check: "checking",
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
 * model, failed (local test, 20 Dec 2026). Gemini thinks by default too, and every Gemini Helium and 3.8 Flash answer
 * failed the same way with a 400 at the forced step, so the fallback wrote them all (21 Dec 2026). Those are left to
 * choose for themselves (toolChoice auto).
 */
export function canForceTools(model: LanguageModel, thinks = false): boolean {
  const id = typeof model === "string" ? model : ((model as { modelId?: string }).modelId ?? "");
  return !thinks && !/claude-(sonnet|opus)|gemini/i.test(id);
}

export class AiAnswerer implements Answerer {
  private readonly opts: AiAnswererOptions;

  constructor(opts: AiAnswererOptions) {
    this.opts = opts;
  }

  async answer(input: AnswerInput): Promise<Answer> {
    const session: ToolSession = {
      ...(this.opts.decideSources ? { decideSources: true } : {}),
      ...(input.checks ? { checks: input.checks } : {}),
      seen: [],
      startedAt: Date.now(),
      sections: [],
      ids: [],
      theySaid: [
        input.text,
        ...input.context.turns.filter((t) => t.role === "user").map((t) => t.text),
        input.context.summary,
        JSON.stringify(input.context.profile),
      ].join("\n"),
    };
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
          // An earlier reply without its list of sources and their numbers, which point at nothing in this one.
          t.role === "user"
            ? { role: "user", content: t.text }
            : { role: "assistant", content: withoutSourceList(t.text) },
      ),
      userMessage(input),
    ];

    // What a phone number, link or amount may come from: everything the tools gave (guide text, sources, transcripts,
    // searches), the countries' summaries, and the conversation, so a number the person wrote (a dalal's price, their
    // age) may be repeated back.
    const checkedAgainst = () => [
      ...session.seen,
      countrySummaries(input.kb),
      input.text,
      ...input.context.turns.map((t) => t.text),
    ];
    // A paper they sent shows its own phone numbers and figures, and nothing here can read them in it: with a file only
    // links are checked.
    // A page's own text pasted into the reply is taken out first: only its mark says where a fact is from.
    const confirmed = (raw: string) =>
      withoutUnconfirmed(
        withoutPastedExcerpts(raw, session.web),
        [...checkedAgainst(), promptTemplate()],
        !input.file,
      );
    const live: Live | undefined = input.live && {
      step: input.live.step,
      ...(input.live.text ? { gate: this.liveGate(input, session, confirmed, input.live.text) } : {}),
    };
    // Now and then the model ends without writing a reply (seen once in 41 eval answers): try once more
    // before the person gets an error message.
    // A step that searched the web and wrote nothing ends the loop too: what it found is kept, so this goes on from
    // there instead of starting the answer again.
    const first = await this.generate(system, messages, input, session, live).catch((err: Error) => {
      if (err.message !== NO_TEXT) throw err;
      const read = err instanceof NoText ? err.read : [];
      logger.warn({ goesOn: read.length > 0 }, "The model returned no text; asking again");
      return this.generate(system, [...messages, ...read], input, session, live);
    });
    live?.gate?.stop();
    // The person wants a check: the check answers, in its own fixed words. Nothing the AI wrote is used.
    if (session.startCheck) {
      logger.info(
        { kind: session.startCheck.kind, country: session.startCheck.country },
        "AI started a check",
      );
      return {
        text: "",
        check: session.startCheck,
        costUsd: first.cost,
      };
    }
    let { text, cost } = first;
    const usage = { steps: first.steps, inputTokens: first.inputTokens, outputTokens: first.outputTokens };
    /** Asks for the reply once more, with a note on what was wrong; if that fails, the draft stands. */
    let read = first.read;
    const redone: string[] = [];
    const again = async (why: string, note: string) => {
      redone.push(why);
      input.live?.step("checking");
      // What it looked up stays in front of it, so the second try is one step, not the whole search once more.
      const next = await this.generate(askAgain(system, note), [...messages, ...read], input, session).catch(
        () => undefined,
      );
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
    // Phone numbers and links: a hard rule, kept in code. One that nothing read or written holds is taken out.
    const rawText = text;
    const checked = confirmed(text);
    if (checked.phones.length > 0 || checked.links.length > 0)
      logger.warn(
        { phones: checked.phones, links: checked.links },
        "Unconfirmed phone numbers or links taken out",
      );
    text = checked.text;
    // Amounts are only watched: the ones found in nothing read are logged and kept in the trace. Ids in square brackets
    // are source marks, not figures. A paper they sent shows its own figures, which nothing here can
    // check, so with a file there is nothing to watch.
    const unsupported = input.file
      ? []
      : unsupportedNumbers(
          text.replace(/\[[^\]\n]*\]|(?:সূত্র|Source)[:* \t]+[\d, ]+$/gm, " "),
          checkedAgainst(),
        );
    if (unsupported.length > 0) logger.info({ unsupported }, "Amounts not found in what was read");
    // The marks after its sentences become sources: chips on the web page, a short list in a chat app (cited.ts). The
    // guide facts it cites name the sections it drew on, in a line kept with the saved reply (source-line.ts).
    const from = this.citeSources(input, session);
    const sent = withSources(text, from, input.lang, input.channel !== "web");
    const line = sourceLineFor(input.kb, citedFacts(text, input.kb), session.ids, input.lang);
    const webUsed = sent.sources.filter((s) => session.web?.some((w) => w.url === s.url)).map((s) => s.url);
    // One line for every answer, so a log shows how often a first draft stood, and how often the web was searched.
    logger.info(
      {
        redone,
        searches: session.searches ?? 0,
        webPages: session.web?.length ?? 0,
        webUsed,
        sources: sent.sources.length,
      },
      "Reply checked",
    );
    return {
      text: tidyAnswer(line ? `${sent.text}\n\n${line}` : sent.text),
      // The searches' cost is in the requests' own (OpenRouter's usage.cost), so the daily budget counts it.
      costUsd: cost,
      trace: {
        seen: session.seen,
        sections: session.sections,
        rawText,
        unsupported,
        ...(checked.phones.length > 0 ? { phonesRemoved: checked.phones } : {}),
        ...(checked.links.length > 0 ? { linksRemoved: checked.links } : {}),
        redone,
        ...(session.web?.length ? { web: session.web.map((w) => w.url) } : {}),
        ...usage,
      },
    };
  }

  /**
   * The web page's live view: each finished sentence, once an unconfirmed phone number or link is taken out of it, tidied
   * as the finished reply is. They see what the bot is doing until the first sentences come.
   */
  private liveGate(
    input: AnswerInput,
    session: ToolSession,
    confirmed: (raw: string) => { text: string },
    emit: (text: string) => void,
  ): LiveGate {
    return new LiveGate({
      emit,
      // Numbered as the finished reply is, so it carries on from what was shown; the list comes with the end.
      tidy: (raw) =>
        tidyAnswer(numberMarks(confirmed(raw).text, this.citeSources(input, session), input.lang).text),
    });
  }

  /** What the marks in a reply may name: the loaded guides, and the web pages and notes found for this reply. */
  private citeSources(input: AnswerInput, session: ToolSession): CiteSources {
    return { kb: input.kb, web: session.web ?? [], notes: session.people ?? [] };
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
    live?: Live,
  ): Promise<Generated> {
    const forcing = canForceTools(model, this.opts.thinks);
    const options: CallOptions = {
      model,
      instructions: system,
      messages,
      tools: guideTools(input.kb, session, this.opts.webSearch),
      stopWhen: [
        stepCountIs(MAX_STEPS),
        // A step that writes the reply and, with it, says what it read is enough has answered: another step would
        // write the reply a second time (local test, 20 Dec 2026).
        // The person wants a check: the check takes over now (start_check).
        hasToolCall("start_check"),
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
        const first = steps[0];
        const lastRequest =
          before && first
            ? lastRequestTokens(stepInputTokens(before.usage), stepInputTokens(first.usage))
            : 0;
        const tooBig = before !== undefined && lastRequest > STEP_TOKENS_GUARD;
        if (tooBig)
          logger.warn(
            { stepNumber, inputTokens: stepInputTokens(before.usage), lastRequest },
            "The last step was very large: writing the reply now",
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
        // Pages a search returned in an earlier step are said again after the cache point: the request no longer
        // holds the results themselves (web-search.ts).
        for (const step of steps) recordWeb(session, step.sources);
        // Searches are capped per request by the tool and per answer here, without touching the tool list (that would
        // undo the prompt cache): OpenRouter's max_tool_calls bounds this request to what is left, and once none is
        // left the model is told so.
        const left = MAX_SEARCHES_PER_ANSWER - (session.searches ?? 0) - searchesIn(steps);
        const web = webSoFar(session.web, left <= 0);
        return {
          ...(left > 0 && this.opts.webSearch
            ? {
                providerOptions: {
                  ...this.opts.providerOptions,
                  openrouter: { ...this.opts.providerOptions?.openrouter, max_tool_calls: left },
                } as never,
              }
            : {}),
          messages: [
            ...withCachePoint(stepMessages),
            ...(web ? [{ role: "user" as const, content: web }] : []),
          ],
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
    const result = live ? await streamed(options, live, session) : await generateText(options);
    for (const step of result.steps) recordWeb(session, step.sources);
    session.searches = (session.searches ?? 0) + searchesIn(result.steps);
    const cost = result.steps.reduce((sum, step) => sum + costOf(step.providerMetadata), 0);
    const u = result.totalUsage;
    // Each step's input, so the logs show how large each request was (STEP_TOKENS_GUARD).
    const perStep = result.steps.map((step, i) => ({
      step: i,
      inputTokens: stepInputTokens(step.usage),
      cacheReadTokens: step.usage.inputTokenDetails?.cacheReadTokens,
      cacheWriteTokens: step.usage.inputTokenDetails?.cacheWriteTokens,
      // Which company ran it (Anthropic, Amazon Bedrock, Google Vertex): each keeps its own cache, so a first step that
      // reads nothing is explained by a change of company (factory.ts STICKY_ROUTE).
      provider: (step.providerMetadata as { openrouter?: { provider?: unknown } } | undefined)?.openrouter
        ?.provider,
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
    // A last step with no text: the reply is the last step that wrote one, if any did (a search step's text came
    // before its tool call once, and the step after it wrote nothing: manual test, 21 Dec 2026).
    let text = result.text;
    if (!text.trim() && !session.startCheck) {
      const last = result.steps.at(-1);
      logger.warn(
        {
          finishReason: result.finishReason,
          lastStepTools: last?.toolCalls.map((c) => c.toolName),
          textPerStep: result.steps.map((st) => st.text.trim().length),
        },
        "The last step wrote no text",
      );
      const wrote = result.steps.findLast((st) => st.text.trim().length >= REPLY_CHARS);
      if (!wrote)
        throw new NoText(
          result.responseMessages.slice(
            0,
            result.responseMessages.findLastIndex((m) => m.role === "tool") + 1,
          ),
        );
      text = wrote.text;
    }
    return {
      text,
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
async function streamed(options: CallOptions, { step, gate }: Live, session: ToolSession) {
  const result = streamText({
    ...(options as Parameters<typeof streamText<Tools>>[0]),
    onError: () => undefined,
  });
  for await (const part of result.fullStream) {
    if (part.type === "start-step") gate?.newStep();
    // A page a search returned: kept at once, so the live view's link check and source numbers know it.
    else if (part.type === "source") recordWeb(session, [part]);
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
