import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer, notInBangla } from "../../src/ai/answerer.ts";
import { unsupportedLinks, withoutLinks } from "../../src/ai/numbers.ts";
import { guideTools, type ToolSession } from "../../src/ai/tools.ts";
import { searchWeb } from "../../src/ai/web-search.ts";
import { whoHires } from "../../src/ai/who-hires.ts";
import { headCounts } from "../../src/kb/check.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

const CLEARANCES = `country,job,group,sex,2026-01,2026-02,2026-03,2026-04 to 16
Saudi Arabia,Product sorter,Warehouse,male,500,200,0,0
Saudi Arabia,Product sorter,Warehouse,female,5,,,
Malaysia,Collector Scrap,Recycling,male,,1,2,3
Chad,Packer,Warehouse,male,,,,7
`;

let kb: KnowledgeBase;
let dir: string;
let cleanup: () => Promise<void>;
beforeAll(async () => {
  ({ dir, cleanup } = await makeKb({ "global/clearances.csv": CLEARANCES }));
  kb = await KnowledgeBase.build(dir);
});
afterAll(() => cleanup());

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
};
const says = (text: string, cost = 0.001) =>
  ({
    content: [{ type: "text" as const, text }],
    finishReason: { unified: "stop" as const, raw: "stop" },
    usage,
    providerMetadata: { openrouter: { usage: { cost } } },
    warnings: [],
  }) as never;
const calls = (toolName: string, input: object) =>
  ({
    content: [{ type: "tool-call" as const, toolCallId: "c", toolName, input: JSON.stringify(input) }],
    finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
    usage,
    warnings: [],
  }) as never;
/** A model that gives these results one after another, and keeps what it was sent. */
function scripted(...results: never[]) {
  const sent: string[] = [];
  const model = new MockLanguageModelV4({
    doGenerate: async (o) => {
      sent.push(JSON.stringify(o.prompt));
      return results[Math.min(sent.length, results.length) - 1] as never;
    },
  });
  return { model, sent };
}
const input = (text: string) => ({
  channel: "whatsapp" as const,
  userKey: "u",
  text,
  lang: "bn" as const,
  kb,
  context: { profile: {}, summary: "", turns: [], overflow: undefined },
});

describe("who_hires", () => {
  it("gives the exact job first, then the kind of work, with the last three months apart", () => {
    const out = whoHires(kb, kb.clearances, ["Warehouse"], ["scrap"]);
    expect(out.indexOf('"Collector Scrap", Malaysia: 6; Feb 1, Mar 2, Apr (to the 16th) 3')).toBeGreaterThan(
      0,
    );
    expect(out.indexOf("Collector Scrap")).toBeLessThan(out.indexOf('This kind of work, "Warehouse"'));
    expect(out).toContain("Saudi Arabia: 705 (5 women); Feb 200, Mar 0, Apr (to the 16th) 0");
  });
  it("flags a door that has shut, and sends a rare job to the web", () => {
    const out = whoHires(kb, kb.clearances, ["Warehouse"], ["scrap"]);
    expect(out).toContain("Call web_search now");
    expect(out).not.toContain("6; Feb 1, Mar 2, Apr (to the 16th) 3, NEARLY STOPPED");
  });
  it("points to the section that says whether the country is open", () => {
    const open = kb.sections.find((s) => s.path.includes("Is it open now"));
    const out = whoHires(kb, kb.clearances, ["Warehouse"], []);
    expect(out).toContain(`Saudi Arabia [${open?.id}]`);
    expect(out).toContain("Chad (no guide: search the web)");
  });
  it("says so when nobody went under such a name, and counts every job when none is named", () => {
    expect(whoHires(kb, kb.clearances, [], ["astronaut"])).toContain("nobody under such a name");
    expect(whoHires(kb, kb.clearances, [], [])).toContain("All work, by country:");
  });
  it("is offered only when there are counts, and an unreadable file fails the pull-request check", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    expect(Object.keys(guideTools(kb, session))).toContain("who_hires");
    const bare = await makeKb();
    expect(Object.keys(guideTools(await KnowledgeBase.build(bare.dir), session))).toEqual(["read_sections"]);
    await bare.cleanup();
    const broken = await makeKb({ "global/clearances.csv": "country,job\nChad,Packer\n" });
    expect((await headCounts(broken.dir)).problems.join()).toContain("global/clearances.csv: can't be read");
    await broken.cleanup();
  });
});

