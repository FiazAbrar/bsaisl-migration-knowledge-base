/**
 * The employer-check API (company-verification/automation-research.md; plan in the repo memory):
 *
 *   POST /api/v1/verify      {country, number?, name?, nameLocal?, lang?} → verdict, sources, official links
 *   GET  /api/v1/countries   every destination and what can be checked there (automatic, guided, fallback)
 *   GET  /api/v1/sources     every register: switched on or not, terms reviewed, paused or not
 *   GET  /api/v1/openapi.json
 *
 * Callers need a key (`Authorization: Bearer <key>`). Keys are set on the host as VERIFY_API_KEYS, stored
 * only as SHA-256 hashes ("name:hash,..."). Each key has its own per-minute and per-day limit, so one caller
 * can't use up the registers' shared limits. Errors are RFC 9457 problem details. Only company names and
 * numbers are sent to registers; nothing about the person, and nothing is logged with the caller's input
 * beyond the country and the verdict.
 */
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import type { Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { logger } from "../ops/logger.ts";
import type { CountryCatalogEntry } from "../verify/catalog-types.ts";
import { effectiveMode, findCountry, lookup, UnknownCountryError } from "../verify/lookup.ts";
import type { VerifyService } from "../verify/service.ts";

export interface ApiKey {
  name: string;
  /** SHA-256 of the key, hex. */
  hash: string;
}

export interface VerifyApiOptions {
  verifier: VerifyService;
  catalog: readonly CountryCatalogEntry[];
  keys: readonly ApiKey[];
  perMinute: number;
  perDay: number;
  now?: () => number;
}

const BODY_MAX = 4096;

const VerifyBody = z
  .object({
    country: z.string().min(1).max(60),
    number: z.string().max(40).optional(),
    name: z.string().max(200).optional(),
    nameLocal: z.string().max(200).optional(),
    lang: z.enum(["en", "bn"]).optional(),
  })
  .refine((b) => Boolean(b.number?.trim() || b.name?.trim() || b.nameLocal?.trim()), {
    message: "Give a number, a name or both",
  });

/** "name:hash,name2:hash2" → keys. A malformed entry is skipped (and logged), never trusted. */
export function parseApiKeys(raw: string | undefined): ApiKey[] {
  const seen = new Set<string>();
  return (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      const [name, hash] = entry.split(":");
      if (!name || !hash || !/^[0-9a-f]{64}$/i.test(hash)) {
        logger.warn("VERIFY_API_KEYS has an entry that isn't name:sha256hex; it is ignored");
        return [];
      }
      // Each caller has its own name: its quota and its log lines must not mix with another's.
      if (seen.has(name)) {
        logger.warn({ name }, "VERIFY_API_KEYS names a caller twice; the second key is ignored");
        return [];
      }
      seen.add(name);
      return [{ name, hash: hash.toLowerCase() }];
    });
}

export function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function keyFor(presented: string, keys: readonly ApiKey[]): ApiKey | undefined {
  const h = Buffer.from(hashKey(presented), "hex");
  return keys.find((k) => {
    const stored = Buffer.from(k.hash, "hex");
    return stored.length === h.length && timingSafeEqual(stored, h);
  });
}

/** Per-key counters for the current minute and day (in memory; they restart with the server). */
class Quota {
  private readonly used = new Map<
    string,
    { minute: number; minuteCount: number; day: number; dayCount: number }
  >();
  private readonly perMinute: number;
  private readonly perDay: number;
  private readonly now: () => number;
  constructor(perMinute: number, perDay: number, now: () => number) {
    this.perMinute = perMinute;
    this.perDay = perDay;
    this.now = now;
  }

  take(key: string): { ok: true } | { ok: false; retryAfter: number } {
    const t = this.now();
    const minute = Math.floor(t / 60_000);
    const day = Math.floor(t / 86_400_000);
    const u = this.used.get(key) ?? { minute, minuteCount: 0, day, dayCount: 0 };
    if (u.minute !== minute) Object.assign(u, { minute, minuteCount: 0 });
    if (u.day !== day) Object.assign(u, { day, dayCount: 0 });
    if (u.dayCount >= this.perDay)
      return { ok: false, retryAfter: Math.ceil(((day + 1) * 86_400_000 - t) / 1000) };
    if (u.minuteCount >= this.perMinute)
      return { ok: false, retryAfter: Math.ceil(((minute + 1) * 60_000 - t) / 1000) };
    u.minuteCount++;
    u.dayCount++;
    this.used.set(key, u);
    return { ok: true };
  }
}

function problem(c: Context, status: 400 | 401 | 404 | 413 | 429 | 500, title: string, detail?: string) {
  c.header("Content-Type", "application/problem+json");
  return c.body(
    JSON.stringify({
      type: "about:blank",
      title,
      status,
      ...(detail ? { detail } : {}),
      instance: c.req.path,
    }),
    status,
  );
}

