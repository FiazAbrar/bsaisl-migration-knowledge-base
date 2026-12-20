import { readFileSync } from "node:fs";
import { Hono } from "hono";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readableFile, toIncoming } from "../../../src/channels/handler.ts";
import { hashKey, registerVerifyApi } from "../../../src/checks/api/company-api.ts";
import { CATALOG as REAL_CATALOG } from "../../../src/checks/company/catalog.ts";
import type { CountryCatalogEntry } from "../../../src/checks/company/catalog-types.ts";
import { createVerifier } from "../../../src/checks/company/index.ts";
import { assess, hostOf, isOfficialHost, takaAskedFor } from "../../../src/checks/documents/assess.ts";
import type { IncomingFile } from "../../../src/checks/documents/flow.ts";
import {
  clampReading,
  type DocReader,
  type DocReading,
  readableType,
} from "../../../src/checks/documents/reader.ts";
import { forChannel, MESSAGES } from "../../../src/conversation/i18n.ts";
import { Conversation } from "../../../src/conversation/pipeline.ts";
import type { Database } from "../../../src/db/client.ts";
import { Guard } from "../../../src/guard/guard.ts";
import { KnowledgeBase } from "../../../src/kb/index.ts";
import { MemoryStore } from "../../../src/memory/store.ts";
import { StandInAnswerer } from "../../helpers/answerer.ts";
import { memoryDb } from "../../helpers/db.ts";
import { makeKb } from "../../helpers/kb-fixture.ts";
import { askedForEnglish } from "../../helpers/people.ts";

const dbs = readFileSync(new URL("../company/fixtures/sg-acra/number-dbs.json", import.meta.url), "utf8");
const none = readFileSync(new URL("../company/fixtures/sg-acra/none.json", import.meta.url), "utf8");

const CATALOG: CountryCatalogEntry[] = [
  {
    id: "sg",
    name: { en: "Singapore", bn: "সিঙ্গাপুর" },
    aliases: ["singapore"],
    guide: "singapore",
    mode: "automatic",
    official: [
      {
        authority: { en: "ACRA", bn: "ACRA" },
        url: "https://www.bizfile.gov.sg/",
        steps: { en: ["Search the UEN"], bn: ["UEN খুঁজুন"] },
        goodResult: { en: "Live", bn: "Live" },
        whyManual: { en: "-", bn: "-" },
      },
    ],
    evidence: "test",
    checkedOn: "2026-12-05",
  },
  {
    id: "sa",
    name: { en: "Saudi Arabia", bn: "সৌদি আরব" },
    aliases: ["saudi arabia", "saudi"],
    guide: "saudi-arabia",
    mode: "guided",
    official: [
      {
        authority: { en: "Ministry of Commerce", bn: "বাণিজ্য মন্ত্রণালয়" },
        url: "https://mc.gov.sa/search",
        steps: { en: ["Type the CR number"], bn: ["CR নম্বর লিখুন"] },
        goodResult: { en: "Active", bn: "Active" },
        whyManual: { en: "CAPTCHA", bn: "CAPTCHA" },
      },
    ],
    evidence: "test",
    checkedOn: "2026-12-05",
  },
];

const verifier = (reply = dbs) =>
  createVerifier({
    fetchFn: async () => new Response(reply, { headers: { "Content-Type": "application/json" } }),
  });

function reading(over: Partial<DocReading> = {}): DocReading {
  return {
    kind: "employment_contract",
    legible: true,
    country: "sg",
    websiteShown: "",
    pageResult: "result",
    companies: [],
    job: {
      title: "",
      salaryAmount: 0,
      salaryCurrency: "",
      salaryPeriod: "unknown",
      hoursPerDay: 0,
      contractMonths: 0,
    },
    permit: { issuedOn: "", validUntil: "", validMonths: 0, typeCode: "" },
    payments: [],
    signs: [],
    ...over,
  };
}

const company = (over: Partial<DocReading["companies"][number]> = {}): DocReading["companies"][number] => ({
  name: "DBS BANK LTD.",
  nameLocal: "",
  nameLatin: "",
  number: "196800306E",
  numberLabel: "UEN",
  status: "",
  statusMeaning: "unknown",
  expiry: "",
  city: "Singapore",
  issuer: "",
  role: "employer",
  ...over,
});

