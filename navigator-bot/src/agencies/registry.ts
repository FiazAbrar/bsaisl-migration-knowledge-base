/**
 * Bangladeshi recruiting agencies, from two files in the knowledge-base repo:
 * - `data/oep-agency-list-*.csv`: BMET's licence list from the Overseas Employment Platform (licence "RL0579",
 *   name, address, phone, status, valid until), pulled on the date in the file name.
 * - `agencies/activity.csv`: BMET permission letters (an agency's job orders by country and date), as
 *   collected from bmet.gov.bd. BMET stopped posting them in December 2025.
 * Used by the AI's check_agency tool. A licence that is active proves only that the agency may recruit,
 * not that it is honest (prompts/system.md says so to people).
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parse as parseCsv } from "csv-parse/sync";

export interface AgencyLicence {
  licence: string;
  name: string;
  address: string;
  phone: string;
  status: string;
  validUntil: string;
}

export interface PermissionLetter {
  date: string;
  country: string;
  workers: string;
  jobs: string;
}

export interface AgencyMatch extends AgencyLicence {
  /** Permission letters BMET posted for this agency, newest first (at most 8 shown). */
  letters: PermissionLetter[];
  letterCount: number;
}

export interface AgencyResult {
  /** Date the licence list was pulled, from its file name. */
  listDate: string;
  matches: AgencyMatch[];
  /** True when the search matched more agencies than are returned. */
  more: boolean;
}

/** "RL 579", "rl-0579", "RL0579" → "RL0579"; undefined when it isn't an RL number. */
export function normaliseRl(text: string): string | undefined {
  const m = /\bR\s*\.?\s*L\s*[-.:#]?\s*(\d{1,4})\b/i.exec(text) ?? /^\s*(\d{3,4})\s*$/.exec(text);
  return m ? `RL${(m[1] as string).padStart(4, "0")}` : undefined;
}

const STOP = new Set(["ltd", "limited", "pvt", "private", "the", "and", "co", "company", "bd", "bangladesh"]);
function words(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w));
}

export class AgencyRegistry {
  private readonly licences: AgencyLicence[];
  private readonly letters: Map<string, PermissionLetter[]>;
  readonly listDate: string;

  private constructor(licences: AgencyLicence[], letters: Map<string, PermissionLetter[]>, listDate: string) {
    this.licences = licences;
    this.letters = letters;
    this.listDate = listDate;
  }

  /** An empty registry, when the files are missing (the tool then says it can't check). */
  static empty(): AgencyRegistry {
    return new AgencyRegistry([], new Map(), "");
  }

  get size(): number {
    return this.licences.length;
  }

  static async load(kbDir: string): Promise<AgencyRegistry> {
    const dataDir = path.join(kbDir, "data");
    const files = (await readdir(dataDir).catch(() => [] as string[]))
      .filter((f) => /^oep-agency-list-\d{4}-\d{2}-\d{2}\.csv$/.test(f))
      .sort();
    const latest = files.at(-1);
    if (!latest) return AgencyRegistry.empty();
    const rows = parseCsv(await readFile(path.join(dataDir, latest), "utf-8"), {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
    }) as Record<string, string>[];
    const licences = rows
      .map((r) => ({
        licence: normaliseRl(r.licence ?? "") ?? "",
        name: (r.name ?? "").trim(),
        address: (r.address ?? "").replace(/\s*,\s*(,\s*)+/g, ", ").trim(),
        phone: (r.phone ?? "").trim(),
        status: (r.status ?? "").trim(),
        validUntil: (r.valid_until ?? "").trim(),
      }))
      .filter((r) => r.licence && r.name);

    const letters = new Map<string, PermissionLetter[]>();
    const activity = await readFile(path.join(kbDir, "agencies", "activity.csv"), "utf-8").catch(() => "");
    if (activity) {
      const acts = parseCsv(activity, {
        columns: true,
        skip_empty_lines: true,
        relax_column_count: true,
      }) as Record<string, string>[];
      for (const a of acts) {
        const rl = normaliseRl(a.rl ?? "");
        if (!rl || a.entry_type === "notice" || !a.country) continue;
        const list = letters.get(rl) ?? [];
        list.push({ date: a.date ?? "", country: a.country, workers: a.workers ?? "", jobs: a.jobs ?? "" });
        letters.set(rl, list);
      }
      for (const list of letters.values()) list.sort((x, y) => y.date.localeCompare(x.date));
    }
    const listDate = /(\d{4}-\d{2}-\d{2})/.exec(latest)?.[1] ?? "";
    return new AgencyRegistry(licences, letters, listDate);
  }

  /** By licence number, else by name (every word of the query in the agency's name). */
  find(query: { rl?: string | undefined; name?: string | undefined }, limit = 5): AgencyResult {
    const rl = query.rl ? normaliseRl(query.rl) : query.name ? normaliseRl(query.name) : undefined;
    let found: AgencyLicence[] = [];
    if (rl) found = this.licences.filter((l) => l.licence === rl);
    if (!found.length && query.name) {
      const want = words(query.name);
      if (want.length) {
        found = this.licences.filter((l) => {
          const have = new Set(words(l.name));
          return want.every((w) => have.has(w));
        });
        // Exact name first.
        const exact = want.join(" ");
        found.sort(
          (a, b) => Number(words(b.name).join(" ") === exact) - Number(words(a.name).join(" ") === exact),
        );
      }
    }
    const matches = found.slice(0, limit).map((l) => {
      const all = this.letters.get(l.licence) ?? [];
      return { ...l, letters: all.slice(0, 8), letterCount: all.length };
    });
    return { listDate: this.listDate, matches, more: found.length > limit };
  }
}
