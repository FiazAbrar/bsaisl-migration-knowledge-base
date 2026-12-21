/**
 * The HTTP server: one app for every channel.
 *   GET  /health          status for the host and UptimeRobot (no secrets, no budgets)
 *   GET  /webhook         Meta's verification handshake      POST /webhook   WhatsApp messages
 *   POST /telegram        Telegram updates
 *   GET  /                the web chat page                   GET  /privacy   the privacy notice
 *   GET  /api/config      what the page needs to start        POST /api/session  bot check → session cookie
 *   POST /api/chat        one web message (AI SDK stream)
 *   POST /api/lang        answers in English or Bangla, from the page's language button
 *   POST /api/rate        👍/👎 on this chat's latest answer (or the answer named by turn_id)
 *   GET  /api/history     this browser's conversation, so a reload or a new tab shows it again
 *   GET  /admin           the admin dashboard, when ADMIN_TOKEN is set (src/admin/routes.ts)
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { getConnInfo } from "@hono/node-server/conninfo";
import { serveStatic } from "@hono/node-server/serve-static";
import { type Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { getCookie, setCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { secureHeaders } from "hono/secure-headers";
import { ADMIN_TOKEN_MIN, registerAdmin } from "./admin/routes.ts";
import type { Bot } from "./channels/bot.ts";
import { TELEGRAM_PATH } from "./channels/telegram-setup.ts";
import { parseApiKeys, registerVerifyApi } from "./checks/api/company-api.ts";
import { registerCoverageApi } from "./checks/api/coverage-api.ts";
import { registerVisaApi } from "./checks/api/visa-api.ts";
import { CATALOG } from "./checks/company/catalog.ts";
import type { VerifyService } from "./checks/company/service.ts";
import { evidenceSecret } from "./checks/documents/evidence.ts";
import type { DocReader } from "./checks/documents/reader.ts";
import { VISA_CATALOG } from "./checks/visa/catalog.ts";
import { type VisaReader, visaEvidenceSecret } from "./checks/visa/screenshot.ts";
import type { VisaService } from "./checks/visa/service.ts";
import { BOT_ROOT, type Config } from "./config.ts";
import type { Db } from "./db/client.ts";
import { type Guard, MAX_CHARS } from "./guard/guard.ts";
import type { KbService } from "./kb/service.ts";
import { type MemoryStore, userKey } from "./memory/store.ts";
import { describeError, logger } from "./ops/logger.ts";
import { HISTORY_MAX_TURNS, historyView } from "./web/history.ts";
import {
  COOKIE,
  clientIp,
  ipKey,
  isTrustedPeer,
  newSessionCookie,
  SESSION_SECONDS,
  sameSite,
  sessionId,
  trustedProxies,
  verifyTurnstile,
} from "./web/security.ts";

export const WEB_DIST = path.join(BOT_ROOT, "web", "dist");
const MAX_WEB_IN_FLIGHT = 4; // web answers worked on at once, so the open page can't starve WhatsApp
const SESSION_BODY_MAX = 4096;
const CHAT_BODY_MAX = 256 * 1024;
const RATE_BODY_MAX = 256;
const WEBHOOK_BODY_MAX = 1024 * 1024;

export interface ServerDeps {
  config: Config;
  bot: Bot;
  kb: KbService;
  guard: Guard;
  store: MemoryStore;
  database: string;
  /** The database itself, for the read-only admin dashboard. */
  db?: Db;
  /** Keeps background work (answers after the webhook returned) alive; awaited on shutdown. */
  waitUntil: (task: Promise<unknown>) => void;
  fetchFn?: typeof fetch;
  /** The employer checker, when the chat check or the API is on. */
  verifier?: VerifyService;
  /** Reads photos and PDFs (POST /api/v1/document), when DOC_READING is on. */
  docReader?: DocReader;
  /** The visa checker (VISA_CHECK), and its screenshot reader when DOC_READING is on. */
  visaChecker?: VisaService;
  visaReader?: VisaReader;
  /** True when voice messages are written down (VOICE_NOTES). */
  voice?: boolean;
}

/** The hashed IP of the web request that carried each session's latest message (read by the handler). */
export class WebIpRegistry {
  private readonly bySession = new Map<string, { key: string; at: number }>();

  set(sid: string, key: string): void {
    this.bySession.set(sid, { key, at: Date.now() });
    if (this.bySession.size > 10_000) {
      const cutoff = Date.now() - 10 * 60_000;
      for (const [s, v] of this.bySession) if (v.at < cutoff) this.bySession.delete(s);
    }
  }

