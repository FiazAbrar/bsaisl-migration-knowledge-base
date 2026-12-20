/** What turns a question into an answer. The bot's is AiAnswerer (src/ai/answerer.ts); tests use a stand-in. */
import type { KnowledgeBase } from "../kb/index.ts";
import type { Channel } from "../memory/store.ts";
import type { ConversationContext } from "./context.ts";
import type { Lang } from "./i18n.ts";

export interface AnswerInput {
  channel: Channel;
  userKey: string;
  /** The message, personal numbers already removed. */
  text: string;
  lang: Lang;
  kb: KnowledgeBase;
  context: ConversationContext;
  /** The web page's live view while the reply is worked out. */
  live?: LiveView;
  /** The checks switched on here: the AI may hand a message to one instead of answering (ai/tools.ts, start_check). */
  checks?: { company?: boolean; visa?: boolean };
}

/** A check the AI understood the person wants, handed to the check's own fixed conversation (src/checks/chat). */
export interface CheckStart {
  kind: "visa" | "company";
  /** The destination, in English, if they named it or it is clear from the conversation. */
  country?: string;
  /** The company's name, if they gave it (employer check only). */
  company?: string;
}

/** What the bot is doing while it works out a reply, shown on the web page until the reply's text comes. */
export type LiveStep = "reading" | "employers" | "searching" | "people" | "writing" | "checking";

export interface LiveView {
  step: (step: LiveStep) => void;
  /**
   * The reply so far, each time a checked sentence is added (ai/live-gate.ts). The returned answer is still the final
   * word. Absent when the reply will start with something else (what was heard, "personal numbers removed").
   */
  text?: (textSoFar: string) => void;
}

export interface Answer {
  text: string;
  /** What the AI call cost, for the daily budget. */
  costUsd?: number;
  /** How the AI reached the answer (for the logs; never shown to people). */
  trace?: AnswerTrace;
  /** Instead of a reply: the check to start. The check words its own answer, never the AI. */
  check?: CheckStart;
}

export interface AnswerTrace {
  /** Guide text the AI opened (what its numbers were checked against). */
  seen: string[];
  /** Heading paths of the sections it opened, in order. */
  sections: string[];
  /** The model's reply before tidying (digits, bold), to measure what the prompt alone achieves. */
  rawText: string;
  steps: number;
  inputTokens: number;
  outputTokens: number;
  /** True when the number check sent the answer back once. */
  retried: boolean;
  /** Numbers still not found in the guide text after the retry. */
  unsupported: string[];
  /**
   * Every time the first draft was written again or edited, with why ("no-road", "numbers", "edit: Take out prices…"):
   * each is a model call the person waited for. Empty when the first draft was sent.
   */
  redone: string[];
  /** Web addresses of what trusted sites said is new, handed to the model (ai/trusted-news.ts). */
  news?: string[];
  /** Who the reply was for, as the bot took it ("starting", "asking", or the model's own label). */
  theyAre?: string;
}

export interface Answerer {
  answer(input: AnswerInput): Promise<Answer>;
}
