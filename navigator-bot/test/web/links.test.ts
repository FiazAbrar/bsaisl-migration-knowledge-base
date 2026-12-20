import { describe, expect, it } from "vitest";
import {
  footnotes,
  isFootnote,
  LINK_SOURCE,
  linkFor,
  namedLink,
  plainReply,
  withoutSourceList,
} from "../../web/src/links.ts";

const found = (text: string) => [...text.matchAll(new RegExp(LINK_SOURCE, "gu"))].map((m) => linkFor(m[0]));

describe("what a phone opens with a tap", () => {
  it("finds phone numbers, emails and web addresses written without https, as replies give them", () => {
    expect(
      found(
        "বিদেশ থেকে +880 9610102030)। 16135-এ ফোন। Info-OmaneVisa@rop.gov.om, evisa.rop.gov.om/en/track-your-application. 01712345678",
      ),
    ).toEqual([
      { href: "tel:+8809610102030", text: "+880 9610102030", rest: "" },
      { href: "tel:16135", text: "16135", rest: "" },
      { href: "mailto:Info-OmaneVisa@rop.gov.om", text: "Info-OmaneVisa@rop.gov.om", rest: "" },
      {
        href: "https://evisa.rop.gov.om/en/track-your-application",
        text: "evisa.rop.gov.om/en/track-your-application",
        rest: ".",
      },
      { href: "tel:01712345678", text: "01712345678", rest: "" },
    ]);
  });

  it("leaves amounts, dates and words with dots alone", () => {
    expect(
      found("Tk 16000, RO 201 থেকে 301, 1,00,780 টাকা, 1.8 লাখ, MoL-এর, 31 অক্টোবর 2023, e.g. this"),
    ).toEqual([]);
  });
});

describe("news sources under a reply", () => {
  const url = "https://www.tbsnews.net/foreign-policy/italy-1591771";
  const reply = `Talks are on [1].\n\n📰 News sources:\n[1] [The Business Standard, 3 November 2026](${url} "Italy offers a route.")`;

  it("shows a source by its name and opens the page", () => {
    expect(namedLink(`[The Business Standard, 3 November 2026](${url})`)).toEqual({
      text: "The Business Standard, 3 November 2026",
      href: url,
    });
    // An old official page may be http: read, but the page opens only https (main.ts safeLink).
    expect(namedLink("[x](http://old.example)")).toEqual({ text: "x", href: "http://old.example" });
    expect(namedLink("[x](ftp://old.example)")).toBeNull();
  });

  it("knows which page each number in the text opens", () => {
    expect(footnotes(reply).get("1")).toEqual({
      text: "The Business Standard, 3 November 2026",
      href: url,
      title: "Italy offers a route.",
    });
    expect(isFootnote("[1] [The Business Standard, 3 November 2026](https://x.com/a)")).toBe(true);
    expect(isFootnote("Talks are on [1].")).toBe(false);
    expect(footnotes("Step [1] do this.").size).toBe(0);
  });

  it("copies and shares the address written out", () => {
    expect(plainReply(`**Note:** ${reply}`)).toBe(
      `Note: Talks are on [1].\n\n📰 News sources:\n[1] The Business Standard, 3 November 2026: ${url}`,
    );
  });
});

describe("guide and video sources under a reply", () => {
  const reply = [
    "Visas are suspended [1]. A driver says pay comes late [2].",
    "",
    "📚 Sources:",
    '[1] ✓ [MOL, 1 January 2026](https://mol.gov.om/a "Ministerial decision 1/2026 «new work visas are suspended»")',
    '[2] [Probashi Kotha, 3 July 2025](https://youtu.be/abcdefghijk?t=95 "My first year «salary comes late»")',
  ].join("\n");

  it("reads the official mark, the title, the quote and whether it is a video", () => {
    const notes = footnotes(reply);
    expect(notes.get("1")).toEqual({
      text: "MOL, 1 January 2026",
      href: "https://mol.gov.om/a",
      title: "Ministerial decision 1/2026",
      quote: "new work visas are suspended",
      official: true,
    });
    expect(notes.get("2")).toMatchObject({ video: true, quote: "salary comes late", title: "My first year" });
    expect(notes.get("2")?.official).toBeUndefined();
  });

  it("hides the list on the page and copies it written out", () => {
    expect(withoutSourceList(reply)).toBe("Visas are suspended [1]. A driver says pay comes late [2].");
    expect(plainReply(reply)).toContain("[1] MOL, 1 January 2026: https://mol.gov.om/a");
  });
});

describe("withoutSourceList", () => {
  it("leaves out the list and its heading, and keeps the rest", () => {
    const text =
      'Italy reopened [1].\n\n📰 News sources:\n[1] [BSS, 13 December 2026](https://www.bssnews.net/a "x")\n\nসূত্র: BRAC ইতালি গাইড';
    expect(withoutSourceList(text)).toBe("Italy reopened [1].\n\nসূত্র: BRAC ইতালি গাইড");
  });
});
