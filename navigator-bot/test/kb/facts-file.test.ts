import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { headCounts } from "../../src/kb/check.ts";
import { loadFacts } from "../../src/kb/index.ts";

const HEAD = "id,claim,url,source_type,status,page_date,note";
let dir: string;
beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "facts-"));
});
afterAll(() => rm(dir, { recursive: true, force: true }));

async function guide(slug: string, facts: string): Promise<string> {
  const folder = path.join(dir, "countries", slug);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, "doc.md"), `# ${slug}: guide\n\n## Fees\n\nThe fee is 100 [A0001].\n`);
  await writeFile(path.join(folder, "facts.csv"), facts);
  return folder;
}

describe("facts.csv", () => {
  it("17 Dec: is read when a tool added rows with the other kind of line ending", async () => {
    const folder = await guide(
      "mixed",
      `${HEAD}\nA0001,"a, b",https://a.example,official,verified,2026-01-01,"one, two"\nA0002,c,https://b.example,news,unofficial,2026-02-01,"three, four"\r\n`,
    );
    const facts = await loadFacts(folder, "mixed");
    expect(facts.map((f) => [f.id, f.sourceType])).toEqual([
      ["A0001", "official"],
      ["A0002", "news"],
    ]);
  });
  it("fails the pull-request check when it can't be read", async () => {
    await guide("broken", `${HEAD}\nA0001,"never closed,https://a.example,official,verified,2026-01-01,\n`);
    const { problems } = await headCounts(dir);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("countries/broken/facts.csv: can't be read");
  });
});
