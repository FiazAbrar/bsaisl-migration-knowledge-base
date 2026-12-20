import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { describe, expect, it } from "vitest";
import { TtlCache } from "../../../src/checks/company/core/cache.ts";
import { HttpClient, SourceError } from "../../../src/checks/company/core/http.ts";
import { digitsOnly, findNumber, luhnValid, numberSpans } from "../../../src/checks/company/core/ids.ts";
import { cleanName, jaroWinkler, matchName } from "../../../src/checks/company/core/match.ts";
import { manifest as fr } from "../../../src/checks/company/sources/fr-rne.ts";

describe("number formats", () => {
  it("checks Luhn check digits (French SIREN)", () => {
    expect(luhnValid("380129866")).toBe(true); // Orange
    expect(luhnValid("380129867")).toBe(false);
    expect(luhnValid("38012986648625")).toBe(true); // Orange's head-office SIRET
  });

  it("reads a SIREN or SIRET however it is written, and rejects bad ones", () => {
    expect(findNumber("SIREN 380 129 866", fr.numberFormats)).toBe("380129866");
    expect(findNumber("৩৮০১২৯৮৬৬", fr.numberFormats)).toBe("380129866"); // Bangla digits
    expect(findNumber("SIRET 380 129 866 48625", fr.numberFormats)).toBe("380129866");
    expect(findNumber("380129867", fr.numberFormats)).toBeUndefined();
    expect(findNumber("01712345678", fr.numberFormats)).toBeUndefined(); // a phone number
    expect(digitsOnly("380.129-866")).toBe("380129866");
  });

  it("marks only valid company numbers to keep from masking", () => {
    expect(numberSpans("my siren is 380129866", fr.numberFormats)).toEqual([[12, 21]]);
    expect(numberSpans("nid 1234567890", fr.numberFormats)).toEqual([]);
  });
});

describe("name matching", () => {
  it("cleans names: case, accents, punctuation, legal forms and small words", () => {
    expect(cleanName("Société Générale S.A.")).toEqual({ core: ["societe", "generale"], legal: ["sa"] });
    expect(cleanName("SALISHAH & SONS (B) SDN. BHD.")).toEqual({
      core: ["salishah", "sons"],
      legal: ["sdn", "bhd"],
    });
  });

  it("computes Jaro–Winkler similarity", () => {
    expect(jaroWinkler("martha", "marhta")).toBeCloseTo(0.961, 2);
    expect(jaroWinkler("abc", "abc")).toBe(1);
    expect(jaroWinkler("abc", "")).toBe(0);
  });

  type Row = { query: string; candidate: string; expected: string; note: string };
  const rows = parse(readFileSync(new URL("./match-eval.csv", import.meta.url), "utf8"), {
    columns: true,
    skip_empty_lines: true,
  }) as Row[];

  it.each(rows)("$query ↔ $candidate: $expected ($note)", ({ query, candidate, expected }) => {
    const { band } = matchName(query, candidate);
    if (expected === "none-or-possible") expect(["none", "possible"]).toContain(band);
    else expect(band).toBe(expected);
  });

  it("never calls a different kind of entity with the same words a strong match", () => {
    expect(matchName("ABC LLP", "ABC Ltd").band).toBe("possible");
    expect(matchName("ABC LLP", "ABC Ltd").reasons).toContain("legal_form_differs");
  });
});

