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
import { type FactKinds, parseDoc } from "./parse.ts";
import { loadVideos, maySend, VIDEOS_FILE, type Video, videoIn } from "./videos.ts";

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
  private readonly videos: ReadonlyMap<string, Video>;

  private constructor(
    meta: KbMeta,
    guides: Guide[],
    sections: Section[],
    facts: Fact[],
    videos: ReadonlyMap<string, Video>,
    clearances: Clearances,
  ) {
    this.meta = meta;
    this.guides = guides;
    this.sections = sections;
    this.videos = videos;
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
    let videos = new Map<string, Video>();
    try {
      videos = await loadVideos(kbDir);
    } catch (err) {
      warnings.push(`${VIDEOS_FILE} unreadable (${(err as Error).name}); no video is offered`);
    }
    let clearances = NO_CLEARANCES;
    try {
      clearances = await loadClearances(kbDir);
    } catch (err) {
      warnings.push(`${CLEARANCES_FILE} unreadable (${(err as Error).name}); no counts of who hires`);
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
          const link = videoIn(f.url);
          const video = link && videos.get(link.id);
          return [
            f.id,
            {
              sourceType: f.sourceType,
              year: f.pageDate.slice(0, 4),
              ...(link
                ? {
                    video: {
                      speaker: video?.speaker ?? "",
                      send: link.seconds !== undefined && maySend(video),
                      wentWell: video?.wentWell ?? false,
                    },
                  }
                : {}),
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
          words: s.text.split(/\s+/).filter(Boolean).length,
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
    return new KnowledgeBase(meta, guides, sections, facts, videos, clearances);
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

  sourcesFor(slug: string, factIds: readonly string[]): Fact[] {
    return factIds.map((id) => this.facts.get(`${slug}\u0000${id}`)).filter((f) => f !== undefined);
  }

  /** The link to the moment in a video that backs a fact, or nothing if the video may not be sent (videos.ts). */
  videoLink(slug: string, factId: string): string | undefined {
    const link = videoIn(this.facts.get(`${slug}\u0000${factId}`)?.url ?? "");
    if (link?.seconds === undefined || !maySend(this.videos.get(link.id))) return undefined;
    return `https://youtu.be/${link.id}?t=${link.seconds}`;
  }

  /** It went well for the man in this fact's video: sent only with advice to take that road (tools.ts). */
  videoWentWell(slug: string, factId: string): boolean {
    const link = videoIn(this.facts.get(`${slug}\u0000${factId}`)?.url ?? "");
    return Boolean(link && this.videos.get(link.id)?.wentWell);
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
  try {
    const sources = readRows(await readFile(path.join(folder, "sources.csv"), "utf-8")) as Record<
      string,
      string
    >[];
    for (const r of sources) publishers.set(r.url ?? "", r.publisher ?? "");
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
