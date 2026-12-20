/**
 * The conversation saved for this browser (GET /api/history), checked before the page shows it: a reload or a
 * new tab shows the same thread instead of the home screen.
 */

export interface RestoredTurn {
  role: "user" | "bot";
  text: string;
  id?: number;
  /** Show 👍/👎 under it: only the latest answer, as in a live chat, and only if it is factual and not yet rated. */
  rate: boolean;
}

export interface Restored {
  turns: RestoredTurn[];
  pending: boolean;
}

const MAX_TURNS = 200;
const MAX_TEXT = 50_000;

/** The server's answer, kept only where it has the expected shape; null if it isn't a history at all. */
export function parseHistory(data: unknown): Restored | null {
  if (!data || typeof data !== "object") return null;
  const { turns, pending } = data as { turns?: unknown; pending?: unknown };
  if (!Array.isArray(turns)) return null;
  const out: RestoredTurn[] = [];
  for (const raw of turns.slice(-MAX_TURNS)) {
    if (!raw || typeof raw !== "object") continue;
    const t = raw as { role?: unknown; text?: unknown; id?: unknown; rate?: unknown };
    if ((t.role !== "user" && t.role !== "bot") || typeof t.text !== "string" || !t.text.trim()) continue;
    const id = Number.isSafeInteger(t.id) && (t.id as number) > 0 ? (t.id as number) : undefined;
    out.push({
      role: t.role,
      text: t.text.slice(0, MAX_TEXT),
      ...(t.role === "bot" && id !== undefined ? { id } : {}),
      rate: t.role === "bot" && id !== undefined && t.rate === true,
    });
  }
  // As in a live chat, only the latest answer asks 👍/👎.
  const lastBot = out.findLastIndex((t) => t.role === "bot");
  out.forEach((t, i) => {
    if (i !== lastBot) t.rate = false;
  });
  return { turns: out, pending: pending === true && out.at(-1)?.role === "user" };
}

/**
 * The answer to the question that was still being answered at load, once it is saved (null while it isn't): the
 * turns after the person's last one. The page sends nothing while it waits, so no newer question can come between.
 */
export function savedAnswer(now: Restored): RestoredTurn[] | null {
  const lastQuestion = now.turns.findLastIndex((t) => t.role === "user");
  const after = now.turns.slice(lastQuestion + 1);
  return after.length > 0 ? after : null;
}
