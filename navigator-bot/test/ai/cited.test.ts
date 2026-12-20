import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  chatList,
  citedFacts,
  numberMarks,
  SOURCE_LIST_LINE,
  shortName,
  tokensIn,
  withoutSourceList,
  withSources,
} from "../../src/ai/cited.ts";
import { hasSourceLine, sourceLineFor, withoutSourceLine } from "../../src/ai/source-line.ts";
import type { WebResult } from "../../src/ai/web-search.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

const OMAN_DOC = `# Oman: working there

## Background

### Is it open now?

New work visas are suspended [A0001]. Rent runs RO 25 [N0002].

## Pay

A driver said pay comes late [V0004]. A long rule [A0005].
`;
const OMAN_FACTS = `id,claim,quote,saved_file,url,page_date,source_type,status
A0001,Visas suspended,the issuance of new work visas is suspended,a.md,https://mol.gov.om/a,2026-01-01,official,verified
N0002,Rent RO 25,rent of RO 25,r.txt,https://www.thedailystar.net/r,2026-02,news,unofficial
V0004,Pay late,salary comes two months late,v.md,https://www.youtube.com/watch?v=abcdefghijk&t=95s,2025-07-03,news,unofficial
A0005,Long,${"a very long quote ".repeat(20)},l.md,https://mol.gov.om/l,2026-03-01,official,verified
A0006,Same page as A0001,another line of the same page,a.md,https://mol.gov.om/a,2026-01-01,official,verified
A0007,Plain http page,words,h.md,http://old.gov.om/x,2019,official,verified
A0008,Saved post,words,p.md,"https://www.facebook.com/ (verified page of the ministry, screenshot saved)",2026-10-15,official,verified
`;
const OMAN_SOURCES = `url,publisher,title
https://mol.gov.om/a,Oman Ministry of Labour (MOL),Ministerial decision 1/2026
https://www.thedailystar.net/r,The Daily Star,Rents rise in Muscat
https://www.youtube.com/watch?v=abcdefghijk&t=95s,"Probashi Kotha (YouTube, a driver in Muscat)",My first year driving in Muscat
https://mol.gov.om/l,Oman Ministry of Labour (MOL),Labour Law
`;

const WEB: WebResult[] = [
  { url: "https://www.tbsnews.net/x", title: "The MoU expires.", excerpt: "" },
  { url: "https://bmet.gov.bd/notice/1", title: "Clearance is paused.", excerpt: "" },
];

let kb: KnowledgeBase;
let cleanup: () => Promise<void>;
beforeAll(async () => {
  const made = await makeKb({
    "countries/oman/doc.md": OMAN_DOC,
    "countries/oman/facts.csv": OMAN_FACTS,
    "countries/oman/sources.csv": OMAN_SOURCES,
  });
  cleanup = made.cleanup;
  kb = await KnowledgeBase.build(made.dir);
});
afterAll(() => cleanup());

const from = () => ({ kb, web: WEB, notes: [] });
/** Nothing a person may see holds an id, a reference or a mark. */
const RAW = /⟨|⟩|\bsrc\b|[A-Z]{1,3}\d{3,5}|\bweb\b|\bPN\d|[a-z-]+\/[A-Z]\d/u;

