import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  AiAnswerer,
  costOf,
  englishDigits,
  tidyAnswer,
  toMarkdownBold,
  withCachePoint,
  withoutGarbledSympathy,
} from "../../src/ai/answerer.ts";
import { createMemoryUpdater } from "../../src/ai/memory.ts";
import { significantNumbers, unsupportedNumbers } from "../../src/ai/numbers.ts";
import { systemPrompt } from "../../src/ai/prompt.ts";
import type { Database } from "../../src/db/client.ts";
import { Guard } from "../../src/guard/guard.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { MemoryStore } from "../../src/memory/store.ts";
import { memoryDb } from "../helpers/db.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

type DoGenerate = NonNullable<
  NonNullable<ConstructorParameters<typeof MockLanguageModelV4>[0]>["doGenerate"]
>;
type GenerateResult =
  Extract<DoGenerate, (...args: never[]) => unknown> extends (...args: never[]) => PromiseLike<infer R>
    ? R
    : never;

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
};
const text = (t: string, cost = 0.001) => ({
  content: [{ type: "text" as const, text: t }],
  finishReason: { unified: "stop" as const, raw: "stop" },
  usage,
  providerMetadata: { openrouter: { usage: { cost } } },
  warnings: [],
});
const toolCall = (name: string, input: unknown, id = "c1") => ({
  content: [{ type: "tool-call" as const, toolCallId: id, toolName: name, input: JSON.stringify(input) }],
  finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
  usage,
  providerMetadata: { openrouter: { usage: { cost: 0.002 } } },
  warnings: [],
});

/** A fake model that returns the given results one after another and records what it was sent. */
function scripted(results: unknown[]) {
  const prompts: unknown[] = [];
  let i = 0;
  const model = new MockLanguageModelV4({
    doGenerate: async (options) => {
      prompts.push(options.prompt);
      const next = results[Math.min(i, results.length - 1)];
      i++;
      return next as GenerateResult;
    },
  });
  return { model, prompts };
}

let kb: KnowledgeBase;
let cleanup: () => Promise<void>;
let database: Database;

beforeAll(async () => {
  const fixture = await makeKb();
  cleanup = fixture.cleanup;
  kb = await KnowledgeBase.build(fixture.dir);
  database = await memoryDb();
});
afterAll(async () => {
  await database.close();
  await cleanup();
});

const emptyContext = { profile: {}, summary: "", turns: [], overflow: undefined };

describe("numbers check", () => {
  it("finds fees, phone numbers and years, ignoring small step numbers", () => {
    expect(significantNumbers("Pay 165,000 taka by 2026. Step 2. Call ০১৭১১")).toEqual([
      "165000",
      "2026",
      "01711",
    ]);
  });
  it("keeps numbers apart at a comma and space, and joins a phone number's parts", () => {
    expect(significantNumbers("খরচ 1,54,000, ১৫ নভেম্বর 2026; ফোন +880 9610102030")).toEqual([
      "154000",
      "2026",
      "8809610102030",
    ]);
    expect(significantNumbers("7.5 লাখ, 3-4 মাস")).toEqual([]);
  });
  it("checks each end of a range, and never joins numbers across a line", () => {
    expect(unsupportedNumbers("বয়স 25-45 বছর", ["age 25 to 45"])).toEqual([]);
    expect(unsupportedNumbers("RM 1,500-12,000", ["RM 1,500 to RM 12,000"])).toEqual([]);
    expect(unsupportedNumbers("ফি: SR 1,500\n12 মাস পরে", ["fee SR 1,500. Valid 12 months"])).toEqual([]);
    expect(significantNumbers("ফোন 01711-123456")).toEqual(["01711123456"]);
  });
  it("accepts numbers the guides contain and the help lines", () => {
    expect(unsupportedNumbers("The cap is 165,000 taka; call 16135.", ["capped at 165,000 taka"])).toEqual(
      [],
    );
    expect(unsupportedNumbers("The cap is 200,000 taka.", ["capped at 165,000 taka"])).toEqual(["200000"]);
  });

  it("accepts a sum whose numbers are shown, and still catches an invented one", () => {
    const guide = ["wage SR 1,000 a month", "people pay Tk 4-5 lakh", "one riyal is Tk 33"];
    expect(unsupportedNumbers("SR 1,000 × 33 = 33,000 টাকা। 24 মাসে 7,92,000 টাকা।", guide)).toEqual([]);
    expect(unsupportedNumbers("5 লাখ থেকে 1,50,000 দিলে থাকে 3,50,000", [...guide, "1,50,000"])).toEqual([]);
    expect(unsupportedNumbers("বেতন SR 1,000, ভিসা ফি 47,500 টাকা", guide)).toEqual(["47500"]);
    // List numbering, phone numbers and years don't make a number "worked out".
    expect(unsupportedNumbers("1. SR 1,000\n2. ফি 2,000", guide)).toEqual(["2000"]);
    expect(unsupportedNumbers("2 বার 1,000, ফোন 01711123456, 2031 সাল", guide)).toEqual([
      "01711123456",
      "2031",
    ]);
  });
});

