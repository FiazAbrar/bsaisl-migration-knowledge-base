/**
 * Cyprus, Maldives, Cambodia and Fiji: what each source sends, how it reads the saved replies, and the
 * number formats. No network: every reply comes from test/checks/company/fixtures/<source>/.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findNumber } from "../../../src/checks/company/core/ids.ts";
import {
  cyDrcor,
  parsePage as cyPage,
  foldMixedName,
  greekToLatin,
} from "../../../src/checks/company/sources/cy-drcor.ts";
import { cleanName, fjRoc } from "../../../src/checks/company/sources/fj-roc.ts";
import { khMoc, searchText } from "../../../src/checks/company/sources/kh-moc.ts";
import { mvMbr, parsePage as mvPage } from "../../../src/checks/company/sources/mv-mbr.ts";
import type { HttpRequestOptions, Source, SourceContext } from "../../../src/checks/company/types.ts";

const read = (source: string, file: string) =>
  readFileSync(new URL(`./fixtures/${source}/${file}`, import.meta.url), "utf8");

interface Call {
  kind: "json" | "text";
  url: string;
  init?: HttpRequestOptions | undefined;
}

/** A context whose HTTP answers every call with the given replies, in order (the last one repeats). */
function ctxWith(replies: string[], calls: Call[] = [], unmapped: string[] = []): SourceContext {
  let i = 0;
  const next = () => replies[Math.min(i++, replies.length - 1)] ?? "";
  return {
    http: {
      json: async <T>(_id: string, url: string, init?: HttpRequestOptions) => {
        calls.push({ kind: "json", url, init });
        return JSON.parse(next()) as T;
      },
      text: async (_id: string, url: string, init?: HttpRequestOptions) => {
        calls.push({ kind: "text", url, init });
        return next();
      },
    },
    now: () => new Date("2026-12-05T00:00:00Z"),
    onUnmappedStatus: (_id, raw) => unmapped.push(raw),
  };
}

const num = (source: Source, raw: string) => findNumber(raw, source.manifest.numberFormats);

