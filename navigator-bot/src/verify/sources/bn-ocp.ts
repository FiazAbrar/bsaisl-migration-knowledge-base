/**
 * Brunei: the Registry of Companies and Business Names, through the JSON service behind the Ministry of
 * Finance and Economy's One Common Portal (OCP) public search (company-verification/research/sea.md § Brunei,
 * tested 4 and 6 Dec 2026). POST https://gw.ocp.mofe.gov.bn/public/api/entitySearch/entityRegisterSearch,
 * no login, no CAPTCHA. One field takes a name or a number (RC + 8 digits for a company, P + 8 digits for a
 * business name).
 *
 * Terms: none published for OCP. Switched on 6 Dec 2026 as a project decision (Angkon's go-ahead, as for the
 * Maldives and Cambodia), with limits: one search per person's request, at most one every 2 s, result lists
 * only, nothing stored. The registry is being told; switch off if it objects.
 *
 * Only the name, number, type, date, status and district are read: no street address, because a business
 * name (P…) is often a sole trader's home.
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

const URL_SEARCH = "https://gw.ocp.mofe.gov.bn/public/api/entitySearch/entityRegisterSearch";
const PAGE = 50;

/** The portal's status numbers (OCP front-end enum, research/sea.md). */
const STATUS_NAMES: Record<number, string> = {
  1: "Registered",
  2: "Ceased",
  3: "Removed",
  4: "Undergoing Striking Off",
  5: "Struck Off",
  6: "Undergoing Winding Up",
  7: "Dissolved",
  8: "Undergoing Dissolution (Voluntary)",
  9: "Undergoing Dissolution (Creditors Winding Up)",
  10: "Undergoing Dissolution (Court Winding Up)",
  11: "Non-Compliance",
  12: "Active",
  14: "Undergoing Winding Up (Creditor)",
  15: "Undergoing Winding Up (Court)",
};

const TYPE_NAMES: Record<number, string> = {
  1: "Business Name",
  2: "Private Company",
  3: "Public Company",
  4: "Foreign Branch",
  6: "Statutory Body",
  7: "Cooperative",
  10: "Government Entity",
};

/** RC or P and up to 8 digits, written with or without spaces, slashes or leading zeros. */
export function normaliseBn(raw: string): string | undefined {
  const m = /^(RC|P)0*(\d{1,8})$/.exec(raw.replace(/[\s/.-]/g, "").toUpperCase());
  return m ? `${m[1]}${(m[2] as string).padStart(8, "0")}` : undefined;
}

/** Legal-form words the register writes in several ways ("Sdn Bhd", "Sendirian Berhad"), and the "(B)" marker. */
const FORM_WORDS = new Set([
  "sdn",
  "bhd",
  "sendirian",
  "berhad",
  "(b)",
  "ltd",
  "limited",
  "co",
  "co.",
  "plc",
]);

/** The name as typed, without legal-form words: the register's search is "contains" on the whole text. */
export function searchText(name: string): string {
  const kept = name.split(/\s+/).filter((w) => w && !FORM_WORDS.has(w.toLowerCase().replace(/\.$/, "")));
  return (kept.length ? kept : name.split(/\s+/)).join(" ").trim();
}

