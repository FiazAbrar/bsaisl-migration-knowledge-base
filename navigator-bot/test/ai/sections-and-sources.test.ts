import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer, MAX_STEPS } from "../../src/ai/answerer.ts";
import { guideNameBn, withSourceNames } from "../../src/ai/source-line.ts";
import { contentsList, guideTools, subsectionsOf, type ToolSession } from "../../src/ai/tools.ts";
import { loadConfig } from "../../src/config.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

// A visa whose H2 has only a lead-in line, with its steps under it, then a section of its own.
const OMAN_DOC = `# Oman: migration guide

## Work visa

Only some jobs are open.

### Step 1: Find a job

Ask the agency for the permission letter.

### Step 2: Medical

Book the medical.

## Asylum

Oman has no asylum system, and people who overstay are deported. ${"More detail on that. ".repeat(15)}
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

describe("contents list", () => {
  it("lists a heading with no text of its own as a label, with its sections under it", () => {
    const list = contentsList(kb, "saudi-arabia").split("\n");
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    expect(list).toContain("Background");
    expect(list).toContain(`  [${open}] Is it open now?`);
    expect(list.indexOf("Background")).toBeLessThan(list.indexOf(`  [${open}] Is it open now?`));
    expect(list.filter((l) => l === "Work visa")).toHaveLength(1);
  });
});

describe("opening a short lead-in section", () => {
  it("lists the sections directly under it, and none for a section with text of its own", () => {
    const visa = idOf("oman", "Work visa");
    expect(subsectionsOf(kb, visa)).toEqual([
      `[${idOf("oman", "Work visa > Step 1: Find a job")}] Step 1: Find a job`,
      `[${idOf("oman", "Work visa > Step 2: Medical")}] Step 2: Medical`,
    ]);
    expect(subsectionsOf(kb, idOf("oman", "Asylum"))).toEqual([]);
  });

  it("returns them with the section from read_sections, and records the id opened", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const read = guideTools(kb, session).read_sections;
    const visa = idOf("oman", "Work visa");
    const out = (await read.execute?.(
      { they_are: "asking_one_thing", case_words: [], section_ids: [visa] },
      { toolCallId: "t", messages: [], context: {} as never },
    )) as { section: string; subsections?: string }[];
    // The guide text, then the reminder on how to write, last so it is the last thing read.
    expect(out.slice(0, -1).map((o) => o.section)).toEqual(["Work visa"]);
    expect(Object.keys(out.at(-1) ?? {})).toEqual(["before_you_write"]);
    expect(out[0]?.subsections).toContain("Step 2: Medical");
    expect(session.ids).toEqual([visa]);
  });

  // Phase 3 (18 Dec 2026): a brother unpaid for three months got no warm word; the debt sum came back in every reply;
  // the Saudi medical was added on top of the Tk 19,800 that already holds it.
  it("reminds the model of warmth for a hard case, of a sum already given, and of what a total holds", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const read = guideTools(kb, session).read_sections;
    const out = (await read.execute?.(
      { they_are: "in_trouble", case_words: [], section_ids: [idOf("oman", "Work visa")] },
      { toolCallId: "t", messages: [], context: {} as never },
    )) as { before_you_write?: string }[];
    const reminder = out.at(-1)?.before_you_write ?? "";
    expect(reminder).toContain("wages unpaid, someone who doesn't answer the phone, money lost, a job gone");
    expect(reminder).toContain("If your last reply already gave this sum and nothing in it has changed");
    expect(reminder).toContain("A total with a list under it already has every fee in that list in it");
    expect(reminder).not.toContain("Before you send, hold your draft");
  });

  it("ends the reminder for someone starting out with what code checks afterwards", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const read = guideTools(kb, session).read_sections;
    const out = (await read.execute?.(
      { they_are: "starting", case_words: [], section_ids: [idOf("oman", "Work visa")] },
      { toolCallId: "t", messages: [], context: {} as never },
    )) as { before_you_write?: string }[];
    const reminder = out.at(-1)?.before_you_write ?? "";
    expect(reminder).toContain("Before you send, hold your draft");
    expect(reminder).toContain("It names BMET clearance and the flight");
  });
});

describe("source line", () => {
  it("names the guide in Bangla and the section by its heading path", () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    expect(withSourceNames(`খোলা আছে।\n\n*সূত্র:* [${open}]`, kb, [open])).toBe(
      "খোলা আছে।\n\n*সূত্র:* BRAC সৌদি আরব গাইড › Background › Is it open now?",
    );
  });

  it("18 Dec: reads ids written without brackets, so none is shown", () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    expect(withSourceNames(`খোলা আছে।\n\nসূত্র: ${open}, 9999`, kb, [open])).toBe(
      "খোলা আছে।\n\n*সূত্র:* BRAC সৌদি আরব গাইড › Background › Is it open now?",
    );
  });

  it("names the guide in English for a reply in English", () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    expect(withSourceNames(`It is open.\n\nSource: [${open}]`, kb, [open], "en")).toBe(
      "It is open.\n\n*Source:* BRAC Saudi Arabia guide › Background › Is it open now?",
    );
  });

  it("keeps sections of one guide together and separates guides", () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    const step = idOf("saudi-arabia", "Work visa > Step 1: Find a job");
    const faq = idOf("faq", "Common questions");
    expect(withSourceNames(`উত্তর\nসূত্র: [${open}, ${step}] [${faq}]`, kb, [open, step, faq])).toBe(
      `উত্তর\n*সূত্র:* BRAC সৌদি আরব গাইড › Background › Is it open now?; Work visa › Step 1: Find a job | ${guideNameBn(kb, "faq")} › Common questions`,
    );
  });

  it("drops ids the model never opened, and the line when none is left", () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    const step = idOf("saudi-arabia", "Work visa > Step 1: Find a job");
    expect(withSourceNames(`উত্তর\n*সূত্র:* [${open}, ${step}]`, kb, [step])).toBe(
      "উত্তর\n*সূত্র:* BRAC সৌদি আরব গাইড › Work visa › Step 1: Find a job",
    );
    expect(withSourceNames(`উত্তর\n\n*সূত্র:* [${open}, 9999]`, kb, [])).toBe("উত্তর");
  });

  it("checks a line the model wrote with names: what it never opened is dropped", () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    const step = idOf("saudi-arabia", "Work visa > Step 1: Find a job");
    const text =
      "উত্তর\n\nসূত্র: BRAC সৌদি আরব গাইড › Background › Is it open now?; BRAC সৌদি আরব গাইড › Work visa › Step 1: Find a job";
    expect(withSourceNames(text, kb, [step])).toBe(
      "উত্তর\n\n*সূত্র:* BRAC সৌদি আরব গাইড › Work visa › Step 1: Find a job",
    );
    expect(withSourceNames(text, kb, [open, step])).toContain("Is it open now?; Work visa › Step 1");
    expect(withSourceNames(text, kb, [])).toBe("উত্তর");
    // The right heading under another guide's name is not that guide's section.
    expect(withSourceNames("উত্তর\nসূত্র: BRAC ওমান গাইড › Is it open now?", kb, [open])).toBe("উত্তর");
  });

  it("keeps a country's summary, which is always in the prompt, and leaves other text alone", async () => {
    const f = await makeKb({
      "countries/oman/doc.md": "# Oman: guide\n\n## Background\n\n### In one minute\n\nOman is open.\n",
    });
    const own = await KnowledgeBase.build(f.dir);
    const line = "*সূত্র:* BRAC ওমান গাইড › Background › In one minute";
    expect(withSourceNames(`উত্তর\n${line}`, own, [])).toBe(`উত্তর\n${line}`);
    expect(withSourceNames("সূত্র: জানা নেই", own, [])).toBe("সূত্র: জানা নেই");
    await f.cleanup();
  });
});

describe("AiAnswerer safeguards", () => {
  const usage = {
    inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 5, text: 5, reasoning: 0 },
  };
  const reply = (t: string) => ({
    content: [{ type: "text" as const, text: t }],
    finishReason: { unified: "stop" as const, raw: "stop" },
    usage,
    warnings: [],
  });
  const input = (text: string) => ({
    channel: "whatsapp" as const,
    userKey: "u",
    text,
    lang: "bn" as const,
    kb,
    context: { profile: {}, summary: "", turns: [], overflow: undefined },
  });

  it("allows no more tools on the last step, so the model has to write a reply", async () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    const toolChoices: unknown[] = [];
    const model = new MockLanguageModelV4({
      doGenerate: async (options) => {
        toolChoices.push(options.toolChoice);
        if (options.toolChoice?.type === "none") return reply("পথটা খোলা আছে।") as never;
        return {
          content: [
            {
              type: "tool-call" as const,
              toolCallId: `c${toolChoices.length}`,
              toolName: "read_sections",
              input: JSON.stringify({ they_are: "asking_one_thing", case_words: [], section_ids: [open] }),
            },
          ],
          finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
          usage,
          warnings: [],
        } as never;
      },
    });
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("open?"),
    );
    expect(answer.text).toBe("পথটা খোলা আছে।");
    expect(toolChoices).toHaveLength(MAX_STEPS);
    expect(toolChoices.at(-1)).toEqual({ type: "none" });
    expect(toolChoices.at(-2)).not.toEqual({ type: "none" });
  });

  it("asks once more, for a shorter reply, when the answer stops at the length limit", async () => {
    let call = 0;
    const prompts: string[] = [];
    const model = new MockLanguageModelV4({
      doGenerate: async (options) => {
        call++;
        prompts.push(JSON.stringify(options.prompt));
        if (call === 1)
          return {
            content: [{ type: "text" as const, text: "খরচ 1,65,000 টাকা, আর দালা" }],
            finishReason: { unified: "length" as const, raw: "max_tokens" },
            usage,
            warnings: [],
          } as never;
        return reply("সংক্ষেপে: গাইডে খরচের তথ্য আছে।") as never;
      },
    });
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("cost?"),
    );
    expect(answer.text).toBe("সংক্ষেপে: গাইডে খরচের তথ্য আছে।");
    expect(prompts.at(-1)).toContain("cut off at the length limit");
    expect(prompts.at(-1)).not.toContain("আর দালা");
  });

  it("keeps one moving cache point on the newest message, and every tool result, across the steps", async () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    const step = idOf("saudi-arabia", "Work visa > Step 1: Find a job");
    const prompts: { role: string; providerOptions?: unknown }[][] = [];
    let call = 0;
    const model = new MockLanguageModelV4({
      doGenerate: async (options) => {
        prompts.push(options.prompt as never);
        call++;
        if (call <= 2)
          return {
            content: [
              {
                type: "tool-call" as const,
                toolCallId: `c${call}`,
                toolName: "read_sections",
                input: JSON.stringify({
                  they_are: "asking_one_thing",
                  case_words: [],
                  section_ids: [call === 1 ? open : step],
                }),
              },
            ],
            finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
            usage,
            warnings: [],
          } as never;
        return reply("পথটা খোলা আছে।") as never;
      },
    });
    await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(input("open?"));
    const last = prompts.at(-1) ?? [];
    expect(last.filter((m) => m.role === "tool")).toHaveLength(2);
    const marked = (msgs: typeof last) =>
      msgs.filter(
        // On a tool message the mark sits on its last result, not on the message (see withCachePoint).
        (m) => m.role !== "system" && JSON.stringify(m).includes("ephemeral"),
      );
    for (const p of prompts) {
      expect(marked(p)).toHaveLength(1);
      expect(marked(p)[0]).toBe(p.at(-1));
    }
    const system = last.filter((m) => m.role === "system");
    expect(system.map((m) => JSON.stringify(m.providerOptions ?? {}).includes("ephemeral"))).toEqual([
      true,
      true,
    ]);
  });

  it("accepts a number the person wrote themselves", async () => {
    const model = new MockLanguageModelV4({
      doGenerate: async () => reply("আপনাকে যে 4,50,000 টাকা চাওয়া হয়েছে, তা গাইডে নেই।") as never,
    });
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("dalal 4,50,000 taka chacche, thik ache?"),
    );
    expect(answer.trace?.retried).toBe(false);
  });

  it("turns the model's source ids into names in the reply", async () => {
    const open = idOf("saudi-arabia", "Background > Is it open now?");
    let call = 0;
    const model = new MockLanguageModelV4({
      doGenerate: async () => {
        call++;
        if (call === 1)
          return {
            content: [
              {
                type: "tool-call" as const,
                toolCallId: "c1",
                toolName: "read_sections",
                input: JSON.stringify({ they_are: "asking_one_thing", case_words: [], section_ids: [open] }),
              },
            ],
            finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
            usage,
            warnings: [],
          } as never;
        return reply(`খোলা আছে।\n\n*সূত্র:* [${open}]`) as never;
      },
    });
    const answer = await new AiAnswerer({ model, maxOutputTokens: 500, timeoutMs: 10_000 }).answer(
      input("open?"),
    );
    expect(answer.text).toBe("খোলা আছে।\n\n**সূত্র:** BRAC সৌদি আরব গাইড › Background › Is it open now?");
  });
});

describe("thinking budget", () => {
  it("is off unless LLM_REASONING_TOKENS is set", () => {
    const base = { OPENROUTER_API_KEY: "k" };
    expect(loadConfig(base).ai.reasoningTokens).toBe(0);
    expect(loadConfig({ ...base, LLM_REASONING_TOKENS: "2000" }).ai.reasoningTokens).toBe(2000);
  });
});
