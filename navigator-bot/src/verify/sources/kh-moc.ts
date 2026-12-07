/**
 * Cambodia: the Ministry of Commerce (MOC) business registration "Search Entity" page, read through the JSON
 * API its own page calls (company-verification/research/sea.md § Cambodia, tested 4 Dec 2026):
 * POST https://newapi-businessregistration.moc.gov.kh/front/public/search/entity with
 * {"txt_search": <name or Single ID>, "page": 1, "limit": 20}. No key, no login, no CAPTCHA.
 *
 * - Name matching on their side is starts-with: "AXIATA" found nothing, "SMART AXIATA" found SMART AXIATA
 *   CO., LTD. So trailing legal-form words ("Co., Ltd.", "Limited") are taken off before the search: a
 *   person who types "Smart Axiata Company Limited" still reaches "SMART AXIATA CO., LTD.".
 * - Only APPROVED entities are shown (the page's status filter offers nothing else, and asking for DISSOLVED
 *   gave the same total). A closed company may simply be missing: a miss is weak and closure can't be seen.
 * - The per-record endpoint (/front/public/search/{_id}) carries the directors, so it is never called.
 *
 * Terms: none found on the site (4 and 5 Dec 2026). Switched on 5 Dec 2026 as a project decision; see terms.note.
 */

import { z } from "zod";
import { digitsOnly } from "../core/ids.ts";
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  SourceManifest,
} from "../types.ts";

const API = "https://newapi-businessregistration.moc.gov.kh/front/public/search/entity";
const PUBLIC = "https://www.businessregistration.moc.gov.kh/en/view-instance";
const LIMIT = 20;

/** Bangla for the 25 provinces (the register names them in English), keyed without spaces, hyphens or case. */
const PROVINCE_BN: Record<string, string> = {
  phnompenh: "নমপেন",
  banteaymeanchey: "বান্তেই মিয়েনচেই",
  battambang: "বাত্তামবাং",
  kampongcham: "কামপং চাম",
  kampongchhnang: "কামপং ছনাং",
  kampongspeu: "কামপং স্পিউ",
  kampongthom: "কামপং থম",
  kampot: "কামপোট",
  kandal: "কান্দাল",
  kep: "কেপ",
  kohkong: "কোহ কং",
  kratie: "ক্রাচেহ",
  mondulkiri: "মন্ডলকিরি",
  oddarmeanchey: "উদ্দার মিয়েনচেই",
  pailin: "পাইলিন",
  preahsihanouk: "প্রেয়াহ সিহানুক",
  sihanoukville: "প্রেয়াহ সিহানুক",
  preahvihear: "প্রেয়াহ ভিহিয়ার",
  preyveng: "প্রে ভেং",
  pursat: "পুরসাত",
  ratanakkiri: "রতনকিরি",
  ratanakiri: "রতনকিরি",
  siemreap: "সিয়েম রিপ",
  stungtreng: "স্টুং ট্রেং",
  svayrieng: "স্বাই রিয়েং",
  takeo: "তাকেও",
  tboungkhmum: "ত্বং খমুম",
};

/** Bangla only: the register's words are already English. */
function glossKh(word: string, lang: "en" | "bn"): string | undefined {
  if (lang !== "bn") return undefined;
  if (word === "Registered (APPROVED)") return "নিবন্ধিত, সক্রিয়";
  const key = word
    .normalize("NFD")
    .replace(/[^A-Za-z]/g, "")
    .toLowerCase()
    .replace(/(province|city|capital)$/, "");
  return PROVINCE_BN[key];
}

