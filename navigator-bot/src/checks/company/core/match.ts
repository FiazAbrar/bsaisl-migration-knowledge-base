/**
 * Name matching: how well a registry record's name fits what the person typed.
 *
 * 1. Clean both names: accents, case, punctuation, "&" → "and"; drop one-letter tokens like the "(B)" in
 *    Brunei names, and small words (and, of, the, al…).
 * 2. Take the legal form out ("Ltd", "Sdn Bhd", "SARL"…) but keep it as a feature: "ABC LLP" is not "ABC Ltd".
 * 3. Compare the remaining words one by one with Jaro–Winkler, so small spelling slips still match
 *    ("Pekasa" in a BMET letter, "Perkasa" in the register), and score the overlap (Dice coefficient,
 *    each paired word weighted by its similarity).
 *
 * A "strong" band (a spelling slip) never on its own makes a company "found": service.ts needs an exact
 * name, or the registration number, for that.
 *
 * Bands: exact (same words), strong (same words allowing spelling slips, score ≥ 0.85), possible (every typed
 * word is in the name, or score ≥ 0.6), none. Thresholds are pinned by test/checks/company/match-eval.csv.
 */
import type { Band, MatchReason } from "../types.ts";

/** Legal-form words → canonical form and family. Words in no family (co, company, corp…) are just ignored. */
const LEGAL: Record<string, { canon: string; family?: string }> = {
  ltd: { canon: "ltd", family: "limited" },
  limited: { canon: "ltd", family: "limited" },
  pte: { canon: "pte", family: "limited" },
  pvt: { canon: "pvt", family: "limited" },
  private: { canon: "pvt", family: "limited" },
  sdn: { canon: "sdn", family: "limited" },
  sendirian: { canon: "sdn", family: "limited" },
  bhd: { canon: "bhd", family: "limited" },
  berhad: { canon: "bhd", family: "limited" },
  llc: { canon: "llc", family: "limited" },
  gmbh: { canon: "gmbh", family: "limited" },
  sarl: { canon: "sarl", family: "limited" },
  eurl: { canon: "eurl", family: "limited" },
  sas: { canon: "sas", family: "limited" },
  sasu: { canon: "sasu", family: "limited" },
  srl: { canon: "srl", family: "limited" },
  bv: { canon: "bv", family: "limited" },
  wll: { canon: "wll", family: "limited" },
  doo: { canon: "doo", family: "limited" },
  // Mongolian forms, in Cyrillic and in the Latin spelling of core/fold.ts: ХХК (LLC), ХК (joint-stock);
  // "ГХО" marks foreign investment.
  ххк: { canon: "llc", family: "limited" },
  khkhk: { canon: "llc", family: "limited" },
  hhk: { canon: "llc", family: "limited" },
  хк: { canon: "jsc", family: "public" },
  khk: { canon: "jsc", family: "public" },
  гхо: { canon: "gho" },
  gho: { canon: "gho" },
  plc: { canon: "plc", family: "public" },
  sa: { canon: "sa", family: "public" },
  spa: { canon: "spa", family: "public" },
  nv: { canon: "nv", family: "public" },
  jsc: { canon: "jsc", family: "public" },
  tbk: { canon: "tbk", family: "public" },
  llp: { canon: "llp", family: "partnership" },
  lp: { canon: "lp", family: "partnership" },
  snc: { canon: "snc", family: "partnership" },
  partnership: { canon: "partnership", family: "partnership" },
  fze: { canon: "fze", family: "freezone" },
  fzco: { canon: "fzco", family: "freezone" },
  fzllc: { canon: "fzllc", family: "freezone" },
  co: { canon: "co" },
  company: { canon: "co" },
  corp: { canon: "corp" },
  corporation: { canon: "corp" },
  inc: { canon: "inc" },
  incorporated: { canon: "inc" },
  est: { canon: "est" },
  // Gulf company forms (Kuwait, Qatar, Oman, Bahrain, UAE).
  ksc: { canon: "ksc", family: "public" },
  kscc: { canon: "kscc", family: "limited" },
  kscp: { canon: "kscp", family: "public" },
  qsc: { canon: "qsc", family: "public" },
  qpsc: { canon: "qpsc", family: "public" },
  saog: { canon: "saog", family: "public" },
  saoc: { canon: "saoc", family: "limited" },
  spc: { canon: "spc", family: "limited" },
  bsc: { canon: "bsc", family: "public" },
  pjsc: { canon: "pjsc", family: "public" },
  establishment: { canon: "est" },
};

