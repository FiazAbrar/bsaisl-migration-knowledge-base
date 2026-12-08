/**
 * United Kingdom: the Home Office's register of licensed sponsors (workers), downloaded whole and searched
 * locally (company-verification/research/europe.md § United Kingdom; re-read 8 Dec 2026).
 *
 * Every UK employer that gives a worker a Skilled Worker (or other work-route) visa must hold a sponsor
 * licence, so this list answers the question a worker needs: can this employer sponsor my visa at all?
 * GOV.UK's content API gives the day's CSV
 * (https://www.gov.uk/api/content/government/publications/register-of-licensed-sponsors-workers →
 * details.attachments[0].url, on assets.publishing.service.gov.uk; 10.9 MB, 142,596 rows for 127,638
 * organisations on 7 Dec 2026, refreshed on working days). Columns: Organisation Name, Town/City, County,
 * Type & Rating, Route. One row per licence route: rows of one organisation are folded into one.
 *
 * The list has no company number, so it is searched by name only. Each organisation gets a stable id from
 * its name and town (never shown to the person).
 *
 * Licence: Open Government Licence v3.0 (GOV.UK content), which allows re-use, including by programs, with
 * the source acknowledged.
 */
import { createHash } from "node:crypto";
import { parse } from "csv-parse";
import type {
  BulkContext,
  RegistryRecord,
  SearchQuery,
  Source,
  SourceManifest,
  StoredRow,
} from "../types.ts";
import { mapStatus, searchLocal } from "./local.ts";

const CONTENT_API =
  "https://www.gov.uk/api/content/government/publications/register-of-licensed-sponsors-workers";
const PUBLIC_URL = "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers";

/** The meaning of the register's licence types and ratings. */
const RATING_GLOSS: Record<string, Record<"en" | "bn", string>> = {
  "Worker (A rating)": {
    en: "licensed to sponsor workers, A rating",
    bn: "কর্মী স্পনসর করার লাইসেন্স আছে, A রেটিং",
  },
  "Worker (A (Premium))": {
    en: "licensed to sponsor workers, A rating (premium service)",
    bn: "কর্মী স্পনসর করার লাইসেন্স আছে, A রেটিং (প্রিমিয়াম সেবা)",
  },
  "Worker (A (SME+))": {
    en: "licensed to sponsor workers, A rating (SME+ service)",
    bn: "কর্মী স্পনসর করার লাইসেন্স আছে, A রেটিং (SME+ সেবা)",
  },
  "Worker (B rating)": {
    en: "licensed, but downgraded to B: the Home Office found problems and the employer is on an action plan; it can't give new visas until it is back to A",
    bn: "লাইসেন্স আছে, কিন্তু B-তে নামানো হয়েছে: হোম অফিস সমস্যা পেয়েছে, নিয়োগকর্তা একটি সংশোধন পরিকল্পনায় আছে; আবার A না হওয়া পর্যন্ত নতুন ভিসা দিতে পারে না",
  },
  "Worker (UK Expansion Worker: Provisional )": {
    en: "provisional licence for a business setting up in the UK (UK Expansion Worker route only)",
    bn: "যুক্তরাজ্যে ব্যবসা শুরু করা প্রতিষ্ঠানের অস্থায়ী লাইসেন্স (শুধু UK Expansion Worker রুট)",
  },
  "Temporary Worker (A rating)": {
    en: "licensed for temporary workers only (e.g. seasonal, creative, charity), A rating",
    bn: "শুধু অস্থায়ী কর্মীর লাইসেন্স (যেমন মৌসুমি, সৃজনশীল, দাতব্য কাজ), A রেটিং",
  },
  "Temporary Worker (A (Premium))": {
    en: "licensed for temporary workers only, A rating (premium service)",
    bn: "শুধু অস্থায়ী কর্মীর লাইসেন্স, A রেটিং (প্রিমিয়াম সেবা)",
  },
  "Temporary Worker (A (SME+))": {
    en: "licensed for temporary workers only, A rating (SME+ service)",
    bn: "শুধু অস্থায়ী কর্মীর লাইসেন্স, A রেটিং (SME+ সেবা)",
  },
  "Temporary Worker (B rating)": {
    en: "licensed for temporary workers only, downgraded to B: on an action plan, no new visas until back to A",
    bn: "শুধু অস্থায়ী কর্মীর লাইসেন্স, B-তে নামানো: সংশোধন পরিকল্পনায় আছে, আবার A না হওয়া পর্যন্ত নতুন ভিসা নয়",
  },
};

