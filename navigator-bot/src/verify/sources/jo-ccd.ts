/**
 * Jordan: the Companies Control Department's (CCD) public inquiry pages (company-verification/research/
 * mena-africa.md § Jordan). Plain ASP.NET forms, no CAPTCHA, no login:
 *   - by national establishment number (9 digits): https://portal.ccd.gov.jo/search/bylink11
 *   - by company name, in Arabic only: https://portal.ccd.gov.jo/Search/bylink12
 * Each search opens the page (session cookie and the form's hidden fields), then posts the form back as the
 * page's own "بحث" (Search) button does, and reads the result table by its column headings.
 *
 * Terms: none published (footer "All rights reserved" only). Switched on 6 Dec 2026 as a project decision
 * (Angkon's go-ahead, as for the Maldives and Cambodia), with limits: one search per person's request, at
 * most one every 2 s, result lists only, nothing stored. CCD is being told; switch off if it objects.
 *
 * .gov.jo sites time out from our Bangladesh network but answer from GitHub's US servers (tested 6 Dec 2026).
 * A page that doesn't look like the search page, or a reply without a result table, is "couldn't check".
 * The table with only "لا يوجد نتائج" (no results) is a miss; by number that is "couldn't confirm", because
 * sole traders have national numbers but aren't in CCD's register.
 */
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  SourceManifest,
} from "../types.ts";
import { cellText, decodeEntities } from "./html.ts";

const BASE = "https://portal.ccd.gov.jo";

/**
 * portal.ccd.gov.jo sends only its own certificate, not the intermediate that signed it, so Node can't build
 * the chain ("unable to verify the first certificate", seen from GitHub's servers 6 Dec 2026). This is that
 * intermediate: RapidSSL TLS RSA CA G1, issued by DigiCert Global Root G2, valid to 2 Nov 2027, from
 * https://cacerts.digicert.com/RapidSSLTLSRSACAG1.crt (SHA-256 44:22:E9:63:…:BC:AD:C6:9B).
 */
const RAPIDSSL_G1 = `-----BEGIN CERTIFICATE-----
MIIEszCCA5ugAwIBAgIQCyWUIs7ZgSoVoE6ZUooO+jANBgkqhkiG9w0BAQsFADBh
MQswCQYDVQQGEwJVUzEVMBMGA1UEChMMRGlnaUNlcnQgSW5jMRkwFwYDVQQLExB3
d3cuZGlnaWNlcnQuY29tMSAwHgYDVQQDExdEaWdpQ2VydCBHbG9iYWwgUm9vdCBH
MjAeFw0xNzExMDIxMjI0MzNaFw0yNzExMDIxMjI0MzNaMGAxCzAJBgNVBAYTAlVT
MRUwEwYDVQQKEwxEaWdpQ2VydCBJbmMxGTAXBgNVBAsTEHd3dy5kaWdpY2VydC5j
b20xHzAdBgNVBAMTFlJhcGlkU1NMIFRMUyBSU0EgQ0EgRzEwggEiMA0GCSqGSIb3
DQEBAQUAA4IBDwAwggEKAoIBAQC/uVklRBI1FuJdUEkFCuDL/I3aJQiaZ6aibRHj
ap/ap9zy1aYNrphe7YcaNwMoPsZvXDR+hNJOo9gbgOYVTPq8gXc84I75YKOHiVA4
NrJJQZ6p2sJQyqx60HkEIjzIN+1LQLfXTlpuznToOa1hyTD0yyitFyOYwURM+/CI
8FNFMpBhw22hpeAQkOOLmsqT5QZJYeik7qlvn8gfD+XdDnk3kkuuu0eG+vuyrSGr
5uX5LRhFWlv1zFQDch/EKmd163m6z/ycx/qLa9zyvILc7cQpb+k7TLra9WE17YPS
n9ANjG+ECo9PDW3N9lwhKQCNvw1gGoguyCQu7HE7BnW8eSSFAgMBAAGjggFmMIIB
YjAdBgNVHQ4EFgQUDNtsgkkPSmcKuBTuesRIUojrVjgwHwYDVR0jBBgwFoAUTiJU
IBiV5uNu5g/6+rkS7QYXjzkwDgYDVR0PAQH/BAQDAgGGMB0GA1UdJQQWMBQGCCsG
AQUFBwMBBggrBgEFBQcDAjASBgNVHRMBAf8ECDAGAQH/AgEAMDQGCCsGAQUFBwEB
BCgwJjAkBggrBgEFBQcwAYYYaHR0cDovL29jc3AuZGlnaWNlcnQuY29tMEIGA1Ud
HwQ7MDkwN6A1oDOGMWh0dHA6Ly9jcmwzLmRpZ2ljZXJ0LmNvbS9EaWdpQ2VydEds
b2JhbFJvb3RHMi5jcmwwYwYDVR0gBFwwWjA3BglghkgBhv1sAQEwKjAoBggrBgEF
BQcCARYcaHR0cHM6Ly93d3cuZGlnaWNlcnQuY29tL0NQUzALBglghkgBhv1sAQIw
CAYGZ4EMAQIBMAgGBmeBDAECAjANBgkqhkiG9w0BAQsFAAOCAQEAGUSlOb4K3Wtm
SlbmE50UYBHXM0SKXPqHMzk6XQUpCheF/4qU8aOhajsyRQFDV1ih/uPIg7YHRtFi
CTq4G+zb43X1T77nJgSOI9pq/TqCwtukZ7u9VLL3JAq3Wdy2moKLvvC8tVmRzkAe
0xQCkRKIjbBG80MSyDX/R4uYgj6ZiNT/Zg6GI6RofgqgpDdssLc0XIRQEotxIZcK
zP3pGJ9FCbMHmMLLyuBd+uCWvVcF2ogYAawufChS/PT61D9rqzPRS5I2uqa3tmIT
44JhJgWhBnFMb7AGQkvNq9KNS9dd3GWc17H/dXa1enoxzWjE0hBdFjxPhUb0W3wi
8o34/m8Fxw==
-----END CERTIFICATE-----`;
const BY_NUMBER = `${BASE}/search/bylink11`;
const BY_NAME = `${BASE}/Search/bylink12`;

