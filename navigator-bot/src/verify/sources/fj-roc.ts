/**
 * Fiji: the Registrar of Companies' "Buy Information" entity search on digitalFIJI (roc.digital.gov.fj),
 * read through the JSON its own Kendo grid loads (company-verification/research/americas-oceania.md § Fiji,
 * tested 4 Dec 2026). No login, no CAPTCHA; the email the page mentions is only for buying documents.
 *
 * The flow is session-based (ASP.NET, antiforgery token):
 *   1. GET  /BuyInformation/Search                       → session cookie + __RequestVerificationToken;
 *   2. POST /BuyInformation/Search (form SearchNumber, SearchName, token; X-Requested-With) → the count;
 *   3. GET  /BuyInformation/GetSearchResults?take=…      → {"Data":[…],"TotalRecords":n} for that session.
 * Step 3 answers for the session of step 2, so this only works live once the shared HTTP client keeps a
 * cookie per source between calls (core/http.ts does not yet). Until then a live search fails closed:
 * "couldn't check", never "not found".
 *
 * The name search is fuzzy ("FIJI AIRWAYS" → 12,574 rows), so only the first page is read and matched
 * here; a number search returned exactly one record. Fields: name, number, type, status, legal element. No
 * address and no people.
 *
 * Terms (mobile.digital.gov.fj/TermsOfUse): "No part of the Contents may be reproduced … without the prior
 * written approval of the Government." So this stays off until the Registrar of Companies agrees.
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

const BASE = "https://roc.digital.gov.fj";
const PUBLIC = `${BASE}/BuyInformation/Search`;
const TAKE = 20;

/**
 * Numbers seen: 12929 (old company), 2022RC000786 (company: year, RC, 6 digits), 2019RB003823 and
 * RCBS2019F2877 (business names), I2258 (old business name). No check digit known.
 */
const NUMBER = /^(?:\d{4}R[A-Z]\d{6}|RC[A-Z]{2}\d{4}[A-Z]\d{1,6}|[A-Z]\d{3,6}|\d{3,6})$/;

export const manifest: SourceManifest = {
  id: "fj-roc",
  version: "1",
  country: "fj",
  kind: "registry",
  name: {
    en: "Fiji Registrar of Companies (digitalFIJI)",
    bn: "ফিজির কোম্পানি নিবন্ধক (Registrar of Companies, digitalFIJI)",
  },
  publicUrl: PUBLIC,
  access: "http",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "Company or business-name number (e.g. 2022RC000786 or 12929)",
        bn: "কোম্পানি বা ব্যবসার নামের নম্বর (যেমন 2022RC000786 বা 12929)",
      },
      find: /(?<![A-Za-z0-9+])(?:\d{4}[Rr][A-Za-z]\d{6}|[Rr][Cc][A-Za-z]{2}\d{4}[A-Za-z]\d{1,6}|[A-Za-z]\d{3,6}|\d{3,6})(?![A-Za-z0-9])/,
      normalise: (raw) => {
        const n = raw.replace(/\s/g, "").toUpperCase();
        return NUMBER.test(n) ? n : undefined;
      },
    },
  ],
  scripts: ["latin"],
  coverage: {
    en: "Fiji's Registrar of Companies lists companies and business names. Its name search is loose and returns thousands of similar names, so only the closest ones are read; the company's registration number gives a sure answer.",
    bn: "ফিজির কোম্পানি নিবন্ধকের তালিকায় কোম্পানি ও ব্যবসার নাম থাকে। এর নাম-খোঁজ ঢিলেঢালা, হাজারো কাছাকাছি নাম দেখায়, তাই শুধু সবচেয়ে কাছের নামগুলো দেখা হয়; কোম্পানির নিবন্ধন নম্বর দিলে নিশ্চিত উত্তর পাওয়া যায়।",
  },
  statusMap: { ACTIVE: "active", CEASED: "closed", "DE-REGISTERED": "closed" },
  // No published limit; three calls per search. Keep it slow.
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 1_500,
  hosts: ["roc.digital.gov.fj"],
  terms: {
    url: "https://mobile.digital.gov.fj/TermsOfUse",
    licence: "All rights reserved (digitalFIJI terms of use)",
    reviewedOn: undefined,
    automationAllowed: false,
    note: "Terms forbid reproducing content without the Government's prior written approval. Email the Registrar of Companies first. Also needs per-source cookies in core/http.ts.",
  },
  weakNumberMiss: {
    en: "The Fiji search may miss a number typed in another form; check it exactly as on the letter.",
    bn: "ফিজির খোঁজায় অন্যভাবে লেখা নম্বর বাদ পড়তে পারে; চিঠিতে যেভাবে আছে ঠিক সেভাবে লিখুন।",
  },
  healthCheck: { number: "2022RC000786", expectId: "2022RC000786" },
  enabled: false,
};