/** Multi-word legal forms, joined before the word-by-word pass. */
const JOIN: [RegExp, string][] = [
  [/\bw l l\b/g, "wll"],
  [/\bfz llc\b/g, "fzllc"],
  [/\bfz co\b/g, "fzco"],
  [/\bs a r l\b/g, "sarl"],
  [/\bs p a\b/g, "spa"],
  [/\bs a\b$/g, "sa"],
  [/\bl l c\b/g, "llc"],
  [/\bl l p\b/g, "llp"],
  // Serbian forms, written out in APR's register: "društvo sa ograničenom odgovornošću" is a d.o.o.,
  // "akcionarsko društvo" an a.d. (joint-stock company).
  [/\bdrustvo sa ogranicenom odgovornoscu\b/g, "doo"],
  [/\bakcionarsko drustvo\b/g, "jsc"],
];

const SMALL_WORDS = new Set([
  "and",
  "the",
  "of",
  "de",
  "du",
  "des",
  "la",
  "le",
  "et",
  "al",
  "el",
  "for",
  "und",
]);

export interface CleanName {
  /** The name's own words, legal form and small words removed. */
  core: string[];
  /** Canonical legal-form words found. */
  legal: string[];
}

export function cleanName(raw: string): CleanName {
  let s = raw
    // A lone letter in brackets is a country marker ("Sdn Bhd (B)" in Brunei), not part of the name.
    .replace(/\(\s*\p{L}\s*\)/gu, " ")
    // Dotted abbreviations become one word: "K.S.C." → "KSC", "L.L.C." → "LLC", "F.Z.C.O" → "FZCO".
    .replace(/\b(?:\p{L}\.){2,}\p{L}?\.?/gu, (m) => m.replace(/\./g, ""))
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  for (const [re, word] of JOIN) s = s.replace(re, word);
  const core: string[] = [];
  const legal: string[] = [];
  for (const token of s.split(" ")) {
    if (!token) continue;
    const form = LEGAL[token];
    if (form) legal.push(form.canon);
    // One-letter words count ("Groupe A" is not "Groupe B"), except brackets markers removed above.
    else if (!SMALL_WORDS.has(token)) core.push(token);
  }
  return { core, legal };
}

function families(legal: string[]): Set<string> {
  const out = new Set<string>();
  for (const canon of legal) {
    const family = Object.values(LEGAL).find((f) => f.canon === canon)?.family;
    if (family) out.add(family);
  }
  return out;
}

/** Jaro–Winkler similarity, 0..1. */
export function jaroWinkler(a: string, b: string): number {
  if (a === b) return 1;
  if (!a || !b) return 0;
  const range = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const aMatch = new Array<boolean>(a.length).fill(false);
  const bMatch = new Array<boolean>(b.length).fill(false);
  let matches = 0;
  for (let i = 0; i < a.length; i++) {
    const lo = Math.max(0, i - range);
    const hi = Math.min(b.length - 1, i + range);
    for (let j = lo; j <= hi; j++) {
      if (bMatch[j] || a[i] !== b[j]) continue;
      aMatch[i] = true;
      bMatch[j] = true;
      matches++;
      break;
    }
  }
  if (matches === 0) return 0;
  let k = 0;
  let transpositions = 0;
  for (let i = 0; i < a.length; i++) {
    if (!aMatch[i]) continue;
    while (!bMatch[k]) k++;
    if (a[i] !== b[k]) transpositions++;
    k++;
  }
  const m = matches;
  const jaro = (m / a.length + m / b.length + (m - transpositions / 2) / m) / 3;
  let prefix = 0;
  while (prefix < 4 && prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) prefix++;
  return jaro + prefix * 0.1 * (1 - jaro);
}

const TOKEN_SIMILAR = 0.9;

export interface NameMatch {
  band: Band;
  score: number;
  reasons: MatchReason[];
}

