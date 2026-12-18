import { describe, expect, it } from "vitest";
import { costsOf, howToRegister, papersFor } from "../../src/ai/papers.ts";
import type { KnowledgeBase, Section } from "../../src/kb/index.ts";

const section = (id: number, path: string, text: string) =>
  ({ id, slug: "qatar", path, heading: path, text, part: 1 }) as unknown as Section;

const sections = [
  section(1, "Background > In one minute", "You'll need patience."),
  section(
    2,
    "Work visa: company worker > Step 1: Find a real job",
    "1. **Register on OEP.**\n\nYou'll need:\n- your NID;\n- a mobile phone that can receive codes.\n\n1. Open employee.oep.gov.bd and pay Tk 200.",
  ),
  section(
    3,
    "Work visa: company worker > Step 1: Find a real job > If a broker takes your money",
    "You'll need: every receipt.",
  ),
  section(
    4,
    "Work visa: company worker > Step 2: Passport",
    "**Get a passport.**\nYou'll need: your original NID.",
  ),
  section(6, "Background > What you pay, and what you earn and keep > The cap", "Tk 1 lakh."),
  section(7, "Background > What you pay, and what you earn and keep > What people really pay", "Tk 4 lakh."),
  section(8, "Work visa: company worker > Who pays what", "You pay Tk 5,500."),
  section(5, "Work visa: domestic worker > Step 1: Check", "You'll need: a class 5 certificate."),
];
const kb = {
  sections,
  section: (id: number) => sections.find((s) => s.id === id),
  listGuides: () => [{ slug: "qatar" }],
} as unknown as KnowledgeBase;

describe("papersFor", () => {
  it("brings what every step of their visa needs, whichever step was opened", () => {
    const papers = papersFor(kb, [1, 4]);
    expect(papers.map((p) => p.section.id)).toEqual([2, 4]);
    expect(papers[0]?.needs).toContain("mobile phone");
    expect(papers[0]?.whatFor).toContain("Register on OEP");
  });

  it("takes the country's first work visa when no visa was opened, and nothing without a country", () => {
    expect(papersFor(kb, [1]).map((p) => p.section.id)).toEqual([2, 4]);
    expect(papersFor(kb, [])).toEqual([]);
  });
});

describe("howToRegister", () => {
  it("gives the step from its reason to the address and the fee", () => {
    const how = howToRegister(kb, [1]);
    expect(how?.section.id).toBe(2);
    expect(how?.text).toContain("Register on OEP");
    expect(how?.text).toContain("Tk 200");
    expect(howToRegister(kb, [])).toBeUndefined();
  });
});

describe("costsOf", () => {
  it("gives their own fees, the most an agency may take and what people really pay", () => {
    expect(costsOf(kb, [4]).map((c) => [c.about, c.section.id])).toEqual([
      ["what_they_pay_themselves", 8],
      ["the_most_an_agency_may_take", 6],
      ["what_people_really_pay", 7],
    ]);
    expect(costsOf(kb, [])).toEqual([]);
  });

  it("keeps the whole fee list when the claims named in markers make the section longer than the cut", () => {
    const claim = `; only this is reported: «${"agencies put the medical at about Tk 10,000. ".repeat(6)}»`;
    const list = Array.from(
      { length: 12 },
      (_, i) => `- Fee ${i}: Tk ${i + 1}00 (partly news report${claim}).`,
    );
    const long = section(
      8,
      "Work visa: company worker > Who pays what",
      `You pay about Tk 19,800.\n${list.join("\n")}`,
    );
    const own = { ...kb, sections: sections.map((s) => (s.id === 8 ? long : s)) } as unknown as KnowledgeBase;
    const text = costsOf(own, [4]).find((c) => c.about === "what_they_pay_themselves")?.text ?? "";
    expect(long.text.length).toBeGreaterThan(2800); // the cut for their own fees
    expect(text).toContain("- Fee 11: Tk 1200");
  });
});
