import { readFileSync } from "node:fs";
import { Hono } from "hono";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { hashKey, registerVerifyApi } from "../../../src/checks/api/company-api.ts";
import { CheckFlow } from "../../../src/checks/chat/company-flow.ts";
import { CATALOG as REAL_CATALOG } from "../../../src/checks/company/catalog.ts";
import type { CountryCatalogEntry } from "../../../src/checks/company/catalog-types.ts";
import { findNumber } from "../../../src/checks/company/core/ids.ts";
import { createVerifier } from "../../../src/checks/company/index.ts";
import { assess } from "../../../src/checks/documents/assess.ts";
import {
  compareWithExpected,
  EVIDENCE_ASK,
  EVIDENCE_TTL_MS,
  evidenceState,
  issueToken,
  openEvidence,
  readToken,
} from "../../../src/checks/documents/evidence.ts";
import { DocFlow, type IncomingFile } from "../../../src/checks/documents/flow.ts";
import type { DocReader, DocReading } from "../../../src/checks/documents/reader.ts";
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

const CATALOG: CountryCatalogEntry[] = [
  {
    id: "sg",
    name: { en: "Singapore", bn: "সিঙ্গাপুর" },
    aliases: ["singapore"],
    mode: "automatic",
    evidence: "test",
    checkedOn: "2026-12-05",
  },
  {
    id: "sa",
    name: { en: "Saudi Arabia", bn: "সৌদি আরব" },
    aliases: ["saudi arabia", "saudi", "সৌদি"],
    guide: "saudi-arabia",
    mode: "guided",
    // The real Saudi number format (unified or CR number, 10 digits).
    companyNumbers: REAL_CATALOG.find((c) => c.id === "sa")?.companyNumbers ?? [],
    official: [
      {
        authority: { en: "ZATCA VAT check", bn: "ZATCA ভ্যাট যাচাই" },
        url: "https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx",
        steps: { en: ["Choose CR National Number"], bn: ["CR National Number বেছে নিন"] },
        goodResult: { en: "Registered with VAT: Yes", bn: "Registered with VAT: Yes" },
        whyManual: { en: "reCAPTCHA", bn: "reCAPTCHA" },
      },
      {
        authority: { en: "KSA Visa: Track Application", bn: "KSA Visa: Track Application" },
        url: "https://ksavisa.sa/track-application",
        steps: { en: ["Type the visa number"], bn: ["ভিসা নম্বর লিখুন"] },
        goodResult: { en: "A work visa", bn: "কাজের ভিসা" },
        whyManual: { en: "CAPTCHA", bn: "CAPTCHA" },
      },
      {
        authority: { en: "CR certificate QR code", bn: "CR সনদের QR কোড" },
        hosts: ["gov.sa", "business.sa"],
        steps: { en: ["Scan the QR code"], bn: ["QR কোড স্ক্যান করুন"] },
        goodResult: { en: "Active", bn: "Active" },
        whyManual: { en: "Nafath login", bn: "নাফাথ লগইন" },
      },
    ],
    evidence: "test",
    checkedOn: "2026-12-05",
  },
];

const verifier = () =>
  createVerifier({
    fetchFn: async () => new Response(dbs, { headers: { "Content-Type": "application/json" } }),
  });

function reading(over: Partial<DocReading> = {}): DocReading {
  return {
    kind: "registry_result",
    legible: true,
    country: "sa",
    websiteShown: "https://qr.mc.gov.sa/cr/7001234567",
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
  name: "Al Noor Cleaning Services LLC",
  nameLocal: "",
  nameLatin: "",
  number: "1010123456",
  numberLabel: "CR No.",
  status: "Active",
  statusMeaning: "active",
  expiry: "",
  city: "Riyadh",
  issuer: "",
  role: "employer",
  ...over,
});
const ids = (a: { checks: { id: string; outcome: string }[] }) =>
  Object.fromEntries(a.checks.map((c) => [c.id, c.outcome]));
const opts = () => ({ service: verifier(), catalog: CATALOG, lang: "en" as const });

describe("a Dubai trade licence number in the chat", () => {
  const formats = REAL_CATALOG.find((c) => c.id === "ae")?.companyNumbers ?? [];
  it("is taken after a colon, after licence or number, or on its own; never from inside a name", () => {
    expect(findNumber("Check this UAE company: 107585", formats)).toBe("107585");
    expect(findNumber("check company dubai licence 543667", formats)).toBe("543667");
    expect(findNumber("1455636", formats)).toBe("1455636");
    expect(findNumber("Check this UAE company: Star 2000 General Trading", formats)).toBeUndefined();
    expect(findNumber("Check this UAE company: 1234", formats)).toBeUndefined();
    expect(findNumber("Check this UAE company: 12345678", formats)).toBeUndefined();
  });
});

