import { createHmac } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type App, buildApp } from "../../src/app.ts";
import { loadConfig, telegramSecretFor } from "../../src/config.ts";
import { MESSAGES } from "../../src/conversation/i18n.ts";
import { StandInAnswerer } from "../helpers/answerer.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

const APP_SECRET = "test-app-secret";
const VERIFY = "verify-me";
const TG_TOKEN = "123456:TEST-token-abcdefghijklmnopqrstu";

interface Call {
  url: string;
  body: unknown;
}
const calls: Call[] = [];
const realFetch = globalThis.fetch;

/** Pretend to be Meta's Graph API and Telegram's Bot API; everything else is refused. */
async function fakeFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const raw = init?.body ?? (input instanceof Request ? await input.text() : undefined);
  let body: unknown = raw;
  try {
    body = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    // form bodies stay as they are
  }
  calls.push({ url, body });
  if (url.includes("graph.facebook.com")) {
    return Response.json({
      messaging_product: "whatsapp",
      messages: [{ id: `wamid.out${calls.length}` }],
      success: true,
    });
  }
  if (url.includes("api.telegram.org")) {
    return Response.json({
      ok: true,
      result: { message_id: calls.length, date: 0, chat: { id: 42, type: "private" } },
    });
  }
  return new Response("not allowed in tests", { status: 599 });
}

async function waitFor<T>(find: () => T | undefined, ms = 8000): Promise<T> {
  const until = Date.now() + ms;
  for (;;) {
    const found = find();
    if (found !== undefined) return found;
    if (Date.now() > until) {
      throw new Error(`timed out waiting; calls so far: ${JSON.stringify(calls).slice(0, 2000)}`);
    }
    await new Promise((r) => setTimeout(r, 25));
  }
}

const answerer = new StandInAnswerer("Stand-in answer about **Malaysia**.");
let app: App;
let cleanupKb: () => Promise<void>;

beforeAll(async () => {
  vi.stubGlobal("fetch", fakeFetch);
  const kb = await makeKb();
  cleanupKb = kb.cleanup;
  const config = loadConfig({
    NODE_ENV: "test",
    KB_DIR: kb.dir,
    USER_HASH_SECRET: "test-user-hash-secret-0123456789abcdef",
    WHATSAPP_ACCESS_TOKEN: "wa-token",
    WHATSAPP_APP_SECRET: APP_SECRET,
    WHATSAPP_PHONE_NUMBER_ID: "1234567890",
    WHATSAPP_VERIFY_TOKEN: VERIFY,
    TELEGRAM_BOT_TOKEN: TG_TOKEN,
    ADMIN_TOKEN: "test-admin-token-0123456789",
  });
  app = await buildApp({ config, memoryDatabase: true, skipTelegramSetup: true, answerer });
});

afterAll(async () => {
  await app.shutdown();
  await cleanupKb();
  vi.stubGlobal("fetch", realFetch);
});

function whatsappUpdate(id: string, text: string) {
  return whatsappRaw({
    from: "15551234567",
    id,
    timestamp: "1700000000",
    type: "text",
    text: { body: text },
  });
}

function whatsappRaw(message: Record<string, unknown>) {
  return JSON.stringify({
    object: "whatsapp_business_account",
    entry: [
      {
        id: "WABA",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              metadata: { display_phone_number: "15550001111", phone_number_id: "1234567890" },
              contacts: [{ profile: { name: "Test" }, wa_id: "15551234567" }],
              messages: [message],
            },
          },
        ],
      },
    ],
  });
}

const sign = (body: string) => `sha256=${createHmac("sha256", APP_SECRET).update(body).digest("hex")}`;

describe("/health", () => {
  it("reports the guides, database and channels", async () => {
    const res = await app.http.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      status: "ok",
      database: "pglite",
      kb_guides: 3,
      kb_commit: "local",
      channels: { whatsapp: true, telegram: true, web: true },
    });
  });
});

