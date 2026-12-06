/**
 * Cyprus: the Department of Registrar of Companies and Intellectual Property (DRCIP, "DRCOR" in its web
 * addresses) public search, read live from its plain HTML result page
 * (company-verification/research/europe.md § Cyprus, tested 4 Dec 2026):
 *   by name:   /DrcorPublic/SearchResults.aspx?name=<NAME>&number=%25&searchtype=optStartMatch&index=1&tname=%25&sc=0
 *   by number: /DrcorPublic/SearchResults.aspx?name=%25&number=165&searchtype=optStartMatch&index=1&tname=%25&sc=1
 * No key, no CAPTCHA; 10 rows a page. Each row: name, number prefix (Greek letters, "ΗΕ"), number, type, name
 * status (latest or previous name) and organisation status (Greek words, all mapped below).
 *
 * Why not the open data: data.gov.cy dataset 1026 (CC BY 4.0) is a 93 MB CSV, too big for a bot with 512 MB
 * and no disk, and data.gov.cy has no search API for it. The CC BY licence is the dataset's; this search
 * site's own Disclaimer page (read 5 Dec 2026) sets no limit on reuse, so this source is on.
 *
 * Numbers: printed as "ΗΕ 165" with Greek capitals (Eta, Epsilon) that look like Latin ones; people type
 * "HE 165". Both are folded to the same Latin form, so either matches the register's.
 */

import { z } from "zod";
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  SourceManifest,
  Status,
} from "../types.ts";
import { cellText } from "./html.ts";

const BASE = "https://efiling.drcor.mcit.gov.cy/DrcorPublic";

/** Greek capitals that look like Latin ones, and the Latin letter each is read as. */
const GREEK_LOOKALIKE: Record<string, string> = {
  Α: "A",
  Β: "B",
  Ε: "E",
  Ζ: "Z",
  Η: "H",
  Ι: "I",
  Κ: "K",
  Μ: "M",
  Ν: "N",
  Ο: "O",
  Ρ: "P",
  Τ: "T",
  Υ: "Y",
  Χ: "X",
};
/** Greek look-alike capitals → Latin ("ΗΕ" → "HE"). Other letters are left alone. */
export function greekToLatin(text: string): string {
  return text.replace(/[ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ]/g, (c) => GREEK_LOOKALIKE[c] ?? c);
}

/**
 * A name in Latin letters with a stray Greek look-alike capital in it ("BANK ΟF CYPRUS") is read as all
 * Latin, so it matches what the person typed. A name written in Greek is left as it is.
 */
export function foldMixedName(name: string): string {
  return /[A-Za-z]/.test(name) &&
    /[ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ]/.test(name) &&
    !/[Α-Ωα-ωά-ώ](?<![ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ])/.test(name)
    ? greekToLatin(name)
    : name;
}

/** Canonical number: Latin prefix, one space, digits without leading zeros ("ΗΕ 000165" → "HE 165"). */
function canonical(prefix: string, digits: string): string {
  const p = greekToLatin(prefix.trim().toUpperCase());
  return p ? `${p} ${String(Number(digits))}` : String(Number(digits));
}

const NUMBER = /^([A-ZΑ-Ω]{1,3})[\s.-]*(\d{1,7})$/u;

const ACTIVE: Status = "active";
const DISTRESSED: Status = "distressed";
const CLOSED: Status = "closed";

