/**
 * Malaysia: the Immigration Department's (Jabatan Imigresen Malaysia, JIM) public status search for foreign
 * worker and domestic helper applications, "Status Permohonan Pembantu Rumah Asing / Pekerja Asing"
 * (MyIMMs), https://imigresen-online.imi.gov.my/eservices/main?pra (countries/malaysia fact W0065).
 *
 * How the page works (tested 6 Dec 2026): GET /eservices/myPra gives a session cookie and the form's two
 * hidden fields (_sourcePage, __fp, a Stripes form). The form is posted back to /eservices/myPra with the
 * employer's company registration number (madRocNo) or an individual employer's identity card number
 * (madIdNo), and the application number (madApplNo). No CAPTCHA, no login. No record answers "Tiada Rekod
 * Dijumpai" (seen with made-up numbers). The page's own legend gives the statuses: BARU (received, being
 * processed), LULUS (approved, ready for payment and sticker), BAYAR (paid), CETAK (sticker printed), TOLAK
 * (rejected), BATAL (cancelled), TANGGUH (deferred).
 *
 * We always send both the company number and the application number, and read only the row for that
 * application: if the search lists other applications of the same employer, they are dropped unread. We never
 * ask for an individual employer's identity card number (a person's ID): those applications are guided instead.
 *
 * Terms: the portal's Dasar Privasi and Dasar Keselamatan (read 6 Dec 2026) don't forbid automated or
 * third-party lookups, and the page has no CAPTCHA or login. Switched on 6 Dec 2026 as a project decision,
 * one search per person's request, slowly; JIM is to be told. Switch off if it objects.
 */

import { cellText } from "../../company/sources/html.ts";
import type { VisaSearchResult, VisaSource, VisaSourceContext, VisaSourceManifest } from "../types.ts";

const BASE = "https://imigresen-online.imi.gov.my/eservices/myPra";
const PUBLIC = "https://imigresen-online.imi.gov.my/eservices/main?pra";

const canon = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, "");

export const manifest: VisaSourceManifest = {
  id: "my-imms",
  version: "1",
  country: "my",
  document: "visa_application",
  name: {
    en: "Malaysia Immigration: foreign worker application status (MyIMMs)",
    bn: "মালয়েশিয়া ইমিগ্রেশন: বিদেশি কর্মীর আবেদনের অবস্থা (MyIMMs)",
  },
  publicUrl: PUBLIC,
  access: "http",
  fields: [
    {
      id: "employerNumber",
      label: {
        en: "the employer's company registration number (SSM)",
        bn: "নিয়োগকর্তা কোম্পানির নিবন্ধন নম্বর (SSM)",
      },
      where: {
        en: "Ask the employer or the agency. It is on the company's papers: 12 digits (for example 201901012345) or the old form (for example 1234567-A).",
        bn: "নিয়োগকর্তা বা এজেন্সির কাছে চান। এটি কোম্পানির কাগজে থাকে: ১২ সংখ্যার (যেমন 201901012345) অথবা পুরনো রূপ (যেমন 1234567-A)।",
      },
      find: /(?<![A-Za-z0-9])(?:\d{12}|\d{5,9}\s?-\s?[A-Za-z])(?![A-Za-z0-9])/,
      normalise: (raw) => {
        const n = raw.replace(/\s/g, "").toUpperCase();
        if (/^\d{12}$/.test(n)) return n;
        const old = /^(\d{5,9})-?([A-Z])$/.exec(n);
        return old ? `${old[1]}-${old[2]}` : undefined;
      },
    },
    {
      id: "applicationNumber",
      label: { en: "application number", bn: "আবেদন নম্বর" },
      where: {
        en: "The employer gets it when it applies for your visa (VDR or VP(TE)) in Malaysia. Ask the employer or the agency for it.",
        bn: "নিয়োগকর্তা মালয়েশিয়ায় আপনার ভিসার (VDR বা VP(TE)) আবেদন করলে এটি পায়। নিয়োগকর্তা বা এজেন্সির কাছে চান।",
      },
      find: /(?<![A-Za-z0-9/-])[A-Za-z0-9][A-Za-z0-9/-]{5,44}(?![A-Za-z0-9/-])/,
      normalise: (raw) => {
        const n = raw.replace(/\s/g, "").toUpperCase();
        return /^[A-Z0-9][A-Z0-9/-]{5,44}$/.test(n) && (n.match(/\d/g)?.length ?? 0) >= 4 ? n : undefined;
      },
    },
  ],
  coverage: {
    en: "This search shows foreign worker and domestic helper visa applications made by an employer in Malaysia, by the employer's registration number and the application number. Employers who are individuals are searched by their identity card number instead: check those on the page yourself.",
    bn: "এই খোঁজে মালয়েশিয়ার নিয়োগকর্তার করা বিদেশি কর্মী ও গৃহকর্মীর ভিসার আবেদন দেখা যায়, নিয়োগকর্তার নিবন্ধন নম্বর ও আবেদন নম্বর দিয়ে। নিয়োগকর্তা কোনো ব্যক্তি হলে তাঁর পরিচয়পত্রের নম্বর দিয়ে খুঁজতে হয়: সেগুলো পেজে নিজে খুঁজুন।",
  },
  statusMap: {
    BARU: "pending",
    LULUS: "valid",
    BAYAR: "valid",
    CETAK: "valid",
    TOLAK: "problem",
    BATAL: "problem",
    TANGGUH: "pending",
  },
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 1_000,
  hosts: ["imigresen-online.imi.gov.my"],
  terms: {
    url: "https://www.imi.gov.my/index.php/dasar-privasi/",
    licence: "None published",
    reviewedOn: "2026-12-06",
    automationAllowed: true,
    note: "Dasar Privasi and Dasar Keselamatan (read 6 Dec 2026) don't forbid automated or third-party lookups; no CAPTCHA or login on the page. Switched on 6 Dec 2026 (project decision): one search per person's request, at most one every 2 s, only the row for the application asked about. JIM is to be told; switch off if it objects.",
  },
  enabled: true,
};

