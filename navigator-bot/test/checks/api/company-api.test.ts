import { readFileSync } from "node:fs";
import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { hashKey, parseApiKeys, registerVerifyApi } from "../../../src/checks/api/company-api.ts";
import type { CountryCatalogEntry } from "../../../src/checks/company/catalog-types.ts";
import { createVerifier } from "../../../src/checks/company/index.ts";

const fixture = (name: string) =>
  readFileSync(new URL(`../company/fixtures/sg-acra/${name}.json`, import.meta.url), "utf8");

const CATALOG: CountryCatalogEntry[] = [
  {
    id: "sg",
    name: { en: "Singapore", bn: "সিঙ্গাপুর" },
    aliases: ["singapore", "সিঙ্গাপুর"],
    mode: "automatic",
    evidence: "test",
    checkedOn: "2026-12-04",
  },
  {
    id: "kw",
    name: { en: "Kuwait", bn: "কুয়েত" },
    aliases: ["kuwait"],
    mode: "guided",
    official: [
      {
        authority: { en: "Ministry of Commerce", bn: "বাণিজ্য মন্ত্রণালয়" },
        url: "https://example.gov.kw/search",
        steps: { en: ["Open the page", "Type the number"], bn: ["পেজটি খুলুন", "নম্বর লিখুন"] },
        goodResult: { en: "Status: Active", bn: "Status: Active" },
        whyManual: { en: "CAPTCHA", bn: "CAPTCHA" },
      },
    ],
    evidence: "test",
    checkedOn: "2026-12-04",
  },
  {
    id: "lb",
    name: { en: "Lebanon", bn: "লেবানন" },
    aliases: ["lebanon"],
    mode: "fallback",
    fallback: { en: ["Ask the agency for the registration number."], bn: ["এজেন্সির কাছে নম্বর চান।"] },
    evidence: "test",
    checkedOn: "2026-12-04",
  },
];

const KEY = "test-key-123";

function app(opts: { perMinute?: number; reply?: string } = {}) {
  const verifier = createVerifier({
    fetchFn: async () =>
      new Response(opts.reply ?? fixture("number-dbs"), { headers: { "Content-Type": "application/json" } }),
  });
  const a = new Hono();
  registerVerifyApi(a, {
    verifier,
    catalog: CATALOG,
    keys: [{ name: "tester", hash: hashKey(KEY) }],
    perMinute: opts.perMinute ?? 30,
    perDay: 1000,
  });
  return a;
}

