import { describe, expect, it } from "vitest";
import { countriesIn, countryButtons } from "../../src/kb/countries.ts";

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

describe("countriesIn", () => {
  it("finds the countries a message names, in English, Banglish or Bangla, and nothing inside other words", () => {
    expect(countriesIn("oman e jete ki lagbe")).toEqual(["oman"]);
    expect(countriesIn("সৌদি যেতে কত টাকা লাগে?")).toEqual(["saudi-arabia"]);
    expect(countriesIn("কুয়েতে কাজ")).toEqual(["kuwait"]);
    expect(countriesIn("I live in Dubai, I want to go to Germany")).toEqual([
      "united-arab-emirates",
      "germany",
    ]);
    expect(countriesIn("romania te jabo")).toEqual([]);
    expect(countriesIn("ami 3 bochor office e cleaner er kaj kori")).toEqual([]);
  });
});