export const manifest: SourceManifest = {
  id: "cy-drcor",
  version: "1",
  country: "cy",
  kind: "registry",
  name: {
    en: "Cyprus Registrar of Companies (DRCIP public search)",
    bn: "সাইপ্রাসের কোম্পানি নিবন্ধক (Registrar of Companies, DRCIP)",
  },
  publicUrl: `${BASE}/SearchForm.aspx?sc=0`,
  access: "http",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "Registration number with its letters (e.g. HE 165)",
        bn: "অক্ষরসহ নিবন্ধন নম্বর (যেমন HE 165)",
      },
      // Letters (Latin or Greek) then digits, standing on their own: "HE 165", "ΗΕ165", "he-165".
      find: /(?<![\p{L}\p{N}])[A-Za-zΑ-Ωα-ω]{1,3}[\s.-]*\d{1,7}(?![\p{L}\p{N}])/u,
      normalise: (raw) => {
        const m = raw.normalize("NFC").toUpperCase().trim().match(NUMBER);
        if (!m?.[1] || !m[2]) return undefined;
        const prefix = greekToLatin(m[1]);
        // Only letters the register's prefixes can be: Latin, or Greek capitals that look Latin.
        if (!/^[A-Z]+$/.test(prefix) || Number(m[2]) === 0) return undefined;
        return canonical(prefix, m[2]);
      },
    },
  ],
  scripts: ["latin", "local"],
  coverage: {
    en: "The Cyprus register covers companies, overseas companies, partnerships and business (trade) names. Many Cypriot companies trade under a name that differs from the registered one, so search by the registration number (for example HE 165) when you have it.",
    bn: "সাইপ্রাসের নিবন্ধনে কোম্পানি, বিদেশি কোম্পানি, অংশীদারি ব্যবসা ও ব্যবসার নাম (trade name) থাকে। অনেক কোম্পানি নিবন্ধিত নামের বদলে অন্য নামে ব্যবসা করে, তাই নিবন্ধন নম্বর (যেমন HE 165) থাকলে সেটি দিয়ে খুঁজুন।",
  },
  // Every value in the register's full list (europe.md § Cyprus, counted 4 Dec 2026).
  statusMap: {
    Εγγεγραμμένη: ACTIVE,
    Διαγραμμένη: CLOSED,
    "Στάληκε επιστολή Υπενθύμισης": DISTRESSED,
    "Δημοσιεύτηκε η Τρίμηνη": DISTRESSED,
    "Εκούσια Εκκαθάριση από Μετόχους": DISTRESSED,
    "Εκούσια Εκκαθάριση από Πιστωτές": DISTRESSED,
    "Εκκαθάριση με Διάταγμα Δικαστηρίου": DISTRESSED,
    "Υπο Εκκαθάριση": DISTRESSED,
    "Υπό Εκκαθάριση": DISTRESSED,
    "Υπο Διαχείριση": DISTRESSED,
    "Υπό Διαχείριση": DISTRESSED,
    "Διορισμός Προσωρινού Εκκαθαριστή": DISTRESSED,
    "Διάλυση λόγω Ολοκλήρωσης (Εκούσιας) Εκκαθάρισης": CLOSED,
    "Διάλυση λόγω Ολοκλήρωσης Εκκαθάρισης": CLOSED,
    "Διαλύθηκε λόγω συγχώνευσης": CLOSED,
  },
  // No published limit. Keep it slow.
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 2_000,
  hosts: ["efiling.drcor.mcit.gov.cy"],
  terms: {
    url: `${BASE}/Disclaimer.aspx`,
    licence:
      "No restriction stated for the search site; the same data is published CC BY 4.0 (data.gov.cy dataset 1026)",
    reviewedOn: "2026-12-05",
    automationAllowed: true,
    note: "Disclaimer.aspx (read 5 Dec 2026) says only that the information is advisory and official documents prevail; it sets no limit on reuse or automated access. One search per person's request, at most one every 2 s.",
  },
  weakNumberMiss: {
    en: "The Cyprus search can miss a number typed in another form; check the prefix (HE, AE…) and number exactly as on the letter.",
    bn: "সাইপ্রাসের খোঁজায় অন্যভাবে লেখা নম্বর বাদ পড়তে পারে; চিঠিতে যেভাবে আছে ঠিক সেভাবে শুরুর অক্ষর (HE, AE…) ও নম্বর লিখুন।",
  },
  healthCheck: { number: "HE 165", expectId: "HE 165" },
  enabled: true,
};

/** English for the Greek words shown, so the answer can quote both. */
const STATUS_EN: Record<string, string> = {
  Εγγεγραμμένη: "Registered",
  Διαγραμμένη: "Struck off",
  "Στάληκε επιστολή Υπενθύμισης": "Strike-off reminder letter sent",
  "Δημοσιεύτηκε η Τρίμηνη": "Three-month strike-off notice published",
  "Εκούσια Εκκαθάριση από Μετόχους": "Members' voluntary liquidation",
  "Εκούσια Εκκαθάριση από Πιστωτές": "Creditors' voluntary liquidation",
  "Εκκαθάριση με Διάταγμα Δικαστηρίου": "Liquidation by court order",
  "Υπο Εκκαθάριση": "In liquidation",
  "Υπό Εκκαθάριση": "In liquidation",
  "Υπο Διαχείριση": "Under administration",
  "Υπό Διαχείριση": "Under administration",
  "Διορισμός Προσωρινού Εκκαθαριστή": "Provisional liquidator appointed",
  "Διάλυση λόγω Ολοκλήρωσης (Εκούσιας) Εκκαθάρισης": "Dissolved after (voluntary) liquidation",
  "Διάλυση λόγω Ολοκλήρωσης Εκκαθάρισης": "Dissolved after liquidation",
  "Διαλύθηκε λόγω συγχώνευσης": "Dissolved by merger",
};

