/**
 * Brunei (bn-ocp, the One Common Portal's JSON search) and Jordan (jo-ccd, CCD's ASP.NET search pages).
 * Replies come from test/checks/company/fixtures/; the real HTTP client runs over a fake fetch.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createVerifier, renderResult } from "../../../src/checks/company/index.ts";
import { bnOcp, normaliseBn, searchText } from "../../../src/checks/company/sources/bn-ocp.ts";
import { joCcd, readForm, readResults } from "../../../src/checks/company/sources/jo-ccd.ts";
import { fixture } from "./helpers.ts";

describe("Brunei (bn-ocp)", () => {
  it("reads RC and P numbers however they are written", () => {
    expect(normaliseBn("RC 3275")).toBe("RC00003275");
    expect(normaliseBn("rc/00003275")).toBe("RC00003275");
    expect(normaliseBn("P00011600")).toBe("P00011600");
    expect(normaliseBn("RC123456789")).toBeUndefined();
    expect(normaliseBn("3275")).toBeUndefined();
  });

  it("searches names without the legal-form words the register spells several ways", () => {
    expect(searchText("Baiduri Bank Sdn Bhd")).toBe("Baiduri Bank");
    expect(searchText("Salishah & Sons (B) Sdn. Bhd.")).toBe("Salishah & Sons");
    expect(searchText("Sdn Bhd")).toBe("Sdn Bhd");
  });

  const ocpFetch =
    (calls: unknown[] = []): typeof fetch =>
    async (_input, init) => {
      const body = JSON.parse(String(init?.body)) as { basicSearchValue: string };
      calls.push(body.basicSearchValue);
      const name =
        body.basicSearchValue === "RC00003275"
          ? "number-RC00003275"
          : /salishah/i.test(body.basicSearchValue)
            ? "name-salishah"
            : "name-none";
      return new Response(JSON.stringify(fixture("bn-ocp", name)), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };
  const check = (req: { number?: string; nameLatin?: string }, calls?: unknown[]) =>
    createVerifier({ sources: [bnOcp], fetchFn: ocpFetch(calls) }).check({ country: "bn", ...req });

  it("finds a company by number, sending only the number", async () => {
    const calls: unknown[] = [];
    const r = await check({ number: "RC 3275" }, calls);
    expect(r.verdict).toBe("found_active");
    expect(r.chosen?.record.name).toBe("BAIDURI BANK SENDIRIAN BERHAD");
    expect(r.chosen?.record.town).toBe("Bandar Seri Begawan, Brunei Muara");
    expect(calls).toEqual(["RC00003275"]);
  });

  it("finds a company by name, and calls a struck-off one a red flag", async () => {
    const live = await check({ nameLatin: "Salishah & Sons (B) Sdn Bhd" });
    expect(live.verdict).toBe("found_active");
    expect(live.chosen?.record.id).toBe("RC00002988");
    const closed = await check({ nameLatin: "Salishah Holdings Sdn Bhd" });
    expect(closed.sources[0]?.candidates[0]?.record.statusRaw).toBe("Struck Off");
  });

  it("calls a valid number the register doesn't have a number that isn't there", async () => {
    const r = await check({ number: "RC99999991" });
    expect(r.reason).toBe("number_not_found");
  });

  it("keeps no street address (business names are often a person's home)", () => {
    const text = readFileSync(new URL("./fixtures/bn-ocp/name-salishah.json", import.meta.url), "utf8");
    expect(text).not.toMatch(/address1|village|postalCode/);
  });
});

describe("Jordan (jo-ccd)", () => {
  const saved = (name: string) =>
    readFileSync(new URL(`./fixtures/jo-ccd/${name}.html`, import.meta.url), "utf8");

  it("reads the search form: where it posts, its hidden fields and the Search button", () => {
    const form = readForm(
      saved("number-200012583"),
      "https://portal.ccd.gov.jo/search/bylink11",
      /companyID$/,
    );
    expect(form.action).toBe("https://portal.ccd.gov.jo/search/bylink11");
    expect(form.boxName).toBe("ctl00$BreadcrumbPlace$companyID");
    expect(Object.keys(form.fields)).toContain("__VIEWSTATE");
    expect(form.fields["ctl00$BreadcrumbPlace$btnSearch"]).toBe("بحث");
  });

  it("reads the result table by its headings, and the no-result table as no rows", () => {
    expect(readResults(saved("number-200012583"))).toEqual([
      {
        id: "200012583",
        name: "البنك العربي",
        legalForm: "مساهمة عامة محدودة",
        regNo: "26",
        date: "01/01/1930",
        status: "قائمة",
        town: "عمان",
      },
    ]);
    expect(readResults(saved("number-none"))).toEqual([]);
    expect(readResults(saved("name-arab-bank"))?.map((r) => r.id)).toEqual([
      "200012583",
      "200024148",
      "200084145",
    ]);
    expect(readResults("<html><body>Service unavailable</body></html>")).toBeUndefined();
  });

  /** CCD over a fake fetch: the page (with a session cookie), then the posted search. */
  const ccdFetch =
    (seen: { url: string; method: string; cookie?: string; body?: string }[]): typeof fetch =>
    async (input, init) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const body = typeof init?.body === "string" ? init.body : undefined;
      seen.push({ url: String(input), method: init?.method ?? "GET", cookie: headers.Cookie, body });
      const params = new URLSearchParams(body ?? "");
      const typed =
        params.get("ctl00$BreadcrumbPlace$companyID") ?? params.get("ctl00$BreadcrumbPlace$companyName");
      const file = !body
        ? String(input).includes("bylink12")
          ? "name-arab-bank"
          : "number-200012583"
        : typed === "200012583"
          ? "number-200012583"
          : typed?.startsWith("البنك")
            ? "name-arab-bank"
            : "number-none";
      const res = new Response(saved(file), { status: 200, headers: { "Content-Type": "text/html" } });
      if (!body) res.headers.append("Set-Cookie", "ASP.NET_SessionId=s1; path=/; HttpOnly");
      return res;
    };
  const check = (req: { number?: string; nameLocal?: string; nameLatin?: string }, seen: never[] = []) =>
    createVerifier({ sources: [joCcd], fetchFn: ccdFetch(seen) }).check({ country: "jo", ...req });

  it("finds a company by number: opens the page, then posts the form back with its cookie", async () => {
    const seen: { url: string; method: string; cookie?: string; body?: string }[] = [];
    const r = await check({ number: "200012583" }, seen as never[]);
    expect(r.verdict).toBe("found_active");
    expect(r.chosen?.record.name).toBe("البنك العربي");
    expect(seen.map((s) => s.method)).toEqual(["GET", "POST"]);
    expect(seen[1]?.cookie).toBe("ASP.NET_SessionId=s1");
    expect(new URLSearchParams(seen[1]?.body).get("ctl00$BreadcrumbPlace$companyID")).toBe("200012583");
  });

  it("calls a number CCD doesn't have 'couldn't confirm' (sole traders aren't in its register)", async () => {
    const r = await check({ number: "200999991" });
    expect(r.verdict).toBe("cannot_confirm");
    expect(r.reason).toBe("number_not_found_weak");
  });

  it("searches Arabic names, and can't check a name typed only in English letters", async () => {
    const found = await check({ nameLocal: "البنك العربي" });
    expect(found.verdict).toBe("found_active");
    expect(found.chosen?.record.id).toBe("200012583");
    const latin = await check({ nameLatin: "Arab Bank" });
    expect(latin.verdict).toBe("cannot_check");
  });

  it("shows the Arabic status and governorate with their meaning in Bangla and English", async () => {
    const r = await check({ number: "200012583" });
    const bn = renderResult(r, [joCcd.manifest], "bn");
    expect(bn).toContain("قائمة (সক্রিয়)");
    expect(bn).toContain("عمان (আম্মান)");
    expect(renderResult(r, [joCcd.manifest], "en")).toContain("قائمة (active)");
    // Spelling variants and an unknown word: the variant gets its meaning, the unknown word shows as is.
    expect(joCcd.manifest.gloss?.("العقبه", "bn")).toBe("আকাবা");
    expect(joCcd.manifest.gloss?.("اربد", "en")).toBe("Irbid");
  });

  it("keeps no phone numbers in its saved pages", () => {
    for (const f of ["number-200012583", "number-none", "name-arab-bank"])
      expect(saved(f)).not.toMatch(/5607231|5694901|065650179/);
  });
});
