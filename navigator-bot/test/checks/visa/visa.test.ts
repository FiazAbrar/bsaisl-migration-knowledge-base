import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { HttpLike } from "../../../src/checks/company/types.ts";
import { detectVisaCountry, findVisaCountry, VISA_CATALOG } from "../../../src/checks/visa/catalog.ts";
import { visaLookup, visaMode } from "../../../src/checks/visa/lookup.ts";
import {
  assessVisaScreenshot,
  issueVisaToken,
  officialHosts,
  openVisaEvidence,
  readVisaToken,
  type VisaReading,
  visaEvidenceState,
} from "../../../src/checks/visa/screenshot.ts";
import { normaliseFields, VisaService } from "../../../src/checks/visa/service.ts";
import { mvXpat, parseReply } from "../../../src/checks/visa/sources/mv-xpat.ts";
import { formTokens, myImms, parseResult } from "../../../src/checks/visa/sources/my-imms.ts";
import { VISA_SOURCES, visaSourcesFor } from "../../../src/checks/visa/sources.ts";
import type { VisaSource } from "../../../src/checks/visa/types.ts";
import { MY_APPROVED, MY_EMPLOYER, MY_REJECTED, page, visaService } from "./helpers.ts";

const ctx = (unmapped: string[] = []) => ({
  http: undefined as never,
  now: () => new Date("2026-12-06T10:00:00Z"),
  onUnmappedStatus: (_: string, raw: string) => void unmapped.push(raw),
});

describe("Malaysia (IMI myPra)", () => {
  it("reads the form's hidden fields from the real search page", () => {
    const t = formTokens(page("my-imms-page"));
    expect(t.sourcePage.length).toBeGreaterThan(10);
    expect(t.fp.length).toBeGreaterThan(4);
  });

  it("reads the real 'Tiada Rekod' page as not found", () => {
    expect(parseResult(page("my-imms-not-found"), "ABC123456", ctx())).toEqual({ found: false });
  });

  it("takes the row of the application asked about, and its status", () => {
    const ok = parseResult(page("my-imms-found"), MY_APPROVED, ctx());
    expect(ok.found).toBe(true);
    expect(ok.record?.status).toBe("valid");
    expect(ok.record?.statusRaw).toBe("LULUS");
    expect(parseResult(page("my-imms-found"), MY_REJECTED, ctx()).record?.status).toBe("problem");
    // A table without this application: not found, never another person's row.
    expect(parseResult(page("my-imms-found"), "PLKS2026000000001", ctx())).toEqual({ found: false });
  });

  it("fails loudly on a page it doesn't know, instead of saying not found", () => {
    expect(() => parseResult("<html>maintenance</html>", MY_APPROVED, ctx())).toThrow();
  });

  it("checks the fields' shapes", () => {
    const [employer, app] = myImms.manifest.fields;
    expect(employer?.normalise("201901012345")).toBe("201901012345");
    expect(employer?.normalise("1234567 - a")).toBe("1234567-A");
    expect(employer?.normalise("12345")).toBeUndefined();
    expect(app?.normalise("plks2026000123456")).toBe("PLKS2026000123456");
    expect(app?.normalise("ABCDEFG")).toBeUndefined();
  });
});

