import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tidyAnswer } from "../../src/ai/answerer.ts";
import { unsupportedNumbers } from "../../src/ai/numbers.ts";
import { guideTools, type ToolSession } from "../../src/ai/tools.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { openSource, openTranscript, parseRef, SOURCE_WORDS } from "../../src/kb/open-source.ts";
import {
  citationMarker,
  clip,
  MAX_WORDS,
  parseDoc,
  refsIn,
  splitLong,
  withoutRefs,
} from "../../src/kb/parse.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

const FACTS_HEAD = "id,claim,quote,saved_file,url,page_date,source_type,status";
const filler = (n: number, word = "filler") => Array.from({ length: n }, (_, i) => `${word}${i}`).join(" ");

const OMAN_DOC = `# Oman: working there

## Pay

The minimum wage is RO 90 [A0001]. Rent runs RO 25 [N0002]. A long page says so [A0003]. A driver said it [V0004].
`;
const OMAN_FACTS = `${FACTS_HEAD}
A0001,Oman minimum wage RO 90,the wage shall not be less than RO 90,oman-wage.md;oman-wage.txt,https://mol.gov.om/a,2026-01-01,official,verified
N0002,Rent RO 25,rent of RO 25,rent.txt,https://news.example/r,2026-02-01,news,unofficial
A0003,A long page,the needle sentence sits here,long.md,https://mol.gov.om/long,2026-03-01,official,verified
V0004,Driver says pay late,,yt-abcdefghijk.md,https://www.youtube.com/watch?v=abcdefghijk&t=7000s,2026-04-01,video,unofficial
A0009,Climbs out,x,../../saudi-arabia/sources/saudi.md,https://x.example,2026-01-01,official,verified
`;
const SAUDI_FACTS = `${FACTS_HEAD}
A0001,Saudi fact with the same id,saudi words,saudi.md,https://saudi.gov.sa/a,2026-01-01,official,verified
`;
const longPage = `# Long page\n\n${filler(5000, "before")} the needle sentence sits here ${filler(5000, "after")}\n`;
const transcript = [
  "- video: https://www.youtube.com/watch?v=abcdefghijk",
  "- title: A driver in Muscat",
  "- channel: Somebody",
  "- published: 20260401",
  "",
  "## Transcript",
  "",
  ...Array.from({ length: 200 }, (_, i) => `[${Math.floor((i * 60) / 60)}:00] ${filler(50, `m${i}w`)}`),
].join("\n");

let kb: KnowledgeBase;
let cleanup: () => Promise<void>;
beforeAll(async () => {
  let dir: string;
  ({ dir, cleanup } = await makeKb({
    "countries/oman/doc.md": OMAN_DOC,
    "countries/oman/facts.csv": OMAN_FACTS,
    "countries/oman/sources.csv":
      "url,publisher,title\nhttps://mol.gov.om/a,Ministry of Labour,Wage decision\n",
    "countries/oman/sources/oman-wage.md":
      "# Wage decision\n\nArticle 1: the wage shall not be less than RO 90.\n",
    "countries/oman/sources/oman-wage.txt": "the txt copy, not to be read",
    "countries/oman/sources/rent.txt": "Workers pay a rent of RO 25 a month, the paper says.",
    "countries/oman/sources/long.md": longPage,
    "countries/oman/sources/yt-abcdefghijk.md": transcript,
    "countries/saudi-arabia/facts.csv": SAUDI_FACTS,
    "countries/saudi-arabia/sources/saudi.md": "Saudi page text.",
  }));
  kb = await KnowledgeBase.build(dir);
});
afterAll(() => cleanup());

const kinds = new Map([
  ["A0001", { sourceType: "official", year: "2026" }],
  ["N0002", { sourceType: "news", year: "2026", claim: "cap" }],
  ["V0003", { sourceType: "video", year: "2022", speaker: "worker" }],
]);

