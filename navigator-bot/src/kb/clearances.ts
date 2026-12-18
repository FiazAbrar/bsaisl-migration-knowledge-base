/**
 * How many Bangladeshis the government cleared to go this year, by country, job name, sex and month:
 * global/clearances.csv, built by tools/build_clearances.py from the OEP's own report. The model asks for it with
 * who_hires (src/ai/who-hires.ts).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { readRows } from "./csv.ts";

export const CLEARANCES_FILE = "global/clearances.csv";

export interface Clearance {
  country: string;
  /** The job's name on the papers. */
  job: string;
  /** The kind of work that name belongs to. */
  group: string;
  sex: string;
  /** People, one number per month in `Clearances.months`. */
  byMonth: number[];
}

export interface Clearances {
  /** "2026-01" ... "2026-12 to 16": the last one may not be a whole month. */
  months: string[];
  groups: string[];
  rows: Clearance[];
}

export const NO_CLEARANCES: Clearances = { months: [], groups: [], rows: [] };

/** No file: no counts, and the model isn't given the tool. */
export async function loadClearances(kbDir: string): Promise<Clearances> {
  let csv: string;
  try {
    csv = await readFile(path.join(kbDir, CLEARANCES_FILE), "utf-8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return NO_CLEARANCES;
    throw err;
  }
  const raw = readRows(csv);
  const months = Object.keys(raw[0] ?? {}).filter((k) => /^\d{4}-\d{2}/.test(k));
  if (months.length === 0) throw new Error("clearances.csv has no month columns");
  const rows = raw.map((r) => ({
    country: r.country ?? "",
    job: r.job ?? "",
    group: r.group ?? "",
    sex: r.sex ?? "",
    byMonth: months.map((m) => Number(r[m]) || 0),
  }));
  return { months, groups: [...new Set(rows.map((r) => r.group))].sort(), rows };
}