const opts = (reply?: string) => ({ service: verifier(reply), catalog: CATALOG, lang: "en" as const });
const ids = (a: { checks: { id: string; outcome: string }[] }) =>
  Object.fromEntries(a.checks.map((c) => [c.id, c.outcome]));

describe("document checks (assess)", () => {
  it("a long field or a long list is cut, never refused (a Kuwaiti name with a court notice runs past 200)", () => {
    const long = `Mobile Telecommunications Company K.S.C. - ${"Execution Seizure in Favor of the Director ".repeat(10)}`;
    const r = clampReading(
      reading({
        country: " KW ",
        companies: Array.from({ length: 10 }, () => company({ name: long })),
        signs: Array.from({ length: 9 }, () => ({ code: "looks_edited" as const, detail: long })),
      }),
    );
    expect(r.country).toBe("kw");
    expect(r.companies).toHaveLength(8);
    expect(r.companies[0]?.name.length).toBe(300);
    expect(r.companies[0]?.name.startsWith("Mobile Telecommunications Company K.S.C.")).toBe(true);
    expect(r.signs).toHaveLength(8);
  });

  it("a court order noted on the register record is a warning, with what it means", async () => {
    const a = await assess(
      reading({
        companies: [company()],
        signs: [{ code: "court_order_on_company", detail: "Execution Seizure" }],
      }),
      opts(),
    );
    expect(ids(a).court_order_on_company).toBe("warning");
    expect(a.message).toContain("court order on this company");
  });

  it("a contract from an active registered employer is low risk", async () => {
    const a = await assess(reading({ companies: [company()] }), opts());
    expect(a.risk).toBe("low");
    expect(ids(a)).toEqual({ registry: "ok" });
    expect(a.registry?.verdict).toBe("found_active");
    expect(a.message).toContain("DBS BANK LTD. (196800306E)");
    expect(a.message).toContain("16135");
    // The web page shows no phone number: the helpline sentence goes, the register line stays.
    expect(forChannel(a.message, "web")).toContain("DBS BANK LTD. (196800306E)");
    expect(forChannel(a.message, "web")).not.toMatch(/16135|9610102030|Call the/i);
  });

  it("a job offer naming only the Bangladeshi recruiting agency doesn't check the agency as the employer", async () => {
    const calls: string[] = [];
    const service = createVerifier({
      fetchFn: async (input) => {
        calls.push(String(input));
        return new Response(dbs, { headers: { "Content-Type": "application/json" } });
      },
    });
    const agency = company({
      name: "Bonanza Overseas",
      number: "RL-0579",
      city: "Dhaka",
      role: "recruiting_agency",
    });
    const a = await assess(reading({ kind: "job_offer", companies: [agency] }), { ...opts(), service });
    expect(calls).toEqual([]);
    expect(a.registry).toBeUndefined();
    expect(ids(a)).toMatchObject({ employer_details: "warning" });
    // With the employer also named, the employer is the one checked, whatever the order.
    const both = await assess(reading({ kind: "job_offer", companies: [agency, company()] }), opts());
    expect(both.registry?.verdict).toBe("found_active");
    expect(both.message).toContain("DBS BANK LTD.");
  });

  it("a real number printed with a completely different name is a red flag on a document", async () => {
    const a = await assess(
      reading({ companies: [company({ name: "Golden Crescent Development Pte Ltd" })] }),
      opts(),
    );
    expect(a.registry).toMatchObject({ verdict: "cannot_confirm", reason: "number_name_mismatch" });
    expect(ids(a)).toMatchObject({ registry: "red_flag" });
    expect(a.risk).toBe("high");
  });

  it("flags fees to a personal account and a visit visa for work, without repeating the model's words", async () => {
    const a = await assess(
      reading({
        kind: "job_offer",
        country: "sa",
        companies: [company({ name: "Al Noor Cleaning Services LLC", number: "1010123456" })],
        payments: [{ amount: 450000, currency: "BDT", purpose: "processing fee", payTo: "personal_account" }],
        signs: [
          { code: "visit_visa_for_work", detail: "Visit visa (will be changed)" },
          { code: "payment_to_personal_account", detail: "to Mr. Rahim's personal bKash account" },
        ],
      }),
      opts(),
    );
    expect(a.risk).toBe("high");
    expect(ids(a)).toMatchObject({
      payment_to_personal_account: "red_flag",
      visit_visa_for_work: "red_flag",
      payment: "warning",
      registry: "could_not_check",
    });
    expect(a.registry?.verdict).toBe("needs_your_step");
    expect(a.message).toContain("mc.gov.sa");
    expect(a.message).not.toContain("Rahim");
  });

  describe("against the country's rules (fee cap, hours, passport)", () => {
    const sa = CATALOG.find((c) => c.id === "sa") as CountryCatalogEntry;
    const RULES: CountryCatalogEntry[] = [
      {
        ...sa,
        rules: {
          maxHoursPerDay: 8,
          domesticMaxHoursPerDay: 10,
          feeCapBdt: 165000,
          passportKeepingBanned: true,
          facts: ["test"],
        },
      },
    ];
    const ruled = (lang: "en" | "bn" = "en") => ({ service: verifier(), catalog: RULES, lang });
    const job = (title: string, hoursPerDay: number): DocReading["job"] => ({
      title,
      salaryAmount: 1000,
      salaryCurrency: "SAR",
      salaryPeriod: "month",
      hoursPerDay,
      contractMonths: 24,
    });

    it("the test offer: fee over the cap, 10 hours, passport kept, no receipt are all flagged", async () => {
      const a = await assess(
        reading({
          kind: "job_offer",
          country: "sa",
          job: job("General Cleaner", 10),
          payments: [{ amount: 480000, currency: "BDT", purpose: "processing and visa fee", payTo: "cash" }],
          signs: [
            { code: "passport_kept_by_employer", detail: "passport kept by the company" },
            { code: "no_receipt", detail: "No receipt will be issued for cash payments" },
          ],
        }),
        ruled(),
      );
      expect(a.risk).toBe("high");
      expect(ids(a)).toMatchObject({
        fee_over_cap: "red_flag",
        hours: "warning",
        passport_kept_by_employer: "red_flag",
        no_receipt: "red_flag",
        payment_cash: "warning",
      });
      expect(ids(a)).not.toHaveProperty("payment");
      expect(a.message).toContain("Tk 4,80,000");
      expect(a.message).toContain("Tk 1,65,000");
      expect(a.message).toContain("In Saudi Arabia the law never allows this");
    });

    it("a fee under the cap, or in another currency, is only the usual payment warning", async () => {
      for (const p of [
        { amount: 150000, currency: "Tk" },
        { amount: 480000, currency: "SAR" },
      ]) {
        const a = await assess(
          reading({ country: "sa", payments: [{ ...p, purpose: "fee", payTo: "company_account" }] }),
          ruled(),
        );
        expect(ids(a)).toMatchObject({ payment: "warning" });
        expect(ids(a)).not.toHaveProperty("fee_over_cap");
      }
    });

    it("a receipt's total line isn't counted again on top of its items", async () => {
      const line = (amount: number, purpose: string) => ({
        amount,
        currency: "BDT",
        purpose,
        payTo: "company_account" as const,
      });
      const items = [line(100000, "visa fee"), line(40000, "medical"), line(10000, "training")];
      expect(takaAskedFor([...items, line(150000, "Total")])).toBe(150000);
      expect(takaAskedFor([...items, line(150000, "")])).toBe(150000);
      expect(takaAskedFor([...items, line(150000, "মোট")])).toBe(150000);
      expect(takaAskedFor(items)).toBe(150000);
      // 1,50,000 is under the 1,65,000 cap: counted twice (3,00,000) it would be a false red flag.
      const a = await assess(
        reading({ country: "sa", kind: "receipt", payments: [...items, line(150000, "Total")] }),
        ruled(),
      );
      expect(ids(a)).not.toHaveProperty("fee_over_cap");
      expect(ids(a)).toMatchObject({ payment: "warning" });
    });

    it("house workers: 10 hours is allowed, 12 is a red flag", async () => {
      const ten = await assess(reading({ country: "sa", job: job("House maid", 10) }), ruled());
      expect(ids(ten)).not.toHaveProperty("hours");
      const twelve = await assess(reading({ country: "sa", job: job("House driver", 12) }), ruled());
      expect(ids(twelve)).toMatchObject({ hours: "red_flag" });
    });

    it("8 hours or none shown gives no hours check; Bangla writes the fee in lakh", async () => {
      const eight = await assess(reading({ country: "sa", job: job("Cleaner", 8) }), ruled());
      expect(ids(eight)).not.toHaveProperty("hours");
      const bn = await assess(
        reading({
          country: "sa",
          payments: [{ amount: 1250000, currency: "৳", purpose: "", payTo: "unknown" }],
        }),
        ruled("bn"),
      );
      expect(bn.message).toContain("12,50,000 টাকা");
    });

    it("a country with no rules keeps the plain passport warning", async () => {
      const a = await assess(
        reading({ signs: [{ code: "passport_kept_by_employer", detail: "" }], job: job("Cleaner", 14) }),
        opts(),
      );
      expect(ids(a)).toMatchObject({ passport_kept_by_employer: "red_flag" });
      expect(ids(a)).not.toHaveProperty("hours");
      expect(a.message).toContain("Your passport stays with you");
    });
  });

  it("a register screenshot: a struck-off status and a fake website are red flags", async () => {
    const a = await assess(
      reading({
        kind: "registry_result",
        websiteShown: "https://bizfile-gov-sg.com/search",
        companies: [company({ status: "Struck Off", statusMeaning: "closed" })],
      }),
      opts(),
    );
    expect(ids(a)).toMatchObject({ official_site: "red_flag", status: "red_flag" });
    expect(a.risk).toBe("high");
  });

  it("a register screenshot on the real site with an active status is fine", async () => {
    const a = await assess(
      reading({
        kind: "registry_result",
        websiteShown: "www.bizfile.gov.sg",
        companies: [company({ status: "Live", statusMeaning: "active" })],
      }),
      opts(),
    );
    expect(ids(a)).toMatchObject({ official_site: "ok", status: "ok", registry: "ok" });
    expect(a.message).toContain("A screenshot can be edited");
  });

  it("a number the register doesn't have can't be confirmed, and its answer is shown", async () => {
    const a = await assess(reading({ companies: [company({ number: "201912345K" })] }), opts(none));
    expect(a.registry?.verdict).not.toBe("found_active");
    expect(a.message).toContain("**Register check:**");
  });

  it("an expired licence is a red flag", async () => {
    const a = await assess(reading({ companies: [company({ expiry: "2025-01-31" })] }), {
      ...opts(),
      now: () => new Date("2026-12-05"),
    });
    expect(ids(a).expired).toBe("red_flag");
    // A Hijri date copied as it is isn't read as an old Gregorian one.
    const hijri = await assess(reading({ companies: [company({ expiry: "1448-06-12" })] }), {
      ...opts(),
      now: () => new Date("2026-12-05"),
    });
    expect(ids(hijri).expired).toBeUndefined();
  });

  it("asks for the employer's details when a contract shows none", async () => {
    const a = await assess(reading({ country: "" }), opts());
    expect(ids(a)).toEqual({ employer_details: "warning" });
    expect(a.registry).toBeUndefined();
  });

  it("uses the country hint when the document shows no country", async () => {
    const a = await assess(reading({ country: "", companies: [company()] }), {
      ...opts(),
      countryHint: "sg",
    });
    expect(a.country?.id).toBe("sg");
    expect(a.registry?.verdict).toBe("found_active");
  });

  describe("a work permit issued abroad (Italy's nulla osta)", () => {
    const opts = (lang: "en" | "bn" = "en") => ({
      service: verifier(),
      catalog: REAL_CATALOG,
      lang,
      now: () => new Date("2026-12-16T00:00:00Z"),
    });
    const nullaOsta = (permit: Partial<DocReading["permit"]>) =>
      reading({
        kind: "work_permit",
        country: "it",
        companies: [company({ name: "TEST EDILIZIA SRL", number: "", role: "employer" })],
        permit: { issuedOn: "", validUntil: "", validMonths: 0, typeCode: "", ...permit },
      });
    const outcomes = (a: Awaited<ReturnType<typeof assess>>) =>
      Object.fromEntries(a.checks.map((c) => [c.id, c.outcome]));

    it("12 months' validity is a red flag: the law allows six", async () => {
      const a = await assess(
        nullaOsta({ issuedOn: "2026-01-05", validMonths: 12, typeCode: "L/N" }),
        opts("bn"),
      );
      expect(outcomes(a)).toMatchObject({
        permit_validity: "red_flag",
        permit_old: "warning",
        permit_code: "warning",
        permit_check: "could_not_check",
      });
      expect(a.risk).toBe("high");
      expect(a.message).toContain("বিদেশের কাজের অনুমতিপত্র");
      expect(a.message).toContain("সর্বোচ্চ 6 মাস");
      expect(a.message).toContain("visti.dhaka@esteri.it");
      expect(a.message).not.toContain("যা পড়লাম:** বিএমইটি");
    });

    it("a recent one within six months gets no warning, only how to have it checked", async () => {
      const a = await assess(nullaOsta({ issuedOn: "2026-10-05", validMonths: 6, typeCode: "L/Q" }), opts());
      expect(outcomes(a)).toEqual({ permit_check: "could_not_check", registry: "could_not_check" });
      expect(a.risk).toBe("unknown");
    });

    it("an old one may still count if it was registered at VFS: a warning, not a red flag", async () => {
      const a = await assess(nullaOsta({ issuedOn: "2026-06-01" }), opts());
      expect(outcomes(a).permit_old).toBe("warning");
      expect(a.message).toContain("VFS");
      expect(a.risk).toBe("medium");
    });

    it("another country's permit: says who can confirm it, and ignores a date it can't read", async () => {
      const a = await assess(
        { ...nullaOsta({ issuedOn: "05/01/2026", validMonths: 24 }), country: "sg" },
        opts(),
      );
      expect(outcomes(a).permit_check).toBe("could_not_check");
      expect(outcomes(a).permit_validity).toBeUndefined();
      expect(outcomes(a).permit_old).toBeUndefined();
    });
  });

  it("an unreadable photo says so and checks nothing", async () => {
    const a = await assess(reading({ legible: false }), opts());
    expect(a.risk).toBe("unknown");
    expect(ids(a)).toEqual({ readable: "could_not_check" });
  });

  it("answers in Bangla", async () => {
    const a = await assess(reading({ companies: [company()] }), { ...opts(), lang: "bn" });
    expect(a.message).toMatch(/[ঀ-৿]/);
  });

  it("matches official hosts exactly or as subdomains, never look-alikes", () => {
    expect(hostOf("https://www.bizfile.gov.sg/x")).toBe("bizfile.gov.sg");
    expect(isOfficialHost("bizfile.gov.sg", ["bizfile.gov.sg"])).toBe(true);
    expect(isOfficialHost("search.bizfile.gov.sg", ["bizfile.gov.sg"])).toBe(true);
    expect(isOfficialHost("bizfile.gov.sg.example.com", ["bizfile.gov.sg"])).toBe(false);
    expect(isOfficialHost("bizfile-gov.sg", ["bizfile.gov.sg"])).toBe(false);
  });
});

