/**
 * Builds the whole bot from its settings: database, guides, conversation, channels and HTTP server.
 * src/main.ts runs it; tests build it with their own settings.
 */
import type { Hono } from "hono";
import { type AnswererSetup, createAnswerer, openRouterModel } from "./ai/factory.ts";
import { type Bot, createBot } from "./channels/bot.ts";
import { channelOf, MessageHandler, toIncoming } from "./channels/handler.ts";
import { registerTelegramWebhook } from "./channels/telegram-setup.ts";
import { CheckFlow } from "./checks/chat/company-flow.ts";
import { VisaFlow } from "./checks/chat/visa-flow.ts";
import { CATALOG } from "./checks/company/catalog.ts";
import { createVerifier, refreshBulk, USER_AGENT } from "./checks/company/index.ts";
import { DocFlow } from "./checks/documents/flow.ts";
import { AiDocReader } from "./checks/documents/reader.ts";
import { createVisaChecker, VISA_CATALOG } from "./checks/visa/index.ts";
import { AiVisaReader } from "./checks/visa/screenshot.ts";
import type { Config } from "./config.ts";
import type { Answerer } from "./conversation/answerer.ts";
import { RatingSampler } from "./conversation/buttons.ts";
import { Conversation } from "./conversation/pipeline.ts";
import { type Database, openDatabase } from "./db/client.ts";
import { DbKbBaselineStore } from "./db/kb-state.ts";
import { PgRegisterStore } from "./db/register-store.ts";
import { Guard } from "./guard/guard.ts";
import { KbService } from "./kb/service.ts";
import { Inbox } from "./memory/inbox.ts";
import { MemoryStore } from "./memory/store.ts";
import { describeError, logger } from "./ops/logger.ts";
import { alert, captureError } from "./ops/sentry.ts";
import { createServer, WebIpRegistry } from "./server.ts";
import { VoiceFlow } from "./voice/flow.ts";
import { AiTranscriber } from "./voice/transcriber.ts";
import { sessionId } from "./web/security.ts";

export interface App {
  http: Hono;
  bot: Bot;
  kb: KbService;
  database: Database;
  /** Answer messages a crash left unanswered (run once, after start-up). */
  replayLeftovers(): Promise<number>;
  /** Apply the retention rules now (also runs daily). */
  purge(): Promise<void>;
  /** Stop timers, wait for answers in progress, close the database. */
  shutdown(): Promise<void>;
}

export interface BuildOptions {
  config: Config;
  /** Tests: an in-memory database. */
  memoryDatabase?: boolean;
  /** Tests: skip registering the Telegram webhook. */
  skipTelegramSetup?: boolean;
  fetchFn?: typeof fetch;
  /** Tests: answers in place of the AI, so no key is needed. */
  answerer?: Answerer;
}