describe("HttpClient", () => {
  const manifests = [{ ...fr, rateLimit: { perSecond: 1000 } }];
  const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

  it("refuses hosts that aren't on the source's list, and plain http", async () => {
    const http = new HttpClient(manifests, { userAgent: "test", fetchFn: async () => ok({}) });
    await expect(http.json("fr-rne", "https://evil.example/x")).rejects.toMatchObject({
      kind: "not_allowed",
    });
    await expect(http.json("fr-rne", "http://recherche-entreprises.api.gouv.fr/x")).rejects.toMatchObject({
      kind: "not_allowed",
    });
    await expect(http.json("nope", "https://recherche-entreprises.api.gouv.fr/x")).rejects.toBeInstanceOf(
      SourceError,
    );
  });

  it("sends a user-agent and nothing else about anyone", async () => {
    let seen: RequestInit | undefined;
    const http = new HttpClient(manifests, {
      userAgent: "navigator-test",
      fetchFn: async (_url, init) => {
        seen = init;
        return ok({ a: 1 });
      },
    });
    expect(await http.json("fr-rne", "https://recherche-entreprises.api.gouv.fr/search?q=x")).toEqual({
      a: 1,
    });
    const headers = (seen?.headers ?? {}) as Record<string, string>;
    expect(headers["User-Agent"]).toBe("navigator-test");
  });

  it("keeps a search's cookies: fills the jar from Set-Cookie and sends them back", async () => {
    const sent: (string | undefined)[] = [];
    const http = new HttpClient(manifests, {
      userAgent: "t",
      fetchFn: async (_url, init) => {
        sent.push((init?.headers as Record<string, string> | undefined)?.Cookie);
        const res = new Response("<html></html>", { status: 200 });
        res.headers.append("Set-Cookie", "ASP.NET_SessionId=abc123; path=/; HttpOnly");
        res.headers.append("Set-Cookie", "lang=ar; path=/");
        return res;
      },
    });
    const jar = new Map<string, string>();
    await http.text("fr-rne", "https://recherche-entreprises.api.gouv.fr/a", { cookies: jar });
    await http.text("fr-rne", "https://recherche-entreprises.api.gouv.fr/b", {
      cookies: jar,
      form: { q: "x" },
    });
    expect(sent).toEqual([undefined, "ASP.NET_SessionId=abc123; lang=ar"]);
    // Without a jar, nothing is kept between calls.
    await http.text("fr-rne", "https://recherche-entreprises.api.gouv.fr/c");
    expect(sent[2]).toBeUndefined();
  });

  it("retries once on a server error, then gives up", async () => {
    let calls = 0;
    const http = new HttpClient(manifests, {
      userAgent: "t",
      sleep: async () => undefined,
      fetchFn: async () => {
        calls++;
        return new Response("down", { status: 503 });
      },
    });
    await expect(http.json("fr-rne", "https://recherche-entreprises.api.gouv.fr/x")).rejects.toMatchObject({
      kind: "http",
      status: 503,
    });
    expect(calls).toBe(2);
  });

  it("does not retry a 404", async () => {
    let calls = 0;
    const http = new HttpClient(manifests, {
      userAgent: "t",
      sleep: async () => undefined,
      fetchFn: async () => {
        calls++;
        return new Response("no", { status: 404 });
      },
    });
    await expect(http.json("fr-rne", "https://recherche-entreprises.api.gouv.fr/x")).rejects.toThrow();
    expect(calls).toBe(1);
  });

  it("pauses a source after repeated failures (circuit breaker), then tries again later", async () => {
    let now = 0;
    let calls = 0;
    const http = new HttpClient(manifests, {
      userAgent: "t",
      now: () => now,
      sleep: async () => undefined,
      breakerFailures: 2,
      breakerOpenMs: 1000,
      fetchFn: async () => {
        calls++;
        throw new TypeError("fetch failed");
      },
    });
    const url = "https://recherche-entreprises.api.gouv.fr/x";
    await expect(http.json("fr-rne", url)).rejects.toMatchObject({ kind: "network" });
    await expect(http.json("fr-rne", url)).rejects.toMatchObject({ kind: "network" });
    expect(http.isOpen("fr-rne")).toBe(true);
    const before = calls;
    await expect(http.json("fr-rne", url)).rejects.toMatchObject({ kind: "circuit_open" });
    expect(calls).toBe(before);
    now = 2000;
    expect(http.isOpen("fr-rne")).toBe(false);
  });

  it("keeps the source's pace between calls", async () => {
    let now = 0;
    const waits: number[] = [];
    const http = new HttpClient([{ ...fr, rateLimit: { perSecond: 2 } }], {
      userAgent: "t",
      now: () => now,
      sleep: async (ms) => {
        waits.push(ms);
      },
      fetchFn: async () => ok({}),
    });
    await http.json("fr-rne", "https://recherche-entreprises.api.gouv.fr/a");
    await http.json("fr-rne", "https://recherche-entreprises.api.gouv.fr/b");
    now = 10_000;
    await http.json("fr-rne", "https://recherche-entreprises.api.gouv.fr/c");
    expect(waits).toEqual([500]);
  });
});

describe("TtlCache", () => {
  it("expires entries and drops the oldest when full", () => {
    let now = 0;
    const cache = new TtlCache<number>(2, () => now);
    cache.set("a", 1, 100);
    cache.set("b", 2, 100);
    cache.set("c", 3, 100);
    expect(cache.get("a")).toBeUndefined();
    expect(cache.get("c")).toBe(3);
    now = 200;
    expect(cache.get("c")).toBeUndefined();
    cache.set("d", 4, 0);
    expect(cache.get("d")).toBeUndefined();
  });
});
