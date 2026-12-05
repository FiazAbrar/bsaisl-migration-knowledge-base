/**
 * Belarus: the Ministry of Taxes and Duties' State Register of Payers (GRP), through the public REST API the
 * ministry documents in its own GRP web app ("REST API. Получение сведений по юридическим лицам")
 * (company-verification/research/serbia-russia-belarus.md § Belarus, tested 4 and 5 Dec 2026):
 * GET https://grp.nalog.gov.by/api/grp-public/data?unp=<9 digits>&charset=UTF-8&type=json. No key, no login,
 * no CAPTCHA, not geo-blocked.
 *
 * By UNP (taxpayer number) only. The name search (POST /api/grp-public/search/payer) sits behind a CAPTCHA in
 * the web app, so it is never called.
 *
 * - A hit is {"row": {...}}. A UNP with no payer is HTTP 400 {"message": "Нет данных по запросу"} ("no data
 *   for the request"): that is a miss, not an outage.
 * - Status (vkods, code ckodsost) seen on 5 Dec 2026: "Действующий" (1, active), "В процессе ликвидации"
 *   (M, being liquidated), "Ликвидирован" (L, liquidated). Others are logged as unmapped.
 * - The register also lists sole traders under their own names. Only the record for the number the person sent
 *   is shown; nothing is stored.
 *
 * Terms: none published; the ministry publishes the example URL for public use. Switched on 5 Dec 2026 after
 * BRAC's go-ahead on Belarus (a free government register; no payment or contract involved).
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

export const byGrp: Source = {
  manifest,
  async search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
    const unp = query.number ?? "";
    const url = `${API}?${new URLSearchParams({ unp, charset: "UTF-8", type: "json" }).toString()}`;
    let raw: unknown;
    try {
      raw = await ctx.http.json<unknown>(manifest.id, url);
    } catch (err) {
      // "Нет данных по запросу": no payer has this UNP.
      if (err instanceof SourceError && err.kind === "http" && err.status === 400) return { records: [] };
      throw err;
    }
    const row = Reply.parse(raw).row;
    if (!row) return { records: [] };
    const statusRaw = row.vkods ?? "";
    const status = manifest.statusMap[statusRaw];
    if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
    const record: RegistryRecord = {
      name: row.vnaimp ?? row.vnaimk ?? "",
      ...(row.vnaimk && row.vnaimk !== row.vnaimp ? { formerNames: [row.vnaimk] } : {}),
      id: row.vunp,
      status: status ?? "unknown",
      statusRaw,
      ...(row.vpadres ? { address: row.vpadres } : {}),
      ...(row.dreg ? { incorporatedOn: row.dreg } : {}),
      sourceUrl: PUBLIC,
      fetchedAt: ctx.now().toISOString(),
    };
    return { records: [record] };
  },
};
