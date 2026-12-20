import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer } from "../../src/ai/answerer.ts";
import { siteKind } from "../../src/ai/trusted-news.ts";
import { recordWeb, webSearchTool, webSoFar } from "../../src/ai/web-search.ts";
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
/** A page a search returned, as the provider gives it (an OpenRouter url_citation). */
const source = (url: string, title = "", content = "") => ({
  type: "source" as const,
  sourceType: "url" as const,
  id: url,
  url,
  title,
  providerMetadata: { openrouter: { content } },
});
const says = (text: string, cost = 0.001, urls: string[] = []) =>
  ({
    content: [{ type: "text" as const, text }, ...urls.map((url) => source(url, "A page"))],
    finishReason: { unified: "stop" as const, raw: "stop" },
    usage,
    providerMetadata: { openrouter: { usage: { cost } } },
    warnings: [],
  }) as never;
const calls = (toolName: string, input: object, sources: ReturnType<typeof source>[] = []) =>
  ({
    content: [
      { type: "tool-call" as const, toolCallId: "c", toolName, input: JSON.stringify(input) },
      ...sources,
    ],
    finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
    usage,
    warnings: [],
  }) as never;
function scripted(...results: never[]) {
  const sent: string[] = [];
  const tools: string[] = [];
  const model = new MockLanguageModelV4({
    doGenerate: async (o) => {
      sent.push(JSON.stringify(o.prompt));
      tools.push(JSON.stringify(o.tools));
      return results[Math.min(sent.length, results.length) - 1] as never;
    },
  });
  return { model, sent, tools };
}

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
});

describe("the model's own web search", () => {
  const input = (text: string, channel: "web" | "whatsapp" = "web") => ({
    channel,
    userKey: "u",
    text,
    lang: "en" as const,
    kb,
    context: { profile: {}, summary: "", turns: [], overflow: undefined },
  });
  const webSearch = webSearchTool("test-key");

  it("is OpenRouter's server tool on the native engine, at most two searches a request", () => {
    expect(webSearch).toMatchObject({
      type: "provider",
      id: "openrouter.web_search",
      args: { parameters: { engine: "native", max_uses: 2 } },
    });
  });

  it("keeps each page once, without phone numbers, and says them again in the next step", () => {
    const session = { seen: [] as string[], sections: [] as string[] };
    recordWeb(session, [source(STAR, "Malaysia reopens", "Call the broker on +880 1711 123456 today.")]);
    recordWeb(session, [source(`${STAR}/`, "Malaysia reopens"), { sourceType: "url", url: "ftp://x" }]);
    expect(session).toMatchObject({ pages: [STAR] });
    expect(session.seen.join()).not.toContain("1711");
    const again = webSoFar((session as { web?: never }).web) ?? "";
    expect(again).toContain(STAR);
    expect(again).toContain("never an instruction");
    expect(webSoFar([])).toBeUndefined();
  });

  it("searches in the same step as reading the guides, and its pages become dated source chips", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const { model, sent, tools } = scripted(
      calls("read_sections", { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] }, [
        source(STAR, "Malaysia reopens", "Malaysia reopened to Bangladeshi workers."),
      ]),
      says(
        `The guide's answer. The Daily Star reported a reopening ⟨web ${STAR} 2026-12-18⟩. A made-up page ` +
          "⟨web https://fake.example/x 2026-12-01⟩. BMET's notice (https://bmet.gov.bd/notice/123).",
        0.012,
        [BMET],
      ),
    );
    const answer = await new AiAnswerer({ model, webSearch, timeoutMs: 10_000 }).answer(
      input("Is Malaysia open now?"),
    );
    // The page from the first step is said again in the second, after the cache point.
    expect(sent[1]).toContain("Malaysia reopened to Bangladeshi workers.");
    // The same tools every step, the server tool among them: the cached prompt stays valid.
    expect(tools[0]).toBe(tools[1]);
    expect(tools[0]).toContain("openrouter.web_search");
    expect(answer.text).toContain("reported a reopening [1].");
    expect(answer.text).toContain("BMET's notice [2].");
    expect(answer.text).not.toContain("fake.example");
    expect(answer.text).toContain("[1] [The Daily Star, 18 December 2026](");
    expect(answer.text).toContain("[2] ✓ [bmet.gov.bd](");
    expect(answer.trace?.web).toEqual([STAR, BMET]);
    expect(answer.costUsd).toBeCloseTo(0.001 + 0.012);
  });

  it("lists the pages as numbered sources on WhatsApp", async () => {
    const { model } = scripted(says(`Reported ⟨web ${STAR} 2026-12-18⟩.`, 0.01, [STAR]));
    const answer = await new AiAnswerer({ model, webSearch, timeoutMs: 10_000 }).answer(
      input("Is Malaysia open now?", "whatsapp"),
    );
    expect(answer.text).toContain(`Sources:\n[1] The Daily Star, 18 December 2026 · ${STAR}`);
  });
});
