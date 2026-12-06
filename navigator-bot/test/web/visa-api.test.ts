import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createVerifier } from "../../src/verify/index.ts";
import { VISA_CATALOG } from "../../src/visa/catalog.ts";
import type { VisaReader } from "../../src/visa/screenshot.ts";
import { VISA_SOURCES } from "../../src/visa/sources.ts";
import { hashKey, registerVerifyApi } from "../../src/web/verify-api.ts";
import { registerVisaApi } from "../../src/web/visa-api.ts";
import { MY_APPROVED, MY_EMPLOYER, visaService } from "../visa/helpers.ts";

const KEY = "visa-key-123";

const reader: VisaReader = {
  read: async () => ({
    reading: {
      legible: true,
      page: "visa_check_result",
      websiteShown: "ksavisa.sa",
      statusText: "Issued",
      statusMeaning: "valid",
      visaType: "Work",
      purpose: "work",
      employer: "",
      occupation: "",
      validUntil: "",
      numberLast4: "AB12",
    },
    costUsd: 0,
  }),
};

function app(opts: { reader?: boolean } = {}) {
  const a = new Hono();
  // As in src/server.ts: the employer-check API first, so its key check covers the visa routes.
  registerVerifyApi(a, {
    verifier: createVerifier({ fetchFn: async () => new Response("{}") }),
    catalog: [],
    keys: [{ name: "tester", hash: hashKey(KEY) }],
    perMinute: 30,
    perDay: 1000,
  });
  registerVisaApi(a, {
    service: visaService({ sources: VISA_SOURCES }),
    catalog: VISA_CATALOG,
    maxBytes: 1024 * 1024,
    evidenceSecret: "secret",
    ...(opts.reader === false ? {} : { reader }),
  });
  return a;
}

const auth = { Authorization: `Bearer ${KEY}` };
const post = (a: Hono, path: string, body: unknown, key = KEY) =>
  a.request(path, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("visa API", () => {
  it("needs a key", async () => {
    const res = await app().request("/api/v1/visa/countries");
    expect(res.status).toBe(401);
  });

  it("lists the 15 countries with their mode and fields", async () => {
    const res = await app().request("/api/v1/visa/countries", { headers: auth });
    const body = (await res.json()) as { countries: { id: string; mode: string; fields: unknown[] }[] };
    expect(body.countries).toHaveLength(15);
    expect(body.countries.find((c) => c.id === "my")).toMatchObject({ mode: "automatic" });
    expect(body.countries.find((c) => c.id === "my")?.fields).toHaveLength(2);
    expect(body.countries.find((c) => c.id === "mv")).toMatchObject({ mode: "automatic" });
    expect(body.countries.find((c) => c.id === "kw")).toMatchObject({ mode: "fallback" });
  });

  it("lists the sources with their terms", async () => {
    const res = await app().request("/api/v1/visa/sources", { headers: auth });
    const body = (await res.json()) as { sources: { id: string; inUse: boolean }[] };
    expect(body.sources.map((s) => [s.id, s.inUse])).toEqual([
      ["my-imms", true],
      ["mv-xpat", true],
    ]);
  });

  it("checks Malaysia automatically", async () => {
    const res = await post(app(), "/api/v1/visa/verify", {
      country: "malaysia",
      fields: { employerNumber: MY_EMPLOYER, applicationNumber: MY_APPROVED },
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ verdict: "valid", country: { id: "my", mode: "automatic" } });
  });

  it("a guided country gets a token, and the screenshot is checked against it", async () => {
    const a = app();
    const res = await post(a, "/api/v1/visa/verify", { country: "sa", last4: "ab12" });
    const body = (await res.json()) as { verdict: string; evidence: { token: string } };
    expect(body.verdict).toBe("needs_your_step");
    const shot = await post(a, "/api/v1/visa/screenshot", {
      file: Buffer.from("png").toString("base64"),
      mediaType: "image/png",
      evidenceToken: body.evidence.token,
    });
    const assessed = (await shot.json()) as {
      verdict: string;
      checks: { id: string; outcome: string }[];
      reading: Record<string, unknown>;
    };
    expect(assessed.verdict).toBe("valid");
    expect(assessed.checks.find((c) => c.id === "same_visa")?.outcome).toBe("ok");
    expect(assessed.reading).not.toHaveProperty("numberLast4");
  });

  it("refuses bad requests", async () => {
    const a = app();
    expect((await post(a, "/api/v1/visa/verify", { country: "atlantis" })).status).toBe(404);
    expect((await post(a, "/api/v1/visa/verify", { country: "" })).status).toBe(400);
    const badToken = await post(a, "/api/v1/visa/screenshot", {
      file: Buffer.from("png").toString("base64"),
      mediaType: "image/png",
      evidenceToken: "x.y",
    });
    expect(badToken.status).toBe(400);
    const off = await post(app({ reader: false }), "/api/v1/visa/screenshot", {
      file: Buffer.from("png").toString("base64"),
      mediaType: "image/png",
      country: "sa",
    });
    expect(off.status).toBe(503);
  });
});