export function registerVerifyApi(app: Hono, opts: VerifyApiOptions): void {
  const quota = new Quota(opts.perMinute, opts.perDay, opts.now ?? Date.now);

  // Say the encoding: without it some clients (Windows PowerShell 5.1) read the Bangla as Latin-1.
  app.use("/api/v1/*", async (c, next) => {
    await next();
    const type = c.res.headers.get("Content-Type");
    if (type && /json/i.test(type) && !/charset=/i.test(type))
      c.res.headers.set("Content-Type", `${type}; charset=utf-8`);
  });

  app.use("/api/v1/*", async (c, next) => {
    const given = c.req.header("x-request-id");
    const requestId = given && /^[A-Za-z0-9._-]{1,64}$/.test(given) ? given : randomUUID();
    c.header("X-Request-Id", requestId);
    c.header("Cache-Control", "no-store");
    if (c.req.path === "/api/v1/openapi.json") return next();
    const auth = c.req.header("authorization") ?? "";
    const presented = /^Bearer\s+(\S+)$/i.exec(auth)?.[1] ?? c.req.header("x-api-key");
    const key = presented ? keyFor(presented, opts.keys) : undefined;
    if (!key) return problem(c, 401, "Missing or unknown API key", "Send Authorization: Bearer <key>.");
    const q = quota.take(key.name);
    if (!q.ok) {
      c.header("Retry-After", String(q.retryAfter));
      return problem(c, 429, "Too many requests for this key");
    }
    c.set("apiKeyName" as never, key.name as never);
    return next();
  });

  app.get("/api/v1/countries", (c) =>
    c.json({
      version: 1,
      countries: opts.catalog.map((e) => {
        const sources = opts.verifier.sourcesFor(e.id).map((s) => s.manifest.id);
        return {
          id: e.id,
          name: e.name,
          ...(e.guide ? { guide: e.guide } : {}),
          mode: effectiveMode(e, opts.verifier),
          sources,
          official: e.official ?? [],
          checkedOn: e.checkedOn,
        };
      }),
    }),
  );

  app.get("/api/v1/sources", (c) =>
    c.json({
      version: 1,
      sources: opts.verifier.allSources().map((s) => {
        const m = s.manifest;
        const inUse = opts.verifier.sourcesFor(m.country).includes(s);
        return {
          id: m.id,
          version: m.version,
          country: m.country,
          kind: m.kind,
          name: m.name,
          publicUrl: m.publicUrl,
          searchBy: m.searchBy,
          numberFormats: m.numberFormats.map((f) => f.label),
          coverage: m.coverage,
          terms: m.terms,
          inUse,
          paused: opts.verifier.isPaused(m.id),
        };
      }),
    }),
  );

  app.post(
    "/api/v1/verify",
    bodyLimit({ maxSize: BODY_MAX, onError: (c) => problem(c, 413, "Body too large") }),
    async (c) => {
      let raw: unknown;
      try {
        raw = await c.req.json();
      } catch {
        return problem(c, 400, "Body must be JSON");
      }
      const parsed = VerifyBody.safeParse(raw);
      if (!parsed.success)
        return problem(c, 400, "Invalid request", parsed.error.issues.map((i) => i.message).join("; "));
      const body = parsed.data;
      if (!findCountry(body.country, opts.catalog))
        return problem(c, 404, "Unknown country", "See GET /api/v1/countries for the countries covered.");
      try {
        const res = await lookup(
          opts.verifier,
          opts.catalog,
          {
            country: body.country,
            ...(body.number?.trim() ? { number: body.number.trim() } : {}),
            ...(body.name?.trim() ? { name: body.name.trim() } : {}),
            ...(body.nameLocal?.trim() ? { nameLocal: body.nameLocal.trim() } : {}),
          },
          body.lang ?? "en",
        );
        logger.info(
          { api: "verify", key: c.get("apiKeyName" as never), country: res.country.id, verdict: res.verdict },
          "Employer check via API",
        );
        return c.json({ requestId: c.res.headers.get("X-Request-Id"), ...res });
      } catch (err) {
        if (err instanceof UnknownCountryError) return problem(c, 404, "Unknown country");
        logger.error({ err: (err as Error).message }, "Employer check API failed");
        return problem(c, 500, "The check failed", "Try again later.");
      }
    },
  );

  app.get("/api/v1/openapi.json", (c) => c.json(OPENAPI));
}

const OPENAPI = {
  openapi: "3.1.0",
  info: {
    title: "Migration Navigator employer check",
    version: "1.0.0",
    description:
      "Checks whether an employer abroad is in that country's official company register. Never proves a job offer is real.",
  },
  components: {
    securitySchemes: {
      bearer: { type: "http", scheme: "bearer" },
      apiKey: { type: "apiKey", in: "header", name: "X-API-Key" },
    },
  },
  security: [{ bearer: [] }, { apiKey: [] }],
  paths: {
    "/api/v1/verify": {
      post: {
        summary: "Check an employer",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["country"],
                properties: {
                  country: { type: "string", description: "Country id (sg), name or alias" },
                  number: { type: "string", description: "Registration number, if known (preferred)" },
                  name: { type: "string", description: "Company name in Latin letters" },
                  nameLocal: { type: "string", description: "Company name in the country's own script" },
                  lang: { type: "string", enum: ["en", "bn"], default: "en" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description:
              "verdict: found_active | red_flag | cannot_confirm | cannot_check | needs_your_step; reason; country.mode: automatic | guided | fallback | coming_soon | not_researched; every source searched (result.sources), official pages, other advice (fallback) and a ready-made message",
          },
          "400": { description: "Invalid request (problem+json)" },
          "401": { description: "Missing or unknown API key" },
          "404": { description: "Unknown country" },
          "429": { description: "Too many requests for this key (Retry-After)" },
        },
      },
    },
    "/api/v1/countries": { get: { summary: "Countries and what can be checked there" } },
    "/api/v1/sources": { get: { summary: "Registers, their terms and whether they are in use" } },
  },
} as const;
