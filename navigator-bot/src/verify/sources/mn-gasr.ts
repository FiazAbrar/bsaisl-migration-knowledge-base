/**
 * Mongolia: the General Authority for State Registration's (GASR) open data, downloaded whole and searched
 * locally (company-verification/research/laos-mongolia-congo.md § Mongolia, re-read 6 Dec 2026).
 * GET https://opendata.burtgel.gov.mn/api/v1/downloads/entities.csv (159 MB, 354,331 legal entities on
 * 6 Dec 2026, rebuilt daily). Only entities.csv is read: never persons.csv or the shareholder files.
 *
 * Licence: CC BY 4.0, stated on the downloads page and in /api/v1/stats. The site: "tables are free to
 * download as CSV, no registration or API key needed". The keyed search API is not used (its keys are
 * issued by the site's admin).
 *
 * Names are in Cyrillic only. Each record carries a Latin spelling by a fixed table (core/fold.ts), so a name
 * typed in Latin letters can still find it; the registration number is the reliable search.
 */
import { parse } from "csv-parse";
import { toLatin } from "../core/fold.ts";
import type {
  BulkContext,
  RegistryRecord,
  SearchQuery,
  Source,
  SourceManifest,
  StoredRow,
} from "../types.ts";
import { mapStatus, searchLocal } from "./local.ts";

const URL_CSV = "https://opendata.burtgel.gov.mn/api/v1/downloads/entities.csv";

/** Status words and the registry units (Ulaanbaatar and the 21 provinces, Orkhon), in English and Bangla. */
const GLOSSES: Record<string, Record<"en" | "bn", string>> = {
  Хэвийн: { en: "normal, active", bn: "স্বাভাবিক, সক্রিয়" },
  "Хориг тавьсан": { en: "barred", bn: "নিষেধাজ্ঞা দেওয়া" },
  "Хэсэгчилсэн хориг тавьсан": { en: "partly barred", bn: "আংশিক নিষেধাজ্ঞা দেওয়া" },
  "Татан бууж байна": { en: "being liquidated", bn: "অবসায়ন চলছে" },
  "Улсын бүртгэлээс хасагдсан": {
    en: "removed from the state register, closed",
    bn: "সরকারি নিবন্ধন থেকে বাদ, বন্ধ",
  },
  "Татан буугдсан": { en: "liquidated, closed", bn: "অবসায়িত, বন্ধ" },
  Нэгдсэн: { en: "merged, closed", bn: "একীভূত, বন্ধ" },
  Нийлүүлсэн: { en: "merged into another company, closed", bn: "অন্য কোম্পানিতে যুক্ত, বন্ধ" },
  Хуваасан: { en: "split up, closed", bn: "বিভক্ত, বন্ধ" },
  Улаанбаатар: { en: "Ulaanbaatar", bn: "উলানবাটার" },
  Орхон: { en: "Orkhon", bn: "অরখোন" },
  "Дархан-Уул": { en: "Darkhan-Uul", bn: "দারখান-উল" },
  Ховд: { en: "Khovd", bn: "খোভদ" },
  Өмнөговь: { en: "Umnugovi", bn: "উমনুগোবি" },
  Сэлэнгэ: { en: "Selenge", bn: "সেলেঙ্গে" },
  Хөвсгөл: { en: "Khuvsgul", bn: "খুভসগুল" },
  Төв: { en: "Tuv", bn: "তুভ" },
  Дорнод: { en: "Dornod", bn: "দরনদ" },
  Увс: { en: "Uvs", bn: "উভস" },
  Өвөрхангай: { en: "Uvurkhangai", bn: "উভুরখাংগাই" },
  Хэнтий: { en: "Khentii", bn: "খেন্তি" },
  Завхан: { en: "Zavkhan", bn: "জাভখান" },
  Баянхонгор: { en: "Bayankhongor", bn: "বায়ানখোংগর" },
  "Баян-Өлгий": { en: "Bayan-Ulgii", bn: "বায়ান-উলগি" },
  Архангай: { en: "Arkhangai", bn: "আরখাংগাই" },
  Дорноговь: { en: "Dornogovi", bn: "দরনোগোবি" },
  Булган: { en: "Bulgan", bn: "বুলগান" },
  "Говь-Алтай": { en: "Govi-Altai", bn: "গোবি-আলতাই" },
  Дундговь: { en: "Dundgovi", bn: "দুন্দগোবি" },
  Сүхбаатар: { en: "Sukhbaatar", bn: "সুখবাটার" },
  Говьсүмбэр: { en: "Govisumber", bn: "গোবিসুম্বের" },
};