export const manifest: SourceManifest = {
  id: "gb-sponsors",
  version: "1",
  country: "gb",
  kind: "labour-list",
  name: {
    en: "UK Home Office register of licensed sponsors (workers)",
    bn: "যুক্তরাজ্যের হোম অফিসের লাইসেন্সপ্রাপ্ত স্পনসর তালিকা (কর্মী)",
  },
  publicUrl: PUBLIC_URL,
  access: "file",
  needsKey: false,
  searchBy: { number: false, name: true },
  numberFormats: [],
  scripts: ["latin"],
  coverage: {
    en: "Every UK employer that sponsors a work visa (such as the Skilled Worker visa) must be on the Home Office's list of licensed sponsors. An employer that is not on it cannot give you a Certificate of Sponsorship, so it cannot get you a UK work visa. Check the exact legal name on your offer (it may differ from the shop or brand name), and ask the employer for its sponsor licence number.",
    bn: "যুক্তরাজ্যে যে নিয়োগকর্তা কাজের ভিসা (যেমন Skilled Worker ভিসা) স্পনসর করে, তাকে অবশ্যই হোম অফিসের লাইসেন্সপ্রাপ্ত স্পনসর তালিকায় থাকতে হবে। তালিকায় না থাকলে সে আপনাকে Certificate of Sponsorship দিতে পারে না, তাই যুক্তরাজ্যের কাজের ভিসাও দিতে পারে না। আপনার অফার লেটারে থাকা পুরো আইনি নাম দিয়ে খুঁজুন (দোকান বা ব্র্যান্ডের নাম আলাদা হতে পারে), আর নিয়োগকর্তার কাছে তার স্পনসর লাইসেন্স নম্বর চান।",
  },
  foundCaveat: {
    en: 'This list shows only that the employer holds a sponsor licence today. It does not prove your job offer is real. A real offer comes with a Certificate of Sponsorship (CoS) number that you use in your own visa application on GOV.UK. Under UK rules the employer must not charge you for the CoS or the sponsor licence; never pay an agent for a "CoS".',
    bn: 'এই তালিকা শুধু দেখায় যে নিয়োগকর্তার আজ স্পনসর লাইসেন্স আছে। আপনার চাকরির অফার আসল কি না, তা প্রমাণ করে না। আসল অফারের সাথে একটি Certificate of Sponsorship (CoS) নম্বর আসে, যা দিয়ে আপনি নিজে GOV.UK-তে ভিসার আবেদন করেন। যুক্তরাজ্যের নিয়মে নিয়োগকর্তা CoS বা স্পনসর লাইসেন্সের খরচ আপনার কাছ থেকে নিতে পারে না; "CoS"-এর জন্য কোনো দালালকে কখনো টাকা দেবেন না।',
  },
  gloss: (word, lang) => RATING_GLOSS[word]?.[lang],
  statusMap: {
    "Worker (A rating)": "active",
    "Worker (A (Premium))": "active",
    "Worker (A (SME+))": "active",
    "Worker (UK Expansion Worker: Provisional )": "active",
    "Temporary Worker (A rating)": "active",
    "Temporary Worker (A (Premium))": "active",
    "Temporary Worker (A (SME+))": "active",
    "Worker (B rating)": "distressed",
    "Temporary Worker (B rating)": "distressed",
  },
  // Searches are local; the only calls out are the weekly content-API call and download.
  rateLimit: { perSecond: 10 },
  dailyBudget: 100_000,
  hosts: ["www.gov.uk", "assets.publishing.service.gov.uk"],
  terms: {
    url: "https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/",
    licence: "Open Government Licence v3.0 (acknowledge the source)",
    reviewedOn: "2026-12-08",
    automationAllowed: true,
    note: "GOV.UK publication; the CSV is linked from the GOV.UK content API. Downloaded and parsed 8 Dec 2026.",
  },
  healthCheck: {
    name: "Barts Health National Health Service Trust",
    expectId: sponsorId("Barts Health National Health Service Trust", "London"),
  },
  enabled: true,
};

