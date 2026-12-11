/**
 * TEMPORARY (11–12 Dec 2026): checks whether Dubai Pulse, Dubai's open-data site, answers this server.
 * It times out from Bangladesh and from Firecrawl, so the employer-check plan needs a test from the bot's
 * own server (Render, Singapore) before asking Dubai Pulse for permission. Remove after the test.
 *
 *   GET /debug/dubai-pulse → for each fixed URL: HTTP status, time, final URL, content type, size,
 *   page title and any links mentioning licences.
 *
 * Only these fixed public URLs are fetched (nothing from the request), one at a time, and the result is
 * cached for a minute, so the route can't be used to reach other sites or to load Dubai's servers.
 */
import type { Hono } from "hono";

export const DUBAI_PROBE_URLS: readonly string[] = [
  "https://www.dubaipulse.gov.ae/",
  "https://www.dubaipulse.gov.ae/data/dubai-economy-and-tourism-licensing/ded_license_master-open",
  "https://www.dubaipulse.gov.ae/organisation/dubai-economy-and-tourism",
  "https://api.dubaipulse.gov.ae/",
  "https://data.dubai/",
];

const TIMEOUT_MS = 20_000;
const CACHE_MS = 60_000;

export interface ProbeResult {
  url: string;
  ok: boolean;
  status?: number;
  ms: number;
  finalUrl?: string;
  contentType?: string;
  bytes?: number;
  title?: string;
  licenceLinks?: string[];
  start?: string;
  error?: string;
}

export async function probeOne(url: string, fetchFn: typeof fetch = fetch): Promise<ProbeResult> {
  const t0 = Date.now();
  try {
    const res = await fetchFn(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; MigrationNavigatorBot/1.0)" },
    });
    const body = await res.text();
    const title = /<title[^>]*>([^<]*)<\/title>/i.exec(body)?.[1]?.trim();
    const links = [...body.matchAll(/href="([^"]*licen[^"]*)"/gi)].map((m) => m[1] as string);
    return {
      url,
      ok: res.ok,
      status: res.status,
      ms: Date.now() - t0,
      finalUrl: res.url || url,
      contentType: res.headers.get("content-type") ?? undefined,
      bytes: body.length,
      title,
      licenceLinks: [...new Set(links)].slice(0, 20),
      start: body.replace(/\s+/g, " ").slice(0, 200),
    };
  } catch (error) {
    const e = error as Error & { cause?: { code?: string } };
    return {
      url,
      ok: false,
      ms: Date.now() - t0,
      error: `${e.name}: ${e.message}${e.cause?.code ? ` (${e.cause.code})` : ""}`,
    };
  }
}

export function registerDubaiProbe(app: Hono, fetchFn: typeof fetch = fetch): void {
  let cached: { at: number; results: Promise<ProbeResult[]> } | undefined;
  app.get("/debug/dubai-pulse", async (c) => {
    if (!cached || Date.now() - cached.at > CACHE_MS) {
      cached = {
        at: Date.now(),
        results: (async () => {
          const out: ProbeResult[] = [];
          for (const url of DUBAI_PROBE_URLS) out.push(await probeOne(url, fetchFn));
          return out;
        })(),
      };
    }
    return c.json({ checkedAt: new Date(cached.at).toISOString(), results: await cached.results });
  });
}
