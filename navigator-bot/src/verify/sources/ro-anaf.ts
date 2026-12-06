/**
 * Romania: the tax authority ANAF's public web service for taxpayers (v9), by fiscal code (CUI) only
 * (company-verification/research/europe.md § Romania, tested 4 and 6 Dec 2026).
 * POST https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva with [{"cui":…,"data":"YYYY-MM-DD"}].
 * No key. ANAF's own documentation (doc_WS_V9.txt, read 6 Dec 2026): "Un client poate executa maxim 1 request
 * pe secunda" (at most 1 request a second, up to 100 CUIs each); overloading the server is punished. We stay
 * under 1 a second, one CUI per call, only when a person asks.
 *
 * The status comes from three fields: `stare_inregistrare` ("INREGISTRAT din data 24.12.1993"; we keep the
 * words before "din data"), `stare_inactiv.statusInactivi` (declared inactive by ANAF for not filing, a
 * warning) and `stare_inactiv.dataRadiere` (deregistered). No name search: ANAF answers by CUI only.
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

const URL_V9 = "https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva";
const KEY = [7, 5, 3, 2, 1, 7, 5, 3, 2];

/** A CUI: 2 to 10 digits, the last a check digit (ANAF's key 753217532). "RO" in front is the VAT prefix. */
export function normaliseCui(raw: string): string | undefined {
  const digits = raw
    .replace(/^\s*RO\s*/i, "")
    .replace(/[\s.-]/g, "")
    .replace(/^0+/, "");
  if (!/^\d{2,10}$/.test(digits)) return undefined;
  const body = digits.slice(0, -1).padStart(9, "0");
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(body[i]) * (KEY[i] as number);
  const check = ((sum * 10) % 11) % 10;
  return check === Number(digits.at(-1)) ? digits : undefined;
}

export const manifest: SourceManifest = {
  id: "ro-anaf",
  version: "1",
  country: "ro",
  kind: "registry",
  name: {
    en: "Romanian tax register (ANAF taxpayer service)",
    bn: "রোমানিয়ার কর নিবন্ধন (ANAF করদাতা সেবা)",
  },
  publicUrl: "https://www.anaf.ro/",
  access: "api",
  needsKey: false,
  searchBy: { number: true, name: false },
  numberFormats: [
    {
      label: {
        en: "CUI, the fiscal code (2 to 10 digits, e.g. 5022670; may start with RO)",
        bn: "CUI, ফিসকাল কোড (2 থেকে 10 সংখ্যা, যেমন 5022670; সামনে RO থাকতে পারে)",
      },
      find: /\b(?:RO\s?)?\d{4,10}\b/i,
      normalise: normaliseCui,
    },
  ],
  scripts: ["latin"],
  coverage: {
    en: "ANAF's register lists every company and business with a Romanian fiscal code (CUI). It can only be searched by that code, not by name.",
    bn: "ANAF-এর নিবন্ধনে রোমানিয়ার ফিসকাল কোড (CUI) আছে এমন সব কোম্পানি ও ব্যবসা থাকে। শুধু সেই কোড দিয়েই খোঁজা যায়, নাম দিয়ে নয়।",
  },
  foundCaveat: {
    en: "ANAF shows the tax registration. It shows if the company was deregistered or declared inactive, but not whether it is being wound up.",
    bn: "ANAF কর নিবন্ধন দেখায়। কোম্পানির নিবন্ধন বাতিল হয়েছে বা নিষ্ক্রিয় ঘোষণা করা হয়েছে কি না দেখায়, কিন্তু বন্ধ হওয়ার প্রক্রিয়ায় আছে কি না দেখায় না।",
  },
  statusMap: {
    INREGISTRAT: "active",
    "TRANSFER(SOSIRE)": "active",
    "RELUARE ACTIVITATE": "active",
    INACTIV: "distressed",
    "SUSPENDARE ACTIVITATE": "distressed",
    "INTRERUPERE ACTIVITATE": "distressed",
    RADIERE: "closed",
    RADIAT: "closed",
  },
  // ANAF: at most 1 request a second.
  rateLimit: { perSecond: 0.8 },
  dailyBudget: 5_000,
  hosts: ["webservicesp.anaf.ro"],
  terms: {
    url: "https://static.anaf.ro/static/10/Anaf/Informatii_R/Servicii_web/doc_WS_V9.txt",
    licence: "ANAF public web service (no licence text; usage rules in the documentation)",
    reviewedOn: "2026-12-06",
    automationAllowed: true,
    note: "Rules: at most 100 CUIs a request and 1 request a second; overloading is punished. Read 6 Dec 2026.",
  },
  healthCheck: { number: "5022670", expectId: "5022670" },
  enabled: true,
};

const Found = z.object({
  date_generale: z.object({
    cui: z.union([z.number(), z.string()]),
    denumire: z.string().nullable().optional(),
    adresa: z.string().nullable().optional(),
    nrRegCom: z.string().nullable().optional(),
    stare_inregistrare: z.string().nullable().optional(),
    data_inregistrare: z.string().nullable().optional(),
    forma_juridica: z.string().nullable().optional(),
  }),
  stare_inactiv: z
    .object({
      dataRadiere: z.string().nullable().optional(),
      statusInactivi: z.boolean().nullable().optional(),
    })
    .optional(),
  adresa_sediu_social: z
    .object({
      sdenumire_Localitate: z.string().nullable().optional(),
    })
    .optional(),
});
const Reply = z.object({
  found: z.array(Found).default([]),
  notFound: z.array(z.union([z.number(), z.string()])).default([]),
});

/** The status words kept from the reply: deregistered and inactive override the registration state. */
export function statusWords(f: z.infer<typeof Found>): string {
  if (f.stare_inactiv?.dataRadiere?.trim()) return "RADIAT";
  if (f.stare_inactiv?.statusInactivi) return "INACTIV";
  return (f.date_generale.stare_inregistrare ?? "")
    .replace(/\s+din data.*$/i, "")
    .trim()
    .toUpperCase();
}

export const roAnaf: Source = {
  manifest,
  async search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
    // The contract test sends a name: ANAF has no name search, so nothing is asked.
    const cui = query.number ? normaliseCui(query.number) : undefined;
    if (!cui) return { records: [] };
    const day = ctx.now().toISOString().slice(0, 10);
    const raw = await ctx.http.json<unknown>(manifest.id, URL_V9, {
      method: "POST",
      body: [{ cui: Number(cui), data: day }],
    });
    const reply = Reply.parse(raw);
    const fetchedAt = ctx.now().toISOString();
    const records: RegistryRecord[] = reply.found.map((f) => {
      const statusRaw = statusWords(f);
      const status = manifest.statusMap[statusRaw];
      if (!status) ctx.onUnmappedStatus(manifest.id, statusRaw);
      const g = f.date_generale;
      const town = f.adresa_sediu_social?.sdenumire_Localitate ?? undefined;
      return {
        name: g.denumire ?? "",
        id: String(g.cui),
        ...(g.forma_juridica ? { legalForm: g.forma_juridica } : {}),
        status: status ?? "unknown",
        statusRaw: statusRaw || "?",
        ...(g.adresa ? { address: g.adresa } : {}),
        ...(town ? { town } : {}),
        ...(g.data_inregistrare ? { incorporatedOn: g.data_inregistrare } : {}),
        ...(g.nrRegCom ? { extra: { tradeRegisterNo: g.nrRegCom } } : {}),
        sourceUrl: manifest.publicUrl,
        fetchedAt,
      };
    });
    return { records };
  },
};