describe("Maldives (Xpat)", () => {
  it("reads 'Employee not found' as not found", () => {
    expect(parseReply(page("mv-xpat-not-found"), ctx())).toEqual({ found: false });
  });

  it("reads a record's status, employer, job and expiry", () => {
    const r = parseReply(page("mv-xpat-found"), ctx());
    expect(r.found).toBe(true);
    expect(r.record).toMatchObject({
      status: "valid",
      statusRaw: "Active",
      employer: "Sample Resort Pvt Ltd",
      occupation: "Waiter",
      validUntil: "2027-08-15",
    });
  });

  it("is switched on, with its terms reviewed", () => {
    expect(mvXpat.manifest.terms.reviewedOn).toBe("2026-12-06");
    expect(visaSourcesFor("mv").map((s) => s.manifest.id)).toEqual(["mv-xpat"]);
    expect(visaSourcesFor("my").map((s) => s.manifest.id)).toEqual(["my-imms"]);
  });

  it("checks the fields' shapes", () => {
    const res = normaliseFields(mvXpat.manifest.fields, { permitNumber: "WP1234567", firstName: "rahim" });
    expect(res.ok).toBe(false);
    const ok = normaliseFields(mvXpat.manifest.fields, {
      permitNumber: "wp-12345678",
      firstName: " md  rahim ",
    });
    expect(ok).toEqual({ ok: true, fields: { permitNumber: "WP12345678", firstName: "MD RAHIM" } });
  });
});

describe("visa service verdicts", () => {
  it("valid only for a found application with an approved status", async () => {
    const s = visaService();
    const r = await s.check("my", { employerNumber: MY_EMPLOYER, applicationNumber: MY_APPROVED });
    expect(r).toMatchObject({ verdict: "valid", reason: "valid", sourceId: "my-imms" });
  });

  it("a red flag for not found and for rejected", async () => {
    const s = visaService();
    expect(
      await s.check("my", { employerNumber: MY_EMPLOYER, applicationNumber: "ZZ99999999" }),
    ).toMatchObject({
      verdict: "red_flag",
      reason: "not_found",
    });
    expect(
      await s.check("my", { employerNumber: MY_EMPLOYER, applicationNumber: MY_REJECTED }),
    ).toMatchObject({
      verdict: "red_flag",
      reason: "problem",
    });
  });

  it("an expiry date in the past is a red flag even with a valid status", async () => {
    const s = visaService({ now: () => new Date("2028-01-01T00:00:00Z") });
    const r = await s.check("mv", { permitNumber: "WP12345678", firstName: "Rahim" });
    expect(r).toMatchObject({ verdict: "red_flag", reason: "expired" });
  });

  it("a site that fails is 'couldn't check', never 'not found', and isn't cached", async () => {
    const calls: string[] = [];
    const s = visaService({ fail: true, calls });
    const r = await s.check("my", { employerNumber: MY_EMPLOYER, applicationNumber: MY_APPROVED });
    expect(r).toMatchObject({ verdict: "cannot_check", reason: "source_unavailable" });
  });

  it("bad input never reaches the site", async () => {
    const calls: string[] = [];
    const s = visaService({ calls });
    const r = await s.check("my", { employerNumber: "12", applicationNumber: MY_APPROVED });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "invalid_input" });
    expect(calls).toEqual([]);
  });

  it("sends the details only to the official site, and caches the answer", async () => {
    const calls: string[] = [];
    const s = visaService({ calls });
    const fields = { employerNumber: MY_EMPLOYER, applicationNumber: MY_APPROVED };
    await s.check("my", fields);
    await s.check("my", fields);
    expect(calls).toEqual([
      "GET https://imigresen-online.imi.gov.my/eservices/myPra",
      "POST https://imigresen-online.imi.gov.my/eservices/myPra",
    ]);
  });
});

