/**
 * Buttons under an answer, on WhatsApp and Telegram:
 * - the answer's numbered follow-up choices ("…জানতে **1** লিখুন, …**2**"), as tap-to-reply buttons that
 *   send the digit, so a tap works exactly like typing it;
 * - otherwise, now and then, "was this answer useful?" (yes / no), stored with the answer (memory/store.ts
 *   `rate`) for the weekly review (docs/feedback-review.sql).
 * WhatsApp allows 3 reply buttons with titles of 20 characters, and a short text above them.
 */

export interface Choice {
  /** What a tap sends back, as if typed: "1", "2" or "3". */
  digit: string;
  /** The button's text: "1. <a few words>" within 20 characters, or the digit alone. */
  label: string;
}

export type Buttons = { kind: "choices"; choices: Choice[] } | { kind: "rate"; turnId: number };

/** WhatsApp's limit on a reply button's title. */
export const MAX_LABEL = 20;

/** A digit offered as a choice: **1**, *1* or __1__ (the prompt asks for bold digits). */
const BOLD_DIGIT = /(\*{1,2}|_{1,2})([1-3])\1/g;

/** Words around a choice that don't name it: "and", "or", "write", "to know", "reply", "for". */
const LEADING = /^(?:(?:আর|এবং|অথবা|বা|আরও|তারপর|for|or|and|the)\s+)+/iu;
const TRAILING =
  /(?:\s*(?:জানতে|দেখতে|জানার জন্য|এর জন্য|-এর জন্য|জন্য|লিখুন|লিখে পাঠান|পাঠান|চাইলে|reply|send|type|for))+$/iu;
const EDGE_PUNCTUATION = /^[\s,،।:;.\-–]+|[\s,،।:;.\-–]+$/g;

function clean(s: string): string {
  const bare = s.replace(/[*_"“”]/g, "").replace(EDGE_PUNCTUATION, "");
  return bare.replace(LEADING, "").replace(TRAILING, "").replace(EDGE_PUNCTUATION, "").trim();
}

/** "1. " plus as many whole words as fit in 20 characters; the digit alone if not even one fits. */
export function choiceLabel(digit: string, phrase: string): string {
  const prefix = `${digit}. `;
  let label = "";
  for (const word of clean(phrase).split(/\s+/).filter(Boolean)) {
    const next = label ? `${label} ${word}` : word;
    if (prefix.length + next.length > MAX_LABEL) break;
    label = next;
  }
  return label ? `${prefix}${label}` : digit;
}

/**
 * The numbered choices offered at the end of an answer, or none. Only the last paragraph that offers them
 * counts, and only "1" then "2" (then "3"), so a numbered step list is never taken for choices.
 */
export function followUpChoices(text: string): Choice[] {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^\**\s*(সূত্র|source)\s*:/iu.test(p));
  const last = paragraphs.at(-1) ?? "";
  const marks = [...last.matchAll(BOLD_DIGIT)];
  const digits = marks.map((m) => m[2]);
  if (digits.length < 2 || digits.some((d, i) => d !== String(i + 1))) return [];
  return marks.map((m, i) => {
    const start = i === 0 ? 0 : (marks[i - 1]?.index ?? 0) + (marks[i - 1]?.[0].length ?? 0);
    // The words naming a choice come before its digit ("…জানতে **1** লিখুন"), after the last comma.
    const before =
      last
        .slice(start, m.index)
        .split(/[,،।;\n]/)
        .at(-1) ?? "";
    // …or after it ("লিখুন: **1** মেডিকেল, **2** ভিসা").
    const after = last.slice((m.index ?? 0) + m[0].length).split(/[,،।;\n]|\*{1,2}[1-3]/)[0] ?? "";
    const digit = m[2] ?? String(i + 1);
    const fromBefore = choiceLabel(digit, before);
    return { digit, label: fromBefore !== digit ? fromBefore : choiceLabel(digit, after) };
  });
}

/** Asks "was this useful?" about one rateable answer in `every` per person (0: never). In memory only. */
export class RatingSampler {
  private readonly every: number;
  private readonly counts = new Map<string, number>();

  constructor(every: number) {
    this.every = every;
  }

  /** Counts one rateable answer for this person; true for the 1st, then every `every`-th after it. */
  next(userKey: string): boolean {
    if (this.every <= 0) return false;
    const before = this.counts.get(userKey) ?? 0;
    if (this.counts.size > 50_000) this.counts.clear(); // a bound, not a policy: losing counts is harmless
    this.counts.set(userKey, (before + 1) % this.every);
    return before === 0;
  }
}