describe("Kuwait's CR number in the chat", () => {
  const formats = REAL_CATALOG.find((c) => c.id === "kw")?.companyNumbers ?? [];
  it("is taken after a colon, after CR or number, or on its own; never from inside a name", () => {
    expect(findNumber("Check this Kuwait company: 26066", formats)).toBe("26066");
    expect(findNumber("check company kuwait CR 36025", formats)).toBe("36025");
    expect(findNumber("26066", formats)).toBe("26066");
    expect(findNumber("নম্বর ২৬০৬৬", formats)).toBe("26066");
    expect(findNumber("Check this Kuwait company: Al Sayer 2000", formats)).toBeUndefined();
    expect(findNumber("check company kuwait", formats)).toBeUndefined();
    expect(findNumber("Check this Kuwait company: 1234567", formats)).toBeUndefined();
  });
});

describe("South Korea's business registration number", () => {
  const formats = REAL_CATALOG.find((c) => c.id === "kr")?.companyNumbers ?? [];
  it("is taken as printed (3-2-5) or run together, and only with a right check digit", () => {
    expect(findNumber("Check this Korea company: 124-81-00998", formats)).toBe("1248100998");
    expect(findNumber("1248100998", formats)).toBe("1248100998");
    expect(findNumber("Check this Korea company: 124-81-00997", formats)).toBeUndefined();
    expect(findNumber("my phone 01712345678", formats)).toBeUndefined();
  });

  it("reads a Hometax screenshot: the same number, still in business", async () => {
    const shot = reading({
      country: "kr",
      websiteShown: "hometax.go.kr",
      companies: [
        company({
          name: "",
          number: "124-81-00998",
          status: "부가가치세 일반과세자",
          statusMeaning: "active",
        }),
      ],
    });
    const a = await assess(shot, {
      ...opts(),
      catalog: REAL_CATALOG,
      expected: { country: "kr", number: "1248100998" },
    });
    expect(ids(a)).toMatchObject({ official_site: "ok", status: "ok", same_company: "ok" });
  });
});

describe("evidence tokens", () => {
  const secret = "s3cret";
  it("round-trips, and refuses a changed or expired token", () => {
    const t0 = Date.parse("2026-12-05T10:00:00Z");
    const { token, expiresAt } = issueToken(secret, { country: "sa", number: "1010123456" }, t0);
    expect(expiresAt).toBe("2026-12-06T10:00:00.000Z");
    expect(readToken(secret, token, t0 + 1000)).toEqual({
      ok: true,
      expected: { country: "sa", number: "1010123456" },
    });
    const [body, mac] = token.split(".");
    const forged = `${Buffer.from(JSON.stringify({ v: 1, country: "sa", number: "999", exp: t0 + 9e9 })).toString("base64url")}.${mac}`;
    expect(readToken(secret, forged, t0)).toEqual({ ok: false, reason: "invalid" });
    expect(readToken("other", token, t0)).toEqual({ ok: false, reason: "invalid" });
    expect(readToken(secret, `${body}`, t0)).toEqual({ ok: false, reason: "invalid" });
    expect(readToken(secret, token, t0 + EVIDENCE_TTL_MS + 1)).toEqual({ ok: false, reason: "expired" });
  });

  it("chat sessions expire after 24 hours", () => {
    const state = evidenceState({ country: "sa", name: "Al Noor" }, "bn", 1000);
    expect(openEvidence(state, 2000)).toEqual({ country: "sa", name: "Al Noor" });
    expect(openEvidence(state, 1000 + EVIDENCE_TTL_MS + 1)).toBeUndefined();
    expect(openEvidence({ step: "number", at: 1000 }, 2000)).toBeUndefined();
  });
});

describe("comparing a screenshot with the company asked about", () => {
  it("numbers decide, ignoring spaces and dashes", () => {
    expect(
      compareWithExpected({ country: "sa", number: "1010-123 456" }, { number: "1010123456" }).outcome,
    ).toBe("same_number");
    expect(
      compareWithExpected({ country: "sa", number: "1010123456" }, { number: "1010999999" }).outcome,
    ).toBe("different_number");
  });
  it("falls back to names, and won't compare across alphabets", () => {
    const asked = { country: "sa", name: "Al Noor Cleaning Services" };
    expect(compareWithExpected(asked, { name: "AL NOOR CLEANING SERVICES" }).outcome).toBe("same_name");
    expect(compareWithExpected(asked, { name: "Golden Sands Trading" }).outcome).toBe("different_name");
    expect(compareWithExpected(asked, { nameLocal: "مؤسسة النور للتنظيف" }).outcome).toBe("not_comparable");
    expect(compareWithExpected(asked, {}).outcome).toBe("nothing_shown");
    expect(compareWithExpected({ country: "sa" }, { name: "X" }).outcome).toBe("nothing_asked");
  });
  it("compares across alphabets through the reader's Latin spelling", () => {
    const asked = { country: "sa", name: "Almarai" };
    const local = "شركة المراعي";
    for (const read of ["Almarai Company", "Al-Marai Co.", "Sharikat Al Marai", "ALMARAI"]) {
      expect(compareWithExpected(asked, { nameLocal: local, nameLatin: read })).toEqual({
        outcome: "same_name_read",
        shown: local,
        read,
      });
    }
    expect(
      compareWithExpected(asked, {
        nameLocal: "شركة رابغ للتكرير والبتروكيماويات",
        nameLatin: "Rabigh Refining and Petrochemical Company",
      }).outcome,
    ).toBe("different_name");
    // No Latin spelling given: still left to the person.
    expect(compareWithExpected(asked, { nameLocal: local }).outcome).toBe("not_comparable");
  });
});

