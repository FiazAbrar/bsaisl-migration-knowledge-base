import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer, STEP_TOKENS_GUARD, stepInputTokens } from "../../src/ai/answerer.ts";
import { contentsHere, countriesHere, systemPromptParts } from "../../src/ai/prompt.ts";
import { contentsList, guideTools, type ToolSession, topLevelContents } from "../../src/ai/tools.ts";
import type { ConversationContext } from "../../src/conversation/context.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

// Every request has to stay under 100k input tokens (Haiku 5.5 bills every token at 5x above that): the country
// guides' full contents left the fixed prompt, and come per conversation, by tool, or with a section opened.

const OMAN_DOC = `# Oman: migration guide

## Work visa

### Step 1: Find a job

Ask the agency for the permission letter.

### Step 2: Medical

Book the medical.

## Asylum

Oman has no asylum system.
`;

let kb: KnowledgeBase;
let cleanup: () => Promise<void>;

beforeAll(async () => {
  const fixture = await makeKb({ "countries/oman/doc.md": OMAN_DOC });
  cleanup = fixture.cleanup;
  kb = await KnowledgeBase.build(fixture.dir);
});
afterAll(async () => {
  await cleanup();
});

const idOf = (slug: string, path: string) => {
  const s = kb.sections.find((x) => x.slug === slug && x.path === path);
  if (!s) throw new Error(`no section ${path}`);
  return s.id;
};

const context = (over: Partial<ConversationContext> = {}): ConversationContext => ({
  profile: {},
  summary: "",
  turns: [],
  overflow: undefined,
  ...over,
});
const options = { toolCallId: "t", messages: [], context: {} as never };

describe("the country contents slot", () => {
  it("holds only each country's top-level headings, a heading without text shown with its ids' range", () => {
    const step1 = idOf("oman", "Work visa > Step 1: Find a job");
    const step2 = idOf("oman", "Work visa > Step 2: Medical");
    expect(topLevelContents(kb, "oman")).toBe(
      `Work visa [${step1}-${step2}]\n[${idOf("oman", "Asylum")}] Asylum`,
    );
    const { fixed } = systemPromptParts(kb, { context: context(), channel: "web" });
    expect(fixed).toContain("## Country guides: top-level headings");
    expect(fixed).toContain(`Work visa [${step1}-${step2}]`);
    expect(fixed).not.toContain(`[${step1}] Step 1: Find a job`);
    expect(fixed).toContain("guide_contents");
  });
});

describe("the countries this conversation is about", () => {
  it("come from the new message, the last reply's source line, the profile and earlier turns, at most 3", () => {
    expect(countriesHere(kb, context(), "ওমানে যেতে কত খরচ?")).toEqual(["oman"]);
    expect(countriesHere(kb, context(), "Malaysia naki Saudi?")).toEqual(["saudi-arabia", "malaysia"]);
    expect(countriesHere(kb, context(), "dalal 4 lakh chacche")).toEqual([]);
    const turns = [
      { id: 1, createdAt: new Date(), role: "user" as const, text: "I want to go to Oman" },
      {
        id: 2,
        createdAt: new Date(),
        role: "bot" as const,
        text: "Yes.\n\n*Source:* BRAC Malaysia guide › Work visa",
      },
    ];
    expect(countriesHere(kb, context({ turns }), "and the cost?")).toEqual(["malaysia", "oman"]);
    expect(countriesHere(kb, context({ profile: { destination: "Saudi Arabia" } }), "cost?")).toEqual([
      "saudi-arabia",
    ]);
    // A country with no guide is left out; never more than three.
    expect(countriesHere(kb, context(), "Qatar")).toEqual([]);
    expect(countriesHere(kb, context({ turns }), "Saudi, Oman")).toHaveLength(3);
  });

  it("have their full contents in the conversation's part, after the cache point, and nowhere else", () => {
    const parts = systemPromptParts(kb, { context: context(), channel: "web", message: "Oman?" });
    expect(parts.contentsShown).toEqual(["oman"]);
    expect(parts.conversation).toContain(contentsList(kb, "oman"));
    expect(parts.fixed).not.toContain(contentsList(kb, "oman"));
    const none = systemPromptParts(kb, { context: context(), channel: "web", message: "hello" });
    expect(none.contentsShown).toEqual([]);
    expect(contentsHere(kb, [])).toBe("");
  });
});

describe("guide_contents", () => {
  it("gives the full contents of up to three country guides, and records them as shown", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const tool = guideTools(kb, session).guide_contents;
    const got = (await tool.execute?.({ guides: ["oman", "malaysia"] }, options)) as {
      guide: string;
      contents: string;
    }[];
    expect(got.map((g) => g.guide)).toEqual(["oman", "malaysia"]);
    expect(got[0]?.contents).toBe(contentsList(kb, "oman"));
    expect(session.contentsShown).toEqual(["oman", "malaysia"]);
    // Asked again, it still answers.
    const again = (await tool.execute?.({ guides: ["oman"] }, options)) as { contents: string }[];
    expect(again[0]?.contents).toBe(contentsList(kb, "oman"));
    expect(tool.inputSchema).toBeDefined();
  });
});