describe("Cyprus (cy-drcor)", () => {
  it("reads Greek and Latin number prefixes the same way", () => {
    expect(num(cyDrcor, "HE 165")).toBe("HE 165");
    expect(num(cyDrcor, "ΗΕ 165")).toBe("HE 165"); // Greek Eta, Epsilon
    expect(num(cyDrcor, "company no. he-165")).toBe("HE 165");
    expect(num(cyDrcor, "ΗΕ165")).toBe("HE 165");
    expect(num(cyDrcor, "HE 000165")).toBe("HE 165");
    expect(num(cyDrcor, "165")).toBeUndefined(); // the prefix says which register; without it, no number
    expect(greekToLatin("ΗΕ ΑΕ ΟΕ")).toBe("HE AE OE");
  });

  it("searches by the digits and keeps only the registration with that prefix", async () => {
    const calls: Call[] = [];
    const { records } = await cyDrcor.search(
      { number: "HE 165" },
      ctxWith([read("cy-drcor", "number-he-165.html")], calls),
    );
    expect(calls[0]?.url).toContain("number=165");
    expect(calls[0]?.url).toContain("sc=1");
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({
      id: "HE 165",
      name: "BANK OF CYPRUS PUBLIC COMPANY LIMITED",
      formerNames: ["BANK OF CYPRUS LIMITED"],
      legalForm: "Εταιρεία",
      status: "active",
      statusRaw: "Εγγεγραμμένη (Registered)",
      extra: { numberAsPrinted: "ΗΕ 165" },
    });
    expect(
      (await cyDrcor.search({ number: "AE 165" }, ctxWith([read("cy-drcor", "number-he-165.html")]))).records,
    ).toEqual([]);
  });

  it("a number search cut off before the number asked for is 'couldn't check', not 'not found'", async () => {
    const page = read("cy-drcor", "name-bank-of-cyprus.html"); // 32 rows, 10 read
    await expect(cyDrcor.search({ number: "HE 165" }, ctxWith([page]))).rejects.toThrow(/cut off/);
    expect((await cyDrcor.search({ number: "EE 44168" }, ctxWith([page]))).records).toHaveLength(1);
  });

  it("reads a name search page and says when it was cut off", async () => {
    const calls: Call[] = [];
    const r = await cyDrcor.search(
      { name: "BANK OF CYPRUS" },
      ctxWith([read("cy-drcor", "name-bank-of-cyprus.html")], calls),
    );
    expect(calls[0]?.url).toContain("name=BANK+OF+CYPRUS");
    expect(calls[0]?.url).toContain("sc=0");
    expect(r.records).toHaveLength(10);
    expect(r.records[0]).toMatchObject({ id: "EE 44168", name: "BANK OF CYPRUS AEK CARD", status: "active" });
    expect(r.total).toBe(32);
  });

  it("maps every status word in the register's full list", () => {
    const words = [
      "Εγγεγραμμένη",
      "Διαγραμμένη",
      "Στάληκε επιστολή Υπενθύμισης",
      "Δημοσιεύτηκε η Τρίμηνη",
      "Εκούσια Εκκαθάριση από Μετόχους",
      "Εκούσια Εκκαθάριση από Πιστωτές",
      "Εκκαθάριση με Διάταγμα Δικαστηρίου",
      "Υπο Εκκαθάριση",
      "Υπο Διαχείριση",
      "Διορισμός Προσωρινού Εκκαθαριστή",
      "Διάλυση λόγω Ολοκλήρωσης (Εκούσιας) Εκκαθάρισης",
      "Διαλύθηκε λόγω συγχώνευσης",
    ];
    for (const w of words) expect(cyDrcor.manifest.statusMap[w], w).toBeDefined();
    expect(cyDrcor.manifest.statusMap.Διαγραμμένη).toBe("closed");
    expect(cyDrcor.manifest.statusMap["Δημοσιεύτηκε η Τρίμηνη"]).toBe("distressed");
  });

  it("reads a struck-off row as closed, and a junk status as unknown with an alert", async () => {
    // A made-up row in the register's markup: no closed company's page has been saved yet.
    const registered = "&#917;&#947;&#947;&#949;&#947;&#961;&#945;&#956;&#956;&#941;&#957;&#951;";
    const saved = read("cy-drcor", "number-he-165.html");
    const unmapped: string[] = [];
    const struck = saved.replaceAll(registered, "Διαγραμμένη");
    const closed = await cyDrcor.search({ name: "x" }, ctxWith([struck], [], unmapped));
    expect(closed.records[0]).toMatchObject({ status: "closed", statusRaw: "Διαγραμμένη (Struck off)" });
    expect(unmapped).toEqual([]);
    const junk = await cyDrcor.search(
      { name: "x" },
      ctxWith([saved.replaceAll(registered, "0")], [], unmapped),
    );
    expect(junk.records[0]?.status).toBe("unknown");
    expect(unmapped).toEqual(["0"]);
    expect(cyPage(struck).rows.map((r) => r.status)).toEqual(["Διαγραμμένη", "Διαγραμμένη"]);
  });

  it("refuses a page that isn't a result page (couldn't check, not 'not found')", async () => {
    await expect(cyDrcor.search({ name: "x" }, ctxWith(["<html>Just a moment...</html>"]))).rejects.toThrow();
    expect(cyPage(read("cy-drcor", "none-assumed.html"))).toEqual({ rows: [], total: 0 });
  });

  it("reads a stray Greek look-alike letter in a Latin name as Latin, and leaves Greek names alone", () => {
    expect(foldMixedName("BANK ΟF CYPRUS")).toBe("BANK OF CYPRUS");
    expect(foldMixedName("ΤΡΑΠΕΖΑ ΚΥΠΡΟΥ")).toBe("ΤΡΑΠΕΖΑ ΚΥΠΡΟΥ");
    expect(foldMixedName("ΚΑΤΗ")).toBe("ΚΑΤΗ");
  });
});

