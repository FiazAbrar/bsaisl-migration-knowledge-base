/**
 * Buttons under an answer, on WhatsApp and Telegram:
 * - the answer's numbered follow-up choices ("…জানতে **1** লিখুন, …**2**"), as tap-to-reply buttons that
 *   send the digit, so a tap works exactly like typing it;
 * - otherwise, now and then, "was this answer useful?" (yes / no), stored with the answer (memory/store.ts
 *   `rate`) for the weekly review (docs/feedback-review.sql);
 * - under a greeting and "help", a menu: company check, visa check, examples. A tap sends the words that
 *   start it (`MENU_WORDS`), so it works exactly like typing them.
 * WhatsApp allows 3 reply buttons with titles of 20 characters, and a short text above them.
 */

export interface Choice {
  /** What a tap sends back, as if typed: "1", "2" or "3". */
  digit: string;
  /** The button's text: "1. <a few words>" within 20 characters, or the digit alone. */
  label: string;
}

export type MenuItem = "company" | "visa" | "help";

export type Buttons =
  | { kind: "choices"; choices: Choice[] }
  | { kind: "rate"; turnId: number }
  | { kind: "menu"; items: MenuItem[] };

/** What a menu tap sends, as if typed: the start words of each check (check-flow.ts, visa-flow.ts) and "help". */
export const MENU_WORDS: Record<MenuItem, Record<"en" | "bn", string>> = {
  company: { en: "check company", bn: "কোম্পানি যাচাই" },
  visa: { en: "check visa", bn: "ভিসা যাচাই" },
  help: { en: "help", bn: "সাহায্য" },
};

/** WhatsApp's limit on a reply button's title. */
export const MAX_LABEL = 20;

/** A digit offered as a choice: **1**, *1* or __1__ (the prompt asks for bold digits). */
const BOLD_DIGIT = /(\*{1,2}|_{1,2})([1-3])\1/g;

/** Words around a choice that don't name it: "and", "or", "write", "to know", "reply", "for". */
const LEADING = /^(?:(?:আর|এবং|অথবা|বা|আরও|তারপর|for|or|and|the)\s+)+/iu;
const TRAILING =
  /(?:\s*(?:জানতে|দেখতে|জানার জন্য|এর জন্য|-এর জন্য|জন্য|লিখুন|লিখে পাঠান|পাঠান|চাইলে|reply|send|type|for))+$/iu;
const EDGE_PUNCTUATION = /^[\s,،।:;.\-–]+|[\s,،।:;.\-–]+$/g;

/** Where one choice's words end: a comma, a full stop or question mark, or "and" between choices. */
const CLAUSE_BREAK = /[,،।;?!\n]|\.\s|\s(?:আর|এবং|and)\s/u;
/**
 * Words that tie a digit to its choice: "**1** লিখলে মেডিকেল", "**1** for the medical", "**1** to see the
 * fees", "**1** = ভিসা".
 */
const TIE =
  /^\s*(?:লিখলে|লিখুন|লিখে পাঠান|চাপলে|চাপুন|পাঠালে|দিলে|for|to (?:see|learn|know|get|read|find out)|to|=|-|–|:)\s*/iu;
const firstClause = (s: string) => s.split(CLAUSE_BREAK)[0] ?? "";
/** Words that only point at the words before them ("…চলে, তা জানতে **1**") or join choices: not a name. */
const POINTER = /^(?:তা|তাহলে|তা হলে|উত্তরে|এটা|সেটা|এ বিষয়ে|বা|অথবা|or|and|then)$/iu;

/** The words naming a choice before its digit: the last clause, or the one before it when that is "তা". */
function lastClause(s: string): string {
  const parts = s.split(/(,|،)|[।;?!\n]|\.\s|\s(?:আর|এবং|and)\s/u);
  const clauses = parts.filter((p) => p !== undefined && p !== "," && p !== "،");
  const last = clauses.at(-1) ?? "";
  if (!POINTER.test(clean(last))) return last;
  // "…চলে, তা জানতে": the clause before the comma names it; after a question or full stop, nothing does.
  const commaBefore = parts.at(-2) === "," || parts.at(-2) === "،";
  return commaBefore ? (clauses.at(-2) ?? "") : "";
}

function clean(s: string): string {
  const bare = s
    .replace(/\([^)]*\)?/g, " ")
    .replace(/[*_"“”]/g, "")
    .replace(/\s+/g, " ")
    .replace(EDGE_PUNCTUATION, "");
  return bare.replace(LEADING, "").replace(TRAILING, "").replace(EDGE_PUNCTUATION, "").trim();
}

/** "1. " plus as many whole words as fit in 20 characters; the digit alone if not even one fits. */
export function choiceLabel(digit: string, phrase: string): string {
  const prefix = `${digit}. `;
  let label = "";
  const words = clean(phrase);
  if (POINTER.test(words)) return digit;
  for (const word of words.split(/\s+/).filter(Boolean)) {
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
    .filter((p) => p && !/^(?:🎥|📰|\**\s*(?:সূত্র|source)\s*:)/iu.test(p));
  const last = paragraphs.at(-1) ?? "";
  const marks = [...last.matchAll(BOLD_DIGIT)];
  const digits = marks.map((m) => m[2]);
  if (digits.length < 2 || digits.some((d, i) => d !== String(i + 1))) return [];
  return marks.map((m, i) => {
    const digit = m[2] ?? String(i + 1);
    const start = i === 0 ? 0 : (marks[i - 1]?.index ?? 0) + (marks[i - 1]?.[0].length ?? 0);
    // The words after the digit name the choice when they come with it ("**1** লিখলে মেডিকেল",
    // "লিখুন: **1** মেডিকেল"); "…জানতে **1** লিখুন" leaves only filler there, so the words before it count.
    const rest = last.slice((m.index ?? 0) + m[0].length).split(/\*{1,2}[1-3]|_{1,2}[1-3]/)[0] ?? "";
    // "**1** (কোম্পানির কাজ)" or "**1** লিখুন (কোম্পানি বদলের ধাপ)": the brackets name it.
    const bracketed = /^\s*(?:লিখুন|লিখলে)?\s*\(([^)]+)\)/u.exec(rest)?.[1];
    if (bracketed) {
      const label = choiceLabel(digit, bracketed);
      if (label !== digit) return { digit, label };
    }
    const after = firstClause(rest);
    const tied = TIE.test(after) ? choiceLabel(digit, after.replace(TIE, "")) : digit;
    if (tied !== digit) return { digit, label: tied };
    const fromBefore = choiceLabel(digit, lastClause(last.slice(start, m.index)));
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
