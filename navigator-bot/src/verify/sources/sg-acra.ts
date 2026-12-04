/**
 * Singapore: ACRA's "Entities Registered with ACRA" dataset on data.gov.sg, searched live through the
 * data.gov.sg datastore API (company-verification/research/sea.md § Singapore, tested 4 Dec 2026).
 * No key: 4 searches per 10 seconds (guide.data.gov.sg "API Rate Limits"); a key raises it.
 * Licence: Singapore Open Data Licence ("use, access, download, copy, distribute ... whether commercially or
 * non-commercially"), with attribution.
 *
 * This dataset says only Registered or Deregistered. It doesn't show liquidation or "gazetted to be struck
 * off" (those are in ACRA's monthly per-letter files, not used yet), so the coverage note says so.
 */

import { z } from "zod";
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  SourceManifest,
} from "../types.ts";

const BASE = "https://data.gov.sg/api/action/datastore_search";
const RESOURCE = "d_3f960c10fed6145404ca7b821f263b87";
const LIMIT = 20;
/** UEN: 9 or 10 characters, digits then a check letter (196800306E, 53014731M), or the T/S/R form (T08LL1234A). */
const UEN = /^(?:\d{8}[A-Z]|\d{9}[A-Z]|[TSR]\d{2}[A-Z]{2}\d{4}[A-Z])$/;

export const manifest: SourceManifest = {
  id: "sg-acra",
  version: "1",
  country: "sg",
  kind: "registry",
  name: {
    en: "Singapore company register (ACRA, data.gov.sg)",
    bn: "সিঙ্গাপুরের কোম্পানি নিবন্ধন (ACRA, data.gov.sg)",
  },
  publicUrl: "https://www.bizfile.gov.sg/",
  access: "api",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: { en: "UEN (e.g. 196800306E)", bn: "UEN (যেমন 196800306E)" },
      find: /\b(?:\d{8,9}[A-Za-z]|[TSRtsr]\d{2}[A-Za-z]{2}\d{4}[A-Za-z])\b/,
      normalise: (raw) => {
        const u = raw.replace(/[\s-]/g, "").toUpperCase();
        return UEN.test(u) ? u : undefined;
      },
    },
  ],
  scripts: ["latin"],
  coverage: {
    en: "ACRA's open list shows whether a company is still registered, but not whether it is being wound up. It covers companies and businesses registered with ACRA.",
    bn: "ACRA-র এই খোলা তালিকায় কোম্পানিটি এখনো নিবন্ধিত কি না দেখা যায়, কিন্তু সেটি বন্ধ হওয়ার প্রক্রিয়ায় (liquidation) আছে কি না দেখা যায় না। ACRA-তে নিবন্ধিত কোম্পানি ও ব্যবসা এতে থাকে।",
  },
  statusMap: { Registered: "active", Deregistered: "closed" },
  // 4 searches per 10 seconds without a key; keep below it.
  rateLimit: { perSecond: 0.35 },
  dailyBudget: 20_000,
  hosts: ["data.gov.sg"],
  terms: {
    url: "https://data.gov.sg/open-data-licence",
    licence: "Singapore Open Data Licence (attribution)",
    reviewedOn: "2026-12-04",
    automationAllowed: true,
    note: "Datastore search: 4 calls per 10 s without a key (guide.data.gov.sg, read 4 Dec 2026).",
  },
  weakNumberMiss: {
    en: "ACRA's open list runs a few weeks behind and leaves out numbers issued by other Singapore agencies, so a new or non-ACRA number may be missing. Check the number on bizfile.gov.sg.",
    bn: "ACRA-র খোলা তালিকা কয়েক সপ্তাহ পিছিয়ে থাকে, আর সিঙ্গাপুরের অন্য সংস্থার দেওয়া নম্বর এতে থাকে না। তাই নতুন বা অন্য সংস্থার নম্বর না-ও থাকতে পারে। bizfile.gov.sg-এ নম্বরটি যাচাই করুন।",
  },
  foundCaveat: {
    en: "ACRA's open list says only \"Registered\": it doesn't show whether the company is being wound up or struck off. Before paying, check the full status on bizfile.gov.sg.",
    bn: 'ACRA-র খোলা তালিকায় শুধু "Registered" লেখা থাকে: কোম্পানিটি বন্ধ হওয়ার প্রক্রিয়ায় আছে কি না, তা দেখা যায় না। টাকা দেওয়ার আগে bizfile.gov.sg-এ পুরো অবস্থা দেখুন।',
  },
  healthCheck: { number: "196800306E", expectId: "196800306E" },
  enabled: true,
};

const Row = z.object({
  uen: z.string(),
  uen_status_desc: z.string().nullable().optional(),
  entity_name: z.string().nullable().optional(),
  entity_type_desc: z.string().nullable().optional(),
  uen_issue_date: z.string().nullable().optional(),
  reg_street_name: z.string().nullable().optional(),
  reg_postal_code: z.string().nullable().optional(),
});
const Reply = z.object({
  success: z.boolean(),
  result: z.object({ records: z.array(Row), total: z.number().optional() }),
});

function url(query: SearchQuery): string {
  const p = new URLSearchParams({ resource_id: RESOURCE, limit: String(LIMIT) });
  if (query.number) p.set("filters", JSON.stringify({ uen: query.number }));
  else p.set("q", JSON.stringify({ entity_name: query.name ?? "" }));
  return `${BASE}?${p.toString()}`;
}

export const sgAcra: Source = {
  manifest,
  async search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
    const raw = await ctx.http.json<unknown>(manifest.id, url(query));
    const reply = Reply.parse(raw);
    const fetchedAt = ctx.now().toISOString();
    const records: RegistryRecord[] = reply.result.records.map((r) => {
      const statusRaw = r.uen_status_desc ?? "";
      const status = manifest.statusMap[statusRaw];
      if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
      const address = [r.reg_street_name, r.reg_postal_code].filter(Boolean).join(" ");
      return {
        name: r.entity_name ?? "",
        id: r.uen.toUpperCase(),
        ...(r.entity_type_desc ? { legalForm: r.entity_type_desc } : {}),
        status: status ?? "unknown",
        statusRaw,
        ...(address ? { address } : {}),
        ...(r.uen_issue_date ? { incorporatedOn: r.uen_issue_date } : {}),
        sourceUrl: manifest.publicUrl,
        fetchedAt,
      };
    });
    return { records, ...(reply.result.total !== undefined ? { total: reply.result.total } : {}) };
  },
};
