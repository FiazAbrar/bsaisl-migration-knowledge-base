/**
 * One test per finding of the independent code review of the employer check (LOG.md, 2 Dec 2026):
 * the paths where a wrong "found and active", a stuck register or leaked data would do harm.
 */
import { describe, expect, it } from "vitest";
import { renderResult, safeText } from "../../../src/checks/company/answer.ts";
import { HttpClient } from "../../../src/checks/company/core/http.ts";
import { numberSpans } from "../../../src/checks/company/core/ids.ts";
import { createVerifier } from "../../../src/checks/company/index.ts";
import { manifest as fr } from "../../../src/checks/company/sources/fr-rne.ts";
import type { RegistryRecord, Source } from "../../../src/checks/company/types.ts";
import { frenchFetch, HIDDEN_SIREN } from "./helpers.ts";

const record = (name: string, id: string, status: RegistryRecord["status"] = "active"): RegistryRecord => ({
  name,
  id,
  status,
  statusRaw: status,
  sourceUrl: `https://example.org/${id}`,
  fetchedAt: "2026-12-02T00:00:00Z",
});

/** A France-like source answering name searches with fixed records and a fixed total. */
function fakeSource(records: RegistryRecord[], total?: number): Source {
  return {
    manifest: { ...fr, id: "fr-fake" },
    search: async () => ({ records, ...(total !== undefined ? { total } : {}) }),
  };
}

describe("H1: a real number with a different name is never 'found and active'", () => {
  const v = () => createVerifier({ fetchFn: frenchFetch() });

  it("number + a partly different name ('Orange Recruitment' for ORANGE): couldn't confirm", async () => {
    const r = await v().check({ country: "fr", number: "380129866", nameLatin: "Orange Recruitment" });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "name_differs" });
    expect(renderResult(r, [fr], "en")).toContain("under a different name");
  });

  it("number + a completely different name: couldn't confirm (it may be a brand name), never found", async () => {
    const r = await v().check({
      country: "fr",
      number: "380129866",
      nameLatin: "Golden Crescent Development",
    });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "number_name_mismatch" });
    const text = renderResult(r, [fr], "en");
    expect(text).toContain("brand name");
    expect(text).toContain("don't pay");
  });

  it("number only: found, but the answer asks to compare the registered name with the letter", async () => {
    const r = await v().check({ country: "fr", number: "380129866" });
    expect(r.verdict).toBe("found_active");
    expect(renderResult(r, [fr], "en")).toContain("exactly “ORANGE”");
    expect(renderResult(r, [fr], "bn")).toContain("“ORANGE”");
  });
});

describe("H2 and M2: a name alone needs one exact match among all results", () => {
  it("a one-letter-off name is not 'found' (similar name, send the number)", async () => {
    const v = createVerifier({ sources: [fakeSource([record("AHMAD TRADING", "1")], 1)] });
    const r = await v.check({ country: "fr", nameLatin: "Ahmed Trading" });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "similar_name" });
    expect(r.chosen).toBeUndefined();
  });

  it("one exact match, with nothing else in the register: found", async () => {
    const v = createVerifier({ sources: [fakeSource([record("AHMED TRADING", "1")], 1)] });
    expect((await v.check({ country: "fr", nameLatin: "Ahmed Trading" })).verdict).toBe("found_active");
  });

  it("one exact match on the first page, but more results beyond it: several, choose by number", async () => {
    const v = createVerifier({ sources: [fakeSource([record("AHMED TRADING", "1")], 240)] });
    const r = await v.check({ country: "fr", nameLatin: "Ahmed Trading" });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "several_candidates" });
  });

  it("the same name active and closed: both shown, none chosen", async () => {
    const v = createVerifier({
      sources: [fakeSource([record("AHMED TRADING", "1"), record("AHMED TRADING", "2", "closed")], 2)],
    });
    const r = await v.check({ country: "fr", nameLatin: "Ahmed Trading" });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "several_candidates" });
    expect(r.sources[0]?.candidates).toHaveLength(2);
  });
});

