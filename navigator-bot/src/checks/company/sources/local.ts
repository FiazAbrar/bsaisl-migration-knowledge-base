/**
 * Search for registers downloaded whole (bulk.ts) and kept in the register store. A register that was never
 * loaded, or whose copy is far older than it should be, makes the source "unavailable" (the answer is then
 * "couldn't check"), never "not found": an empty table must not turn into a red flag.
 */
import { searchWords } from "../core/fold.ts";
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  StoredRow,
} from "../types.ts";

/** Most rows read for a name search; more than this and the result counts as cut off. */
const NAME_LIMIT = 30;
/** A copy older than this many times the source's reload interval is not used. */
const STALE_FACTOR = 3;

export async function searchLocal(
  source: Source,
  query: SearchQuery,
  ctx: SourceContext,
  toRecord: (row: StoredRow, fetchedAt: string, query: SearchQuery) => RegistryRecord,
): Promise<SearchResult> {
  const m = source.manifest;
  const store = ctx.store;
  if (!store) throw new Error("no register store");
  const loaded = await store.loaded(m.id);
  if (!loaded) throw new Error("register not loaded yet");
  const maxAge = (source.bulk?.maxAgeDays ?? 30) * STALE_FACTOR * 86_400_000;
  if (ctx.now().getTime() - loaded.loadedAt.getTime() > maxAge) throw new Error("register copy too old");
  const fetchedAt = loaded.loadedAt.toISOString();
  if (query.number) {
    const rows = await store.byNumber(m.id, query.number);
    return { records: rows.map((r) => toRecord(r, fetchedAt, query)) };
  }
  const words = searchWords(query.name ?? "");
  const { rows, total } = await store.byName(m.id, words, NAME_LIMIT);
  return { records: rows.map((r) => toRecord(r, fetchedAt, query)), total };
}

/** The shared status for a raw value, reporting values the manifest doesn't know. */
export function mapStatus(source: Source, raw: string, ctx: SourceContext): RegistryRecord["status"] {
  const status = source.manifest.statusMap[raw];
  if (!status) ctx.onUnmappedStatus(source.manifest.id, raw);
  return status ?? "unknown";
}
