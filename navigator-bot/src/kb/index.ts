/**
 * The knowledge base in memory: every guide split into sections, and each cited fact's source.
 * Built from the guides at start-up and after every update; never written back.
 */

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { CLEARANCES_FILE, type Clearances, loadClearances, NO_CLEARANCES } from "./clearances.ts";
import { countryButtons } from "./countries.ts";
import { readRows } from "./csv.ts";
import { discover, type GuideKind } from "./discover.ts";
import { countedText, type FactKinds, parseDoc } from "./parse.ts";
import { loadPeople, PEOPLE_FILE, type PersonNote } from "./people.ts";
import { loadVideos, loadVideoTitles, VIDEOS_FILE, videoId } from "./videos.ts";

const run = promisify(execFile);

export interface Guide {
  slug: string;
  title: string;
  kind: GuideKind;
  folder: string;
  docSha1: string;
  docModified: string;
}

export interface Section {
  id: number;
  slug: string;
  path: string;
  heading: string;
  level: number;
  part: number;
  text: string;
  facts: string[];
  openQuestions: boolean;
  words: number;
}

export interface Fact {
  id: string;
  slug: string;
  url: string;
  publisher: string;
  sourceType: string;
  status: string;
  pageDate: string;
  /** What the fact says, from facts.csv: named in a sentence's marker when only this fact of several is news. */
  claim: string;
  /** The source's own words the fact rests on. */
  quote: string;
  /** The saved copies of the source, in the guide's sources/ folder ("page.md;page.txt" in facts.csv). */
  savedFiles: string[];
  /** The source's title, from sources.csv. */
  title: string;
}

export interface KbMeta {
  builtAt: string;
  kbDir: string;
  guidesUpdated: string;
  commit: string | undefined;
  warnings: string[];
}

export class KnowledgeBase {
  readonly meta: KbMeta;
  readonly guides: readonly Guide[];
  readonly sections: readonly Section[];
  /** The government's count of people cleared this year, by job and country (clearances.ts). */
  readonly clearances: Clearances;
  private readonly facts: Map<string, Fact>;
  /** What people who were there said (people.ts). */
  readonly people: readonly PersonNote[];

  private constructor(
    meta: KbMeta,
    guides: Guide[],
    sections: Section[],
    facts: Fact[],
    people: readonly PersonNote[],
    clearances: Clearances,
  ) {
    this.meta = meta;
    this.guides = guides;
    this.sections = sections;
    this.people = people;
    this.clearances = clearances;
    this.facts = new Map(facts.map((f) => [`${f.slug}\u0000${f.id}`, f]));
  }

  /** Read every guide under kbDir. One broken guide is skipped with a warning; it never stops the rest. */
  static async build(kbDir: string, commit?: string): Promise<KnowledgeBase> {
    const files = await discover(kbDir);
    const warnings: string[] = [];
    const guides: Guide[] = [];
    const sections: Section[] = [];
    const facts: Fact[] = [];
    let videos = new Map<string, string>();
    try {
      videos = await loadVideos(kbDir);
    } catch (err) {
      warnings.push(`${VIDEOS_FILE} unreadable (${(err as Error).name}); speakers not named`);
    }
    let clearances = NO_CLEARANCES;
    try {
      clearances = await loadClearances(kbDir);
    } catch (err) {
      warnings.push(`${CLEARANCES_FILE} unreadable (${(err as Error).name}); no counts of who hires`);
    }
    let people: PersonNote[] = [];
    try {
      people = await loadPeople(kbDir);
      const titles = await loadVideoTitles(kbDir).catch(() => new Map<string, string>());
      people = people.map((n) => ({ ...n, title: titles.get(n.video) ?? "" }));
    } catch (err) {
      warnings.push(`${PEOPLE_FILE} unreadable (${(err as Error).name}); nobody's own words`);
    }

    for (const file of files) {
      let factRows: Fact[] = [];
      try {
        factRows = await loadFacts(path.dirname(file.docPath), file.slug);
      } catch (err) {
        warnings.push(`${file.slug}: facts.csv unreadable (${(err as Error).name}); sources not labelled`);
      }
      const kinds: FactKinds = new Map(
        factRows.map((f) => {
          const video = videoId(f.url);
          return [
            f.id,
            {
              sourceType: f.sourceType,
              year: f.pageDate.slice(0, 4),
              ...(video ? { speaker: videos.get(video) ?? "" } : {}),
              claim: f.claim,
            },
          ];
        }),
      );
      let raw: Buffer;
      try {
        raw = await readFile(file.docPath);
      } catch (err) {
        warnings.push(`${file.slug}: doc.md unreadable (${(err as Error).name}); guide skipped`);
        continue;
      }
      const parsed = parseDoc(new TextDecoder("utf-8", { fatal: false }).decode(raw), file.slug, kinds);
      if (parsed.sections.length === 0) {
        warnings.push(`${file.slug}: doc.md has no text under its headings; guide skipped`);
        continue;
      }
      const modified = (await stat(file.docPath)).mtime.toISOString().replace(/\.\d{3}Z$/, "Z");
      guides.push({
        slug: file.slug,
        title: parsed.title,
        kind: file.kind,
        folder: file.folder,
        docSha1: createHash("sha1").update(raw).digest("hex"),
        docModified: modified,
      });
      for (const s of parsed.sections) {
        sections.push({
          id: sections.length + 1,
          slug: file.slug,
          ...s,
          words: countedText(s.text).split(/\s+/).filter(Boolean).length,
        });
      }
      facts.push(...factRows);
    }

    const meta: KbMeta = {
      builtAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      kbDir,
      guidesUpdated: await guidesUpdated(kbDir),
      commit,
      warnings,
    };
    return new KnowledgeBase(meta, guides, sections, facts, people, clearances);
  }