describe("reading a mark", () => {
  it("reads the guide, then each fact; a slug carries to the bare ids after it", () => {
    expect(tokensIn("⟨src oman/A0001 N0002⟩")).toEqual([
      { kind: "fact", slug: "oman", id: "A0001" },
      { kind: "fact", slug: "oman", id: "N0002" },
    ]);
    expect(tokensIn("[oman/A0001, saudi-arabia/N0002]")).toEqual([
      { kind: "fact", slug: "oman", id: "A0001" },
      { kind: "fact", slug: "saudi-arabia", id: "N0002" },
    ]);
    expect(tokensIn("[PN0123]")).toEqual([{ kind: "note", id: "PN0123" }]);
    expect(tokensIn("⟨web https://www.tbsnews.net/x 2026-12-13⟩")).toEqual([
      { kind: "web", url: "https://www.tbsnews.net/x", date: "2026-12-13" },
    ]);
    expect(tokensIn("⟨web <https://bmet.gov.bd/notice/1>⟩")).toEqual([
      { kind: "web", url: "https://bmet.gov.bd/notice/1", date: "" },
    ]);
  });

  it("names a publisher as a reader knows it", () => {
    expect(shortName("Saudi Ministry of Human Resources and Social Development (MHRSD)")).toBe("MHRSD");
    expect(shortName("Real Life Ujjal (YouTube, Bangladeshi worker in Saudi Arabia)")).toBe(
      "Real Life Ujjal",
    );
    expect(shortName("BMET")).toBe("BMET");
  });
});

