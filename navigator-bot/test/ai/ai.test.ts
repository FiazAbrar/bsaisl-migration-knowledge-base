import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { AiAnswerer, costOf, toMarkdownBold, withCachePoint } from "../../src/ai/answerer.ts";
import { createMemoryUpdater, fitProfile, profileOutput } from "../../src/ai/memory.ts";
import {
  phoneNumbers,
  significantNumbers,
  unsupportedNumbers,
  unsupportedPhones,
  withoutUnconfirmed,
} from "../../src/ai/numbers.ts";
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

describe("the phone number and link check", () => {
  it("finds phone numbers, and a short hotline only next to a word for calling", () => {
    expect(phoneNumbers("ফোন 01711-123456, +880 9610 102030; call 16135. Pay 16135 taka.")).toEqual([
      "01711123456",
      "8809610102030",
      "16135",
    ]);
    expect(phoneNumbers("Call 2 days ahead; the fee is 1,500 and 999 taka in 2026.")).toEqual([]);
    expect(phoneNumbers("হটলাইন 999")).toEqual(["999"]);
  });

  it("confirms a number written another way in what was read", () => {
    expect(unsupportedPhones("Call 01711 123456.", ["Phone: +880-1711-123456"])).toEqual([]);
    expect(unsupportedPhones("হটলাইন 333", ["Dial 333 for help"])).toEqual([]);
    expect(unsupportedPhones("হটলাইন 334", ["Dial 333 for help, 23345"])).toEqual(["334"]);
    expect(unsupportedPhones("Call 16135.", [])).toEqual([]);
  });

  it("takes out a made-up phone number with its sentence and a made-up address alone, keeping the lines", () => {
    const out = withoutUnconfirmed(
      "এজেন্সির খোঁজ নিন। ফোন করুন 01799-000111 নম্বরে।\n- দেখুন fake.example/jobs এখানে।\nটাকা দেবেন না।",
      ["Read the guide."],
    );
    expect(out.text).toBe("এজেন্সির খোঁজ নিন। \n- দেখুন  এখানে।\nটাকা দেবেন না।");
    expect(out.phones).toEqual(["01799000111"]);
    expect(out.links).toEqual(["fake.example/jobs"]);
    expect(withoutUnconfirmed("Call 01799-000111.", [], false).text).toBe("Call 01799-000111.");
  });
});