  /** Number of sections per guide, used to refuse a broken update. */
  sectionCounts(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const s of this.sections) counts[s.slug] = (counts[s.slug] ?? 0) + 1;
    return counts;
  }

  guide(slug: string): Guide | undefined {
    return this.guides.find((g) => g.slug === slug);
  }

  listGuides(kind?: GuideKind): Guide[] {
    return this.guides.filter((g) => kind === undefined || g.kind === kind);
  }

  /** The web page's country buttons. */
  countryButtons(): ReturnType<typeof countryButtons> {
    return countryButtons(this.listGuides("country"));
  }

  /** The headings of one guide, for the AI to pick sections from. */
  contents(slug: string): Pick<Section, "id" | "path" | "part" | "words" | "openQuestions">[] {
    return this.sections
      .filter((s) => s.slug === slug)
      .map(({ id, path, part, words, openQuestions }) => ({ id, path, part, words, openQuestions }));
  }

  section(id: number): (Section & { guide: string }) | undefined {
    const s = this.sections[id - 1];
    if (!s || s.id !== id) return undefined;
    return { ...s, guide: this.guide(s.slug)?.title ?? s.slug };
  }

  /** One fact of one guide. Fact ids repeat across guides, so the guide is needed. */
  fact(slug: string, id: string): Fact | undefined {
    return this.facts.get(`${slug}\u0000${id}`);
  }

  /** The guides that have a fact with this id. */
  guidesWithFact(id: string): string[] {
    return this.guides.map((g) => g.slug).filter((slug) => this.facts.has(`${slug}\u0000${id}`));
  }

  sourcesFor(slug: string, factIds: readonly string[]): Fact[] {
    return factIds.map((id) => this.facts.get(`${slug}\u0000${id}`)).filter((f) => f !== undefined);
  }

  info(): KbMeta & { sections: number; guides: number } {
    return { ...this.meta, sections: this.sections.length, guides: this.guides.length };
  }
}

export async function loadFacts(folder: string, slug: string): Promise<Fact[]> {
  let factsCsv: string;
  try {
    factsCsv = await readFile(path.join(folder, "facts.csv"), "utf-8");
  } catch {
    return [];
  }
  const publishers = new Map<string, string>();
  const titles = new Map<string, string>();
  try {
    const sources = readRows(await readFile(path.join(folder, "sources.csv"), "utf-8")) as Record<
      string,
      string
    >[];
    for (const r of sources) {
      publishers.set(r.url ?? "", r.publisher ?? "");
      titles.set(r.url ?? "", r.title ?? "");
    }
  } catch {
    // No sources.csv: facts keep an empty publisher.
  }
  const rows = readRows(factsCsv) as Record<string, string>[];
  return rows.map((r) => {
    if (r.id === undefined) throw new Error("facts.csv has no id column");
    return {
      id: r.id,
      slug,
      url: r.url ?? "",
      publisher: publishers.get(r.url ?? "") ?? "",
      sourceType: r.source_type ?? "",
      status: r.status ?? "",
      pageDate: r.page_date ?? "",
      claim: r.claim ?? "",
      quote: r.quote ?? "",
      savedFiles: (r.saved_file ?? "")
        .split(";")
        .map((f) => f.trim())
        .filter(Boolean),
      title: titles.get(r.url ?? "") ?? "",
    };
  });
}

/** Date (YYYY-MM-DD) of the newest commit that changed the guides, or of the newest commit, or today. */
async function guidesUpdated(kbDir: string): Promise<string> {
  for (const args of [
    ["log", "-1", "--format=%cs", "--", "countries", "global", "agencies"],
    ["log", "-1", "--format=%cs"],
  ]) {
    try {
      const { stdout } = await run("git", ["-C", kbDir, ...args], { timeout: 20_000 });
      if (/^\d{4}-\d{2}-\d{2}$/.test(stdout.trim())) return stdout.trim();
    } catch {
      break;
    }
  }
  return new Date().toISOString().slice(0, 10);
}

export const SHRINK_LIMIT = 0.5;
export const SHRINK_MIN_SECTIONS = 20;

/** Reasons a new set of guides looks broken next to the old one (empty = fine). */
export function compareCounts(old: Record<string, number>, next: Record<string, number>): string[] {
  const problems = Object.keys(old)
    .sort()
    .filter((slug) => !(slug in next))
    .map((slug) => `guide '${slug}' disappeared`);
  for (const [slug, nOld] of Object.entries(old).sort(([a], [b]) => a.localeCompare(b))) {
    const nNew = next[slug];
    if (nNew !== undefined && nOld >= SHRINK_MIN_SECTIONS && nNew < SHRINK_LIMIT * nOld) {
      problems.push(`guide '${slug}' shrank from ${nOld} to ${nNew} sections`);
    }
  }
  return problems;
}
