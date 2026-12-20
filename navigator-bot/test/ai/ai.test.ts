import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import {
  AiAnswerer,
  costOf,
  englishDigits,
  tidyAnswer,
  toMarkdownBold,
  withCachePoint,
  withoutGarbledSympathy,
} from "../../src/ai/answerer.ts";
import { createMemoryUpdater, fitProfile, profileOutput } from "../../src/ai/memory.ts";
import { significantNumbers, unsupportedNumbers } from "../../src/ai/numbers.ts";
import { figuresIn, statusToldFor, systemPrompt, whereWeAre } from "../../src/ai/prompt.ts";
import { profileCard } from "../../src/conversation/context.ts";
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
  const calls: { toolChoice?: unknown; temperature?: number }[] = [];
  let i = 0;
  const model = new MockLanguageModelV4({
    doGenerate: async (options) => {
      prompts.push(options.prompt);
      calls.push({ toolChoice: options.toolChoice, temperature: options.temperature });
      const next = results[Math.min(i, results.length - 1)];
      i++;
      return next as GenerateResult;
    },
  });
  return { model, prompts, calls };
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

/** What the memory model answers when it knows nothing: every field required, blank (see profileOutput). */
const blankProfile = Object.fromEntries(
  Object.entries(profileOutput.shape).map(([k, f]) => [
    k,
    f instanceof z.ZodArray ? [] : f instanceof z.ZodEnum ? "unknown" : "",
  ]),
);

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
  it("turns a leaked 'partly' marker into Bangla too", () => {
    expect(tidyAnswer("খরচ 9,000 টাকার বেশি নয় (partly news report)। আগে (partly news report, 2023)")).toBe(
      "খরচ 9,000 টাকার বেশি নয় (আংশিক খবর অনুযায়ী)। আগে (আংশিক 2023 সালের খবর অনুযায়ী)",
    );
  });
  it("keeps the news marker in English in a reply in English", () => {
    expect(tidyAnswer("Brokers charge more (news report).", "en")).toBe("Brokers charge more (news report).");
  });
  it("drops the claim a copied 'partly' marker names, in either language", () => {
    const leaked =
      "Najiz-এ আবেদন করা যায় (partly news report; only this is reported: «The ministry (June 2026): no lawsuit»)।";
    expect(tidyAnswer(leaked)).toBe("Najiz-এ আবেদন করা যায় (আংশিক খবর অনুযায়ী)।");
    expect(
      tidyAnswer("Apply on Najiz (partly news report, 2023; only this is reported: «a»; «b»).", "en"),
    ).toBe("Apply on Najiz (partly news report, 2023).");
  });
  it("tells the AI the reply language every time", () => {
    const ctx = { context: emptyContext, channel: "whatsapp" };
    expect(systemPrompt(kb, { ...ctx, lang: "en" })).toContain("Reply language: English.");
    expect(systemPrompt(kb, ctx)).not.toContain("Reply language: English.");
    expect(systemPrompt(kb, ctx)).toContain("Reply language: Bangla");
  });
  it("says where the conversation was, and when the new message names another country", () => {
    const turns = [
      { id: 1, role: "user" as const, text: "oman e ki lagbe", createdAt: new Date() },
      {
        id: 2,
        role: "bot" as const,
        text: "ওমানে এখন নতুন ভিসা বন্ধ।\n*সূত্র:* BRAC ওমান গাইড › Background › Is it open now",
        createdAt: new Date(),
      },
    ];
    const context = { ...emptyContext, turns };
    expect(whereWeAre(context, "beton koto?")).toEqual([
      "The last reply drew on: BRAC ওমান গাইড › Background › Is it open now",
      "Earlier replies already told them whether Oman is open now. Don't say it again, unless they ask to go there or " +
        "to pay for a job there; then a few words are enough.",
    ]);
    expect(whereWeAre(context, "tahole saudi te jabo?")[2]).toContain(
      "Their new message names Saudi Arabia, and the last reply was about Oman",
    );
    expect(whereWeAre(context, "oman na hole saudi?")).toHaveLength(2);
    expect(whereWeAre(emptyContext, "saudi")).toEqual([]);
  });
  it("has one way to answer: no rule that forces a question or a repeat", () => {
    const prompt = systemPrompt(kb, { context: emptyContext, channel: "whatsapp" });
    expect(prompt).toContain("Before every reply, decide three things");
    // 18 Dec 2026 review: these made every reply end in a question and repeat the route's status.
    expect(prompt).not.toContain("one question in each reply");
    expect(prompt).not.toContain("never wait for a follow-up");
    expect(prompt).not.toContain("whatever language or script the person writes in");
  });
  it("knows from the cited sections which countries' status was already given, in any earlier reply", () => {
    const bot = (id: number, text: string) => ({ id, role: "bot" as const, text, createdAt: new Date() });
    const turns = [
      bot(
        1,
        "Oman is closed.\n\n**Source:** BRAC Oman guide › Background › Is it open now, and who can go? › Status",
      ),
      bot(
        2,
        "Pay is RO 90.\n\n**Source:** BRAC Oman guide › Work visa › Pay | BRAC Saudi Arabia guide › Start here › Can you go now?",
      ),
      bot(
        3,
        "In Saudi you may move after 12 months.\n\n**Source:** BRAC Saudi Arabia guide › Changing employer",
      ),
    ];
    expect(statusToldFor({ ...emptyContext, turns })).toEqual(["oman", "saudi-arabia"]);
    // A guide named next to another guide's status section doesn't count as told.
    expect(statusToldFor({ ...emptyContext, turns: [turns[2] ?? bot(0, "")] })).toEqual([]);
    expect(
      statusToldFor({
        ...emptyContext,
        turns: [bot(4, "x\n\nSource: BRAC Malaysia guide › Pay | BRAC Oman guide › Can you go now?")],
      }),
    ).toEqual(["oman"]);
  });
  it("shows the next reply the figures the last one gave, so an offer's sums aren't given twice", () => {
    // The updated bot's first reply to "amar ekta offer ache saudi theke, cleaner visa, 5 lakh taka chay" (Phase 3).
    const first =
      "আজ 5 লাখ টাকা দেবেন না। সৌদিতে সরকারের হিসাবে সব খরচ মিলিয়ে সর্বোচ্চ 1.65 লাখ টাকা হওয়ার কথা, আর বাস্তবে " +
      "পুরুষ কর্মীরা সাধারণত 4 থেকে 5 লাখ টাকা দেন। ক্লিনারের বেতন প্রায়ই SR 1,000-1,200 বলা হয়, কিন্তু অনেকে পান মাত্র SR " +
      "500। SR 800 বেতনের একজন কর্মী মাসে প্রায় 8,250 টাকা রাখতে পারেন, সেই হিসাবে 5 লাখ শোধ হতে প্রায় 5 বছর লাগবে। " +
      "ভিসা নম্বরটা (10 অঙ্ক) পাঠান। 8001000125 নম্বরে ফোন করুন।\n\n*সূত্র:* BRAC সৌদি আরব গাইড › Offer";
    expect(figuresIn(first)).toEqual([
      "5 লাখ টাকা",
      "1.65 লাখ টাকা",
      "4 থেকে 5 লাখ টাকা",
      "SR 1,000-1,200",
      "SR 500",
      "SR 800",
      "8,250 টাকা",
      "5 লাখ",
      "5 বছর",
    ]);
    const context = {
      ...emptyContext,
      turns: [
        { id: 1, role: "user" as const, text: "amar ekta offer ache", createdAt: new Date() },
        { id: 2, role: "bot" as const, text: first, createdAt: new Date() },
      ],
    };
    const lines = whereWeAre(context, "eta ki nibo?");
    expect(lines[1]).toBe(
      "Figures the last reply already gave: 5 লাখ টাকা; 1.65 লাখ টাকা; 4 থেকে 5 লাখ টাকা; SR 1,000-1,200; SR 500; " +
        "SR 800; 8,250 টাকা; 5 লাখ; 5 বছর. Don't give them again; if the new question needs one, refer back to it in a few words.",
    );
    expect(figuresIn("কোনো সংখ্যা নেই।\n*সূত্র:* 2 বছর")).toEqual([]);
  });
  it("holds the Phase 3 fixes in the prompt: official facts, follow-ups, warmth, plain sources, totals, dates", () => {
    const prompt = systemPrompt(kb, { context: emptyContext, channel: "whatsapp" });
    // Mixed sources: only the quoted part is reported; the Najiz rule stays official.
    expect(prompt).toContain("only this is reported");
    expect(prompt).toContain("Najiz route for unpaid wages is an official rule");
    expect(prompt).not.toContain("any other figure in it is a reported one");
    // Repetition: an offer is checked once; the debt sum isn't redone.
    expect(prompt).toContain("The check is done once for each offer");
    expect(prompt).toContain("unless an earlier reply already gave that sum");
    // Warmth for hardship told as a question, never a stock line.
    expect(prompt).toContain("Often the hardship is in the question itself");
    expect(prompt).toContain('"I understand your concern"');
    // No research-log wording, in any language: one rule about whose words the guides are, not a list of phrases
    // (Phase 5). Uncertainty is still said.
    expect(prompt).toContain('you never talk about "the guide" or what it has');
    expect(prompt).not.toContain("UAE গাইডে");
    expect(prompt).toContain("When something isn't known, say that plainly");
    expect(prompt).not.toContain("say the guide doesn't cover it");
    // Totals, day counts and fee dates.
    expect(prompt).toContain("already has every fee in that list in it, the medical too");
    expect(prompt).toContain("huroob's 60 days are the time to move or leave after the report");
    expect(prompt).toContain("never as a reason to do a step sooner than the guide says");
  });
  it("holds the Phase 5 rules: what-ifs, a closed route said once, sections over summaries, corrections, the voice", () => {
    const prompt = systemPrompt(kb, { context: emptyContext, channel: "whatsapp" });
    expect(prompt).toContain('A "suppose" or "if" question');
    expect(prompt).toContain(
      "once they have been told a route is closed, say it again only if they ask to go",
    );
    expect(prompt).toContain("where a summary and a section differ, the section wins");
    expect(prompt).toContain("Correct an earlier reply only when a section you opened for this reply shows");
    expect(prompt).not.toContain("Tk 225");
    expect(prompt).toContain("**How it sounds.**");
    expect(prompt).toContain("Oman's resident card, রেসিডেন্ট কার্ড");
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
      toolCall(
        "read_sections",
        { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] },
        "c2",
      ),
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
    expect(answer.trace?.redone).toEqual([]);
  });

  // 20 Dec 2026: an English question came back in Bangla after the edit.
  it("sends the draft when the edit changes the reply's language", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const draft =
      "Yes, you can go.\n\n- First your name goes on OEP.\n- Then a job, the medical and the visa, then BMET " +
      "clearance and your flight.\n\nWhat work do you do?";
    const { model } = scripted([
      toolCall("read_sections", { they_are: "starting", case_words: [], section_ids: [section?.id] }),
      text(draft),
      text("হ্যাঁ, যেতে পারেন। প্রথমে OEP-তে নাম, তারপর চাকরি, মেডিকেল, ভিসা, BMET ছাড়পত্র আর ফ্লাইট। আপনি কী কাজ করেন?"),
    ]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("I want to work in Qatar. What do I do?"),
    );
    expect(answer.text).toBe(draft);
    expect(answer.trace?.redone[0]).toContain("edit: Write the bullets");
  });

  it("asks again when the answer has a number the guides don't contain", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, prompts } = scripted([
      toolCall(
        "read_sections",
        { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] },
        "c1",
      ),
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
    expect(answer.trace?.redone).toEqual(["numbers"]);
    expect(answer.trace?.unsupported).toEqual([]);
  });

  it("asks again when a question about money was answered without opening a guide", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, prompts } = scripted([
      text("Don't pay until it is checked."),
      toolCall(
        "read_sections",
        { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] },
        "c1",
      ),
      text("Reports say fees are capped at 165,000 taka."),
    ]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("dalal wants 500,000 taka, ok?"),
    );
    expect(answer.text).toBe("Reports say fees are capped at 165,000 taka.");
    expect(JSON.stringify(prompts.at(-1))).toContain("without opening any guide section");
    expect(answer.trace?.sections).toHaveLength(1);
  });

  // Manual test, 18 Dec 2026: "based on everything I've told you" was answered twice without opening a section,
  // from the one-minute summaries alone, and announced a wrong "correction" of an earlier cost range.
  it("makes the second try open sections first, and sends the answer temperature on every call", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, calls } = scripted([
      text("Don't pay until it is checked."),
      toolCall("read_sections", { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] }),
      text("The cap is 165,000 taka."),
    ]);
    await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000, temperature: 0.3 }).answer(
      input("dalal wants 500,000 taka, ok?"),
    );
    expect(calls[0]?.toolChoice).toEqual({ type: "auto" });
    expect(calls[1]?.toolChoice).toEqual({ type: "tool", toolName: "read_sections" });
    expect(calls[2]?.toolChoice).toEqual({ type: "auto" });
    expect(calls.map((c) => c.temperature)).toEqual([0.3, 0.3, 0.3]);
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
      text(JSON.stringify({ ...blankProfile, destination: "Malaysia", stage: "papers in progress" })),
      text("They are getting papers for Malaysia."),
    ]);
    const update = createMemoryUpdater({ model, store, guard, contextTokenBudget: 200, timeoutMs: 10_000 });
    await update({ userKey: "m1", lang: "en", channel: "web" });
    const user = await store.get("m1");
    expect(user?.profile).toEqual({ destination: "Malaysia", stage: "papers in progress" });
    expect(user?.summary).toBe("They are getting papers for Malaysia.");
    expect(user?.summarisedTo).toBeGreaterThan(0);
  });
  it("keeps what the bot told them and its guesses apart from what they said, and drops the old language field", async () => {
    const store = new MemoryStore(database.db);
    const guard = new Guard(database.db);
    await store.touch("m2");
    await store.setProfile("m2", { destination: "Oman", language: "banglish" });
    await store.addTurn("m2", "user", "oman e beton koto?");
    await store.addTurn("m2", "bot", "ওমানে নতুন ভিসা বন্ধ। চুক্তিতে 90 রিয়াল।");
    const { model } = scripted([
      text(
        JSON.stringify({
          ...blankProfile,
          destination: "Oman",
          told: ["Oman shut to new work visas", "pay: 90 rials agreed"],
          guesses: ["may want cleaning work"],
        }),
      ),
    ]);
    const update = createMemoryUpdater({
      model,
      store,
      guard,
      contextTokenBudget: 10_000,
      timeoutMs: 10_000,
    });
    await update({ userKey: "m2", lang: "bn", channel: "web" });
    const profile = (await store.get("m2"))?.profile ?? {};
    expect(profile).toEqual({
      destination: "Oman",
      told: ["Oman shut to new work visas", "pay: 90 rials agreed"],
      guesses: ["may want cleaning work"],
    });
    const card = profileCard(profile);
    expect(card).toMatch(/^What they told you about themselves:\n- destination: Oman/);
    expect(card).toContain("Already told them (don't say it again");
    expect(card).toContain(
      "Guesses, not confirmed (never state them as fact; ask if it matters):\n- may want cleaning work",
    );
    expect(profileCard({ destination: "Oman", language: "en" })).not.toContain("language");
  });
  // 18 Dec 2026: the profile schema had 16 optional fields with length limits, and every provider serving Claude refused
  // it ("Schema is too complex"), so no memory update ever succeeded.
  it("asks the model for a schema with every field required and no length limits", () => {
    const schema = z.toJSONSchema(profileOutput) as { properties: object; required: string[] };
    expect(schema.required.sort()).toEqual(Object.keys(schema.properties).sort());
    expect(JSON.stringify(schema)).not.toMatch(/maxLength|maxItems|anyOf/);
  });
  it("keeps only what is known from the model's answer, cut to the profile's limits", () => {
    expect(
      fitProfile({
        ...blankProfile,
        destination: "Oman",
        hasOffer: "yes",
        sex: "unknown",
        district: "  ",
        moneyPaid: "x".repeat(200),
        told: Array.from({ length: 12 }, (_, i) => `note ${i}`),
      }),
    ).toEqual({
      destination: "Oman",
      hasOffer: "yes",
      moneyPaid: "x".repeat(80),
      told: Array.from({ length: 10 }, (_, i) => `note ${i}`),
    });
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

  it("keeps a warm opening that goes on to the first step (Phase 3, a brother unpaid for three months)", () => {
    const t =
      "তিন মাস বেতন বন্ধ থাকা খুব কষ্টের, আর ভাইয়ের প্রথম কাজ হলো কাজ ছেড়ে না যাওয়া এবং প্রমাণ জমানো। কাজে যাওয়া বন্ধ করবেন না।";
    expect(withoutGarbledSympathy(t)).toBe(t);
  });
});
