/**
 * GET /api/history: the conversation saved for one web session, as the page shows it. One browser, one thread:
 * a reload or a new tab in the same browser shows the same conversation; "New chat" and "delete my data" clear it
 * on the server (store.forget), so the page then starts at home.
 */
import { hasSourceLine, withoutSourceLine } from "../ai/source-line.ts";

/** The most turns sent back: about 50 questions and answers. */
export const HISTORY_MAX_TURNS = 100;

/**
 * How long after a question with no saved answer the page waits for one. An AI answer is saved only when it is
 * finished, so a page reloaded mid-answer sees the question alone until then.
 */
export const PENDING_WINDOW_MS = 2 * 60_000;

export interface SavedTurn {
  id: number;
  role: "user" | "bot";
  text: string;
  createdAt: Date;
  rating: "up" | "down" | null;
}

export interface HistoryTurn {
  role: "user" | "bot";
  text: string;
  /** Probash's turns: the id the 👍/👎 buttons send. */
  id?: number;
  /** A factual answer (one with a source line) not yet rated: the page may ask 👍/👎 under it. */
  rate?: boolean;
}

export interface HistoryView {
  turns: HistoryTurn[];
  /** The last turn is a question still being answered. */
  pending: boolean;
}

/**
 * Saved turns (oldest first) as the page shows them: Probash's text without its source line, the person's as
 * saved (personal numbers already removed; a photo or PDF as its one-line note).
 */
export function historyView(saved: readonly SavedTurn[], now = Date.now()): HistoryView {
  // The cap may cut a question from its answer: start at the first of the person's turns.
  const start = saved.findIndex((t) => t.role === "user");
  const kept = start < 0 ? [] : saved.slice(start);
  const turns = kept.map((t): HistoryTurn => {
    if (t.role === "user") return { role: "user", text: t.text };
    return {
      role: "bot",
      text: withoutSourceLine(t.text),
      id: t.id,
      rate: t.rating === null && hasSourceLine(t.text),
    };
  });
  const last = kept.at(-1);
  const pending = last?.role === "user" && now - last.createdAt.getTime() < PENDING_WINDOW_MS;
  return { turns, pending };
}
