import { describe, expect, it } from "vitest";
import {
  NEWS_LIST_LINE,
  plainLinks,
  publisher,
  readableDate,
  withNewsLinks,
  withNewsMarks,
} from "../../src/ai/news-line.ts";
import type { NewsLine } from "../../src/ai/trusted-news.ts";

const TBS = "https://www.tbsnews.net/foreign-policy/bangladesh-seeks-joint-decisions-1632231";
const BMET = "https://bmet.gov.bd/notice/123";
const given: NewsLine[] = [
  { date: "2026-12-13", url: TBS, says: "The MoU expires on 18 December.", kind: "news" },
  { date: "2026-12-10", url: BMET, says: "Clearance is paused.", kind: "official" },
];

describe("news links under a reply", () => {
  it("names the paper and writes the date for a reader", () => {
    expect(publisher(TBS, "bn")).toBe("দ্য বিজনেস স্ট্যান্ডার্ড");
    expect(publisher(TBS, "en")).toBe("The Business Standard");
    expect(publisher(BMET)).toBe("bmet.gov.bd");
    expect(readableDate("2026-12-13", "bn")).toBe("13 ডিসেম্বর 2026");
    expect(readableDate("2026-12-13", "en")).toBe("13 December 2026");
  });

  it("numbers the ids in the order used and lists the links", () => {
    const out = withNewsLinks(
      "চুক্তির মেয়াদ 18 ডিসেম্বর শেষ হচ্ছে [NW1]। ছাড়পত্র বন্ধ আছে [NW2]।\n\nসূত্র: BRAC মালয়েশিয়া গাইড",
      given,
    );
    expect(out).toBe(
      "চুক্তির মেয়াদ 18 ডিসেম্বর শেষ হচ্ছে [1]। ছাড়পত্র বন্ধ আছে [2]।\n\n" +
        `📰 খবরের সূত্র:\n[1] [দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026](${TBS} "The MoU expires on 18 December.")\n` +
        `[2] [bmet.gov.bd, 10 ডিসেম্বর 2026](${BMET} "Clearance is paused.")\n\n` +
        "সূত্র: BRAC মালয়েশিয়া গাইড",
    );
  });

  it("numbers by first use, not by the id", () => {
    const out = withNewsLinks("Clearance is paused [NW2]. The MoU ends [NW1].", given, "en");
    expect(out).toContain("paused [1]. The MoU ends [2].");
    expect(out).toContain(
      `📰 News sources:\n[1] [bmet.gov.bd, 10 December 2026](${BMET} "Clearance is paused.")\n[2] [The Business Standard`,
    );
  });

  it("turns a written address of a given line into its number, once", () => {
    const out = withNewsLinks(`The MoU ends [NW1] (${TBS}).`, given, "en");
    expect(out.split("\n")[0]).toBe("The MoU ends [1].");
    expect(out.match(/tbsnews/g)).toHaveLength(1);
  });

  it("drops an id it never gave, and adds no list", () => {
    expect(withNewsLinks("Something new [NW7].", given, "en")).toBe("Something new.");
    expect(withNewsLinks("Something new [NW1].", [], "en")).toBe("Something new.");
  });

  it("drops a tag the model made up for the guide", () => {
    expect(withNewsMarks("আবেদন সারা বছর খোলা [গাইড]। খবর [NW1]।", given)).toBe("আবেদন সারা বছর খোলা। খবর [1]।");
    expect(withNewsLinks("Open all year [guide].", [], "en")).toBe("Open all year.");
  });

  it("handles a group of ids", () => {
    expect(withNewsMarks("Both say so [NW1, NW2].", given)).toBe("Both say so [1][2].");
  });

  it("goes above the video line", () => {
    const out = withNewsLinks("It ends [NW1].\n\n🎥 নিজে শুনুন: https://youtu.be/x", given);
    expect(out.indexOf("📰")).toBeLessThan(out.indexOf("🎥"));
  });

  it("writes the address out for a chat that can't show a link under a name", () => {
    expect(plainLinks(`[1] [দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026](${TBS} "The MoU ends.")`)).toBe(
      `[1] দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026: ${TBS}`,
    );
    expect(plainLinks("It ends [1].")).toBe("It ends [1].");
  });

  it("knows its own lines, so an earlier reply read back leaves them out", () => {
    expect(NEWS_LIST_LINE.test("📰 খবরের সূত্র:")).toBe(true);
    expect(NEWS_LIST_LINE.test(`[1] [দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026](${TBS})`)).toBe(true);
    expect(NEWS_LIST_LINE.test("[1] প্রথমে পাসপোর্ট করুন")).toBe(false);
  });
});

describe("section ids written in the text", () => {
  it("are taken out of a sentence and kept in the source line", () => {
    expect(withNewsMarks("আকামা নিয়োগকর্তার। [2526, 2505]\n\nসীমা 1.65 লাখ [2527].\n\nসূত্র: [2527, 2526]", [])).toBe(
      "আকামা নিয়োগকর্তার।\n\nসীমা 1.65 লাখ.\n\nসূত্র: [2527, 2526]",
    );
    expect(withNewsLinks("It ends [NW1]. Rule [2505].", [given[0] as NewsLine], "en").split("\n")[0]).toBe(
      "It ends [1]. Rule.",
    );
  });
});