describe("helpers", () => {
  it("turns WhatsApp-style bold into Markdown bold, leaving lists and existing bold alone", () => {
    expect(toMarkdownBold("Send *delete my data* now")).toBe("Send **delete my data** now");
    expect(toMarkdownBold("* a list item")).toBe("* a list item");
    expect(toMarkdownBold("already **bold** here")).toBe("already **bold** here");
  });
  it("writes every digit in English and tidies the reply", () => {
    expect(englishDigits("১৫ নভেম্বর 2026, ১,৫৪,০০০ টাকা")).toBe("15 নভেম্বর 2026, 1,54,000 টাকা");
    expect(tidyAnswer(["  *খরচ* ১৬৫০০০", "", "", "", "সূত্র: গাইড  "].join("\n"))).toBe(
      ["**খরচ** 165000", "", "সূত্র: গাইড"].join("\n"),
    );
  });
  it("turns a leaked news marker into Bangla", () => {
    expect(tidyAnswer("ফেরত পাঠানো হয় (news report)। আগে (news report, 2021)")).toBe(
      "ফেরত পাঠানো হয় (খবর অনুযায়ী)। আগে (2021 সালের খবর অনুযায়ী)",
    );
  });
  it("keeps the news marker in English in a reply in English", () => {
    expect(tidyAnswer("Brokers charge more (news report).", "en")).toBe("Brokers charge more (news report).");
  });
  it("tells the AI to answer in English only when the person asked", () => {
    const ctx = { context: emptyContext, channel: "whatsapp" };
    expect(systemPrompt(kb, { ...ctx, lang: "en" })).toContain("Reply language: English.");
    expect(systemPrompt(kb, ctx)).not.toContain("Reply language: English.");
  });
  it("reads OpenRouter's reported cost", () => {
    expect(costOf({ openrouter: { usage: { cost: 0.0123 } } })).toBe(0.0123);
    expect(costOf(undefined)).toBe(0);
  });
  it("fills the prompt's placeholders and adds what the bot remembers", () => {
    const prompt = systemPrompt(
      kb,
      {
        context: { ...emptyContext, profile: { stage: "abroad" }, summary: "Asked about wages." },
        channel: "whatsapp",
      },
      new Date("2026-11-24T00:00:00Z"),
    );
    expect(prompt).toContain("Today is 2026-11-24.");
    expect(prompt).toContain("Malaysia (malaysia)");
    expect(prompt).not.toContain("{{");
    expect(prompt).toContain("- stage: abroad");
    expect(prompt).toContain("Asked about wages.");
    // The AI is never told which country the code thinks this is about.
    expect(prompt).not.toContain("Guide chosen");
    const malaysia = kb.sections.find((s) => s.slug === "malaysia");
    expect(prompt).toContain(`[${malaysia?.id}] ${malaysia?.heading}`);
    expect(prompt).toContain("## Shared guides: contents");
    expect(prompt).toContain("## The countries in one minute");
    // Every country's contents.
    const saudi = kb.sections.find((s) => s.slug === "saudi-arabia");
    expect(prompt).toContain(`[${saudi?.id}] ${saudi?.heading}`);
  });
});

describe("AiAnswerer", () => {
  const input = (text: string) => ({
    channel: "whatsapp" as const,
    userKey: "u",
    text,
    lang: "en" as const,
    kb,
    context: emptyContext,
  });

  it("opens sections from the contents, answers from them and adds up the cost", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, prompts } = scripted([
      toolCall("read_sections", { section_ids: [section?.id] }, "c2"),
      text("Reports say fees are capped at *165,000 taka*."),
    ]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("cost?"),
    );
    expect(answer.text).toBe("Reports say fees are capped at **165,000 taka**.");
    expect(answer.costUsd).toBeCloseTo(0.005);
    expect(JSON.stringify(prompts.at(-1))).toContain("165,000 taka (news report)");
    expect(answer.trace?.sections).toEqual([`${section?.slug} > ${section?.path}`]);
    expect(answer.trace?.steps).toBe(2);
    expect(answer.trace?.retried).toBe(false);
  });

  it("asks again when the answer has a number the guides don't contain", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, prompts } = scripted([
      toolCall("read_sections", { section_ids: [section?.id] }, "c1"),
      text("The fee is 999,999 taka."),
      text("I couldn't confirm the fee in the guide."),
    ]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("fee?"),
    );
    expect(answer.text).toBe("I couldn't confirm the fee in the guide.");
    const again = prompts.at(-1) as { role: string }[];
    expect(JSON.stringify(again.filter((m) => m.role === "system"))).toContain("999999");
    // The draft is not in the conversation, so the model can't answer it as if the person had written it.
    expect(JSON.stringify(again)).not.toContain("999,999");
    // What it looked up is, so it needn't be looked up twice.
    expect(again.filter((m) => m.role !== "system").map((m) => m.role)).toEqual([
      "user",
      "assistant",
      "tool",
    ]);
    expect(answer.trace?.retried).toBe(true);
    expect(answer.trace?.unsupported).toEqual([]);
  });

  it("asks again when a question about money was answered without opening a guide", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, prompts } = scripted([
      text("Don't pay until it is checked."),
      toolCall("read_sections", { section_ids: [section?.id] }, "c1"),
      text("Reports say fees are capped at 165,000 taka."),
    ]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("dalal wants 500,000 taka, ok?"),
    );
    expect(answer.text).toBe("Reports say fees are capped at 165,000 taka.");
    expect(JSON.stringify(prompts.at(-1))).toContain("without opening any guide section");
    expect(answer.trace?.sections).toHaveLength(1);
  });

  it("leaves a reply without figures alone when no guide was needed", async () => {
    const { model } = scripted([text("You're welcome.")]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("thanks"),
    );
    expect(answer.text).toBe("You're welcome.");
    expect(answer.trace?.steps).toBe(1);
  });

  it("asks once more when the model ends without a reply", async () => {
    const { model } = scripted([text(""), text("The guide doesn't cover that.")]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("anything?"),
    );
    expect(answer.text).toBe("The guide doesn't cover that.");
  });
});

