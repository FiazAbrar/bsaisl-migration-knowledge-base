/**
 * The government offices and training centres in someone's home district, from the shared services guide
 * ("Government offices and training centres near you"). Looked up by name, so the address and phone number a
 * person is given are the guide's own line for their district, never one the model picked from a long list.
 */
import type { KnowledgeBase, Section } from "../kb/index.ts";

const GUIDE = "services";

/** Other spellings people and models use, as `key()` writes them. */
const ALSO: Record<string, string> = {
  barisal: "barishal",
  bbaria: "brahmanbaria",
  bogra: "bogura",
  brahmonbaria: "brahmanbaria",
  chapai: "chapainawabganj",
  chapainababganj: "chapainawabganj",
  nawabganj: "chapainawabganj",
  chittagong: "chattogram",
  comilla: "cumilla",
  coxbazar: "coxsbazar",
  jessore: "jashore",
  jhalakathi: "jhalokathi",
  jhalokati: "jhalokathi",
  khagrachari: "khagrachhari",
  maulvibazar: "moulvibazar",
  moulavibazar: "moulvibazar",
  netrakona: "netrokona",
};

const key = (name: string) =>
  name
    .toLowerCase()
    .replace(/\b(?:district|zila|zilla|sadar|upazila|division)\b/g, "")
    .replace(/[^a-z]/g, "")
    .replace(/gonj$/, "ganj");

export interface NearThem {
  section: Section;
  district: string;
  text: string;
}

/** Every district's lines in the guide: "- **Cumilla**" and the items under it. */
function districts(kb: KnowledgeBase): NearThem[] {
  const out: NearThem[] = [];
  for (const section of kb.sections) {
    if (section.slug !== GUIDE) continue;
    for (const line of section.text.split("\n")) {
      const name = /^- \*\*([^*]+)\*\*\s*$/.exec(line)?.[1];
      if (name) out.push({ section, district: name, text: name });
      // A long list is split into parts: a district's items can go on in the next one.
      else if (/^\s+- /.test(line)) {
        const last = out.at(-1);
        if (last?.section.path === section.path) last.text += `\n${line.trim()}`;
      }
    }
  }
  return out.filter((d) => d.text.includes("(DEMO)"));
}

const ABOUT_COURSES = /\b(?:ttcs?|courses?|training|train|learn|skills?|diploma|certificate)\b/i;

/**
 * How many people from each government course went on to work abroad, when what the person needs is about a
 * course: without it a course sounds like a job, and the model rarely opens that section on its own.
 */
export function courseResults(kb: KnowledgeBase, words: readonly string[]): Section | undefined {
  if (!words.some((w) => ABOUT_COURSES.test(w))) return undefined;
  return kb.sections.find(
    (s) => s.slug === GUIDE && s.heading === "How many from each course got work abroad",
  );
}

/** The offices and centres for a district, or for the district an upazila with a centre is in. */
export function officesNear(kb: KnowledgeBase, place: string): NearThem | undefined {
  const wanted = ALSO[key(place)] ?? key(place);
  if (wanted.length < 4) return undefined;
  const all = districts(kb);
  return (
    all.find((d) => key(d.district) === wanted) ??
    all.find((d) => d.text.split("\n").some((line) => key(line.split(":")[0] ?? "").endsWith(wanted)))
  );
}
