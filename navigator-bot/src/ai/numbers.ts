/**
 * The number check (prompts/README.md, code-side safeguard 1): every amount, phone number, date or year in
 * an answer must appear in the guide text the AI read for that question, or follow from numbers shown in
 * the answer (a sum). A wrong fee can cost someone a
 * year's income, so an answer that fails is regenerated once with the offending numbers named.
 */

import { withoutRefs } from "../kb/parse.ts";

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

/** A foreign amount under 100 ("RO 40", "SR 60"): too short for the digit check, but a made-up food bill is one. */
const SMALL_MONEY = /\b(?:RO|OMR|SR|SAR|QR|QAR|KWD|KD|BHD|BD|AED|USD|RM|MYR)\s?(\d{1,2})(?!\d|[,.]\d)/giu;
/** The far end of a range that names its currency once ("RO 5 to 30", "SR 25-50"). */
const RANGE_END =
  /\b(?:RO|OMR|SR|SAR|QR|QAR|KWD|KD|BHD|BD|AED|USD|RM|MYR)\s?\d[\d,.]*\s?(?:-|–|to|থেকে)\s?(\d{1,2})(?!\d|[,.]\d)/giu;
/** The same written the other way round, as people and some sources do ("40 riyal", "40 রিয়াল"). */
const SMALL_MONEY_AFTER =
  /(?<![\d,.])(\d{1,2})\s?(?:rials?|riyals?|রিয়াল|ringgit|রিংগিত|dirhams?|দিরহাম|dinars?|দিনার)/giu;

/** The small foreign amounts in the answer that no source gives with a currency, and no sum of its numbers makes. */
function unsupportedSmallMoney(answer: string, sources: readonly string[]): string[] {
  const text = asciiDigits(sources.join("\n"));
  const given = new Set(
    [...text.matchAll(SMALL_MONEY), ...text.matchAll(SMALL_MONEY_AFTER), ...text.matchAll(RANGE_END)].map(
      (m) => Number(m[1]),
    ),
  );
  let missing = [...asciiDigits(answer).matchAll(SMALL_MONEY)]
    .map((m) => ({ label: m[0].replace(/\s+/g, " "), n: Number(m[1]) }))
    .filter((f) => !given.has(f.n));
  const all = amounts(answer).map((a) => a.value);
  // A sum, difference or share of figures it can stand on (RO 150 - RO 90 = RO 60) is one the answer shows; two
  // made-up figures can't vouch for each other ("RO 90, less RO 40 for food, leaves RO 50").
  for (;;) {
    const unsure = new Set(missing.map((f) => f.n));
    const known = [...new Set(all.filter((v) => !unsure.has(v)))];
    const shown = (n: number) =>
      known.some((a) =>
        known.some(
          (b) => a !== b && (a - b === n || a + b === n || (b >= 2 && Math.abs(a / b - n) <= n * 0.01)),
        ),
      );
    const left = missing.filter((f) => !shown(f.n));
    if (left.length === missing.length) break;
    missing = left;
  }
  return [...new Set(missing.map((f) => f.label))];
}

/**
 * Numbers in the answer that appear nowhere in the sources (compared digit by digit) and don't follow from
 * the answer's other numbers either: a sum is fine when the numbers it comes from are shown. Small foreign amounts
 * ("RO 40") are checked with their currency.
 */
export function unsupportedNumbers(answer: string, sources: readonly string[]): string[] {
  // A reference to a source (" ⟨src oman/A0123⟩") is no figure: "0123" in one must neither vouch for a made-up 123
  // nor, copied into a reply, count as one.
  const said = withoutRefs(answer);
  const read = sources.map(withoutRefs);
  return [...unsupportedLargeNumbers(said, read), ...unsupportedSmallMoney(said, read)];
}

function unsupportedLargeNumbers(answer: string, sources: readonly string[]): string[] {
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