describe("attachments from the channels", () => {
  const bytes = new Uint8Array([1, 2, 3]);
  it("reads images and PDFs, and leaves voice notes and Word files out", async () => {
    const photo = readableFile({ type: "image", fetchData: async () => Buffer.from(bytes) });
    expect(photo?.mediaType).toBe("image/jpeg");
    expect(Array.from((await photo?.fetch()) ?? [])).toEqual([1, 2, 3]);
    expect(
      readableFile({ type: "file", mimeType: "application/pdf", data: Buffer.from(bytes) })?.mediaType,
    ).toBe("application/pdf");
    expect(
      readableFile({ type: "audio", mimeType: "audio/ogg", fetchData: async () => Buffer.from(bytes) }),
    ).toBe(undefined);
    expect(
      readableFile({
        type: "file",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        fetchData: async () => Buffer.from(bytes),
      }),
    ).toBe(undefined);
    expect(readableType("image/jpg")).toBe("image/jpeg");
    expect(readableType("IMAGE/PNG; charset=binary")).toBe("image/png");
  });

  it("a photo with a caption becomes a file with that text", () => {
    const msg = toIncoming("telegram", "u", [
      { text: "is this real?", attachments: [{ type: "image", fetchData: async () => Buffer.from(bytes) }] },
    ]);
    expect(msg.kind).toBe("file");
    expect(msg.text).toBe("is this real?");
    expect(
      toIncoming("whatsapp", "u", [{ text: "[Voice message]", attachments: [{ type: "audio" }] }]).kind,
    ).toBe("other");
  });
});