export const manifest: SourceManifest = {
  id: "mn-gasr",
  version: "1",
  country: "mn",
  kind: "registry",
  name: {
    en: "Mongolian state register of legal entities (GASR open data)",
    bn: "মঙ্গোলিয়ার আইনি সত্তার রাষ্ট্রীয় নিবন্ধন (GASR ওপেন ডেটা)",
  },
  publicUrl: "https://opendata.burtgel.gov.mn/",
  access: "file",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "Register number (7 digits, e.g. 2693321) or state registration number (10 digits)",
        bn: "রেজিস্টার নম্বর (7 সংখ্যা, যেমন 2693321) অথবা রাষ্ট্রীয় নিবন্ধন নম্বর (10 সংখ্যা)",
      },
      find: /\b(?:\d{7}|\d{10})\b/,
      normalise: (raw) => {
        const d = raw.replace(/[\s.-]/g, "");
        return /^(?:\d{7}|\d{10})$/.test(d) ? d : undefined;
      },
    },
  ],
  scripts: ["local", "latin"],
  coverage: {
    en: "GASR's open data lists every legal entity registered in Mongolia, including closed ones. Names are written in Cyrillic only, so a name typed in English letters may not be found: the 7-digit register number is the sure way.",
    bn: "GASR-এর ওপেন ডেটায় মঙ্গোলিয়ায় নিবন্ধিত সব আইনি সত্তা থাকে, বন্ধগুলোও। নাম শুধু সিরিলিক অক্ষরে লেখা, তাই ইংরেজি অক্ষরে লেখা নাম না-ও পাওয়া যেতে পারে: 7 সংখ্যার রেজিস্টার নম্বরই নিশ্চিত উপায়।",
  },
  weakNumberMiss: {
    en: "A few Mongolian entities have no number in the open data, and companies registered today appear tomorrow. Before paying, ask the agency for the company's state registration certificate and check the number on it.",
    bn: "ওপেন ডেটায় অল্প কিছু সত্তার নম্বর নেই, আর আজ নিবন্ধিত কোম্পানি আসে পরদিন। টাকা দেওয়ার আগে এজেন্সির কাছে কোম্পানির রাষ্ট্রীয় নিবন্ধন সনদ চান এবং তাতে নম্বরটি মিলিয়ে দেখুন।",
  },
  gloss: (word, lang) => GLOSSES[word]?.[lang],
  statusMap: {
    Хэвийн: "active",
    "Хориг тавьсан": "distressed",
    "Хэсэгчилсэн хориг тавьсан": "distressed",
    "Татан бууж байна": "distressed",
    "Улсын бүртгэлээс хасагдсан": "closed",
    "Татан буугдсан": "closed",
    Нэгдсэн: "closed",
    Нийлүүлсэн: "closed",
    Хуваасан: "closed",
    // About 6,000 records have no status at all.
    "": "unknown",
  },
  // Searches are local; the only call out is the weekly download.
  rateLimit: { perSecond: 10 },
  dailyBudget: 100_000,
  hosts: ["opendata.burtgel.gov.mn"],
  terms: {
    url: "https://creativecommons.org/licenses/by/4.0/",
    licence: "CC BY 4.0 (attribution to GASR)",
    reviewedOn: "2026-12-04",
    automationAllowed: true,
    note: "CSV downloads need no registration or key (site's API page). Only entities.csv is used.",
  },
  healthCheck: { number: "2693321", expectId: "2693321" },
  enabled: true,
};

interface CsvRow {
  name?: string;
  registerNumber?: string;
  stateRegNumber?: string;
  foundingDate?: string;
  registeredAddress?: string;
  status?: string;
  companyTypeName?: string;
  registryUnit?: string;
}

/** The fields kept from one CSV row, or undefined for a row with no usable number or name. */
export function toStoredRow(r: CsvRow): StoredRow | undefined {
  const reg = (r.registerNumber ?? "").trim();
  const state = (r.stateRegNumber ?? "").trim();
  const id = /^\d{7}$/.test(reg) ? reg : /^\d{10}$/.test(state) ? state : undefined;
  const name = (r.name ?? "").trim();
  if (!id || !name) return undefined;
  return {
    id,
    ...(/^\d{10}$/.test(state) && state !== id ? { altId: state } : {}),
    name,
    statusRaw: (r.status ?? "").trim(),
    ...(r.companyTypeName ? { legalForm: r.companyTypeName } : {}),
    ...(r.registryUnit ? { town: r.registryUnit } : {}),
    ...(r.registeredAddress ? { address: r.registeredAddress } : {}),
    ...(r.foundingDate ? { incorporatedOn: r.foundingDate } : {}),
  };
}

async function* rows(ctx: BulkContext): AsyncGenerator<StoredRow> {
  const body = await ctx.download(URL_CSV);
  const parser = parse({ columns: true, bom: true, relax_column_count: true });
  const feed = (async () => {
    try {
      for await (const chunk of body)
        if (!parser.write(chunk)) await new Promise((r) => parser.once("drain", r));
      parser.end();
    } catch (err) {
      parser.destroy(err as Error);
    }
  })();
  for await (const r of parser as AsyncIterable<CsvRow>) {
    const row = toStoredRow(r);
    if (row) yield row;
  }
  await feed;
}

export const mnGasr: Source = {
  manifest,
  bulk: { maxAgeDays: 14, rows },
  search(query: SearchQuery, ctx) {
    return searchLocal(mnGasr, query, ctx, (r, fetchedAt, q): RegistryRecord => {
      // Found by the 10-digit number: report that number, so it matches what the person gave.
      const id = q.number && r.altId === q.number ? r.altId : r.id;
      return {
        name: r.name,
        latinName: toLatin(r.name),
        id,
        ...(id !== r.id
          ? { extra: { registerNumber: r.id } }
          : r.altId
            ? { extra: { stateRegNumber: r.altId } }
            : {}),
        ...(r.legalForm ? { legalForm: r.legalForm } : {}),
        status: mapStatus(mnGasr, r.statusRaw, ctx),
        statusRaw: r.statusRaw || "?",
        ...(r.town ? { town: r.town } : {}),
        ...(r.address ? { address: r.address } : {}),
        ...(r.incorporatedOn ? { incorporatedOn: r.incorporatedOn } : {}),
        sourceUrl: manifest.publicUrl,
        fetchedAt,
      };
    });
  },
};