describe("web_search", () => {
  it("sends only the search words, without a number that looks personal", async () => {
    const search = scripted(says("A yard hires sorters (https://yard.example/jobs).", 0.004));
    const { model, sent } = scripted(
      calls("web_search", { search_words: "scrap yard jobs Serbia 01711123456" }),
      says("ইন্টারনেটে পেলাম, ভুলও হতে পারে: https://yard.example/jobs"),
    );
    const answer = await new AiAnswerer({ model, search: search.model, timeoutMs: 10_000 }).answer(
      input("আমি রহিম, আমার বাড়ি পটিয়া, ভাঙারির ব্যবসা করি"),
    );
    expect(search.sent.join()).toContain("scrap yard jobs Serbia");
    expect(search.sent.join()).not.toMatch(/রহিম|পটিয়া|01711123456/);
    expect(sent).toHaveLength(2);
    expect(answer.text).toContain("https://yard.example/jobs");
    expect(answer.costUsd).toBeCloseTo(0.005);
  });
  it("takes phone numbers out of what comes back, and keeps dates and prices", async () => {
    const { model } = scripted(says("Call +880 1711-123456 or 02-9357972. Pay EUR 1,200 since 2026-09-12."));
    const { text } = await searchWeb(model, "x y z");
    expect(text).toBe(
      "Call [phone number left out] or [phone number left out]. Pay EUR 1,200 since 2026-09-12.",
    );
  });
  it("a search that fails doesn't stop the answer", async () => {
    const broken = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("down");
      },
    });
    expect((await searchWeb(broken, "x y z")).text).toContain("didn't work");
  });
});

describe("never down", () => {
  it("answers with the second model when the first is rate-limited", async () => {
    const limited = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("temporarily rate-limited upstream");
      },
    });
    const { model } = scripted(says("পথটা খোলা আছে।"));
    const answer = await new AiAnswerer({ model: limited, fallback: model, timeoutMs: 10_000 }).answer(
      input("খোলা?"),
    );
    expect(answer.text).toBe("পথটা খোলা আছে।");
  });
});

describe("checks on the reply", () => {
  it("asks again when the reply isn't in Bangla", async () => {
    const { model, sent } = scripted(
      says("Private agencies are the other legal route."),
      says("এজেন্সিও বৈধ পথ।"),
    );
    const answer = await new AiAnswerer({ model, timeoutMs: 10_000 }).answer(input("boesl chara ar ki ase?"));
    expect(answer.text).toBe("এজেন্সিও বৈধ পথ।");
    expect(sent.at(-1)).toContain("in Bangla script");
    expect(notInBangla("BMET কার্ড দেখুন: https://www.oep.gov.bd/agencies?status=active")).toBe(false);
  });
  it("finds an address nothing it read holds, and drops it if it comes back", async () => {
    expect(
      unsupportedLinks("ksavisa.sa/track-application-এ দেখুন", ["see https://ksavisa.sa/track-application."]),
    ).toEqual([]);
    expect(withoutLinks("দেখুন jobs.fake.example/a এখন", ["jobs.fake.example/a"])).toBe("দেখুন  এখন");
    const { model } = scripted(says("দেখুন https://jobs.fake.example/scrap এখানে"));
    const answer = await new AiAnswerer({ model, timeoutMs: 10_000 }).answer(input("কোথায়?"));
    expect(answer.text).not.toContain("fake");
    expect(answer.trace?.retried).toBe(true);
  });
});
