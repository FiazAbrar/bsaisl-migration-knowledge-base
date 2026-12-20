/**
 * The advice in the checks' fixed text (21 Dec 2026): no generic morals, no bare "ask the embassy" or "contact BMET";
 * a how from the catalogue or the guides, or nothing. "Don't pay / don't hand over your passport" stays.
 */
import { describe, expect, it } from "vitest";
import { CheckFlow } from "../../src/checks/chat/company-flow.ts";
import { renderResult } from "../../src/checks/company/answer.ts";
import { CATALOG } from "../../src/checks/company/catalog.ts";
import { createVerifier } from "../../src/checks/company/index.ts";
import type { CheckResult } from "../../src/checks/company/types.ts";
import { assess } from "../../src/checks/documents/assess.ts";
import type { DocReading } from "../../src/checks/documents/reader.ts";
import { renderVisaResult } from "../../src/checks/visa/answer.ts";
import { BMET_COMPLAINT, findVisaCountry } from "../../src/checks/visa/catalog.ts";
import type { VisaCatalogEntry } from "../../src/checks/visa/catalog-types.ts";

const BARE = [
  /labour wing/i,
  /শ্রম উইং/,
  /take your time/i,
  /সময় নিন/,
  /with the issuer/i,
  /issuing office/i,
  /দূতাবাস বা যে অফিস/,
  /Contact BMET/i,
];
const noBareAdvice = (text: string) => {
  for (const re of BARE) expect(text).not.toMatch(re);
};

const service = createVerifier({
  fetchFn: async () => new Response("{}", { headers: { "Content-Type": "application/json" } }),
});

