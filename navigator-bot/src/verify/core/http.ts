/**
 * The only way a source reaches the internet. For each call:
 * - the host must be on the source's list (no arbitrary URLs, https only, no redirects);
 * - a per-source pace (requests per second from the manifest); a call that would wait more than
 *   `maxQueueMs` for its turn is refused at once ("busy"), so a burst can't make everyone wait;
 * - a per-source daily budget (manifest.dailyBudget), kept below the register's own limit;
 * - a timeout, and one retry on a network error, 429 or 5xx (a person is waiting, so no long back-off);
 * - a circuit breaker: after 5 outages in a row (network errors, timeouts, 429, 5xx) the source is skipped
 *   for 10 minutes. A 4xx answer to a bad query is the query's fault and never pauses the source;
 * - replies larger than `maxBytes` are refused.
 * Only company names and numbers are ever sent; nothing about the person.
 */
import type { HttpLike, SourceManifest } from "../types.ts";

export type SourceErrorKind =
  | "not_allowed"
  | "timeout"
  | "http"
  | "network"
  | "bad_response"
  | "circuit_open"
  | "busy"
  | "budget";

export class SourceError extends Error {
  readonly kind: SourceErrorKind;
  readonly status: number | undefined;
  constructor(kind: SourceErrorKind, message: string, status?: number) {
    super(message);
    this.name = "SourceError";
    this.kind = kind;
    this.status = status;
  }
}

export interface HttpOptions {
  userAgent: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
  /** Milliseconds since 1970 (replaceable in tests). */
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  breakerFailures?: number;
  breakerOpenMs?: number;
  maxQueueMs?: number;
  maxBytes?: number;
}

export interface RequestOptions {
  method?: string;
  /** Sent as JSON. */
  body?: unknown;
  /** Sent as an HTML form (application/x-www-form-urlencoded), as a search page's own form does. */
  form?: Record<string, string>;
  /** Extra headers, e.g. a register's API key. Never anything about the person. */
  headers?: Record<string, string>;
  accept?: string;
}

interface SourceState {
  nextSlot: number;
  failures: number;
  openUntil: number;
  day: number;
  calls: number;
}

/** An outage of the register (counts toward the breaker), as opposed to a refused query. */
function isOutage(e: SourceError): boolean {
  return (
    e.kind === "network" ||
    e.kind === "timeout" ||
    (e.kind === "http" && (e.status === 429 || (e.status ?? 0) >= 500))
  );
}

export class HttpClient implements HttpLike {
  private readonly manifests: Map<string, SourceManifest>;
  private readonly opts: Required<HttpOptions>;
  private readonly state = new Map<string, SourceState>();

  constructor(manifests: readonly SourceManifest[], opts: HttpOptions) {
    this.manifests = new Map(manifests.map((m) => [m.id, m]));
    this.opts = {
      timeoutMs: 8000,
      fetchFn: fetch,
      now: Date.now,
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      breakerFailures: 5,
      breakerOpenMs: 10 * 60_000,
      maxQueueMs: 3000,
      maxBytes: 2_000_000,
      ...opts,
    };
  }

  /** True while a source's breaker is open (it is skipped). */
  isOpen(sourceId: string): boolean {
    return (this.state.get(sourceId)?.openUntil ?? 0) > this.opts.now();
  }

  async json<T>(sourceId: string, url: string, init: RequestOptions = {}): Promise<T> {
    const text = await this.text(sourceId, url, { ...init, accept: "application/json" });
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new SourceError("bad_response", "Not JSON");
    }
  }

  /** The reply as text (HTML search pages), with the same host list, pace, budget, retry and breaker. */
  async text(sourceId: string, url: string, init: RequestOptions = {}): Promise<string> {
    const manifest = this.manifests.get(sourceId);
    const host = safeHost(url);
    if (!manifest || !host || !manifest.hosts.includes(host)) {
      throw new SourceError("not_allowed", `Host not allowed for ${sourceId}: ${host ?? url}`);
    }
    const st = this.stateFor(sourceId);
    if (st.openUntil > this.opts.now()) throw new SourceError("circuit_open", `${sourceId} is paused`);

    for (let attempt = 0; ; attempt++) {
      await this.pace(st, manifest.rateLimit.perSecond);
      this.spend(st, manifest.dailyBudget, sourceId);
      try {
        const result = await this.once(url, init);
        st.failures = 0;
        return result;
      } catch (err) {
        const e = err instanceof SourceError ? err : new SourceError("network", String(err));
        if (!isOutage(e)) throw e;
        if (attempt === 0) {
          await this.opts.sleep(400);
          continue;
        }
        st.failures++;
        if (st.failures >= this.opts.breakerFailures)
          st.openUntil = this.opts.now() + this.opts.breakerOpenMs;
        throw e;
      }
    }
  }

  private async once(url: string, init: RequestOptions): Promise<string> {
    const headers: Record<string, string> = {
      Accept: init.accept ?? "*/*",
      "User-Agent": this.opts.userAgent,
      ...init.headers,
    };
    let body: string | undefined;
    if (init.form !== undefined) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      body = new URLSearchParams(init.form).toString();
    } else if (init.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(init.body);
    }
    let res: Response;
    try {
      res = await this.opts.fetchFn(url, {
        method: init.method ?? (body !== undefined ? "POST" : "GET"),
        headers,
        ...(body !== undefined ? { body } : {}),
        signal: AbortSignal.timeout(this.opts.timeoutMs),
        redirect: "error",
      });
    } catch (err) {
      const name = (err as { name?: string }).name;
      if (name === "TimeoutError" || name === "AbortError") throw new SourceError("timeout", "Timed out");
      throw new SourceError("network", (err as Error).message ?? "Network error");
    }
    if (!res.ok) throw new SourceError("http", `HTTP ${res.status}`, res.status);
    const declared = Number(res.headers.get("content-length") ?? 0);
    if (declared > this.opts.maxBytes) throw new SourceError("bad_response", "Reply too large");
    const text = await res.text();
    if (text.length > this.opts.maxBytes) throw new SourceError("bad_response", "Reply too large");
    return text;
  }

  private stateFor(sourceId: string): SourceState {
    let st = this.state.get(sourceId);
    if (!st) {
      st = { nextSlot: 0, failures: 0, openUntil: 0, day: 0, calls: 0 };
      this.state.set(sourceId, st);
    }
    return st;
  }

  private spend(st: SourceState, budget: number, sourceId: string): void {
    const day = Math.floor(this.opts.now() / 86_400_000);
    if (day !== st.day) {
      st.day = day;
      st.calls = 0;
    }
    if (st.calls >= budget) throw new SourceError("budget", `${sourceId}: today's budget is used up`);
    st.calls++;
  }

  private async pace(st: SourceState, perSecond: number): Promise<void> {
    const gap = 1000 / Math.max(0.01, perSecond);
    const now = this.opts.now();
    const slot = Math.max(now, st.nextSlot);
    if (slot - now > this.opts.maxQueueMs) throw new SourceError("busy", "Too many checks at once");
    st.nextSlot = slot + gap;
    if (slot > now) await this.opts.sleep(slot - now);
  }
}

function safeHost(url: string): string | undefined {
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.host : undefined;
  } catch {
    return undefined;
  }
}