describe("the safety net in read_sections", () => {
  it("adds a country guide's contents once, when a section of it is opened without them", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [], contentsShown: ["saudi-arabia"] };
    const read = guideTools(kb, session).read_sections;
    const asylum = idOf("oman", "Asylum");
    const call = { they_are: "asking_one_thing" as const, case_words: [], section_ids: [asylum] };
    const first = JSON.stringify(await read.execute?.(call, options));
    expect(first).toContain("contents_of_this_guide");
    expect(first).toContain("Step 2: Medical");
    expect(session.contentsShown).toContain("oman");
    const second = JSON.stringify(await read.execute?.(call, options));
    expect(second).not.toContain("contents_of_this_guide");
    // A guide whose contents were shown in the prompt gets none.
    const saudi = kb.sections.find((s) => s.slug === "saudi-arabia")?.id ?? 0;
    const third = JSON.stringify(await read.execute?.({ ...call, section_ids: [saudi] }, options));
    expect(third).not.toContain("contents_of_this_guide");
  });
});

const usageOf = (total: number) => ({
  inputTokens: { total, noCache: 100, cacheRead: total - 100, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
});
const reply = (t: string) => ({
  content: [{ type: "text" as const, text: t }],
  finishReason: { unified: "stop" as const, raw: "stop" },
  usage: usageOf(1000),
  warnings: [],
});
const call = (name: string, input: unknown, id: string, tokens = 1000) => ({
  content: [{ type: "tool-call" as const, toolCallId: id, toolName: name, input: JSON.stringify(input) }],
  finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
  usage: usageOf(tokens),
  warnings: [],
});
const input = (text: string) => ({
  channel: "whatsapp" as const,
  userKey: "u",
  text,
  lang: "bn" as const,
  kb,
  context: context(),
});

describe("the step-size guard", () => {
  it("counts cache reads and writes in a step's input", () => {
    expect(
      stepInputTokens({
        inputTokens: 500,
        inputTokenDetails: { noCacheTokens: 10_500, cacheReadTokens: 80_000, cacheWriteTokens: 10_000 },
      }),
    ).toBe(90_500);
    expect(stepInputTokens({ inputTokens: 1_000 })).toBe(1_000);
    // OpenRouter's total counted the cache write twice (20 Dec 2026): the parts are what is billed.
    expect(
      stepInputTokens({
        inputTokens: 138_978,
        inputTokenDetails: { noCacheTokens: 4, cacheWriteTokens: 69_487 },
      }),
    ).toBe(69_491);
  });

  it("allows no more tools after a step over the guard, so the model writes now", async () => {
    const asylum = idOf("oman", "Asylum");
    const choices: unknown[] = [];
    const model = new MockLanguageModelV4({
      doGenerate: async (o) => {
        choices.push(o.toolChoice);
        if (o.toolChoice?.type === "none") return reply("ওমানে আশ্রয় নেই।") as never;
        const args = { they_are: "asking_one_thing", case_words: [], section_ids: [asylum] };
        return call("read_sections", args, `c${choices.length}`, STEP_TOKENS_GUARD + 1) as never;
      },
    });
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("Oman asylum?"),
    );
    expect(answer.text).toBe("ওমানে আশ্রয় নেই।");
    expect(choices).toHaveLength(2);
    expect(choices[1]).toEqual({ type: "none" });
  });
});

describe("the decision step", () => {
  const run = async (thinks: boolean) => {
    const asylum = idOf("oman", "Asylum");
    const seen: { tools: string[]; choice: unknown }[] = [];
    const model = new MockLanguageModelV4({
      doGenerate: async (o) => {
        seen.push({ tools: (o.tools ?? []).map((t) => t.name), choice: o.toolChoice });
        const args = { they_are: "asking_one_thing", case_words: [], section_ids: [asylum] };
        // It reads, is asked to decide, reads again instead, then writes.
        if (seen.length <= 2) return call("read_sections", args, `c${seen.length}`) as never;
        return reply("ওমানে আশ্রয় নেই।") as never;
      },
    });
    await new AiAnswerer({
      model,
      maxOutputTokens: 500,
      timeoutMs: 10_000,
      decideSources: true,
      thinks,
    }).answer(input("Oman asylum?"));
    return seen;
  };

  it("keeps every tool on every step, and forces a choice once at most", async () => {
    const seen = await run(false);
    expect(seen).toHaveLength(3);
    for (const s of seen) expect(s.tools).toEqual(seen[0]?.tools);
    expect(seen[0]?.tools).toEqual(
      expect.arrayContaining(["open_source", "sources_enough", "read_sections"]),
    );
    expect(seen.map((s) => s.choice)).toEqual([{ type: "auto" }, { type: "required" }, { type: "auto" }]);
  });

  it("forces nothing on a thinking model", async () => {
    const seen = await run(true);
    for (const s of seen) expect(s.tools).toEqual(seen[0]?.tools);
    expect(seen.map((s) => s.choice)).not.toContainEqual({ type: "required" });
  });
});