const post = (a: Hono, body: unknown, key = KEY) =>
  a.request("/api/v1/verify", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("employer-check API", () => {
  it("refuses a request without a known key, as problem+json", async () => {
    const res = await post(app(), { country: "sg", number: "196800306E" }, "wrong");
    expect(res.status).toBe(401);
    expect(res.headers.get("content-type")).toBe("application/problem+json; charset=utf-8");
  });

  it("labels every JSON reply as UTF-8, so old clients read the Bangla right", async () => {
    const res = await post(app(), { country: "kuwait", name: "Some Co", lang: "bn" });
    expect(res.headers.get("content-type")).toMatch(/^application\/json; ?charset=utf-8$/i);
    const doc = await app().request("/api/v1/openapi.json");
    expect(doc.headers.get("content-type")).toMatch(/charset=utf-8/i);
  });

  it("checks a Singapore company by number and returns every source searched", async () => {
    const res = await post(app(), { country: "Singapore", number: "196800306E", name: "DBS Bank" });
    expect(res.status).toBe(200);
    expect(res.headers.get("x-request-id")).toBeTruthy();
    const body = await res.json();
    expect(body.verdict).toBe("found_active");
    expect(body.country.id).toBe("sg");
    expect(body.result.sources[0].sourceId).toBe("sg-acra");
    expect(body.message).toContain("DBS BANK LTD.");
  });

  it("guides the person where only they can check (needs_your_step)", async () => {
    const body = await (await post(app(), { country: "kuwait", name: "Some Co", lang: "bn" })).json();
    expect(body.verdict).toBe("needs_your_step");
    expect(body.official[0].url).toBe("https://example.gov.kw/search");
    expect(body.message).toContain("নিজেই যাচাই করুন");
  });

  it("says what to do instead where nothing can be searched", async () => {
    const body = await (await post(app(), { country: "lb", name: "Some Co" })).json();
    expect(body.verdict).toBe("cannot_check");
    expect(body.fallback).toEqual(["Ask the agency for the registration number."]);
  });

  it("rejects a bad body and an unknown country", async () => {
    expect((await post(app(), { country: "sg" })).status).toBe(400);
    expect((await post(app(), { country: "atlantis", name: "x" })).status).toBe(404);
  });

  it("limits each key per minute", async () => {
    const a = app({ perMinute: 1 });
    expect((await post(a, { country: "lb", name: "x" })).status).toBe(200);
    const res = await post(a, { country: "lb", name: "x" });
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("lists countries and sources, and serves the OpenAPI document without a key", async () => {
    const a = app();
    const headers = { Authorization: `Bearer ${KEY}` };
    const countries = await (await a.request("/api/v1/countries", { headers })).json();
    expect(countries.countries.find((c: { id: string }) => c.id === "sg").mode).toBe("automatic");
    expect(countries.countries.find((c: { id: string }) => c.id === "kw").mode).toBe("guided");
    const sources = await (await a.request("/api/v1/sources", { headers })).json();
    expect(sources.sources.find((s: { id: string }) => s.id === "sg-acra").inUse).toBe(true);
    expect((await a.request("/api/v1/openapi.json")).status).toBe(200);
  });

  it("reads keys only as name:sha256 pairs", () => {
    expect(parseApiKeys(`bot:${hashKey("k")},broken,also:short`)).toEqual([
      { name: "bot", hash: hashKey("k") },
    ]);
  });
});

describe("employer-check API with the real catalogue", async () => {
  const { CATALOG: REAL } = await import("../../../src/checks/company/catalog.ts");
  const realApp = (reply: string) => {
    const verifier = createVerifier({
      fetchFn: async () => new Response(reply, { headers: { "Content-Type": "application/json" } }),
    });
    const a = new Hono();
    registerVerifyApi(a, {
      verifier,
      catalog: REAL,
      keys: [{ name: "tester", hash: hashKey(KEY) }],
      perMinute: 100,
      perDay: 1000,
    });
    return a;
  };

  it("never calls a Singapore number missing from the open list a red flag", async () => {
    const body = await (await post(realApp(fixture("none")), { country: "sg", number: "T08SS0001A" })).json();
    expect(body.verdict).toBe("cannot_confirm");
    expect(body.reason).toBe("number_not_found_weak");
  });

  it("adds the 'Registered only' caveat to a Singapore find", async () => {
    const body = await (
      await post(realApp(fixture("number-dbs")), { country: "sg", number: "196800306E" })
    ).json();
    expect(body.verdict).toBe("found_active");
    expect(body.message).toContain("bizfile.gov.sg");
  });

  it("says a malformed number is malformed, not that the register is down", async () => {
    const body = await (await post(realApp(fixture("none")), { country: "sg", number: "12345" })).json();
    expect(body.reason).toBe("invalid_number");
  });

  it("puts Qatar's fallback first, and agrees on each country's mode in both endpoints", async () => {
    const a = realApp(fixture("none"));
    const qa = await (await post(a, { country: "qa", name: "Some Co" })).json();
    expect(qa.verdict).toBe("cannot_check");
    expect(qa.reason).toBe("no_source");
    const list = await (
      await a.request("/api/v1/countries", { headers: { Authorization: `Bearer ${KEY}` } })
    ).json();
    for (const id of ["jo", "sa", "qa", "sg"]) {
      const listed = list.countries.find((c: { id: string }) => c.id === id).mode;
      const checked = (await (await post(a, { country: id, name: "Some Co" })).json()).country.mode;
      expect(checked).toBe(listed);
    }
  });

  it("refuses a second key with the same caller name", () => {
    expect(parseApiKeys(`bot:${hashKey("a")},bot:${hashKey("b")}`)).toHaveLength(1);
  });
});
