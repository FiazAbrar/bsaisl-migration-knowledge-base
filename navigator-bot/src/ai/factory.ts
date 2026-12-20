/** Sets up the AI model that answers questions. The models are chosen in models.ts. */
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import type { LanguageModel } from "ai";
import { type Config, requireAiKey } from "../config.ts";
import type { Answerer } from "../conversation/answerer.ts";
import type { ConversationDeps } from "../conversation/pipeline.ts";
import type { Guard } from "../guard/guard.ts";
import type { MemoryStore } from "../memory/store.ts";
import { AiAnswerer } from "./answerer.ts";
import { createMemoryUpdater } from "./memory.ts";
import { ANSWER_TEMPERATURE, MODELS } from "./models.ts";
import { webSearchTool } from "./web-search.ts";

export interface AnswererSetup {
  answerer: Answerer;
  afterAnswer?: ConversationDeps["afterAnswer"];
}

/**
 * An OpenRouter model, from any company that runs it (more companies, fewer "rate-limited" failures: until 18 Dec
 * 2026 only those that store nothing were used; docs/PRIVACY.md says what that means). It reports what it cost, and
 * turns on Anthropic's automatic prompt caching (a cache point after the last message, moved forward each step of
 * the tool loop), kept 5 minutes. The shared fixed part has its own 1-hour cache point (src/ai/answerer.ts).
 * Models that cache on their own ignore it. https://openrouter.ai/docs/features/prompt-caching
 */
export function openRouterModel(apiKey: string, model: string, reasoningTokens = 0): LanguageModel {
  const openrouter = createOpenRouter({ apiKey, appName: "BSAISL Migration Navigator" });
  return openrouter.chat(model, {
    usage: { include: true },
    cache_control: { type: "ephemeral" },
    // A fixed thinking budget, if one is set; otherwise the model thinks as much as it needs.
    ...(reasoningTokens > 0 ? { reasoning: { max_tokens: reasoningTokens } } : {}),
    extraBody: { session_id: STICKY_ROUTE },
  });
}

/**
 * One routing key for every request, so OpenRouter sends them all to the same company and the fixed part of the prompt
 * (about 70,000 tokens) is read from that company's cache. Without it OpenRouter keys a conversation on its first
 * message, so each new conversation could land on a company (Anthropic, Bedrock, Vertex) whose cache is cold: in every
 * Sonnet answer logged on 20 and 21 Dec 2026 (9 of 9, run one after another) the first step read nothing from the
 * cache and wrote the whole fixed part again, about 18 of the 31 cents a reply. It names no person or conversation.
 * https://openrouter.ai/docs/features/prompt-caching (provider sticky routing)
 */
export const STICKY_ROUTE = "navigator-answers";

export function createAnswerer(config: Config, deps: { store: MemoryStore; guard: Guard }): AnswererSetup {
  const { ai } = config;
  const apiKey = requireAiKey(config);
  const answerer = new AiAnswerer({
    model: openRouterModel(apiKey, ai.model, ai.reasoningTokens),
    fallback: openRouterModel(apiKey, MODELS.answerFallback, ai.reasoningTokens),
    webSearch: webSearchTool(apiKey),
    timeoutMs: ai.timeoutMs,
    ...(ai.reasoningTokens > 0 ? {} : { temperature: ANSWER_TEMPERATURE }),
    decideSources: true,
    thinks: ai.reasoningTokens > 0,
  });
  const afterAnswer = createMemoryUpdater({
    model: openRouterModel(apiKey, ai.smallModel),
    store: deps.store,
    guard: deps.guard,
    contextTokenBudget: ai.contextTokenBudget,
    timeoutMs: ai.timeoutMs,
  });
  return { answerer, afterAnswer };
}
