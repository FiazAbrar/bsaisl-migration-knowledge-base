# Phase 4: fixing the five Phase 3 weaknesses

18 December 2026. Nothing is committed or pushed. The fixed bot is still running locally (port 8011) for manual testing.

## Result in short

- In a blind grading by four graders, Phase 4 scores **4.47 against 4.34** for Phase 3. Its replies pass the check **66 of 82 times against 59**. All four graders score Phase 4 higher.
- **Biggest gains:** repetition (+0.32), natural tone (+0.23), actionable (+0.17) and intent (+0.16).
- **Facts are flat** (+0.02): two old errors are fixed, but two new ones appear (see Remaining weaknesses).
- **Language slipped** once: an English question got a Bangla reply (-0.09).
- **Tests:** 665 of 665 pass (654 before, 11 new). The type check and the format check are clean.
- **Cost:** $0.034 per reply against $0.023. Most of the rise comes from the price OpenRouter charged per cached token in this run, not from our changes. At the same prices, Phase 4 costs about 4% more (see Cost).
- **Latency:** the median is unchanged at 17.1 s. The mean went from 21.1 to 22.3 s, and p95 from 45.6 to 53.9 s.
- **Serious finding missed in Phase 3:** the memory update has failed on every turn since Phase 2 ("Schema is too complex"). It is not fixed here, because you asked for no more code changes. It is the first thing to fix next.

## The five weaknesses: cause, fix, result

### 1. Official facts called news (Saudi Najiz)

**Cause.** One guide sentence often cites an official source and a news source together. The code then marks the whole sentence "(partly news report)", and my Phase 2 prompt rule read every figure in such a sentence as reported. So the official Najiz rule came out as "news, not certain". There are 1,524 such mixed sentences across the guides.

**Fix** (`kb/parse.ts`, `kb/index.ts`). A mixed sentence's marker now names the news fact's own claim from `facts.csv`: "(partly news report; only this is reported: «…»)". The prompt says to treat only that quoted part as reported and to state the rest as official. Three safeguards keep the change from spreading:
- `tidyAnswer` strips the named claim from any marker that leaks into a reply.
- Section splitting ignores the named claims.
- The paper and cost snippets cut by the guide's own words (`clip`), so the claims don't push a fee list out of view.

**Result.**
- **S07 before:** "সংবাদমাধ্যমের খবর অনুযায়ী … Najiz … এটা এখনো সব ক্ষেত্রে নিশ্চিত নয়"
- **S07 after:** "চুক্তিটি Qiwa-তে নথিভুক্ত থাকলে Najiz-এর মাধ্যমে সরাসরি আদায়ের আবেদন করা যায়।" Facts score: 2.0 → 4.0.
- **New regression in S11.** For the Oman medical, the reply said "সরকারি হিসাবে … 8,500 থেকে 9,000 টাকার বেশি হওয়ার কথা নয়, তবে এটি খবরে আসা তথ্য". The figure is news only (R0086); the marker the bot received named it correctly as the reported part, and Phase 3 had got it right. "State the rest as official" may have pushed the model to say "official" next to a reported figure. That is one case out of 41, but a real risk.

### 2. Repeating earlier figures

