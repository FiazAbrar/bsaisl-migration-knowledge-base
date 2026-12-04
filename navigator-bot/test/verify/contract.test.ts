/**
 * The contract every source must pass before it is switched on (build-plan.md, section 7):
 * a complete manifest, terms reviewed, only https hosts, every status value in its saved replies mapped,
 * records with the required fields, and nothing about a person in its fixtures.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COUNTRIES, SOURCES } from "../../src/verify/sources.ts";
import { type SourceContext, STATUSES } from "../../src/verify/types.ts";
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
    const ctx: SourceContext = {
      http: {
        json: async <T>() => fixture(id, file.replace(/\.json$/, "")) as T,
        text: async () => readFileSync(new URL(file, fixtureDir(id)), "utf8"),
      },
      now: () => new Date("2026-12-02T00:00:00Z"),
      onUnmappedStatus: (_id, raw) => unmapped.push(raw),
    };
    const { records } = await source.search({ name: "x" }, ctx);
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