const text = z.string().nullable().optional();
const Row = z.object({
  EntityName: z.string(),
  EntityNumber: z.string(),
  Type: text,
  Status: text,
  LegalElement: text,
});
const Reply = z.object({ Data: z.array(Row), TotalRecords: z.number().optional() });
type Row = z.infer<typeof Row>;

/** The page's own cleaning of the name box: upper case, and only these characters. */
export function cleanName(name: string): string {
  return name
    .toUpperCase()
    .replace(/[^A-Z0-9 .,()&\-[\]{}']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function token(page: string): string | undefined {
  return page.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/)?.[1];
}

function toRecord(r: Row, ctx: SourceContext): RegistryRecord | undefined {
  const base = r.EntityName.trim();
  if (!base) return undefined;
  const form = r.LegalElement?.trim();
  const statusRaw = (r.Status ?? "").trim();
  const status = manifest.statusMap[statusRaw];
  if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
  return {
    // The register keeps "PTE LTD" apart from the name; shown together, as the Registrar prints it.
    name: form ? `${base} ${form}` : base,
    id: r.EntityNumber.trim().toUpperCase(),
    ...(form || r.Type ? { legalForm: form || (r.Type ?? "") } : {}),
    status: status ?? "unknown",
    statusRaw: statusRaw || "unknown",
    ...(r.Type ? { extra: { type: r.Type } } : {}),
    sourceUrl: PUBLIC,
    fetchedAt: ctx.now().toISOString(),
  };
}

async function search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
  const number = query.number ?? "";
  const name = number ? "" : cleanName(query.name ?? "");
  if (!number && !name) return { records: [] };

  const page = await ctx.http.text(manifest.id, PUBLIC);
  const t = token(page);
  await ctx.http.text(manifest.id, PUBLIC, {
    method: "POST",
    form: { SearchNumber: number, SearchName: name, ...(t ? { __RequestVerificationToken: t } : {}) },
    headers: { "X-Requested-With": "XMLHttpRequest" },
  });
  const params = new URLSearchParams({
    take: String(TAKE),
    skip: "0",
    page: "1",
    pageSize: String(TAKE),
  });
  const raw = await ctx.http.json<unknown>(manifest.id, `${BASE}/BuyInformation/GetSearchResults?${params}`, {
    headers: { "X-Requested-With": "XMLHttpRequest" },
  });
  const parsed = Reply.safeParse(raw);
  if (!parsed.success) throw new Error("Unexpected reply from the Fiji register");
  const records = parsed.data.Data.map((r) => toRecord(r, ctx)).filter(
    (r): r is RegistryRecord => r !== undefined,
  );
  const total = parsed.data.TotalRecords;
  if (number) {
    const hits = records.filter((r) => r.id === number);
    // Cut off before the number asked for: "couldn't check", never "not found".
    if (!hits.length && (total ?? 0) > records.length) throw new Error("Fiji number search cut off");
    return { records: hits };
  }
  return { records, ...(total !== undefined ? { total } : {}) };
}

export const fjRoc: Source = { manifest, search };
