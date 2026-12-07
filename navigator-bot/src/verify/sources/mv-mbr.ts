/**
 * Maldives: the Maldives Business Registry search (business.egov.mv, Ministry of Economic Development,
 * Transport & Trade), read through the HTML fragment its own page loads
 * (company-verification/research/sea.md § Maldives, tested 4 Dec 2026):
 * POST /BusinessRegistry/SearchBusinessRegistry with the form `query=<name or number>&page=1`. No key, no
 * cookie, no token. One box takes a name or a number (3 characters at least); about 8 cards a page, and every
 * broad query tried said "Showing 18 Results", so the search looks capped at 18.
 *
 * Only the result list is read: name, registration number and status. The details page
 * (/BusinessRegistry/ViewDetails/…) lists the managing director, board and shareholders, so it is never
 * fetched.
 *
 * Number search needs the number exactly as printed: "C-0024/1988" found Dhiraagu, "C0024/1988" and
 * "C00241988" found nothing. So a number is only upper-cased and has its spaces removed, never rewritten.
 *
 * Terms: the portal has no terms, privacy or API page (checked 4 and 5 Dec 2026). Switched on 5 Dec 2026 as a
 * project decision; the registry (business@1500help.mv) is being told. See terms.note.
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
import { cellText } from "./html.ts";

const URL_SEARCH = "https://business.egov.mv/BusinessRegistry/SearchBusinessRegistry";
const PUBLIC = "https://business.egov.mv/BusinessRegistry";

/**
 * Printed forms seen: C-0024/1988 (company, old), BN-0234/2015 (business name), CN/2010/566, and the newer
 * run-together C50212026, SP48882026, C19262023.
 */
const NUMBER = /^[A-Z]{1,3}(?:-\d{1,6}\/\d{4}|\/\d{4}\/\d{1,6}|\d{5,10})$/;

export const manifest: SourceManifest = {
  id: "mv-mbr",
  version: "1",
  country: "mv",
  kind: "registry",
  name: {
    en: "Maldives Business Registry (Ministry of Economic Development)",
    bn: "মালদ্বীপের ব্যবসা নিবন্ধন (Maldives Business Registry, অর্থনৈতিক উন্নয়ন মন্ত্রণালয়)",
  },
  publicUrl: PUBLIC,
  access: "http",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "Registration number exactly as printed (e.g. C-0024/1988 or C19262023)",
        bn: "নিবন্ধন নম্বর, ঠিক যেমন ছাপা আছে (যেমন C-0024/1988 বা C19262023)",
      },
      find: /(?<![A-Za-z0-9/-])[A-Za-z]{1,3}(?:-\d{1,6}\/\d{4}|\/\d{4}\/\d{1,6}|\d{5,10})(?![A-Za-z0-9/-])/,
      normalise: (raw) => {
        const n = raw.replace(/\s/g, "").toUpperCase();
        return NUMBER.test(n) ? n : undefined;
      },
    },
  ],
  scripts: ["latin"],
  coverage: {
    en: "The Maldives Business Registry lists companies, business names and sole proprietors. Its search shows at most 18 results, so a common name may be cut off, and a number is only found when typed exactly as printed (for example C-0024/1988).",
    bn: "মালদ্বীপের ব্যবসা নিবন্ধনে কোম্পানি, ব্যবসার নাম ও একক মালিকানার ব্যবসা থাকে। এর খোঁজে সর্বোচ্চ ১৮টি ফল দেখায়, তাই সাধারণ নাম হলে সব ফল না-ও আসতে পারে; আর নম্বর ঠিক যেমন ছাপা আছে তেমন লিখলেই পাওয়া যায় (যেমন C-0024/1988)।",
  },
  statusMap: { Registered: "active", Issued: "active", "Winding Up": "distressed" },
  // No published limit; Cloudflare in front. Keep it slow.
  rateLimit: { perSecond: 0.5 },
  dailyBudget: 2_000,
  hosts: ["business.egov.mv"],
  terms: {
    url: PUBLIC,
    licence: "None published",
    reviewedOn: "2026-12-05",
    automationAllowed: true,
    note: "No terms, privacy or API page on the portal (checked 4 and 5 Dec 2026): a public search with no login or CAPTCHA. Switched on 5 Dec 2026 (project decision): one search per person's request, at most one every 2 s, the result list only (never the details page with directors). The registry (business@1500help.mv) is being told; switch off if it objects.",
  },
  weakNumberMiss: {
    en: "The Maldives register finds a number only in its exact printed form (for example C-0024/1988), so check it is typed exactly as on the letter.",
    bn: "মালদ্বীপের নিবন্ধন তালিকা নম্বরটি শুধু হুবহু ছাপা রূপে খুঁজে পায় (যেমন C-0024/1988), তাই চিঠিতে যেভাবে লেখা ঠিক সেভাবে লিখেছেন কি না দেখুন।",
  },
  healthCheck: {
    number: "C-0024/1988",
    expectId: "C-0024/1988",
    // From 6 Dec 2026 the register answers GitHub's US servers with HTTP 403; it answers from Dhaka.
    notFromGitHub: "the register refuses GitHub's servers (HTTP 403)",
  },
  enabled: true,
};