describe("assess with an evidence session", () => {
  it("a job offer in a country only a person can search opens a session and asks for a screenshot", async () => {
    const a = await assess(reading({ kind: "job_offer", websiteShown: "", companies: [company()] }), opts());
    expect(a.registry?.verdict).toBe("needs_your_step");
    expect(a.evidence).toEqual({
      country: "sa",
      name: "Al Noor Cleaning Services LLC",
      number: "1010123456",
    });
    expect(a.message).toContain(EVIDENCE_ASK.en);
  });

  it("the person's own screenshot: official site, active, same company → no second lookup, low risk", async () => {
    const a = await assess(reading({ companies: [company()] }), {
      ...opts(),
      expected: { country: "sa", number: "1010123456" },
    });
    expect(ids(a)).toEqual({ official_site: "ok", status: "ok", same_company: "ok" });
    expect(a.registry).toBeUndefined();
    expect(a.comparison).toBe("same_number");
    expect(a.risk).toBe("low");
    expect(a.message).not.toContain(EVIDENCE_ASK.en);
  });

  it("a visa-tracker screenshot (ksavisa.sa) answers the session instead of asking again", async () => {
    const a = await assess(
      reading({ kind: "visa", websiteShown: "ksavisa.sa/track-application", companies: [company()] }),
      { ...opts(), expected: { country: "sa", number: "1010123456" } },
    );
    expect(a.registry).toBeUndefined();
    expect(a.evidence).toBeUndefined();
    expect(ids(a)).toMatchObject({ official_site: "ok", same_company: "ok" });
    expect(a.message).not.toContain(EVIDENCE_ASK.en);
  });

  it("an unclear status gets the good result of the check whose page it is (tax check vs visa check)", async () => {
    const unclear = company({ status: "Validated successfully", statusMeaning: "unknown" });
    const tax = await assess(
      reading({
        websiteShown: "https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx",
        companies: [unclear],
      }),
      opts(),
    );
    expect(ids(tax).official_site).toBe("ok");
    expect(tax.message).toContain("Registered with VAT: Yes");
    const visa = await assess(
      reading({ websiteShown: "https://ksavisa.sa/track-application", companies: [unclear] }),
      opts(),
    );
    expect(visa.message).toContain("A work visa");
    expect(visa.message).not.toContain("Registered with VAT");
  });

  it("a QR page on any .gov.sa address is official; a look-alike is not", async () => {
    const ok = await assess(
      reading({ websiteShown: "https://verify.saudibusiness.gov.sa/x", companies: [company()] }),
      opts(),
    );
    expect(ids(ok).official_site).toBe("ok");
    const fake = await assess(
      reading({ websiteShown: "https://mc-gov-sa.com/cr", companies: [company()] }),
      opts(),
    );
    expect(ids(fake).official_site).toBe("red_flag");
  });

  it("a screenshot of a different company is a red flag", async () => {
    const a = await assess(reading({ companies: [company({ number: "2050777777" })] }), {
      ...opts(),
      expected: { country: "sa", number: "1010123456" },
    });
    expect(ids(a).same_company).toBe("red_flag");
    expect(a.risk).toBe("high");
  });

  it("an Arabic-only screenshot against a Latin name asks the person to compare", async () => {
    const a = await assess(
      reading({ companies: [company({ name: "", number: "", nameLocal: "مؤسسة النور" })] }),
      {
        ...opts(),
        expected: { country: "sa", name: "Al Noor Cleaning Services LLC" },
      },
    );
    expect(ids(a).same_company).toBe("warning");
    expect(a.message).toContain("Al Noor Cleaning Services LLC");
  });

  it("an Arabic-only ZATCA screenshot matches a Latin name through its Latin spelling", async () => {
    const a = await assess(
      reading({
        websiteShown: "zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx",
        companies: [
          company({
            name: "",
            nameLocal: "شركة المراعي",
            nameLatin: "Almarai Company",
            number: "",
            status: "Yes",
          }),
        ],
      }),
      { ...opts(), expected: { country: "sa", name: "Almarai" } },
    );
    expect(ids(a)).toEqual({ official_site: "ok", status: "ok", same_company: "ok" });
    expect(a.comparison).toBe("same_name_read");
    expect(a.message).toContain('reads "Almarai Company"');
  });

  it("a ZATCA error page asks for a new search: no ✅, no comparison, the session stays open", async () => {
    const zatca = "zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx";
    // Even if the reader still copied the number typed in the search box, it must not count as a match.
    const typed = company({ name: "", number: "7001486898", status: "", statusMeaning: "unknown" });
    const a = await assess(reading({ websiteShown: zatca, pageResult: "error", companies: [typed] }), {
      ...opts(),
      expected: { country: "sa", number: "7001486898" },
    });
    expect(ids(a)).toEqual({ search_result: "could_not_check" });
    expect(a.risk).toBe("unknown");
    expect(a.comparison).toBeUndefined();
    expect(a.message).toContain("The search didn't work");
    expect(a.message).toContain("https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx");
    expect(a.message).not.toContain("same company");

    const form = await assess(reading({ websiteShown: zatca, pageResult: "form_only", companies: [typed] }), {
      ...opts(),
      expected: { country: "sa", number: "7001486898" },
    });
    expect(ids(form)).toEqual({ search_result: "could_not_check" });
    expect(form.message).toContain("only the search form");

    // An error page on a look-alike site is still a red flag.
    const fake = await assess(
      reading({ websiteShown: "zatca-gov-sa.com/lookup", pageResult: "error", companies: [] }),
      { ...opts(), expected: { country: "sa", number: "7001486898" } },
    );
    expect(ids(fake)).toEqual({ official_site: "red_flag", search_result: "could_not_check" });
  });

  it("no record found: says so with what a good result looks like, and doesn't compare", async () => {
    const a = await assess(
      reading({
        websiteShown: "zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx",
        pageResult: "no_record",
        companies: [],
      }),
      { ...opts(), expected: { country: "sa", number: "7001486898" } },
    );
    expect(ids(a)).toEqual({ official_site: "ok", status: "warning" });
    expect(a.message).toContain("The register found nothing for this search.");
    expect(a.message).toContain("a good result is: Registered with VAT: Yes");
    expect(a.comparison).toBeUndefined();
  });

  it("a search-engine screenshot sent for the session says it isn't the register, and keeps the session", async () => {
    const google = reading({
      kind: "other",
      websiteShown: "google.com/search?q=almarai",
      companies: [company({ name: "Almarai", number: "", status: "", statusMeaning: "unknown" })],
    });
    const a = await assess(google, { ...opts(), expected: { country: "sa", name: "Almarai" } });
    expect(ids(a)).toEqual({ official_site: "warning" });
    expect(a.message).toContain("google.com, which is not the official register");
    expect(a.message).toContain("zatca.gov.sa");
    expect(a.comparison).toBeUndefined();
    const noAddress = await assess(
      { ...google, websiteShown: "" },
      { ...opts(), expected: { country: "sa", name: "Almarai" } },
    );
    expect(noAddress.message).toContain("isn't a result page of the official register");
    // Without an open session, an ordinary document is left as it was.
    expect(ids(await assess(google, opts()))).toEqual({});
  });

  it("UAE: from a list of licences, the row asked about is chosen; a shared number needs the name", async () => {
    // Invest in Dubai's list for "107585", as seen on 7 Dec 2026.
    const row = (name: string, number: string, issuer: string, status = "Active") =>
      company({ name, number, issuer, status, statusMeaning: status === "Active" ? "active" : "closed" });
    const fourProvinces = row("The Four Provinces FZ-LLC", "107585", "Dubai Development Authority - DDA");
    const bank = row("EMIRATES ISLAMIC BANK P.J.S.C.", "107585", "Department of Economy and Tourism - DET");
    const other = row(
      "ALEXANDER DMITRIEV [DXB/V17585]",
      "1402774",
      "Department of Economy and Tourism - DET",
    );
    const list = (...companies: DocReading["companies"]) =>
      reading({ country: "ae", websiteShown: "app.invest.dubai.ae/search-license", companies });
    const uae = { ...opts(), catalog: REAL_CATALOG };

    // Only the number was asked about: both licences with it are named, with who issued them.
    const numberOnly = await assess(list(fourProvinces, bank, other), {
      ...uae,
      expected: { country: "ae", number: "107585" },
    });
    expect(ids(numberOnly).same_company).toBe("warning");
    expect(numberOnly.message).toContain("Several licences on this page have this number");
    expect(numberOnly.message).toContain("The Four Provinces FZ-LLC (Dubai Development Authority - DDA)");
    expect(numberOnly.message).toContain(
      "EMIRATES ISLAMIC BANK P.J.S.C. (Department of Economy and Tourism - DET)",
    );
    // No one row is "the" company: no ✅ for the first row's status, and only the shared number on top.
    expect(ids(numberOnly).status).toBeUndefined();
    expect(numberOnly.company).toEqual({ number: "107585" });
    expect(numberOnly.message).not.toContain("shows the company as active");

    // The name was asked too: that row is the one checked, even though it isn't first.
    const byName = await assess(list(fourProvinces, bank, other), {
      ...uae,
      expected: { country: "ae", number: "107585", name: "Emirates Islamic Bank" },
    });
    expect(ids(byName)).toMatchObject({ same_company: "ok", status: "ok" });
    expect(byName.company?.name).toBe("EMIRATES ISLAMIC BANK P.J.S.C.");

    // A name that is on no row with the number: a red flag.
    const wrong = await assess(list(fourProvinces, bank), {
      ...uae,
      expected: { country: "ae", number: "107585", name: "Dubai Islamic Bank" },
    });
    expect(ids(wrong).same_company).toBe("red_flag");

    // One row with the number and no name asked: the person is shown the name and authority to check.
    const single = await assess(list(fourProvinces), {
      ...uae,
      expected: { country: "ae", number: "107585" },
    });
    expect(ids(single).same_company).toBe("warning");
    expect(single.message).toContain('"The Four Provinces FZ-LLC (Dubai Development Authority - DDA)"');

    // Elsewhere a number match is still enough.
    const saudi = await assess(reading({ companies: [company()] }), {
      ...uae,
      expected: { country: "sa", number: "1010123456" },
    });
    expect(ids(saudi).same_company).toBe("ok");
  });

  it("where the bot can search, a screenshot is double-checked in the register", async () => {
    const a = await assess(
      reading({
        country: "sg",
        websiteShown: "bizfile.gov.sg",
        companies: [company({ name: "DBS BANK LTD.", number: "196800306E" })],
      }),
      { ...opts(), expected: { country: "sg", number: "196800306E" } },
    );
    expect(a.registry?.verdict).toBe("found_active");
    expect(ids(a)).toMatchObject({ same_company: "ok", registry: "ok" });
  });
});

