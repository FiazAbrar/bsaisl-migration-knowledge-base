/**
 * The employer-check API (verification/company/automation-research.md; plan in the repo memory):
 *
 *   POST /api/v1/verify      {country, number?, name?, nameLocal?, lang?} → verdict, sources, official links
 *   POST /api/v1/document    a photo, screenshot or PDF (multipart "file", or JSON base64) → what was read,
 *                            the checks, a risk level and a ready-made message (src/checks/documents). The file is sent
 *                            to the AI provider and never stored or logged.
 *
 * Countries only a person can search (CAPTCHA, login): /verify and /document answer "needs_your_step" with
 * the official page and an `evidence.token` (signed, 24 hours). The person searches; the caller sends their
 * screenshot to /document with `evidenceToken`, and gets back whether it is the same company, on the
 * official site, and active (src/checks/documents/evidence.ts). The bot never touches those CAPTCHAs.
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
import { describeError, logger } from "../../ops/logger.ts";
import { ACCESS } from "../company/access.ts";
import type { CountryCatalogEntry } from "../company/catalog-types.ts";
import { effectiveMode, findCountry, lookup, UnknownCountryError } from "../company/lookup.ts";
import type { VerifyService } from "../company/service.ts";
import { assess } from "../documents/assess.ts";
import { type Expected, issueToken, readToken } from "../documents/evidence.ts";
import { type DocReader, type DocReading, READABLE_TYPES, readableType } from "../documents/reader.ts";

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
  /** Document reading (POST /api/v1/document); without it that route answers 503. */
  docs?: { reader: DocReader; maxBytes: number };
  /** Signs evidence tokens for person-only registers; without it no tokens are issued. */
  evidenceSecret?: string;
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

const DocumentJson = z.object({
  file: z.string().min(1).describe("The file, base64"),
  mediaType: z.string().min(1).max(60),
  country: z.string().max(60).optional(),
  caption: z.string().max(500).optional(),
  lang: z.enum(["en", "bn"]).optional(),
  evidenceToken: z.string().max(2000).optional(),
});

/** The reading as the API returns it: the model's free-text notes are left out (they may name people). */
function publicReading(r: DocReading) {
  return { ...r, signs: r.signs.map((s) => ({ code: s.code })) };
}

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

export function problem(
  c: Context,
  status: 400 | 401 | 404 | 410 | 413 | 415 | 429 | 500 | 503,
  title: string,
  detail?: string,
) {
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
  const clock = opts.now ?? Date.now;
  const secret = opts.evidenceSecret;
  /** An evidence session for a person-only register: a token for the caller to send back with the screenshot. */
  const evidenceFor = (expected: Expected) =>
    secret
      ? {
          evidence: {
            ...issueToken(secret, expected, clock()),
            next: "Have the person search the official page, then POST their screenshot to /api/v1/document with this evidenceToken.",
          },
        }
      : {};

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
          ...(ACCESS[e.id] ? { access: ACCESS[e.id] } : {}),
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
        const evidence =
          res.verdict === "needs_your_step"
            ? evidenceFor({
                country: res.country.id,
                ...(body.number?.trim() ? { number: body.number.trim().slice(0, 40) } : {}),
                ...(body.name?.trim() ? { name: body.name.trim().slice(0, 160) } : {}),
              })
            : {};
        return c.json({ requestId: c.res.headers.get("X-Request-Id"), ...res, ...evidence });
      } catch (err) {
        if (err instanceof UnknownCountryError) return problem(c, 404, "Unknown country");
        logger.error({ err: (err as Error).message }, "Employer check API failed");
        return problem(c, 500, "The check failed", "Try again later.");
      }
    },
  );

  const docs = opts.docs;
  // base64 is a third larger than the file, plus room for the other fields.
  const docBodyMax = docs ? Math.ceil(docs.maxBytes * 1.4) + 64 * 1024 : BODY_MAX;
  app.post(
    "/api/v1/document",
    bodyLimit({ maxSize: docBodyMax, onError: (c) => problem(c, 413, "File too large") }),
    async (c) => {
      if (!docs) return problem(c, 503, "Document reading is off", "The AI service isn't connected.");
      const type = c.req.header("content-type") ?? "";
      let data: Uint8Array;
      let mediaType: string;
      let fields: {
        country?: string | undefined;
        caption?: string | undefined;
        lang?: string | undefined;
        evidenceToken?: string | undefined;
      };
      try {
        if (/^multipart\/form-data/i.test(type)) {
          const form = await c.req.parseBody();
          const file = form.file;
          if (!(file instanceof File)) return problem(c, 400, 'Send the file in the form field "file"');
          data = new Uint8Array(await file.arrayBuffer());
          mediaType = file.type;
          const str = (v: unknown) => (typeof v === "string" ? v : undefined);
          fields = {
            country: str(form.country),
            caption: str(form.caption),
            lang: str(form.lang),
            evidenceToken: str(form.evidenceToken),
          };
        } else if (/json/i.test(type)) {
          const parsed = DocumentJson.safeParse(await c.req.json());
          if (!parsed.success)
            return problem(c, 400, "Invalid request", parsed.error.issues.map((i) => i.message).join("; "));
          data = new Uint8Array(Buffer.from(parsed.data.file, "base64"));
          mediaType = parsed.data.mediaType;
          fields = parsed.data;
        } else return problem(c, 415, "Send multipart/form-data or JSON");
      } catch {
        return problem(c, 400, "Could not read the request");
      }
      const readable = readableType(mediaType);
      if (!readable)
        return problem(c, 415, "Unsupported file type", `Send one of: ${READABLE_TYPES.join(", ")}.`);
      if (data.byteLength === 0) return problem(c, 400, "The file is empty");
      if (data.byteLength > docs.maxBytes) return problem(c, 413, "File too large");
      const lang = fields.lang === "bn" ? "bn" : "en";
      const caption = fields.caption?.trim().slice(0, 500);
      const country = fields.country?.trim();
      if (country && !findCountry(country, opts.catalog))
        return problem(c, 404, "Unknown country", "See GET /api/v1/countries for the countries covered.");
      let expected: Expected | undefined;
      if (fields.evidenceToken) {
        const check = secret ? readToken(secret, fields.evidenceToken, clock()) : undefined;
        if (!check?.ok) {
          return check?.ok === false && check.reason === "expired"
            ? problem(c, 410, "Evidence token expired", "Start again with /api/v1/verify.")
            : problem(c, 400, "Invalid evidence token");
        }
        expected = check.expected;
      }
      try {
        const { reading } = await docs.reader.read({
          data,
          mediaType: readable,
          ...(caption ? { caption } : {}),
        });
        const assessment = await assess(reading, {
          service: opts.verifier,
          catalog: opts.catalog,
          lang,
          ...(country ? { countryHint: country } : {}),
          ...(expected ? { expected } : {}),
        });
        logger.info(
          {
            api: "document",
            ...(expected ? { evidence: "answered", comparison: assessment.comparison } : {}),
            ...(assessment.evidence ? { evidence: "opened" } : {}),
            key: c.get("apiKeyName" as never),
            kind: assessment.kind,
            risk: assessment.risk,
            country: assessment.country?.id,
          },
          "Document check via API",
        );
        return c.json({
          requestId: c.res.headers.get("X-Request-Id"),
          reading: publicReading(reading),
          ...assessment,
          ...(assessment.evidence ? evidenceFor(assessment.evidence) : {}),
        });
      } catch (err) {
        logger.error({ err: describeError(err) }, "Document check API failed");
        return problem(c, 500, "The check failed", "Try again later.");
      }
    },
  );

  app.get("/api/v1/openapi.json", (c) => c.json(OPENAPI));
}

