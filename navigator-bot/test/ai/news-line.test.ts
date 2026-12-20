import { describe, expect, it } from "vitest";
import { plainLinks, publisher, readableDate } from "../../src/ai/news-line.ts";

const TBS = "https://www.tbsnews.net/foreign-policy/bangladesh-seeks-joint-decisions-1632231";
const BMET = "https://bmet.gov.bd/notice/123";

describe("names and dates of sources", () => {
  it("names the paper and writes the date for a reader", () => {
    expect(publisher(TBS, "bn")).toBe("দ্য বিজনেস স্ট্যান্ডার্ড");
    expect(publisher(TBS, "en")).toBe("The Business Standard");
    expect(publisher(BMET)).toBe("bmet.gov.bd");
    expect(readableDate("2026-12-13", "bn")).toBe("13 ডিসেম্বর 2026");
    expect(readableDate("2026-12-13", "en")).toBe("13 December 2026");
  });

  it("writes the address out for a chat that can't show a link under a name", () => {
    expect(plainLinks(`[1] [দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026](${TBS} "The MoU ends.")`)).toBe(
      `[1] দ্য বিজনেস স্ট্যান্ডার্ড, 13 ডিসেম্বর 2026: ${TBS}`,
    );
    expect(plainLinks("It ends [1].")).toBe("It ends [1].");
  });
});