class FakeReader implements DocReader {
  calls = 0;
  private readonly result: DocReading | Error;
  constructor(result: DocReading | Error) {
    this.result = result;
  }
  async read() {
    this.calls++;
    if (this.result instanceof Error) throw this.result;
    return { reading: this.result, costUsd: 0.001 };
  }
}

describe("documents in the chat", () => {
  let kb: KnowledgeBase;
  let cleanupKb: () => Promise<void>;
  let database: Database;
  let store: MemoryStore;
  let n = 0;
  let user: string;

  beforeAll(async () => {
    const fixture = await makeKb();
    cleanupKb = fixture.cleanup;
    kb = await KnowledgeBase.build(fixture.dir);
    database = await memoryDb();
  });
  afterAll(async () => {
    await database.close();
    await cleanupKb();
  });
  beforeEach(async () => {
    store = new MemoryStore(database.db);
    user = `doc-user-${++n}`;
    await askedForEnglish(store, user); // Bangla is the default; these tests read the English texts
  });

  const file = (size?: number): IncomingFile => ({
    mediaType: "image/png",
    ...(size !== undefined ? { size } : {}),
    fetch: async () => new Uint8Array([1, 2, 3]),
  });

  function chat({ files = true, maxBytes = 1024, answerer = new StandInAnswerer() } = {}) {
    const guard = new Guard(database.db);
    return new Conversation({
      kb: () => kb,
      store,
      guard,
      answerer,
      contextTokenBudget: 3000,
      ...(files ? { files: { maxBytes } } : {}),
    });
  }

  it("a photo is part of the message: the answerer gets the file with the caption, and only a note is kept", async () => {
    const answerer = new StandInAnswerer("It is an offer from DBS Bank for a cleaner's job.");
    const reply = await chat({ answerer }).handle({
      channel: "telegram",
      userKey: user,
      kind: "file",
      file: file(),
      text: "is this real?",
    });
    expect(reply?.text).toBe("It is an offer from DBS Bank for a cleaner's job.");
    expect(answerer.inputs).toHaveLength(1);
    const input = answerer.inputs[0];
    expect(input?.text).toBe("is this real?");
    expect(input?.file?.mediaType).toBe("image/png");
    expect([...(input?.file?.data ?? [])]).toEqual([1, 2, 3]);
    const turns = await store.recentTurns(user, 10);
    expect(turns.map((t) => t.text)).toEqual([
      "[Sent a photo] is this real?",
      "It is an offer from DBS Bank for a cleaner's job.",
    ]);
  });

  it("a PDF without a caption goes to the answerer too, noted as a PDF", async () => {
    const answerer = new StandInAnswerer();
    await chat({ answerer }).handle({
      channel: "whatsapp",
      userKey: user,
      kind: "file",
      file: { mediaType: "application/pdf", fetch: async () => new Uint8Array([9]) },
    });
    expect(answerer.inputs[0]?.text).toBe("");
    expect(answerer.inputs[0]?.file?.mediaType).toBe("application/pdf");
    expect((await store.recentTurns(user, 10))[0]?.text).toBe("[Sent a PDF]");
  });

  it("a passport number in the caption is removed before the answerer sees it", async () => {
    const answerer = new StandInAnswerer();
    const reply = await chat({ answerer }).handle({
      channel: "telegram",
      userKey: user,
      kind: "file",
      file: file(),
      text: "my passport A01234567, is this visa ok?",
    });
    expect(answerer.inputs[0]?.text).not.toContain("A01234567");
    expect(reply?.text).toContain(MESSAGES.en.personalRemoved);
    expect(JSON.stringify(await store.recentTurns(user, 10))).not.toContain("A01234567");
  });

  it("refuses a file over the size limit without downloading it or asking the AI", async () => {
    const answerer = new StandInAnswerer();
    let fetched = false;
    const reply = await chat({ answerer, maxBytes: 100 }).handle({
      channel: "telegram",
      userKey: user,
      kind: "file",
      file: {
        mediaType: "image/png",
        size: 5000,
        fetch: async () => {
          fetched = true;
          return new Uint8Array(5000);
        },
      },
    });
    expect(fetched).toBe(false);
    expect(answerer.inputs).toHaveLength(0);
    expect(reply?.text).toMatch(/too large/);
  });

  it("says so when the file can't be downloaded", async () => {
    const answerer = new StandInAnswerer();
    const reply = await chat({ answerer }).handle({
      channel: "telegram",
      userKey: user,
      kind: "file",
      file: {
        mediaType: "image/png",
        fetch: async () => {
          throw new Error("gone");
        },
      },
    });
    expect(answerer.inputs).toHaveLength(0);
    expect(reply?.text).toBe(MESSAGES.en.fileFailed);
  });

  it("without file reading, a photo gets the old 'send text' reply", async () => {
    const reply = await chat({ files: false }).handle({
      channel: "telegram",
      userKey: user,
      kind: "file",
      file: file(),
    });
    expect(reply?.text).toContain(MESSAGES.en.sendText);
    expect(reply?.text).not.toContain("PDF");
  });

  it("with file reading, a sticker is told photos and PDFs work", async () => {
    const reply = await chat().handle({ channel: "telegram", userKey: user, kind: "other" });
    expect(reply?.text).toContain(MESSAGES.en.sendTextOrFile);
  });
});

