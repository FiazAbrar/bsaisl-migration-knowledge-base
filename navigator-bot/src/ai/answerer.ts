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
import { withoutNamedParts } from "../kb/parse.ts";
import { describeError, logger } from "../ops/logger.ts";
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
import { LiveGate } from "./live-gate.ts";
import { withNewsLinks, withNewsMarks } from "./news-line.ts";
import { hasAmount, turnedRatios, unsupportedLinks, unsupportedNumbers, withoutLinks } from "./numbers.ts";
import { countrySummaries, promptTemplate, questionsAsked, systemPromptParts } from "./prompt.ts";
import { withSourceNames } from "./source-line.ts";
import { guideTools, type ToolSession } from "./tools.ts";
import { newsCountry, searchNews } from "./trusted-news.ts";
import { withVideo } from "./video-line.ts";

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
 * The guides' marker for a news-only claim, "(news report)" or "(news report, 2021)", in Bangla: the reply keeps
 * it where the guide doesn't name the paper, so the claim still reads as a report.
 */
export function banglaNewsMarkers(text: string): string {
  return text
    .replace(/\(partly news report, (\d{4})\)/gi, "(আংশিক $1 সালের খবর অনুযায়ী)")
    .replace(/\(partly news report\)/gi, "(আংশিক খবর অনুযায়ী)")
    .replace(/\(news report, (\d{4})\)/gi, "($1 সালের খবর অনুযায়ী)")
    .replace(/\(news report\)/gi, "(খবর অনুযায়ী)");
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
 * Whether a reply that should be in Bangla isn't: more Latin letters than Bangla ones, web addresses aside. The
 * rule sits far up in the instructions and the guides are in English, so now and then the model answers a Banglish
 * message in English (a real tester's second question, 18 Dec 2026).
 */
export function notInBangla(text: string): boolean {
  const words = text.replace(/\S*\w\.\w\S*/g, "");
  return (words.match(/[a-z]/gi) ?? []).length > (words.match(/[\u0980-\u09FF]/g) ?? []).length;
}

/**
 * Whether a reply is in the language it should be. The edit call is told to keep the reply's language, yet once turned an
 * English reply into Bangla (first-draft test, 20 Dec 2026); such an edit is thrown away and the draft is sent.
 */
export function inLanguage(text: string, lang: "en" | "bn"): boolean {
  return notInBangla(text) === (lang === "en");
}

/**
 * The final reply: English digits, news markers in Bangla (an English reply keeps "(news report)"), WhatsApp
 * bold as Markdown bold, no stray blank lines.
 */
export function tidyAnswer(text: string, lang: "en" | "bn" = "bn"): string {
  // A marker copied whole loses the claims it names: the reply has said them already.
  const digits = numberedBullets(englishDigits(withoutNamedParts(text.trim())));
  return toMarkdownBold(lang === "en" ? digits : banglaTaka(banglaNewsMarkers(digits))).replace(
    /\n{3,}/g,
    "\n\n",
  );
}

/**
 * Taka in a Bangla reply is the word after the number ("1,500 টাকা"), as the prompt asks; a reply copying the guides'
 * "Tk 1,500" mixed the two in one list (19 Dec 2026).
 */
export function banglaTaka(text: string): string {
  return text.replace(
    /\bTk\.?\s?(\d[\d,.]*\d|\d)(\s?(?:লাখ|হাজার|কোটি))?(?:\s?টাকা)?/gu,
    (_all, n: string, scale = "") => `${n}${scale} টাকা`,
  );
}

/** A list written with "•" (which WhatsApp doesn't treat as one) is numbered: the prompt's lists are steps or papers. */
export function numberedBullets(text: string): string {
  let n = 0;
  return text
    .split("\n")
    .map((line) => {
      const item = /^\s*•\s+(.*)$/u.exec(line);
      if (!item) {
        if (line.trim() !== "") n = 0;
        return line;
      }
      n += 1;
      return `${n}. ${item[1]}`;
    })
    .join("\n");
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

export class AiAnswerer implements Answerer {
  private readonly opts: AiAnswererOptions;

  constructor(opts: AiAnswererOptions) {
    this.opts = opts;
  }

  async answer(input: AnswerInput): Promise<Answer> {
    const session: ToolSession = {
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
    // A price, a pay or any other figure, in the question or the reply, is something to look up: a reply written
    // without opening a guide came from the short country summaries alone, and said nothing new.
    if (session.seen.length === 0 && (hasAmount(input.text) || hasAmount(text))) {
      logger.warn("The answer used figures but looked nothing up; asking again");
      // Asked again without being made to, it wrote from the summaries once more (manual test, 18 Dec 2026).
      await again("nothing-opened", NOTHING_OPENED, true);
    }
    if (session.theyAre === "starting" && !session.roadShown && session.ids.length > 0 && !showsRoad(text)) {
      logger.info("A first reply left out the way; asking again");
      await again("no-road", NO_ROAD);
    }
    // Ids in square brackets are for the source and video lines: code checks those by itself, and a section id it
    // didn't open was taken for an invented figure, which cost a whole second try.
    const badNumbers = () =>
      unsupportedNumbers(
        text.replace(/\[[^\]\n]*\]|(?:সূত্র|Source)[:* \t]+[\d, ]+$/gm, " "),
        checkedAgainst(),
      );
    const badLinks = () => unsupportedLinks(text, [...checkedAgainst(), promptTemplate()]);
    let unsupported = badNumbers();
    const links = badLinks();
    const turned = turnedRatios(text, checkedAgainst());
    const wrongScript = input.lang === "bn" && notInBangla(text);
    // Someone finding their way asked for the way, not for other people's stories.
    const finding = session.theyAre === "starting" || session.theyAre === "asking";
    // A story is asked for again only where it helps decide: when the model looked for people itself, or the person is
    // weighing an offer. Forced on every reply, it took a second try in 7 of 11 replies and put a stranger's case into
    // answers on the law and on what to do (manual test, 19 Dec 2026).
    const wantsStory = session.askedForPeople === true || session.theyAre === "deciding";
    const nobody = !finding && wantsStory && session.tellNow !== undefined && !/PN\d{4}/.test(text);
    const retried = unsupported.length > 0 || links.length > 0 || turned.length > 0 || wrongScript || nobody;
    if (retried) {
      logger.warn(
        { numbers: unsupported.length, links: links.length, turned: turned.length, wrongScript, nobody },
        "Answer failed a check; asking again",
      );
      await again(
        [
          unsupported.length > 0 && "numbers",
          links.length > 0 && "links",
          turned.length > 0 && "ratio",
          nobody && "nobody",
          wrongScript && "script",
        ]
          .filter(Boolean)
          .join("+"),
        [
          unsupported.length > 0 &&
            `A first draft used numbers that are in nothing it read: ${unsupported.join(", ")}. Open the ` +
              "sections you need. Use one of these numbers only if you find it there, or if it is your own sum and " +
              "you show the numbers it comes from.",
          links.length > 0 &&
            `A first draft gave web addresses that are in nothing it read: ${links.join(", ")}. Give only an ` +
              "address you find in a guide or a search result.",
          turned.length > 0 &&
            `A first draft turned a ratio over: what you read says ${turned.map((n) => `${n} of every 100`).join(", ")}. ` +
              'Write it as "প্রতি 100 জনে … জন".',
          nobody && session.tellNow,
          wrongScript && "A first draft wasn't in Bangla. Write it in Bangla, in Bangla script.",
        ]
          .filter(Boolean)
          .join("\n\n"),
      );
      unsupported = badNumbers();
      if (unsupported.length > 0)
        logger.warn({ count: unsupported.length }, "Numbers still unconfirmed after a retry");
      text = withoutLinks(text, badLinks());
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
        input.live?.step("checking");
        // With the sentences a change quotes, so a log shows what the first draft said.
        redone.push(...changes.map((c) => `edit: ${c.slice(0, 400)}`));
        const edited = await this.edit(editRequest(text, input.text, changes)).catch(() => undefined);
        // An edit that brings in a number the guides don't have, loses a paper from the list, or changes the reply's
        // language, is not used.
        const lostLanguage = edited !== undefined && !inLanguage(edited.text, input.lang);
        if (lostLanguage)
          logger.warn({ lang: input.lang }, "The edit changed the reply's language; the draft is sent");
        if (
          edited &&
          !lostLanguage &&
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
    // One line for every answer, so a log shows how often a first draft stood, by who it was for.
    const linked = withNewsLinks(text, session.newsLines ?? [], input.lang);
    const newsUsed = (session.newsGiven ?? []).filter((u) => linked.includes(u));
    logger.info(
      {
        theyAre: session.theyAre,
        redone,
        newsFor,
        newsGiven: session.newsGiven?.length ?? 0,
        newsUsed,
      },
      "Reply checked",
    );
    const withVideoLink = withVideo(linked, session.people ?? [], input.lang);
    return {
      text: withoutGarbledSympathy(
        tidyAnswer(withSourceNames(withVideoLink, input.kb, session.ids, input.lang), input.lang),
      ),
      costUsd: cost + (session.searchCost ?? 0) + newsCost,
      trace: {
        seen: session.seen,
        sections: session.sections,
        rawText: text,
        retried,
        unsupported,
        redone,
        ...(session.newsGiven?.length ? { news: session.newsGiven } : {}),
        ...(session.theyAre ? { theyAre: session.theyAre } : {}),
        ...usage,
      },
    };
  }

  /**
   * The web page's live view: a sentence is shown once its numbers, links and ratios are found in what was read, and
   * tidied as the finished reply is. A reply that will be asked for again (figures without opening a guide, the
   * wrong language) isn't shown at all, nor one to someone starting out or asking what they need: those are usually
   * asked for again or edited, and text that changes while someone reads it is worse than a wait (1 of 3 replaced in
   * the local test, 20 Dec 2026). They see what the bot is doing instead.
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
        if (session.theyAre === "asking" || session.theyAre === "starting") return false;
        if (session.seen.length === 0 && (hasAmount(input.text) || hasAmount(raw))) return false;
        if (input.lang === "bn" && notInBangla(raw)) return false;
        const against = checkedAgainst();
        return (
          unsupportedNumbers(raw.replace(/\[[^\]\n]*\]/g, " "), against).length === 0 &&
          unsupportedLinks(raw, [...against, promptTemplate()]).length === 0 &&
          turnedRatios(raw, against).length === 0
        );
      },
      tidy: (raw) =>
        withoutGarbledSympathy(
          tidyAnswer(withVideo(withNewsMarks(raw, session.newsLines ?? []), [], input.lang), input.lang),
        ),
    });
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
    const options: CallOptions = {
      model,
      instructions: system,
      messages,
      tools: guideTools(input.kb, session, this.opts.search),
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
    };
    const result = live ? await streamed(options, live) : await generateText(options);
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
