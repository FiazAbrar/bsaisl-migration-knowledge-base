/**
 * Which AI model does what. This is the only place models are chosen: a change is reviewed and tested like
 * any other code, and every copy of the bot runs the same ones. Servers hold the OpenRouter key, not the model.
 * Ids and prices: openrouter.ai/models.
 */
export const MODELS = {
  /** Answers people. 17 Dec 2026: about 20 times cheaper than Sonnet 5.5, close on two real questions. */
  answer: "anthropic/claude-haiku-5.5",
  /** The profile card and the running summary. */
  memory: "anthropic/claude-haiku-5.5",
  /** Reads photos, screenshots and PDFs. */
  documents: "anthropic/claude-haiku-5.5",
  /** Writes voice messages down. */
  voice: "google/gemini-3.5-flash-lite",
} as const;
