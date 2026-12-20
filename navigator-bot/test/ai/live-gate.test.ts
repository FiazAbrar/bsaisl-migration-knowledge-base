import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer } from "../../src/ai/answerer.ts";
import { LiveGate, lastCut } from "../../src/ai/live-gate.ts";
import { withoutUnconfirmed } from "../../src/ai/numbers.ts";
import { LiveReply } from "../../src/channels/handler.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

/** A gate that shows everything it is given, tidied, and records it. */
function gate(tidy = (t: string) => t.trim()) {
  const shown: string[] = [];
  const g = new LiveGate({ emit: (t) => shown.push(t), tidy });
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

  it("shows each sentence with an unconfirmed phone number taken out, and amounts as written", () => {
    const { g, shown } = gate((raw) => withoutUnconfirmed(raw, ["The fee is 999 taka."]).text.trim());
    const reply = "The fee is known. It is 999 taka. Call 01711-987654 now. Keep the receipt. ";
    feed(g, `${reply}Bye`);
    expect(shown.at(-1)).toBe("The fee is known. It is 999 taka. Keep the receipt.");
    // Every update carries on from the last one, and the finished reply from them all.
    for (const [i, t] of shown.entries()) expect(t.startsWith(shown[i - 1] ?? "")).toBe(true);
    expect(withoutUnconfirmed(reply, ["The fee is 999 taka."]).text.trim()).toBe(shown.at(-1));
  });

  it("waits for a source mark written after a full stop, so the sentence keeps its number", () => {
    expect(lastCut("Visas are suspended. ")).toBe(-1);
    expect(lastCut("Visas are suspended. ⟨src oman/A0")).toBe(-1);
    expect(lastCut("Visas are suspended. [PN")).toBe(-1);
    expect(lastCut("Visas are suspended. ⟨src oman/A0001⟩ Rent")).toBe(
      "Visas are suspended. ⟨src oman/A0001⟩".length,
    );
    expect(lastCut("ভিসা বন্ধ ⟨src oman/A0001⟩। ভাড়া")).toBe("ভিসা বন্ধ ⟨src oman/A0001⟩।".length);
    const { g, shown } = gate((raw) => raw.replace(/ ?⟨[^⟩]*⟩?/g, " [1]").trim());
    feed(g, "One. Visas are suspended. ⟨src oman/A0001⟩ Rent is high. More", 2);
    expect(shown.at(-1)).toBe("One. Visas are suspended. [1] Rent is high.");
    for (const [i, t] of shown.entries()) expect(t.startsWith(shown[i - 1] ?? "")).toBe(true);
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
    feed(a.g, "The answer. And more. Bye");
    expect(a.shown.at(-1)).toBe("The answer. And more.");
    const b = gate();
    feed(b.g, "Let me look. Reading now. Then");
    b.g.newStep();
    feed(b.g, "The answer. And more. ");
    expect(b.shown.at(-1)).toBe("Let me look. Reading now.");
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

  it("shows an amount nothing read holds, never a made-up phone number, and needs no replacing", async () => {
    const section = kb.sections.find((s) => s.path.includes("Is it open now"));
    const shown: string[] = [];
    const answer = await new AiAnswerer({
      model: model([
        readStream(section?.id),
        textStream("The corridor is open. The fee is 999,999 taka. Call 01711-987654 today. Go."),
      ]),
      timeoutMs: 10_000,
    }).answer(input("fee?", (t) => shown.push(t)));
    expect(shown.join("\n")).not.toContain("01711");
    expect(shown.at(-1)).toBe("The corridor is open. The fee is 999,999 taka.");
    expect(answer.text).toBe("The corridor is open. The fee is 999,999 taka. Go.");
    expect(answer.text.startsWith(shown.at(-1) ?? "-")).toBe(true);
    expect(answer.trace?.unsupported).toEqual(["999999"]);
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

  it("tells the page to replace what it showed when the finished reply doesn't carry on from it (a second try after a cut-off)", async () => {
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
