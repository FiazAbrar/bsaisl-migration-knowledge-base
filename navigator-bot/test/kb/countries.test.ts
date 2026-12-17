import { describe, expect, it } from "vitest";
import { countryButtons } from "../../src/kb/countries.ts";

describe("countryButtons", () => {
  it("lists known countries in display order, then new guides", () => {
    const buttons = countryButtons([
      { slug: "new-zealand", title: "New Zealand: a guide" },
      { slug: "malaysia", title: "Malaysia: working there" },
      { slug: "saudi-arabia", title: "Saudi Arabia: working there" },
      { slug: "maldives", title: "Maldives" },
      { slug: "south-korea", title: "South Korea" },
    ]);
    expect(buttons.map((b) => b.slug)).toEqual([
      "saudi-arabia",
      "malaysia",
      "maldives",
      "south-korea",
      "new-zealand",
    ]);
    expect(buttons.at(-1)).toEqual({ slug: "new-zealand", en: "New Zealand", bn: "New Zealand" });
  });
});
