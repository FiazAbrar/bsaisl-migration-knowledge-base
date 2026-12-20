/**
 * Loads registers that are published only as one big open-data file (Serbia's APR, Mongolia's GASR) into the
 * register store, and reloads them when they are older than their source's `bulk.maxAgeDays`. The bot runs
 * it in the background after start-up and once a day (src/app.ts); `npm run verify -- load` runs it by hand.
 *
 * The download obeys the same rules as live searches (core/http.ts): https only, the source's own hosts,
 * no redirects, a size cap, and nothing about any person is sent.
 */
import https from "node:https";
import tls from "node:tls";
import { sourcesFor } from "./sources.ts";
import type { BulkContext, RegisterStore, Source } from "./types.ts";

const MAX_BYTES = 400 * 1024 * 1024;
/** A download that sends nothing for this long is dropped. */
const IDLE_MS = 120_000;

export interface RefreshOptions {
  sources: readonly Source[];
  store: RegisterStore;
  userAgent: string;
  now?: () => Date;
  /** Reload even when the stored copy is fresh. */
  force?: boolean;
  /** Only these source ids. */
  only?: string[];
  log?: (details: Record<string, unknown>, message: string) => void;
}

export interface RefreshOutcome {
  sourceId: string;
  action: "fresh" | "loaded" | "failed";
  rows?: number;
  error?: string;
}

/** Sources that are downloaded whole and are switched on. */
export function bulkSources(sources: readonly Source[]): Source[] {
  return sources.filter((s) => s.bulk && sourcesFor(s.manifest.country, sources).includes(s));
}

let running: Promise<RefreshOutcome[]> | undefined;

/** Loads every switched-on downloaded register that is missing or too old. Only one run at a time. */
export function refreshBulk(opts: RefreshOptions): Promise<RefreshOutcome[]> {
  running ??= run(opts).finally(() => {
    running = undefined;
  });
  return running;
}

async function run(opts: RefreshOptions): Promise<RefreshOutcome[]> {
  const now = opts.now ?? (() => new Date());
  const log = opts.log ?? (() => undefined);
  const out: RefreshOutcome[] = [];
  for (const source of bulkSources(opts.sources)) {
    const m = source.manifest;
    const loader = source.bulk;
    if (!loader || (opts.only && !opts.only.includes(m.id))) continue;
    const loaded = await opts.store.loaded(m.id);
    const ageDays = loaded ? (now().getTime() - loaded.loadedAt.getTime()) / 86_400_000 : Infinity;
    if (!opts.force && ageDays < loader.maxAgeDays) {
      out.push({ sourceId: m.id, action: "fresh", rows: loaded?.rowCount ?? 0 });
      continue;
    }
    const started = Date.now();
    let dataDate: string | undefined;
    const ctx: BulkContext = {
      download: (url, o) => download(url, m.hosts, opts.userAgent, o?.ca),
      setDataDate: (d) => {
        dataDate = d;
      },
    };
    try {
      const rows = await opts.store.replace(m.id, loader.rows(ctx), () => dataDate);
      log({ sourceId: m.id, rows, dataDate, ms: Date.now() - started }, "Employer check: register loaded");
      out.push({ sourceId: m.id, action: "loaded", rows });
    } catch (err) {
      const error = (err as Error)?.message ?? String(err);
      log({ sourceId: m.id, error }, "Employer check: register load failed");
      out.push({ sourceId: m.id, action: "failed", error });
    }
  }
  return out;
}

/** Streams one file. `ca` adds a certificate the server fails to send (Serbia's missing intermediate). */
export function download(
  url: string,
  hosts: readonly string[],
  userAgent: string,
  ca?: string,
): Promise<AsyncIterable<Uint8Array>> {
  const u = new URL(url);
  if (u.protocol !== "https:" || !hosts.includes(u.hostname)) {
    return Promise.reject(new Error(`download not allowed: ${u.hostname}`));
  }
  return new Promise((resolve, reject) => {
    const req = https.get(
      u,
      {
        headers: { "User-Agent": userAgent, Accept: "*/*" },
        ...(ca ? { ca: [...tls.rootCertificates, ca] } : {}),
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`download failed: HTTP ${res.statusCode} from ${u.hostname}`));
          return;
        }
        resolve(capped(res, req));
      },
    );
    req.setTimeout(IDLE_MS, () => req.destroy(new Error(`download stalled: ${u.hostname}`)));
    req.on("error", reject);
  });
}

async function* capped(res: AsyncIterable<Uint8Array>, req: { destroy(e?: Error): void }) {
  let bytes = 0;
  for await (const chunk of res) {
    bytes += chunk.length;
    if (bytes > MAX_BYTES) {
      req.destroy();
      throw new Error("download too large");
    }
    yield chunk;
  }
}