describe("helpers", () => {
  it("turns WhatsApp-style bold into Markdown bold, leaving lists and existing bold alone", () => {
    expect(toMarkdownBold("Send *delete my data* now")).toBe("Send **delete my data** now");
    expect(toMarkdownBold("* a list item")).toBe("* a list item");
    expect(toMarkdownBold("already **bold** here")).toBe("already **bold** here");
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
    expect(prompt).not.toContain("Guide chosen");
    // Every country's top-level headings; no country named, so no country's full contents.
    const malaysia = kb.sections.find((s) => s.slug === "malaysia");
    expect(prompt).toContain(`Work visa [${malaysia?.id}]`);
    expect(prompt).not.toContain(`[${malaysia?.id}] ${malaysia?.heading}`);
    expect(prompt).toContain("## Shared guides: contents");
    expect(prompt).toContain("## The countries in one minute");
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

  it("hands a wish to check a visa or company to the check, in one step and without a reply", async () => {
    const { model, prompts } = scripted([
      toolCall("start_check", { kind: "company", country: "Saudi Arabia", company_name: "Al Noor Trading" }),
      text("This must never be sent."),
    ]);
    const answer = await new AiAnswerer({ model, timeoutMs: 10_000 }).answer({
      ...input("ei saudi company Al Noor Trading ta ki asol?"),
      checks: { company: true, visa: true },
    });
    expect(answer.check).toEqual({ kind: "company", country: "Saudi Arabia", company: "Al Noor Trading" });
    expect(answer.text).toBe("");
    expect(prompts).toHaveLength(1);
    expect(answer.costUsd).toBeCloseTo(0.002);
  });

  it("stops the news search when the AI hands the message to a check", async () => {
    let stopped = false;
    let searched = false;
    const news = new MockLanguageModelV4({
      doGenerate: (o) =>
        new Promise((_, reject) => {
          searched = true;
          o.abortSignal?.addEventListener("abort", () => {
            stopped = true;
            reject(new Error("aborted"));
          });
        }),
    });
    const { model } = scripted([toolCall("start_check", { kind: "company", country: "Saudi Arabia" })]);
    const answer = await new AiAnswerer({ model, news, timeoutMs: 10_000 }).answer({
      ...input("Is this Saudi company real?"),
      checks: { company: true },
    });
    expect(answer.check?.kind).toBe("company");
    expect(searched).toBe(true);
    expect(stopped).toBe(true);
  });

  it("offers the check tool only for the checks switched on", async () => {
    const tools = async (checks?: { company?: boolean; visa?: boolean }) => {
      const sent: unknown[] = [];
      const model = new MockLanguageModelV4({
        doGenerate: async (o) => {
          sent.push(o.tools);
          return text("ok") as GenerateResult;
        },
      });
      await new AiAnswerer({ model, timeoutMs: 10_000 }).answer({
        ...input("hi"),
        ...(checks ? { checks } : {}),
      });
      return JSON.stringify(sent[0]);
    };
    expect(await tools()).not.toContain("start_check");
    const visaOnly = await tools({ visa: true });
    expect(visaOnly).toContain("start_check");
    expect(visaOnly).not.toContain("employer or company abroad");
    expect(await tools({ company: true, visa: true })).toContain("employer or company abroad");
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
    expect(answer.trace?.redone).toEqual([]);
  });

  it("a photo sent with the message reaches the model as a file part of the last user message, after the cache points", async () => {
    const { model, prompts } = scripted([text("The offer says SR 1,200 a month for a cleaner.")]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer({
      ...input("is this ok?"),
      file: { data: new Uint8Array([1, 2, 3]), mediaType: "image/jpeg" },
    });
    // The paper's own figures are said back without a retry: nothing here can check them against it.
    expect(answer.text).toBe("The offer says SR 1,200 a month for a cleaner.");
    expect(answer.trace?.redone).toEqual([]);
    expect(prompts).toHaveLength(1);
    const sent = prompts[0] as { role: string; content: unknown; providerOptions?: unknown }[];
    const last = sent.at(-1) as {
      role: string;
      content: { type: string; mediaType?: string; text?: string }[];
    };
    expect(last.role).toBe("user");
    expect(last.content.map((p) => p.type)).toEqual(["file", "text"]);
    expect(last.content[0]?.mediaType).toBe("image/jpeg");
    expect(last.content[1]?.text).toBe("is this ok?");
    // The system part keeps its two cache points, both before the file.
    const systems = sent.filter((m) => m.role === "system");
    expect(systems.every((m) => JSON.stringify(m.providerOptions ?? {}).includes("cacheControl"))).toBe(true);
    expect(sent.findIndex((m) => m.role === "user")).toBeGreaterThan(
      sent.findLastIndex((m) => m.role === "system"),
    );
  });

  it("sends an amount found in nothing read as written, only noting it, and takes out a made-up phone number", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, prompts } = scripted([
      toolCall(
        "read_sections",
        { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] },
        "c1",
      ),
      text("The fee is 999,999 taka. Call 01711-987654 to complain. Keep the receipt."),
    ]);
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("fee?"),
    );
    // No second model call.
    expect(prompts).toHaveLength(2);
    expect(answer.text).toBe("The fee is 999,999 taka. Keep the receipt.");
    expect(answer.trace?.redone).toEqual([]);
    expect(answer.trace?.unsupported).toEqual(["999999"]);
    expect(answer.trace?.phonesRemoved).toEqual(["01711987654"]);
  });

  // Manual test, 18 Dec 2026: "based on everything I've told you" was answered twice without opening a section,
  // from the one-minute summaries alone, and announced a wrong "correction" of an earlier cost range.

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

describe("canForceTools", () => {
  it("never forces a tool on a model that thinks: Anthropic refuses it", async () => {
    const { canForceTools } = await import("../../src/ai/answerer.ts");
    const m = (modelId: string) => ({ modelId }) as never;
    expect(canForceTools(m("anthropic/claude-haiku-5.5"))).toBe(true);
    expect(canForceTools(m("anthropic/claude-haiku-5.5"), true)).toBe(false);
    expect(canForceTools(m("anthropic/claude-sonnet-5.5"))).toBe(false);
    expect(canForceTools(m("anthropic/claude-opus-5.5"))).toBe(false);
    expect(canForceTools(m("google/gemini-helium"))).toBe(false);
    expect(canForceTools(m("google/gemini-3.8-flash"))).toBe(false);
  });
});