export const manifest: SourceManifest = {
  id: "kh-moc",
  version: "1",
  country: "kh",
  kind: "registry",
  name: {
    en: "Cambodia business register (Ministry of Commerce)",
    bn: "কম্বোডিয়ার ব্যবসা নিবন্ধন (বাণিজ্য মন্ত্রণালয়, Ministry of Commerce)",
  },
  publicUrl: PUBLIC,
  access: "api",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "Single ID (8 or 10 digits, e.g. 00003077)",
        bn: "Single ID (৮ বা ১০ সংখ্যা, যেমন 00003077)",
      },
      // A number standing on its own: not cut out of a longer run (a pasted phone number).
      find: /(?<![\d+])\b(?:\d{10}|\d{8})\b(?!\d)/,
      normalise: (raw) => {
        const d = digitsOnly(raw);
        return d.length === 8 || d.length === 10 ? d : undefined;
      },
    },
  ],
  // The register also searches Khmer names, but the record has no field for a second-script name to match
  // against, so only Latin names are used; the Khmer name is kept in `extra`.
  scripts: ["latin"],
  coverage: {
    en: "Cambodia's Ministry of Commerce search shows only registered companies. A company that has closed may simply be missing from it, so not finding a name is a weak sign, and a closed company can't be told apart from one that was never registered. Names are matched from their first word, so type the name as it starts.",
    bn: "কম্বোডিয়ার বাণিজ্য মন্ত্রণালয়ের খোঁজে শুধু নিবন্ধিত কোম্পানি দেখায়। বন্ধ হয়ে যাওয়া কোম্পানি এতে না-ও থাকতে পারে, তাই নাম না পাওয়া দুর্বল সংকেত, আর কোম্পানিটি বন্ধ হয়েছে নাকি কখনো নিবন্ধিতই ছিল না, তা বোঝা যায় না। নাম প্রথম শব্দ থেকে মেলানো হয়, তাই নামটি যেভাবে শুরু হয় সেভাবে লিখুন।",
  },
  gloss: glossKh,
  statusMap: { APPROVED: "active" },
  // No published limit; Cloudflare in front. Keep it slow.
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 2_000,
  hosts: ["newapi-businessregistration.moc.gov.kh"],
  terms: {
    url: PUBLIC,
    licence: "None published",
    reviewedOn: "2026-12-05",
    automationAllowed: true,
    note: "No terms of use on the site (checked 4 and 5 Dec 2026): the public Search Entity page, no login or CAPTCHA. Switched on 5 Dec 2026 (project decision): one search per person's request, at most one every 2 s, never the per-record endpoint with directors. The Ministry of Commerce is being told; switch off if it objects.",
  },
  weakNumberMiss: {
    en: "Cambodia's public list shows only registered companies and may not hold every older company, so a missing number isn't proof.",
    bn: "কম্বোডিয়ার খোলা তালিকায় শুধু নিবন্ধিত কোম্পানি থাকে, আর পুরোনো সব কোম্পানি না-ও থাকতে পারে, তাই নম্বর না পাওয়া প্রমাণ নয়।",
  },
  healthCheck: { number: "00003077", expectId: "00003077" },
  enabled: true,
};

const text = z.string().nullable().optional();
const Place = z.object({ name_en: text }).nullable().optional();
/** The parts of a company we read; everything else (including any people) is ignored. */
const Company = z.object({
  single_id: z.string(),
  name_en: text,
  name_kh: text,
  company_type: text,
  status: text,
  reg_date: text,
  address: z.object({ district: Place, province: Place }).nullable().optional(),
});
const Reply = z.object({
  data: z.object({
    companies: z.array(Company),
    pagination: z.object({ total: z.number() }).optional(),
  }),
});
type Company = z.infer<typeof Company>;

/** Legal-form words at the end of a name, taken off because the register matches from the start. */
const TRAILING_FORM =
  /(?:[\s,.]+(?:co|company|ltd|limited|plc|public|private|pvt|corp|corporation|inc|llc|sole|proprietorship|enterprise))+[\s,.]*$/i;

export function searchText(name: string): string {
  const cleaned = name.replace(/\s+/g, " ").trim();
  const stripped = cleaned.replace(TRAILING_FORM, "").trim();
  return stripped.length >= 2 ? stripped : cleaned;
}

function toRecord(c: Company, ctx: SourceContext): RegistryRecord | undefined {
  const name = c.name_en?.trim() || c.name_kh?.trim();
  if (!name) return undefined;
  const statusRaw = c.status ?? "";
  const status = manifest.statusMap[statusRaw];
  if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
  const district = c.address?.district?.name_en?.trim();
  const province = c.address?.province?.name_en?.trim();
  return {
    name,
    id: c.single_id,
    ...(c.company_type ? { legalForm: c.company_type } : {}),
    status: status ?? "unknown",
    statusRaw: statusRaw === "APPROVED" ? "Registered (APPROVED)" : statusRaw || "unknown",
    ...(district && province ? { address: `${district}, ${province}` } : {}),
    ...(province ? { town: province } : {}),
    ...(c.reg_date ? { incorporatedOn: c.reg_date.slice(0, 10) } : {}),
    ...(c.name_en && c.name_kh ? { extra: { nameKhmer: c.name_kh } } : {}),
    sourceUrl: PUBLIC,
    fetchedAt: ctx.now().toISOString(),
  };
}

async function search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
  const q = query.number ?? (query.name ? searchText(query.name) : "");
  if (!q) return { records: [] };
  const raw = await ctx.http.json<unknown>(manifest.id, API, {
    method: "POST",
    body: { txt_search: q, page: 1, limit: LIMIT },
  });
  const parsed = Reply.safeParse(raw);
  if (!parsed.success) throw new Error("Unexpected reply from the Cambodian register");
  const records = parsed.data.data.companies
    .map((c) => toRecord(c, ctx))
    .filter((r): r is RegistryRecord => r !== undefined);
  const total = parsed.data.data.pagination?.total;
  if (query.number) {
    const hits = records.filter((r) => r.id === query.number);
    // Cut off before the number asked for: "couldn't check", never "not found".
    if (!hits.length && (total ?? 0) > records.length) throw new Error("Cambodia number search cut off");
    return { records: hits };
  }
  return { records, ...(total !== undefined ? { total } : {}) };
}

export const khMoc: Source = { manifest, search };
