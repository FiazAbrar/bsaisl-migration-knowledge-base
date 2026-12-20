/**
 * Belarus: the Ministry of Taxes and Duties' State Register of Payers (GRP), through the public REST API the
 * ministry documents in its own GRP web app ("REST API. Получение сведений по юридическим лицам")
 * (verification/company/research/serbia-russia-belarus.md § Belarus, tested 4 and 5 Dec 2026):
 * GET https://grp.nalog.gov.by/api/grp-public/data?unp=<9 digits>&charset=UTF-8&type=json. No key, no login,
 * no CAPTCHA, not geo-blocked.
 *
 * By UNP (taxpayer number) only. The name search (POST /api/grp-public/search/payer) sits behind a CAPTCHA in
 * the web app, so it is never called.
 *
 * - A hit is {"row": {...}}. A UNP with no payer is HTTP 400 {"message": "Нет данных по запросу"} ("no data
 *   for the request"): that is a miss, not an outage. Any other 400 is an error ("couldn't check").
 * - Status (vkods, code ckodsost) seen on 5 Dec 2026: "Действующий" (1, active), "В процессе ликвидации"
 *   (M, being liquidated), "Ликвидирован" (L, liquidated). Others are logged as unmapped.
 * - The register also lists sole traders under their own names. Only the record for the number the person sent
 *   is shown; nothing is stored.
 *
 * Terms: none published; the ministry publishes the example URL for public use. Switched on 5 Dec 2026 after
 * the team's internal go-ahead on Belarus (a free government register; no payment or contract involved), to be
 * confirmed or reversed by BRAC management with the Russia decision.
 */

import { z } from "zod";
import { SourceError } from "../core/http.ts";
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  SourceManifest,
} from "../types.ts";

const API = "https://grp.nalog.gov.by/api/grp-public/data";
const PUBLIC = "https://grp.nalog.gov.by/grp";
const UNP = /^\d{9}$/;

/** Russian (and Belarusian і, ў) in Latin letters, as on Belarusian passports' common spelling of places. */
const RU_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
  і: "i",
  ў: "w",
};
const ruLatin = (word: string) => {
  const latin = [...word.toLowerCase()].map((ch) => RU_LATIN[ch] ?? ch).join("");
  return latin.replace(/(^|-)\p{L}/gu, (s) => s.toUpperCase());
};

/** The six regions (oblasts), by the first word of "… область". */
const REGIONS: Record<string, Record<"en" | "bn", string>> = {
  Брестская: { en: "Brest region", bn: "ব্রেস্ট অঞ্চল" },
  Витебская: { en: "Vitebsk region", bn: "ভিতেবস্ক অঞ্চল" },
  Гомельская: { en: "Gomel region", bn: "গোমেল অঞ্চল" },
  Гродненская: { en: "Grodno region", bn: "গ্রোদনো অঞ্চল" },
  Минская: { en: "Minsk region", bn: "মিনস্ক অঞ্চল" },
  Могилевская: { en: "Mogilev region", bn: "মোগিলিওভ অঞ্চল" },
  Могилёвская: { en: "Mogilev region", bn: "মোগিলিওভ অঞ্চল" },
};
/** Bangla for Minsk and the regional capitals; other towns are shown in Latin letters. */
const CITY_BN: Record<string, string> = {
  Минск: "মিনস্ক",
  Брест: "ব্রেস্ট",
  Витебск: "ভিতেবস্ক",
  Гомель: "গোমেল",
  Гродно: "গ্রোদনো",
  Могилев: "মোগিলিওভ",
  Могилёв: "মোগিলিওভ",
};

/**
 * The town and region in a payer's address, as one key for the gloss: "Республика Беларусь, Минская область,
 * г. Солигорск, ул. Коржа, дом 5" → "Солигорск, Минская". Undefined when the address names neither.
 */
export function placeOf(address: string): string | undefined {
  const city = /(?:^|[\s,])г\.\s*([А-ЯЁІЎ][А-Яа-яЁёІіЎў-]+)/u.exec(address)?.[1];
  const region = /(\p{Lu}\p{Ll}+ая)\s+обл/u.exec(address)?.[1];
  const parts = [city, region && REGIONS[region] ? region : undefined].filter(Boolean);
  return parts.length ? parts.join(", ") : undefined;
}

const STATUS_GLOSS: Record<string, Record<"en" | "bn", string>> = {
  Действующий: { en: "active", bn: "সক্রিয়" },
  "В процессе ликвидации": { en: "being liquidated", bn: "অবসায়ন চলছে" },
  Ликвидирован: { en: "liquidated, closed", bn: "অবসায়িত, বন্ধ" },
};