const PREVIOUS_NAME = "Προηγούμενο Όνομα";

const Row = z.object({
  name: z.string().min(1),
  prefix: z.string(),
  number: z.string().regex(/^\d+$/),
  type: z.string(),
  nameStatus: z.string(),
  status: z.string(),
});
type Row = z.infer<typeof Row>;

/** The rows of a result page, and how many the register found. Throws on a page that isn't one. */
export function parsePage(html: string): { rows: Row[]; total: number } {
  const found = html.match(/id="ctl00_cphMyMasterCentral_lblFoundNo"[^>]*>\s*(\d+)\s*<\//);
  if (!found) throw new Error("Unexpected reply from the Cyprus register");
  const total = Number(found[1]);
  const grid = html.match(/<table[^>]*id="ctl00_cphMyMasterCentral_GridView1"[^>]*>([\s\S]*?)<\/table>/)?.[1];
  const rows: Row[] = [];
  for (const tr of (grid ?? "").matchAll(/<tr\s[^>]*class="basket[^"]*"[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...(tr[1] ?? "").matchAll(/<td(?:\s[^>]*)?>([\s\S]*?)<\/td>/g)].map((c) =>
      cellText(c[1] ?? ""),
    );
    // A hidden "Select" cell, then the six columns.
    const [, name, prefix, number, type, nameStatus, status] = cells;
    rows.push(Row.parse({ name, prefix, number, type, nameStatus, status: status ?? "" }));
  }
  if (total > 0 && rows.length === 0) throw new Error("Cyprus result page changed: no rows read");
  return { rows, total };
}

function searchUrl(query: { name?: string; number?: string }): string {
  const p = new URLSearchParams({
    name: query.name ?? "%",
    number: query.number ?? "%",
    searchtype: "optStartMatch",
    index: "1",
    tname: "%",
    sc: query.number ? "1" : "0",
  });
  return `${BASE}/SearchResults.aspx?${p.toString()}`;
}

/** One record per registration: the latest name, with earlier names as former names. */
function toRecords(rows: Row[], ctx: SourceContext): RegistryRecord[] {
  const byId = new Map<string, { latest?: Row; former: string[]; first: Row }>();
  for (const row of rows) {
    const id = canonical(row.prefix || "", row.number);
    const entry = byId.get(id) ?? { former: [], first: row };
    if (row.nameStatus === PREVIOUS_NAME) entry.former.push(row.name);
    else entry.latest ??= row;
    byId.set(id, entry);
  }
  const fetchedAt = ctx.now().toISOString();
  return [...byId.entries()].map(([id, e]) => {
    const row = e.latest ?? e.first;
    const status = manifest.statusMap[row.status];
    if (!status) ctx.onUnmappedStatus(manifest.id, row.status);
    const english = STATUS_EN[row.status];
    const name = foldMixedName(row.name);
    const former = e.former.map(foldMixedName).filter((n) => n !== name);
    return {
      name,
      ...(former.length ? { formerNames: former } : {}),
      id,
      ...(row.type ? { legalForm: row.type } : {}),
      status: status ?? "unknown",
      statusRaw: english ? `${row.status} (${english})` : row.status || "unknown",
      // The register prints the prefix in Greek letters; kept as printed.
      extra: { numberAsPrinted: `${row.prefix} ${row.number}`.trim() },
      sourceUrl: searchUrl({ number: row.number }),
      fetchedAt,
    } satisfies RegistryRecord;
  });
}

async function search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
  // The site's number box takes digits only; the prefix is checked here, on the rows that come back.
  const digits = query.number?.match(/(\d+)$/)?.[1];
  const name = query.name?.trim();
  if (!digits && !name) return { records: [] };
  const html = await ctx.http.text(manifest.id, searchUrl(digits ? { number: digits } : { name }));
  const { rows, total } = parsePage(html);
  const records = toRecords(rows, ctx);
  if (query.number) return byNumber(records, query.number, total > rows.length);
  // The count is of rows (a company's earlier names are rows too): when every row was read, nothing is cut off.
  return { records, total: total > rows.length ? total : records.length };
}

/**
 * The records with the number asked for. The site searches the digits only, so other registers' "165"s
 * come back too; if the list was cut off before the one asked for, that is "couldn't check", never "not found".
 */
function byNumber(records: RegistryRecord[], number: string, cutOff: boolean): SearchResult {
  const hits = records.filter((r) => r.id === number);
  if (!hits.length && cutOff) throw new Error("Cyprus number search cut off before the number asked for");
  return { records: hits };
}

export const cyDrcor: Source = { manifest, search };
