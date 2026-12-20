import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buttonsCard, MessageHandler } from "../../src/channels/handler.ts";
import type { Answerer } from "../../src/conversation/answerer.ts";
import { RatingSampler } from "../../src/conversation/buttons.ts";
import { MESSAGES } from "../../src/conversation/i18n.ts";
import { Conversation, type IncomingMessage } from "../../src/conversation/pipeline.ts";
import type { Database } from "../../src/db/client.ts";
import { Guard } from "../../src/guard/guard.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { Inbox } from "../../src/memory/inbox.ts";
import { MemoryStore, userKey } from "../../src/memory/store.ts";
import { memoryDb } from "../helpers/db.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

describe("RatingSampler", () => {
  it("asks about the first answer, then one in every n, per person", () => {
    const s = new RatingSampler(3);
    expect([1, 2, 3, 4, 5, 6, 7].map(() => s.next("a"))).toEqual([
      true,
      false,
      false,
      true,
      false,
      false,
      true,
    ]);
    expect(s.next("b")).toBe(true);
    expect(new RatingSampler(0).next("a")).toBe(false);
    expect(new RatingSampler(1).next("a") && new RatingSampler(1).next("a")).toBe(true);
  });
});

describe("buttonsCard", () => {
  it("sends a menu item's name back, under labels that fit WhatsApp's 20 characters", () => {
    const menu = JSON.stringify(buttonsCard({ kind: "menu", items: ["company", "visa", "help"] }, "bn"));
    expect(menu).toContain('"id":"menu"');
    for (const v of ["company", "visa", "help"]) expect(menu).toContain(`"value":"${v}"`);
    expect(menu).toContain(MESSAGES.bn.menuAsk);
    for (const lang of ["bn", "en"] as const) {
      const m = MESSAGES[lang];
      for (const label of [m.menuCompany, m.menuVisa, m.menuHelp])
        expect(label.length).toBeLessThanOrEqual(20);
    }
  });
});

describe("help text", () => {
  it("offers only what is switched on, and always ends with the urgent-help numbers", () => {
    const all = { company: true, visa: true, files: true, voice: true };
    const full = MESSAGES.bn.help(all);
    for (const words of ["**কোম্পানি যাচাই**", "**ভিসা যাচাই**", "**ছবি বা PDF**", "**ভয়েস মেসেজে**"])
      expect(full).toContain(words);
    const none = MESSAGES.bn.help({ company: false, visa: false, files: false, voice: false });
    expect(none).not.toContain("কোম্পানি যাচাই");
    expect(none).not.toContain("ভয়েস");
    for (const text of [full, none, MESSAGES.en.help(all)]) expect(text).toMatch(/16135[^\n]*$/);
  });
});

// --- With a database: the pipeline, the handler and the store together ---

let kb: KnowledgeBase;
let cleanupKb: () => Promise<void>;
let database: Database;
let store: MemoryStore;
let inbox: Inbox;
let n = 0;

beforeAll(async () => {
  const fixture = await makeKb();
  cleanupKb = fixture.cleanup;
  kb = await KnowledgeBase.build(fixture.dir);
  database = await memoryDb();
});
afterAll(async () => {
  await database.close();
  await cleanupKb();
});
beforeEach(() => {
  store = new MemoryStore(database.db);
  inbox = new Inbox(database.db);
  n++;
});

/** An answerer that replies with a fixed text. */
const ai = (text: string): Answerer => ({ answer: async () => ({ text }) });
const FACTUAL = "উত্তর।\n\n*সূত্র:* BRAC সৌদি আরব গাইড › Background";
const CHOICES = "উত্তর।\n\nমেডিকেল জানতে **1** লিখুন, ভিসা জানতে **2**।\n\n*সূত্র:* BRAC সৌদি আরব গাইড › Step 1";

function conversation(answerer: Answerer, every = 3) {
  return new Conversation({
    kb: () => kb,
    store,
    guard: new Guard(database.db),
    answerer,
    contextTokenBudget: 3000,
    ratingSampler: new RatingSampler(every),
  });
}
const msg = (
  key: string,
  text: string,
  channel: IncomingMessage["channel"] = "whatsapp",
): IncomingMessage => ({
  channel,
  userKey: key,
  kind: "text",
  text,
});