function glossBy(word: string, lang: "en" | "bn"): string | undefined {
  const status = STATUS_GLOSS[word];
  if (status) return status[lang];
  const out = word.split(", ").map((part) => {
    const region = REGIONS[part];
    if (region) return region[lang];
    return lang === "bn" && CITY_BN[part] ? `${ruLatin(part)}, ${CITY_BN[part]}` : ruLatin(part);
  });
  return out.join(", ");
}

export const manifest: SourceManifest = {
  id: "by-grp",
  version: "1",
  country: "by",
  kind: "registry",
  name: {
    en: "Belarus State Register of Payers (Ministry of Taxes and Duties)",
    bn: "বেলারুশের করদাতাদের রাষ্ট্রীয় রেজিস্টার (কর ও শুল্ক মন্ত্রণালয়)",
  },
  publicUrl: PUBLIC,
  access: "api",
  needsKey: false,
  searchBy: { number: true, name: false },
  numberFormats: [
    {
      label: { en: "UNP, 9 digits (e.g. 600122610)", bn: "UNP, ৯ সংখ্যা (যেমন 600122610)" },
      find: /\b\d{9}\b/,
      normalise: (raw) => {
        const n = raw.replace(/\D/g, "");
        return UNP.test(n) ? n : undefined;
      },
    },
  ],
  scripts: ["local"],
  coverage: {
    en: "Belarus's register of taxpayers covers every company and sole trader with a UNP (taxpayer number). It can only be searched by UNP, not by name, so ask the agency for the employer's UNP.",
    bn: "বেলারুশের করদাতা রেজিস্টারে UNP (করদাতা নম্বর) থাকা সব কোম্পানি ও একক ব্যবসায়ী থাকে। এখানে শুধু UNP দিয়ে খোঁজা যায়, নাম দিয়ে নয়, তাই এজেন্সির কাছে নিয়োগকর্তার UNP চান।",
  },
  gloss: glossBy,
  statusMap: {
    Действующий: "active",
    "В процессе ликвидации": "distressed",
    Ликвидирован: "closed",
  },
  // No published limit. Keep it slow.
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 2_000,
  hosts: ["grp.nalog.gov.by"],
  terms: {
    url: PUBLIC,
    licence: "None published; the ministry documents the REST API in its public web app",
    reviewedOn: "2026-12-05",
    automationAllowed: true,
    note: "No terms page found (4 and 5 Dec 2026). The ministry publishes the REST example for public use. Belarus is under EU, UK and US sanctions; BRAC gave the go-ahead on 5 Dec 2026 to query this free register (no payment, no contract). One search per person's request, at most one every 2 s; the CAPTCHA-gated name search is never called.",
  },
  healthCheck: { number: "600122610", expectId: "600122610" },
  enabled: true,
};

const Row = z.object({
  vunp: z.string(),
  vnaimp: z.string().nullable().optional(),
  vnaimk: z.string().nullable().optional(),
  vpadres: z.string().nullable().optional(),
  dreg: z.string().nullable().optional(),
  vkods: z.string().nullable().optional(),
  dlikv: z.string().nullable().optional(),
});
const Reply = z.object({ row: Row.optional() });

/** The register's "no data for the request" answer ({"message": "Нет данных по запросу"}). */
function noData(body: string | undefined): boolean {
  if (!body) return false;
  try {
    const msg = (JSON.parse(body) as { message?: unknown }).message;
    return typeof msg === "string" && /нет данных/i.test(msg);
  } catch {
    return false;
  }
}

export const byGrp: Source = {
  manifest,
  async search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
    const unp = query.number ?? "";
    const url = `${API}?${new URLSearchParams({ unp, charset: "UTF-8", type: "json" }).toString()}`;
    let raw: unknown;
    try {
      raw = await ctx.http.json<unknown>(manifest.id, url);
    } catch (err) {
      // Only the register's own "Нет данных по запросу" means no payer has this UNP. Any other 400 is an
      // error from the site: "couldn't check", never "not found" (src/checks/README.md).
      if (err instanceof SourceError && err.kind === "http" && err.status === 400 && noData(err.body))
        return { records: [] };
      throw err;
    }
    const row = Reply.parse(raw).row;
    if (!row) return { records: [] };
    const statusRaw = row.vkods ?? "";
    const status = manifest.statusMap[statusRaw];
    if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
    const town = row.vpadres ? placeOf(row.vpadres) : undefined;
    const record: RegistryRecord = {
      name: row.vnaimp ?? row.vnaimk ?? "",
      ...(row.vnaimk && row.vnaimk !== row.vnaimp ? { formerNames: [row.vnaimk] } : {}),
      id: row.vunp,
      status: status ?? "unknown",
      statusRaw,
      ...(row.vpadres ? { address: row.vpadres } : {}),
      ...(town ? { town } : {}),
      ...(row.dreg ? { incorporatedOn: row.dreg } : {}),
      sourceUrl: PUBLIC,
      fetchedAt: ctx.now().toISOString(),
    };
    return { records: [record] };
  },
};