**Cause.** Three reminders (the checklist's money line, `BEFORE_YOU_WRITE` item 4 and the Offer check) asked for the debt sum on every turn. None of them said "unless already given". The memory note "Already told them" never arrived, because the memory update fails (see Remaining weaknesses, item 1).

**Fix**, with no extra LLM call:
- `figuresIn` in `prompt.ts` lists the money and time figures from the last reply, and `whereWeAre` adds them each turn: "Figures the last reply already gave: … Don't give them again."
- The three reminders now say to point back to a sum already given.
- An offer is checked once; a follow-up such as "eta ki nibo?" gets a view in a sentence and one next step.

**Result.** Repetition went from 4.51 to 4.83.
- **M06 turn 2** went from 1.0 to 4.0. Before, it repeated all of turn 1. After: "আগের হিসাবে দেখলেন, 5 লাখ উঠতে 28 মাসের বেশি লাগে, অথচ চুক্তি দুই বছরের।"
- **M09 turn 3** went from 1.5 to 3.5.

### 3. No warmth for hard situations

**Cause.**
- The "person first" rule covered only messages about feelings. Unpaid wages or a husband not answering read as plain questions.
- The `withoutGarbledSympathy` clean-up deleted warm openings that mention a duration. A paid probe ($0.06) showed S07's warm line written, then stripped.

**Fix.**
- The prompt now names the hardships that come as questions: unpaid wages, someone not answering, money lost, a job gone.
- It bans "I understand your concern" and tells the model not to repeat how long it has been.
- The clean-up now keeps a warm line that goes on to the first step.

**Result.** Empathy went from 3.78 to 3.91.
- **S21:** 1.5 → 5.0. "দুই মাস ধরে ফোন না ধরলে চিন্তা হওয়াটাই স্বাভাবিক, আর সেটা বোঝা যায়।"
- **M08:** 1.5 → 5.0. "দুই মাস বেতন বন্ধ থাকা, তার ওপর বাড়িতে টাকা পাঠানোর চাপ, খুবই কষ্টের।"
- **S07 is still cold** (2.0). This time the model wrote no warm line at all. Because the reply log keeps only the sent text, it can't show whether a line was written and then removed.

### 4. "The guide says"

**Cause.** The Tone rule banned only two Bangla phrases. The checklist itself told the model to "say the guide doesn't cover it".

**Fix.** The ban now covers English ("the guide says", "the guide doesn't say") and "গাইডে নেই". The model names the authority when it matters (BMET, the labour ministry, Saudi law, a news report) and says unknowns plainly ("এটা এখনো নিশ্চিত নয়").

**Result.** Guide wording appears in 9 of 41 replies, down from 16. Natural tone went from 3.72 to 3.95. What's left is mostly "গাইডে নেই" in a reply about something not known, plus one "গাইড অনুযায়ী" (M07 turn 2) and one "the guide does not yet confirm" (S02).

### 5. Small fact slips

| Slip | Cause | Fix | After |
|---|---|---|---|
| Medical added on top of Tk 19,800 (M03, M09) | The rule "a total includes the fees listed under it" was only in the asking flow | Added to the prompt's Numbers rule and to `BEFORE_YOU_WRITE` | M03: fixed. M09: no longer says "plus the medical", but puts the medical in its own sentence and calls Tk 10,000 a "নির্ধারিত ফি" (set fee). In the guide, that is the agencies' estimate. Partly fixed, with a new slip. |
| "Apply within two days to save Tk 225" (S06) | The rule "give both amounts and the date" read as a nudge | A fee change is never a reason to do a step sooner | Fixed: "ফি বাড়ার আগে তাড়াহুড়ো করে আবেদন করার দরকার নেই।" Facts 4.0 → 5.0 |
| Huroob "60 days absent" (S07) | The guide's 60 days, read as days away from work | Say what a count of days counts. Huroob's 60 days are the time to act after the report | Fixed. It now says "অনেক দিন অনুপস্থিত থাকলে" (vague but not wrong) |
| "2 to 4 years" against its own 55 months (M09 turn 3) | Repeated sums from different examples | Covered by the repetition fix | Fixed: consistent 28 and 45 months |

(The guide numbers were checked against `countries/saudi-arabia/doc.md` and `countries/oman/doc.md` before each prompt line was written. No guide was changed.)

## Phase 3 against Phase 4 (blind, same four graders)

Both bots' replies were mixed as A and B per conversation and graded in one pass. That's why the Phase 3 bot scores 4.34 here and 4.44 in its own Phase 3 grading: these are different graders, and only the gap within one grading counts.

| Dimension | Phase 3 | Phase 4 | Change |
|---|---|---|---|
| intent | 4.59 | 4.74 | +0.16 |
| context | 4.80 | 4.89 | +0.09 |
| facts | 4.37 | 4.39 | +0.02 |
| natural | 3.72 | 3.95 | +0.23 |
| language | 4.99 | 4.90 | -0.09 |
| empathy | 3.78 | 3.91 | +0.13 |
| repetition | 4.51 | 4.83 | +0.32 |
| actionable | 3.99 | 4.16 | +0.17 |
| **overall** | **4.34** | **4.47** | **+0.13** |
| check passed | 59/82 | 66/82 | +7 |

- **Failed by both graders, Phase 3 (11 replies):** S05, S06, S07, S09, S21, M03/2, M04, M06/2, M08, M09/2, M09/3.
- **Failed by both graders, Phase 4 (6 replies):** S07, S09, S10, S11, S19, M07/1.

## Remaining weaknesses, worst first

1. **Memory never updates.** Every turn logs "Updating the profile or summary failed: [Google] Schema is too complex". That is 41 of 41 in Phase 4 and 41 of 41 in Phase 3; the original bot failed only 2 times. Phase 2 made the memory schema bigger (`told`, `guesses`, length limits). OpenRouter sends this Haiku call to Google's servers some of the time, and they reject a schema that complex. So everything Phase 2 meant memory to do (what was told, open worries, guesses) has not been working. The repetition gains come from the code-side figures note instead. This must be fixed before anything is merged. Options: pin the memory call to Anthropic's own route, or flatten the schema.
2. **New fact slips in Phase 4:**
   - S11: "সরকারি হিসাবে" (official figure) for a news-only figure.
   - S10: the Oman resignation date became "30 দিন আগের" (backdated); in the guide it is at most 30 days ahead. The reply also leaves out the employer's agreement.
   - M09: "নির্ধারিত ফি" (set fee) for an agencies' estimate.
   - S07: calls the friendly settlement free, while the guide leaves it at SR 0 or SR 100.
3. **One English question answered in Bangla** (M07 turn 1). That reply was retried ("left out the way") and then edited. The retry or the edit probably switched the language, but only the final text is logged. The code involved (`leading.ts`, the editor) was not changed in Phase 4.
4. **The answer leads with Oman's closure** when the person asked about pay (S09, both phases). It also leads with Saudi status instead of the driver's licence and skill test (S19).
5. **S07 still has no warm line**, and "the guide" wording is left in 9 of 41 replies.
6. **M03 turn 2** answers "give me everything" with "the earlier list is fine, see it": the repetition rule worked too hard here.

## Tests

- `npx vitest run`: **665 passed** across 38 files. 654 passed before Phase 4, and every earlier Saudi and Oman test is unchanged and passing.
- **11 new regression tests:**
  - `test/kb/parse.test.ts`: Najiz marker, older year and video wording, word count, `clip`.
  - `test/kb/index.test.ts`: a fact's claim is read and named.
  - `test/ai/ai.test.ts`:
    - the leaked marker is stripped in Bangla and English;
    - `figuresIn`/`whereWeAre` on the M06 offer;
    - all prompt rules for the five weaknesses;
    - S07's warm line is kept.
  - `test/ai/sections-and-sources.test.ts`: the tool reminder covers hardship, sums already given, and totals.
  - `test/ai/papers.test.ts`: the fee list is kept whole when claims make the section longer.
- **`tsc --noEmit`:** clean.
- **Biome format:** clean on every changed file.
- **Biome lint:** no errors. One warning and three notes remain, none in Phase 4's files.
- **Guide sections:** still 3,998 (unchanged).

## Cost and latency

| | Phase 3 | Phase 4 |
|---|---|---|
| Latency mean / median / p95 | 21.1 / 17.1 / 45.6 s | 22.3 / 17.1 / 53.9 s |
| Second edit call | 9 of 41, mean 11.0 s | 9 of 41, mean 13.3 s |
| Retries ("asking again") | 4 | 6 |
| Input tokens per reply | 242.5k | 263.7k (+8.7%) |
| Output tokens per reply | 3,247 | 3,338 |
| Cost per reply, as charged | $0.0232 | $0.0341 |
| Cost per reply at Phase 3 prices | $0.0232 | $0.0241 (+4%) |

**Why cost rose.**
- The tokens barely changed: input is up 8.7%, from the named claims (about 20k characters in the fixed prompt) and the new rules.
- What changed is the price charged per cache-write token. Fitting each run's charges gives about $0.24 per million tokens in Phase 3 and $0.98 per million in Phase 4. You can see it in the first big cache write of each run: 107k tokens cost $0.035 in Phase 3, while 115k cost $0.123 in Phase 4.
- This points to OpenRouter sending the calls to a different provider. We don't pin a provider, and the logs don't record which one served each call.
- In production the price will vary the same way. Pinning one zero-data-retention provider would make cost predictable.

**Spend.** Phase 4 used $1.49 of the $2.07: the probe was $0.06–0.09 and the replay $1.40. The key read $87.433 before and $88.921 after. About $0.58 of your budget is left. Grading used Claude Code agents, so it cost nothing on the bot's key.

## Files changed in Phase 4

The full diff is in `phase-4.diff` (Phase 4 only, against the state after Phase 2).

- `navigator-bot/src/kb/parse.ts`: named claims in mixed markers, `withoutNamedParts`, `clip`, and word counts that ignore claims.
- `navigator-bot/src/kb/index.ts`: facts carry their `claim`.
- `navigator-bot/src/ai/answerer.ts`: a leaked marker loses its claim, and the warm-line clean-up keeps lines that go on to a step.
- `navigator-bot/src/ai/prompt.ts`: `figuresIn`, and the "Figures the last reply already gave" note.
- `navigator-bot/src/ai/tools.ts`: the tool reminders on hardship, sums already given, totals and fee dates.
- `navigator-bot/src/ai/papers.ts`, `navigator-bot/src/ai/cases.ts`: cut by the guide's own words; past cases are clipped as before.
- `navigator-bot/prompts/system.md`: the rules for each of the five weaknesses, inside the existing sections. No redesign.
- `KB-STRUCTURE.md`: one line on the bot now reading `claim` from `facts.csv`.
- Tests: `test/kb/parse.test.ts`, `test/kb/index.test.ts`, `test/ai/ai.test.ts`, `test/ai/sections-and-sources.test.ts`, `test/ai/papers.test.ts`.

**Not changed:** the second edit call, memory, the guides, and `leading.ts`.

## Evidence in `phase-4/`

- `bench.json`: the same 30 conversations as Phase 3.
- Scripts: `run.mjs`, `metrics.mjs`, `checks.mjs`, `packets.mjs`, `tally.mjs`.
- `raw/`: replies, the answer log, the server log, per-reply metrics, mechanical checks and the run log.
- `grading/`:
  - the brief and the two packets;
  - four graders' scores (`g1`–`g4`);
  - `key.json`, copied in only after grading;
  - `unblinded.jsonl` and `tally.txt`.

## Ready for manual testing

Yes. The fixed bot runs locally at http://localhost:8011 with an in-memory database. Your test messages will spend from the same OpenRouter key, about $0.03 a reply.

Keep in mind that memory does not update on this build, so long conversations rely only on the recent turns and the figures note.