export async function buildApp({
  config,
  memoryDatabase,
  skipTelegramSetup,
  fetchFn,
  answerer: standIn,
}: BuildOptions): Promise<App> {
  const startedAt = new Date();
  const database = await openDatabase({
    url: config.databaseUrl,
    dataDir: config.dataDir,
    memory: memoryDatabase ?? false,
  });
  if (database.kind === "pglite" && config.env === "production") {
    logger.warn(
      "No DATABASE_URL: memory and limits are kept in data/pglite and are lost if the server's disk is wiped",
    );
  }

  const kb = new KbService({
    ...config.kb,
    store: new DbKbBaselineStore(database.db),
    onAlert: (message) => alert(message, { area: "guides" }),
  });
  await kb.start();

  const tasks = new Set<Promise<unknown>>();
  const waitUntil = (task: Promise<unknown>) => {
    const tracked = task.catch((err) => logger.error({ err: describeError(err) }, "Background task failed"));
    tasks.add(tracked);
    void tracked.finally(() => tasks.delete(tracked));
  };

  const store = new MemoryStore(database.db);
  const guard = new Guard(database.db);
  const inbox = new Inbox(database.db);
  const { answerer, afterAnswer }: AnswererSetup = standIn
    ? { answerer: standIn }
    : createAnswerer(config, { store, guard });
  // Reads photos, screenshots and PDFs (chat and API).
  const docReader =
    config.docs.enabled && config.ai.apiKey && config.docs.model
      ? new AiDocReader({
          model: openRouterModel(config.ai.apiKey, config.docs.model),
          timeoutMs: Math.max(config.ai.timeoutMs, 60_000),
        })
      : undefined;
  // One checker for the chat's "check company" flow (with its screenshot step) and the API, so they share limits.
  // Registers published only as one big file (Serbia, Mongolia) are kept in the database and searched there.
  const registers = new PgRegisterStore(database.db);
  const verifier =
    config.employerCheck.enabled || config.verifyApi.keys || docReader
      ? createVerifier({ store: registers, warn: (details, message) => logger.warn(details, message) })
      : undefined;
  const docFlow =
    docReader && verifier
      ? new DocFlow({ reader: docReader, verifier, catalog: CATALOG, guard, maxBytes: config.docs.maxBytes })
      : undefined;
  const checkFlow =
    config.employerCheck.enabled && verifier
      ? new CheckFlow({ verifier, store, guard, catalog: CATALOG, readsScreenshots: Boolean(docReader) })
      : undefined;
  // The visa check (chat and API), with its own screenshot reader on the same vision model.
  const visaChecker = config.visaCheck.enabled
    ? createVisaChecker({ warn: (details, message) => logger.warn(details, message) })
    : undefined;
  const visaReader =
    visaChecker && config.docs.enabled && config.ai.apiKey && config.docs.model
      ? new AiVisaReader({
          model: openRouterModel(config.ai.apiKey, config.docs.model),
          timeoutMs: Math.max(config.ai.timeoutMs, 60_000),
        })
      : undefined;
  const visaFlow = visaChecker
    ? new VisaFlow({
        service: visaChecker,
        catalog: VISA_CATALOG,
        store,
        guard,
        maxBytes: config.docs.maxBytes,
        ...(visaReader ? { reader: visaReader } : {}),
      })
    : undefined;
  // Voice notes, transcribed by an audio model and then answered as if typed.
  const voiceFlow =
    config.voice.enabled && config.ai.apiKey
      ? new VoiceFlow({
          transcriber: new AiTranscriber({
            model: openRouterModel(config.ai.apiKey, config.voice.model),
            timeoutMs: Math.max(config.ai.timeoutMs, 60_000),
          }),
          guard,
          maxBytes: config.voice.maxBytes,
          maxSeconds: config.voice.maxSeconds,
        })
      : undefined;
  const conversation = new Conversation({
    kb: () => kb.current,
    store,
    guard,
    answerer,
    contextTokenBudget: config.ai.contextTokenBudget,
    ...(config.publicDomain ? { privacyLink: `https://${config.publicDomain}/privacy` } : {}),
    defer: waitUntil,
    ...(afterAnswer ? { afterAnswer } : {}),
    ...(checkFlow ? { checkFlow } : {}),
    // A photo or PDF sent in the chat goes to the answering model with the message (same switch and size limit).
    ...(docReader ? { files: { maxBytes: config.docs.maxBytes } } : {}),
    ...(docFlow ? { docFlow } : {}),
    ...(visaFlow ? { visaFlow } : {}),
    ...(voiceFlow ? { voiceFlow } : {}),
    ratingSampler: new RatingSampler(config.feedback.every),
  });
  const webIps = new WebIpRegistry();
  const handler = new MessageHandler({
    conversation,
    inbox,
    userHashSecret: config.userHashSecret,
    ipKeyFor: (threadId) => webIps.forThread(threadId),
    rate: (key, turnId, rating) => store.rate(key, turnId, rating),
    onError: (err, channel) => captureError(err, { channel }),
  });
  const bot = createBot({
    config,
    handler,
    pool: database.pool,
    webUser: (request) => {
      const cookie = request.headers.get("cookie") ?? "";
      const value = /(?:^|;\s*)nav_sid=([^;]+)/.exec(cookie)?.[1];
      return sessionId(config.webSessionSecret, value ? decodeURIComponent(value) : undefined);
    },
  });
  await bot.initialize();

  const http = createServer(
    {
      config,
      bot,
      kb,
      guard,
      store,
      database: database.kind,
      db: database.db,
      waitUntil,
      ...(fetchFn ? { fetchFn } : {}),
      ...(verifier ? { verifier } : {}),
      ...(docReader ? { docReader } : {}),
      ...(voiceFlow ? { voice: true } : {}),
      ...(visaChecker ? { visaChecker } : {}),
      ...(visaReader ? { visaReader } : {}),
    },
    webIps,
  );

  if (config.telegram && config.publicDomain && !skipTelegramSetup) {
    waitUntil(
      registerTelegramWebhook(
        config.telegram.botToken,
        config.telegram.secretToken,
        config.publicDomain,
        fetchFn,
      ),
    );
  }

  const purge = async () => {
    const removed = await store.purge();
    if (removed.turns || removed.users) logger.info(removed, "Retention: old messages and people deleted");
  };
  const purgeTimer = setInterval(() => void purge().catch((e) => captureError(e)), 24 * 3600 * 1000);
  purgeTimer.unref();

  // Load downloaded registers that are missing or old: a few minutes after start-up (not to slow it), then
  // daily. Each source decides how old is too old (Serbia monthly, Mongolia every two weeks).
  const refreshRegisters = () =>
    verifier && database.kind === "postgres"
      ? waitUntil(
          refreshBulk({
            sources: verifier.allSources(),
            store: registers,
            userAgent: USER_AGENT,
            log: (details, message) => logger.info(details, message),
          }),
        )
      : undefined;
  const registerStart = setTimeout(refreshRegisters, 3 * 60_000);
  registerStart.unref();
  const registerTimer = setInterval(refreshRegisters, 24 * 3600 * 1000);
  registerTimer.unref();

  return {
    http,
    bot,
    kb,
    database,
    async replayLeftovers() {
      const leftovers = await inbox.leftovers(startedAt);
      let replayed = 0;
      for (const item of leftovers) {
        const channel = channelOf(item.threadId);
        // A web reply streams back on the request that asked; after a restart that browser is gone.
        if (!channel || channel === "web" || !kb.ready) {
          await inbox.done(item.id);
          continue;
        }
        await inbox.retrying(item.id);
        const incoming = toIncoming(channel, item.userKey, [{ text: item.text, attachments: [] }]);
        await handler.answer(bot.thread(item.threadId), incoming, item.id);
        replayed++;
      }
      if (replayed) logger.info({ replayed }, "Answered messages left unanswered by a restart");
      return replayed;
    },
    purge,
    async shutdown() {
      clearInterval(purgeTimer);
      clearTimeout(registerStart);
      clearInterval(registerTimer);
      kb.stop();
      await Promise.race([Promise.allSettled([...tasks]), new Promise((r) => setTimeout(r, 25_000))]);
      await bot.shutdown().catch(() => undefined);
      await database.close();
    },
  };
}
