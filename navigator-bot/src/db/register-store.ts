/**
 * Downloaded registers in Postgres (tables register_rows and register_loads, src/db/schema.ts), searched by
 * the employer check's local sources (Serbia, Mongolia). A load writes rows under a new batch number, then
 * points register_loads at it, then deletes the old batch: searches read only the batch register_loads
 * names, so they never see half a load, and a failed load leaves the old copy in use.
 */
import { type SQL, sql } from "drizzle-orm";
import { searchKey } from "../checks/company/core/fold.ts";
import type { RegisterStore, StoredRow } from "../checks/company/types.ts";
import type { Db } from "./client.ts";

const INSERT_BATCH = 500;
/** Name searches count matches up to this many; beyond it the total is "at least this". */
const COUNT_CAP = 500;
/** A new load with fewer than this share of the old one's rows is refused (a cut-off or broken file). */
const MIN_SHARE = 0.8;

interface Row {
  id: string;
  alt_id: string | null;
  name: string;
  status_raw: string;
  legal_form: string | null;
  town: string | null;
  address: string | null;
  incorporated_on: string | null;
}

function toStored(r: Row): StoredRow {
  return {
    id: r.id,
    ...(r.alt_id ? { altId: r.alt_id } : {}),
    name: r.name,
    statusRaw: r.status_raw,
    ...(r.legal_form ? { legalForm: r.legal_form } : {}),
    ...(r.town ? { town: r.town } : {}),
    ...(r.address ? { address: r.address } : {}),
    ...(r.incorporated_on ? { incorporatedOn: r.incorporated_on } : {}),
  };
}

function rowsOf<T>(result: unknown): T[] {
  return ((result as { rows?: T[] }).rows ?? []) as T[];
}

const COLUMNS = sql`r.id, r.alt_id, r.name, r.status_raw, r.legal_form, r.town, r.address, r.incorporated_on`;

export class PgRegisterStore implements RegisterStore {
  private readonly db: Db;
  constructor(db: Db) {
    this.db = db;
  }

  async byNumber(sourceId: string, id: string): Promise<StoredRow[]> {
    const result = await this.db.execute(sql`
      SELECT ${COLUMNS} FROM register_rows r
      JOIN register_loads l ON l.source = r.source AND l.batch = r.batch
      WHERE r.source = ${sourceId} AND (r.id = ${id} OR r.alt_id = ${id})
      LIMIT 10`);
    return rowsOf<Row>(result).map(toStored);
  }

  async byName(
    sourceId: string,
    words: string[],
    limit: number,
  ): Promise<{ rows: StoredRow[]; total: number }> {
    if (!words.length) return { rows: [], total: 0 };
    const likes: SQL[] = words.map((w) => sql`r.name_key LIKE ${`%${w.replace(/[%_\\]/g, "")}%`}`);
    const where = sql`r.source = ${sourceId} AND ${sql.join(likes, sql` AND `)}`;
    const from = sql`register_rows r JOIN register_loads l ON l.source = r.source AND l.batch = r.batch`;
    const found = await this.db.execute(
      sql`SELECT ${COLUMNS} FROM ${from} WHERE ${where} ORDER BY length(r.name) LIMIT ${limit}`,
    );
    const rows = rowsOf<Row>(found).map(toStored);
    if (rows.length < limit) return { rows, total: rows.length };
    const counted = await this.db.execute(
      sql`SELECT count(*)::int AS n FROM (SELECT 1 FROM ${from} WHERE ${where} LIMIT ${COUNT_CAP}) t`,
    );
    return { rows, total: Number(rowsOf<{ n: number }>(counted)[0]?.n ?? rows.length) };
  }

  async loaded(
    sourceId: string,
  ): Promise<{ rowCount: number; loadedAt: Date; dataDate?: string } | undefined> {
    const result = await this.db.execute(
      sql`SELECT row_count, loaded_at, data_date FROM register_loads WHERE source = ${sourceId}`,
    );
    const r = rowsOf<{ row_count: number; loaded_at: string | Date; data_date: string | null }>(result)[0];
    if (!r) return undefined;
    return {
      rowCount: Number(r.row_count),
      loadedAt: new Date(r.loaded_at),
      ...(r.data_date ? { dataDate: r.data_date } : {}),
    };
  }

  async replace(
    sourceId: string,
    rows: AsyncIterable<StoredRow>,
    dataDate?: () => string | undefined,
  ): Promise<number> {
    const before = rowsOf<{ batch: number; row_count: number }>(
      await this.db.execute(sql`SELECT batch, row_count FROM register_loads WHERE source = ${sourceId}`),
    )[0];
    const current = before?.batch;
    const batch = (current ?? 0) + 1;
    // Leftovers of a load that failed half-way.
    await this.db.execute(
      sql`DELETE FROM register_rows WHERE source = ${sourceId} AND batch <> ${current ?? -1}`,
    );
    let count = 0;
    let pending: StoredRow[] = [];
    const flush = async () => {
      if (!pending.length) return;
      const values = pending.map(
        (r) =>
          sql`(${sourceId}, ${batch}, ${r.id}, ${r.altId ?? null}, ${r.name}, ${searchKey(r.name)}, ${r.statusRaw}, ${r.legalForm ?? null}, ${r.town ?? null}, ${r.address ?? null}, ${r.incorporatedOn ?? null})`,
      );
      await this.db.execute(sql`
        INSERT INTO register_rows
          (source, batch, id, alt_id, name, name_key, status_raw, legal_form, town, address, incorporated_on)
        VALUES ${sql.join(values, sql`, `)}`);
      count += pending.length;
      pending = [];
    };
    for await (const row of rows) {
      pending.push(row);
      if (pending.length >= INSERT_BATCH) await flush();
    }
    await flush();
    // An empty or broken file must never replace a good copy.
    if (count === 0 || (before && count < before.row_count * MIN_SHARE)) {
      await this.db.execute(sql`DELETE FROM register_rows WHERE source = ${sourceId} AND batch = ${batch}`);
      throw new Error(
        `${sourceId}: the download had ${count} rows, too few against ${before?.row_count ?? 0}`,
      );
    }
    await this.db.execute(sql`
      INSERT INTO register_loads (source, batch, row_count, data_date, loaded_at)
      VALUES (${sourceId}, ${batch}, ${count}, ${dataDate?.() ?? null}, now())
      ON CONFLICT (source) DO UPDATE SET batch = excluded.batch, row_count = excluded.row_count,
        data_date = excluded.data_date, loaded_at = excluded.loaded_at`);
    await this.db.execute(sql`DELETE FROM register_rows WHERE source = ${sourceId} AND batch <> ${batch}`);
    return count;
  }
}