describe("the whole workflow in the chat", () => {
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
    user = `evidence-user-${++n}`;
    await askedForEnglish(store, user); // Bangla is the default; these tests read the English texts
  });

  class Reader implements DocReader {
    next: DocReading = reading();
    async read() {
      return { reading: this.next, costUsd: 0 };
    }
  }
  const file: IncomingFile = { mediaType: "image/png", fetch: async () => new Uint8Array([1]) };

  function chat(reader: Reader) {
    const guard = new Guard(database.db);
    const v = verifier();
    return new Conversation({
      kb: () => kb,
      store,
      guard,
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({ verifier: v, store, guard, catalog: CATALOG, readsScreenshots: true }),
      docFlow: new DocFlow({ reader, verifier: v, catalog: CATALOG, guard, maxBytes: 1024 }),
    });
  }
  const say = (c: Conversation, text: string) =>
    c.handle({ channel: "telegram", userKey: user, kind: "text", text });
  const send = (c: Conversation) => c.handle({ channel: "telegram", userKey: user, kind: "file", file });
  const state = async () => (await store.touch(user)).user.checkFlow;

  it("check company → Saudi → official steps; screenshot → same company, active; session closed", async () => {
    const reader = new Reader();
    const c = chat(reader);
    const first = await say(c, "check company");
    expect(first?.text).toContain("Saudi Arabia");
    const steps = await say(c, "Saudi");
    expect(steps?.text).toContain("ksavisa.sa");
    expect(steps?.text).toContain(EVIDENCE_ASK.en);
    expect(openEvidence(await state())).toEqual({ country: "sa" });

    // An ordinary question in between doesn't end the session.
    await say(c, "what is the medical test cost?");
    expect(openEvidence(await state())).toEqual({ country: "sa" });

    reader.next = reading({ companies: [company()] });
    const answer = await send(c);
    expect(answer?.text).toContain("mc.gov.sa");
    expect(answer?.text).not.toContain("Only a person can search");
    expect(await state()).toBeNull();
  });

  it("'Check this Saudi company: <unified number>' keeps the number and compares the screenshot with it", async () => {
    const reader = new Reader();
    const c = chat(reader);
    // 10 digits, like an NID: kept because it starts a Saudi check, never masked away.
    const steps = await say(c, "Check this Saudi company: 7001234567");
    expect(steps?.text).toContain("**7001234567**");
    expect(openEvidence(await state())).toEqual({ country: "sa", number: "7001234567" });

    reader.next = reading({ companies: [company({ number: "7009999999", name: "Other Co" })] });
    const shot = await send(c);
    expect(shot?.text).toContain("🚩");
    expect(shot?.text).toContain("7009999999");
  });

  it("a name after the colon is the company to compare; a bare number later is added to the session", async () => {
    const reader = new Reader();
    const c = chat(reader);
    const steps = await say(c, "check company saudi: Al Faisal Trading");
    expect(steps?.text).toContain("**Al Faisal Trading**");
    expect(openEvidence(await state())).toEqual({ country: "sa", name: "Al Faisal Trading" });

    user = `${user}-b`;
    await askedForEnglish(store, user);
    const plain = await say(c, "check company saudi");
    expect(plain?.text).toContain("unified number (10 digits starting with 7)");
    const noted = await say(c, "1010123456");
    expect(noted?.text).toContain("Noted: **1010123456**");
    expect(openEvidence(await state())).toEqual({ country: "sa", number: "1010123456" });

    reader.next = reading({ companies: [company()] });
    const shot = await send(c);
    expect(shot?.text).not.toContain("🚩");
    expect(await state()).toBeNull();
  });

  it("Italy (no number format): the bot asks for the name, keeps it, and picks that row from a list", async () => {
    const italy = REAL_CATALOG.find((e) => e.id === "it");
    if (!italy) throw new Error("no Italy in the catalogue");
    const reader = new Reader();
    const guard = new Guard(database.db);
    const v = verifier();
    const c = new Conversation({
      kb: () => kb,
      store,
      guard,
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({
        verifier: v,
        store,
        guard,
        catalog: [...CATALOG, italy],
        readsScreenshots: true,
      }),
      docFlow: new DocFlow({ reader, verifier: v, catalog: [...CATALOG, italy], guard, maxBytes: 1024 }),
    });
    // 12 Dec 2026: "heck company oman" went to the guide answerer; a one-letter slip still starts the check.
    const steps = await say(c, "heck company italy");
    expect(steps?.text).toContain("registroimprese.it");
    expect(steps?.text).toContain("Send me the company's name now");
    // "ok" is not a name.
    await say(c, "ok");
    expect(openEvidence(await state())).toEqual({ country: "it" });
    const noted = await say(c, "Fincantieri S.p.A.");
    expect(noted?.text).toContain("Noted: **Fincantieri S.p.A.**");
    expect(openEvidence(await state())).toEqual({ country: "it", name: "Fincantieri S.p.A." });
    // A second short message is not taken as the name again.
    expect(
      await c.handle({ channel: "telegram", userKey: user, kind: "text", text: "Cantieri Navali" }),
    ).not.toMatchObject({
      text: expect.stringContaining("Noted"),
    });

    const row = (name: string, city: string) =>
      company({ name, number: "", status: "Registrata", statusMeaning: "active", city, role: "other" });
    reader.next = reading({
      country: "it",
      websiteShown: "registroimprese.it",
      companies: [row("Fin.Cantieri S.R.L.", "Forli"), row("Fincantieri S.P.A.", "Trieste")],
    });
    const shot = await send(c);
    expect(shot?.text).toContain("Fincantieri S.P.A.");
    expect(shot?.text).not.toContain("Fin.Cantieri S.R.L.");
    expect(shot?.text).toContain("It is the same company you asked about.");
  });

  it("Bahrain: a list of branches, then the branch number, then the same screenshot: that branch is judged", async () => {
    const bahrain = REAL_CATALOG.find((e) => e.id === "bh");
    if (!bahrain) throw new Error("no Bahrain in the catalogue");
    const reader = new Reader();
    const guard = new Guard(database.db);
    const v = verifier();
    const catalog = [...CATALOG, bahrain];
    const c = new Conversation({
      kb: () => kb,
      store,
      guard,
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({ verifier: v, store, guard, catalog, readsScreenshots: true }),
      docFlow: new DocFlow({ reader, verifier: v, catalog, guard, maxBytes: 1024 }),
    });
    await say(c, "check company bahrain");
    expect((await say(c, "Batelco"))?.text).toContain("Noted: **Batelco**");
    const batelco = (n: string, status: string, statusMeaning: "active" | "closed", expiry: string) =>
      company({
        name: "BAHRAIN TELECOMMUNICATION CO. B.S.C. (BATELCO)",
        number: n,
        status,
        statusMeaning,
        expiry,
        city: "",
      });
    const list = reading({
      country: "bh",
      websiteShown: "https://www.sijilat.bh/public-search-cr/search-cr-2.aspx",
      companies: [
        company({ name: "BEYON B.S.C", number: "11700-1", status: "ACTIVE", city: "" }),
        batelco("11700-2", "DELETED WITH PAYMENT", "closed", "2024-04-06"),
        batelco("11700-3", "ACTIVE", "active", "2028-04-06"),
      ],
    });
    reader.next = list;
    const first = await send(c);
    expect(first?.text).toContain("I haven't judged any of them");
    expect(first?.text).toContain("Send me that number");
    expect(first?.text).not.toContain("BEYON");
    // The session stays open; a Bangladeshi phone number is not taken as the register number.
    expect((await say(c, "01712345678"))?.text ?? "").not.toContain("Noted");
    expect((await say(c, "11700-3"))?.text).toContain("Noted: **11700-3**");
    expect(openEvidence(await state())).toEqual({ country: "bh", name: "Batelco", number: "11700-3" });
    reader.next = list;
    const second = await send(c);
    expect(second?.text).not.toContain("I haven't judged");
    expect(second?.text).toContain("11700-3");
    expect(second?.text).not.toContain("🚩");
  });

  it("outside a Saudi check, a bare 10-digit number is still removed as a possible NID", async () => {
    const c = chat(new Reader());
    const r = await say(c, "1010123456");
    expect(r?.text ?? "").not.toContain("Noted");
    expect(await state()).toBeFalsy();
  });

  it("outside a company check, a job offer goes to the answering model, not to the register check", async () => {
    const reader = new Reader();
    let read = 0;
    reader.read = async () => {
      read++;
      return {
        reading: reading({ kind: "job_offer", websiteShown: "", companies: [company()] }),
        costUsd: 0,
      };
    };
    const answerer = new StandInAnswerer("An offer from Al Faisal Trading.");
    const guard = new Guard(database.db);
    const v = verifier();
    const c = new Conversation({
      kb: () => kb,
      store,
      guard,
      answerer,
      contextTokenBudget: 3000,
      files: { maxBytes: 1024 },
      checkFlow: new CheckFlow({ verifier: v, store, guard, catalog: CATALOG, readsScreenshots: true }),
      docFlow: new DocFlow({ reader, verifier: v, catalog: CATALOG, guard, maxBytes: 1024 }),
    });
    const offer = await send(c);
    expect(offer?.text).toBe("An offer from Al Faisal Trading.");
    expect(read).toBe(0);
    expect(answerer.inputs[0]?.file?.mediaType).toBe("image/png");
    expect(await state()).toBeFalsy();
  });
});

