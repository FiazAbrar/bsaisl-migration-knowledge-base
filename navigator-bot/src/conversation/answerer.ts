/**
 * How a question becomes an answer. Two implementations:
 * - TestModeAnswerer (no AI key): lists the closest sections of the chosen guide, as before.
 * - AiAnswerer (src/ai/answerer.ts): searches and reads the guides with the AI model.
 */
import type { AttachedFile, CheckLimit } from "../ai/check-tools.ts";
import type { AgentRisk } from "../ai/verdict.ts";
import type { DocAssessment } from "../docs/assess.ts";
import type { Expected } from "../docs/evidence.ts";
import type { KnowledgeBase } from "../kb/index.ts";
import type { Channel } from "../memory/store.ts";
import type { ConversationContext } from "./context.ts";
import { type Lang, MESSAGES } from "./i18n.ts";

export interface AnswerInput {
  channel: Channel;
  userKey: string;
  /** The message, personal numbers already removed. */
  text: string;
  lang: Lang;
  /** The guide id chosen for this conversation, if any. */
  country: string | undefined;
  kb: KnowledgeBase;
  context: ConversationContext;
  /** A photo, screenshot or PDF sent with this message (AI mode only). */
  file?: AttachedFile;
  /** An open evidence session: the company the person was asked to search for themselves. */
  expected?: Expected;
  /** The daily limit on register checks, for the AI's checking tools. */
  checkLimit?: CheckLimit;
}

/** The AI's verdict on a document or offer, when it gave one (src/ai/verdict.ts). */
export interface DocumentVerdict {
  risk: AgentRisk;
  /** The AI's own verdict before the fixed checks' floor. */
  agentRisk?: AgentRisk;
  reasons?: string[];
  /** The fixed checks on the document, when they ran. */
  assessment?: DocAssessment;
}

export interface Answer {
  text: string;
  /** What the AI call cost, for the daily budget. */
  costUsd?: number;
  /** How the AI reached the answer (for the evals and logs; never shown to people). */
  trace?: AnswerTrace;
  /** Set when the AI judged a document or offer. */
  document?: DocumentVerdict;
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
}

export interface Answerer {
  readonly mode: "test" | "ai";
  answer(input: AnswerInput): Promise<Answer>;
}

/** Destination guide names for a message, in the person's language. */
export function countryList(kb: KnowledgeBase, lang: Lang): string {
  return kb.countries
    .buttons()
    .map((b) => (lang === "bn" ? b.bn : b.en))
    .join(lang === "bn" ? ", " : ", ");
}

export function guideName(kb: KnowledgeBase, slug: string, lang: Lang): string {
  const button = kb.countries.buttons().find((b) => b.slug === slug);
  if (button) return lang === "bn" ? button.bn : button.en;
  const title = kb.guide(slug)?.title ?? slug;
  return (title.split(":")[0] ?? title).trim();
}

/** Test mode's search: the message, country names removed, in the chosen guide. Shared with the evals. */
export function closestSections(kb: KnowledgeBase, text: string, country: string, limit = 3) {
  return kb.search(kb.countries.strip(text), country, limit);
}

export class TestModeAnswerer implements Answerer {
  readonly mode = "test" as const;

  async answer({ text, lang, country, kb }: AnswerInput): Promise<Answer> {
    const m = MESSAGES[lang];
    if (!country) return { text: m.whichCountry(countryList(kb, lang)) };
    const guide = guideName(kb, country, lang);
    if (!kb.countries.strip(text)) return { text: `${m.testMode}\n${m.guideChosen(guide)}` };
    const hits = closestSections(kb, text, country);
    if (hits.length === 0) return { text: `${m.testMode}\n${m.noMatch(guide)}` };
    const lines = [m.testMode, m.closest(guide)];
    hits.forEach((h, i) => {
      lines.push(`${i + 1}. **${h.path}**\n   ${h.snippet.trim()}`);
    });
    return { text: lines.join("\n") };
  }
}
