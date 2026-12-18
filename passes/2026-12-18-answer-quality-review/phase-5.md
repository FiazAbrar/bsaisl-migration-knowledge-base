# Phase 5: fixes from the 10-question manual test

18 December 2026. Nothing is committed or pushed. The test chat was not replayed: that costs more than the budget left (see Cost).

## What was wrong, and what changed

### 1. Memory never updated (the root of the inconsistent answers)

- **Symptom:** the same question asked twice ("Ager sob kotha consider kore bolo…") got different steps and a different cost range. The bot also kept nothing the person told it.
- **Root cause:** the memory call asks the model for a strict JSON profile. Phase 2 grew that profile to 16 optional fields with length limits. Every provider that serves this model on our zero-data-retention route compiles the schema and refused it. I tested three:
  - Google: "Schema is too complex".
  - Amazon Bedrock: "compilation exceeded limits: Schema is too complex".
  - Anthropic direct: not on the zero-data-retention route at all.

  So every memory update failed: 11 of 11 in the manual test, 41 of 41 in Phases 3 and 4.
- **Checked:**
  - Removing only the length limits still failed.
  - Making every field required ("" or [] or "unknown" when not known) worked, at $0.0006 a call.
- **Fix** (`src/ai/memory.ts`):
  - The model fills `profileOutput`: the same fields, all required, no limits.
  - `fitProfile` drops blanks and "unknown" and applies the old limits in code.
  - The instructions say a "suppose/if" situation is a what-if: record none of it.
  - A failed update is now logged as an error, not a warning (`src/conversation/pipeline.ts`).
- **Verified with a real call** through the new code (Google, $0.0005). It kept the goal, "no overseas work experience", "agent asks Tk 3 lakh, has about Tk 2 lakh", and three "told" notes ("Don't pay this agent anything", the closure, the Tk 1,00,780 figure). It put "the agent may be a fraud" under guesses, not facts.
- **Also:** answers now use temperature 0.3 instead of the default (`models.ts`, `factory.ts`, `answerer.ts`), so the same question gets the same facts. A one-token test call confirmed it is accepted with no warning. The temperature isn't sent when a thinking budget is set, because providers then allow only the default.

### 2. Oman's closure in almost every reply

- **Symptom:** the salary question opened with "Oman is closed"; the what-if got "this only matters if you were already working there legally".
- **Root cause:**
  - The tool reminder (`src/ai/tools.ts`) said a rule that stops them from going "comes first", with no exception for a conversation that already said it.
  - The prompt's rule "said once in a conversation" had nothing to tell it what was already said: memory failed, and my Phase 4 note lists only money and time figures.
  - One prompt example (UAE) also added the route's status to an unrelated question.
- **Fix:**
  - `statusToldFor` in `prompt.ts` reads the source lines of earlier replies. When one cited a country's "Is it open now" or "Can you go now?" section, the next reply is told: "Earlier replies already told them whether Oman is open now. Don't say it again, unless they ask to go there or to pay for a job there." This works from the guide sections used, not from the reply's words. All 22 country guides use these headings.
  - The tool reminder now says: a question about life after arriving, a what-if, a relative's case or someone abroad gets the answer first; a closed route is then a few words at most, and none if they already know.
  - The UAE example is rewritten.
  - Working memory adds a second record ("told: Oman shut to new work visas").

### 3. Cost figures that didn't match

Traced to the guide, which disagrees with itself:
- **Oman's "In one minute"** summary, which sits in every prompt: workers paid "Tk 2 to 3.5 lakh", against a "legal maximum of Tk 1,00,780" (`countries/oman/doc.md`, line 43).
- **Oman's cost sections:** "Tk 1.8 to 3.5 lakh" (lines 25, 155 and 308). Line 301 calls Tk 1,00,780 the 2017 figure, and line 304 asks whether it is still in force.
- **The flip-flop:** the bot switched between them, and twice announced a "correction" in opposite directions. The "based on everything" reply opened no section, so it used the summary.

Bot-side fixes:
- **Sections win:** where a summary and a section differ, the section's figure is the one to quote.
- **Corrections:** an earlier reply is corrected only when a section opened for this reply shows it was wrong.
- **Retries:** a retry after a reply that opened nothing now has to open sections on its first step. The retry was already asked to open them, but the request didn't force it.
- **Police clearance:** my Phase 4 example "apply in two days to save Tk 225" is removed, because it may have pushed the Oman police clearance fee into a reply. The guide says Oman's police clearance is needed only if someone asks for it.

**Not changed: the guide.** The Oman summary and its sections should agree. This is for the guide owners: Oman's "In one minute" should say Tk 1.8 to 3.5 lakh, or the cost sections should explain the 1.8 lakh (in the 2020 source, 1.8 to 2 lakh is the women's figure), and it should note that the cap is from 2017.

### 4. What-if questions

- **Fix:** the prompt now says a "suppose" or "if" question ("dhoren", "jodi") is a what-if. The bot answers it as asked, doesn't ask whether it is real, and doesn't treat it as what has happened to them. Memory records none of it.
- **Example:** the new English example reply in the prompt is a what-if answered directly.

