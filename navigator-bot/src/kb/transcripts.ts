/**
 * The transcripts of the videos behind people.csv, so the model can read what was said around a note's minute
 * (open_source in src/ai/tools.ts, through open-source.ts). They sit in the knowledge base as markdown: passes/.../transcripts/<id>.md
 * and <guide>/sources/yt-<id>.md, each with a header and lines like "[1:05] text".
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const VIDEO_ID = /^(?:yt-)?([\w-]{11})\.md$/;

/** Video id to file, found once per knowledge-base folder. */
const indexes = new Map<string, Promise<Map<string, string>>>();

async function walk(dir: string, out: Map<string, string>): Promise<void> {
  let entries: import("node:fs").Dirent[];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (e.name.startsWith(".") || e.name === "node_modules" || e.name === "navigator-bot") continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walk(full, out);
    else {
      const id = VIDEO_ID.exec(e.name)?.[1];
      const inPlace =
        path.basename(dir) === "transcripts" ||
        (path.basename(dir) === "sources" && e.name.startsWith("yt-"));
      // A road's own transcript wins over a guide's saved copy: it is the one the notes were taken from.
      if (id && inPlace && (!out.has(id) || path.basename(dir) === "transcripts")) out.set(id, full);
    }
  }
}

export function transcriptIndex(kbDir: string): Promise<Map<string, string>> {
  let index = indexes.get(kbDir);
  if (!index) {
    const found = new Map<string, string>();
    index = walk(kbDir, found).then(() => found);
    indexes.set(kbDir, index);
  }
  return index;
}

export interface TranscriptPassage {
  title: string;
  channel: string;
  published: string;
  /** "[m:ss] text" lines, the minute or so before the second asked for and two after. */
  lines: string[];
}

// "[1:05]", "[1:02:05]", and two older forms: "[m:8s]" (seconds) and "[m:1:05s]". Often several on one line.
const STAMP = /\[(?:m:)?(?:(\d+):)?(?:(\d+):)?(\d+)s?\]/g;
const MAX_WORDS = 700;

function seconds(m: RegExpExecArray): number {
  const [a, b, c] = [m[1], m[2], m[3]].map((x) => (x === undefined ? undefined : Number(x)));
  if (a !== undefined && b !== undefined) return a * 3600 + b * 60 + (c ?? 0);
  if (a !== undefined) return a * 60 + (c ?? 0);
  return c ?? 0;
}

/** Every time stamp in a transcript: the second it gives and where it sits. */
export function stampsOf(body: string): { at: number; index: number }[] {
  return [...body.matchAll(STAMP)].map((m) => ({ at: seconds(m), index: m.index }));
}

export function passageOf(text: string, second: number | undefined, quote = ""): TranscriptPassage {
  const header = (key: string) => new RegExp(`^- ${key}: (.*)$`, "m").exec(text)?.[1]?.trim() ?? "";
  const body = text.slice(Math.max(0, text.indexOf("## Transcript")));
  const stamps = [...body.matchAll(STAMP)];
  const timed = stamps.map((m, i) => {
    const end = stamps[i + 1]?.index ?? body.length;
    const at = seconds(m);
    const said = body
      .slice((m.index ?? 0) + m[0].length, end)
      .replace(/\s+/g, " ")
      .trim();
    return { at, line: `[${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}] ${said}` };
  });
  const from = (second ?? 0) - 60;
  const to = (second ?? 0) + 120;
  const lines: string[] = [];
  let words = 0;
  for (const t of timed) {
    if (t.at < from || t.at > to) continue;
    words += t.line.split(/\s+/).length;
    if (words > MAX_WORDS) break;
    lines.push(t.line);
  }
  // One long stretch with a single time on it: find the note's own words and give the words around them.
  if (lines.length === 0 || (lines.length === 1 && (lines[0] ?? "").split(/\s+/).length > MAX_WORDS / 2)) {
    const flat = body.replace(/\s+/g, " ");
    const key = quote.replace(/\s+/g, " ").trim().slice(0, 25);
    const at = key ? flat.indexOf(key) : -1;
    const words = flat.split(" ");
    const atWord = at >= 0 ? flat.slice(0, at).split(" ").length : 0;
    const start = Math.max(0, atWord - MAX_WORDS / 2);
    lines.splice(0, lines.length, words.slice(start, start + MAX_WORDS).join(" "));
  }
  const published = header("published");
  return {
    title: header("title"),
    channel: header("channel"),
    published: /^\d{8}$/.test(published)
      ? `${published.slice(0, 4)}-${published.slice(4, 6)}-${published.slice(6)}`
      : published,
    lines,
  };
}

/** The passage around a second of a video, or nothing if its transcript isn't in the knowledge base. */
export async function readTranscript(
  kbDir: string,
  video: string,
  second: number | undefined,
  quote = "",
): Promise<TranscriptPassage | undefined> {
  const file = (await transcriptIndex(kbDir)).get(video);
  if (!file) return undefined;
  return passageOf(await readFile(file, "utf-8"), second, quote);
}