/** The meaning of each status, from the page's own legend (shown with the answer). */
export const STATUS_MEANING: Record<string, { en: string; bn: string }> = {
  BARU: { en: "received and being processed", bn: "আবেদন জমা হয়েছে, প্রক্রিয়া চলছে" },
  LULUS: {
    en: "approved, ready for payment and the visa sticker",
    bn: "অনুমোদিত, ফি দেওয়া ও ভিসা স্টিকারের জন্য প্রস্তুত",
  },
  BAYAR: { en: "paid, ready for the visa sticker", bn: "ফি দেওয়া হয়েছে, ভিসা স্টিকারের জন্য প্রস্তুত" },
  CETAK: { en: "visa sticker printed", bn: "ভিসা স্টিকার ছাপা হয়েছে" },
  TOLAK: { en: "rejected", bn: "প্রত্যাখ্যাত" },
  BATAL: { en: "cancelled", bn: "বাতিল" },
  TANGGUH: { en: "deferred (on hold)", bn: "স্থগিত" },
};

/** The form's hidden fields, from the search page. */
export function formTokens(html: string): { sourcePage: string; fp: string } {
  const sourcePage = /name="_sourcePage"\s+value="([^"]*)"/.exec(html)?.[1];
  const fp = /name="__fp"\s+value="([^"]*)"/.exec(html)?.[1];
  if (!sourcePage || !fp) throw new Error("Malaysia status page changed: form fields missing");
  return { sourcePage, fp };
}

/** The row for this application, or { found: false }; throws if the reply isn't a result page. */
export function parseResult(
  html: string,
  applicationNumber: string,
  ctx: VisaSourceContext,
): VisaSearchResult {
  const at = html.indexOf("<!-- Table Data -->");
  if (at < 0) throw new Error("Unexpected reply from the Malaysia status page");
  const section = html.slice(
    at,
    html.indexOf("<!-- /.row -->", at) > 0 ? html.indexOf("<!-- /.row -->", at) : undefined,
  );
  if (/Tiada\s+Rekod/i.test(section)) return { found: false };
  const want = canon(applicationNumber);
  const rows = section.split(/<tr\b/i).slice(1);
  for (const row of rows) {
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => cellText(m[1] ?? ""));
    if (!cells.some((c) => canon(c) === want)) continue;
    const statusCell = cells.find((c) => c.toUpperCase() in manifest.statusMap);
    const statusRaw = statusCell?.toUpperCase() ?? "";
    if (!statusRaw) {
      const guess = cells.find((c) => /^[A-Z]{3,10}$/.test(c));
      if (guess) ctx.onUnmappedStatus(manifest.id, guess);
    }
    return {
      found: true,
      record: {
        status: manifest.statusMap[statusRaw] ?? "unknown",
        statusRaw: statusRaw || "unknown",
        documentType: "VP(TE) / VDR",
        sourceUrl: PUBLIC,
        fetchedAt: ctx.now().toISOString(),
      },
    };
  }
  // A result table without this application: the search didn't find it.
  if (rows.length > 0 || /<table\b/i.test(section)) return { found: false };
  throw new Error("Malaysia result page changed: no result and no 'no record'");
}

async function search(fields: Record<string, string>, ctx: VisaSourceContext): Promise<VisaSearchResult> {
  const employer = fields.employerNumber;
  const application = fields.applicationNumber;
  if (!employer || !application) throw new Error("Malaysia check needs the employer and application numbers");
  const cookies = new Map<string, string>();
  const page = await ctx.http.text(manifest.id, BASE, { cookies });
  const { sourcePage, fp } = formTokens(page);
  const html = await ctx.http.text(manifest.id, BASE, {
    method: "POST",
    cookies,
    form: {
      isSearch: "true",
      madIdNo: "",
      madRocNo: employer,
      madApplNo: application,
      carianStatus: "Carian",
      _sourcePage: sourcePage,
      __fp: fp,
    },
  });
  return parseResult(html, application, ctx);
}

export const myImms: VisaSource = { manifest, search };