/** How well `candidate` (a registry name) matches `query` (what the person typed). */
export function matchName(query: string, candidate: string): NameMatch {
  const q = cleanName(query);
  const c = cleanName(candidate);
  if (q.core.length === 0 || c.core.length === 0) return { band: "none", score: 0, reasons: [] };

  // Pair each typed word with its most similar unused registry word.
  const used = new Set<number>();
  let matched = 0;
  let similarity = 0;
  let exactWords = 0;
  for (const word of q.core) {
    let best = -1;
    let bestSim = 0;
    c.core.forEach((other, i) => {
      if (used.has(i)) return;
      const sim =
        word === other ? 1 : Math.min(word.length, other.length) >= 4 ? jaroWinkler(word, other) : 0;
      if (sim > bestSim) {
        bestSim = sim;
        best = i;
      }
    });
    if (best >= 0 && bestSim >= TOKEN_SIMILAR) {
      used.add(best);
      matched++;
      similarity += bestSim;
      if (bestSim === 1) exactWords++;
    }
  }
  // Dice overlap, each paired word counted by how similar it is (a one-letter slip counts a little less).
  const score = (2 * similarity) / (q.core.length + c.core.length);
  const sameWords = exactWords === q.core.length && q.core.length === c.core.length;

  let band: Band;
  const reasons: MatchReason[] = [];
  if (sameWords) {
    band = "exact";
    reasons.push("same_name");
  } else if (score >= 0.85) {
    band = "strong";
    reasons.push("close_spelling");
  } else if (matched === q.core.length) {
    band = "possible";
    reasons.push("all_words_found");
  } else if (score >= 0.6) {
    band = "possible";
    reasons.push("some_words_found");
  } else {
    band = "none";
  }

  // Different kinds of entity with the same words ("ABC LLP" vs "ABC Ltd") are at best a possible match.
  const qf = families(q.legal);
  const cf = families(c.legal);
  if (qf.size && cf.size && ![...qf].some((f) => cf.has(f)) && band !== "none") {
    band = "possible";
    reasons.push("legal_form_differs");
  }
  return { band, score: Math.round(score * 100) / 100, reasons };
}

/**
 * Whether a message looks like a company name worth sending to a register: at least 3 letters or digits
 * besides legal-form and small words (registers refuse shorter queries), at most 120 characters and
 * 12 words (longer text is a sentence, not a name).
 */
export function isSearchableName(text: string): boolean {
  const t = text.trim();
  if (t.length === 0 || t.length > 120 || t.split(/\s+/).length > 12) return false;
  return cleanName(t).core.join("").length >= 3;
}

const SCRIPTS: [string, RegExp][] = [
  ["latin", /\p{Script=Latin}/gu],
  ["cyrillic", /\p{Script=Cyrillic}/gu],
  ["greek", /\p{Script=Greek}/gu],
  ["arabic", /\p{Script=Arabic}/gu],
  ["thaana", /\p{Script=Thaana}/gu],
  ["khmer", /\p{Script=Khmer}/gu],
  ["lao", /\p{Script=Lao}/gu],
  ["thai", /\p{Script=Thai}/gu],
  ["bengali", /\p{Script=Bengali}/gu],
  ["cjk", /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu],
];

/** The alphabet most of a name's letters are in ("latin", "cyrillic"…), or undefined with no letters. */
export function mainScript(text: string): string | undefined {
  let best: string | undefined;
  let most = 0;
  for (const [script, re] of SCRIPTS) {
    const n = text.match(re)?.length ?? 0;
    if (n > most) {
      most = n;
      best = script;
    }
  }
  return best;
}

/**
 * Whether two names can be compared letter by letter: written mostly in the same alphabet. "Belaruskali"
 * against "ОАО Беларуськалий" can't be, and comparing them would wrongly call them different names.
 */
export function sameScript(a: string, b: string): boolean {
  const sa = mainScript(a);
  return sa !== undefined && sa === mainScript(b);
}

const RANK: Record<Band, number> = { exact: 3, strong: 2, possible: 1, none: 0 };
export function bandRank(band: Band): number {
  return RANK[band];
}
