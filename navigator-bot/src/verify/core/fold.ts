/**
 * Names folded to plain Latin letters, for searching downloaded registers (src/db/register-store.ts).
 *
 * - toLatin: accents dropped, Cyrillic spelled out by one fixed table (Mongolian passport style: х kh, ц ts,
 *   ө o, ү u), Serbian Latin letters such as đ written out. Used to show and compare a Cyrillic name.
 * - searchKey: toLatin, then the spellings that vary most between documents evened out (kh/h, ye/e,
 *   doubled letters), so "Khaan" and "Haan" find the same company. Only for finding candidates: the
 *   verdict still comes from core/match.ts on the real name.
 */
import { cleanName } from "./match.ts";

const CYRILLIC: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "ye",
  ё: "yo",
  ж: "j",
  з: "z",
  и: "i",
  й: "i",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  ө: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ү: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sh",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
  // Serbian Cyrillic letters (APR writes company names in Latin, but a person may type Cyrillic).
  ђ: "dj",
  ј: "j",
  љ: "lj",
  њ: "nj",
  ћ: "c",
  џ: "dz",
  // Latin letters that don't lose their stroke under NFKD.
  đ: "dj",
  ø: "o",
  ł: "l",
  ß: "ss",
  æ: "ae",
  œ: "oe",
};

export function toLatin(raw: string): string {
  return [...raw.toLowerCase()]
    .map((ch) => CYRILLIC[ch] ?? ch)
    .join("")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "");
}

function evenOut(word: string): string {
  return word
    .replace(/kh/g, "h")
    .replace(/y([aeou])/g, "$1")
    .replace(/(\p{L})\1+/gu, "$1");
}

/** The whole name as one search key: Latin words, spellings evened out, joined by single spaces. */
export function searchKey(raw: string): string {
  return toLatin(raw)
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(" ")
    .map(evenOut)
    .join(" ");
}

/**
 * The words to look for in searchKey(name): the name's own words (legal form and small words dropped by
 * core/match.ts), evened out, longest first, at most `max`.
 */
export function searchWords(raw: string, max = 4): string[] {
  const all = cleanName(toLatin(raw)).core.map(evenOut);
  // Two-letter words ("a.d.", initials) are written many ways: use them only when there is nothing longer.
  const long = all.filter((w) => w.length >= 3);
  const words = long.length ? long : all.filter((w) => w.length === 2);
  return [...new Set(words)].sort((a, b) => b.length - a.length).slice(0, max);
}
