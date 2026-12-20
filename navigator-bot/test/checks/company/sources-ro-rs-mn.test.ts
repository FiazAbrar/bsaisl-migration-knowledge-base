/**
 * Romania (ro-anaf, live API by CUI), Serbia (rs-apr) and Mongolia (mn-gasr), the two registers downloaded
 * whole and searched in the database. The store runs on PGlite in memory, with the real migrations.
 * Fixtures are real rows and replies (6 Dec 2026), except ro-anaf's constructed-*.json: ANAF's reply for a
 * real company with the deregistered and inactive fields filled in, as no public example was at hand.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { refreshBulk } from "../../../src/checks/company/bulk.ts";
import { searchKey, searchWords, toLatin } from "../../../src/checks/company/core/fold.ts";
import { createVerifier, renderResult } from "../../../src/checks/company/index.ts";
import { mnGasr, toStoredRow } from "../../../src/checks/company/sources/mn-gasr.ts";
import { normaliseCui, roAnaf } from "../../../src/checks/company/sources/ro-anaf.ts";
import { readCompanies, rsApr, srLatin } from "../../../src/checks/company/sources/rs-apr.ts";
import type { BulkContext, Source, StoredRow } from "../../../src/checks/company/types.ts";
import { type Database, openDatabase } from "../../../src/db/client.ts";
import { PgRegisterStore } from "../../../src/db/register-store.ts";
import { fixture } from "./helpers.ts";

async function* from<T>(items: T[]): AsyncGenerator<T> {
  for (const item of items) yield item;
}

describe("name folding", () => {
  it("spells Cyrillic in Latin letters and evens out the spellings that vary", () => {
    expect(toLatin("ХААН банк")).toBe("khaan bank");
    expect(searchKey("ХААН банк")).toBe("han bank");
    expect(searchKey("Khaan Bank")).toBe(searchKey("Haan bank"));
    expect(toLatin("Đorđe Šećerović")).toBe("djordje secerovic");
  });

  it("searches for the name's own words, longest first, without legal forms", () => {
    expect(searchWords("Telekom Srbija a.d.")).toEqual(["telekom", "srbija"]);
    expect(searchWords("Мобиком корпораци ХХК")).toEqual(["korporatsi", "mobikom"]);
  });
});

describe("Romania (ro-anaf)", () => {
  it("checks the CUI's check digit, with or without RO in front", () => {
    expect(normaliseCui("5022670")).toBe("5022670");
    expect(normaliseCui("RO 5022670")).toBe("5022670");
    expect(normaliseCui("RO14399840")).toBe("14399840");
    expect(normaliseCui("5022671")).toBeUndefined();
    expect(normaliseCui("12")).toBeUndefined();
  });

  const anafFetch =
    (name: string, calls: unknown[] = []): typeof fetch =>
    async (_input, init) => {
      calls.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify(fixture("ro-anaf", name)), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    };
  const check = (name: string, number: string, calls?: unknown[]) =>
    createVerifier({ sources: [roAnaf], fetchFn: anafFetch(name, calls) }).check({ country: "ro", number });

  it("finds an active company and sends only the CUI and the date", async () => {
    const calls: unknown[] = [];
    const r = await check("number-5022670", "RO5022670", calls);
    expect(r.verdict).toBe("found_active");
    expect(r.chosen?.record.name).toBe("BANCA TRANSILVANIA SA");
    expect(r.chosen?.record.statusRaw).toBe("INREGISTRAT");
    expect(calls).toEqual([[{ cui: 5022670, data: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) }]]);
  });

  it("reads a deregistered company as closed and an inactive one as a warning", async () => {
    const closed = await check("constructed-deregistered", "5022670");
    expect(closed.verdict).toBe("red_flag");
    expect(closed.reason).toBe("number_not_found");
    const inactive = await check("constructed-inactive", "5022670");
    expect(inactive.verdict).toBe("red_flag");
    expect(inactive.reason).toBe("distressed");
  });

  it("calls a valid CUI ANAF doesn't know a number that isn't there", async () => {
    const r = await check("none", "5022670");
    expect(r.reason).toBe("number_not_found");
  });
});

describe("Serbia's file reader", () => {
  const file = JSON.stringify({
    DatumPreseka: "2026-11-30",
    Podaci: {
      "17162543": { PoslovnoIme: 'Ime {sa} "zagradama" \\ i kosom crtom', NazivStatus: "Активан" },
      "08774633": { PoslovnoIme: "RUBIKON TRADE", NazivStatus: "У стечају" },
    },
  });

  it("reads one company at a time, across chunk edges and braces inside names", async () => {
    let date = "";
    const chunks = file.match(/[\s\S]{1,7}/g) ?? [];
    const out = [];
    for await (const item of readCompanies(from(chunks), (d) => {
      date = d;
    }))
      out.push(item);
    expect(date).toBe("2026-11-30");
    expect(out.map(([id]) => id)).toEqual(["17162543", "08774633"]);
    expect(out[0]?.[1].PoslovnoIme).toBe('Ime {sa} "zagradama" \\ i kosom crtom');
  });

  it("refuses a file that stops part-way", async () => {
    const read = async () => {
      for await (const _ of readCompanies(from([file.slice(0, 120)]), () => undefined));
    };
    await expect(read()).rejects.toThrow("ended early");
  });
});

describe("Mongolia's row reader", () => {
  it("keeps the 7-digit register number, or the 10-digit one when that is all there is", () => {
    expect(
      toStoredRow({ name: "ХААН банк", registerNumber: "2693321", stateRegNumber: "9007001013" }),
    ).toEqual(expect.objectContaining({ id: "2693321", altId: "9007001013" }));
    expect(toStoredRow({ name: "X", registerNumber: "хоосон@123", stateRegNumber: "9007001013" })?.id).toBe(
      "9007001013",
    );
    expect(toStoredRow({ name: "X", registerNumber: "", stateRegNumber: "" })).toBeUndefined();
  });
});

describe("downloaded registers in the database", () => {
  let database: Database;
  let store: PgRegisterStore;
  const rsRows = [
    ...(fixture("rs-apr", "active") as StoredRow[]),
    ...(fixture("rs-apr", "liquidation") as StoredRow[]),
  ];
  const mnRows = [
    ...(fixture("mn-gasr", "active") as StoredRow[]),
    ...(fixture("mn-gasr", "closed") as StoredRow[]),
  ];

  beforeAll(async () => {
    database = await openDatabase({ url: undefined, dataDir: "", memory: true });
    store = new PgRegisterStore(database.db);
    await store.replace("rs-apr", from(rsRows), () => "2026-11-30");
    await store.replace("mn-gasr", from(mnRows));
  });
  afterAll(() => database.close());

  const verifier = (sources: Source[]) => createVerifier({ sources, store });

  it("finds a Serbian company by number, and a closing one as a red flag", async () => {
    const r = await verifier([rsApr]).check({ country: "rs", number: "17162543" });
    expect(r.verdict).toBe("found_active");
    expect(r.chosen?.record.name).toContain("Telekom Srbija");
    const closing = await verifier([rsApr]).check({ country: "rs", number: "17003437" });
    expect(closing.verdict).toBe("red_flag");
    expect(closing.reason).toBe("distressed");
  });

  it("never calls a Serbian number missing from the file a red flag (closed companies are left out)", async () => {
    const r = await verifier([rsApr]).check({ country: "rs", number: "12345678" });
    expect(r.verdict).toBe("cannot_confirm");
    expect(r.reason).toBe("number_not_found_weak");
  });

  it("finds Serbian candidates by name without calling a long registered name an exact match", async () => {
    const r = await verifier([rsApr]).check({ country: "rs", nameLatin: "Telekom Srbija" });
    expect(r.verdict).toBe("cannot_confirm");
    expect(r.sources[0]?.candidates[0]?.record.id).toBe("17162543");
  });

  it("finds a Mongolian company by either number, and by its name in Latin letters", async () => {
    const byReg = await verifier([mnGasr]).check({ country: "mn", number: "2693321" });
    expect(byReg.verdict).toBe("found_active");
    const byState = await verifier([mnGasr]).check({ country: "mn", number: "9007001013" });
    expect(byState.verdict).toBe("found_active");
    expect(byState.chosen?.record.id).toBe("9007001013");
    const byName = await verifier([mnGasr]).check({ country: "mn", nameLatin: "Khaan bank" });
    expect(byName.sources[0]?.candidates[0]?.record.id).toBe("2693321");
    const closed = await verifier([mnGasr]).check({ country: "mn", number: "2000229" });
    expect(closed.reason).toBe("closed");
  });

  it("shows Cyrillic status and town with their meaning: Bangla, English, Serbian Latin", async () => {
    const rs = await verifier([rsApr]).check({ country: "rs", number: "17162543" });
    const rsBn = renderResult(rs, [rsApr.manifest], "bn");
    expect(rsBn).toContain("Активан (সক্রিয়)");
    expect(rsBn).toMatch(/ঠিকানা: \S.* \([A-Za-zČčĆćĐđŠšŽž ()]+(, [^)]+)?\)/);
    expect(renderResult(rs, [rsApr.manifest], "en")).toContain("Активан (active)");

    const mn = await verifier([mnGasr]).check({ country: "mn", number: "2693321" });
    const mnBn = renderResult(mn, [mnGasr.manifest], "bn");
    expect(mnBn).toContain("Хэвийн (স্বাভাবিক, সক্রিয়)");
    expect(mnBn).toMatch(/ঠিকানা: Улаанбаатар.*\(উলানবাটার\)/);
  });

  it("spells Serbian Cyrillic in the official Latin letters, and adds the city of a Belgrade municipality", () => {
    expect(srLatin("НОВИ САД")).toBe("Novi Sad");
    expect(srLatin("Београд (град)")).toBe("Beograd (grad)");
    expect(srLatin("ЋУПРИЈА ЉИГ ЏЕП")).toBe("Ćuprija Ljig Džep");
    expect(rsApr.manifest.gloss?.("НОВИ БЕОГРАД", "bn")).toBe("Novi Beograd, বেলগ্রেড");
    expect(rsApr.manifest.gloss?.("ПАЛИЛУЛА (НИШ)", "en")).toBe("Palilula (Niš), Niš");
    expect(rsApr.manifest.gloss?.("ЉИГ", "bn")).toBe("Ljig");
    expect(rsApr.manifest.gloss?.("Already Latin", "bn")).toBeUndefined();
  });

  it("answers 'couldn't check' while a register has never been loaded", async () => {
    const empty = await openDatabase({ url: undefined, dataDir: "", memory: true });
    const r = await createVerifier({ sources: [rsApr], store: new PgRegisterStore(empty.db) }).check({
      country: "rs",
      number: "17162543",
    });
    expect(r.verdict).toBe("cannot_check");
    await empty.close();
  });

  it("keeps the old copy when a new download is much smaller or breaks part-way", async () => {
    await expect(store.replace("rs-apr", from(rsRows.slice(0, 1)))).rejects.toThrow("too few");
    async function* broken() {
      yield rsRows[0] as StoredRow;
      throw new Error("connection reset");
    }
    await expect(store.replace("rs-apr", broken())).rejects.toThrow("connection reset");
    expect((await store.loaded("rs-apr"))?.rowCount).toBe(rsRows.length);
    expect(await store.byNumber("rs-apr", "20084693")).toHaveLength(1);
  });

  it("reloads a register only when it is missing or older than its source allows", async () => {
    const db = await openDatabase({ url: undefined, dataDir: "", memory: true });
    const s = new PgRegisterStore(db.db);
    let downloads = 0;
    const fake: Source = {
      ...rsApr,
      bulk: {
        maxAgeDays: 31,
        async *rows(ctx: BulkContext) {
          downloads++;
          ctx.setDataDate("2026-11-30");
          yield* rsRows;
        },
      },
    };
    const run = (now: Date) => refreshBulk({ sources: [fake], store: s, userAgent: "test", now: () => now });
    expect((await run(new Date()))[0]?.action).toBe("loaded");
    expect((await run(new Date()))[0]?.action).toBe("fresh");
    expect((await run(new Date(Date.now() + 40 * 86_400_000)))[0]?.action).toBe("loaded");
    expect(downloads).toBe(2);
    expect((await s.loaded("rs-apr"))?.dataDate).toBe("2026-11-30");
    await db.close();
  });
});
