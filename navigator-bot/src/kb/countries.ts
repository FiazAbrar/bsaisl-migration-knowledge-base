/**
 * The names of the country guides on the web page's buttons and in source lines. A country guide added later
 * works without touching this file: it gets a button under its English name, taken from its title.
 */

/** The web page's country buttons, in order: guide id, English name, Bangla name. */
export const DISPLAY: readonly (readonly [string, string, string])[] = [
  ["saudi-arabia", "Saudi Arabia", "সৌদি আরব"],
  ["malaysia", "Malaysia", "মালয়েশিয়া"],
  ["united-arab-emirates", "UAE", "সংযুক্ত আরব আমিরাত"],
  ["qatar", "Qatar", "কাতার"],
  ["oman", "Oman", "ওমান"],
  ["kuwait", "Kuwait", "কুয়েত"],
  ["singapore", "Singapore", "সিঙ্গাপুর"],
  ["maldives", "Maldives", "মালদ্বীপ"],
  ["jordan", "Jordan", "জর্ডান"],
  ["italy", "Italy", "ইতালি"],
  ["germany", "Germany", "জার্মানি"],
  ["south-korea", "South Korea", "দক্ষিণ কোরিয়া"],
  ["japan", "Japan", "জাপান"],
  ["brunei", "Brunei", "ব্রুনাই"],
  ["cambodia", "Cambodia", "কম্বোডিয়া"],
  ["kyrgyzstan", "Kyrgyzstan", "কিরগিজস্তান"],
  ["united-kingdom", "United Kingdom", "যুক্তরাজ্য"],
  ["united-states", "United States", "যুক্তরাষ্ট্র"],
  ["canada", "Canada", "কানাডা"],
  ["greece", "Greece", "গ্রিস"],
  ["lebanon", "Lebanon", "লেবানন"],
  ["india", "India", "ভারত"],
];

export interface CountryGuide {
  slug: string;
  title: string;
}

/** The part of a guide title before ":" ("Saudi Arabia: working there" → "Saudi Arabia"). */
function shortTitle(title: string): string {
  return (title.split(":")[0] ?? title).trim();
}

/** Web buttons: DISPLAY first (only guides that exist), then newer country guides by their title. */
export function countryButtons(guides: readonly CountryGuide[]): { slug: string; en: string; bn: string }[] {
  const indexed = new Set(guides.map((g) => g.slug));
  const known = new Set(DISPLAY.map(([slug]) => slug));
  const fixed = DISPLAY.filter(([slug]) => indexed.has(slug)).map(([slug, en, bn]) => ({ slug, en, bn }));
  const extra = guides
    .filter((g) => !known.has(g.slug))
    .map((g) => ({ slug: g.slug, en: shortTitle(g.title), bn: shortTitle(g.title) }));
  return [...fixed, ...extra];
}