/** Each word also under the spellings CCD's pages mix: final ة or ه, and إ/أ or plain ا. */
function withVariants(words: Record<string, Record<"en" | "bn", string>>) {
  const out: Record<string, Record<"en" | "bn", string>> = {};
  for (const [w, meaning] of Object.entries(words)) {
    for (const v of [
      w,
      w.replace(/ة/g, "ه"),
      w.replace(/[إأ]/g, "ا"),
      w.replace(/ة/g, "ه").replace(/[إأ]/g, "ا"),
    ])
      out[v] = meaning;
  }
  return out;
}

/** Status words and the 12 governorates (المحافظة column), in Bangla and English. */
const GLOSSES = withVariants({
  قائمة: { en: "active", bn: "সক্রিয়" },
  "تحت التصفية": { en: "under liquidation", bn: "অবসায়ন চলছে" },
  مفسوخة: { en: "dissolved, closed", bn: "বিলুপ্ত, বন্ধ" },
  مشطوبة: { en: "struck off, closed", bn: "নিবন্ধন বাতিল, বন্ধ" },
  دمجت: { en: "merged into another company, closed", bn: "অন্য কোম্পানির সাথে একীভূত, বন্ধ" },
  عمان: { en: "Amman", bn: "আম্মান" },
  إربد: { en: "Irbid", bn: "ইরবিদ" },
  الزرقاء: { en: "Zarqa", bn: "জারকা" },
  البلقاء: { en: "Balqa", bn: "বালকা" },
  مادبا: { en: "Madaba", bn: "মাদাবা" },
  الكرك: { en: "Karak", bn: "কারাক" },
  الطفيلة: { en: "Tafilah", bn: "তাফিলা" },
  معان: { en: "Ma'an", bn: "মাআন" },
  العقبة: { en: "Aqaba", bn: "আকাবা" },
  المفرق: { en: "Mafraq", bn: "মাফরাক" },
  جرش: { en: "Jerash", bn: "জেরাশ" },
  عجلون: { en: "Ajloun", bn: "আজলুন" },
});

