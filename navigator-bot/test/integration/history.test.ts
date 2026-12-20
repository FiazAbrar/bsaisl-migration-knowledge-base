import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type App, buildApp } from "../../src/app.ts";
import { loadConfig } from "../../src/config.ts";
import type { Answer, Answerer, AnswerInput } from "../../src/conversation/answerer.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

/** An AI stand-in that shows its first sentence live, then waits to be released before it finishes. */
class SlowAnswerer implements Answerer {
  private release: (() => void) | undefined;
  private gate = Promise.resolve();
  hold(): void {
    this.gate = new Promise((r) => (this.release = r));
  }
  finish(): void {
    this.release?.();
  }
  async answer(input: AnswerInput): Promise<Answer> {
    input.live?.text?.("First sentence. ");
    await this.gate;
    return { text: "First sentence. Second sentence.\n\nসূত্র: Malaysia › Step 1" };
  }
}

const answerer = new SlowAnswerer();
let app: App;
let cleanupKb: () => Promise<void>;
let cookie = "";

beforeAll(async () => {
  const kb = await makeKb();
  cleanupKb = kb.cleanup;
  const config = loadConfig({
    NODE_ENV: "test",
    KB_DIR: kb.dir,
    USER_HASH_SECRET: "test-user-hash-secret-0123456789abcdef",
  });
  app = await buildApp({ config, memoryDatabase: true, skipTelegramSetup: true, answerer });
  const session = await app.http.request("/api/session", {
    method: "POST",
    body: "{}",
    headers: { "content-type": "application/json" },
  });
  cookie = (session.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
});

afterAll(async () => {
  answerer.finish();
  await app.shutdown();
  await cleanupKb();
});

const history = async (headers: Record<string, string> = { cookie }) => {
  const res = await app.http.request("/api/history", { headers });
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
};

function chat(text: string, signal?: AbortSignal) {
  return app.http.request("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      id: "conv1",
      trigger: "submit-message",
      messages: [{ id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text }] }],
    }),
    ...(signal ? { signal } : {}),
  });
}

async function until<T>(get: () => Promise<T>, ok: (v: T) => boolean, ms = 8000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const v = await get();
    if (ok(v) || Date.now() > end) return v;
    await new Promise((r) => setTimeout(r, 25));
  }
}

describe("GET /api/history", () => {
  it("needs this site and a session", async () => {
    expect((await history({})).status).toBe(401);
    expect((await history({ cookie, origin: "https://evil.example", host: "localhost" })).status).toBe(403);
    expect(await history()).toEqual({ status: 200, body: { turns: [], pending: false } });
  });

  it("shows a question reloaded mid-answer as pending, then the whole saved answer", async () => {
    answerer.hold();
    const controller = new AbortController();
    const res = await chat("Malaysia medical test?", controller.signal);
    const reader = res.body?.getReader();
    let seen = "";
    while (reader && !seen.includes("First sentence.")) {
      const { value, done } = await reader.read();
      if (done) break;
      seen += new TextDecoder().decode(value);
    }
    expect(seen).toContain("First sentence.");
    // The page is reloaded: the stream's reader goes away.
    controller.abort();
    await reader?.cancel().catch(() => undefined);

    const during = await history();
    expect(during.body).toEqual({ turns: [{ role: "user", text: "Malaysia medical test?" }], pending: true });

    answerer.finish();
    const after = await until(history, (h) => (h.body.turns as unknown[]).length === 2);
    const turns = after.body.turns as { role: string; text: string; id?: number; rate?: boolean }[];
    expect(after.body.pending).toBe(false);
    expect(turns[1]).toMatchObject({ role: "bot", text: "First sentence. Second sentence.", rate: true });

    // 👍/👎 on the restored answer names its turn; a turn that isn't this person's answer isn't stored.
    const rate = (body: unknown) =>
      app.http.request("/api/rate", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "content-type": "application/json", cookie },
      });
    expect((await rate({ rating: "up", turn_id: "x" })).status).toBe(400);
    expect(await (await rate({ rating: "up", turn_id: 999_999 })).json()).toEqual({ ok: false });
    expect(await (await rate({ rating: "up", turn_id: turns[1]?.id })).json()).toEqual({ ok: true });
    expect(((await history()).body.turns as { rate?: boolean }[])[1]?.rate).toBe(false);
  });

  it("is empty again after New chat (the page's silent reset)", async () => {
    await (await chat("reset")).text();
    expect((await history()).body).toEqual({ turns: [], pending: false });
  });
});