describe("resolving and numbering", () => {
  it("turns each fact's mark into its number before the full stop, by first use", () => {
    const { text, sources } = numberMarks(
      "নতুন ভিসা বন্ধ ⟨src oman/A0001⟩। ভাড়া RO 25 ⟨src oman/N0002⟩। আবার বন্ধ ⟨src oman/A0001⟩।",
      from(),
      "bn",
    );
    expect(text).toBe("নতুন ভিসা বন্ধ [1]। ভাড়া RO 25 [2]। আবার বন্ধ [1]।");
    expect(sources.map((s) => [s.name, s.date, s.url, s.official])).toEqual([
      ["MOL", "2026-01-01", "https://mol.gov.om/a", true],
      ["দ্য ডেইলি স্টার", "2026-02", "https://www.thedailystar.net/r", false],
    ]);
    expect(sources[0]?.title).toBe("Ministerial decision 1/2026");
    expect(sources[0]?.quote).toBe("the issuance of new work visas is suspended");
  });

  it("links a source by its address alone, never the note written after it", () => {
    const { sources } = numberMarks("Recruitment restarts ⟨src oman/A0008⟩.", from(), "en");
    expect(sources[0]?.url).toBe("https://www.facebook.com/");
  });

  it("moves a mark written after the full stop to before it", () => {
    expect(numberMarks("Visas are suspended. ⟨src oman/A0001⟩ Next.", from(), "en").text).toBe(
      "Visas are suspended [1]. Next.",
    );
  });

  it("groups several refs after one sentence into one chip, one number per page", () => {
    const { text, sources } = numberMarks(
      "Suspended, rent RO 25 ⟨src oman/A0001 N0002⟩ ⟨src oman/A0006⟩.",
      from(),
      "en",
    );
    // A0006 is on the same page as A0001: the same number, not a third.
    expect(text).toBe("Suspended, rent RO 25 [1][2].");
    expect(sources).toHaveLength(2);
  });

  it("drops unknown refs silently, and the space before them", () => {
    for (const mark of [
      "⟨src oman/A9999⟩",
      "⟨src nowhere/A0001⟩",
      "⟨web https://not.returned/x 2026-12-01⟩",
      "[PN0001]",
      "⟨src oman/…⟩",
      "⟨src⟩",
    ])
      expect(numberMarks(`Rent is high ${mark}.`, from(), "en").text, mark).toBe("Rent is high.");
    // A bare id in two guides can't be told apart; in one, it can.
    expect(numberMarks("Open [A0001].", from(), "en").text).toBe("Open.");
    expect(numberMarks("Rent [V0004].", from(), "en").text).toBe("Rent [1].");
  });

  it("gives a video the channel's name and the link to that minute, and a short quote only", () => {
    const { sources } = numberMarks("Late pay ⟨src oman/V0004⟩. Law ⟨src oman/A0005⟩.", from(), "en");
    expect(sources[0]).toMatchObject({
      name: "Probashi Kotha",
      url: "https://youtu.be/abcdefghijk?t=95",
      title: "My first year driving in Muscat",
      quote: "salary comes two months late",
      video: true,
      official: false,
    });
    expect(sources[1]?.quote).toBe("");
  });

  it("resolves a web page by its mark, or by its address written out or as a link", () => {
    const { text, sources } = numberMarks(
      "Paused ⟨web https://bmet.gov.bd/notice/1 2026-12-10⟩. The MoU ends (https://www.tbsnews.net/x). " +
        "Again [TBS](https://www.tbsnews.net/x). Other https://other.example/y stays.",
      from(),
      "en",
    );
    expect(text).toBe("Paused [1]. The MoU ends [2]. Again TBS [2]. Other https://other.example/y stays.");
    expect(sources.map((s) => [s.name, s.date, s.official])).toEqual([
      ["bmet.gov.bd", "2026-12-10", true],
      ["The Business Standard", "", false],
    ]);
  });

  it("shows at most three sources after one sentence, official ones first", () => {
    const { text, sources } = numberMarks(
      "Many [oman/N0002][oman/V0004] ⟨web https://www.tbsnews.net/x⟩ ⟨src oman/A0001⟩ ⟨web https://bmet.gov.bd/notice/1⟩.",
      from(),
      "en",
    );
    expect(text).toBe("Many [1][2][3].");
    expect(sources.map((s) => s.official)).toEqual([true, true, false]);
  });

  it("drops numbers, section ids, tags and source lines the model wrote itself", () => {
    expect(
      numberMarks(
        "Open [1]. Rule [2505] [গাইড].\n\n*সূত্র:* [212]\n\n📚 Sources:\n[1] [X, 2026](https://x.org)",
        from(),
        "en",
      ).text,
    ).toBe("Open. Rule.");
  });

  it("never lets a raw ref reach the person, whatever the model writes", () => {
    const messy = [
      "A ⟨src oman/A0001 N0002⟩। B [oman/A0001]. C oman/N0002. D (PN0001). E ⟨web https://www.tbsnews.net/x⟩ ⟨web https://x.example/9⟩. F ⟨src oman/A00",
      "G [A0001, N0002]. H ⟨oman/V0004⟩ I ⟨src saudi-arabia/A0001⟩⟨src oman/A0005⟩. J [PN0001]⟨web https://bmet.gov.bd/notice/1 2026-12-10⟩",
    ].join("\n");
    for (const chat of [false, true]) {
      const { text } = withSources(messy, from(), "en", chat);
      const body = text.split("\n\n")[0] ?? "";
      expect(body, String(chat)).not.toMatch(RAW);
      expect(text).not.toMatch(/⟨|⟩|\bsrc\b|\bPN\d|\bweb\b/u);
    }
  });

  it("knows which guide facts a reply cites, for the line naming its sections", () => {
    const raw = "Suspended ⟨src oman/A0001⟩. Rent ⟨src oman/N0002 A9999⟩. Cap ⟨src saudi-arabia/N0002⟩.";
    expect(citedFacts(raw, kb)).toEqual([
      { slug: "oman", id: "A0001" },
      { slug: "oman", id: "N0002" },
      { slug: "saudi-arabia", id: "N0002" },
    ]);
    const line = sourceLineFor(kb, citedFacts(raw, kb), [], "en");
    expect(line).toBe(
      "*Source:* BRAC Oman guide › Background › Is it open now? | BRAC Saudi Arabia guide › Background › Is it open now?",
    );
    expect(sourceLineFor(kb, [], [], "en")).toBe("");
  });
});

