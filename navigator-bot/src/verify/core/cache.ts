/**
 * A small in-memory cache with expiry. Registers change slowly, so a result is reused for a while:
 * 24 h for a found company, 1 h for a clean miss, and never for a failure (types decide; see service.ts).
 * Bounded in size: the oldest entry goes first.
 */
export class TtlCache<V> {
  private readonly items = new Map<string, { value: V; expires: number }>();
  private readonly max: number;
  private readonly now: () => number;

  constructor(max = 500, now: () => number = Date.now) {
    this.max = max;
    this.now = now;
  }

  get(key: string): V | undefined {
    const item = this.items.get(key);
    if (!item) return undefined;
    if (item.expires <= this.now()) {
      this.items.delete(key);
      return undefined;
    }
    return item.value;
  }

  set(key: string, value: V, ttlMs: number): void {
    if (ttlMs <= 0) return;
    this.items.delete(key);
    this.items.set(key, { value, expires: this.now() + ttlMs });
    while (this.items.size > this.max) {
      const oldest = this.items.keys().next().value;
      if (oldest === undefined) break;
      this.items.delete(oldest);
    }
  }
}
