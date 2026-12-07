/**
 * Answers with the AI model (through OpenRouter, so models can be compared and swapped by setting
 * LLM_MODEL). The model picks sections from the guides' contents lists and reads them with read-only tools, then answers following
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
import { logger } from "../ops/logger.ts";
import { type CheckDeps, type CheckSession, checkTools, openedDocument } from "./check-tools.ts";
import { unsupportedNumbers } from "./numbers.ts";
import { systemPromptParts } from "./prompt.ts";
import { guideTools, type ToolSession } from "./tools.ts";
import { decide, withVerdict } from "./verdict.ts";

export const MAX_STEPS = 8;
const NO_TEXT = "The model returned no text";

export interface AiAnswererOptions {
  model: LanguageModel;
  maxOutputTokens: number;
  timeoutMs: number;
  /** Extra options passed to the provider (OpenRouter: privacy and usage accounting). */
  providerOptions?: Record<string, Record<string, unknown>>;
  /** The checking tools (src/ai/check-tools.ts): registers, the agency list, documents. */
  checks?: CheckDeps;
}

/** What the model sees as the person's message when a file came with it. */
export function fileMessage(text: string, mediaType: string): string {
  const what = mediaType === "application/pdf" ? "a PDF" : "a photo or screenshot";
  return `[The person sent ${what}.]${text ? `\n${text}` : ""}`;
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
    .replace(/\(news report, (\d{4})\)/gi, "($1 সালের খবর অনুযায়ী)")
    .replace(/\(news report\)/gi, "(খবর অনুযায়ী)");
}

/** The final reply: English digits, news markers in Bangla, WhatsApp bold as Markdown bold, no stray blank lines. */
export function tidyAnswer(text: string): string {
  return toMarkdownBold(banglaNewsMarkers(englishDigits(text.trim()))).replace(/\n{3,}/g, "\n\n");
}

/** What the model was charged, when the provider reports it (OpenRouter usage accounting). */
export function costOf(providerMetadata: unknown): number {
  const cost = (providerMetadata as { openrouter?: { usage?: { cost?: unknown } } } | undefined)?.openrouter
    ?.usage?.cost;
  return typeof cost === "number" && Number.isFinite(cost) ? cost : 0;
}

export class AiAnswerer implements Answerer {
  readonly mode = "ai" as const;
  private readonly opts: AiAnswererOptions;

  constructor(opts: AiAnswererOptions) {
    this.opts = opts;
  }

  async answer(input: AnswerInput): Promise<Answer> {
    const session: ToolSession = { seen: [], sections: [] };
    // The checking tools share `seen`, so numbers quoted from a document or a register pass the number check.
    const checks: CheckSession = { seen: session.seen };
    const parts = systemPromptParts(input.kb, {
      context: input.context,
      country: input.country,
      channel: input.channel,
    });
    // A cache point at the end of the fixed part, kept 1 hour, so every conversation reuses it (reads cost
    // a tenth of normal input on Anthropic; a 1-hour write costs 2x, but this part is written rarely). The
    // automatic 5-minute one set on the model covers this person's part and the tool steps.
    const system: SystemModelMessage[] = [
      {
        role: "system",
        content: parts.fixed,
        providerOptions: { openrouter: { cacheControl: { type: "ephemeral", ttl: "1h" } } },
      },
      { role: "system", content: parts.conversation },
    ];
    const messages: ModelMessage[] = [
      ...input.context.turns.map(
        (t): ModelMessage =>
          t.role === "user" ? { role: "user", content: t.text } : { role: "assistant", content: t.text },
      ),
      { role: "user", content: input.file ? fileMessage(input.text, input.file.mediaType) : input.text },
      // The file, as if the model had already opened it with look_at_document: it arrives as a tool result,
      // the channel Anthropic recommends for untrusted content, and every step sees it. (Forcing that first
      // tool call with toolChoice is refused by some providers when the model reasons.)
      ...(input.file ? openedDocument(input.file) : []),
    ];

    // Now and then the model ends without writing a reply (seen once in 41 eval answers): try once more
    // before the person gets an error message.
    const first = await this.generate(system, messages, input, session, checks).catch((err: Error) => {
      if (err.message !== NO_TEXT) throw err;
      logger.warn("The model returned no text; asking again");
      return this.generate(system, messages, input, session, checks);
    });
    let { text, cost } = first;
    const usage = { steps: first.steps, inputTokens: first.inputTokens, outputTokens: first.outputTokens };
    let unsupported = unsupportedNumbers(text, session.seen);
    const retried = unsupported.length > 0;
    if (retried) {
      const missing = unsupported;
      logger.warn({ count: missing.length }, "Answer had numbers not found in the guides; asking again");
      const retry = await this.generate(
        system,
        [
          ...messages,
          { role: "assistant", content: text },
          {
            role: "user",
            content:
              `[Automatic check, not from the person] These numbers in your reply are not in the guide text you ` +
              `read: ${missing.join(", ")}. Check them in the guides and correct them, or remove them. ` +
              "Reply again with the full corrected answer only.",
          },
        ],
        input,
        session,
        checks,
      );
      cost += retry.cost;
      usage.steps += retry.steps;
      usage.inputTokens += retry.inputTokens;
      usage.outputTokens += retry.outputTokens;
      unsupported = unsupportedNumbers(retry.text, session.seen);
      if (unsupported.length > 0)
        logger.warn({ count: unsupported.length }, "Numbers still unconfirmed after a retry");
      text = retry.text;
    }
    // A document, or an offer the AI judged: code writes the risk line, and the fixed checks' floor.
    let final = text;
    let document: Answer["document"];
    if (input.file || checks.risk) {
      const verdict = decide(checks.risk, checks.assessment);
      final = withVerdict(text, verdict, checks.assessment, input.lang);
      document = {
        risk: verdict.risk,
        ...(checks.risk ? { agentRisk: checks.risk } : {}),
        ...(checks.reasons ? { reasons: checks.reasons } : {}),
        ...(checks.assessment ? { assessment: checks.assessment } : {}),
      };
      logger.info(
        {
          risk: verdict.risk,
          agentRisk: checks.risk,
          raised: verdict.raised,
          rulesRisk: checks.assessment?.risk,
          looked: checks.lookedAtDocument,
        },
        "AI verdict",
      );
    }
    return {
      text: tidyAnswer(final),
      costUsd: cost,
      ...(document ? { document } : {}),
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

  private async generate(
    system: SystemModelMessage[],
    messages: ModelMessage[],
    input: AnswerInput,
    session: ToolSession,
    checks: CheckSession,
  ): Promise<{ text: string; cost: number; steps: number; inputTokens: number; outputTokens: number }> {
    const countryHint = input.country
      ? this.opts.checks?.catalog.find((c) => c.guide === input.country)?.id
      : undefined;
    const tools = {
      ...guideTools(input.kb, session),
      ...(this.opts.checks
        ? checkTools(
            this.opts.checks,
            {
              channel: input.channel,
              lang: input.lang,
              file: input.file,
              countryHint,
              expected: input.expected,
              limit: input.checkLimit,
            },
            checks,
          )
        : {}),
    };
    const result = await generateText({
      model: this.opts.model,
      instructions: system,
      messages,
      tools,
      // With a file, the first step always opens it, so the model judges what it actually sees.
      stopWhen: stepCountIs(MAX_STEPS),
      maxOutputTokens: this.opts.maxOutputTokens,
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
    };
  }
}
