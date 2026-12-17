/**
 * The number check (prompts/README.md, code-side safeguard 1): every amount, phone number, date or year in
 * an answer must appear in the guide text the AI read for that question, or follow from numbers shown in
 * the answer (a sum). A wrong fee can cost someone a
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

/** A number's size in words, right after it ("5 লাখ", "20 হাজার", "3 lakh"). */
const SCALES: readonly [RegExp, number][] = [
  [/^\s*(?:হাজার|hajar|thousand)/iu, 1_000],
  [/^\s*(?:লাখ|লক্ষ|lakh)/iu, 100_000],
  [/^\s*(?:কোটি|crore)/iu, 10_000_000],
];

interface Amount {
  digits: string;
  value: number;
}

/** The amounts in an answer, with their value: no phone numbers, years or list numbering ("1. …"). */
function amounts(text: string): Amount[] {
  const t = asciiDigits(text).replace(/^\s*\**\d{1,2}[.)]\s/gm, " ");
  const out: Amount[] = [];
  for (const m of t.matchAll(/\+?\d(?:\d|[,.](?=\d))*/g)) {
    const raw = m[0];
    if (PHONE_LIKE.test(raw) || /^(?:19|20)\d{2}$/.test(raw)) continue;
    const after = t.slice(m.index + raw.length);
    const scale = SCALES.find(([word]) => word.test(after))?.[1] ?? 1;
    const value = Number(raw.replaceAll(",", "")) * scale;
    if (Number.isFinite(value) && value > 0) out.push({ digits: raw.replace(/\D/g, ""), value });
  }
  return out;
}

/** Does this text name a sum of money or another figure worth looking up ("4 lakh", "১ হাজার বেসিক", "110")? */
export function hasAmount(text: string): boolean {
  return amounts(text).some((a) => a.value >= 100);
}

/** Is `n` the sum, difference, product or quotient of two of these numbers, give or take 1% for rounding? */
function follows(n: number, from: readonly number[]): boolean {
  const near = (x: number) => Math.abs(x - n) <= n * 0.01;
  return from.some((a, i) =>
    from.some((b, j) => {
      if (i === j) return false;
      // Small numbers can't be added or taken away: "500 - 2" would let any number close to 500 through.
      if (a >= 100 && b >= 100 && (near(a + b) || near(a - b))) return true;
      return b >= 2 && (near(a * b) || near(a / b));
    }),
  );
}

/**
 * Numbers in the answer that appear nowhere in the sources (compared digit by digit) and don't follow from
 * the answer's other numbers either: a sum is fine when the numbers it comes from are shown.
 */
export function unsupportedNumbers(answer: string, sources: readonly string[]): string[] {
  const haystack = new Set(sources.flatMap(significantNumbers));
  const joined = asciiDigits(sources.join("\n")).replace(/\D/g, " ");
  let missing = significantNumbers(answer).filter(
    (n) => !ALWAYS_ALLOWED.has(n) && !haystack.has(n) && !joined.includes(n),
  );
  if (missing.length === 0) return missing;
  const all = amounts(answer);
  // A worked-out number can feed the next sum ("20,000 × 24 = 4,80,000, less 1,65,000…"), so repeat.
  for (;;) {
    const known = [...new Set(all.filter((a) => !missing.includes(a.digits)).map((a) => a.value))];
    const left = missing.filter((n) => !all.some((a) => a.digits === n && follows(a.value, known)));
    if (left.length === missing.length) return missing;
    missing = left;
  }
}

/**
 * Ratios turned over: the source says "17 of every 100" and the answer "17 জনে 1 জন" (1 in 17). Returns the source's
 * number for each.
 */
export function turnedRatios(answer: string, sources: readonly string[]): string[] {
  const known = sources.join("\n");
  return [
    ...asciiDigits(answer).matchAll(/(\d+)\s*জনে(?:র মধ্যে)?\s*(?:প্রায়\s*)?(?:1|এক)\s*জন|\b1 in (\d+)\b/g),
  ]
    .map((m) => m[1] ?? m[2] ?? "")
    .filter(
      (n) =>
        new RegExp(`\\b${n}(?:%| per ?cent| (?:in|of|out of)(?: every)? 100\\b)`).test(known) &&
        !new RegExp(`\\b(?:1|one) (?:in|of|out of)(?: every)? ${n}\\b`, "i").test(known),
    );
}

/** Web addresses, with or without https: "ksavisa.sa/track-application", not the Bangla ending stuck to it. */
const ADDRESS = /(?:https?:\/\/)?(?:www\.)?((?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[\w\-./?=&%#~:+]*)?)/gi;

/** The addresses in an answer that nothing the model read holds: a made-up page looks as real as any other. */
export function unsupportedLinks(answer: string, sources: readonly string[]): string[] {
  const known = sources.join("\n").toLowerCase();
  const out = new Set<string>();
  for (const [, address = ""] of answer.matchAll(ADDRESS)) {
    const bare = address.toLowerCase().replace(/[-./?=&#:]+$/, "");
    if (!known.includes(bare)) out.add(bare);
  }
  return [...out];
}

/** The answer without the addresses that failed the check twice. */
export function withoutLinks(answer: string, links: readonly string[]): string {
  return answer.replace(ADDRESS, (all, address: string) =>
    links.includes(address.toLowerCase().replace(/[-./?=&#:]+$/, "")) ? "" : all,
  );
}
