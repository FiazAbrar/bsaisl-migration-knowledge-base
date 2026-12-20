import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer, tidyAnswer, withoutGarbledSympathy } from "../../src/ai/answerer.ts";
import { LiveGate, lastCut } from "../../src/ai/live-gate.ts";
import { withVideo } from "../../src/ai/video-line.ts";
import { LiveReply } from "../../src/channels/handler.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

/** A gate that shows everything it is allowed to, and records it. */
function gate(passes: (raw: string) => boolean = () => true, tidy = (t: string) => t.trim()) {
  const shown: string[] = [];
  const g = new LiveGate({ emit: (t) => shown.push(t), passes, tidy });
  return { g, shown };
}

/** Feeds a text to a gate a few characters at a time, as the model streams it. */
function feed(g: LiveGate, text: string, size = 3) {
  for (let i = 0; i < text.length; i += size) g.write(text.slice(i, i + size));
}

describe("the live gate", () => {
  it("cuts after a finished sentence, never in the middle of one or of a number", () => {
    expect(lastCut("Fee is 1.5 lakh. Then")).toBe("Fee is 1.5 lakh.".length);
    expect(lastCut("Open evisa.rop.gov.om now")).toBe(-1);
    expect(lastCut("এক কথা। দুই")).toBe("এক কথা।".length);
  });

  it("shows the reply so far one finished sentence at a time, the first once a second has come", () => {
    const { g, shown } = gate();
    g.write("প্রথম কথা। দ্বিতীয়");
    expect(shown).toEqual([]);
    g.write(" কথা। তৃতীয়");
    expect(shown).toEqual(["প্রথম কথা। দ্বিতীয় কথা।"]);
  });

  it("never shows the source line, or anything after it", () => {
    const { g, shown } = gate();
    feed(g, "One thing. Two things.\nসূত্র: [12, 30]\nMore.\n");
    expect(shown.at(-1)).toBe("One thing. Two things.");
  });

  it("stops at the first sentence that fails a check", () => {
    const { g, shown } = gate((raw) => !raw.includes("999"));
    feed(g, "The fee is known. It is set by law. It is 999 taka. Pay by cheque. Keep the receipt. ");
    expect(shown.at(-1)).toBe("The fee is known. It is set by law.");
  });

  it("doesn't cut inside bold or brackets, which the tidying changes once they close", () => {
    const { g, shown } = gate();
    feed(g, "First. *Step one. Then two* done. (see Step 1. Item 2) next. ");
    expect(shown.every((t) => (t.match(/\*/g) ?? []).length % 2 === 0)).toBe(true);
    expect(shown.every((t) => (t.match(/\(/g) ?? []).length === (t.match(/\)/g) ?? []).length)).toBe(true);
  });

  it("drops what a step wrote before calling tools, and shows nothing more once some was shown", () => {
    const a = gate();
    a.g.write("Let me look");
    a.g.newStep();
    feed(a.g, "The answer. And more. ");
    expect(a.shown.at(-1)).toBe("The answer. And more.");
    const b = gate();
    feed(b.g, "Let me look. Reading now. ");
    b.g.newStep();
    feed(b.g, "The answer. And more. ");
    expect(b.shown.at(-1)).toBe("Let me look. Reading now.");
  });

  it("shows only what the finished reply begins with, tidied the same way", () => {
    const tidy = (raw: string) => withoutGarbledSympathy(tidyAnswer(withVideo(raw, [], "bn"), "bn"));
    const reply = [
      "দুই বছর খবর না পাওয়া খুব কষ্টের। প্রথমে দূতাবাসে লিখিত অভিযোগ দিন।",
      "",
      "• *পাসপোর্টের কপি* রাখুন, খরচ Tk 1,500 (news report).",
      "• একজন কর্মীর কথা শুনুন [PN0123]।",
      "",
      "আর কী জানতে চান?",
      "সূত্র: [212, 230]",
    ].join("\n");
    const { g, shown } = gate(() => true, tidy);
    feed(g, reply, 2);
    expect(shown.length).toBeGreaterThan(1);
    const final = tidy(reply);
    for (const s of shown) expect(final.startsWith(s)).toBe(true);
    expect(shown.join("")).not.toMatch(/PN0123|সূত্র|Tk|কষ্টের/);
  });
});

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
};
const finish = (unified: "stop" | "tool-calls") => ({
  type: "finish" as const,
  finishReason: { unified, raw: unified },
  usage,
  providerMetadata: { openrouter: { usage: { cost: 0.001 } } },
});
const streamOf = (chunks: unknown[]) => ({
  stream: simulateReadableStream({ chunks: chunks as never[], initialDelayInMs: 0, chunkDelayInMs: 0 }),
});
const textStream = (text: string) =>
  streamOf([
    { type: "stream-start", warnings: [] },
    { type: "text-start", id: "t" },
    ...(text.match(/[\s\S]{1,4}/g) ?? []).map((delta) => ({ type: "text-delta", id: "t", delta })),
    { type: "text-end", id: "t" },
    finish("stop"),
  ]);
const readStream = (sectionId: number | undefined, theyAre = "asking_one_thing") =>
  streamOf([
    { type: "stream-start", warnings: [] },
    {
      type: "tool-call",
      toolCallId: "c1",
      toolName: "read_sections",
      input: JSON.stringify({ they_are: theyAre, case_words: [], section_ids: [sectionId] }),
    },
    finish("tool-calls"),
  ]);
const generated = (text: string) => ({
  content: [{ type: "text" as const, text }],
  finishReason: { unified: "stop" as const, raw: "stop" },
  usage,
  providerMetadata: { openrouter: { usage: { cost: 0.001 } } },
  warnings: [],
});

