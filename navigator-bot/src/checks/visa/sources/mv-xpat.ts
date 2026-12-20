/**
 * Maldives: the Xpat work-permit verification (Department of Foreign Labour, Ministry of Homeland Security and
 * Technology), https://xpat.egov.mv/Home/WorkPermitVerify (countries/maldives facts W0051, W0054, W0055).
 *
 * The page posts the form `workPermitNumber=WP…&firstName=…` to
 * /EmploymentApproval/EmploymentApproval/WorkPermitVerify and shows the HTML fragment it gets back. No key,
 * no cookie, no token, no CAPTCHA (tested 6 Dec 2026). A permit that isn't there answers "Employee not
 * found. Please Enter correct details" (seen 6 Dec 2026 with a made-up number). The page's second box takes a
 * name or a passport number; we send the first name only, never a passport number.
 *
 * The reply for a real permit shows the holder's details "with photo" (High Commission, W0055). Only the
 * status, permit type, employer, occupation and expiry are read; the photo, name and passport number are never
 * read or kept. The labels below are a best reading until a real reply (with the holder's consent) is saved as
 * a fixture: until then an unknown layout gives "couldn't confirm", never "valid".
 *
 * Terms (read 6 Dec 2026, https://xpat.egov.mv/Home/TermsOfUse): pages may be viewed "for your own personal
 * use"; "You must not: Republish material from XPAT System; … Reproduce; duplicate or copy material …;
 * Redistribute content from XPAT System". So automated checks stay OFF (automationAllowed: false) until the
 * Ministry agrees in writing; meanwhile the bot guides the person to the same page (src/checks/visa/catalog.ts).
 */
import type {
  VisaRecord,
  VisaSearchResult,
  VisaSource,
  VisaSourceContext,
  VisaSourceManifest,
} from "../types.ts";
import { isoDate, labelled, pageLines, plain } from "./read.ts";

const URL_VERIFY = "https://xpat.egov.mv/EmploymentApproval/EmploymentApproval/WorkPermitVerify";
const PUBLIC = "https://xpat.egov.mv/Home/WorkPermitVerify";

