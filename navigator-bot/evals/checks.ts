/**
 * The code checks the eval runs on every answer (evals/run.ts): the same result every run, no model.
 */
import { unsupportedNumbers } from "../src/ai/numbers.ts";

/** The prompt's limit (prompts/system.md, Length and shape). */
export const MAX_WORDS = 180;

// Bangla letters only (vowels and consonants), not vowel signs, hasanta or the danda, which would inflate it.
const BANGLA_LETTER = /[\u{0985}-\u{09B9}\u{09CE}\u{09DC}-\u{09DF}]/gu;
const LATIN_LETTER = /[A-Za-z]/g;
const URL = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)+\/\S*/g;

export function wordsIn(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/** Share of letters in Bangla script, links left out (names and terms like BMET stay in English). */
export function banglaShare(text: string): number {
  const t = text.replace(URL, " ");
  const bn = t.match(BANGLA_LETTER)?.length ?? 0;
  const en = t.match(LATIN_LETTER)?.length ?? 0;
  return bn + en === 0 ? 0 : bn / (bn + en);
}

export interface CodeChecks {
  words: number;
  tooLong: boolean;
  bangla: boolean;
  /** Bangla digits and English digits in the same reply, before the bot's tidy-up. */
  mixedDigits: boolean;
  /** "Tk" written in a Bangla reply instead of টাকা. */
  tk: boolean;
  sourceLine: boolean;
  /** A citation id like [A0123] shown to the person. */
  idsLeaked: boolean;
  /** The guides' "(news report)" marker copied into the reply, before the bot's tidy-up. */
  markerLeaked: boolean;
  unsupported: string[];
}

/** The closing source line ("সূত্র: ..."), which names the guide's headings in English. */
const SOURCE_LINE = /(^|\n)\s*\**\s*(সূত্র|Source)\s*:.*$/gmu;

export function codeChecks(answer: string, raw: string, seen: readonly string[]): CodeChecks {
  // The source line is for finding the section, not reading: it counts toward neither the length nor the Bangla share.
  const body = answer.replace(SOURCE_LINE, " ");
  const words = wordsIn(body);
  const bangla = banglaShare(body) >= 0.6;
  return {
    words,
    tooLong: words > MAX_WORDS,
    bangla,
    mixedDigits: /[০-৯]/.test(raw) && /[0-9]/.test(raw.replace(URL, " ")),
    tk: bangla && /(?:\bTk\b|\dTk\b|৳)/i.test(answer),
    // The model's *সূত্র:* becomes **সূত্র:** after the tidy-up.
    sourceLine: /(^|\n)\s*\**\s*(সূত্র|Source)\s*:/u.test(answer),
    idsLeaked: /\[[A-Z]{1,3}\d{3,5}\]/.test(answer),
    markerLeaked: /\(news report/i.test(raw),
    unsupported: unsupportedNumbers(answer, seen),
  };
}
