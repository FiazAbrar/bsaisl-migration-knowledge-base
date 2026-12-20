/**
 * Japan's NTA corporate-number record page (jp-nta), read from saved pages (8 Dec 2026): an open company
 * (MUFG Bank), one closed by merger, and a number the site doesn't know.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createVerifier, renderResult } from "../../../src/checks/company/index.ts";
import {
  jpNta,
  manifest,
  normaliseCorporateNumber,
  OPEN,
  parseRecord,
  validCorporateNumber,
} from "../../../src/checks/company/sources/jp-nta.ts";

const page = (name: string) =>
  readFileSync(new URL(`./fixtures/jp-nta/${name}.html`, import.meta.url), "utf8");

/** Answers each record page from the saved pages; anything else gets the "no such number" page. */
function fetchPages(calls: string[] = []): typeof fetch {
  return async (input) => {
    const url = String(input);
    calls.push(url);
    const n = new URL(url).searchParams.get("selHouzinNo");
    const body =
      n === "5010001008846"
        ? page("number-5010001008846")
        : n === "7010401109754"
          ? page("number-7010401109754")
          : page("number-none");
    return new Response(body, { status: 200, headers: { "Content-Type": "text/html; charset=UTF-8" } });
  };
}

describe("Japan corporate number (jp-nta)", () => {
  it("checks the check digit, and evens out full-width digits and dashes", () => {
    expect(validCorporateNumber("5010001008846")).toBe(true);
    expect(validCorporateNumber("7000012050002")).toBe(true);
    expect(validCorporateNumber("5010001008847")).toBe(false);
    expect(normaliseCorporateNumber("５０１０００１００８８４６")).toBe("5010001008846");
    expect(normaliseCorporateNumber("5-0100-0100-8846")).toBe("5010001008846");
    expect(normaliseCorporateNumber("1234567890123")).toBeUndefined();
  });

  it("reads the latest record only: name, English name and address, open or closed", () => {
    const open = parseRecord(page("number-5010001008846"));
    expect(open).toMatchObject({
      id: "5010001008846",
      name: "株式会社三菱UFJ銀行",
      enName: "MUFG Bank, Ltd.",
      statusRaw: OPEN,
    });
    const closed = parseRecord(page("number-7010401109754"));
    expect(closed?.statusRaw).toBe("登記記録の閉鎖等（合併による解散等）");
    expect(parseRecord(page("number-none"))).toBeUndefined();
    expect(() => parseRecord("<html>メンテナンス中</html>")).toThrow();
  });

  it("finds an open company, shows the English name and explains the status in Bangla", async () => {
    const calls: string[] = [];
    const v = createVerifier({ sources: [jpNta], fetchFn: fetchPages(calls) });
    const r = await v.check({ country: "jp", number: "5010001008846" });
    expect(r.verdict).toBe("found_active");
    expect(calls).toEqual([
      "https://www.houjin-bangou.nta.go.jp/henkorireki-johoto.html?selHouzinNo=5010001008846",
    ]);
    const bn = renderResult(r, [manifest], "bn");
    expect(bn).toContain("নাম: 株式会社三菱UFJ銀行");
    expect(bn).toContain("নিবন্ধিত ইংরেজি নাম: MUFG Bank, Ltd.");
    const named = await v.check({ country: "jp", number: "5010001008846", nameLatin: "MUFG Bank" });
    expect(named.verdict).toBe("found_active");
    const other = await v.check({ country: "jp", number: "5010001008846", nameLatin: "Sakura Farm" });
    expect(other.verdict).toBe("cannot_confirm");
    expect(bn).toContain("নিবন্ধিত; রেকর্ড বন্ধ করা হয়নি");
    expect(bn).toContain("OTIT");
  });

  it("calls a closed company a red flag, and an unknown valid number 'not found'", async () => {
    const v = createVerifier({ sources: [jpNta], fetchFn: fetchPages() });
    const closed = await v.check({ country: "jp", number: "7010401109754" });
    expect(closed.verdict).toBe("red_flag");
    expect(closed.reason).toBe("closed");
    expect(renderResult(closed, [manifest], "en")).toContain("record closed: dissolved by merger");
    const missing = await v.check({ country: "jp", number: "7000012050002" });
    expect(missing.reason).toBe("number_not_found");
  });
});
