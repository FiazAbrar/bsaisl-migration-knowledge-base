/**
 * Who speaks in each YouTube video the guides cite: global/videos.csv, built by tools/build_videos.py. It tells the
 * model whose word a sentence in a guide is (parse.ts).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { readRows } from "./csv.ts";

export const VIDEOS_FILE = "global/videos.csv";

async function videoRows(kbDir: string): Promise<Record<string, string | undefined>[]> {
  let csv: string;
  try {
    csv = await readFile(path.join(kbDir, VIDEOS_FILE), "utf-8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
  return readRows(csv);
}

/** Each video's title, by YouTube id: what a source's card shows for a note of what someone said (cited.ts). */
export async function loadVideoTitles(kbDir: string): Promise<Map<string, string>> {
  return new Map(
    (await videoRows(kbDir)).flatMap((r) => (r.id && r.title ? [[r.id, r.title] as const] : [])),
  );
}

/** worker, returned, student, news, presenter, seller... by YouTube id; empty when nobody noted it. */
export async function loadVideos(kbDir: string): Promise<Map<string, string>> {
  let csv: string;
  try {
    csv = await readFile(path.join(kbDir, VIDEOS_FILE), "utf-8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return new Map();
    throw err;
  }
  return new Map(
    readRows(csv).map((r) => {
      if (!r.id) throw new Error("videos.csv has a row with no id");
      return [r.id, r.who_speaks ?? ""];
    }),
  );
}

/** The video a fact's link opens. */
export function videoId(url: string): string | undefined {
  return /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})/.exec(url)?.[1];
}