### 5. Voice

- **Symptom:** English replies said "the guide says" three times, plus "We found no official notice" and "We don't know…".
- **Root cause:** the guides are written in a researcher's voice, and the bot copies it. My Phase 4 fix was a list of banned phrases, which can't cover every wording.
- **Fix:**
  - **Voice rule:** one rule replaces the list: the guides are BRAC's team's research notes; their "we", "our guess", open questions and sources are never the bot's words, and it never talks about "the guide".
  - **Examples:** two short example replies (Banglish to Bangla, and English) show the voice: answer first, warmth that fits the case, the how, one question. Every fact in them was checked against Oman's "If you aren't paid" section (`countries/oman/doc.md`, lines 733 and 737).
  - **Wording:** the everyday-word list now names আকামা/ইকামা as the Saudi card and gives Oman's as রেসিডেন্ট কার্ড.

### 6. Country switch

The Saudi question worked. The miss was the follow-up opening no section, which is now forced (item 3). Working memory now also carries the destination between turns.

## Files changed in Phase 5

The full diff is in `phase-5.diff` (Phase 5 only, against the state after Phase 4).

- `navigator-bot/src/ai/memory.ts`: `profileOutput`, `fitProfile`, the what-if instruction.
- `navigator-bot/src/conversation/pipeline.ts`: memory failure logged as an error.
- `navigator-bot/src/ai/prompt.ts`: `statusToldFor` and its note.
- `navigator-bot/src/ai/tools.ts`: the "comes first" rule.
- `navigator-bot/src/ai/answerer.ts`: temperature on the answer and edit calls; the retry is forced to open sections.
- `navigator-bot/src/ai/models.ts`, `navigator-bot/src/ai/factory.ts`: `ANSWER_TEMPERATURE` (0.3).
- `navigator-bot/prompts/system.md`:
  - the what-if rule and the closed route said once;
  - sections win over summaries, and no false corrections;
  - the fee example removed;
  - the voice rule and the example replies;
  - the per-country words and the UAE example.
- `navigator-bot/test/ai/ai.test.ts`: the tests below.

**Not changed:** the guides, the second edit call and `leading.ts`.

## Tests

- **Suite:** 670 of 670 pass (665 after Phase 4).
- **Type check and format:** `tsc` is clean, and Biome format is clean on every changed file.
- **Lint:** no errors. The same 1 warning and 3 notes as before, none in changed files.
- **New tests:**
  - **Memory schema:** the model gets a schema with every field required and no maxLength, maxItems or anyOf. This is a stand-in for the providers' limit.
  - **`fitProfile`:** blanks and "unknown" are dropped, and text and lists are cut to the limits.
  - **`statusToldFor`:**
    - it finds a country's status from any earlier reply's sources, in English or Bangla;
    - a status section of another guide on the same line doesn't count.
  - **Retry and temperature:** the second try's first step is forced to `read_sections`, and the temperature reaches every call.
  - **Phase 5 prompt rules:** what-if, closed route said once, sections over summaries, corrections, no Tk 225, the examples, Oman's card word.
- **Updated tests:**
  - **Memory tests:** the fake model now answers with the full required shape.
  - **The where-we-are test:** it now also expects the status note.
  - **The Phase 4 voice test:** it now checks the rule instead of the banned phrases.
- **Flaky test:** one startup test (`test/integration/start.test.ts`) failed once in a full run under load. It passed alone and in the next full run, and it doesn't touch Phase 5 code.

## Cost and speed

- **Spent in Phase 5:** $0.0011 for 6 small memory calls and 1 temperature call.
- **Your manual test:** $0.34.
- **Total since your $2.07 budget started:** $1.82 (the key read $87.433, now $89.257). **About $0.25 is left.**
- **Expected per reply:**
  - Memory working again adds about $0.0005 a turn.
  - The two example replies add about 600 tokens to the cached prompt: a fraction of a cent, cached.
  - Forced section reads replace free-form retries, so there are no new calls.
  - Speed is about the same; the memory call runs after the reply is sent.

## Possible regressions

- **Memory:**
  - It can carry a wrong note forward. Guesses are kept apart from facts, and their newest messages win.
  - It can drop notes it should keep: "told" is capped at 10.
- **The status note:**
  - It depends on the source line naming the status section. A reply that states the closure without citing that section isn't caught by it; memory's "told" is the second record.
  - Someone who later asks to pay for an Oman job still hears it, as intended.
- **Temperature 0.3:** wording becomes less varied. Its effect on Haiku's thinking on hard questions isn't confirmed yet: the one test call was a simple sum.
- **The example replies:** the model may copy their facts. Both are true Oman facts, and the prompt says to take facts only from opened sections.
- **The guide conflict stays** until the guide is fixed. The bot now quotes the section, so the summary's "Tk 2 to 3.5 lakh" should stop appearing, but this is not yet measured.

## Not done yet: the replay

The changes are tested only by code tests and the real memory call. Replaying your 10 questions costs about $0.35 to $0.45, which is more than the $0.25 left.