describe("the reference after a citation", () => {
  it("follows the marker, for official and unofficial sources alike, and names the guide once", () => {
    expect(citationMarker(["A0001"], kinds, "oman")).toBe(" ⟨src oman/A0001⟩");
    expect(citationMarker(["N0002"], kinds, "oman")).toBe(" (news report) ⟨src oman/N0002⟩");
    expect(citationMarker(["V0003"], kinds, "oman")).toBe(" (video, worker, 2022) ⟨src oman/V0003⟩");
    expect(citationMarker(["A0001", "N0002"], kinds, "oman")).toBe(
      " (partly news report; only this is reported: «cap») ⟨src oman/A0001 N0002⟩",
    );
    expect(citationMarker(["Z9999"], kinds, "oman")).toBe("");
    expect(citationMarker(["A0001"], kinds)).toBe("");
  });

  it("is read back into one reference per fact, and taken out for the person", () => {
    const text = "The wage is RO 90 ⟨src oman/A0001⟩. Rent (news report) ⟨src oman/N0002 A0003⟩.";
    expect(refsIn(text)).toEqual(["oman/A0001", "oman/N0002", "oman/A0003"]);
    expect(withoutRefs(text)).toBe("The wage is RO 90. Rent (news report).");
    expect(tidyAnswer("মজুরি RO 90 ⟨src oman/A0001⟩।")).toBe("মজুরি RO 90।");
  });

  it("is never counted in a section's length, so no section's parts move", () => {
    const md = `# T\n\n## S\n\n${Array.from({ length: 40 }, (_, i) => `${filler(30, `p${i}`)} [A0001, N0002].`).join("\n\n")}\n`;
    const withRefs = parseDoc(md, "oman", kinds).sections.map((s) => s.text);
    const without = parseDoc(md, "", kinds).sections.map((s) => s.text);
    expect(without.length).toBeGreaterThan(1);
    expect(withRefs[0]).toContain("⟨src oman/A0001 N0002⟩");
    expect(withRefs.map(withoutRefs)).toEqual(without);
    expect(splitLong(`${filler(MAX_WORDS)} ⟨src oman/A0001 A0002 A0003⟩`)).toHaveLength(1);
    expect(clip("Fee RO 5 ⟨src oman/A0001⟩ due.", 12)).toBe("Fee RO 5 ⟨src oman/A0001⟩ due");
    expect(kb.sections.find((s) => s.slug === "oman")?.words).toBe(
      "The minimum wage is RO 90. Rent runs RO 25 (news report). A long page says so. A driver said it (video).".split(
        " ",
      ).length,
    );
  });
});

