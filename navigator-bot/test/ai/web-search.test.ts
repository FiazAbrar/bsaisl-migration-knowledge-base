import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer, lastRequestTokens } from "../../src/ai/answerer.ts";
import { siteKind } from "../../src/ai/trusted-news.ts";
import {
  recordWeb,
  webSearchTool,
  webSoFar,
  withCitedPages,
  withoutPastedExcerpts,
} from "../../src/ai/web-search.ts";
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
const source = (url: string, title = "", content = "", endIndex = 0) => ({
  type: "source" as const,
  sourceType: "url" as const,
  id: url,
  url,
  title,
  providerMetadata: { openrouter: { content, startIndex: 0, endIndex } },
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

  it("is OpenRouter's server tool on Exa, capped per page, per search and per request; native is one switch away", () => {
    expect(webSearch).toMatchObject({
      type: "provider",
      id: "openrouter.web_search",
      args: {
        parameters: {
          engine: "exa",
          max_results: 4,
          max_characters: 1500,
          max_total_results: 8,
          max_uses: 2,
        },
      },
    });
    expect(webSearchTool("k", "native")).toMatchObject({ args: { parameters: { engine: "native" } } });
  });

  it("puts the cited pages at the end of the paragraph the citation points into, three at most, official first", () => {
    const text = "First paragraph, about the ban.\n\nSecond paragraph, about fees.\n\nWhere are you going?";
    const at = text.indexOf("fees") + 2;
    const pages = ["a", "b", "c", "d"].map((x) => source(`https://news.example/${x}`, x, "", at));
    expect(withCitedPages(text, [...pages, source(BMET, "BMET", "", at), source(STAR, "Star", "", 5)])).toBe(
      `First paragraph, about the ban. ⟨web ${STAR}⟩\n\nSecond paragraph, about fees. ⟨web ${BMET}⟩ ` +
        "⟨web https://news.example/a⟩ ⟨web https://news.example/b⟩\n\nWhere are you going?",
    );
    // No usable offset: the last paragraph that isn't a question. One already written out is left alone.
    expect(withCitedPages(text, [source(STAR)])).toBe(text.replace("fees.", `fees. ⟨web ${STAR}⟩`));
    expect(withCitedPages(`See ${STAR}.`, [source(STAR)])).toBe(`See ${STAR}.`);
  });

  it("counts only the last request of a step that searched against the 100k line", () => {
    expect(lastRequestTokens(76_000, 76_000)).toBe(76_000);
    expect(lastRequestTokens(102_000, 76_000)).toBe(102_000);
    expect(lastRequestTokens(158_000, 76_000)).toBe(82_000);
    expect(lastRequestTokens(240_000, 76_000)).toBe(88_000);
    expect(lastRequestTokens(90_000, 0)).toBe(90_000);
  });

  it("takes a page's text out of the reply when the model pastes it whole", () => {
    const pasted =
      "The cost of migrating to Saudi Arabia has risen further after the fee was increased to $85 from $50.";
    const web = [{ url: STAR, title: "t", excerpt: `${pasted} […] short bit` }];
    expect(withoutPastedExcerpts(`Workers pay it themselves ${pasted} ⟨web ${STAR}⟩.`, web)).toBe(
      `Workers pay it themselves ⟨web ${STAR}⟩.`,
    );
    expect(withoutPastedExcerpts("A short bit stays.", web)).toBe("A short bit stays.");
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

  it("searches in the same step as reading the guides, and the pages it cites become source chips", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const reply = "The guide's answer. The Daily Star reported a reopening.\n\nBMET has a notice.";
    const { model, sent, tools } = scripted(
      calls("read_sections", { they_are: "asking_one_thing", case_words: [], section_ids: [section?.id] }, [
        source(STAR, "Malaysia reopens", "Malaysia reopened to Bangladeshi workers."),
      ]),
      {
        ...(says(reply, 0.012) as object),
        content: [
          { type: "text", text: reply },
          source(STAR, "Malaysia reopens", "", reply.indexOf("reopening")),
          source(BMET, "Notice", "", reply.length),
        ],
      } as never,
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
    expect(answer.text).toContain("BMET has a notice [2].");
    expect(answer.text).toContain("[1] [The Daily Star](");
    expect(answer.text).toContain("[2] ✓ [bmet.gov.bd](");
    expect(answer.trace?.web).toEqual([STAR, BMET]);
    expect(answer.costUsd).toBeCloseTo(0.001 + 0.012);
  });

  it("lists the pages as numbered sources on WhatsApp", async () => {
    const { model } = scripted(says("Reported.", 0.01, [STAR]));
    const answer = await new AiAnswerer({ model, webSearch, timeoutMs: 10_000 }).answer(
      input("Is Malaysia open now?", "whatsapp"),
    );
    expect(answer.text).toContain(`Reported [1].\n\nSources:\n[1] The Daily Star · ${STAR}`);
  });
});

describe("a last step that writes nothing", () => {
  const ask = (model: MockLanguageModelV4) =>
    new AiAnswerer({ model, timeoutMs: 10_000 }).answer({
      channel: "web",
      userKey: "u",
      text: "Is Oman open?",
      lang: "en",
      kb,
      context: { profile: {}, summary: "", turns: [], overflow: undefined },
    });

  it("takes the reply from the last step that wrote one, without asking again", async () => {
    const first = JSON.parse(JSON.stringify(calls("guide_contents", { countries: ["Oman"] })));
    first.content.unshift({
      type: "text",
      text: "The guide's answer, long enough to be a reply. ".repeat(6),
    });
    const twice = scripted(first as never, says(""));
    expect((await ask(twice.model)).text).toContain("The guide's answer");
    expect(twice.sent).toHaveLength(2);
  });

  it("goes on from what it looked up, instead of starting the answer again", async () => {
    const { model, sent } = scripted(
      calls("guide_contents", { countries: ["Oman"] }),
      says(""),
      says("Written at last."),
    );
    expect((await ask(model)).text).toContain("Written at last.");
    // The third request already holds the first step's tool result.
    expect(sent).toHaveLength(3);
    expect(sent[2]).toContain("guide_contents");
  });
});