describe("two renderings of the same reply", () => {
  const reply =
    "নতুন ভিসা বন্ধ ⟨src oman/A0001⟩। ভাড়া RO 25 ⟨src oman/N0002⟩। দেরিতে বেতন ⟨src oman/V0004⟩। আইন ⟨src oman/A0005⟩। পুরনো পাতা ⟨src oman/A0007⟩। খবর ⟨web https://www.tbsnews.net/x 2026-12-13⟩।";

  it("web: every source numbered, a list the page turns into chips and cards", () => {
    const { text, sources } = withSources(reply, from(), "bn", false);
    expect(sources).toHaveLength(6);
    expect(text).toBe(
      [
        "নতুন ভিসা বন্ধ [1]। ভাড়া RO 25 [2]। দেরিতে বেতন [3]। আইন [4]। পুরনো পাতা [5]। খবর [6]।",
        "",
        "📚 সূত্র:",
        '[1] ✓ [MOL, 1 জানুয়ারি 2026](https://mol.gov.om/a "Ministerial decision 1/2026 «the issuance of new work visas is suspended»")',
        '[2] [দ্য ডেইলি স্টার, ফেব্রুয়ারি 2026](https://www.thedailystar.net/r "Rents rise in Muscat «rent of RO 25»")',
        '[3] [Probashi Kotha, 3 জুলাই 2025](https://youtu.be/abcdefghijk?t=95 "My first year driving in Muscat «salary comes two months late»")',
        '[4] ✓ [MOL, 1 মার্চ 2026](https://mol.gov.om/l "Labour Law")',
        '[5] ✓ [old.gov.om, 2019](http://old.gov.om/x "«words»")',
        '[6] [দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026](https://www.tbsnews.net/x "The MoU expires.")',
      ].join("\n"),
    );
    for (const line of text.split("\n").slice(3)) expect(SOURCE_LIST_LINE.test(line), line).toBe(true);
  });

  it("chat: at most four sources, the rest's numbers dropped, a plain list with tappable links", () => {
    const { text, sources } = withSources(reply, from(), "bn", true);
    expect(sources).toHaveLength(4);
    expect(text).toBe(
      [
        "নতুন ভিসা বন্ধ [1]। ভাড়া RO 25 [2]। দেরিতে বেতন [3]। আইন [4]। পুরনো পাতা। খবর।",
        "",
        "সূত্র:",
        "[1] MOL (সরকারি), 1 জানুয়ারি 2026 · https://mol.gov.om/a",
        "[2] দ্য ডেইলি স্টার, ফেব্রুয়ারি 2026 · https://www.thedailystar.net/r",
        "[3] Probashi Kotha, 3 জুলাই 2025 · https://youtu.be/abcdefghijk?t=95",
        "[4] MOL (সরকারি), 1 মার্চ 2026 · https://mol.gov.om/l",
      ].join("\n"),
    );
    expect(withSources("Suspended ⟨src oman/A0001⟩.", from(), "en", true).text).toBe(
      "Suspended [1].\n\nSources:\n[1] MOL (official), 1 January 2026 · https://mol.gov.om/a",
    );
    for (const line of text.split("\n").slice(2)) expect(SOURCE_LIST_LINE.test(line), line).toBe(true);
  });

  it("adds nothing to a reply with no marks", () => {
    expect(withSources("হ্যালো! কোন দেশে যেতে চান?", from(), "bn", true).text).toBe("হ্যালো! কোন দেশে যেতে চান?");
    expect(withSources("Hello.", from(), "en", false).sources).toEqual([]);
    expect(chatList([], "en")).toBe("");
  });

  it("keeps the chat list's heading when the saved source line is taken off, and reads back without either", () => {
    const sent = withSources("Suspended ⟨src oman/A0001⟩.", from(), "en", true).text;
    const saved = `${sent}\n\n*Source:* BRAC Oman guide › Background › Is it open now?`;
    expect(hasSourceLine(saved)).toBe(true);
    expect(hasSourceLine(sent)).toBe(false);
    expect(withoutSourceLine(saved)).toBe(sent);
    expect(withoutSourceList(sent)).toBe("Suspended.");
    expect(withoutSourceList(withSources("নতুন ভিসা বন্ধ ⟨src oman/A0001⟩।", from(), "bn", false).text)).toBe(
      "নতুন ভিসা বন্ধ।",
    );
  });
});