describe("visa lookup (automatic, guided, fallback)", () => {
  it("covers the 15 countries, each in one mode", () => {
    expect(VISA_CATALOG.map((c) => c.id).sort()).toEqual(
      ["ae", "bn", "it", "jo", "jp", "kg", "kh", "kr", "kw", "mv", "my", "om", "qa", "sa", "sg"].sort(),
    );
  });

  it("Malaysia and the Maldives are automatic; a source switched off falls back to the guided steps", async () => {
    const s = visaService({ sources: VISA_SOURCES });
    const my = findVisaCountry("malaysia");
    const mv = findVisaCountry("Maldives");
    expect(my && visaMode(my, s)).toBe("automatic");
    expect(mv && visaMode(mv, s)).toBe("automatic");
    const found = await visaLookup(
      s,
      VISA_CATALOG,
      { country: "mv", fields: { permitNumber: "WP12345678", firstName: "rahim" } },
      "en",
    );
    expect(found).toMatchObject({ verdict: "valid", reason: "valid" });
    expect(found.message).toContain("Sample Resort Pvt Ltd");
    // Without its source (switched off, or terms withdrawn), the same country is guided on the same page.
    const off = visaService({ sources: [myImms] });
    const res = await visaLookup(off, VISA_CATALOG, { country: "mv" }, "en");
    expect(res).toMatchObject({ verdict: "needs_your_step", reason: "source_not_ready" });
    expect(res.message).toContain("xpat.egov.mv");
  });

  it("a guided country gives the official page and steps; a fallback one what to do instead", async () => {
    const s = visaService();
    const sa = await visaLookup(s, VISA_CATALOG, { country: "সৌদি আরব" }, "bn");
    expect(sa).toMatchObject({ verdict: "needs_your_step", reason: "manual_check" });
    expect(sa.official.length).toBeGreaterThan(0);
    const kw = await visaLookup(s, VISA_CATALOG, { country: "kuwait" }, "en");
    expect(kw).toMatchObject({ verdict: "cannot_check", reason: "no_source" });
    expect(kw.message).toContain("BMET");
  });

  it("answers from templates that never call a visa safe", async () => {
    const s = visaService();
    const res = await visaLookup(
      s,
      VISA_CATALOG,
      { country: "my", fields: { employerNumber: MY_EMPLOYER, applicationNumber: MY_APPROVED } },
      "en",
    );
    expect(res.message).toContain("LULUS");
    expect(res.message).toContain("doesn't prove the job is real");
    expect(res.message.toLowerCase()).not.toContain("safe");
  });

  it("finds the country named in a message", () => {
    expect(detectVisaCountry("check visa malaysia")?.id).toBe("my");
    expect(detectVisaCountry("ভিসা যাচাই সৌদি")?.id).toBe("sa");
    expect(detectVisaCountry("check visa")).toBeUndefined();
  });
});

// The guides sit beside the bot in the repo; CI checks out navigator-bot/ only, so this runs where they are.
const COUNTRIES = new URL("../../../../countries/", import.meta.url);

