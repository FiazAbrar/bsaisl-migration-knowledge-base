import { describe, expect, it } from "vitest";
import {
  citationMarker,
  clip,
  type FactKinds,
  MAX_WORDS,
  OPEN_QUESTIONS_LABEL,
  parseDoc,
  splitLong,
} from "../../src/kb/parse.ts";
import { SAUDI_DOC } from "../helpers/kb-fixture.ts";

const kinds = new Map([
  ["A0001", { sourceType: "official", year: "2026" }],
  ["N0002", { sourceType: "news", year: "2026" }],
  ["N0003", { sourceType: "news", year: "2023" }],
  ["A0004", { sourceType: "official", year: "2022" }],
]);

describe("citationMarker", () => {
  it("hides official sources and marks news-only claims", () => {
    expect(citationMarker(["A0001"], kinds)).toBe("");
    expect(citationMarker(["A0001", "N0002"], kinds)).toBe(" (partly news report)");
    expect(citationMarker(["N0002"], kinds)).toBe(" (news report)");
  });
  it("adds the year when the newest source is older than 2025", () => {
    expect(citationMarker(["N0003"], kinds)).toBe(" (news report, 2023)");
    expect(citationMarker(["A0004"], kinds)).toBe(" (2022)");
  });
  it("adds no old year when a newer source, official or not, backs the same sentence", () => {
    expect(citationMarker(["A0004", "N0002"], kinds)).toBe(" (partly news report)");
    expect(citationMarker(["A0004", "N0003"], kinds)).toBe(" (partly news report, 2023)");
  });
  it("says who speaks in a video", () => {
    const videos: FactKinds = new Map<string, NonNullable<ReturnType<FactKinds["get"]>>>([
      ...kinds,
      ["V0001", { sourceType: "news", year: "2026", speaker: "worker" }],
      ["V0002", { sourceType: "news", year: "2022", speaker: "seller" }],
      ["V0003", { sourceType: "news", year: "2026", speaker: "" }],
    ]);
    expect(citationMarker(["V0001"], videos)).toBe(" (video, worker)");
    expect(citationMarker(["V0002"], videos)).toBe(" (video, seller, 2022)");
    expect(citationMarker(["V0003"], videos)).toBe(" (video)");
    expect(citationMarker(["V0001", "N0002"], videos)).toBe(" (news report)");
    expect(citationMarker(["V0001", "A0001"], videos)).toBe(" (partly video, worker)");
  });
  it("drops unknown ids", () => {
    expect(citationMarker(["Z9999"], kinds)).toBe("");
  });
});

// Phase 3 (18 Dec 2026): Saudi Arabia's Najiz wage rule is official (SV0102, the Justice Ministry's own text), but one
// news report (SV0107) backs the same sentence. Marked only "(partly news report)", the bot called the whole rule
// "news, not confirmed". The marker now names the news fact's own claim, so the rest reads as official.
describe("a sentence backed by an official source and a news report", () => {
  const najiz: FactKinds = new Map([
    [
      "SV0102",
      {
        sourceType: "official",
        year: "2026",
        claim:
          "A worker with an enforceable contract can ask on Najiz for enforcement once the full wage is 30 days late",
      },
    ],
    [
      "SV0107",
      {
        sourceType: "news",
        year: "2026",
        claim: "The ministry (June 2026): such cases need no labour lawsuit and no amicable settlement first",
      },
    ],
    ["A0022", { sourceType: "official", year: "2022", claim: "The legal cap is Tk 1 lakh" }],
    ["N0003", { sourceType: "news", year: "2023", claim: "Workers paid «up to» Tk 5 lakh" }],
    ["V0001", { sourceType: "news", year: "2026", speaker: "worker", claim: "One worker paid Tk 4 lakh" }],
  ]);
  const line =
    "Since October 2025 the wage written in a new or updated Qiwa contract can be collected directly through Najiz, " +
    "the Justice Ministry's online court system, with no labour lawsuit and no friendly settlement first [SV0102, SV0107].";

  it("names the part that is only reported, and leaves the official rule unmarked", () => {
    expect(citationMarker(["SV0102", "SV0107"], najiz)).toBe(
      " (partly news report; only this is reported: «The ministry (June 2026): such cases need no labour lawsuit " +
        "and no amicable settlement first»)",
    );
    const doc = parseDoc(`# Saudi\n\n## If you aren't paid\n\n${line}\n`, "saudi-arabia", najiz);
    const text = doc.sections.find((s) => s.path === "If you aren't paid")?.text ?? "";
    expect(text).toContain("collected directly through Najiz, the Justice Ministry's online court system");
    expect(text).toContain("only this is reported: «The ministry (June 2026)");
    expect(text).not.toContain("A worker with an enforceable contract"); // the official claim is not named
  });

  it("keeps an old year, names videos as videos, and keeps its own brackets out of a claim", () => {
    expect(citationMarker(["A0022", "N0003"], najiz)).toBe(
      ' (partly news report, 2023; only this is reported: «Workers paid "up to" Tk 5 lakh»)',
    );
    expect(citationMarker(["SV0102", "V0001"], najiz)).toBe(
      " (partly video, worker; only this is from the video: «One worker paid Tk 4 lakh»)",
    );
    // News only, or official only: nothing to name.
    expect(citationMarker(["SV0107"], najiz)).toBe(" (news report)");
    expect(citationMarker(["SV0102"], najiz)).toBe("");
  });

  it("doesn't count the named claims when it splits a long section, so no section's parts move", () => {
    const lines = Array.from({ length: 110 }, (_, i) => `Sentence ${i} has some words [SV0102, SV0107].`);
    const md = `# T\n\n## Long\n\n${lines.join("\n\n")}\n`;
    const unnamed = new Map([...najiz].map(([id, k]) => [id, { ...k, claim: undefined }]));
    const parts = (k: FactKinds) => parseDoc(md, "t", k).sections.map((s) => s.text.split("\n\n").length);
    expect(parts(unnamed)).toEqual([110]); // 110 × 8 words: one part, just under MAX_WORDS
    expect(parts(najiz)).toEqual(parts(unnamed));
  });

  it("cuts a text by the guide's own words, with the named claims free", () => {
    const named = "Pay Tk 200 (partly news report; only this is reported: «a long claim»). Then the medical.";
    expect(clip(named, 10)).toBe("Pay Tk 200");
    expect(clip(named, 41)).toBe(
      "Pay Tk 200 (partly news report; only this is reported: «a long claim»). Then the",
    );
    expect(clip("no markers here", 5)).toBe("no ma");
  });
});

