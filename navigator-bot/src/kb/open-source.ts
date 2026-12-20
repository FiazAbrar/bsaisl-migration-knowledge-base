/**
 * The saved text of the source behind a fact, for open_source (src/ai/tools.ts). A reference is one of:
 *
 * - "saudi-arabia/A0001": a fact of one guide (fact ids repeat across guides, so the guide comes first). Its row in
 *   that guide's facts.csv names the saved copies in the guide's sources/ folder; the .md copy is read, else the .txt.
 * - "PN0123": a note of global/people.csv; the transcript of its video.
 * - "abcDEF12345@130": a video's transcript, at a second.
 *
 * The whole text comes back when it is up to SOURCE_WORDS; a longer one is cut to SOURCE_WORDS around the fact's
 * quote, or around the second for a video. A reference is also accepted as the guides write it ("⟨src
 * saudi-arabia/A0001 N0002⟩", the first fact), or as a bare fact id when only one guide has it.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { KnowledgeBase } from "./index.ts";
import { stampsOf, transcriptIndex } from "./transcripts.ts";
import { videoId } from "./videos.ts";

/** Most words of one source given at once: a whole page or video, nearly always. */
export const SOURCE_WORDS = 6000;

export interface OpenedSource {
  ref: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
  sourceType: string;
  official: boolean;
  /** A machine transcript of a video. */
  transcript: boolean;
  /** What the guide (or the note) takes from it, and the source's own words for that. */
  claim: string;
  quote: string;
  /** For a note: who speaks, what kind of note it is, whether they sell. */
  speaker?: string;
  kind?: string;
  sells?: boolean;
  text: string;
  /** Words in the whole source, and which of them `text` holds when it is cut. */
  words: number;
  excerpt?: string;
}

export type Ref =
  | { kind: "fact"; slug: string | undefined; id: string }
  | { kind: "note"; id: string }
  | { kind: "video"; video: string; second: number };

const FACT_ID = /^[A-Z]{1,3}\d{3,5}$/;

/** What a reference asks for, or nothing if it isn't one. */
export function parseRef(raw: string): Ref | undefined {
  const ref = raw
    .trim()
    .replace(/^[⟨[(]\s*/, "")
    .replace(/\s*[⟩\])]$/, "")
    .replace(/^src\s+/i, "")
    .trim();
  if (/^PN\d{4,}$/.test(ref)) return { kind: "note", id: ref };
  const video = /^([\w-]{11})@(\d+)$/.exec(ref);
  if (video) return { kind: "video", video: video[1] ?? "", second: Number(video[2]) };
  const fact = /^([a-z0-9-]+)\s*[/ :]\s*([A-Z]{1,3}\d{3,5})(?:[\s,]|$)/.exec(ref);
  if (fact) return { kind: "fact", slug: fact[1], id: fact[2] ?? "" };
  if (FACT_ID.test(ref)) return { kind: "fact", slug: undefined, id: ref };
  return undefined;
}