describe("Conversation buttons", () => {
  it("asks 'was this useful?' about a factual answer, with its stored turn", async () => {
    const key = `r${n}`;
    const reply = await conversation(ai(FACTUAL)).handle(msg(key, "saudi cost"));
    expect(reply?.buttons?.kind).toBe("rate");
    const turnId = reply?.buttons?.kind === "rate" ? reply.buttons.turnId : 0;
    const turns = await store.recentTurns(key, 5);
    expect(turns.find((t) => t.id === turnId)?.role).toBe("bot");
  });

  it("shows no buttons on the web, or with ratings off on an answer without choices", async () => {
    expect((await conversation(ai(FACTUAL)).handle(msg(`w${n}`, "saudi", "web")))?.buttons).toBeUndefined();
    expect((await conversation(ai(FACTUAL), 0).handle(msg(`o${n}`, "saudi")))?.buttons).toBeUndefined();
    expect((await conversation(ai(CHOICES)).handle(msg(`t${n}`, "saudi", "web")))?.buttons).toBeUndefined();
  });

  it("answers 'help' with the examples and a menu, and greets with the menu, never on the web", async () => {
    const conv = conversation(ai(FACTUAL));
    const help = await conv.handle(msg(`help${n}`, "সাহায্য"));
    expect(help?.text).toContain(
      MESSAGES.bn.help({ company: false, visa: false, files: false, voice: false }),
    );
    // No check is switched on in this conversation: the menu offers only the examples.
    expect(help?.buttons).toEqual({ kind: "menu", items: ["help"] });
    expect((await conv.handle(msg(`hi${n}`, "hi")))?.buttons).toEqual({ kind: "menu", items: ["help"] });
    expect((await conv.handle(msg(`hw${n}`, "help", "web")))?.buttons).toBeUndefined();
  });
});

describe("the source line", () => {
  it("is left out of the reply people see and kept in the saved conversation", async () => {
    const key = `src${n}`;
    const reply = await conversation(ai(CHOICES)).handle(msg(key, "saudi medical"));
    expect(reply?.text).not.toContain("সূত্র");
    expect(reply?.text.endsWith("ভিসা জানতে **2**।")).toBe(true);
    const turns = await store.recentTurns(key, 5);
    expect(turns.find((t) => t.role === "bot")?.text).toContain("*সূত্র:* BRAC সৌদি আরব গাইড › Step 1");
  });

  it("marks a factual web answer so the page can ask 👍/👎, and not other replies", async () => {
    expect((await conversation(ai(FACTUAL)).handle(msg(`wr${n}`, "saudi", "web")))?.rate).toBe(true);
    expect((await conversation(ai(FACTUAL)).handle(msg(`wa${n}`, "saudi")))?.rate).toBeUndefined();
    expect(
      (await conversation(ai("কোনো গাইড লাগেনি।")).handle(msg(`wn${n}`, "saudi", "web")))?.rate,
    ).toBeUndefined();
  });
});

describe("MemoryStore.rate", () => {
  it("stores one rating per answer, replaced by a second tap, and refuses someone else's answer", async () => {
    const key = `s${n}`;
    await store.touch(key);
    await store.touch(`other${n}`);
    const asked = await store.addTurn(key, "user", "q");
    const answered = await store.addTurn(key, "bot", "a");
    expect(await store.rate(key, answered, "up")).toBe(true);
    expect(await store.rate(key, answered, "down")).toBe(true);
    expect(await store.rate(`other${n}`, answered, "up")).toBe(false);
    expect(await store.rate(key, asked, "up")).toBe(false);
    const rows = await database.db.execute(`select rating from feedback where turn_id = ${answered}`);
    expect((rows as unknown as { rows: { rating: string }[] }).rows.map((r) => r.rating)).toEqual(["down"]);
    // "delete my data" takes the rating with the answer.
    await store.forget(key);
    const left = await database.db.execute(
      `select count(*)::int as n from feedback where turn_id = ${answered}`,
    );
    expect((left as unknown as { rows: { n: number }[] }).rows[0]?.n).toBe(0);
  });
});

