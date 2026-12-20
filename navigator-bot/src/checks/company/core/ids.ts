/**
 * Registration-number helpers. Each source declares its formats (types.ts NumberFormat); these are the
 * shared pieces: stripping spaces and dots, and check digits. A number that fails its format is rejected
 * before any registry is called.
 */
import type { NumberFormat } from "../types.ts";

/** Bangla digits as ASCII digits. */
export function asciiDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
}

/** Digits only (spaces, dots, dashes and slashes removed). */
export function digitsOnly(raw: string): string {
  return asciiDigits(raw).replace(/[\s.\-/]/g, "");
}

/** The Luhn check (French SIREN and SIRET). */
export function luhnValid(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/** The first valid number of any of the formats found in a message, canonical form. */
export function findNumber(text: string, formats: readonly NumberFormat[]): string | undefined {
  const ascii = asciiDigits(text);
  for (const f of formats) {
    for (const m of ascii.matchAll(new RegExp(f.find.source, globalFlags(f.find)))) {
      const n = f.normalise(m[0]);
      if (n) return n;
    }
  }
  return undefined;
}

/**
 * Character ranges of valid company numbers in a message (format and check digit), so personal-number
 * masking can leave them alone. Only used while a person is answering "what is the company's number?".
 * Numbers of 13 or more digits are kept only for a format marked `long` (Japan's corporate number): they are
 * the length of a bank card or an NID.
 */
export function numberSpans(text: string, formats: readonly NumberFormat[]): [number, number][] {
  const ascii = asciiDigits(text);
  const spans: [number, number][] = [];
  for (const f of formats) {
    for (const m of ascii.matchAll(new RegExp(f.find.source, globalFlags(f.find)))) {
      // A card-length number (13 or more digits) is kept only where the format says the country uses one.
      if (digitsOnly(m[0]).length >= 13 && !f.long) continue;
      if (f.normalise(m[0])) spans.push([m.index, m.index + m[0].length]);
    }
  }
  return spans;
}

function globalFlags(re: RegExp): string {
  return re.flags.includes("g") ? re.flags : `${re.flags}g`;
}
