/**
 * The number check (prompts/README.md, code-side safeguard 1): every amount, phone number, date or year in
 * an answer must appear in the guide text the AI read for that question. A wrong fee can cost someone a
 * year's income, so an answer that fails is regenerated once with the offending numbers named.
 */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Help lines the bot may always give (they are in the shared guides too). */
const ALWAYS_ALLOWED = new Set(["16135", "8809610102030", "09610102030"]);

function asciiDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/**
 * One number as written: digits joined by a comma or point directly before a digit ("1,54,000", "7.5"),
 * or by a space or hyphen (on the same line) before two or more digits. A comma followed by a space ends
 * it, so "1,54,000, 15 November" is two numbers, not 15400015.
 */
const NUMBER = /\+?\d(?:\d|[,.](?=\d)|[  -](?=\d{2}))*/g;

/** Phone numbers start with + or 0 ("+880 9610102030", "01711-123456"): their parts belong together. */
const PHONE_LIKE = /^[+0]/;

/** Numbers worth checking: three or more digits once separators are removed (fees, phones, years). */
export function significantNumbers(text: string): string[] {
  const found = asciiDigits(text).match(NUMBER) ?? [];
  const out = new Set<string>();
  for (const raw of found) {
    // Anything else joined by a space or hyphen is two numbers: a range ("25-45", "RM 1,500-12,000")
    // or two figures side by side ("SR 1,500 12 months").
    const parts = PHONE_LIKE.test(raw) ? [raw] : raw.split(/[  -]/);
    for (const part of parts) {
      const digits = part.replace(/\D/g, "");
      if (digits.length >= 3) out.add(digits);
    }
  }
  return [...out];
}

/** Numbers in the answer that appear nowhere in the sources (compared digit by digit). */
export function unsupportedNumbers(answer: string, sources: readonly string[]): string[] {
  const haystack = new Set(sources.flatMap(significantNumbers));
  const joined = asciiDigits(sources.join("\n")).replace(/\D/g, " ");
  return significantNumbers(answer).filter(
    (n) => !ALWAYS_ALLOWED.has(n) && !haystack.has(n) && !joined.includes(n),
  );
}
