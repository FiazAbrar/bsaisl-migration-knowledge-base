/**
 * The UK Home Office register of licensed sponsors (gb-sponsors): the CSV's rows folded into one per
 * organisation, then searched by name in the database (PGlite in memory, real migrations).
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createVerifier, renderResult } from "../../../src/checks/company/index.ts";
import {
  foldSponsors,
  gbSponsors,
  manifest,
  sponsorId,
} from "../../../src/checks/company/sources/gb-sponsors.ts";
import type { StoredRow } from "../../../src/checks/company/types.ts";
import { type Database, openDatabase } from "../../../src/db/client.ts";
import { PgRegisterStore } from "../../../src/db/register-store.ts";

/** Rows as they are in the 7 Dec 2026 CSV (one per licence route). */
const CSV_ROWS = [
  {
    "Organisation Name": "Barts Health National Health Service Trust",
    "Town/City": "London",
    County: "",
    "Type & Rating": "Worker (A rating)",
    Route: "Skilled Worker",
  },
  {
    "Organisation Name": "BRAC Saajan Exchange Limited",
    "Town/City": "Birmingham",
    County: "West Midlands",
    "Type & Rating": "Worker (A rating)",
    Route: "Skilled Worker",
  },
  {
    "Organisation Name": "BRAC Saajan Exchange Limited",
    "Town/City": "Birmingham",
    County: "West Midlands",
    "Type & Rating": "Worker (A rating)",
    Route: "Global Business Mobility: Senior or Specialist Worker",
  },
  {
    "Organisation Name": "Sunrise Care Homes Ltd ",
    "Town/City": "Leicester ",
    County: "Leicestershire",
    "Type & Rating": "Worker (B rating)",
    Route: "Skilled Worker",
  },
  {
    "Organisation Name": "Sunrise Care Homes Ltd",
    "Town/City": "Leicester",
    County: "Leicestershire",
    "Type & Rating": "Temporary Worker (A rating)",
    Route: "Charity Worker ",
  },
];

async function* from(rows: StoredRow[]) {
  yield* rows;
}

describe("UK sponsor register (gb-sponsors)", () => {
  let database: Database;
  let store: PgRegisterStore;

  beforeAll(async () => {
    database = await openDatabase({ url: undefined, dataDir: "", memory: true });
    store = new PgRegisterStore(database.db);
    await store.replace("gb-sponsors", from(foldSponsors(CSV_ROWS)), () => "2026-12-07");
  });
  afterAll(() => database.close());

  const verifier = () => createVerifier({ sources: [gbSponsors], store });

  it("folds one row per licence route into one per organisation, keeping the work-visa licence's rating", () => {
    const rows = foldSponsors(CSV_ROWS);
    expect(rows).toHaveLength(3);
    const brac = rows.find((r) => r.name.startsWith("BRAC"));
    expect(brac?.legalForm).toBe("Global Business Mobility: Senior or Specialist Worker; Skilled Worker");
    expect(brac?.town).toBe("Birmingham, West Midlands");
    // A downgraded Worker licence is shown, not the temporary-worker one beside it.
    expect(rows.find((r) => r.name.startsWith("Sunrise"))?.statusRaw).toBe("Worker (B rating)");
    expect(manifest.healthCheck.expectId).toBe(
      sponsorId("Barts Health National Health Service Trust", "London"),
    );
  });

  it("finds a licensed sponsor by its legal name, and shows what the rating means without an internal id", async () => {
    const r = await verifier().check({
      country: "gb",
      nameLatin: "Barts Health National Health Service Trust",
    });
    expect(r.verdict).toBe("found_active");
    const en = renderResult(r, [manifest], "en");
    expect(en).toContain("Worker (A rating) (licensed to sponsor workers, A rating)");
    expect(en).toContain("Certificate of Sponsorship");
    expect(en).not.toContain("sp-");
    expect(renderResult(r, [manifest], "bn")).toContain("কর্মী স্পনসর করার লাইসেন্স আছে");
  });

  it("warns about a sponsor downgraded to a B rating", async () => {
    const r = await verifier().check({ country: "gb", nameLatin: "Sunrise Care Homes Ltd" });
    expect(r.verdict).toBe("red_flag");
    expect(r.reason).toBe("distressed");
  });

  it("says an employer not on the list can't sponsor a work visa, and asks for no number", async () => {
    const r = await verifier().check({ country: "gb", nameLatin: "Golden Visa Care Agency Ltd" });
    expect(r.reason).toBe("name_not_found");
    const en = renderResult(r, [manifest], "en");
    expect(en).toContain("cannot get you a UK work visa");
    expect(en).not.toContain("registration number");
  });
});
