/**
 * The number and link checks (prompts/README.md, code-side safeguard 1), all in code, with no model call:
 * - Phone numbers and web addresses are a hard rule. One that appears in nothing the bot read or the person wrote is
 *   taken out of the reply (a phone number with its whole sentence, an address on its own).
 * - Amounts, dates and years are only watched: those found in nothing read, and following from no sum of the reply's
 *   other numbers, are logged and kept in the answer's trace. Asking the model again for them was dropped on 20 Dec
 *   2026: of 61 logged replies it fired 5 times, each retry cost about 7 times as much and took 3 times as long, and
 *   it fixed only 2; in the others the check itself was wrong.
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

/** The answer without these addresses. */
export function withoutLinks(answer: string, links: readonly string[]): string {
  return answer.replace(ADDRESS, (all, address: string) =>
    links.includes(address.toLowerCase().replace(/[-./?=&#:]+$/, "")) ? "" : all,
  );
}

/** Words that put a short number next to them as a phone number: a hotline such as 16135 or 999. */
const PHONE_WORD =
  /(?<![\p{L}\p{M}])(?:hotline|helpline|call|dial|phone|হটলাইন|হেল্পলাইন|ফোন|কল)(?![\p{L}\p{M}])[^\d\n]{0,15}?(?<![\d,.+])(\d{3,5})(?![\d%]|[,.]\d|[ \u00a0\-–]\d|\s*(?:টাকা|taka|tk|লাখ|lakh|হাজার|thousand|দিন|days?|মাস|months?|বছর|years?))/giu;

/**
 * The phone numbers in a text, as digits: a number that starts with + or 0 and has 7 or more digits
 * ("+880 9610102030", "01711-123456"), or one of 3 to 5 digits just after "hotline", "call", "ফোন" and the like.
 */
export function phoneNumbers(text: string): string[] {
  const t = asciiDigits(text);
  const out = new Set<string>();
  for (const [raw] of t.matchAll(NUMBER)) {
    const digits = raw.replace(/\D/g, "");
    if (PHONE_LIKE.test(raw) && digits.length >= 7) out.add(digits);
  }
  for (const m of t.matchAll(PHONE_WORD)) {
    const n = m[1] ?? "";
    if (!/^(?:19|20)\d{2}$/.test(n)) out.add(n);
  }
  return [...out];
}

/** The same number written another way: with the country code 880 or with the leading 0. */
const variants = (d: string) => [d, d.replace(/^880/, "0"), d.replace(/^0/, "880"), d.replace(/^00880/, "0")];

/** The phone numbers in a text that nothing in `sources` holds, as written or with other spaces and dashes. */
export function unsupportedPhones(text: string, sources: readonly string[]): string[] {
  const phones = phoneNumbers(withoutRefs(text));
  if (phones.length === 0) return [];
  const read = asciiDigits(sources.map(withoutRefs).join("\n"));
  const runs = new Set(read.match(/\d+/g) ?? []);
  const joined = read.replace(/(?<=\d)[ \u00a0\-–().]+(?=\d)/g, "");
  return phones.filter(
    (p) =>
      !ALWAYS_ALLOWED.has(p) && !variants(p).some((v) => (v.length >= 7 ? joined.includes(v) : runs.has(v))),
  );
}

/** A text cut into sentences, each with the spaces after it: after a line break, or "।", "?", "!" or "." and a space. */
function sentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? "";
    const next = text[i + 1];
    if (ch !== "\n" && !("।?!.".includes(ch) && (next === undefined || /\s/u.test(next)))) continue;
    let end = i + 1;
    while (text[end] === " " || text[end] === "\t") end++;
    out.push(text.slice(start, end));
    start = end;
    i = end - 1;
  }
  if (start < text.length) out.push(text.slice(start));
  return out;
}

/**
 * The reply without the phone numbers and web addresses that nothing read or written holds. A phone number goes with
 * its sentence, so what is left still reads ("Call  for help" would not); its line break stays. Works on a reply cut
 * after any finished sentence as on the whole one, so the web page can show a sentence only after this (live-gate.ts).
 */
export function withoutUnconfirmed(
  text: string,
  sources: readonly string[],
  checkPhones = true,
): { text: string; phones: string[]; links: string[] } {
  const phones: string[] = [];
  const kept = sentences(text)
    .map((sentence) => {
      const bad = checkPhones ? unsupportedPhones(sentence, sources) : [];
      if (bad.length === 0) return sentence;
      phones.push(...bad);
      return sentence.endsWith("\n") ? "\n" : "";
    })
    .join("");
  const links = unsupportedLinks(kept, sources);
  return {
    text: links.length > 0 ? withoutLinks(kept, links) : kept,
    phones: [...new Set(phones)],
    links,
  };
}

/** An international number ("+880 9610102030", "+81 3-5796-7112"): + and at least 7 digits. */
const INTERNATIONAL = /\+\d[\d \u00a0\-–().]{5,}\d/g;

/**
 * Whether fixed text (not an AI answer) gives a phone number: an international one, or a short line just after
 * "hotline", "call", "ফোন" and the like ("16135"). Local numbers such as an enterprise number "0100002344" don't count.
 */
export function hasPhone(text: string): boolean {
  const t = asciiDigits(text);
  for (const [raw] of t.matchAll(INTERNATIONAL)) if (raw.replace(/\D/g, "").length >= 7) return true;
  for (const m of t.matchAll(PHONE_WORD)) if (!/^(?:19|20)\d{2}$/.test(m[1] ?? "")) return true;
  return false;
}

/**
 * Fixed text without a phone number: each sentence that gives one goes, and a line left with nothing (or only its
 * bullet or step number) goes with it. For the web page, which shows no phone number (Abrar's rule, 21 Dec 2026).
 */
export function withoutPhones(text: string): string {
  const lines: string[] = [];
  for (const line of text.split("\n")) {
    if (!hasPhone(line)) {
      lines.push(line);
      continue;
    }
    const kept = sentences(line)
      .filter((s) => !hasPhone(s))
      .join("")
      .replace(/\s+$/, "");
    if (!/^\s*(?:[•*-]|\d+\.)?\s*$/.test(kept)) lines.push(kept);
  }
  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
