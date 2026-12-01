/**
 * The only way a source reaches the internet. For each call:
 * - the host must be on the source's list (no arbitrary URLs);
 * - a per-source pace (requests per second from the manifest) is kept;
 * - a timeout, and one retry on a network error, 429 or 5xx (a person is waiting, so no long back-off);
 * - a circuit breaker: after 5 failures in a row the source is skipped for 10 minutes, so a broken
 *   registry costs nothing and the answer says "couldn't check" at once.
 * Only company names and numbers are ever sent; nothing about the person.
 */
import type { HttpLike, SourceManifest } from "../types.ts";

export class SourceError extends Error {
  readonly kind: "not_allowed" | "timeout" | "http" | "network" | "bad_response" | "circuit_open";
  readonly status: number | undefined;
  constructor(kind: SourceError["kind"], message: string, status?: number) {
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
}

interface SourceState {
  nextSlot: number;
  failures: number;
  openUntil: number;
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
      ...opts,
    };
  }

  /** True while a source's breaker is open (it is skipped). */
  isOpen(sourceId: string): boolean {
    return (this.state.get(sourceId)?.openUntil ?? 0) > this.opts.now();
  }

  async json<T>(sourceId: string, url: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
    const manifest = this.manifests.get(sourceId);
    const host = safeHost(url);
    if (!manifest || !host || !manifest.hosts.includes(host)) {
      throw new SourceError("not_allowed", `Host not allowed for ${sourceId}: ${host ?? url}`);
    }
    const st = this.stateFor(sourceId);
    if (st.openUntil > this.opts.now()) throw new SourceError("circuit_open", `${sourceId} is paused`);

    for (let attempt = 0; ; attempt++) {
      await this.pace(st, manifest.rateLimit.perSecond);
      try {
        const result = await this.once<T>(url, init);
        st.failures = 0;
        return result;
      } catch (err) {
        const e = err instanceof SourceError ? err : new SourceError("network", String(err));
        const retryable =
          e.kind === "network" ||
          e.kind === "timeout" ||
          (e.kind === "http" && (e.status === 429 || (e.status ?? 0) >= 500));
        if (retryable && attempt === 0) {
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

  private async once<T>(url: string, init: { method?: string; body?: unknown }): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json", "User-Agent": this.opts.userAgent };
    if (init.body !== undefined) headers["Content-Type"] = "application/json";
    let res: Response;
    try {
      res = await this.opts.fetchFn(url, {
        method: init.method ?? "GET",
        headers,
        ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
        signal: AbortSignal.timeout(this.opts.timeoutMs),
        redirect: "error",
      });
    } catch (err) {
      const name = (err as { name?: string }).name;
      if (name === "TimeoutError" || name === "AbortError") throw new SourceError("timeout", "Timed out");
      throw new SourceError("network", (err as Error).message ?? "Network error");
    }
    if (!res.ok) throw new SourceError("http", `HTTP ${res.status}`, res.status);
    try {
      return (await res.json()) as T;
    } catch {
      throw new SourceError("bad_response", "Not JSON");
    }
  }

  private stateFor(sourceId: string): SourceState {
    let st = this.state.get(sourceId);
    if (!st) {
      st = { nextSlot: 0, failures: 0, openUntil: 0 };
      this.state.set(sourceId, st);
    }
    return st;
  }

  private async pace(st: SourceState, perSecond: number): Promise<void> {
    const gap = 1000 / Math.max(0.01, perSecond);
    const now = this.opts.now();
    const slot = Math.max(now, st.nextSlot);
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
