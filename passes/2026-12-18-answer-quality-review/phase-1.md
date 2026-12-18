# Phase 1: two bug fixes (18 Dec 2026, not committed)

## 1. The wrong opener ("the list I gave you stands")

`hasTheList` (`navigator-bot/src/ai/leading.ts`) was true for every message after any reply with 5 or more bullets, so "What happens to my legal status if I get laid off…" got the reminder "Say in a few words that the list stands". It is now true only when the person asks for everything at once (the existing `wantsAll` check), which is the Saudi case it was written for.

```diff
-export function hasTheList(message: string, turns: readonly Turn[]): boolean {
-  return !PAPERS.test(message) && turns.some((t) => t.role === "bot" && bullets(body(t.text)) >= 5);
+export function hasTheList(message: string, turns: readonly Turn[]): boolean {
+  return wantsAll(message) && turns.some((t) => t.role === "bot" && bullets(body(t.text)) >= 5);
 }
```

Checked after a 7-bullet reply:
- false: the Oman laid-off question, the living-costs question, "Who pays for the medical and visa?", "desertion report ki?", "kagojer list ta abar den";
- true: "ekhon eksathe shob info den" (the Saudi case, kept).

Test added in `navigator-bot/test/ai/leading.test.ts`.

## 2. A news figure shown as official

`citationMarker` (`navigator-bot/src/kb/parse.ts`) dropped the news label when a sentence cited any official source. Oman's "the whole medical should cost no more than Tk 8,500 to 9,000" cites the Wafid site and a Daily Star report, came out unmarked, and the bot called it "সরকারি সীমা".

The first attempt labelled such sentences "(news report)". A count showed 1,491 guide sentences mix official and news citations. A sample showed most are official rules a report only backs up (Italy's wage table, the Saudi embassy's attestation), so that label would have called official rules hearsay. They are now "(partly news report)" (or "(partly YouTube video)"). News-only sentences are unchanged: 11,026 "(news report)" labels before and after.

- `navigator-bot/src/ai/answerer.ts`: the Bangla display of a leaked marker, "(আংশিক খবর অনুযায়ী)".
- `navigator-bot/prompts/system.md:47`: one sentence. Never call a figure in a "(partly news report)" sentence official, a government rate or a legal limit; keep the marker.
- Tests: `test/kb/parse.test.ts` (4 expectations), `test/ai/ai.test.ts` (1 new).

Oman first steps, item 4, as the bot now reads it: "…the whole medical should cost no more than Tk 8,500 to 9,000 (Step 5) (partly news report)."

```diff
@@ -48,14 +49,19 @@ function splitIds(group: string): string[] {
 export function citationMarker(ids: string[], kinds: FactKinds): string {
   const found = ids.map((id) => kinds.get(id)).filter((k) => k !== undefined);
   if (found.length === 0) return "";
-  const official = found.filter((k) => k.sourceType.startsWith("official"));
   // The newest of all the sources, not only the official ones: a sentence with the 2019 legal maximum and a 2026
   // report of the real price was marked "(2019)", and the bot told people the price was from 2019.
   const years = found.map((k) => k.year).filter((y) => /^\d+$/.test(y));
   const year = years.length > 0 ? String(Math.max(...years.map(Number))) : "";
   const old = year && Number(year) < 2025 ? year : "";
-  if (official.length > 0) return old ? ` (${old})` : "";
-  const label = found.every((k) => k.video) ? "YouTube video" : "news report";
+  const unofficial = found.filter((k) => !k.sourceType.startsWith("official"));
+  if (unofficial.length === 0) return old ? ` (${old})` : "";
+  const kind = unofficial.every((k) => k.video) ? "YouTube video" : "news report";
+  // A sentence backed by both an official source and a report is "partly" a report: the citation can't say which
+  // part is which. Unmarked, Oman's "book on wafid.com; the medical should cost no more than Tk 8,500 to 9,000"
+  // (the Wafid site and a newspaper) led the bot to call the newspaper's figure the government's limit; marked as a
+  // plain report, some 1,500 official rules backed up by the news would have read as hearsay (18 Dec 2026).
+  const label = unofficial.length < found.length ? `partly ${kind}` : kind;
   return old ? ` (${label}, ${old})` : ` (${label})`;
 }
 
```

## Tests

- tsc: OK.
- Biome on the 6 changed files with LF endings: clean (the CRLF warnings are local line endings only).
- `vitest test/kb test/ai`: 99/99.
- Full suite: 647/647 (the known flaky `start.test.ts` passed this time).
- No model API calls; cost $0.

## Not yet checked

- A live reply. The fixes change what the model is told, not what it says. Checking the two Oman questions in the local bot costs about $0.10.
- The "partly" label appears on 1,491 sentences. It may add "(আংশিক খবর অনুযায়ী)" to more replies until Phase 2 changes how markers are shown.