/** Words as they sit in a text, with where each starts and ends. */
function wordsOf(text: string): { start: number; end: number }[] {
  return [...text.matchAll(/\S+/g)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
}

/**
 * The whole text if it is up to `cap` words, else `cap` words with the one at character `anchor` in the middle (from
 * the top when there is no anchor). Line breaks are kept.
 */
export function excerptAround(
  text: string,
  anchor: number | undefined,
  cap = SOURCE_WORDS,
): { text: string; words: number; from: number; to: number } {
  const words = wordsOf(text);
  if (words.length <= cap) return { text: text.trim(), words: words.length, from: 1, to: words.length };
  const at = anchor === undefined ? 0 : words.filter((w) => w.start < anchor).length;
  const from = Math.max(0, Math.min(at - Math.floor(cap / 2), words.length - cap));
  const first = words[from];
  const last = words[from + cap - 1];
  return {
    text: first && last ? text.slice(first.start, last.end) : "",
    words: words.length,
    from: from + 1,
    to: from + cap,
  };
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Where a quote starts in a text, matched on its first words whatever the spacing; nothing if it isn't there. */
export function findQuote(text: string, quote: string): number | undefined {
  const words = quote
    .replace(/[«»"“”]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  for (const n of [10, 6, 3]) {
    const head = words.slice(0, n);
    if (head.length === 0 || head.join(" ").length < 10) continue;
    const m = new RegExp(head.map(escapeRe).join("\\s+"), "u").exec(text);
    if (m) return m.index;
  }
  return undefined;
}

interface Read {
  title: string;
  channel: string;
  published: string;
  /** The text without a transcript's header. */
  body: string;
  transcript: boolean;
}

/** A saved file as text: a transcript's header taken off, pictures and runs of blank lines dropped. */
function readSaved(raw: string): Read {
  const header = (key: string) => new RegExp(`^- ${key}: (.*)$`, "m").exec(raw)?.[1]?.trim() ?? "";
  const at = raw.indexOf("## Transcript");
  const transcript = at >= 0 && /^- video: /m.test(raw.slice(0, at));
  const published = header("published");
  const body = (transcript ? raw.slice(at + "## Transcript".length) : raw)
    .replace(/!\[[^\]\n]*\]\([^)\n]*\)/g, "")
    .replace(/\n{3,}/g, "\n\n");
  return {
    title: transcript ? header("title") : "",
    channel: transcript ? header("channel") : "",
    published: /^\d{8}$/.test(published)
      ? `${published.slice(0, 4)}-${published.slice(4, 6)}-${published.slice(6)}`
      : published,
    body,
    transcript,
  };
}

/** Where to centre a long source: the second asked for in a transcript, else the quote. */
function anchorOf(read: Read, second: number | undefined, quote: string): number | undefined {
  if (read.transcript && second !== undefined) {
    const stamps = stampsOf(read.body);
    const before = stamps.filter((s) => s.at <= second).at(-1) ?? stamps[0];
    if (before) return before.index;
  }
  return quote ? findQuote(read.body, quote) : undefined;
}

function excerptNote(from: number, to: number, words: number, centred: string): string {
  return `words ${from} to ${to} of ${words}, centred on ${centred}`;
}

/** Only a file directly in the guide's sources/ folder; a name that climbs out of it is refused. */
function savedPath(kbDir: string, folder: string, file: string): string | undefined {
  const dir = path.resolve(kbDir, folder, "sources");
  const full = path.resolve(dir, file);
  return full.startsWith(dir + path.sep) ? full : undefined;
}

/** .md first, then .txt: the copies the bot can read. */
function readable(files: readonly string[]): string[] {
  const rank = (f: string) => (f.endsWith(".md") ? 0 : f.endsWith(".txt") ? 1 : 2);
  return files.filter((f) => rank(f) < 2).sort((a, b) => rank(a) - rank(b));
}

async function firstReadable(paths: readonly (string | undefined)[]): Promise<string | undefined> {
  for (const p of paths) {
    if (!p) continue;
    try {
      return await readFile(p, "utf-8");
    } catch {
      // The next copy.
    }
  }
  return undefined;
}

async function openFact(kb: KnowledgeBase, slug: string | undefined, id: string) {
  const guides = slug ? [slug] : kb.guidesWithFact(id);
  if (guides.length === 0)
    return {
      error: `No fact ${id}${slug ? ` in the ${slug} guide` : ""}. Give the reference as the guide writes it.`,
    };
  if (guides.length > 1)
    return {
      error: `Fact ${id} is in several guides (${guides.join(", ")}): give the guide too, as in "${guides[0]}/${id}".`,
    };
  const theSlug = guides[0] ?? "";
  const fact = kb.fact(theSlug, id);
  const guide = kb.guide(theSlug);
  if (!fact || !guide) return { error: `No fact ${id} in the ${theSlug} guide.` };
  const raw = await firstReadable(
    readable(fact.savedFiles).map((f) => savedPath(kb.meta.kbDir, guide.folder, f)),
  );
  if (raw === undefined) return { error: "The saved copy of this source can't be read. Go on without it." };
  const read = readSaved(raw);
  const second = videoId(fact.url) ? Number(/[?&]t=(\d+)/.exec(fact.url)?.[1] ?? Number.NaN) : Number.NaN;
  const at = anchorOf(read, Number.isNaN(second) ? undefined : second, fact.quote);
  const cut = excerptAround(read.body, at);
  const opened: OpenedSource = {
    ref: `${theSlug}/${id}`,
    title: fact.title || read.title,
    publisher: fact.publisher || read.channel,
    date: fact.pageDate || read.published,
    url: fact.url,
    sourceType: fact.sourceType,
    official: fact.sourceType.startsWith("official"),
    transcript: read.transcript,
    claim: fact.claim,
    quote: fact.quote,
    text: cut.text,
    words: cut.words,
    ...(cut.words > SOURCE_WORDS
      ? {
          excerpt: excerptNote(
            cut.from,
            cut.to,
            cut.words,
            at === undefined ? "the start (the quote wasn't found)" : "the fact",
          ),
        }
      : {}),
  };
  return opened;
}

/** A video's transcript, cut around a second (and a quote, when the transcript has no times there). */
export async function openTranscript(
  kb: KnowledgeBase,
  video: string,
  second: number | undefined,
  quote = "",
  cap = SOURCE_WORDS,
): Promise<{ read: Read; cut: ReturnType<typeof excerptAround>; centred: boolean } | undefined> {
  const file = (await transcriptIndex(kb.meta.kbDir)).get(video);
  if (!file) return undefined;
  const raw = await firstReadable([file]);
  if (raw === undefined) return undefined;
  const read = readSaved(raw);
  const at = anchorOf(read, second, quote);
  return { read, cut: excerptAround(read.body, at, cap), centred: at !== undefined };
}

async function openVideo(
  kb: KnowledgeBase,
  ref: string,
  video: string,
  second: number | undefined,
  about: Pick<OpenedSource, "claim" | "quote"> & Partial<OpenedSource>,
): Promise<OpenedSource | { error: string }> {
  const found = await openTranscript(kb, video, second, about.quote);
  if (!found) return { error: "No transcript for that video. Go on without it." };
  const { read, cut, centred } = found;
  return {
    ref,
    title: read.title,
    publisher: read.channel,
    date: read.published,
    url: `https://www.youtube.com/watch?v=${video}${second !== undefined ? `&t=${second}s` : ""}`,
    sourceType: "video",
    official: false,
    transcript: true,
    text: cut.text,
    words: cut.words,
    ...(cut.words > SOURCE_WORDS
      ? {
          excerpt: excerptNote(
            cut.from,
            cut.to,
            cut.words,
            centred ? `second ${second ?? 0}` : "the start of the video",
          ),
        }
      : {}),
    ...about,
  };
}

/** The source behind a reference, or why it can't be opened. */
export async function openSource(kb: KnowledgeBase, raw: string): Promise<OpenedSource | { error: string }> {
  const ref = parseRef(raw);
  if (!ref)
    return {
      error:
        'Not a reference. Give one as the guides write it after a sentence ("saudi-arabia/A0001"), a note id ' +
        '("PN0123") or a video and second ("abcDEF12345@130").',
    };
  if (ref.kind === "fact") return openFact(kb, ref.slug, ref.id);
  if (ref.kind === "video") return openVideo(kb, raw.trim(), ref.video, ref.second, { claim: "", quote: "" });
  const note = kb.people.find((n) => n.id === ref.id);
  if (!note) return { error: "No note with that id. Use an id people_like_you gave you." };
  return openVideo(kb, note.id, note.video, note.second, {
    claim: note.claim,
    quote: note.quote,
    speaker: note.who,
    kind: note.kind,
    sells: note.sells,
  });
}