describe("H3 and M4: one person can't switch the register off for everyone", () => {
  const url = "https://recherche-entreprises.api.gouv.fr/search?q=ab";

  it("a refused query (HTTP 400) never pauses the register", async () => {
    const http = new HttpClient([{ ...fr, rateLimit: { perSecond: 1000 } }], {
      userAgent: "t",
      sleep: async () => undefined,
      fetchFn: async () => new Response("3 caractères minimum", { status: 400 }),
    });
    for (let i = 0; i < 8; i++) await expect(http.json("fr-rne", url)).rejects.toMatchObject({ status: 400 });
    expect(http.isOpen("fr-rne")).toBe(false);
  });

  it("refuses at once instead of queueing a long wait", async () => {
    const http = new HttpClient([{ ...fr, rateLimit: { perSecond: 1 } }], {
      userAgent: "t",
      now: () => 0,
      sleep: async () => undefined,
      maxQueueMs: 1500,
      fetchFn: async () => new Response("{}", { status: 200 }),
    });
    const ok = "https://recherche-entreprises.api.gouv.fr/search?q=abc";
    // One call a second, at most 1.5 s in the queue: the first goes now, the second waits 1 s, the third
    // would wait 2 s and is refused.
    await http.json("fr-rne", ok);
    await http.json("fr-rne", ok);
    await expect(http.json("fr-rne", ok)).rejects.toMatchObject({ kind: "busy" });
  });

  it("stops at the register's daily budget", async () => {
    let now = 0;
    const http = new HttpClient([{ ...fr, dailyBudget: 2, rateLimit: { perSecond: 1000 } }], {
      userAgent: "t",
      now: () => now,
      sleep: async () => undefined,
      fetchFn: async () => new Response("{}", { status: 200 }),
    });
    const ok = "https://recherche-entreprises.api.gouv.fr/search?q=abc";
    await http.json("fr-rne", ok);
    await http.json("fr-rne", ok);
    await expect(http.json("fr-rne", ok)).rejects.toMatchObject({ kind: "budget" });
    now += 86_400_000;
    await expect(http.json("fr-rne", ok)).resolves.toEqual({});
  });

  it("refuses an oversized reply", async () => {
    const http = new HttpClient([{ ...fr, rateLimit: { perSecond: 1000 } }], {
      userAgent: "t",
      maxBytes: 10,
      fetchFn: async () => new Response(JSON.stringify({ big: "x".repeat(100) }), { status: 200 }),
    });
    await expect(http.json("fr-rne", url)).rejects.toMatchObject({ kind: "bad_response" });
  });
});

describe("M3: a company that hid its details is 'couldn't confirm', not 'not in the register'", () => {
  it("number found with no published details", async () => {
    const v = createVerifier({ fetchFn: frenchFetch() });
    const r = await v.check({ country: "fr", number: HIDDEN_SIREN });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "status_unknown" });
    expect(renderResult(r, [fr], "en")).toContain("not published");
  });
});

describe("L1, L2, L5", () => {
  it("never keeps a card-length number from masking, even one that passes the check digit", () => {
    expect(numberSpans("30569309025904", fr.numberFormats)).toEqual([]); // a Luhn-valid 14-digit card
    expect(numberSpans("3056 930902 5904", fr.numberFormats)).toEqual([]);
    expect(numberSpans("380129866", fr.numberFormats)).toEqual([[0, 9]]);
  });

  it("caches by the number's canonical form", async () => {
    const calls: string[] = [];
    const v = createVerifier({ fetchFn: frenchFetch({ calls }) });
    await v.check({ country: "fr", number: "380 129 866" });
    await v.check({ country: "fr", number: "380129866" });
    expect(calls).toHaveLength(1);
  });

  it("removes invisible and direction-changing characters from registry text", () => {
    expect(safeText("ACME‮ LTD​")).toBe("ACME LTD");
  });

  it("never uses an acronym as a name match", async () => {
    const v = createVerifier({ fetchFn: frenchFetch() });
    const r = await v.check({ country: "fr", number: "380129866" });
    expect(r.chosen?.record.formerNames).toBeUndefined();
  });
});

describe("second review", () => {
  it("N1: a hidden company checked with number and name is 'couldn't confirm', not a red flag", async () => {
    const v = createVerifier({ fetchFn: frenchFetch() });
    const r = await v.check({ country: "fr", number: HIDDEN_SIREN, nameLatin: "Ahmed Trading" });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "status_unknown" });
  });

  it("N2: a record the register marks as not published ('P') is treated as hidden", async () => {
    const reply = {
      total_results: 1,
      results: [
        { siren: "380129866", nom_complet: "SOMEONE", statut_diffusion: "P", etat_administratif: "A" },
      ],
    };
    const v = createVerifier({ fetchFn: async () => new Response(JSON.stringify(reply), { status: 200 }) });
    const r = await v.check({ country: "fr", number: "380129866" });
    expect(r).toMatchObject({ verdict: "cannot_confirm", reason: "status_unknown" });
  });

  it("N4: a number with a one-letter-off name is found, but the answer says to compare the spelling", async () => {
    const v = createVerifier({ fetchFn: frenchFetch() });
    const r = await v.check({ country: "fr", number: "380129866", nameLatin: "Oranges" });
    expect(r.verdict).toBe("found_active");
    expect(renderResult(r, [fr], "en")).toContain("exactly “ORANGE”");
  });

  it("N6: a pasted phone number is not taken as a company number", () => {
    expect(numberSpans("+33 1 23 45 67 89", fr.numberFormats)).toEqual([]);
    expect(numberSpans("01712345678", fr.numberFormats)).toEqual([]);
    expect(numberSpans("SIREN: 380 129 866.", fr.numberFormats)).toEqual([[7, 18]]);
  });
});