function reading(over: Partial<DocReading> = {}): DocReading {
  return {
    kind: "visa",
    legible: true,
    country: "sa",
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
const doc = (r: DocReading, lang: "en" | "bn" = "en") =>
  assess(r, { service, catalog: CATALOG, lang, now: () => new Date("2026-12-21T00:00:00Z") });
const textOf = (a: Awaited<ReturnType<typeof doc>>, id: string) =>
  a.checks.find((c) => c.id === id)?.text ?? "";

describe("document signs", () => {
  it("urgent pressure: the observation and BMET's free visa check (where, what to bring, time), no 'take your time'", async () => {
    for (const lang of ["en", "bn"] as const) {
      const a = await doc(reading({ signs: [{ code: "urgent_pressure", detail: "" }] }), lang);
      const t = textOf(a, "urgent_pressure");
      expect(t).toContain(lang === "en" ? "pay or decide fast" : "দ্রুত টাকা দিতে");
      expect(t).toContain(lang === "en" ? "89/2 Kakrail" : "৮৯/২ কাকরাইল");
      expect(t).toContain(lang === "en" ? "3 working days" : "৩ কর্মদিবস");
      noBareAdvice(a.message);
    }
  });

  it("looks edited: stays tentative, and names the official visa check from the catalogue", async () => {
    const sa = findVisaCountry("sa") as VisaCatalogEntry;
    const url = sa.checks.find((c) => c.url)?.url as string;
    for (const lang of ["en", "bn"] as const) {
      const a = await doc(reading({ signs: [{ code: "looks_edited", detail: "" }] }), lang);
      const t = textOf(a, "looks_edited");
      expect(t).toContain(lang === "en" ? "may have been changed" : "বদলানো হয়ে থাকতে পারে");
      expect(t).toContain(url);
      noBareAdvice(a.message);
    }
  });

  it("looks edited on a paper with no official check: the observation only", async () => {
    const a = await doc(
      reading({ kind: "job_offer", country: "", signs: [{ code: "looks_edited", detail: "" }] }),
    );
    expect(textOf(a, "looks_edited")).toBe(
      "Parts of it may have been changed (different fonts or edits on names or numbers).",
    );
  });

  it("an unusual promise: only the fact", async () => {
    const a = await doc(reading({ signs: [{ code: "unrealistic_promise", detail: "" }] }));
    expect(textOf(a, "unrealistic_promise")).toBe(
      "It promises something unusual (guaranteed visa, very high pay).",
    );
    const bn = await doc(reading({ signs: [{ code: "unrealistic_promise", detail: "" }] }), "bn");
    expect(textOf(bn, "unrealistic_promise")).toBe(
      "অস্বাভাবিক প্রতিশ্রুতি দেওয়া হয়েছে (নিশ্চিত ভিসা, অনেক বেশি বেতন)।",
    );
  });

  it("kept as they were: visit visa → arrest, passport kept, personal account", async () => {
    const a = await doc(
      reading({
        kind: "job_offer",
        signs: [
          { code: "visit_visa_for_work", detail: "" },
          { code: "passport_kept_by_employer", detail: "" },
          { code: "payment_to_personal_account", detail: "" },
        ],
      }),
    );
    expect(a.message).toContain("can lead to arrest and deportation");
    expect(a.message).toContain("passport");
    expect(a.message).toContain("Pay fees only to the licensed agency's bank account");
  });

  it("a work permit with no rules: the country's official visa or permit check, not 'ask the embassy'", async () => {
    const my = findVisaCountry("my") as VisaCatalogEntry;
    const url = my.checks.find((c) => c.url)?.url as string;
    const a = await doc(
      reading({ kind: "work_permit", country: "my", validUntil: "" } as Partial<DocReading>),
    );
    expect(textOf(a, "permit_check")).toContain(url);
    noBareAdvice(a.message);
  });

  it("an Italian nulla osta: the catalogue's how (the embassy's email), no 'issuing office'", async () => {
    const a = await doc(
      reading({
        kind: "work_permit",
        country: "it",
        permit: { issuedOn: "2026-01-05", validUntil: "2026-02-01", validMonths: 12, typeCode: "" },
      }),
    );
    expect(textOf(a, "permit_validity")).toContain("Don't pay anyone until it is confirmed");
    expect(textOf(a, "permit_ended")).toBe("The date on it passed on 2026-02-01.");
    expect(a.message).toContain("visti.dhaka@esteri.it");
    noBareAdvice(a.message);
  });
});

describe("red-flag results", () => {
  const checkedAt = "2026-12-21T00:00:00Z";

  it("employer: don't pay, don't hand over the passport, and how to complain to BMET", () => {
    const result: CheckResult = {
      version: 1,
      request: { country: "sg", number: "123456789A" },
      verdict: "red_flag",
      reason: "number_not_found",
      sources: [],
      checkedAt,
    };
    for (const lang of ["en", "bn"] as const) {
      const text = renderResult(result, [], lang);
      expect(text).toContain(lang === "en" ? "don't hand over your passport" : "পাসপোর্টও দেবেন না");
      expect(text).toContain(BMET_COMPLAINT[lang]);
      noBareAdvice(text);
    }
  });

  it("visa: the verdict verbatim, then don't pay / passport and the BMET complaint's how; no labour wing", () => {
    const my = findVisaCountry("my") as VisaCatalogEntry;
    for (const lang of ["en", "bn"] as const) {
      const text = renderVisaResult(
        { version: 1, country: "my", verdict: "red_flag", reason: "problem", checkedAt },
        undefined,
        my,
        lang,
      );
      expect(
        text.startsWith(lang === "en" ? "**Warning: the official check shows" : "**সতর্কতা: সরকারি যাচাইয়ে"),
      ).toBe(true);
      expect(text).toContain(
        lang === "en" ? "**Don't pay anyone and don't hand over your passport.**" : "পাসপোর্টও দেবেন না",
      );
      expect(text).toContain(BMET_COMPLAINT[lang]);
      noBareAdvice(text);
    }
  });
});

describe("a country the employer check doesn't cover, at the country question", () => {
  it("gives the agency's papers and BMET's letter, not the embassy's labour wing", async () => {
    const flow = new CheckFlow({
      verifier: service,
      store: { setCheckFlow: async () => undefined } as never,
      guard: {} as never,
    });
    const user = { checkFlow: { step: "country", lang: "en", at: Date.now() } } as never;
    const reply = await flow.handle({ channel: "web", userKey: "u", text: "Atlantis", lang: "en", user });
    expect(reply).toContain("For other countries");
    expect(reply).toContain("permission letter");
    noBareAdvice(reply ?? "");
  });
});