describe("POST /api/v1/document", () => {
  const KEY = "doc-key";
  function api(reader?: DocReader) {
    const a = new Hono();
    registerVerifyApi(a, {
      verifier: verifier(),
      catalog: CATALOG,
      keys: [{ name: "tester", hash: hashKey(KEY) }],
      perMinute: 30,
      perDay: 1000,
      ...(reader ? { docs: { reader, maxBytes: 1024 } } : {}),
    });
    return a;
  }
  const auth = { Authorization: `Bearer ${KEY}` };
  const planted = reading({
    kind: "job_offer",
    companies: [company()],
    signs: [{ code: "names_do_not_match", detail: "Mr. Karim on page 2" }],
  });

  it("takes base64 JSON and returns the reading without the model's notes", async () => {
    const res = await api(new FakeReader(planted)).request("/api/v1/document", {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ file: Buffer.from("png").toString("base64"), mediaType: "image/png" }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.risk).toBe("high");
    expect(JSON.stringify(body)).not.toContain("Karim");
    expect((body.reading as DocReading).signs).toEqual([{ code: "names_do_not_match" }]);
  });

  it("takes a multipart upload", async () => {
    const form = new FormData();
    form.append("file", new File([new Uint8Array([1, 2])], "offer.pdf", { type: "application/pdf" }));
    form.append("country", "singapore");
    const res = await api(new FakeReader(reading({ country: "", companies: [company()] }))).request(
      "/api/v1/document",
      { method: "POST", headers: auth, body: form },
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { country?: { id: string }; risk: string };
    expect(body.country?.id).toBe("sg");
    expect(body.risk).toBe("low");
  });

  it("refuses other file types, oversize files, and answers 503 when reading is off", async () => {
    const send = (a: Hono, mediaType: string, bytes = 3) =>
      a.request("/api/v1/document", {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ file: Buffer.alloc(bytes).toString("base64"), mediaType }),
      });
    expect((await send(api(new FakeReader(planted)), "application/msword")).status).toBe(415);
    expect((await send(api(new FakeReader(planted)), "image/png", 5000)).status).toBe(413);
    expect((await send(api(), "image/png")).status).toBe(503);
  });

  it("needs a key", async () => {
    const res = await api(new FakeReader(planted)).request("/api/v1/document", { method: "POST" });
    expect(res.status).toBe(401);
  });
});