export const manifest: SourceManifest = {
  id: "jo-ccd",
  version: "1",
  country: "jo",
  kind: "registry",
  name: {
    en: "Jordan Companies Control Department (CCD) company register",
    bn: "জর্ডানের কোম্পানিজ কন্ট্রোল ডিপার্টমেন্ট (CCD)-এর কোম্পানি নিবন্ধন",
  },
  publicUrl: "https://portal.ccd.gov.jo/search/bylink12.aspx",
  access: "http",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "National establishment number (9 digits, e.g. 200012583)",
        bn: "ন্যাশনাল এস্টাবলিশমেন্ট নম্বর (9 সংখ্যা, যেমন 200012583)",
      },
      find: /\b\d{9}\b/,
      normalise: (raw) => {
        const d = raw.replace(/[\s.-]/g, "");
        return /^\d{9}$/.test(d) ? d : undefined;
      },
    },
  ],
  scripts: ["local"],
  coverage: {
    en: "CCD's register lists every Jordanian company, including closed ones. Names are registered in Arabic only, so a search needs the Arabic name or the 9-digit national establishment number.",
    bn: "CCD-র নিবন্ধনে জর্ডানের সব কোম্পানি থাকে, বন্ধগুলোও। নাম শুধু আরবিতে নিবন্ধিত, তাই খুঁজতে আরবি নাম অথবা 9 সংখ্যার ন্যাশনাল এস্টাবলিশমেন্ট নম্বর লাগে।",
  },
  weakNumberMiss: {
    en: "CCD's register holds companies only. A sole trader (individual establishment) has a national establishment number too, but is registered with the Ministry of Industry, Trade and Supply, not CCD. Before paying, ask the agency which kind of business the employer is and for its registration certificate, and check the number on it.",
    bn: "CCD-র নিবন্ধনে শুধু কোম্পানি থাকে। একক মালিকানার ব্যবসারও (individual establishment) ন্যাশনাল এস্টাবলিশমেন্ট নম্বর থাকে, কিন্তু সেটি CCD-তে নয়, শিল্প, বাণিজ্য ও সরবরাহ মন্ত্রণালয়ে নিবন্ধিত। টাকা দেওয়ার আগে এজেন্সির কাছে জানতে চান নিয়োগকর্তা কোন ধরনের ব্যবসা, আর তার নিবন্ধন সনদ চান; তাতে নম্বরটি মিলিয়ে দেখুন।",
  },
  gloss: (word, lang) => GLOSSES[word]?.[lang],
  statusMap: {
    قائمة: "active",
    "تحت التصفية": "distressed",
    مفسوخة: "closed",
    مفسوخه: "closed",
    مشطوبة: "closed",
    دمجت: "closed",
  },
  // Project limit: at most one search every 2 seconds (each search is two calls).
  rateLimit: { perSecond: 1 },
  dailyBudget: 2_000,
  hosts: ["portal.ccd.gov.jo"],
  intermediateCa: RAPIDSSL_G1,
  terms: {
    url: "https://portal.ccd.gov.jo/searchcriteria",
    licence: "None published (©2026 Companies Control Department, all rights reserved)",
    reviewedOn: "2026-12-06",
    automationAllowed: true,
    note: "No terms published. Switched on 6 Dec 2026 by project decision (Angkon's go-ahead): one search per request, ≤1 every 2 s, result lists only, nothing stored. CCD being told (+962 6 500 8080).",
  },
  healthCheck: { number: "200012583", expectId: "200012583" },
  enabled: true,
};

/** The search form on a CCD page: where it posts, its hidden fields, the text box and the Search button. */
export function readForm(
  html: string,
  pageUrl: string,
  box: RegExp,
): { action: string; fields: Record<string, string>; boxName: string } {
  const form = /<form\b[^>]*\baction="([^"]*)"[^>]*>([\s\S]*?)<\/form>/i.exec(html);
  if (!form) throw new Error("CCD: no search form on the page");
  const fields: Record<string, string> = {};
  let boxName: string | undefined;
  let button: [string, string] | undefined;
  for (const tag of (form[2] as string).match(/<input\b[^>]*>/gi) ?? []) {
    const attr = (n: string) => new RegExp(`\\b${n}="([^"]*)"`, "i").exec(tag)?.[1];
    const name = attr("name");
    const type = (attr("type") ?? "text").toLowerCase();
    if (!name) continue;
    if (type === "hidden") fields[name] = decodeEntities(attr("value") ?? "");
    else if (box.test(name)) boxName = name;
    else if (type === "submit" && /btnSearch$/.test(name))
      button = [name, decodeEntities(attr("value") ?? "")];
  }
  if (!boxName || !button || !("__VIEWSTATE" in fields)) throw new Error("CCD: the search form has changed");
  fields[button[0]] = button[1];
  return { action: new URL(decodeEntities(form[1] as string), pageUrl).toString(), fields, boxName };
}

