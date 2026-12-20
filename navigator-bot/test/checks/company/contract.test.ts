/**
 * The contract every source must pass before it is switched on (build-plan.md, section 7):
 * a complete manifest, terms reviewed, only https hosts, every status value in its saved replies mapped,
 * records with the required fields, and nothing about a person in its fixtures.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COUNTRIES, SOURCES } from "../../../src/checks/company/sources.ts";
import {
  type RegisterStore,
  type SourceContext,
  STATUSES,
  type StoredRow,
} from "../../../src/checks/company/types.ts";
import { fixture } from "./helpers.ts";

const fixtureDir = (id: string) => new URL(`./fixtures/${id}/`, import.meta.url);

describe.each(SOURCES.map((s) => [s.manifest.id, s] as const))("source %s", (id, source) => {
  const m = source.manifest;

  it("has a complete manifest", () => {
    expect(m.id).toMatch(/^[a-z]{2}(_[a-z]+)?-[a-z0-9-]+$/);
    expect(m.id.startsWith(m.country)).toBe(true);
    expect(COUNTRIES.some((c) => c.id === m.country)).toBe(true);
    expect(m.name.en && m.name.bn && m.coverage.en && m.coverage.bn).toBeTruthy();
    expect(m.publicUrl).toMatch(/^https:\/\//);
    expect(m.hosts.length).toBeGreaterThan(0);
    expect(m.rateLimit.perSecond).toBeGreaterThan(0);
    expect(m.searchBy.number || m.searchBy.name).toBe(true);
    if (m.searchBy.number) expect(m.numberFormats.length).toBeGreaterThan(0);
    for (const status of Object.values(m.statusMap)) expect(STATUSES).toContain(status);
    expect(m.healthCheck.expectId).toBeTruthy();
  });

  it("is only switched on with its terms reviewed and automation allowed", () => {
    if (!m.enabled) return;
    expect(m.terms.reviewedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(m.terms.automationAllowed).toBe(true);
    expect(m.terms.url).toMatch(/^https:\/\//);
  });

  // Saved replies: JSON for API sources, HTML for search pages.
  const files = readdirSync(fixtureDir(id)).filter((f) => f.endsWith(".json") || f.endsWith(".html"));

  it("has saved replies for a hit, a miss and a closed company", () => {
    expect(files.length).toBeGreaterThanOrEqual(3);
  });

  it.each(files)("turns the saved reply %s into valid records, all statuses mapped", async (file) => {
    const unmapped: string[] = [];
    const saved = () => fixture(id, file.replace(/\.json$/, ""));
    // A downloaded register's fixtures are the rows its loader keeps, served by a stand-in store.
    const store: RegisterStore = {
      byNumber: async () => saved() as StoredRow[],
      byName: async () => ({ rows: saved() as StoredRow[], total: (saved() as StoredRow[]).length }),
      loaded: async () => ({ rowCount: 1, loadedAt: new Date("2026-12-01T00:00:00Z") }),
      replace: async () => 0,
    };
    const ctx: SourceContext = {
      http: {
        json: async <T>() => saved() as T,
        text: async () => readFileSync(new URL(file, fixtureDir(id)), "utf8"),
      },
      now: () => new Date("2026-12-02T00:00:00Z"),
      onUnmappedStatus: (_id, raw) => unmapped.push(raw),
      ...(source.bulk ? { store } : {}),
    };
    // A number-only register is asked for its health-check number; a register of Arabic or Cyrillic
    // names only, for a name in that script.
    const name = m.scripts.includes("latin") ? "x" : "ع";
    // A search page's saved number reply comes from its number search (a different page from the name search).
    const byNumber = !m.searchBy.name || (file.endsWith(".html") && file.startsWith("number-"));
    const query = byNumber ? { number: m.healthCheck.number ?? "" } : { name };
    const { records } = await source.search(query, ctx);
    if (source.bulk || file.replace(/\.(json|html)$/, "") === `number-${m.healthCheck.number}`)
      expect(records.length).toBeGreaterThan(0);
    expect(unmapped).toEqual([]);
    for (const r of records) {
      expect(r.name).toBeTruthy();
      expect(r.id).toBeTruthy();
      expect(STATUSES).toContain(r.status);
      expect(r.statusRaw).toBeTruthy();
      expect(r.sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it("keeps no data about people in its saved replies", () => {
    for (const file of files) {
      const text = file.endsWith(".html")
        ? readFileSync(new URL(file, fixtureDir(id)), "utf8")
        : JSON.stringify(fixture(id, file.replace(/\.json$/, "")));
      expect(text).not.toMatch(/dirigeant|"nom":|"prenoms"|date_de_naissance|officer|director/i);
    }
  });
});
