/**
 * Belarus (by-grp): the tax ministry's register, by UNP only. Replies come from test/checks/company/fixtures/by-grp/;
 * the real HTTP client runs over a fake fetch, so the "HTTP 400 = no such UNP" path is tested end to end.
 */
import { describe, expect, it } from "vitest";
import { renderResult } from "../../../src/checks/company/answer.ts";
import { mainScript, sameScript } from "../../../src/checks/company/core/match.ts";
import { createVerifier } from "../../../src/checks/company/index.ts";
import { byGrp, placeOf } from "../../../src/checks/company/sources/by-grp.ts";
import { fixture } from "./helpers.ts";

/** A fake GRP server: known UNPs answer from fixtures, any other UNP gets the real "no data" 400. */
function grpFetch(calls: string[] = []): typeof fetch {
  const known: Record<string, string> = {
    "600122610": "number-600122610",
    "190542043": "number-liquidated",
    "190542084": "number-in-liquidation",
  };
  return async (input) => {
    const url = new URL(String(input));
    calls.push(url.toString());
    const name = known[url.searchParams.get("unp") ?? ""];
    if (!name) return new Response(JSON.stringify(fixture("by-grp", "none")), { status: 400 });
    return new Response(JSON.stringify(fixture("by-grp", name)), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
}

const verifier = (calls?: string[]) => createVerifier({ sources: [byGrp], fetchFn: grpFetch(calls) });

describe("Belarus (by-grp)", () => {
  it("finds an active company by UNP, calling only the documented data endpoint", async () => {
    const calls: string[] = [];
    const r = await verifier(calls).check({ country: "by", number: "UNP 600122610" });
    expect(r.verdict).toBe("found_active");
    expect(r.chosen?.record.name).toBe('Открытое акционерное общество "Беларуськалий"');
    expect(r.chosen?.record.statusRaw).toBe("Действующий");
    expect(calls).toEqual([
      "https://grp.nalog.gov.by/api/grp-public/data?unp=600122610&charset=UTF-8&type=json",
    ]);
  });

  it("reads liquidated and in-liquidation companies as warnings", async () => {
    const closed = await verifier().check({ country: "by", number: "190542043" });
    expect(closed.verdict).toBe("red_flag");
    expect(closed.reason).toBe("closed");
    const winding = await verifier().check({ country: "by", number: "190542084" });
    expect(winding.verdict).toBe("red_flag");
    expect(winding.reason).toBe("distressed");
  });

  it("treats the register's HTTP 400 'no data' as a number that isn't there, not an outage", async () => {
    const r = await verifier().check({ country: "by", number: "600122611" });
    expect(r.reason).toBe("number_not_found");
    expect(r.sources[0]?.outcome).toBe("none_by_number");
  });

  it("any other HTTP 400 from the register is 'couldn't check', never a red flag or 'not found'", async () => {
    const fetchFn: typeof fetch = async () =>
      new Response('{"status":400,"error":"Bad Request","message":"Required parameter is missing"}', {
        status: 400,
      });
    const r = await createVerifier({ sources: [byGrp], fetchFn }).check({
      country: "by",
      number: "600122611",
    });
    expect(r.verdict).toBe("cannot_check");
    expect(r.reason).toBe("source_unavailable");
    const html: typeof fetch = async () => new Response("<html>Bad Request</html>", { status: 400 });
    const h = await createVerifier({ sources: [byGrp], fetchFn: html }).check({
      country: "by",
      number: "600122611",
    });
    expect(h.verdict).toBe("cannot_check");
  });

  it("a liquidated company is a red flag even when the name typed is completely different", async () => {
    const r = await verifier().check({ country: "by", number: "190542043", nameLocal: "ООО Ромашка Плюс" });
    expect(r.verdict).toBe("red_flag");
    expect(r.reason).toBe("closed");
  });

  it("shows the Russian status, and the town and region after the address, with their meaning", async () => {
    const r = await verifier().check({ country: "by", number: "600122610" });
    const bn = renderResult(r, [byGrp.manifest], "bn");
    expect(bn).toContain("Действующий (সক্রিয়)");
    expect(bn).toContain("г. Солигорск, ул. Коржа, дом 5 (Soligorsk, মিনস্ক অঞ্চল)");
    expect(renderResult(r, [byGrp.manifest], "en")).toContain("(Soligorsk, Minsk region)");
    expect(placeOf("г.Минск,ул.Бабушкина,62,ком.410")).toBe("Минск");
    expect(byGrp.manifest.gloss?.("Минск", "bn")).toBe("Minsk, মিনস্ক");
    expect(placeOf("Гомельская обл., Речицкий р-н")).toBe("Гомельская");
    expect(placeOf("ул. Ленина, 5")).toBeUndefined();
  });

  it("does not search by name (the name search is behind a CAPTCHA)", async () => {
    const calls: string[] = [];
    const r = await verifier(calls).check({ country: "by", nameLatin: "Belaruskali" });
    expect(calls).toEqual([]);
    expect(r.verdict).toBe("cannot_check");
  });

  it("doesn't call a Latin-letter name a mismatch with a Cyrillic record: it asks the person to compare", async () => {
    const r = await verifier().check({ country: "by", number: "600122610", nameLatin: "Belaruskali" });
    expect(r.verdict).toBe("found_active");
    expect(r.sources[0]?.nameCheck).toBeUndefined();
    const text = renderResult(r, [byGrp.manifest], "en");
    expect(text).toContain("Check that the name on your job offer and BMET letter is exactly");
  });

  it("still compares a name written in the same alphabet", async () => {
    const r = await verifier().check({ country: "by", number: "600122610", nameLocal: "ООО Ромашка" });
    expect(r.verdict).toBe("cannot_confirm");
    expect(r.reason).toBe("number_name_mismatch");
  });
});

describe("alphabet check", () => {
  it("names the main alphabet of a name", () => {
    expect(mainScript("Belaruskali")).toBe("latin");
    expect(mainScript('ОАО "Беларуськалий"')).toBe("cyrillic");
    expect(mainScript("ΤΡΑΠΕΖΑ ΚΥΠΡΟΥ")).toBe("greek");
    expect(mainScript("12345")).toBeUndefined();
  });

  it("compares only names in the same alphabet", () => {
    expect(sameScript("DBS Bank", "DBS BANK LTD.")).toBe(true);
    expect(sameScript("Belaruskali", "ОАО Беларуськалий")).toBe(false);
    expect(sameScript("123", "123")).toBe(false);
  });
});
