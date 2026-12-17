import { describe, expect, it } from "vitest";
import { casesLike } from "../../src/ai/cases.ts";
import type { KnowledgeBase, Section } from "../../src/kb/index.ts";

const section = (id: number, slug: string, path: string, text: string) =>
  ({ id, slug, path, heading: path, text, part: 1 }) as unknown as Section;

const kb = {
  sections: [
    section(
      1,
      "saudi-arabia",
      "What people who went say",
      "| Job | Hours | Pay |\n|---|---|---|\n| Restaurant chain, new worker | 9 hours | SR 1,000 |\n| The same man, a year and a half on | 13 | SR 2,200 |\n| Petrol pump, another man there | 12 | SR 1,000 |",
    ),
    section(2, "saudi-arabia", "Medical", "The medical test is done at a centre the system picks for you."),
    section(3, "qatar", "Pay", "A restaurant chain paid one man QR 1,000 for 9 hours a day."),
    section(4, "saudi-arabia", "Need to know", "What does a restaurant chain pay for 9 hours in 2026?"),
  ],
} as unknown as KnowledgeBase;
const saudi = new Set(["saudi-arabia"]);

describe("casesLike", () => {
  it("finds the person's own case, with the table row that goes on with the same man", () => {
    const [first] = casesLike(kb, ["restaurant", "9 hours", "SR 1,000"], saudi, new Set());
    expect(first?.section.id).toBe(1);
    expect(first?.line).toContain("Restaurant chain");
    expect(first?.line).toContain("SR 2,200");
  });

  it("never gives another country's case, or a question the guide only asks", () => {
    const found = casesLike(kb, ["restaurant", "9 hours"], saudi, new Set());
    expect(found.map((c) => c.section.id)).toEqual([1]);
  });

  it("leaves out sections that were just read, and lines that share only one word", () => {
    expect(casesLike(kb, ["restaurant", "9 hours"], saudi, new Set([1]))).toEqual([]);
    expect(casesLike(kb, ["medical", "restaurant"], saudi, new Set([1]))).toEqual([]);
  });

  it("copes with no words and with odd characters", () => {
    expect(casesLike(kb, [], saudi, new Set())).toEqual([]);
    expect(casesLike(kb, ["(", "c++ ["], saudi, new Set())).toEqual([]);
  });
});

describe("casesLike with the phrases the model really writes", () => {
  it("splits a phrase and drops word endings and number commas", () => {
    const found = casesLike(
      kb,
      ["restaurants that interview", "basic 1000 for long hours"],
      saudi,
      new Set(),
    );
    expect(found[0]?.line).toContain("Restaurant chain");
  });

  it("gives nothing for words every case shares", () => {
    expect(casesLike(kb, ["paid money", "visa work"], saudi, new Set())).toEqual([]);
  });
});