describe("WhatsApp", () => {
  it("answers Meta's verification handshake only with the right token", async () => {
    const ok = await app.http.request(
      `/webhook?hub.mode=subscribe&hub.verify_token=${VERIFY}&hub.challenge=12345`,
    );
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe("12345");
    const bad = await app.http.request("/webhook?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=1");
    expect(bad.status).toBe(403);
  });

  it("refuses an unsigned message", async () => {
    const body = whatsappUpdate("wamid.bad", "hi");
    const res = await app.http.request("/webhook", {
      method: "POST",
      body,
      headers: { "x-hub-signature-256": "sha256=00" },
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it("answers a signed message once, even if Meta delivers it twice", async () => {
    calls.length = 0;
    const body = whatsappUpdate("wamid.1", "Malaysia calling visa");
    const headers = { "x-hub-signature-256": sign(body), "content-type": "application/json" };
    expect((await app.http.request("/webhook", { method: "POST", body, headers })).status).toBe(200);
    expect((await app.http.request("/webhook", { method: "POST", body, headers })).status).toBe(200);
    const sent = await waitFor(() =>
      calls.find(
        (c) => c.url.endsWith("/1234567890/messages") && JSON.stringify(c.body).includes("Stand-in answer"),
      ),
    );
    expect(JSON.stringify(sent.body)).toContain("Stand-in answer about *Malaysia*."); // bold, as WhatsApp writes it
    await new Promise((r) => setTimeout(r, 300));
    const replies = calls.filter((c) => JSON.stringify(c.body).includes("Stand-in answer"));
    expect(replies).toHaveLength(1);
    expect(answerer.inputs.map((i) => i.text)).toEqual(["Malaysia calling visa"]);
  });
});

describe("WhatsApp voice notes and photos", () => {
  it("asks for text instead of giving the AI '[Voice message]'", async () => {
    calls.length = 0;
    const asked = answerer.inputs.length;
    const body = whatsappRaw({
      from: "15551234567",
      id: "wamid.voice1",
      timestamp: "1700000000",
      type: "audio",
      audio: { id: "media1", mime_type: "audio/ogg; codecs=opus", voice: true },
    });
    const headers = { "x-hub-signature-256": sign(body), "content-type": "application/json" };
    expect((await app.http.request("/webhook", { method: "POST", body, headers })).status).toBe(200);
    const sent = await waitFor(() =>
      calls.find(
        (c) => c.url.endsWith("/1234567890/messages") && JSON.stringify(c.body).includes("as a text message"),
      ),
    );
    expect(JSON.stringify(sent.body)).not.toContain("Stand-in answer");
    expect(answerer.inputs).toHaveLength(asked);
  });
});

describe("Telegram", () => {
  const update = (updateId: number, text: string, entities?: unknown[]) =>
    JSON.stringify({
      update_id: updateId,
      message: {
        message_id: updateId,
        date: 1700000000,
        chat: { id: 42, type: "private", first_name: "T" },
        from: { id: 42, is_bot: false, first_name: "T" },
        text,
        ...(entities ? { entities } : {}),
      },
    });

  it("refuses an update without the secret token", async () => {
    const res = await app.http.request("/telegram", { method: "POST", body: update(1, "hi") });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it("answers /start with the welcome", async () => {
    calls.length = 0;
    const res = await app.http.request("/telegram", {
      method: "POST",
      body: update(2, "/start", [{ type: "bot_command", offset: 0, length: 6 }]),
      headers: {
        "x-telegram-bot-api-secret-token": telegramSecretFor(TG_TOKEN),
        "content-type": "application/json",
      },
    });
    expect(res.status).toBe(200);
    const sent = await waitFor(() => calls.find((c) => JSON.stringify(c.body).includes(MESSAGES.bn.welcome)));
    expect(sent.url).toContain("api.telegram.org");
  });
});

describe("web chat", () => {
  it("gives a session, then answers through the AI SDK stream", async () => {
    const config = await (await app.http.request("/api/config")).json();
    expect(config).toMatchObject({ max_chars: 20_000, turnstile_site_key: null });
    expect((config as { countries: { slug: string }[] }).countries.map((c) => c.slug)).toEqual([
      "saudi-arabia",
      "malaysia",
    ]);

    const noSession = await app.http.request("/api/chat", { method: "POST", body: "{}" });
    expect(noSession.status).toBe(401);

    const session = await app.http.request("/api/session", {
      method: "POST",
      body: "{}",
      headers: { "content-type": "application/json" },
    });
    expect(session.status).toBe(200);
    const cookie = (session.headers.get("set-cookie") ?? "").split(";")[0] ?? "";
    expect(cookie).toMatch(/^nav_sid=/);

    const chat = await app.http.request("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({
        id: "conv1",
        trigger: "submit-message",
        messages: [{ id: "m1", role: "user", parts: [{ type: "text", text: "Saudi medical test" }] }],
      }),
    });
    expect(chat.status).toBe(200);
    const stream = await chat.text();
    expect(stream).toContain("Stand-in answer about **Malaysia**.");
    expect(answerer.inputs.at(-1)).toMatchObject({ channel: "web", text: "Saudi medical test" });

    // 👍/👎 rates this chat's latest answer; anything else is refused.
    const rate = (body: string, headers: Record<string, string> = { cookie }) =>
      app.http.request("/api/rate", {
        method: "POST",
        body,
        headers: { "content-type": "application/json", ...headers },
      });
    expect(await (await rate(JSON.stringify({ rating: "up" }))).json()).toEqual({ ok: true });
    expect((await rate(JSON.stringify({ rating: "great" }))).status).toBe(400);
    expect((await rate(JSON.stringify({ rating: "up" }), {})).status).toBe(401);

    // The page's language button sets the answers' language.
    const setLang = (body: string, headers: Record<string, string> = { cookie }) =>
      app.http.request("/api/lang", {
        method: "POST",
        body,
        headers: { "content-type": "application/json", ...headers },
      });
    expect(await (await setLang(JSON.stringify({ lang: "en" }))).json()).toEqual({ ok: true });
    expect((await setLang(JSON.stringify({ lang: "fr" }))).status).toBe(400);
    expect((await setLang(JSON.stringify({ lang: "en" }), {})).status).toBe(401);

    // A new bot check keeps the session id the cookie already has, so the bot still remembers this visitor.
    const again = await app.http.request("/api/session", {
      method: "POST",
      body: "{}",
      headers: { "content-type": "application/json", cookie },
    });
    const setCookie = again.headers.get("set-cookie") ?? "";
    expect(setCookie.split(";")[0]?.split(".")[0]).toBe(cookie.split(".")[0]);
    expect(setCookie).toContain(`Max-Age=${30 * 24 * 3600}`);
  });

  it("asks for the admin password, then shows the dashboard", async () => {
    const closed = await app.http.request("/admin");
    expect(closed.status).toBe(401);
    expect(closed.headers.get("www-authenticate")).toContain("Basic");
    const pass = Buffer.from("admin:test-admin-token-0123456789").toString("base64");
    const open = await app.http.request("/admin", { headers: { authorization: `Basic ${pass}` } });
    expect(open.status).toBe(200);
    expect(await open.text()).toContain("With a memory card");
  });

  it("lets the page itself use the microphone, for voice messages", async () => {
    const res = await app.http.request("/");
    expect(res.headers.get("permissions-policy")).toContain("microphone=(self)");
    expect(res.headers.get("permissions-policy")).toContain("camera=()");
  });

  it("says files aren't read on the web when document reading is off", async () => {
    const config = (await (await app.http.request("/api/config")).json()) as {
      file_max_bytes: number;
      voice_max_seconds: number;
    };
    expect(config.file_max_bytes).toBe(0);
    expect(config.voice_max_seconds).toBe(0);
  });

  it("refuses requests from another website", async () => {
    const res = await app.http.request("/api/session", {
      method: "POST",
      body: "{}",
      headers: { "content-type": "application/json", origin: "https://evil.example", host: "localhost" },
    });
    expect(res.status).toBe(403);
  });
});
