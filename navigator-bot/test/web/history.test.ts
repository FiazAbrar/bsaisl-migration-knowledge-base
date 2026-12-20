import { describe, expect, it } from "vitest";
import { historyView, PENDING_WINDOW_MS, type SavedTurn } from "../../src/web/history.ts";
import { parseHistory, savedAnswer } from "../../web/src/history.ts";

const now = Date.parse("2026-12-20T10:00:00Z");
let nextId = 1;
function turn(role: "user" | "bot", text: string, extra: Partial<SavedTurn> = {}): SavedTurn {
  return { id: nextId++, role, text, createdAt: new Date(now - 60 * 60_000), rating: null, ...extra };
}

describe("historyView (GET /api/history)", () => {
  it("shows Probash's answers without the source line, with their ids, and asks 👍/👎 only of unrated factual ones", () => {
    const q = turn("user", "Saudi medical test?");
    const a = turn("bot", "Book it at a GAMCA centre.\n\nসূত্র: Saudi Arabia › Step 3");
    const q2 = turn("user", "[Photo] what is this?");
    const b = turn("bot", "It is a visa.\n\nSource: Saudi Arabia › Visa", { rating: "up" });
    const q3 = turn("user", "hello");
    const c = turn("bot", "Hello! Ask me anything.");
    const view = historyView([q, a, q2, b, q3, c], now);
    expect(view.pending).toBe(false);
    expect(view.turns).toEqual([
      { role: "user", text: "Saudi medical test?" },
      { role: "bot", text: "Book it at a GAMCA centre.", id: a.id, rate: true },
      { role: "user", text: "[Photo] what is this?" },
      { role: "bot", text: "It is a visa.", id: b.id, rate: false },
      { role: "user", text: "hello" },
      { role: "bot", text: "Hello! Ask me anything.", id: c.id, rate: false },
    ]);
  });

  it("keeps a reply's list of sources, so the restored page shows its chips", () => {
    const list = '📚 সূত্র:\n[1] ✓ [BMET, 1 ফেব্রুয়ারি 2026](https://bmet.gov.bd/a "Notice")';
    const a = turn(
      "bot",
      `খোলা আছে [1]।\n\n${list}\n\n**সূত্র:** BRAC সৌদি আরব গাইড › Background › Is it open now?`,
    );
    const view = historyView([turn("user", "open?"), a], now);
    expect(view.turns[1]).toEqual({ role: "bot", text: `খোলা আছে [1]।\n\n${list}`, id: a.id, rate: true });
  });

  it("starts at a question when the cap cut one from its answer", () => {
    const view = historyView([turn("bot", "an answer"), turn("user", "next"), turn("bot", "reply")], now);
    expect(view.turns.map((t) => t.text)).toEqual(["next", "reply"]);
    expect(historyView([turn("bot", "only an answer")], now).turns).toEqual([]);
    expect(historyView([], now)).toEqual({ turns: [], pending: false });
  });

  it("says a question is still being answered only if it is the last turn and recent", () => {
    const fresh = turn("user", "still thinking", { createdAt: new Date(now - 5_000) });
    expect(historyView([fresh], now).pending).toBe(true);
    const stale = turn("user", "never answered", { createdAt: new Date(now - PENDING_WINDOW_MS - 1) });
    expect(historyView([stale], now).pending).toBe(false);
  });
});

describe("parseHistory (the page)", () => {
  it("keeps well-formed turns and drops the rest", () => {
    const parsed = parseHistory({
      turns: [
        { role: "user", text: "q" },
        { role: "system", text: "x" },
        { role: "bot", text: 5 },
        { role: "bot", text: "  " },
        null,
        { role: "bot", text: "a", id: 7, rate: true },
      ],
      pending: false,
    });
    expect(parsed).toEqual({
      turns: [
        { role: "user", text: "q", rate: false },
        { role: "bot", text: "a", id: 7, rate: true },
      ],
      pending: false,
    });
    expect(parseHistory(null)).toBeNull();
    expect(parseHistory({ error: "no_session" })).toBeNull();
  });

  it("asks 👍/👎 only under the latest answer, and never without a valid id", () => {
    const parsed = parseHistory({
      turns: [
        { role: "user", text: "q1" },
        { role: "bot", text: "a1", id: 1, rate: true },
        { role: "user", text: "q2" },
        { role: "bot", text: "a2", id: -3, rate: true },
      ],
    });
    expect(parsed?.turns.map((t) => t.rate)).toEqual([false, false, false, false]);
    expect(parsed?.turns[3]).not.toHaveProperty("id");
  });

  it("waits only when the last turn is a question", () => {
    expect(parseHistory({ turns: [{ role: "user", text: "q" }], pending: true })?.pending).toBe(true);
    expect(
      parseHistory({
        turns: [
          { role: "user", text: "q" },
          { role: "bot", text: "a", id: 2 },
        ],
        pending: true,
      })?.pending,
    ).toBe(false);
  });
});

describe("savedAnswer (after a reload mid-answer)", () => {
  it("is null until the answer to the last question is saved, then that answer", () => {
    const before = parseHistory({ turns: [{ role: "user", text: "q" }], pending: true });
    expect(before && savedAnswer(before)).toBeNull();
    const after = parseHistory({
      turns: [
        { role: "user", text: "q" },
        { role: "bot", text: "a", id: 9, rate: true },
      ],
    });
    expect(after && savedAnswer(after)).toEqual([{ role: "bot", text: "a", id: 9, rate: true }]);
  });
});
