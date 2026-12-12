import { describe, expect, it } from "vitest";
import { banglaShare, codeChecks } from "../../evals/checks.ts";

const guide = JSON.stringify({ section: "Fees", text: "The cap is Tk 1,54,000 from 15 November 2026." });

describe("eval code checks", () => {
  it("leaves the source line out of the length and the Bangla share", () => {
    const body = "খরচ ঠিক করা হয়েছে।";
    const source = "**সূত্র:** BRAC মালয়েশিয়া গাইড › Background › What you pay, and what you earn and keep";
    const c = codeChecks(`${body}\n\n${source}`, body, []);
    expect(c.words).toBe(4);
    expect(c.bangla).toBe(true);
    expect(c.sourceLine).toBe(true);
  });

  it("passes a clean Bangla answer", () => {
    const a = "সরকার খরচ ঠিক করেছে 1,54,000 টাকা, 15 নভেম্বর 2026।\nসূত্র: BRAC মালয়েশিয়া গাইড › খরচ";
    const c = codeChecks(a, a, [guide]);
    expect(c).toMatchObject({
      bangla: true,
      tooLong: false,
      mixedDigits: false,
      tk: false,
      sourceLine: true,
    });
    expect(c.unsupported).toEqual([]);
    expect(c.idsLeaked).toBe(false);
  });

  it("flags mixed digits in the raw reply, Tk, leaked ids and numbers not in the guide", () => {
    const raw = "খরচ Tk 1,54,000, ১৫ নভেম্বর 2026 থেকে; আগে 2,00,000";
    const c = codeChecks(raw, raw, [guide]);
    expect(c.mixedDigits).toBe(true);
    expect(c.tk).toBe(true);
    expect(c.unsupported).toEqual(["200000"]);
    expect(c.sourceLine).toBe(false);
    expect(codeChecks("দেখুন [A0123]", "", []).idsLeaked).toBe(true);
  });

  it("counts letters, not links, for the script", () => {
    expect(banglaShare("দেখুন www.oep.gov.bd/agencies এখানে")).toBe(1);
    expect(banglaShare("Check the agency on OEP")).toBe(0);
  });

  it("flags a reply over 180 words", () => {
    const long = Array.from({ length: 181 }, () => "শব্দ").join(" ");
    expect(codeChecks(long, long, []).tooLong).toBe(true);
  });
});