  /** For a web thread id ("web:{sid}:{conversation}"). */
  forThread(threadId: string): string | undefined {
    const sid = threadId.split(":")[1];
    return sid ? this.bySession.get(sid)?.key : undefined;
  }
}

const CSP = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "connect-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:", // blob: the thumbnail of a photo chosen to send
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join("; ");

export function createServer(deps: ServerDeps, webIps: WebIpRegistry): Hono {
  const { config, bot, kb, guard, store } = deps;
  const app = new Hono();
  const proxies = trustedProxies(config.trustedProxies);
  let inFlight = 0;

  const peerOf = (c: Context): string => {
    try {
      return getConnInfo(c).remote.address ?? "";
    } catch {
      return "";
    }
  };
  const ipOf = (c: Context) =>
    clientIp(
      peerOf(c),
      config.proxyIpHeader ? c.req.header(config.proxyIpHeader) : undefined,
      config.proxyIpHeader,
      proxies,
    );
  // Behind a proxy the browser's https shows only in X-Forwarded-Proto, believed from a trusted proxy.
  const isHttps = (c: Context) =>
    new URL(c.req.url).protocol === "https:" ||
    (isTrustedPeer(proxies, peerOf(c)) &&
      c.req.header("x-forwarded-proto")?.split(",")[0]?.trim() === "https");
  const sessionOf = (c: Context) => sessionId(config.webSessionSecret, getCookie(c, COOKIE));

  app.use(
    "*",
    secureHeaders({
      contentSecurityPolicy: undefined,
      xFrameOptions: "DENY",
      referrerPolicy: "no-referrer",
      strictTransportSecurity: false,
      // The web chat records voice messages (🎤), so this site may use the microphone; nothing else may.
      permissionsPolicy: { camera: [], microphone: ["self"], geolocation: [] },
    }),
  );
  app.use("*", async (c, next) => {
    await next();
    if (isHttps(c)) c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    if (c.req.path.startsWith("/api/")) c.header("Cache-Control", "no-store");
    if (c.res.headers.get("content-type")?.startsWith("text/html")) c.header("Content-Security-Policy", CSP);
  });
  app.onError((err, c) => {
    // A refusal meant for the client (the admin page's password prompt): its own status and headers.
    if (err instanceof HTTPException) return err.getResponse();
    logger.error({ err: describeError(err), path: c.req.path }, "Request failed");
    return c.json({ error: "server" }, 500);
  });

  // ---------- admin dashboard (only with ADMIN_TOKEN set) ----------
  const adminToken = config.adminToken;
  if (adminToken && deps.db) {
    if (adminToken.length >= ADMIN_TOKEN_MIN)
      registerAdmin(app, {
        db: deps.db,
        token: adminToken,
        database: config.databaseUrl?.includes(".neon.tech") ? "Neon (Postgres)" : deps.database,
      });
    else logger.warn(`ADMIN_TOKEN is shorter than ${ADMIN_TOKEN_MIN} characters: the admin dashboard is off`);
  }

  // ---------- employer-check API (only with keys set) ----------
  const apiKeys = parseApiKeys(config.verifyApi.keys);
  if (deps.verifier && apiKeys.length > 0) {
    registerVerifyApi(app, {
      verifier: deps.verifier,
      catalog: CATALOG,
      keys: apiKeys,
      perMinute: config.verifyApi.perMinute,
      perDay: config.verifyApi.perDay,
      ...(deps.docReader ? { docs: { reader: deps.docReader, maxBytes: config.docs.maxBytes } } : {}),
      evidenceSecret: evidenceSecret(config.userHashSecret),
    });
    // After the employer-check API, so its key check and limits cover these routes too.
    if (deps.visaChecker)
      registerVisaApi(app, {
        service: deps.visaChecker,
        catalog: VISA_CATALOG,
        maxBytes: config.docs.maxBytes,
        evidenceSecret: visaEvidenceSecret(config.userHashSecret),
        ...(deps.visaReader ? { reader: deps.visaReader } : {}),
      });
    registerCoverageApi(app, {
      verifier: deps.verifier,
      ...(deps.visaChecker ? { visa: deps.visaChecker } : {}),
    });
  }

  // ---------- health ----------
  app.get("/health", (c) => {
    const body = {
      status: kb.ready ? "ok" : "starting",
      database: deps.database,
      channels: {
        whatsapp: Boolean(config.whatsapp),
        telegram: Boolean(config.telegram),
        web: config.web.enabled,
      },
      kb_sync: {
        last_sync: kb.status.lastSync ?? null,
        commit: kb.status.commit ?? null,
        error: kb.status.error ?? null,
        index_refused: kb.status.indexRefused ?? null,
      },
      ...(kb.ready
        ? (() => {
            const info = kb.current.info();
            return {
              kb_built_at: info.builtAt,
              kb_guides: info.guides,
              kb_sections: info.sections,
              kb_commit: info.commit?.slice(0, 7) ?? "local",
              kb_warnings: info.warnings,
            };
          })()
        : {}),
    };
    return c.json(body, kb.ready ? 200 : 500);
  });

  // ---------- WhatsApp ----------
  if (config.whatsapp) {
    const whatsapp = bot.webhooks.whatsapp;
    if (!whatsapp) throw new Error("WhatsApp adapter missing");
    app.get("/webhook", (c) => whatsapp(c.req.raw));
    app.post("/webhook", bodyLimit({ maxSize: WEBHOOK_BODY_MAX }), (c) =>
      whatsapp(c.req.raw, { waitUntil: deps.waitUntil }),
    );
  }

  // ---------- Telegram ----------
  if (config.telegram) {
    const telegram = bot.webhooks.telegram;
    if (!telegram) throw new Error("Telegram adapter missing");
    app.post(TELEGRAM_PATH, bodyLimit({ maxSize: WEBHOOK_BODY_MAX }), (c) =>
      telegram(c.req.raw, { waitUntil: deps.waitUntil }),
    );
  }

  // ---------- web chat ----------
  if (config.web.enabled) {
    const web = bot.webhooks.web;
    if (!web) throw new Error("Web adapter missing");
    const voiceOn = Boolean(deps.voice);
    // The largest photo, PDF or recording a web message may carry.
    const fileMax = Math.max(deps.docReader ? config.docs.maxBytes : 0, voiceOn ? config.voice.maxBytes : 0);
    const forbidden = (c: Context) =>
      !sameSite(
        c.req.header("sec-fetch-site"),
        c.req.header("origin"),
        c.req.header("host"),
        config.publicDomain,
      );

    app.get("/api/config", (c) => {
      const k = kb.ready ? kb.current : undefined;
      return c.json({
        turnstile_site_key: config.web.turnstileSecretKey ? (config.web.turnstileSiteKey ?? null) : null,
        max_chars: MAX_CHARS,
        countries: k ? k.countryButtons() : [],
        guides_updated: k?.meta.guidesUpdated ?? null,
        // The largest photo or PDF the chat takes (0: files aren't read here).
        file_max_bytes: deps.docReader ? config.docs.maxBytes : 0,
        // Voice messages recorded in the page, written down like WhatsApp voice notes (0: off).
        voice_max_seconds: voiceOn ? config.voice.maxSeconds : 0,
      });
    });

    // 👍/👎 under the web chat's latest answer, stored like a WhatsApp rating (docs/feedback-review.sql).
    app.post(
      "/api/rate",
      bodyLimit({ maxSize: RATE_BODY_MAX, onError: (c) => c.json({ error: "too_large" }, 413) }),
      async (c) => {
        if (forbidden(c)) return c.json({ error: "forbidden" }, 403);
        const sid = sessionOf(c);
        if (!sid) return c.json({ error: "no_session" }, 401);
        const body = (await c.req.json().catch(() => null)) as { rating?: unknown; turn_id?: unknown } | null;
        const rating = body?.rating;
        if (rating !== "up" && rating !== "down") return c.json({ error: "bad_rating" }, 400);
        const key = userKey(`web:${sid}`, config.userHashSecret);
        const decision = await guard.command("web", key);
        if (!decision.ok) return c.json({ error: "busy" }, 429);
        // A restored answer names its turn (GET /api/history); a live one rates the latest answer.
        const named = body?.turn_id;
        if (named !== undefined && !(Number.isSafeInteger(named) && (named as number) > 0))
          return c.json({ error: "bad_turn" }, 400);
        const turnId =
          typeof named === "number"
            ? named
            : (await store.recentTurns(key, 4)).filter((t) => t.role === "bot").at(-1)?.id;
        const stored = turnId ? await store.rate(key, turnId, rating) : false;
        return c.json({ ok: stored });
      },
    );

    // The conversation saved for this browser's session, shown again after a reload or in a new tab. Reads only.
    app.get("/api/history", async (c) => {
      if (forbidden(c)) return c.json({ error: "forbidden" }, 403);
      const sid = sessionOf(c);
      if (!sid) return c.json({ error: "no_session" }, 401);
      const key = userKey(`web:${sid}`, config.userHashSecret);
      // The same thread, with its cookie's clock restarted: it lasts as long as the browser keeps coming back.
      setCookie(c, COOKIE, newSessionCookie(config.webSessionSecret, undefined, sid), {
        httpOnly: true,
        secure: isHttps(c),
        sameSite: "Strict",
        path: "/",
        maxAge: SESSION_SECONDS,
      });
      return c.json(historyView(await store.history(key, HISTORY_MAX_TURNS)));
    });

    // The page's English/বাংলা button: answers follow it, as if the person had written "English" or "Bangla".
    app.post(
      "/api/lang",
      bodyLimit({ maxSize: RATE_BODY_MAX, onError: (c) => c.json({ error: "too_large" }, 413) }),
      async (c) => {
        if (forbidden(c)) return c.json({ error: "forbidden" }, 403);
        const sid = sessionOf(c);
        if (!sid) return c.json({ error: "no_session" }, 401);
        const body = (await c.req.json().catch(() => null)) as { lang?: unknown } | null;
        const lang = body?.lang;
        if (lang !== "en" && lang !== "bn") return c.json({ error: "bad_lang" }, 400);
        const key = userKey(`web:${sid}`, config.userHashSecret);
        const decision = await guard.command("web", key);
        if (!decision.ok) return c.json({ error: "busy" }, 429);
        await store.touch(key);
        // Either choice is kept: a person who picked বাংলা gets Bangla even when they then write a line in English.
        await store.setReplyLang(key, lang);
        return c.json({ ok: true });
      },
    );

    app.post(
      "/api/session",
      bodyLimit({ maxSize: SESSION_BODY_MAX, onError: (c) => c.json({ error: "too_large" }, 413) }),
      async (c) => {
        if (forbidden(c)) return c.json({ error: "forbidden" }, 403);
        const data = await c.req.json<unknown>().catch(() => undefined);
        if (!data || typeof data !== "object" || Array.isArray(data))
          return c.json({ error: "bad_request" }, 400);
        const token = (data as { turnstile_token?: unknown }).turnstile_token;
        const secret = config.web.turnstileSecretKey;
        if (secret && (typeof token !== "string" || token.length === 0 || token.length > 2048)) {
          return c.json({ error: "bot_check" }, 403);
        }
        const ip = ipOf(c);
        const decision = await guard.newSession(ipKey(ip, config.userHashSecret));
        if (!decision.ok)
          return c.json(
            { error: "rate_limited", scope: decision.reason, retry_after: decision.retryAfter },
            429,
          );
        if (
          secret &&
          !(await verifyTurnstile(secret, token as string, ip, config.publicDomain, deps.fetchFn))
        ) {
          return c.json({ error: "bot_check" }, 403);
        }
        setCookie(c, COOKIE, newSessionCookie(config.webSessionSecret), {
          httpOnly: true,
          secure: isHttps(c),
          sameSite: "Strict",
          path: "/",
          maxAge: SESSION_SECONDS,
        });
        return c.json({ ok: true });
      },
    );

    app.post(
      "/api/chat",
      // A photo, PDF or voice recording comes inside the message as base64 (a third larger), when read here.
      bodyLimit({
        maxSize: fileMax > 0 ? Math.ceil((fileMax * 4) / 3) + CHAT_BODY_MAX : CHAT_BODY_MAX,
        onError: (c) => c.json({ error: "too_large" }, 413),
      }),
      async (c) => {
        if (forbidden(c)) return c.json({ error: "forbidden" }, 403);
        const sid = sessionOf(c);
        if (!sid) return c.json({ error: "no_session" }, 401);
        if (inFlight >= MAX_WEB_IN_FLIGHT) return c.json({ error: "busy", retry_after: 5 }, 503);
        webIps.set(sid, ipKey(ipOf(c), config.userHashSecret));
        inFlight++;
        try {
          return await web(c.req.raw, { waitUntil: deps.waitUntil });
        } finally {
          inFlight--;
        }
      },
    );

    const root = path.relative(process.cwd(), WEB_DIST) || ".";
    if (!existsSync(WEB_DIST)) logger.warn("The web page is not built yet: run `npm run build:web`");
    app.get("/privacy", serveStatic({ root, path: "privacy.html" }));
    app.get(
      "/assets/*",
      serveStatic({
        root,
        onFound: (_p, c) => c.header("Cache-Control", "public, max-age=31536000, immutable"),
      }),
    );
    app.get("/favicon.svg", serveStatic({ root }));
    app.get("/theme.js", serveStatic({ root, onFound: (_p, c) => c.header("Cache-Control", "no-cache") }));
    app.get(
      "/",
      serveStatic({ root, path: "index.html", onFound: (_p, c) => c.header("Cache-Control", "no-cache") }),
    );
  }

  return app;
}
