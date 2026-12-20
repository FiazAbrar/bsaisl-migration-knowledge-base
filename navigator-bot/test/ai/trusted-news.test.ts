import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer } from "../../src/ai/answerer.ts";
import { keptLines, newsCountry, searchNews, siteKind } from "../../src/ai/trusted-news.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

let kb: KnowledgeBase;
let cleanup: () => Promise<void>;
beforeAll(async () => {
  const fixture = await makeKb();
  cleanup = fixture.cleanup;
  kb = await KnowledgeBase.build(fixture.dir);
});
afterAll(() => cleanup());

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
};
const says = (text: string, cost = 0.001, urls: string[] = []) =>
  ({
    content: [
      { type: "text" as const, text },
      ...urls.map((url, i) => ({ type: "source" as const, sourceType: "url" as const, id: `s${i}`, url })),
    ],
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

const TODAY = new Date("2026-12-20T12:00:00Z");
const STAR = "https://www.thedailystar.net/news/bangladesh/malaysia-reopens";
const BMET = "https://bmet.gov.bd/notice/123";

describe("trusted sites", () => {
  it("knows an official site from a newspaper, and anything else from neither", () => {
    expect(siteKind(BMET)).toBe("official");
    expect(siteKind("https://riyadh.mofa.gov.bd/en/site/page")).toBe("official");
    expect(siteKind("https://www.mom.gov.sg/passes")).toBe("official");
    expect(siteKind(STAR)).toBe("news");
    expect(siteKind("https://www.facebook.com/malaysia.visa.bd")).toBeUndefined();
    expect(siteKind("https://gov.bd.example.com/x")).toBeUndefined();
    expect(siteKind("not a url")).toBeUndefined();
  });

  it("keeps only dated, recent lines from a trusted site the search returned", () => {
    const text = [
      `2026-12-12 | ${STAR} | Malaysia reopens to Bangladeshi workers, The Daily Star says.`,
      `2026-12-01 | ${BMET} | BMET says call 01711123456 about the new list.`,
      `2025-03-01 | ${BMET} | An old notice.`,
      "2026-12-10 | https://www.facebook.com/x | A post says the visa is free.",
      "2026-12-10 | https://www.dhakatribune.com/not-returned | Not one the search returned.",
      `no date | ${STAR} | Undated.`,
      `2027-02-01 | ${STAR} | A date in the future.`,
    ].join("\n");
    const lines = keptLines(text, [STAR, BMET], TODAY);
    expect(lines.map((l) => [l.date, l.kind])).toEqual([
      ["2026-12-12", "news"],
      ["2026-12-01", "official"],
    ]);
    expect(lines[1]?.says).not.toContain("01711123456");
  });

  it("searches only when a destination comes up and something is asked", () => {
    expect(newsCountry("malaysia ki ekhon khola?")).toBe("Malaysia");
    expect(newsCountry("সৌদি যেতে কত টাকা লাগে?")).toBe("Saudi Arabia");
    expect(newsCountry("beton koto?", "...\n*সূত্র:* BRAC ওমান গাইড › Background")).toBe("Oman");
    expect(newsCountry("thanks bhai")).toBeUndefined();
    expect(newsCountry("bidesh jaite chai, ki korbo?")).toBeUndefined();
  });

  it("sends only the country and fixed words, and a failed search gives nothing", async () => {
    const { model, sent } = scripted(says(`2026-12-12 | ${STAR} | Reopened.`, 0.008, [STAR]));
    const news = await searchNews(model, "Malaysia", TODAY);
    expect(sent[0]).toContain("Malaysia Bangladeshi workers new rule ban visa 2026");
    expect(news.lines).toHaveLength(1);
    expect(news.cost).toBeCloseTo(0.008);
    const broken = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("down");
      },
    });
    expect((await searchNews(broken, "Malaysia", TODAY)).lines).toEqual([]);
  });
});

describe("what is new, in an answer", () => {
  const input = (text: string) => ({
    channel: "web" as const,
    userKey: "u",
    text,
    lang: "en" as const,
    kb,
    context: { profile: {}, summary: "", turns: [], overflow: undefined },
  });

  it("hands recent lines to the model with the guide text, and counts the cost", async () => {
    const date = new Date(Date.now() - 3 * 86_400_000).toISOString().slice(0, 10);
    const news = scripted(
      says(`${date} | ${STAR} | Malaysia reopened to Bangladeshi workers.`, 0.008, [STAR]),
    );
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, sent } = scripted(
      calls("read_sections", { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] }),
      says("The guide's answer. The Daily Star reported a reopening [NW1]."),
    );
    const answer = await new AiAnswerer({ model, news: news.model, timeoutMs: 10_000 }).answer(
      input("Is Malaysia open now?"),
    );
    expect(sent[1]).toContain("newer_than_the_guides");
    expect(sent[1]).toContain("[NW1]");
    expect(sent[1]).toContain("Malaysia reopened to Bangladeshi workers");
    expect(sent[1]).not.toContain(STAR);
    expect(answer.text).toContain("reported a reopening [1].");
    expect(answer.text).toContain(`📰 News sources:\n[1] [The Daily Star, `);
    expect(answer.text).toContain(STAR);
    expect(answer.trace?.news).toEqual([STAR]);
    expect(answer.costUsd).toBeCloseTo(0.001 + 0.008);
  });

  it("doesn't search for a message that names no country", async () => {
    const news = scripted(says("nothing"));
    const { model } = scripted(says("Which country are you thinking of?"));
    await new AiAnswerer({ model, news: news.model, timeoutMs: 10_000 }).answer(
      input("I want to work abroad."),
    );
    expect(news.sent).toHaveLength(0);
  });
});