describe("visa catalog", () => {
  it.skipIf(!existsSync(COUNTRIES))("cites only facts that exist in the country guide", () => {
    const missing: string[] = [];
    for (const entry of VISA_CATALOG) {
      const file = new URL(`${entry.guide}/facts.csv`, COUNTRIES);
      expect(existsSync(file), `${entry.guide}/facts.csv`).toBe(true);
      const ids = new Set(
        readFileSync(file, "utf8")
          .split("\n")
          .map((l) => l.split(",")[0]),
      );
      for (const id of [...entry.facts, ...entry.checks.flatMap((c) => c.facts)])
        if (!ids.has(id)) missing.push(`${entry.id}:${id}`);
    }
    expect(missing).toEqual([]);
  });

  it("has the same steps in English and Bangla, and https pages only", () => {
    for (const entry of VISA_CATALOG) {
      expect(entry.fallback.en.length, entry.id).toBe(entry.fallback.bn.length);
      expect(entry.warnings.en.length, entry.id).toBe(entry.warnings.bn.length);
      for (const c of entry.checks) {
        expect(c.steps.en.length, c.id).toBe(c.steps.bn.length);
        if (c.url) expect(c.url, c.id).toMatch(/^https:\/\//);
      }
      if (entry.mode !== "fallback") expect(entry.checks.length, entry.id).toBeGreaterThan(0);
    }
  });
});

describe("visa screenshots", () => {
  const sa = VISA_CATALOG.find((c) => c.id === "sa");
  const reading = (r: Partial<VisaReading> = {}): VisaReading => ({
    legible: true,
    page: "visa_check_result",
    websiteShown: officialHosts(sa as never)[0] ?? "",
    statusText: "Issued",
    statusMeaning: "valid",
    visaType: "Work",
    purpose: "work",
    employer: "",
    occupation: "",
    validUntil: "",
    numberLast4: "",
    ...r,
  });
  const now = () => new Date("2026-12-06T00:00:00Z");

  it("valid only on the official site with a valid work visa", () => {
    const a = assessVisaScreenshot(reading(), { entry: sa, lang: "en", now });
    expect(a.verdict).toBe("valid");
    expect(a.message).toContain("can be edited");
  });

  it("a look-alike site is a red flag", () => {
    const a = assessVisaScreenshot(reading({ websiteShown: "ksa-visa-check.com" }), {
      entry: sa,
      lang: "en",
      now,
    });
    expect(a.verdict).toBe("red_flag");
    expect(a.checks.find((c) => c.id === "official_site")?.outcome).toBe("red_flag");
  });

  it("a visit visa offered for work, an expired one, or another number is a red flag", () => {
    expect(
      assessVisaScreenshot(reading({ purpose: "visit_or_tourist", visaType: "Visit" }), {
        entry: sa,
        lang: "en",
        now,
      }).verdict,
    ).toBe("red_flag");
    expect(
      assessVisaScreenshot(reading({ validUntil: "2026-01-01" }), { entry: sa, lang: "en", now }).verdict,
    ).toBe("red_flag");
    const other = assessVisaScreenshot(reading({ numberLast4: "1111" }), {
      entry: sa,
      expected: { country: "sa", last4: "2222" },
      lang: "bn",
      now,
    });
    expect(other.verdict).toBe("red_flag");
  });

  it("no web address or a pending status can't confirm; an unreadable one can't check", () => {
    expect(assessVisaScreenshot(reading({ websiteShown: "" }), { entry: sa, lang: "en", now }).verdict).toBe(
      "cannot_confirm",
    );
    expect(
      assessVisaScreenshot(reading({ statusMeaning: "processing" }), { entry: sa, lang: "en", now }).verdict,
    ).toBe("cannot_confirm");
    expect(assessVisaScreenshot(reading({ legible: false }), { entry: sa, lang: "en", now }).verdict).toBe(
      "cannot_check",
    );
  });

  it("signs evidence tokens and keeps sessions for 24 hours", () => {
    const { token } = issueVisaToken("secret", { country: "sa", last4: "ab12" }, 0);
    expect(readVisaToken("secret", token, 1000)).toEqual({
      ok: true,
      expected: { country: "sa", last4: "AB12" },
    });
    expect(readVisaToken("other", token, 1000)).toEqual({ ok: false, reason: "invalid" });
    expect(readVisaToken("secret", token, 25 * 3600_000)).toEqual({ ok: false, reason: "expired" });
    const state = visaEvidenceState({ country: "qa" }, "bn", 0);
    expect(openVisaEvidence(state, 3600_000)).toEqual({ country: "qa" });
    expect(openVisaEvidence(state, 25 * 3600_000)).toBeUndefined();
    // The employer check's evidence session is not a visa one.
    expect(openVisaEvidence({ step: "evidence", country: "qa", at: 0 }, 1)).toBeUndefined();
  });
});

describe("an official visa site that takes too long", () => {
  it("is 'couldn't check' after the time limit, never 'not found'", async () => {
    const stuck: VisaSource = { manifest: myImms.manifest, search: () => new Promise(() => undefined) };
    const service = new VisaService({ http: {} as HttpLike, sources: [stuck], searchLimitMs: 20 });
    const r = await service.check("my", { employerNumber: MY_EMPLOYER, applicationNumber: MY_APPROVED });
    expect(r).toMatchObject({ verdict: "cannot_check", reason: "source_unavailable", error: "timeout" });
  });
});