describe("Maldives (mv-mbr)", () => {
  it("keeps a number exactly as printed", () => {
    expect(num(mvMbr, "c-0024/1988")).toBe("C-0024/1988");
    expect(num(mvMbr, "BN-0234/2015")).toBe("BN-0234/2015");
    expect(num(mvMbr, "CN/2010/566")).toBe("CN/2010/566");
    expect(num(mvMbr, "C19262023")).toBe("C19262023");
    expect(num(mvMbr, "C0024/1988")).toBeUndefined();
  });

  it("posts the search form and reads the list only", async () => {
    const calls: Call[] = [];
    const r = await mvMbr.search(
      { name: "Dhivehi Raajjeyge" },
      ctxWith([read("mv-mbr", "name-dhivehi-raajjeyge.html")], calls),
    );
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://business.egov.mv/BusinessRegistry/SearchBusinessRegistry");
    expect(calls[0]?.init).toMatchObject({ method: "POST", form: { query: "Dhivehi Raajjeyge", page: "1" } });
    expect(r.total).toBe(2);
    expect(r.records.map((x) => [x.name, x.id, x.status, x.legalForm])).toEqual([
      ["DHIVEHI RAAJJEYGE GULHUN Plc", "C-0024/1988", "active", "Company"],
      ["DHIVEHI RAAJJEYGE ADU", "CN/2010/566", "active", "Logo"],
    ]);
    // Never the details page (directors, shareholders).
    expect(r.records.every((x) => !x.sourceUrl.includes("ViewDetails"))).toBe(true);
  });

  it("finds a company by its printed number", async () => {
    const r = await mvMbr.search(
      { number: "C-0024/1988" },
      ctxWith([read("mv-mbr", "number-c-0024-1988.html")]),
    );
    expect(r.records).toHaveLength(1);
    expect(r.records[0]?.id).toBe("C-0024/1988");
  });

  it("reads 'no results' as an empty list, Winding Up as distressed, and refuses anything else", async () => {
    expect(await mvMbr.search({ name: "zzz" }, ctxWith([read("mv-mbr", "none.html")]))).toEqual({
      records: [],
      total: 0,
    });
    // A made-up card in the register's markup: no company being wound up has been saved yet.
    const winding = read("mv-mbr", "number-c-0024-1988.html").replace(
      "Status: Registered",
      "Status: Winding Up",
    );
    expect(mvPage(winding).cards[0]?.statusRaw).toBe("Winding Up");
    expect((await mvMbr.search({ name: "x" }, ctxWith([winding]))).records[0]?.status).toBe("distressed");
    await expect(mvMbr.search({ name: "x" }, ctxWith(["<html>Just a moment...</html>"]))).rejects.toThrow();
  });
});

describe("Cambodia (kh-moc)", () => {
  it("takes the legal form off the end, because the register matches from the start", () => {
    expect(searchText("Smart Axiata Co., Ltd.")).toBe("Smart Axiata");
    expect(searchText("ACLEDA Bank PLC.")).toBe("ACLEDA Bank");
    expect(searchText("Smart Axiata Company Limited")).toBe("Smart Axiata");
    expect(searchText("Ltd")).toBe("Ltd");
  });

  it("posts the search and reads the list only", async () => {
    const calls: Call[] = [];
    const r = await khMoc.search(
      { name: "Acleda Co., Ltd." },
      ctxWith([read("kh-moc", "name-acleda.json")], calls),
    );
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://newapi-businessregistration.moc.gov.kh/front/public/search/entity");
    expect(calls[0]?.init).toMatchObject({
      method: "POST",
      body: { txt_search: "Acleda", page: 1, limit: 20 },
    });
    expect(r.total).toBe(3);
    expect(r.records[0]).toMatchObject({
      id: "00003077",
      name: "ACLEDA BANK PLC.",
      status: "active",
      statusRaw: "Registered (APPROVED)",
      incorporatedOn: "2000-06-05",
      town: "Phnom Penh",
    });
  });

  it("finds by Single ID, and a miss is an empty list", async () => {
    expect(num(khMoc, "00003077")).toBe("00003077");
    expect(num(khMoc, "1000465853")).toBe("1000465853");
    expect(num(khMoc, "1234567")).toBeUndefined();
    const hit = await khMoc.search({ number: "00003077" }, ctxWith([read("kh-moc", "number-00003077.json")]));
    expect(hit.records.map((x) => x.id)).toEqual(["00003077"]);
    // Bangla for the status and province; nothing added in English, which the register already uses.
    expect(khMoc.manifest.gloss?.(hit.records[0]?.statusRaw ?? "", "bn")).toBe("নিবন্ধিত, সক্রিয়");
    expect(khMoc.manifest.gloss?.(hit.records[0]?.town ?? "", "bn")).toBe("নমপেন");
    expect(khMoc.manifest.gloss?.("Kratié", "bn")).toBe("ক্রাচেহ");
    expect(khMoc.manifest.gloss?.("Phnom Penh", "en")).toBeUndefined();
    expect((await khMoc.search({ name: "AXIATA" }, ctxWith([read("kh-moc", "none.json")]))).records).toEqual(
      [],
    );
  });

  it("refuses a reply of the wrong shape", async () => {
    await expect(khMoc.search({ name: "x" }, ctxWith(['{"status":0}']))).rejects.toThrow();
  });
});

