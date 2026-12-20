/**
 * The visa-check API (verification/visa/build-plan.md). Registered after the employer-check API on the same
 * app, so the same keys, per-key limits and headers apply (src/checks/api/company-api.ts, the /api/v1/* middleware).
 *
 *   GET  /api/v1/visa/countries   the 15 destinations: what can be checked (automatic, guided, fallback), the
 *                                 fields an automatic check needs, and each official check with its steps
 *   GET  /api/v1/visa/sources     every visa source: switched on or not, terms reviewed, paused or not
 *   POST /api/v1/visa/verify      {country, fields?, lang?} → verdict, the official checks and a message.
 *                                 A guided country answers "needs_your_step" with an `evidence.token`.
 *   POST /api/v1/visa/screenshot  the person's screenshot of the official result (multipart "file", or JSON
 *                                 base64) with `evidenceToken` or `country` → what was read and the checks.
 *
 * Privacy: the fields go only to the official site; the screenshot only to the AI provider. Neither is stored
 * or logged: the log line has the caller, the country and the verdict.
 */
import type { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { describeError, logger } from "../../ops/logger.ts";
import { READABLE_TYPES, readableType } from "../documents/reader.ts";
import { findVisaCountry } from "../visa/catalog.ts";
import type { VisaCatalogEntry } from "../visa/catalog-types.ts";
import { UnknownVisaCountryError, visaLookup, visaMode } from "../visa/lookup.ts";
import {
  assessVisaScreenshot,
  issueVisaToken,
  readVisaToken,
  type VisaExpected,
  type VisaReader,
} from "../visa/screenshot.ts";
import type { VisaService } from "../visa/service.ts";
import { problem } from "./company-api.ts";

export interface VisaApiOptions {
  service: VisaService;
  catalog: readonly VisaCatalogEntry[];
  /** Screenshot reading; without it /visa/screenshot answers 503 and no evidence tokens are issued. */
  reader?: VisaReader;
  maxBytes: number;
  /** Signs evidence tokens (visaEvidenceSecret). */
  evidenceSecret: string;
  now?: () => number;
}

const BODY_MAX = 4096;

const VerifyBody = z.object({
  country: z.string().min(1).max(60),
  fields: z.record(z.string().max(40), z.string().max(100)).optional(),
  lang: z.enum(["en", "bn"]).optional(),
  /** For guided countries: the last 4 characters of the visa or application number, to match the screenshot. */
  last4: z
    .string()
    .regex(/^[0-9A-Za-z]{4}$/)
    .optional(),
});

const ScreenshotJson = z.object({
  file: z.string().min(1),
  mediaType: z.string().min(1).max(60),
  country: z.string().max(60).optional(),
  caption: z.string().max(500).optional(),
  lang: z.enum(["en", "bn"]).optional(),
  evidenceToken: z.string().max(2000).optional(),
});

export function registerVisaApi(app: Hono, opts: VisaApiOptions): void {
  const clock = opts.now ?? Date.now;
  const { service, catalog } = opts;
  const evidenceFor = (expected: VisaExpected) =>
    opts.reader
      ? {
          evidence: {
            ...issueVisaToken(opts.evidenceSecret, expected, clock()),
            next: "Have the person check the official page, then POST their screenshot to /api/v1/visa/screenshot with this evidenceToken.",
          },
        }
      : {};

  app.get("/api/v1/visa/countries", (c) =>
    c.json({
      version: 1,
      countries: catalog.map((e) => ({
        id: e.id,
        name: e.name,
        guide: e.guide,
        mode: visaMode(e, service),
        sources: service.sourcesFor(e.id).map((s) => s.manifest.id),
        fields: service.fieldsFor(e.id).map((f) => ({ id: f.id, label: f.label, where: f.where })),
        official: e.checks,
        fallback: e.fallback,
        warnings: e.warnings,
        automation: e.automation,
        checkedOn: e.checkedOn,
      })),
    }),
  );

  app.get("/api/v1/visa/sources", (c) =>
    c.json({
      version: 1,
      sources: service.allSources().map((s) => {
        const m = s.manifest;
        return {
          id: m.id,
          version: m.version,
          country: m.country,
          document: m.document,
          name: m.name,
          publicUrl: m.publicUrl,
          fields: m.fields.map((f) => ({ id: f.id, label: f.label })),
          coverage: m.coverage,
          terms: m.terms,
          inUse: service.sourcesFor(m.country).includes(s),
          paused: service.isPaused(m.id),
        };
      }),
    }),
  );

  app.post(
    "/api/v1/visa/verify",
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
      if (!findVisaCountry(body.country, catalog))
        return problem(
          c,
          404,
          "Unknown country",
          "See GET /api/v1/visa/countries for the countries covered.",
        );
      try {
        const res = await visaLookup(
          service,
          catalog,
          { country: body.country, ...(body.fields ? { fields: body.fields } : {}) },
          body.lang ?? "en",
        );
        logger.info(
          { api: "visa", key: c.get("apiKeyName" as never), country: res.country.id, verdict: res.verdict },
          "Visa check via API",
        );
        const evidence =
          res.verdict === "needs_your_step"
            ? evidenceFor({
                country: res.country.id,
                ...(body.last4 ? { last4: body.last4.toUpperCase() } : {}),
              })
            : {};
        return c.json({ requestId: c.res.headers.get("X-Request-Id"), ...res, ...evidence });
      } catch (err) {
        if (err instanceof UnknownVisaCountryError) return problem(c, 404, "Unknown country");
        logger.error({ err: describeError(err) }, "Visa check API failed");
        return problem(c, 500, "The check failed", "Try again later.");
      }
    },
  );

  const bodyMax = Math.ceil(opts.maxBytes * 1.4) + 64 * 1024;
  app.post(
    "/api/v1/visa/screenshot",
    bodyLimit({ maxSize: bodyMax, onError: (c) => problem(c, 413, "File too large") }),
    async (c) => {
      const reader = opts.reader;
      if (!reader) return problem(c, 503, "Screenshot reading is off", "The AI service isn't connected.");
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
          const parsed = ScreenshotJson.safeParse(await c.req.json());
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
      if (data.byteLength > opts.maxBytes) return problem(c, 413, "File too large");
      const lang = fields.lang === "bn" ? "bn" : "en";

      let expected: VisaExpected | undefined;
      if (fields.evidenceToken) {
        const check = readVisaToken(opts.evidenceSecret, fields.evidenceToken, clock());
        if (!check.ok)
          return check.reason === "expired"
            ? problem(c, 410, "Evidence token expired", "Start again with /api/v1/visa/verify.")
            : problem(c, 400, "Invalid evidence token");
        expected = check.expected;
      }
      const entry = expected
        ? catalog.find((e) => e.id === expected.country)
        : fields.country
          ? findVisaCountry(fields.country, catalog)
          : undefined;
      if (!entry)
        return problem(
          c,
          expected || fields.country ? 404 : 400,
          "Which country?",
          "Send evidenceToken, or country (see GET /api/v1/visa/countries).",
        );
      try {
        const caption = fields.caption?.trim().slice(0, 500);
        const { reading } = await reader.read({ data, mediaType: readable, ...(caption ? { caption } : {}) });
        const assessment = assessVisaScreenshot(reading, {
          entry,
          ...(expected ? { expected } : {}),
          lang,
          now: () => new Date(clock()),
        });
        logger.info(
          {
            api: "visa-screenshot",
            key: c.get("apiKeyName" as never),
            country: entry.id,
            verdict: assessment.verdict,
          },
          "Visa screenshot via API",
        );
        // The reading without the last 4 characters of the number: the caller gave them, or doesn't need them.
        const { numberLast4: _drop, ...reading4 } = reading;
        return c.json({ requestId: c.res.headers.get("X-Request-Id"), reading: reading4, ...assessment });
      } catch (err) {
        logger.error({ err: describeError(err) }, "Visa screenshot API failed");
        return problem(c, 500, "The check failed", "Try again later.");
      }
    },
  );
}