export const manifest: SourceManifest = {
  id: "bn-ocp",
  version: "1",
  country: "bn",
  kind: "registry",
  name: {
    en: "Brunei Registry of Companies and Business Names (One Common Portal)",
    bn: "ব্রুনাইয়ের রেজিস্ট্রি অব কোম্পানিজ অ্যান্ড বিজনেস নেমস (One Common Portal)",
  },
  publicUrl: "https://eservices.ocp.mofe.gov.bn/public/search",
  access: "api",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "RC number for a company (e.g. RC00003275), P number for a business name",
        bn: "কোম্পানির RC নম্বর (যেমন RC00003275), ব্যবসার নামের P নম্বর",
      },
      find: /\b(?:RC|P)[\s/-]?\d{1,8}\b/i,
      normalise: normaliseBn,
    },
  ],
  scripts: ["latin"],
  coverage: {
    en: "Brunei's registry lists companies, foreign branches and business names, including closed ones.",
    bn: "ব্রুনাইয়ের রেজিস্ট্রিতে কোম্পানি, বিদেশি শাখা ও ব্যবসার নাম থাকে, বন্ধগুলোও।",
  },
  statusMap: {
    Registered: "active",
    Active: "active",
    "Undergoing Striking Off": "distressed",
    "Undergoing Winding Up": "distressed",
    "Undergoing Dissolution (Voluntary)": "distressed",
    "Undergoing Dissolution (Creditors Winding Up)": "distressed",
    "Undergoing Dissolution (Court Winding Up)": "distressed",
    "Undergoing Winding Up (Creditor)": "distressed",
    "Undergoing Winding Up (Court)": "distressed",
    "Non-Compliance": "distressed",
    Ceased: "closed",
    Removed: "closed",
    "Struck Off": "closed",
    Dissolved: "closed",
  },
  // Project limit: at most one search every 2 seconds.
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 2_000,
  hosts: ["gw.ocp.mofe.gov.bn"],
  terms: {
    url: "https://eservices.ocp.mofe.gov.bn/public/search",
    licence: "None published",
    reviewedOn: "2026-12-06",
    automationAllowed: true,
    note: "No terms published. Switched on 6 Dec 2026 by project decision (Angkon's go-ahead): one search per request, ≤1 every 2 s, result lists only, nothing stored. Registry being told by email.",
  },
  healthCheck: { number: "RC00003275", expectId: "RC00003275" },
  enabled: true,
};

const Entity = z.object({
  name: z.string().nullable().optional(),
  registrationNo: z.string(),
  entityTypeId: z.number().nullable().optional(),
  registrationDate: z.string().nullable().optional(),
  entityStatus: z.number().nullable().optional(),
  address: z
    .object({
      mukim: z.string().nullable().optional(),
      district: z.object({ name: z.string().nullable().optional() }).nullable().optional(),
    })
    .nullable()
    .optional(),
});
const Reply = z.object({ totalItems: z.number().optional(), lists: z.array(Entity).default([]) });

export const bnOcp: Source = {
  manifest,
  async search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
    const value = query.number ?? searchText(query.name ?? "");
    const raw = await ctx.http.json<unknown>(manifest.id, URL_SEARCH, {
      method: "POST",
      body: {
        searchType: 1,
        basicSearchValue: value,
        searchOperator: 2,
        registerType: 0,
        entityTypeId: 0,
        entityStatus: 0,
        dateSelectionOption: 0,
        startDate: null,
        endDate: null,
        businessActivityId: 0,
        pagination: { page: 1, pageSize: PAGE },
      },
    });
    const reply = Reply.parse(raw);
    const fetchedAt = ctx.now().toISOString();
    const records: RegistryRecord[] = reply.lists.map((e) => {
      const statusRaw = STATUS_NAMES[e.entityStatus ?? -1] ?? `status ${e.entityStatus ?? "?"}`;
      const status = manifest.statusMap[statusRaw];
      if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
      const legalForm = TYPE_NAMES[e.entityTypeId ?? -1];
      const town = [e.address?.mukim, e.address?.district?.name].filter(Boolean).join(", ");
      return {
        name: e.name ?? "",
        id: e.registrationNo.toUpperCase(),
        ...(legalForm ? { legalForm } : {}),
        status: status ?? "unknown",
        statusRaw,
        ...(town ? { town } : {}),
        ...(e.registrationDate ? { incorporatedOn: e.registrationDate.slice(0, 10) } : {}),
        sourceUrl: manifest.publicUrl,
        fetchedAt,
      };
    });
    return { records, ...(reply.totalItems !== undefined ? { total: reply.totalItems } : {}) };
  },
};