/** A heading as a lookup key: the pages spell the final letter both ة and ه ("للمنشأة", "للمنشأه"). */
const headingKey = (t: string) => t.replace(/ة/g, "ه").replace(/\s+/g, " ").trim();

/** Columns read. Capital (رأس المال) and the two phone columns are left out. */
const COLUMNS: Record<string, keyof Row> = {
  "الرقم الوطني للمنشأه": "id",
  "اسم الشركه": "name",
  النوع: "legalForm",
  "رقم التسجيل": "regNo",
  "تاريخ التسجيل": "date",
  الحاله: "status",
  المحافظه: "town",
};

interface Row {
  id?: string;
  name?: string;
  legalForm?: string;
  regNo?: string;
  date?: string;
  status?: string;
  town?: string;
}

/** The rows of the result table (id grdResult), read by heading; undefined if the page has no such table. */
export function readResults(html: string): Row[] | undefined {
  const table = /<table\b[^>]*id="[^"]*grdResult[^"]*"[^>]*>([\s\S]*?)<\/table>/i.exec(html)?.[1];
  if (table === undefined) return undefined;
  const rows = [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => m[1] as string);
  const head = rows.find((r) => /<th\b/i.test(r));
  if (!head) return [];
  const keys = [...head.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)].map(
    (m) => COLUMNS[headingKey(cellText(m[1] as string))],
  );
  const out: Row[] = [];
  for (const r of rows) {
    if (r === head) continue;
    const cells = [...r.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => cellText(m[1] as string));
    // A pager row or an "empty" row has fewer cells than headings.
    if (cells.length < keys.length) continue;
    const row: Row = {};
    keys.forEach((k, i) => {
      if (k && cells[i]) row[k] = cells[i];
    });
    if (row.id || row.name) out.push(row);
  }
  return out;
}

export const joCcd: Source = {
  manifest,
  async search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
    const byNumber = Boolean(query.number);
    const value = (query.number ?? query.name ?? "").trim();
    // Names are registered in Arabic only: a Latin name can't be searched, so say we couldn't check.
    if (!byNumber && !/[؀-ۿ]/.test(value)) throw new Error("CCD: names can only be searched in Arabic");
    const pageUrl = byNumber ? BY_NUMBER : BY_NAME;
    const cookies = new Map<string, string>();
    const page = await ctx.http.text(manifest.id, pageUrl, { cookies });
    const form = readForm(page, pageUrl, byNumber ? /companyID$/ : /companyName$/);
    const reply = await ctx.http.text(manifest.id, form.action, {
      cookies,
      form: { ...form.fields, [form.boxName]: value },
      headers: { Referer: pageUrl },
    });
    const rows = readResults(reply);
    if (rows === undefined) throw new Error("CCD: no result table in the reply");
    const fetchedAt = ctx.now().toISOString();
    const records: RegistryRecord[] = rows.map((r) => {
      const statusRaw = (r.status ?? "").trim();
      const status = manifest.statusMap[statusRaw];
      if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
      return {
        name: r.name ?? "",
        // A number search answers for that number, should a row ever come without its number column.
        id: (r.id ?? "").replace(/\D/g, "") || (byNumber && rows.length === 1 ? value : ""),
        ...(r.legalForm ? { legalForm: r.legalForm } : {}),
        status: status ?? "unknown",
        statusRaw: statusRaw || "?",
        ...(r.town ? { town: r.town } : {}),
        ...(r.date ? { incorporatedOn: r.date } : {}),
        ...(r.regNo ? { extra: { registrationNo: r.regNo } } : {}),
        sourceUrl: manifest.publicUrl,
        fetchedAt,
      };
    });
    return { records };
  },
};
