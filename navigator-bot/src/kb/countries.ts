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

/**
 * Other ways people write a country's name, beside DISPLAY's English and Bangla (the guide id's words count too:
 * "saudi", "south korea"). Used only to notice that a message names a country other than the one the conversation was
 * about (src/ai/prompt.ts), never to decide which country a message is about: "I live in Dubai, I want to go to
 * Germany" names both.
 */
const ALSO: Record<string, readonly string[]> = {
  "saudi-arabia": ["saudi", "soudi", "sowdi", "ksa", "সৌদি"],
  malaysia: ["malaysia", "malaysiya", "malayasia", "মালয়েশিয়া", "মালয়েশিয়া", "মালেশিয়া"],
  "united-arab-emirates": ["uae", "dubai", "emirates", "abu dhabi", "দুবাই", "আমিরাত", "আবুধাবি"],
  qatar: ["qatar", "katar", "kator", "কাতার"],
  oman: ["oman", "ওমান"],
  kuwait: ["kuwait", "kuwet", "kuwet", "কুয়েত", "কুয়েত"],
  singapore: ["singapore", "singapur", "সিঙ্গাপুর"],
  maldives: ["maldives", "maldip", "মালদ্বীপ"],
  jordan: ["jordan", "জর্ডান"],
  italy: ["italy", "itali", "ইতালি"],
  germany: ["germany", "jarmani", "জার্মানি"],
  "south-korea": ["korea", "koriya", "কোরিয়া", "কোরিয়া"],
  japan: ["japan", "জাপান"],
  brunei: ["brunei", "ব্রুনাই"],
  cambodia: ["cambodia", "কম্বোডিয়া", "কম্বোডিয়া"],
  kyrgyzstan: ["kyrgyzstan", "kirgizstan", "কিরগিজস্তান"],
  "united-kingdom": ["uk", "england", "london", "ইংল্যান্ড", "লন্ডন", "যুক্তরাজ্য"],
  "united-states": ["usa", "america", "আমেরিকা", "যুক্তরাষ্ট্র"],
  canada: ["canada", "কানাডা"],
  greece: ["greece", "gris", "গ্রিস", "গ্রীস"],
  lebanon: ["lebanon", "লেবানন"],
  india: ["india", "ইন্ডিয়া", "ভারত"],
};

/** The guide ids of the countries a message names, in the order of DISPLAY. */
export function countriesIn(text: string): string[] {
  const t = text.normalize("NFC").toLowerCase();
  return DISPLAY.filter(([slug, en, bn]) =>
    [en.toLowerCase(), bn, slug.replaceAll("-", " "), ...(ALSO[slug] ?? [])].some((name) =>
      /[a-z]/.test(name)
        ? new RegExp(`(?<![a-z])${name.replaceAll(" ", "\\s+")}(?![a-z])`).test(t)
        : t.includes(name.normalize("NFC")),
    ),
  ).map(([slug]) => slug);
}
