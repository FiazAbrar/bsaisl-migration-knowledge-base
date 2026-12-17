import { describe, expect, it } from "vitest";
import { courseResults, officesNear } from "../../src/ai/near.ts";
import type { KnowledgeBase } from "../../src/kb/index.ts";

const part = (id: number, text: string) => ({ id, slug: "services", path: "Near you > Chattogram", text });
const kb = {
  sections: [
    {
      id: 9,
      slug: "services",
      path: "x",
      heading: "How many from each course got work abroad",
      text: "16 of every 100",
    },
    { id: 1, slug: "services", path: "Cards", text: "- **Cost**\n  - Free." },
    part(
      2,
      "- **Cumilla**\n  - District office (DEMO): 25 Bagichagaon; 081-65487 [LO1].\n  - TTC Cumilla: Kotbari; 0233.",
    ),
    part(
      3,
      "  - TTC Daudkandi: Daudkandi; 01752.\n- **Cox's Bazar**\n  - District office (DEMO): opposite the DC office; 0341.\n  - TTC Ramu: Ramu; 0181.",
    ),
    { id: 4, slug: "services", path: "Cards", text: "Two cards:\n  - A fee.\n  - A photo." },
  ],
} as unknown as KnowledgeBase;

describe("courseResults", () => {
  it("comes only when a course is what they need", () => {
    expect(courseResults(kb, ["Choose a training course", "welding"])?.id).toBe(9);
    expect(courseResults(kb, ["husband not paid for three months"])).toBeUndefined();
  });
});

describe("officesNear", () => {
  it("finds a district by its new or old spelling", () => {
    expect(officesNear(kb, "Comilla")?.district).toBe("Cumilla");
    expect(officesNear(kb, "cumilla district")?.text).toContain("081-65487");
    expect(officesNear(kb, "Coxs Bazar")?.district).toBe("Cox's Bazar");
  });

  it("keeps a district whole when its list is split between two parts", () => {
    expect(officesNear(kb, "Cumilla")?.text).toContain("TTC Daudkandi");
    expect(officesNear(kb, "Cumilla")?.text).not.toContain("Ramu");
  });

  it("stops at the end of the list", () => {
    expect(officesNear(kb, "Cox's Bazar")?.text).not.toMatch(/fee|photo/);
  });

  it("finds the district of an upazila that has a centre", () => {
    expect(officesNear(kb, "Ramu")?.district).toBe("Cox's Bazar");
  });

  it("gives nothing for a place it doesn't know", () => {
    expect(officesNear(kb, "Kolkata")).toBeUndefined();
    expect(officesNear(kb, "")).toBeUndefined();
    expect(officesNear(kb, "Cost")).toBeUndefined();
  });
});