describe("MessageHandler", () => {
  const SECRET = "test-secret";
  function setup(answerer: Answerer) {
    const conv = conversation(answerer);
    const handler = new MessageHandler({
      conversation: conv,
      inbox,
      userHashSecret: SECRET,
      rate: (k, t, r) => store.rate(k, t, r),
    });
    const posted: unknown[] = [];
    const thread = {
      id: "whatsapp:p:u",
      post: vi.fn(async (m: unknown) => void posted.push(m)),
      startTyping: vi.fn(async () => undefined),
    };
    return { handler, posted, thread };
  }
  const event = (actionId: string, value: string, userId: string, thread: unknown) =>
    ({
      actionId,
      value,
      threadId: "whatsapp:p:u",
      messageId: `tap-${n}-${value}`,
      user: { userId, isMe: false },
      thread,
    }) as never;

  it("posts an answer that offers numbered choices without buttons under it", async () => {
    const { handler, posted, thread } = setup(ai(CHOICES));
    await handler.answer(thread as never, msg(`h${n}`, "saudi"), `whatsapp:in-${n}`);
    expect(JSON.stringify(posted)).not.toContain('"id":"choice"');
    // Sent without its source line (the heading path means nothing to the person); saved with it.
    expect((posted[0] as { markdown: string }).markdown).toBe(
      "উত্তর।\n\nমেডিকেল জানতে **1** লিখুন, ভিসা জানতে **2**।",
    );
  });

  it("on the web, sends a factual answer's text and then the 👍/👎 flag", async () => {
    const { handler, posted, thread } = setup(ai(FACTUAL));
    await handler.answer(thread as never, msg(`hw${n}`, "saudi", "web"), `web:in-${n}`);
    expect(posted).toHaveLength(1);
    const parts: unknown[] = [];
    for await (const part of posted[0] as AsyncIterable<unknown>) parts.push(part);
    expect(parts).toEqual(["উত্তর।", { type: "plan_update", title: "rate" }]);
  });

  it("answers a tapped choice as if its digit had been typed", async () => {
    const asked: string[] = [];
    const answerer: Answerer = {
      answer: async (input) => {
        asked.push(input.text);
        return { text: "মেডিকেলের ধাপ।" };
      },
    };
    const { handler, posted, thread } = setup(answerer);
    await handler.onAction(event("choice", "1", `wa${n}`, thread));
    expect(asked).toEqual(["1"]);
    expect((posted[0] as { markdown: string }).markdown.startsWith("মেডিকেলের ধাপ।")).toBe(true);
    // Anything but 1-3 is ignored.
    await handler.onAction(event("choice", "9", `wa${n}`, thread));
    expect(asked).toHaveLength(1);
  });

  it("answers a tapped menu item as if its words had been typed, and ignores an unknown one", async () => {
    const asked: string[] = [];
    const answerer: Answerer = {
      answer: async (input) => {
        asked.push(input.text);
        return { text: "উত্তর।" };
      },
    };
    const { handler, posted, thread } = setup(answerer);
    await handler.onAction(event("menu", "help", `wm${n}`, thread));
    expect((posted[0] as { markdown: string }).markdown).toContain("যেভাবে আমাকে ব্যবহার করতে পারেন");
    expect(asked).toEqual([]);
    // With no company check switched on, the words reach the AI, as typed words would.
    await handler.onAction(event("menu", "company", `wm${n}`, thread));
    expect(asked).toEqual(["কোম্পানি যাচাই"]);
    await handler.onAction(event("menu", "toString", `wm${n}`, thread));
    expect(asked).toHaveLength(1);
  });

  it("stores a rating from the person whose answer it is, and thanks them", async () => {
    const { handler, posted, thread } = setup(ai(FACTUAL));
    const key = userKey(`whatsapp:wa-r${n}`, SECRET);
    await store.touch(key);
    const turn = await store.addTurn(key, "bot", "a");
    await handler.onAction(event("rate", `down:${turn}`, `wa-r${n}`, thread));
    expect(posted).toEqual([{ markdown: MESSAGES.bn.rateSorry }]);
    // Someone else's tap on that answer is neither stored nor thanked.
    await handler.onAction(event("rate", `up:${turn}`, `stranger${n}`, thread));
    expect(posted).toHaveLength(1);
  });
});