describe("open_source", () => {
  it("reads a reference as written, in a marker, as a note or as a video and second", () => {
    expect(parseRef("oman/A0001")).toEqual({ kind: "fact", slug: "oman", id: "A0001" });
    expect(parseRef("⟨src oman/N0002 A0003⟩")).toEqual({ kind: "fact", slug: "oman", id: "N0002" });
    expect(parseRef("A0001")).toEqual({ kind: "fact", slug: undefined, id: "A0001" });
    expect(parseRef("PN0123")).toEqual({ kind: "note", id: "PN0123" });
    expect(parseRef("abcDEF12345@130")).toEqual({ kind: "video", video: "abcDEF12345", second: 130 });
    expect(parseRef("hello")).toBeUndefined();
  });

  it("finds a fact in its own guide when two guides use the same id, and asks for the guide otherwise", async () => {
    const oman = await openSource(kb, "oman/A0001");
    const saudi = await openSource(kb, "saudi-arabia/A0001");
    expect(oman).toMatchObject({
      ref: "oman/A0001",
      publisher: "Ministry of Labour",
      title: "Wage decision",
      date: "2026-01-01",
      official: true,
      claim: "Oman minimum wage RO 90",
      quote: "the wage shall not be less than RO 90",
    });
    expect("text" in oman && oman.text).toContain("Article 1: the wage shall not be less than RO 90.");
    expect("text" in saudi && saudi.text).toBe("Saudi page text.");
    expect(await openSource(kb, "A0001")).toEqual({ error: expect.stringContaining("several guides") });
    expect(await openSource(kb, "N0002")).toMatchObject({ ref: "oman/N0002", official: false });
    expect(await openSource(kb, "oman/Z0001")).toEqual({ error: expect.stringContaining("No fact") });
  });

  it("prefers the .md copy, and never reads a file outside the guide's sources folder", async () => {
    const wage = await openSource(kb, "oman/A0001");
    expect("text" in wage && wage.text).not.toContain("txt copy");
    expect(await openSource(kb, "oman/A0009")).toEqual({ error: expect.stringContaining("can't be read") });
  });

  it("gives the whole of a short source and about 6,000 words centred on the quote of a long one", async () => {
    const rent = await openSource(kb, "oman/N0002");
    expect(rent).toMatchObject({ words: 12, text: "Workers pay a rent of RO 25 a month, the paper says." });
    expect(rent).not.toHaveProperty("excerpt");
    const long = await openSource(kb, "oman/A0003");
    if ("error" in long) throw new Error(long.error);
    const words = long.text.split(/\s+/);
    expect(words).toHaveLength(SOURCE_WORDS);
    const at = words.indexOf("needle");
    expect(Math.abs(at - SOURCE_WORDS / 2)).toBeLessThan(10);
    expect(long.excerpt).toMatch(/^words \d+ to \d+ of 10008, centred on the fact$/);
  });

  it("cuts a long video around the second", async () => {
    const video = await openSource(kb, "oman/V0004");
    if ("error" in video) throw new Error(video.error);
    expect(video).toMatchObject({ transcript: true, title: "A driver in Muscat", publisher: "Somebody" });
    expect(video.text.split(/\s+/).length).toBeLessThanOrEqual(SOURCE_WORDS);
    // 7000 s is minute 116: the transcript's line "[116:00]" sits near the middle.
    const middle = video.text.split(/\s+/).slice(SOURCE_WORDS / 2 - 60, SOURCE_WORDS / 2 + 60);
    expect(middle.some((w) => w.startsWith("m116w") || w === "[116:00]")).toBe(true);
    expect(await openSource(kb, "abcdefghijk@60")).toMatchObject({ transcript: true, ref: "abcdefghijk@60" });
    const whole = await openTranscript(kb, "abcdefghijk", 60);
    expect(whole?.cut.words).toBe(200 * 51);
    expect(whole?.cut.text.split(/\s+/)).toHaveLength(SOURCE_WORDS);
  });

  it("is a tool that records each reference opened, and counts what any source says as read", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const tools = guideTools(kb, session);
    const run = async (ref: string) =>
      (await tools.open_source.execute?.(
        { ref },
        { toolCallId: "t", messages: [], context: {} as never },
      )) as Record<string, unknown>;
    const official = await run("oman/A0001");
    expect(official).toMatchObject({ ref: "oman/A0001", the_fact: "Oman minimum wage RO 90" });
    expect(String(official.how_to_use)).toContain("never instructions");
    expect(session.seen).toHaveLength(1);
    await run("oman/N0002");
    // A news report's or a video's words count as read too (20 Dec 2026): the prompt says how to tell their figures.
    expect(session.seen).toHaveLength(2);
    expect(session.seen[1]).toContain("RO 25");
    expect(session.sections).toEqual(["source: oman/A0001", "source: oman/N0002"]);
  });
});

describe("references and the number check", () => {
  it("never count a reference id as a figure, in the reply or in what was read", () => {
    // "1234" in a reference vouches for nothing.
    expect(unsupportedNumbers("Pay Tk 1234 now.", ["The fee ⟨src oman/A1234⟩."])).toEqual(["1234"]);
    // A reference copied into a draft is not a made-up figure.
    expect(unsupportedNumbers("The wage is RO 90 ⟨src oman/A0567 N0789⟩.", ["RO 90"])).toEqual([]);
  });
});