describe("answering live on the web", () => {
  let kb: KnowledgeBase;
  let cleanup: () => Promise<void>;
  beforeAll(async () => {
    const fixture = await makeKb();
    cleanup = fixture.cleanup;
    kb = await KnowledgeBase.build(fixture.dir);
  });
  afterAll(async () => cleanup());

  const input = (text: string, live: (t: string) => void, steps: string[] = []) => ({
    channel: "web" as const,
    userKey: "u",
    text,
    lang: "en" as const,
    kb,
    context: { profile: {}, summary: "", turns: [], overflow: undefined },
    live: { text: live, step: (s: string) => steps.push(s) },
  });

  function model(streams: unknown[], generate: unknown[] = []) {
    let s = 0;
    let g = 0;
    return new MockLanguageModelV4({
      doStream: async () => streams[Math.min(s++, streams.length - 1)] as never,
      doGenerate: async () => generate[Math.min(g++, generate.length - 1)] as never,
    });
  }

  it("shows checked sentences as they are written, and the finished reply carries on from them", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const shown: string[] = [];
    const steps: string[] = [];
    const answer = await new AiAnswerer({
      model: model([
        readStream(section?.id),
        textStream("The corridor is open. Fees are capped at *165,000 taka*. Ask for a receipt."),
      ]),
      timeoutMs: 10_000,
    }).answer(input("cost?", (t) => shown.push(t), steps));
    expect(shown.at(-1)).toBe("The corridor is open. Fees are capped at **165,000 taka**.");
    expect(answer.text.startsWith(shown.at(-1) ?? "-")).toBe(true);
    expect(answer.text).toBe("The corridor is open. Fees are capped at **165,000 taka**. Ask for a receipt.");
    expect([...new Set(steps)]).toEqual(["reading", "writing"]);
  });

  it("shows someone starting out what the bot is doing, but not the text, which is often redone", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const shown: string[] = [];
    const steps: string[] = [];
    const answer = await new AiAnswerer({
      model: model(
        [
          readStream(section?.id, "starting"),
          textStream("The corridor is open. Fees are capped at 165,000 taka. Go."),
        ],
        [generated("The corridor is open. First, register on OEP.")],
      ),
      timeoutMs: 10_000,
    }).answer(input("I want to go", (t) => shown.push(t), steps));
    expect(shown).toEqual([]);
    expect(steps.slice(0, 2)).toEqual(["reading", "writing"]);
    expect(answer.text.length).toBeGreaterThan(0);
  });

  it("stops before a number nothing read supports; the second try's reply is the one returned", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const shown: string[] = [];
    const answer = await new AiAnswerer({
      model: model(
        [
          readStream(section?.id),
          textStream("The corridor is open. It is busy. The fee is 999,999 taka. Go."),
        ],
        [generated("The corridor is open, and fees are capped at 165,000 taka.")],
      ),
      timeoutMs: 10_000,
    }).answer(input("fee?", (t) => shown.push(t)));
    expect(shown.join("\n")).not.toContain("999");
    expect(answer.text).toBe("The corridor is open, and fees are capped at 165,000 taka.");
    expect(answer.text.startsWith(shown.at(-1) ?? "")).toBe(false);
  });
});

describe("the web reply streamed while it is written", () => {
  /** A post that collects what it is sent. */
  function collect() {
    const chunks: unknown[] = [];
    let posts = 0;
    const post = async (iterable: AsyncIterable<unknown>) => {
      posts += 1;
      for await (const c of iterable) chunks.push(c);
    };
    return { chunks, post, posts: () => posts };
  }

  it("starts posting with the first sentence shown and sends only what each update adds", async () => {
    const { chunks, post, posts } = collect();
    const live = new LiveReply(post);
    expect(live.started).toBe(false);
    live.show("One. ");
    live.show("One. Two.");
    live.show("One."); // not longer: ignored
    await live.finish("One. Two. Three.", true);
    expect(posts()).toBe(1);
    expect(chunks).toEqual(["One. ", "Two.", " Three.", { type: "plan_update", title: "rate" }]);
    expect(live.replaced).toBe(false);
  });

  it("says what the bot is doing until the text comes, once per step", async () => {
    const { chunks, post } = collect();
    const live = new LiveReply(post);
    live.step("reading");
    live.step("reading");
    live.step("writing");
    live.show("One. Two.");
    live.step("checking"); // the text is showing: no more steps
    await live.finish("One. Two.", false);
    expect(chunks).toEqual([
      { type: "plan_update", title: "step:reading" },
      { type: "plan_update", title: "step:writing" },
      "One. Two.",
    ]);
  });

  it("sends the whole reply after steps when no text was shown live", async () => {
    const { chunks, post } = collect();
    const live = new LiveReply(post);
    live.step("reading");
    await live.finish("The answer.", true);
    expect(chunks).toEqual([
      { type: "plan_update", title: "step:reading" },
      "The answer.",
      { type: "plan_update", title: "rate" },
    ]);
    expect(live.replaced).toBe(false);
  });

  it("tells the page to replace what it showed when the finished reply doesn't carry on from it", async () => {
    const { chunks, post } = collect();
    const live = new LiveReply(post);
    live.show("The fee is high.");
    await live.finish("The fee is capped by law.", false);
    expect(chunks).toEqual([
      "The fee is high.",
      { type: "plan_update", title: "replace" },
      "The fee is capped by law.",
    ]);
    expect(live.replaced).toBe(true);
  });
});