describe("Fiji (fj-roc)", () => {
  it("reads the number formats seen", () => {
    expect(num(fjRoc, "2022rc000786")).toBe("2022RC000786");
    expect(num(fjRoc, "RCBS2019F2877")).toBe("RCBS2019F2877");
    expect(num(fjRoc, "I2258")).toBe("I2258");
    expect(num(fjRoc, "12929")).toBe("12929");
    expect(cleanName("Fiji Airways <Services>!")).toBe("FIJI AIRWAYS SERVICES");
  });

  it("runs the page's three steps: page and token, the search form, then the result list", async () => {
    const calls: Call[] = [];
    const page = '<input name="__RequestVerificationToken" type="hidden" value="tok123" />';
    const r = await fjRoc.search(
      { name: "Fiji Airways" },
      ctxWith([page, "12574", read("fj-roc", "name-fiji-airways.json")], calls),
    );
    expect(calls.map((c) => c.kind)).toEqual(["text", "text", "json"]);
    expect(calls[1]?.init).toMatchObject({
      method: "POST",
      form: { SearchNumber: "", SearchName: "FIJI AIRWAYS", __RequestVerificationToken: "tok123" },
    });
    expect(calls[2]?.url).toContain("/BuyInformation/GetSearchResults?take=20");
    expect(r.total).toBe(12574);
    expect(r.records.map((x) => [x.name, x.id, x.status])).toEqual([
      ["FIJI AIRWAYS", "I2258", "closed"],
      ["FIJI AIRWAYS AVIATION ACADEMY", "2019RB003823", "active"],
      ["FIJI AIRWAYS CORPORATION LIMITED", "12929", "closed"],
      ["FIJI AIRWAYS HOLIDAYS", "RCBS2019F2877", "active"],
      ["FIJI AIRWAYS SERVICES PTE LTD", "2022RC000786", "active"],
    ]);
  });

  it("finds by number, and a miss is an empty list", async () => {
    const calls: Call[] = [];
    const hit = await fjRoc.search(
      { number: "2022RC000786" },
      ctxWith(["<html></html>", "1", read("fj-roc", "number-2022rc000786.json")], calls),
    );
    expect(calls[1]?.init?.form).toMatchObject({ SearchNumber: "2022RC000786", SearchName: "" });
    expect(hit.records.map((x) => x.id)).toEqual(["2022RC000786"]);
    const miss = await fjRoc.search({ name: "zzz" }, ctxWith(["", "0", read("fj-roc", "none.json")]));
    expect(miss.records).toEqual([]);
  });
});

describe("saved replies keep no data about people (HTML included)", () => {
  it.each(["cy-drcor", "mv-mbr", "kh-moc", "fj-roc"])("%s", (id) => {
    const dir = new URL(`./fixtures/${id}/`, import.meta.url);
    for (const file of readdirSync(dir)) {
      const text = readFileSync(new URL(file, dir), "utf8");
      expect(text).not.toMatch(/director|officer|shareholder|"owners?"|passport|date_of_birth/i);
    }
  });
});

describe("switch-on state follows the terms review (5 Dec 2026)", () => {
  it.each([cyDrcor, mvMbr, khMoc])("$manifest.id is on, with a dated review", (s) => {
    expect(s.manifest.enabled).toBe(true);
    expect(s.manifest.terms.automationAllowed).toBe(true);
    expect(s.manifest.terms.reviewedOn).toBe("2026-12-05");
  });

  it("fj-roc stays off: its terms forbid reuse without written approval", () => {
    expect(fjRoc.manifest.enabled).toBe(false);
    expect(fjRoc.manifest.terms.automationAllowed).toBe(false);
  });
});