describe("memory updater", () => {
  it("updates the profile card and folds old turns into the summary", async () => {
    const store = new MemoryStore(database.db);
    const guard = new Guard(database.db);
    await store.touch("m1");
    for (let i = 0; i < 6; i++)
      await store.addTurn("m1", i % 2 ? "bot" : "user", `message ${i} ${"word ".repeat(60)}`);
    const { model } = scripted([
      text(JSON.stringify({ destination: "Malaysia", stage: "papers in progress", worries: [] })),
      text("They are getting papers for Malaysia."),
    ]);
    const update = createMemoryUpdater({ model, store, guard, contextTokenBudget: 200, timeoutMs: 10_000 });
    await update({ userKey: "m1", lang: "en", channel: "web" });
    const user = await store.get("m1");
    expect(user?.profile).toEqual({ destination: "Malaysia", stage: "papers in progress" });
    expect(user?.summary).toBe("They are getting papers for Malaysia.");
    expect(user?.summarisedTo).toBeGreaterThan(0);
  });
});

describe("withCachePoint", () => {
  // OpenRouter sends each tool result as its own message and gives it the message's mark, or else its own.
  const marks = (messages: ReturnType<typeof withCachePoint>) =>
    messages.flatMap((m) => {
      const own = JSON.stringify(m.providerOptions ?? {}).includes("cacheControl");
      if (m.role !== "tool") return [own];
      return m.content.map((part) => own || JSON.stringify(part).includes("cacheControl"));
    });
  const results = (...ids: string[]) => ({
    role: "tool" as const,
    content: ids.map((id) => ({
      type: "tool-result" as const,
      toolCallId: id,
      toolName: "read_sections",
      output: { type: "text" as const, value: id },
    })),
  });

  it("17 Dec: leaves one mark when several sections are opened side by side", () => {
    const step = withCachePoint([{ role: "user", content: "hi" }, results("a", "b", "c")]);
    expect(marks(step)).toEqual([false, false, false, true]);
  });
  it("moves the mark on at the next step, so they never add up", () => {
    const first = withCachePoint([{ role: "user", content: "hi" }, results("a", "b", "c")]);
    const next = withCachePoint([...first, results("d", "e")]);
    expect(marks(next)).toEqual([false, false, false, false, false, true]);
  });
});

describe("withoutGarbledSympathy", () => {
  it("drops an opening that repeats how long it has been", () => {
    expect(withoutGarbledSympathy("দুই বছর খবর না পেয়ে থাকা খুব কষ্টের। আজই ফোন করুন।")).toBe("আজই ফোন করুন।");
    expect(withoutGarbledSympathy("সাত মাস এভাবে থাকা খুব কঠিন। তবু পথ আছে।")).toBe("পথ আছে।");
  });

  it("keeps sympathy without a time, and openings that say more", () => {
    for (const t of [
      "খবর না পেয়ে অপেক্ষা করা খুব কঠিন। আজই ফোন করুন।",
      "দুই বছর ধরে চাপ, তাই আজই 16699 নম্বরে ফোন করুন। এটা ফ্রি।",
      "সাত মাস পার হলে জরিমানা হয়, এটা ভয়ের। ফোন করুন।",
      "আপনার ভয়টা ঠিক: কৃষি ভিসায় 9 মাস পরে ফিরতে হয়। কাগজ দেখুন।",
      "দুই বছর খবর না পেয়ে থাকা খুব কষ্টের।",
    ])
      expect(withoutGarbledSympathy(t)).toBe(t);
  });
});
