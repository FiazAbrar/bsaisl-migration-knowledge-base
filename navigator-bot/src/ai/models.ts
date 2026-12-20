/**
 * Which AI model does what. This is the only place models are chosen: a change is reviewed and tested like
 * any other code, and every copy of the bot runs the same ones. Servers hold the OpenRouter key, not the model.
 * Ids and prices: openrouter.ai/models.
 */
export const MODELS = {
  /**
   * Answers people. 21 Dec 2026: Haiku 5.5 misread casual Bangla, Banglish and dialect (71% in a blind test of 26
   * real-style messages x 3, e.g. "mamur beta" as a real cousin); Sonnet 5.5 scored 98% and answered well through the
   * whole bot, a crisis message included. Gemini Helium read the messages well on its own (92%); once it could run our
   * tools (it refused a forced tool choice: answerer.ts canForceTools), its answers through the whole bot were about
   * twice as long as Sonnet's, piled on statistics nobody asked for, cited a source for a figure the source doesn't
   * give, and cost about as much (24 cents a reply). bot-sessions/model-e2e/helium-real/.
   */
  answer: process.env.TEST_MODEL ?? "anthropic/claude-sonnet-5.5", // TEST_MODEL: for comparing models on a PC only
  /** Answers when the one above is rate-limited or down: a different model, so one outage doesn't stop both. */
  answerFallback: "anthropic/claude-haiku-5.5",
  /** The profile card and the running summary. */
  memory: "anthropic/claude-haiku-5.5",
  /**
   * Reads the screenshots the company and visa checks ask for, and documents sent to the API. A photo or PDF sent in
   * the chat is read by the answering model with the message.
   */
  documents: "anthropic/claude-haiku-5.5",
  /** Writes voice messages down. */
  voice: "google/gemini-3.5-flash-lite",
} as const;

/**
 * The engine behind the answering model's web search (web-search.ts): "exa", whose page text can be capped, or
 * "native" (Anthropic's own search), which added about 25k tokens a search and pushed requests past 200k (manual test,
 * 21 Dec 2026). Switch back here once native search can be kept small.
 */
export const WEB_SEARCH_ENGINE: "exa" | "native" = "exa";

/**
 * No limit is set on how long the AI may think or write. Haiku 5.5 thinks before it answers, about 2,000 tokens
 * on a hard question, and any limit counts that too: at 3,000, answers stopped mid-sentence, and at 300 the
 * bot couldn't save what it had learned about a person. How long an answer should be is said in the prompt.
 */

/**
 * How freely the answering model picks its words. With the default, the same question asked twice in a row got two
 * different lists of steps and a different cost range (manual test, 18 Dec 2026); lower keeps the facts steady.
 * Not sent when a thinking budget is set: providers allow only the default then.
 */
export const ANSWER_TEMPERATURE = 0.3;

/** How long to wait for one answer, thinking and opening guide sections included. */
export const AI_TIMEOUT_MS = 120_000;

/** How much of a conversation the AI sees word for word (tokens); older messages are summarised. */
export const HISTORY_TOKENS = 30_000;
