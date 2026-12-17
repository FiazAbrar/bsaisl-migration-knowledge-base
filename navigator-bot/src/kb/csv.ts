import { parse as parseCsv } from "csv-parse/sync";

/** A CSV file's rows. Lines may end in either way, even mixed in one file, as when a tool adds rows to an old file. */
export function readRows(csv: string): Record<string, string>[] {
  return parseCsv(csv, {
    columns: true,
    bom: true,
    skip_empty_lines: true,
    relax_column_count: true,
    record_delimiter: ["\r\n", "\n"],
  });
}