const OPENAPI = {
  openapi: "3.1.0",
  info: {
    title: "Probash employer check",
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
              "verdict: found_active | red_flag | cannot_confirm | cannot_check | needs_your_step; reason; country.mode: automatic | guided | fallback | coming_soon | not_researched; every source searched (result.sources), official pages, other advice (fallback) and a ready-made message. With needs_your_step: evidence {token, expiresAt} for the person's screenshot (POST /api/v1/document)",
          },
          "400": { description: "Invalid request (problem+json)" },
          "401": { description: "Missing or unknown API key" },
          "404": { description: "Unknown country" },
          "429": { description: "Too many requests for this key (Retry-After)" },
        },
      },
    },
    "/api/v1/document": {
      post: {
        summary: "Read and check a photo, screenshot or PDF",
        description:
          "A job offer, contract, visa, BMET permission letter, receipt or company-register screenshot. Returns what was read (company details only), the checks, a risk level and a ready-made message. The file is sent to the AI provider and is never stored. A first check, not proof that a document is real or fake.",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["file"],
                properties: {
                  file: { type: "string", format: "binary", description: "JPEG, PNG, WebP, GIF or PDF" },
                  country: { type: "string", description: "Country to assume if the document shows none" },
                  caption: { type: "string", description: "What the person wrote with it (context only)" },
                  lang: { type: "string", enum: ["en", "bn"], default: "en" },
                  evidenceToken: {
                    type: "string",
                    description: "From a needs_your_step answer: compares this screenshot with that company",
                  },
                },
              },
            },
            "application/json": {
              schema: {
                type: "object",
                required: ["file", "mediaType"],
                properties: {
                  file: { type: "string", contentEncoding: "base64" },
                  mediaType: { type: "string", enum: [...READABLE_TYPES] },
                  country: { type: "string" },
                  caption: { type: "string" },
                  lang: { type: "string", enum: ["en", "bn"], default: "en" },
                  evidenceToken: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description:
              "reading (kind, legible, country, websiteShown, companies, job, payments, sign codes); kind; risk: low | medium | high | unknown; checks [{id, outcome: ok | warning | red_flag | could_not_check, text}]; registry (the /verify answer, if a register was searched); evidence {token, expiresAt} when only a person can search the register; comparison (same_number | same_name | similar_name | different_name | different_number | not_comparable | nothing_shown) when an evidenceToken was sent; message",
          },
          "400": { description: "Invalid request" },
          "410": { description: "Evidence token expired" },
          "413": { description: "File too large" },
          "415": { description: "Unsupported file type" },
          "503": { description: "Document reading is off" },
        },
      },
    },
    "/api/v1/countries": { get: { summary: "Countries and what can be checked there" } },
    "/api/v1/coverage": {
      get: {
        summary:
          "What each check (company, visa) can do in every destination, or in one (?country=): automatic, guided, fallback, coming_soon or none",
      },
    },
    "/api/v1/sources": { get: { summary: "Registers, their terms and whether they are in use" } },
  },
} as const;
