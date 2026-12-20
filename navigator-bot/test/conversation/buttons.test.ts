import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { buttonsCard, MessageHandler } from "../../src/channels/handler.ts";
import type { Answerer } from "../../src/conversation/answerer.ts";
import { choiceLabel, followUpChoices, MAX_LABEL, RatingSampler } from "../../src/conversation/buttons.ts";
import { MESSAGES } from "../../src/conversation/i18n.ts";
import { Conversation, type IncomingMessage } from "../../src/conversation/pipeline.ts";
import type { Database } from "../../src/db/client.ts";
import { Guard } from "../../src/guard/guard.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { Inbox } from "../../src/memory/inbox.ts";
import { MemoryStore, userKey } from "../../src/memory/store.ts";
import { memoryDb } from "../helpers/db.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

describe("followUpChoices", () => {
  it("reads the choices at the end of a real answer, ignoring the source line after them", () => {
    const answer =
      "কিছু কথা।\n\n" +
      'নিয়োগকর্তা বদলের ধাপ জানতে **1** লিখুন, "পালিয়েছে" রিপোর্ট হলে কী করবেন জানতে **2**।\n\n' +
      "**সূত্র:** BRAC কাতার গাইড › Work visa";
    expect(followUpChoices(answer)).toEqual([
      { digit: "1", label: "1. নিয়োগকর্তা বদলের" },
      { digit: "2", label: "2. পালিয়েছে রিপোর্ট" },
    ]);
  });

  it("takes the words after the digit when none come before it", () => {
    expect(followUpChoices("আরও জানতে লিখুন: **1** মেডিকেল, **2** ভিসা").map((c) => c.label)).toEqual([
      "1. মেডিকেল",
      "2. ভিসা",
    ]);
    expect(followUpChoices("Reply *1* for the medical, *2* for the visa.").map((c) => c.label)).toEqual([
      "1. medical",
      "2. visa",
    ]);
  });

  it("reads '**1** লিখলে মেডিকেল' after a question, and choices joined by 'আর'", () => {
    const live = "কোন ধাপ বিস্তারিত জানতে চান? **1** লিখলে মেডিকেল, **2** লিখলে ভিসা যাচাই।";
    expect(followUpChoices(live).map((c) => c.label)).toEqual(["1. মেডিকেল", "2. ভিসা যাচাই"]);
    const joined = "মেডিকেল জানতে **1** লিখুন আর ভিসা জানতে **2** লিখুন।";
    expect(followUpChoices(joined).map((c) => c.label)).toEqual(["1. মেডিকেল", "2. ভিসা"]);
    const unfit = "আনফিট বা বাড়তি টাকা চাইলে কী করবেন জানতে **1** লিখুন, পরের ধাপ (ভিসা যাচাই) জানতে **2**।";
    expect(followUpChoices(unfit).map((c) => c.label)).toEqual(["1. আনফিট বা বাড়তি", "2. পরের ধাপ"]);
  });

  it("doesn't take the next choice's words for a choice offered with 'বা'", () => {
    expect(followUpChoices("মেডিকেল জানতে **1** বা ভিসা জানতে **2** লিখুন।").map((c) => c.label)).toEqual([
      "1. মেডিকেল",
      "2. ভিসা",
    ]);
  });

  it("reads choices named in brackets, or before 'তা', and shows the digit alone when nothing names it", () => {
    const labels = (t: string) => followUpChoices(t).map((c) => c.label);
    expect(labels("উত্তরে লিখুন **1** (কোম্পানির কাজ) বা **2** (বাসার কাজ)।")).toEqual(["1. কোম্পানির কাজ", "2. বাসার কাজ"]);
    expect(labels("আরও জানতে **1** লিখুন (কোম্পানি বদলানোর ধাপ), অথবা **2** (পলাতক রিপোর্ট হলে কী করবেন)।")).toEqual([
      "1. কোম্পানি বদলানোর",
      "2. পলাতক রিপোর্ট হলে",
    ]);
    expect(labels("ঘটনাটা কীভাবে চলে, তা জানতে **1** লিখুন। আপনার খরচ কত পড়বে, তা জানতে **2** লিখুন।")).toEqual([
      "1. ঘটনাটা কীভাবে চলে",
      "2. আপনার খরচ কত",
    ]);
    expect(labels("সমস্যা কি বেতনের? তাহলে **1** লিখুন। দেশে ফেরার উপায় জানতে **2** লিখুন।")).toEqual([
      "1",
      "2. দেশে ফেরার উপায়",
    ]);
  });

  it("reads choices in an English answer, each ending at its full stop", () => {
    const labels = (t: string) => followUpChoices(t).map((c) => c.label);
    expect(
      labels(
        "Reply **1** for the fees you pay in Bangladesh, step by step. Reply **2** to learn how to check an agency.",
      ),
    ).toEqual(["1. fees you pay in", "2. how to check an"]);
    expect(
      labels("Reply **1** to see the legal fees step by step. Reply **2** to see how to check an offer."),
    ).toEqual(["1. legal fees step", "2. how to check an"]);
  });

  it("finds no choices in one offer, a numbered step list, or digits out of order", () => {
    expect(followUpChoices("অনুমতিপত্র কীভাবে খুঁজবেন জানতে **1** লিখুন।")).toEqual([]);
    expect(followUpChoices("1. প্রথম ধাপ\n2. দ্বিতীয় ধাপ")).toEqual([]);
    expect(followUpChoices("**2** বা **1** লিখুন")).toEqual([]);
    expect(followUpChoices("Bold **1** here.\n\nNothing offered at the end.")).toEqual([]);
  });

  it("keeps every label within WhatsApp's 20 characters, on whole words, or the digit alone", () => {
    expect(choiceLabel("1", "বাসার কাজের অধিকার জানতে")).toBe("1. বাসার কাজের");
    expect(choiceLabel("2", "অতিদীর্ঘশব্দযাসাধারণতকখনোআসেনা")).toBe("2");
    for (const c of followUpChoices("খুব লম্বা একটা বিষয় যেটা জানতে চান **1**, আরেকটা লম্বা বিষয় **2**"))
      expect(c.label.length).toBeLessThanOrEqual(MAX_LABEL);
  });
});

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
  it("sends the digit back for a choice, and up/down with the answer's turn for a rating", () => {
    const choices = JSON.stringify(
      buttonsCard({ kind: "choices", choices: [{ digit: "1", label: "1. মেডিকেল" }] }, "bn"),
    );
    expect(choices).toContain('"id":"choice"');
    expect(choices).toContain('"value":"1"');
    expect(choices).toContain(MESSAGES.bn.choose);
    const rate = JSON.stringify(buttonsCard({ kind: "rate", turnId: 42 }, "bn"));
    expect(rate).toContain('"value":"up:42"');
    expect(rate).toContain('"value":"down:42"');
    expect(rate).toContain(MESSAGES.bn.rateAsk);
  });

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
  it("offers an answer's choices as buttons", async () => {
    const reply = await conversation(ai(CHOICES)).handle(msg(`c${n}`, "saudi medical"));
    expect(reply?.buttons).toEqual({
      kind: "choices",
      choices: [
        { digit: "1", label: "1. মেডিকেল" },
        { digit: "2", label: "2. ভিসা" },
      ],
    });
  });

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

  it("posts the buttons after the answer, as a second message", async () => {
    const { handler, posted, thread } = setup(ai(CHOICES));
    await handler.answer(thread as never, msg(`h${n}`, "saudi"), `whatsapp:in-${n}`);
    expect(posted).toHaveLength(2);
    // Sent without its source line (the heading path means nothing to the person); saved with it.
    expect((posted[0] as { markdown: string }).markdown).toBe(
      "উত্তর।\n\nমেডিকেল জানতে **1** লিখুন, ভিসা জানতে **2**।",
    );
    expect(JSON.stringify(posted[1])).toContain('"value":"2"');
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
