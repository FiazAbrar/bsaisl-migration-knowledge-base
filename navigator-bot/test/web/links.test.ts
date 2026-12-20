import { describe, expect, it } from "vitest";
import { LINK_SOURCE, linkFor } from "../../web/src/links.ts";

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
