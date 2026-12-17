/**
 * Who speaks in each YouTube video the guides cite: global/videos.csv, built by tools/build_videos.py. It tells
 * the model whose word a sentence is, and decides which videos may be sent to a person (src/ai/video-line.ts).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { readRows } from "./csv.ts";

export const VIDEOS_FILE = "global/videos.csv";

export interface Video {
  /** worker, returned, student, news, presenter, seller...; empty when nobody noted it. */
  speaker: string;
  ownStory: boolean;
  /** It went well for him. */
  wentWell: boolean;
  /** 1 to 5, as judged by whoever watched it. */
  worth: number;
}

/** The videos by YouTube id. No file: no videos, so none is ever sent. */
export async function loadVideos(kbDir: string): Promise<Map<string, Video>> {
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
      return [
        r.id,
        {
          speaker: r.who_speaks ?? "",
          ownStory: r.own_story === "yes",
          wentWell: r.outcome === "good",
          worth: Number(r.worth) || 0,
        },
      ];
    }),
  );
}

/** The video a fact's link opens, and the second it opens at if the link gives one. */
export function videoIn(url: string): { id: string; seconds: number | undefined } | undefined {
  const id = /^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/)([\w-]{11})/.exec(
    url,
  )?.[1];
  const t = /[?&]t=(\d+)s?(?:&|$)/.exec(url)?.[1];
  return id ? { id, seconds: t === undefined ? undefined : Number(t) } : undefined;
}

/** People who can tell their own story. Sellers, agencies and course trainers are not here, so never sent. */
const TELLS_OWN_STORY = new Set(["worker", "returned", "student", "trainee", "presenter", "helper"]);

/**
 * A video worth a person's time: someone telling his own story, or a news report. Not one where it all went well:
 * under an answer that said don't pay, the bot put a man content with the same kind of visa (18 Dec 2026), and one
 * man's luck is never a reason to pay.
 */
export function maySend(v: Video | undefined): boolean {
  if (!v || v.worth < 4 || v.wentWell) return false;
  return v.speaker === "news" || (v.ownStory && TELLS_OWN_STORY.has(v.speaker));
}
