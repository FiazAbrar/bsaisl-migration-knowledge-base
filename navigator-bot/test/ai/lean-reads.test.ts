import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { AiAnswerer } from "../../src/ai/answerer.ts";
import { openRouterModel, STICKY_ROUTE } from "../../src/ai/factory.ts";
import { sameStretch } from "../../src/ai/tools.ts";
import { webSearchTool } from "../../src/ai/web-search.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

let kb: KnowledgeBase;
let cleanup: () => Promise<void>;
beforeAll(async () => {
  const fixture = await makeKb();
  cleanup = fixture.cleanup;
  kb = await KnowledgeBase.build(fixture.dir);
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await cleanup();
});

interface Body {
  tools: unknown[];
  messages: { role: string; content: unknown }[];
  session_id?: string;
}

/** The first request an answer sends to OpenRouter, captured with fetch stubbed: nothing leaves the machine. */
async function firstRequest(text: string, turns: { role: "user" | "bot"; text: string }[], profile = {}) {
  const bodies: Body[] = [];
  vi.stubGlobal("fetch", async (_url: unknown, init: { body: string }) => {
    bodies.push(JSON.parse(init.body));
    throw new Error("stubbed");
  });
  const answerer = new AiAnswerer({
    model: openRouterModel("test-key", "anthropic/claude-sonnet-5.5"),
    webSearch: webSearchTool("test-key"),
    timeoutMs: 5_000,
    decideSources: true,
  });
  await answerer
    .answer({
      channel: "web",
      userKey: text,
      text,
      lang: "bn",
      kb,
      context: { profile, summary: "", turns: turns as never, overflow: undefined },
    })
    .catch(() => undefined);
  const body = bodies[0];
  if (!body) throw new Error("no request was sent");
  return body;
}

describe("what an answer sends", () => {
  it("sends the same tools and fixed system block, cache mark included, for two different conversations", async () => {
    const a = await firstRequest("মালয়েশিয়ায় কোটা কি এখন খোলা?", []);
    const b = await firstRequest("malik akama banay na 6 mash hoilo", [
      { role: "user", text: "saudi jaite koto lage?" },
      {
        role: "bot",
        text: "About Tk 4 lakh.\n\n**Source:** BRAC Saudi Arabia guide › Background › In one minute",
      },
    ]);
    // Anthropic caches tools, then system, then messages: everything up to the fixed block's mark must match byte for
    // byte, or every new conversation writes the whole fixed prompt again (about 70,000 tokens).
    expect(JSON.stringify(b.tools)).toBe(JSON.stringify(a.tools));
    expect(JSON.stringify(b.messages[0])).toBe(JSON.stringify(a.messages[0]));
    expect(JSON.stringify(a.messages[0])).toContain('"cache_control":{"type":"ephemeral","ttl":"1h"}');
    // The conversation's own part comes after it, in a block of its own.
    expect(a.messages[1]?.role).toBe("system");
    expect(JSON.stringify(b.messages[1])).not.toBe(JSON.stringify(a.messages[1]));
    expect(a.session_id).toBe(STICKY_ROUTE);
    expect(b.session_id).toBe(STICKY_ROUTE);
  });

  it("gives one stretch of a video once: a second cut sharing half its words is left out", () => {
    // Two notes from one video, 78 words apart: the cuts are nearly the same text (21 Dec 2026).
    expect(sameStretch({ from: 1, to: 1500 }, { from: 79, to: 1578 })).toBe(true);
    // Two notes from one video, far apart: different stretches, both kept.
    expect(sameStretch({ from: 4207, to: 5706 }, { from: 1, to: 1500 })).toBe(false);
    // A short video comes whole for both notes.
    expect(sameStretch({ from: 1, to: 600 }, { from: 1, to: 600 })).toBe(true);
  });
});
