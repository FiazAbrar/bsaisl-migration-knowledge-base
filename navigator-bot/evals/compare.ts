/**
 * Compare eval runs (CSV files from evals/run.ts) without spending anything:
 *
 *   node evals/compare.ts <before.csv[,before2.csv]> <after.csv[,after2.csv]>
 *
 * For each side: the rate of every check, averaged over its runs. Then the paired comparison, question by
 * question: those that passed in every "before" run and failed in an "after" run, and the reverse. A single
 * 41-question run moves by about 3 passes on its own, so trust a change only if it holds in every run.
 * Errors (no answer came back) are left out of every rate.
 */
/* biome-ignore-all lint/suspicious/noConsole: a command-line tool prints to the console */
import { readFileSync } from "node:fs";
import { parse as parseCsv } from "csv-parse/sync";

type Row = Record<string, string>;

function load(files: string): Row[][] {
  return files
    .split(",")
    .map((f) => parseCsv(readFileSync(f.trim(), "utf-8"), { columns: true, bom: true }) as Row[]);
}

const yes = (v: string | undefined) => v === "yes";
const answered = (r: Row) => !(yes(r.error) || (r.answer ?? "").startsWith("ERROR:"));
const pct = (n: number, d: number) => (d === 0 ? "-" : `${Math.round((100 * n) / d)}%`);

/** The rate of each check over one run's answered questions. */
function rates(rows: Row[]): Record<string, string> {
  const a = rows.filter(answered);
  const n = a.length;
  const count = (f: (r: Row) => boolean) => a.filter(f).length;
  const sum = (k: string) => a.reduce((s, r) => s + (Number(r[k]) || 0), 0);
  // A run saved before a column existed (or rebuilt from its log) shows "-" for it, not a false 0%.
  const columns = new Set(Object.keys(rows[0] ?? {}));
  const out: Record<string, string> = {
    answered: `${n}/${rows.length}`,
    pass: `${count((r) => yes(r.pass))} (${pct(
      count((r) => yes(r.pass)),
      n,
    )})`,
  };
  const needs: Record<string, string> = {
    critical: "covers_critical",
    "points stated": "points_total",
    "covers required": "covers_required",
    faithful: "faithful",
    "no scope errors": "scope_errors",
    "no forbidden": "violations",
    "numbers in guide": "unsupported_numbers",
    "over 180 words": "words",
    "avg words": "words",
    "$ per answer": "answer_cost_usd",
    "avg seconds": "seconds",
  };
  const all: Record<string, string> = {
    answered: `${n}/${rows.length}`,
    pass: `${count((r) => yes(r.pass))} (${pct(
      count((r) => yes(r.pass)),
      n,
    )})`,
    critical:
      "covers_critical" in (a[0] ?? {})
        ? pct(
            count((r) => yes(r.covers_critical)),
            n,
          )
        : "-",
    "points stated": "points_total" in (a[0] ?? {}) ? pct(sum("points_stated"), sum("points_total")) : "-",
    "covers required": pct(
      count((r) => yes(r.covers_required)),
      n,
    ),
    faithful: pct(
      count((r) => yes(r.faithful)),
      n,
    ),
    "no scope errors": pct(
      count((r) => !r.scope_errors),
      n,
    ),
    "no forbidden": pct(
      count((r) => !r.violations),
      n,
    ),
    "numbers in guide": pct(
      count((r) => !r.unsupported_numbers),
      n,
    ),
    "over 180 words": String(count((r) => Number(r.words) > 180)),
    "avg words": String(Math.round(sum("words") / Math.max(n, 1))),
    "$ per answer": (sum("answer_cost_usd") / Math.max(n, 1)).toFixed(4),
    "avg seconds": (sum("seconds") / Math.max(n, 1)).toFixed(1),
  };
  for (const [k, v] of Object.entries(all)) if (!(k in out)) out[k] = columns.has(needs[k] ?? k) ? v : "-";
  return out;
}

function side(name: string, runs: Row[][]): void {
  console.log(`\n${name} (${runs.length} run${runs.length > 1 ? "s" : ""}):`);
  const all = runs.map(rates);
  for (const k of Object.keys(all[0] ?? {}))
    console.log(`  ${k.padEnd(17)} ${all.map((r) => r[k]).join("  |  ")}`);
}

/** Per question: how many of a side's runs passed it, out of the runs that answered it. */
function passCounts(runs: Row[][]): Map<string, { pass: number; of: number }> {
  const out = new Map<string, { pass: number; of: number }>();
  for (const run of runs)
    for (const r of run) {
      const id = r.id ?? "";
      const c = out.get(id) ?? { pass: 0, of: 0 };
      if (answered(r)) {
        c.of++;
        if (yes(r.pass)) c.pass++;
      }
      out.set(id, c);
    }
  return out;
}

const [beforeArg, afterArg] = process.argv.slice(2);
if (!beforeArg || !afterArg) {
  console.log("Usage: node evals/compare.ts <before.csv[,more]> <after.csv[,more]>");
  process.exit(1);
}
const before = load(beforeArg);
const after = load(afterArg);
side("Before", before);
side("After", after);

const b = passCounts(before);
const a = passCounts(after);
const better: string[] = [];
const worse: string[] = [];
const mixed: string[] = [];
for (const [id, x] of a) {
  const y = b.get(id);
  if (!y || x.of === 0 || y.of === 0) continue;
  if (y.pass === 0 && x.pass === x.of) better.push(id);
  else if (y.pass === y.of && x.pass === 0) worse.push(id);
  else if (y.pass !== 0 || x.pass !== 0)
    if (y.pass / y.of !== x.pass / x.of) mixed.push(`${id} ${y.pass}/${y.of}→${x.pass}/${x.of}`);
}
const newOnes = [...a.keys()].filter((id) => !b.has(id));
console.log(
  `\nFailed in every run before, passed in every run after (${better.length}): ${better.join(" ") || "-"}`,
);
console.log(
  `Passed in every run before, failed in every run after (${worse.length}): ${worse.join(" ") || "-"}`,
);
console.log(`Changed, not in every run (${mixed.length}): ${mixed.join(", ") || "-"}`);
if (newOnes.length) console.log(`Only in the after runs: ${newOnes.join(" ")}`);
