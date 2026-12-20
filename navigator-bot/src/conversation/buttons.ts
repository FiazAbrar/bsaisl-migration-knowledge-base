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

export type MenuItem = "company" | "visa" | "help";

export type Buttons = { kind: "rate"; turnId: number } | { kind: "menu"; items: MenuItem[] };

/** What a menu tap sends, as if typed: the start words of each check (check-flow.ts, visa-flow.ts) and "help". */
export const MENU_WORDS: Record<MenuItem, Record<"en" | "bn", string>> = {
  company: { en: "check company", bn: "কোম্পানি যাচাই" },
  visa: { en: "check visa", bn: "ভিসা যাচাই" },
  help: { en: "help", bn: "সাহায্য" },
};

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
