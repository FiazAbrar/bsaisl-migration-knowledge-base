/**
 * What people said about their own time abroad, one thing a line, with the minute of the video: global/people.csv,
 * built by tools/build_people.py from the second reading of the transcripts. The model asks for the ones nearest to
 * the person it is talking to with people_like_you (src/ai/people-like-you.ts).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { readRows } from "./csv.ts";

export const PEOPLE_FILE = "global/people.csv";

export interface PersonNote {
  /** "PN0001": its place in the file. Only this version of the file uses it. */
  id: string;
  video: string;
  who: string;
  claim: string;
  /** The words in the transcript the note rests on. */
  quote: string;
  country: string;
  job: string;
  /** The kind of work, as in the government's count (clearances.ts); empty when the note names none. */
  group: string;
  topic: string;
  /** own: it happened to him; saw: he saw it happen to others; heard, opinion, official. Empty in an older file. */
  kind: string;
  /** How many separate people, and channels, said the same thing, him included; how many of those people sell. */
  people: number;
  channels: number;
  sellers: number;
  /** 3: would change what someone does or pays; 1: colour. */
  use: number;
  /** He, or whoever made the video, sells visas, courses or agency services. */
  sells: boolean;
  /** Against the law there: what happened to him, never a way to do it. */
  irregular: boolean;
  channel: string;
  date: string;
  /** The second of the video it is said at. */
  second: number | undefined;
  /** The video's title (videos.csv), for the card of its source; empty if not known. */
  title?: string;
  /** The minute of the video, if this note's video may be sent to a person. */
  link: string | undefined;
}

/** "https://youtu.be/ID?t=51" from the long form; nothing for any other address. */
export function shortLink(url: string): string | undefined {
  const id = /^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([\w-]{11})(?:&|$)/.exec(url)?.[1];
  const t = /[?&]t=(\d+)s?(?:&|$)/.exec(url)?.[1];
  return id && t !== undefined ? `https://youtu.be/${id}?t=${t}` : undefined;
}

/** No file: no notes, and the model isn't given the tool. */
export async function loadPeople(kbDir: string): Promise<PersonNote[]> {
  let csv: string;
  try {
    csv = await readFile(path.join(kbDir, PEOPLE_FILE), "utf-8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
  return readRows(csv).map((r, i) => {
    if (!r.claim || !r.video) throw new Error(`people.csv line ${i + 2} has no claim or video`);
    const sells = r.sells === "yes";
    const irregular = r.irregular === "yes";
    return {
      id: `PN${String(i + 1).padStart(4, "0")}`,
      video: r.video,
      who: r.who ?? "",
      claim: r.claim,
      quote: r.quote ?? "",
      country: r.country ?? "",
      job: r.job ?? "",
      group: r.group ?? "",
      topic: r.topic ?? "",
      kind: r.kind ?? "",
      people: Number(r.people) || 1,
      channels: Number(r.channels) || 1,
      sellers: Number(r.sellers) || 0,
      use: Number(r.use) || 1,
      sells,
      irregular,
      channel: r.channel ?? "",
      second: /[?&]t=(\d+)/.test(r.url ?? "") ? Number(/[?&]t=(\d+)/.exec(r.url ?? "")?.[1]) : undefined,
      date: r.date ?? "",
      link: sells || irregular ? undefined : shortLink(r.url ?? ""),
    };
  });
}