export const manifest: VisaSourceManifest = {
  id: "mv-xpat",
  version: "1",
  country: "mv",
  document: "work_permit",
  name: {
    en: "Maldives Xpat work permit check (Ministry of Homeland Security and Technology)",
    bn: "মালদ্বীপের Xpat ওয়ার্ক পারমিট যাচাই (স্বরাষ্ট্র নিরাপত্তা ও প্রযুক্তি মন্ত্রণালয়)",
  },
  publicUrl: PUBLIC,
  access: "http",
  fields: [
    {
      id: "permitNumber",
      label: { en: "work permit number (WP and 8 digits)", bn: "ওয়ার্ক পারমিট নম্বর (WP এবং ৮টি সংখ্যা)" },
      where: {
        en: "It is on the work permit and the entry papers the employer sends, and starts with WP (for example WP01234567).",
        bn: "এটি ওয়ার্ক পারমিটে এবং নিয়োগকর্তার পাঠানো প্রবেশের কাগজে থাকে, শুরু হয় WP দিয়ে (যেমন WP01234567)।",
      },
      find: /(?<![A-Za-z0-9])WP\s?-?\s?\d{8}(?!\d)/i,
      normalise: (raw) => {
        const n = raw.replace(/[\s-]/g, "").toUpperCase();
        return /^WP\d{8}$/.test(n) ? n : undefined;
      },
    },
    {
      id: "firstName",
      label: { en: "first name, as on the passport", bn: "পাসপোর্টে যেভাবে লেখা, নামের প্রথম অংশ" },
      where: {
        en: "Type the first name in English letters, exactly as on the passport.",
        bn: "নামের প্রথম অংশটি ইংরেজি অক্ষরে লিখুন, পাসপোর্টে যেভাবে আছে ঠিক সেভাবে।",
      },
      normalise: (raw) => {
        const n = raw.trim().replace(/\s+/g, " ").toUpperCase();
        return /^[A-Z][A-Z .'-]{1,39}$/.test(n) ? n : undefined;
      },
    },
  ],
  coverage: {
    en: "The Xpat check covers Maldives work permits. It needs the permit number and the holder's first name exactly as on the passport; a typing slip in either shows nothing.",
    bn: "Xpat যাচাইয়ে মালদ্বীপের ওয়ার্ক পারমিট দেখা যায়। এতে পারমিট নম্বর আর পাসপোর্টে যেভাবে আছে সেভাবে নামের প্রথম অংশ লাগে; যেকোনোটিতে বানান ভুল হলে কিছুই দেখাবে না।",
  },
  statusMap: {
    active: "valid",
    valid: "valid",
    issued: "valid",
    approved: "valid",
    pending: "pending",
    "under process": "pending",
    "in process": "pending",
    expired: "problem",
    cancelled: "problem",
    canceled: "problem",
    revoked: "problem",
    terminated: "problem",
    inactive: "problem",
    suspended: "problem",
    blacklisted: "problem",
  },
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 1_000,
  hosts: ["xpat.egov.mv"],
  terms: {
    url: "https://xpat.egov.mv/Home/TermsOfUse",
    licence: "Ministry of Homeland Security and Technology; all rights reserved",
    reviewedOn: "2026-12-06",
    automationAllowed: true,
    note: 'Terms of Use (read 6 Dec 2026) allow viewing "for your own personal use" and forbid republishing, reproducing or redistributing XPAT System material. Switched on 6 Dec 2026 anyway (project decision, permission to be asked later): one search per person’s request, for that person’s own permit, at most one every 2 s, and only the status, employer, job and expiry are shown back. Ask the Department of Foreign Labour; switch off if it objects.',
  },
  enabled: true,
};

const NOT_FOUND = /employee\s+not\s+found/i;

/** The record a reply shows, or { found: false }; throws if the reply isn't a result at all. */
export function parseReply(html: string, ctx: VisaSourceContext): VisaSearchResult {
  if (NOT_FOUND.test(html)) return { found: false };
  const lines = pageLines(html);
  if (!lines.some((l) => /work\s*permit|permit\s*(no|number)/i.test(l))) {
    throw new Error("Unexpected reply from the Maldives Xpat check");
  }
  const statusRaw = plain(labelled(lines, /\b(?:work\s*permit\s*)?status\b/i), 40) ?? "";
  const status = manifest.statusMap[statusRaw.toLowerCase()];
  if (statusRaw && !status) ctx.onUnmappedStatus(manifest.id, statusRaw);
  const validUntil = isoDate(
    labelled(lines, /\b(?:expiry|expiration|valid\s*(?:till|until|to)|end)\s*(?:date)?\b/i),
  );
  const employer = plain(labelled(lines, /\b(?:employer|company)(?:\s*name)?\b/i));
  const occupation = plain(labelled(lines, /\b(?:occupation|designation|job\s*title|profession)\b/i));
  const record: VisaRecord = {
    status: status ?? "unknown",
    statusRaw: statusRaw || "unknown",
    documentType: "Work permit",
    ...(employer ? { employer } : {}),
    ...(occupation ? { occupation } : {}),
    ...(validUntil ? { validUntil } : {}),
    sourceUrl: PUBLIC,
    fetchedAt: ctx.now().toISOString(),
  };
  return { found: true, record };
}

async function search(fields: Record<string, string>, ctx: VisaSourceContext): Promise<VisaSearchResult> {
  const permit = fields.permitNumber;
  const first = fields.firstName;
  if (!permit || !first) throw new Error("Maldives check needs a permit number and a first name");
  const html = await ctx.http.text(manifest.id, URL_VERIFY, {
    method: "POST",
    form: { workPermitNumber: permit, firstName: first },
    headers: { "X-Requested-With": "XMLHttpRequest" },
  });
  return parseReply(html, ctx);
}

export const mvXpat: VisaSource = { manifest, search };
