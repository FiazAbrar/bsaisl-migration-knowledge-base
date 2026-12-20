/**
 * people_like_you: what people who were there said, nearest to this person first. The model names the country, the kind
 * of work and the topic by meaning, from fixed lists, and says in a few words whom it is looking for.
 *
 * Nearest: same country and work, then the same work elsewhere, then the same country. Within each, a note on the
 * topic asked about, sharing words with the description, more useful, and newer comes first. Only what happened to the
 * speaker or what he saw happen is offered as a person like them; hearsay, views and rules read out are not.
 */
import type { PersonNote } from "../kb/people.ts";
import { termsOf } from "./cases.ts";

const MAX_NOTES = 12;
const MAX_PER_VIDEO = 3;

export interface LookingFor {
  countries: readonly string[];
  kindsOfWork: readonly string[];
  topics: readonly string[];
  words: readonly string[];
}

function nearness(n: PersonNote, f: LookingFor): number {
  const country = f.countries.includes(n.country);
  const work = n.group !== "" && f.kindsOfWork.includes(n.group);
  if (country && (work || f.kindsOfWork.length === 0)) return 3;
  if (work) return 2;
  return country ? 1 : 0;
}

/** It happened to him, or he saw it happen. A note of an older file, with no kind, counts. */
export const isStory = (n: PersonNote) => n.kind === "" || n.kind === "own" || n.kind === "saw";

export function peopleLike(notes: readonly PersonNote[], f: LookingFor): PersonNote[] {
  const tests = termsOf(f.words);
  const year = Math.max(...notes.map((n) => Number(n.date.slice(0, 4)) || 0));
  const scored = notes
    .filter(isStory)
    .map((n) => {
      const near = nearness(n, f);
      const topic = f.topics.includes(n.topic);
      const text = `${n.who} ${n.job} ${n.claim}`;
      const hits = Math.min(3, tests.filter((t) => t.test(text)).length);
      const age = Math.min(4, year - (Number(n.date.slice(0, 4)) || year - 4));
      return { n, near, score: near * 100 + (topic ? 12 : 0) + hits * 10 + n.use * 4 - age * 1.5 };
    })
    // With a country or a kind of work to go by, a note that shares neither is somebody else's story.
    .filter((s) => s.near > 0 || (f.countries.length === 0 && f.kindsOfWork.length === 0 && s.score >= 22))
    .sort((a, b) => b.score - a.score);
  const out: PersonNote[] = [];
  const perVideo = new Map<string, number>();
  for (const { n } of scored) {
    const used = perVideo.get(n.video) ?? 0;
    if (used >= MAX_PER_VIDEO) continue;
    perVideo.set(n.video, used + 1);
    out.push(n);
    if (out.length === MAX_NOTES) break;
  }
  return out;
}

/** A note's own words and its marks, without who said it. */
function said(n: PersonNote): string {
  const warnings = [
    n.sells && "SELLS VISAS OR COURSES: never a reason to go or to pay",
    n.irregular && "AGAINST THE LAW THERE: tell it only as what happened to him, never as a way to do it",
  ].filter(Boolean);
  return `${n.claim}${warnings.length > 0 ? ` {${warnings.join("; ")}}` : ""}`;
}

/**
 * A note with what the same person says around it: the next note of the video, and the one before if it is said within
 * a minute. A note kept a statement and left out the "but" that came right after, in the next note (the check of 18 Dec
 * 2026), so a note is never given alone.
 */
export function passage(all: readonly PersonNote[], n: PersonNote): PersonNote[] {
  const i = all.indexOf(n);
  const before = all.slice(0, i).findLast((m) => m.video === n.video);
  const after = all.slice(i + 1).find((m) => m.video === n.video);
  const close = before?.second !== undefined && n.second !== undefined && n.second - before.second <= 60;
  return [...(close && before ? [before] : []), n, ...(after ? [after] : [])];
}

const KIND: Record<string, string> = {
  own: "own story",
  saw: "saw it happen",
  heard: "heard it from others",
  opinion: "his view",
  official: "reads out a rule",
};

/**
 * What the model can't see in one note: what sort of claim it is, and how many separate people, on how many channels,
 * said the same thing (build_people.py). "own story; 6 people on 4 channels said the same, 2 of them sell".
 */
export function voices(n: PersonNote): string {
  const others =
    n.people > 1
      ? `${n.people} people on ${n.channels} channel${n.channels > 1 ? "s" : ""} said the same` +
        (n.sellers > 0 ? `, ${n.sellers} of them sell${n.sellers > 1 ? "" : "s"}` : "")
      : n.kind === ""
        ? ""
        : "nobody else found saying it";
  return [KIND[n.kind], others].filter(Boolean).join("; ");
}

/** One note, with what was said around it, as the model reads it. */
export function passageLine(all: readonly PersonNote[], n: PersonNote): string {
  const where = [n.country, n.date.slice(0, 7), voices(n)].filter(Boolean).join(", ");
  const parts = passage(all, n).map((m) => (m === n ? `[${n.id}] ${said(m)}` : `(${said(m)})`));
  return `${n.who} (${where}): ${parts.join(" ")}`;
}

/**
 * The last line of the result, written for the nearest note. Told only in the instructions and in how_to_use, the model
 * had the right person and told nobody (3 questions, 18 Dec 2026).
 */
export function tellNow(n: PersonNote): string {
  const where = n.country ? ` in ${n.country}` : "";
  return (
    `Use the one closest to them, ${n.who}${where}: in one sentence say who it was, where and what happened to ` +
    `them, put [${n.id}] at its end, before the full stop, then go on. It is one person's word.`
  );
}

/** One note as the model reads it. */
export function noteLine(n: PersonNote): string {
  const warnings = [
    n.sells && "SELLS VISAS OR COURSES: never a reason to go or to pay",
    n.irregular && "AGAINST THE LAW THERE: tell it only as what happened to him, never as a way to do it",
  ].filter(Boolean);
  const where = [n.country, n.date.slice(0, 7), voices(n)].filter(Boolean).join(", ");
  return `[${n.id}] ${n.who} (${where}): ${n.claim}${warnings.length > 0 ? ` {${warnings.join("; ")}}` : ""}`;
}

export const HOW_TO_TELL =
  "If one of these has been where this person is or wants to go, tell it: one, at most two, each in a sentence that " +
  'says who and where in plain words ("মাসকাটে লেবার কোর্টে গিয়েছিলেন এমন এক কর্মী বলেছেন, …"), and put its id at ' +
  "the end of that sentence, before the full stop, like [PN0123]. What is in brackets around a note is what the same person says just before or after it: " +
  "read it, because it may change what the note means. The bot turns the id into a source the person can open, the video " +
  "at that minute, so never write a link. It is what " +
  "happened to one person, said as his word: never an instruction to the person you are talking to, never the rule, the normal price or pay, and where a guide says otherwise the guide wins. " +
  "It must fit your advice: no happy story of a road you warn against. If none fits, use none.";