describe("parseDoc", () => {
  const doc = parseDoc(SAUDI_DOC, "saudi-arabia", kinds);

  it("takes the title from the # heading", () => {
    expect(doc.title).toBe("Saudi Arabia: working there");
  });

  it("builds section paths from parent headings and keeps text before the first heading", () => {
    expect(doc.sections.map((s) => s.path)).toEqual([
      "Introduction",
      "Background > Is it open now?",
      "Work visa > Step 1: Find a job",
      "Work visa > Step 2: Medical test",
    ]);
  });

  it("replaces citations with markers and collects fact ids", () => {
    const open = doc.sections[1];
    expect(open?.text).toContain(
      "The corridor is open ⟨src saudi-arabia/A0001⟩. Fees are capped at 165,000 taka (news report) ⟨src saudi-arabia/N0002⟩.",
    );
    expect(open?.facts).toEqual(["A0001", "N0002"]);
    expect(doc.sections[3]?.text).toContain(
      "GAMCA medical test (news report, 2023) ⟨src saudi-arabia/N0003⟩.",
    );
  });

  it("turns Need to know blocks into open questions", () => {
    const open = doc.sections[1];
    expect(open?.openQuestions).toBe(true);
    expect(open?.text).toContain(OPEN_QUESTIONS_LABEL);
    expect(open?.text).toContain("  - What does a house-driver visa sell for in Dhaka?");
    expect(doc.sections[2]?.openQuestions).toBe(false);
  });

  it("finds a Need to know block indented inside a numbered step", () => {
    const md = [
      "# T",
      "",
      "## Step 1",
      "",
      "1. **Enrol** on OEP.",
      "",
      "   > **Need to know**",
      "   > - Does the app still work?",
      "",
      "2. **Attend** all 3 days.",
    ].join("\n");
    const s = parseDoc(md, "x").sections[0];
    expect(s?.openQuestions).toBe(true);
    expect(s?.text).toContain(`   ${OPEN_QUESTIONS_LABEL}\n     - Does the app still work?`);
    expect(s?.text).not.toContain("**Need to know**");
  });

  it("removes citations from headings", () => {
    const d = parseDoc("# T\n\n## Fees [A0001]\n\nText\n", "x");
    expect(d.sections[0]?.path).toBe("Fees");
  });

  it("skips headings with no text under them", () => {
    const d = parseDoc("# T\n\n## Empty\n\n## Full\n\nText\n", "x");
    expect(d.sections.map((s) => s.path)).toEqual(["Full"]);
  });
});

describe("splitLong", () => {
  it("splits long sections into parts of at most MAX_WORDS", () => {
    const para = Array.from({ length: 400 }, () => "word").join(" ");
    const parts = splitLong([para, para, para].join("\n\n"));
    expect(parts.length).toBe(2); // 400 + 400 words fit in one part; the third starts a new one
    for (const p of parts) expect(p.split(/\s+/).length).toBeLessThanOrEqual(MAX_WORDS);
  });
  it("splits one long list block by line", () => {
    const list = Array.from({ length: 200 }, (_, i) => `- item ${i} has five words`).join("\n");
    expect(splitLong(list).length).toBeGreaterThan(1);
  });
});