describe("the whole workflow through the API", () => {
  const KEY = "k";
  const auth = { Authorization: `Bearer ${KEY}` };
  const reader = new (class implements DocReader {
    next: DocReading = reading();
    async read() {
      return { reading: this.next, costUsd: 0 };
    }
  })();
  const a = new Hono();
  registerVerifyApi(a, {
    verifier: verifier(),
    catalog: CATALOG,
    keys: [{ name: "t", hash: hashKey(KEY) }],
    perMinute: 100,
    perDay: 1000,
    docs: { reader, maxBytes: 1024 },
    evidenceSecret: "secret",
  });
  const post = (path: string, body: unknown) =>
    a.request(path, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const png = Buffer.from([1, 2, 3]).toString("base64");

  it("verify → token; screenshot with the token → compared", async () => {
    const v = (await (await post("/api/v1/verify", { country: "sa", number: "1010123456" })).json()) as {
      verdict: string;
      evidence: { token: string; expiresAt: string };
    };
    expect(v.verdict).toBe("needs_your_step");
    expect(v.evidence.token).toMatch(/\./);

    reader.next = reading({ companies: [company()] });
    const res = await post("/api/v1/document", {
      file: png,
      mediaType: "image/png",
      evidenceToken: v.evidence.token,
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { comparison: string; risk: string; evidence?: unknown };
    expect(body.comparison).toBe("same_number");
    expect(body.risk).toBe("low");
    expect(body.evidence).toBeUndefined();
  });

  it("refuses a forged token", async () => {
    const res = await post("/api/v1/document", {
      file: png,
      mediaType: "image/png",
      evidenceToken: "abc.def",
    });
    expect(res.status).toBe(400);
  });

  it("a job offer in a person-only country returns a token too", async () => {
    reader.next = reading({ kind: "job_offer", websiteShown: "", companies: [company()] });
    const body = (await (await post("/api/v1/document", { file: png, mediaType: "image/png" })).json()) as {
      evidence?: { token: string };
    };
    expect(body.evidence?.token).toBeTruthy();
  });

  it("lists each register's barrier", async () => {
    const res = await a.request("/api/v1/countries", { headers: auth });
    const body = (await res.json()) as { countries: { id: string; access?: { barrier: string[] } }[] };
    expect(body.countries.find((c) => c.id === "sa")?.access?.barrier).toEqual([
      "login",
      "recaptcha_enterprise",
      "image_captcha",
    ]);
  });
});

describe("the real catalogue", () => {
  it("never sends people to a page that needs someone else's ID login (Saudi Commercial-data.aspx: Nafath)", async () => {
    const { CATALOG: REAL } = await import("../../../src/checks/company/catalog.ts");
    const urls = REAL.flatMap((e) => (e.official ?? []).flatMap((o) => (o.url ? [o.url] : [])));
    expect(urls.filter((u) => /Commercial-data\.aspx/i.test(u))).toEqual([]);
    // Abu Dhabi's Tahaqaq moved behind a UAE PASS login (5 Dec 2026).
    expect(urls.filter((u) => /tahaqaq/i.test(u))).toEqual([]);
    // Portugal's register blocks Bangladesh (home and 4G, 5 Dec 2026), and VIES's disclaimer allows only
    // businesses checking trading partners: no link to either.
    expect(urls.filter((u) => /conservatoria\.justica\.gov\.pt|taxation_customs\/vies/i.test(u))).toEqual([]);
    // Mauritius's search moved to mns.global; screenshots from there are official.
    const mu = REAL.find((e) => e.id === "mu");
    expect(mu?.official?.[0]?.hosts).toEqual(expect.arrayContaining(["mns.mu", "mns.global"]));
    const sa = REAL.find((e) => e.id === "sa");
    expect(sa?.official?.map((o) => (o.url ? new URL(o.url).hostname : "no link"))).toEqual([
      "zatca.gov.sa",
      "no link",
      "ksavisa.sa",
    ]);
    // A paper check has no link but still needs hosts, to recognise the page its QR code opens.
    expect(sa?.official?.[1]?.hosts).toContain("gov.sa");
  });
});

describe("a screenshot of a list of search results (WhatsApp tests, 12 Dec 2026)", () => {
  const real = { ...opts(), catalog: REAL_CATALOG, now: () => new Date("2026-12-12T00:00:00Z") };
  const row = (
    name: string,
    number: string,
    status: string,
    over: Partial<DocReading["companies"][number]> = {},
  ) => company({ name, number, status, statusMeaning: "unknown", city: "", role: "other", ...over });

  it("Italy: several companies and none asked about: none is judged, all are listed", async () => {
    const a = await assess(
      reading({
        country: "it",
        websiteShown: "registroimprese.it",
        companies: [
          row("Fin.Cantieri S.R.L.", "", "Registrata", { statusMeaning: "active" }),
          row("Fincantieri S.P.A.", "", "Registrata", { statusMeaning: "active", city: "Trieste" }),
        ],
      }),
      real,
    );
    expect(ids(a).status).toBeUndefined();
    expect(ids(a).same_company).toBe("warning");
    expect(a.message).toContain("Fin.Cantieri S.R.L.");
    expect(a.message).toContain("Fincantieri S.P.A.");
    expect(a.message).toContain("I can't tell which one is your employer");
    expect(a.company).toBeUndefined();
    expect(a.risk).toBe("medium");
  });

  it("Bahrain: branches of the CR asked about, with different statuses, are listed, not judged", async () => {
    const batelco = (n: string, status: string, expiry: string) =>
      row("BAHRAIN TELECOMMUNICATION CO. B.S.C. (BATELCO)", n, status, { expiry });
    const list = reading({
      country: "bh",
      websiteShown: "sijilat.bh/public-search-cr/search-cr-2.aspx",
      companies: [
        batelco("11700-2", "DELETED WITH PAYMENT", "2024-04-06"),
        batelco("11700-3", "ACTIVE", "2028-04-06"),
        batelco("11700-4", "DELETED WITH PAYMENT", "2020-04-06"),
      ],
    });
    const byBase = await assess(list, {
      ...real,
      expected: { country: "bh", number: "11700", name: "Batelco" },
    });
    expect(ids(byBase)).toMatchObject({ same_company: "warning" });
    expect(ids(byBase).status).toBeUndefined();
    expect(ids(byBase).expired).toBeUndefined();
    expect(byBase.message).toContain("11700-3, ACTIVE");
    expect(byBase.message).toContain("11700-2, DELETED WITH PAYMENT (expired 2024-04-06)");
    expect(byBase.risk).not.toBe("high");

    // The exact branch asked about: that one is judged.
    const exact = await assess(list, { ...real, expected: { country: "bh", number: "11700-3" } });
    expect(ids(exact)).toMatchObject({ same_company: "ok", status: "ok" });
    expect(exact.risk).toBe("low");
  });

  it("Mauritius: the same record twice counts as one company", async () => {
    const mcb = () => row("THE MAURITIUS COMMERCIAL BANK LIMITED", "C934", "LIVE");
    const a = await assess(
      reading({ country: "mu", websiteShown: "onlinesearch.mns.global", companies: [mcb(), mcb()] }),
      real,
    );
    expect(ids(a).status).toBe("ok");
    expect(a.company?.number).toBe("C934");
  });

  it("a name asked about that no row has: search again, nothing judged", async () => {
    const a = await assess(
      reading({
        country: "it",
        websiteShown: "registroimprese.it",
        companies: [
          row("Fin.Cantieri S.R.L.", "", "Registrata"),
          row("Cantieri Navali Srl", "", "Registrata"),
        ],
      }),
      { ...real, expected: { country: "it", name: "Fincantieri S.p.A." } },
    );
    expect(ids(a).same_company).toBe("warning");
    expect(a.message).toContain('None of the 2 companies on this page is "Fincantieri S.p.A."');
    expect(ids(a).status).toBeUndefined();
  });

  it("status words: EXISTING (Malaysia) and a translated 'active' count as active even when the reader said unknown", async () => {
    for (const [country, site, status] of [
      ["my", "ssm.com.my", "EXISTING"],
      ["om", "business.gov.om", "active"],
      ["om", "business.gov.om", "نشط"],
    ] as const) {
      const a = await assess(
        reading({ country, websiteShown: site, companies: [row("Some Company", "3813-K", status)] }),
        real,
      );
      expect(ids(a).status, `${country} ${status}`).toBe("ok");
    }
    const deleted = await assess(
      reading({
        country: "bh",
        websiteShown: "sijilat.bh",
        companies: [row("X", "1-2", "DELETED WITH PAYMENT")],
      }),
      real,
    );
    expect(ids(deleted).status).toBe("warning");
  });

  it("Russia: no status word and no end date is an active company", async () => {
    const a = await assess(
      reading({
        country: "ru",
        websiteShown: "egrul.nalog.ru/index.html",
        companies: [row('ПУБЛИЧНОЕ АКЦИОНЕРНОЕ ОБЩЕСТВО "СБЕРБАНК РОССИИ"', "1027700132195", "")],
      }),
      real,
    );
    expect(ids(a).status).toBe("ok");
    expect(a.message).toContain("No end date is shown");
    // Elsewhere a missing status is still "couldn't see".
    const it = await assess(
      reading({
        country: "it",
        websiteShown: "registroimprese.it",
        companies: [row("Fincantieri S.P.A.", "", "")],
      }),
      real,
    );
    expect(ids(it).status).toBe("warning");
  });
});
