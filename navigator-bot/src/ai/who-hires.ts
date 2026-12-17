/**
 * who_hires: for a job, which countries Bangladesh cleared people for this year. The model picks the kind of work by
 * meaning from a fixed list, so a trade in any language finds it (a scrap dealer, "ভাঙারি", is in no job name), and may
 * add words for the exact job. The exact job comes first, then the kind of work, each with its last three months
 * apart: 788 people with none since October is a door that has shut. It also names the section of each country's guide
 * that says whether it is open, because a count doesn't.
 */
import type { Clearance, Clearances } from "../kb/clearances.ts";
import type { KnowledgeBase } from "../kb/index.ts";

const MAX_COUNTRIES = 10;
const MAX_JOBS = 12;
const RECENT = 3;

interface Tally {
  total: number;
  women: number;
  recent: number[];
}

const sum = (n: readonly number[]) => n.reduce((a, b) => a + b, 0);

/** Rows added up by a key, biggest first. */
function tally(rows: readonly Clearance[], key: (r: Clearance) => string): [string, Tally][] {
  const by = new Map<string, Tally>();
  for (const r of rows) {
    const t = by.get(key(r)) ?? { total: 0, women: 0, recent: Array(RECENT).fill(0) };
    const n = sum(r.byMonth);
    t.total += n;
    if (r.sex === "female") t.women += n;
    r.byMonth.slice(-RECENT).forEach((v, i) => {
      t.recent[i] = (t.recent[i] ?? 0) + v;
    });
    by.set(key(r), t);
  }
  return [...by].sort(([, a], [, b]) => b.total - a.total);
}

/** Fewer than this under their own trade's name: nobody's road, so the guides can't say much about it. */
const FEW = 200;

/** "nearly stopped" when the last three months run at under a fifth of the months before them. */
function trend(t: Tally, months: number): string {
  const before = (t.total - sum(t.recent)) / Math.max(1, months - RECENT);
  return t.total >= 50 && sum(t.recent) / RECENT < before / 5 ? ", NEARLY STOPPED" : "";
}

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
/** "2026-12 to 16" as "Dec (to the 16th)". */
function monthName(m: string): string {
  const [, month = "", day] = /^\d{4}-(\d{2})(?: to (\d+))?/.exec(m) ?? [];
  return `${MONTHS[Number(month) - 1] ?? m}${day ? ` (to the ${day}th)` : ""}`;
}

/** The section that says whether a country is open: in its own guide, or in the one on other destinations. */
export function openSection(kb: KnowledgeBase, country: string): number | undefined {
  const name = country.replace(/\s*\(.*\)/, "");
  const guide = kb
    .listGuides("country")
    .find((g) => (g.title.split(":")[0] ?? "").trim().toLowerCase() === name.toLowerCase());
  const own = guide && kb.sections.find((s) => s.slug === guide.slug && /\bopen\b/i.test(s.path));
  if (own) return own.id;
  return kb.sections.find(
    (s) => s.slug === "other-destinations" && s.level > 2 && name.startsWith(s.path.split(" > ")[0] ?? "\n"),
  )?.id;
}

/** The words to look for in job names, from the start of a word: "recycl" finds "Recycling Worker". */
function wordTests(words: readonly string[]): RegExp[] {
  return words
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length > 2)
    .map((w) => new RegExp(`(?<![a-z])${w.replace(/[^a-z0-9 ]/g, ".")}`, "i"));
}

/** Hardly anyone goes under these names. */
export function isRare(data: Clearances, words: readonly string[]): boolean {
  const tests = wordTests(words);
  return sum(data.rows.filter((r) => tests.some((t) => t.test(r.job))).flatMap((r) => r.byMonth)) < FEW;
}

export function whoHires(
  kb: KnowledgeBase,
  data: Clearances,
  groups: readonly string[],
  words: readonly string[],
): string {
  const recentNames = data.months.slice(-RECENT).map(monthName);
  const show = ([name, t]: [string, Tally]) =>
    `${name}: ${t.total}${t.women > 0 ? ` (${t.women} women)` : ""}; ${t.recent.map((n, i) => `${recentNames[i]} ${n}`).join(", ")}${trend(t, data.months.length)}`;
  const out: string[] = [];
  const countries = new Set<string>();

  const tests = wordTests(words);
  if (tests.length > 0) {
    const jobs = tally(
      data.rows.filter((r) => tests.some((t) => t.test(r.job))),
      (r) => `"${r.job}", ${r.country}`,
    );
    out.push(
      `The exact job (names holding ${words.join(", ")}):`,
      ...(jobs.length > 0
        ? jobs.slice(0, MAX_JOBS).map((j) => `- ${show(j)}`)
        : ["- nobody under such a name"]),
    );
    if (jobs.length > MAX_JOBS)
      out.push(`- and ${sum(jobs.slice(MAX_JOBS).map(([, t]) => t.total))} more people under other names`);
    for (const [name] of jobs.slice(0, 4)) countries.add(name.replace(/^".*", /, ""));
  }
  for (const group of groups.length > 0 ? groups : [undefined]) {
    const rows = group ? data.rows.filter((r) => r.group === group) : data.rows;
    const by = tally(rows, (r) => r.country);
    out.push(
      "",
      group
        ? `This kind of work, "${group}", ${sum(by.map(([, t]) => t.total))} people:`
        : "All work, by country:",
      ...by.slice(0, MAX_COUNTRIES).map((c) => `- ${show(c)}`),
    );
    if (group)
      out.push(
        `  Commonest names on the papers: ${tally(rows, (r) => r.job)
          .slice(0, 5)
          .map(([job, t]) => `${job} (${t.total})`)
          .join(", ")}`,
      );
    for (const [name] of by.slice(0, 5)) countries.add(name);
  }
  const next = [...countries].map((c) => {
    const id = openSection(kb, c);
    return id ? `${c} [${id}]` : `${c} (no guide: search the web)`;
  });
  const year = data.months[0]?.slice(0, 4) ?? "";
  out.push(
    "",
    `People Bangladesh's government cleared to go, ${monthName(data.months[0] ?? "")} to ${monthName(data.months.at(-1) ?? "")} ${year}. It shows where people go and whether it has stopped, not that the job is good, ` +
      "nor that it is the job on the paper. Say it is the government's count.",
    `Before you name a country, read whether it is open: ${next.join(", ")}.`,
  );
  return out.join("\n").trim();
}
