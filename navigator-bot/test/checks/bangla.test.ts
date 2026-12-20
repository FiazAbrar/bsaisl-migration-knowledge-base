import { describe, expect, it } from "vitest";
import { bnIn, bnOf } from "../../src/checks/bangla.ts";
import { CATALOG } from "../../src/checks/company/catalog.ts";
import { notCoveredMessage as companyNotCovered, lookup } from "../../src/checks/company/lookup.ts";
import { notCoveredMessage as visaNotCovered } from "../../src/checks/visa/answer.ts";
import { VISA_CATALOG } from "../../src/checks/visa/catalog.ts";
import { DISPLAY } from "../../src/kb/countries.ts";

describe("Bangla case endings for country names", () => {
  it.each([
    ["কাতার", "কাতারে", "কাতারের"],
    ["সৌদি আরব", "সৌদি আরবে", "সৌদি আরবের"],
    ["যুক্তরাজ্য", "যুক্তরাজ্যে", "যুক্তরাজ্যের"],
    ["কুয়েত", "কুয়েতে", "কুয়েতের"],
    ["কানাডা", "কানাডায়", "কানাডার"],
    ["মালয়েশিয়া", "মালয়েশিয়ায়", "মালয়েশিয়ার"],
    ["জার্মানি", "জার্মানিতে", "জার্মানির"],
    ["ইতালি", "ইতালিতে", "ইতালির"],
    ["ব্রুনাই", "ব্রুনাইয়ে", "ব্রুনাইয়ের"],
  ])("%s → %s, %s", (name, inIt, of) => {
    expect(bnIn(name)).toBe(inIt);
    expect(bnOf(name)).toBe(of);
  });

  it("keeps the hyphen for a name not written in Bangla", () => {
    expect(bnIn("Mauritius")).toBe("Mauritius-এ");
    expect(bnOf("Mauritius")).toBe("Mauritius-এর");
  });

  it("gives every destination the bot names a Bangla ending, never a hyphen", () => {
    const names = [
      ...CATALOG.map((c) => c.name.bn),
      ...VISA_CATALOG.map((c) => c.name.bn),
      ...DISPLAY.map(([, , bn]) => bn),
    ];
    for (const name of names) {
      expect(bnIn(name), name).not.toContain("-");
      expect(bnOf(name), name).not.toContain("-");
    }
  });
});

describe("the check replies use them", () => {
  it("says 'কানাডায়' and 'জার্মানির', not 'কানাডা-এ' and 'জার্মানি-এর'", () => {
    const company = companyNotCovered("কানাডা", "bn");
    expect(company).toContain("কানাডায় নিয়োগকর্তা");
    expect(visaNotCovered("জার্মানি", "bn")).toContain("জার্মানির ভিসা");
    expect(company).not.toContain("কানাডা-এ");
    expect(visaNotCovered("জার্মানি", "bn")).not.toContain("জার্মানি-এর");
  });

  it("says 'কাতারে' in Qatar's reply", async () => {
    const service = { sourcesFor: () => [] } as never;
    const r = await lookup(service, CATALOG, { country: "qa", name: "Al Rayyan" }, "bn");
    expect(r.message).toContain("কাতারে কোম্পানি খোঁজার");
  });
});