const Card = z.object({
  kind: z.string(),
  name: z.string().min(1),
  id: z.string().min(1),
  statusRaw: z.string(),
});
type Card = z.infer<typeof Card>;

const CARD =
  /<span\s[^>]*class="badge[^"]*"[^>]*>([^<]*)<\/span>\s*<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>\s*Registration\s+Number:([\s\S]*?)<\/p>\s*<p[^>]*>\s*Status:([\s\S]*?)<\/p>/g;

/** The cards on a result page; throws if the reply is neither a result list nor "no results". */
export function parsePage(html: string): { cards: Card[]; total?: number } {
  if (/couldn(?:'|&#39;|’)t find any results/i.test(html)) return { cards: [], total: 0 };
  const shown = html.match(/Showing\s+(\d+)\s+Results?/i);
  if (!shown) throw new Error("Unexpected reply from the Maldives Business Registry");
  const cards = [...html.matchAll(CARD)].map((m) =>
    Card.parse({
      kind: cellText(m[1] ?? ""),
      name: cellText(m[2] ?? ""),
      id: cellText(m[3] ?? "")
        .replace(/\s/g, "")
        .toUpperCase(),
      statusRaw: cellText(m[4] ?? ""),
    }),
  );
  const total = Number(shown[1]);
  if (total > 0 && cards.length === 0) throw new Error("Maldives result page changed: no cards read");
  return { cards, total };
}

function toRecord(c: Card, ctx: SourceContext): RegistryRecord {
  const status = manifest.statusMap[c.statusRaw];
  if (!status) ctx.onUnmappedStatus(manifest.id, c.statusRaw);
  return {
    name: c.name,
    id: c.id,
    ...(c.kind ? { legalForm: c.kind } : {}),
    status: status ?? "unknown",
    statusRaw: c.statusRaw || "unknown",
    // The search page, not the details page: that one lists directors and shareholders.
    sourceUrl: PUBLIC,
    fetchedAt: ctx.now().toISOString(),
  };
}

async function search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
  const q = (query.number ?? query.name ?? "").trim();
  if (!q) return { records: [] };
  const html = await ctx.http.text(manifest.id, URL_SEARCH, {
    method: "POST",
    form: { query: q, page: "1" },
    headers: { "X-Requested-With": "XMLHttpRequest" },
  });
  const { cards, total } = parsePage(html);
  const records = cards.map((c) => toRecord(c, ctx));
  if (query.number) {
    const hits = records.filter((r) => r.id === query.number);
    // Cut off before the number asked for: "couldn't check", never "not found".
    if (!hits.length && (total ?? 0) > records.length) throw new Error("Maldives number search cut off");
    return { records: hits };
  }
  return { records, ...(total !== undefined ? { total } : {}) };
}

export const mvMbr: Source = { manifest, search };