/** A stable id for an organisation, from its name and town (the list has no number). */
export function sponsorId(name: string, town: string): string {
  const key = `${name.trim().replace(/\s+/g, " ").toLowerCase()}|${town.trim().toLowerCase()}`;
  return `sp-${createHash("sha256").update(key).digest("hex").slice(0, 12)}`;
}

interface CsvRow {
  "Organisation Name"?: string;
  "Town/City"?: string;
  County?: string;
  "Type & Rating"?: string;
  Route?: string;
}

/** A "Worker" licence is the one that matters for a work visa; a temporary-worker licence comes second. */
function preferred(a: string, b: string): string {
  const worker = (s: string) => s.startsWith("Worker");
  if (worker(a) !== worker(b)) return worker(a) ? a : b;
  // Of two of the same type, the downgraded (B) rating is the one to show.
  return /B rating/.test(b) ? b : a;
}

/** Folds the CSV's rows (one per licence route) into one row per organisation and town. */
export function foldSponsors(rows: Iterable<CsvRow>): StoredRow[] {
  const byOrg = new Map<string, { row: StoredRow; routes: Set<string> }>();
  for (const r of rows) {
    const name = (r["Organisation Name"] ?? "").trim().replace(/\s+/g, " ");
    const rating = (r["Type & Rating"] ?? "")
      .trim()
      .replace(/\s+/g, " ")
      .replace("Provisional)", "Provisional )");
    if (!name || !rating) continue;
    const town = (r["Town/City"] ?? "").trim().replace(/\s+/g, " ");
    const county = (r.County ?? "").trim().replace(/\s+/g, " ");
    const id = sponsorId(name, town);
    const route = (r.Route ?? "").trim().replace(/\s+/g, " ");
    const seen = byOrg.get(id);
    if (seen) {
      seen.row.statusRaw = preferred(seen.row.statusRaw, rating);
      if (route) seen.routes.add(route);
      continue;
    }
    const place = [town, county && county.toLowerCase() !== town.toLowerCase() ? county : ""]
      .filter(Boolean)
      .join(", ");
    byOrg.set(id, {
      row: { id, name, statusRaw: rating, ...(place ? { town: place } : {}) },
      routes: new Set(route ? [route] : []),
    });
  }
  return [...byOrg.values()].map(({ row, routes }) =>
    routes.size ? { ...row, legalForm: [...routes].sort().join("; ").slice(0, 300) } : row,
  );
}

async function readAll(body: AsyncIterable<Uint8Array>): Promise<string> {
  const decoder = new TextDecoder();
  let text = "";
  for await (const chunk of body) text += decoder.decode(chunk, { stream: true });
  return text + decoder.decode();
}

async function* rows(ctx: BulkContext): AsyncGenerator<StoredRow> {
  const meta = JSON.parse(await readAll(await ctx.download(CONTENT_API))) as {
    public_updated_at?: string;
    details?: { attachments?: { url?: string; content_type?: string }[] };
  };
  const csvUrl = meta.details?.attachments?.find((a) => a.url?.toLowerCase().endsWith(".csv"))?.url;
  if (!csvUrl) throw new Error("No CSV attachment on the sponsor-register page");
  if (meta.public_updated_at) ctx.setDataDate(meta.public_updated_at.slice(0, 10));
  const body = await ctx.download(csvUrl);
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
  const all: CsvRow[] = [];
  for await (const r of parser as AsyncIterable<CsvRow>) all.push(r);
  await feed;
  // A cut-off or empty file must not replace a good copy.
  if (all.length < 50_000) throw new Error(`Sponsor register too short: ${all.length} rows`);
  yield* foldSponsors(all);
}

export const gbSponsors: Source = {
  manifest,
  bulk: { maxAgeDays: 7, rows },
  search(query: SearchQuery, ctx) {
    return searchLocal(
      gbSponsors,
      { ...(query.name ? { name: query.name } : {}) },
      ctx,
      (r, fetchedAt): RegistryRecord => ({
        name: r.name,
        id: r.id,
        status: mapStatus(gbSponsors, r.statusRaw, ctx),
        statusRaw: r.statusRaw || "?",
        ...(r.town ? { town: r.town } : {}),
        ...(r.legalForm ? { extra: { routes: r.legalForm } } : {}),
        sourceUrl: PUBLIC_URL,
        fetchedAt,
      }),
    );
  },
};
