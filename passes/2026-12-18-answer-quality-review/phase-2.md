# Phase 2: prompt and conversation memory (18 Dec 2026, not committed)

No model API calls were made, so nothing was spent. The edit call is unchanged, and so is retrieval (beyond Phase 1). Nothing is committed.

**Files**
- `phase-1-2-full.diff`: the complete diff of every uncommitted bot change. It also includes the 17 Dec work that was already uncommitted.
- `phase-2-system-prompt.diff`: the prompt's Phase 2 changes alone.
- `phase-2-replay.txt`: the free replay of both chats.

## Checks on Phase 1, before starting

1. **Diff against the original.**
   - `parse.ts` and `parse.test.ts` had no earlier changes, so `git diff` shows Phase 1 alone: the label logic and 4 test expectations.
   - The other Phase 1 edits went into files that already held uncommitted 17 Dec work. No snapshot exists, because those edits were made by script. Each Phase 1 edit was an exact replacement that had to match exactly one place, listed in `phase-1.md`.
   - **Correction:** Phase 1 reported the formatter as clean, but that check was broken (`biome check` on stdin echoes its input). Re-checked properly: `parse.ts` and its test were clean. `leading.ts` and `leading.test.ts` needed 3 and 4 lines of formatting, now fixed.
2. **The 1,491 labels.** The guides use two source types only, official and news (plus archived copies), so "partly" always means one of each.
   - 60 of the news-typed sources sit on official-looking sites: ILO, the US State Department, US company filings, UK guidance, India's ministry.
   - The guides class these as third parties on purpose, because none of them issues the rule in question. No label is wrong against the guides' own source types.
3. **Dismissing official facts.** 31 guide sentences name an official limit under a mixed citation, for example Malaysia's "The legal cap was Tk 78,990, but… workers paid…".
   - The Phase 1 prompt sentence would have stopped the bot calling Tk 78,990 the legal cap.
   - Reworded: a figure is official only when the sentence itself says so; any other figure in that sentence is reported.
4. **Original cases, replayed free.**
   - Oman 4 no longer gets "the list stands".
   - Saudi 4 ("ekhon eksathe shob info den") still gets it.
5. **Prompt conflicts.**
   - The rule that every news sentence keeps its marker (old lines 47 and 261) fits with "partly".
   - The edit step's news check matches "partly" too.
   - Line 47 had a joining glitch (", A sentence"), now fixed.
6. **Tests:** 647 of 647 passed before Phase 2 began.

## What changed, and why

**1. Reply language comes from code**
- *Files:* `src/conversation/language.ts`, `pipeline.ts`.
- *How it works:* `writtenIn()` sorts a message into one of four kinds:
  - Bangla script;
  - English, by counting common English words;
  - Banglish, by counting common Banglish words;
  - undecided ("ok", "Cumilla", "Saudi Arabia").
- *The rule:* `replyLanguage()` applies your decision:
  - Bangla script gets Bangla, and English gets English.
  - Banglish gets Bangla, unless they asked for English.
  - An undecided message gets the language of their last message that can be told.
  - An explicit request ("English please") still sets the language and is stored, as before.
- *Effects:*
  - The fixed texts (welcome, errors) follow the same language.
  - The prompt now always states the reply language.
  - The editor no longer assumes the reply is in Bangla.

**2. Conversation memory, with no new model call**
- *Files:* `src/ai/memory.ts`, `src/conversation/context.ts`.
- *Where it lives:* the profile is still written by the update call that already runs after each reply, in the background.
- *New fields:*
  - `goal`, `experience`, `district`, `hasPassport`, `oepRegistered` and `hasOffer`: things the person said;
  - `told`: what the bot already gave them;
  - `worries`: now also their unanswered questions, dropped once answered;
  - `guesses`: kept apart from everything else.
- *Removed:* the AI-written `language` field.
- *The updater's instructions:* fill a field only from the person's own words. "The offer you got" in a bot reply does not mean they have an offer.
- *The card:* the model sees it in four parts:
  - what they told you;
  - what is still open for them;
  - what you already told them ("don't say it again");
  - guesses ("never state them as fact").

**3. Where the conversation is, worked out in code**
- *Files:* `src/ai/prompt.ts` (`whereWeAre`), `src/kb/countries.ts` (`countriesIn`).
- *Each turn the model is told:*
  - the guide and sections the last reply drew on, read from its source line;
  - when the new message names a different country, a line saying so ("Their new message names Saudi Arabia, and the last reply was about Oman…").
- *A hint only:* the country finder never decides the country. "I live in Dubai, I want to go to Germany" names both.

**4. One way to answer in the prompt**
- *File:* `prompts/system.md`. Its tested rules are kept.
- *New:* "Before every reply, decide three things":
  1. what they really want, answered first and in full (pay gets pay);
  2. what they already know and have said (never assume an offer, district, passport, payment, sex or age; what you already told them isn't repeated);
  3. the one most useful thing, with how.
- *Conflicts replaced:*
  - **Status:** "never wait for a follow-up" → give what they haven't had yet, and don't repeat.
  - **Questions:** "one question in each reply" → only when its answer changes your advice.
  - **Dates:** keep every date → status once per conversation; an old year once, where it matters.
  - **News claims:** a marker on every news sentence → say it is reported, in plain words. "(partly news report)" figures are official only when the sentence says so.
  - **Language:** Bangla always → the language code sets.
- *Added:* two examples, an English question and a follow-up that doesn't repeat, built only from verified Oman guide facts.
- *The checklist:* updated to match.
- *Size:* the prompt grew from 8,313 to 8,852 words, mostly the two examples.

**5. Reminders and checks aligned with the prompt**
- *Files:* `src/ai/tools.ts`, `src/ai/leading.ts`.
- *The reminder for general questions:* pay comes first when asked; nothing already sent is repeated; nothing unsaid is assumed.
- *The reminders for people being led:* a question only if it changes the advice, and plain words in the reply language.
- *The edit step's checks:*
  - The news check also catches the plain-word phrases.
  - The agency-charge check accepts "lakh" in English.
  - The editor keeps the reply's language.

## Tests

- tsc: OK.
- Formatter: run properly this time; 7 files needed formatting, and it has been applied.
- Lint: 3 notes, all in lines I didn't touch.
- Full suite: 654 of 654.
  - 7 new regression tests: language on every message of both chats; country names; where-we-are and the switch hint; the card's four parts; the memory updater keeping `told` and guesses apart and dropping `language`; routing of the original Saudi and Oman questions; a prompt test that fails if "one question in each reply" or "never wait for a follow-up" comes back.
  - 4 pipeline tests changed, because they encoded the old "Bangla whatever they write" rule you replaced.
- The verified Saudi rules are all still tested:
  - "everything at once" doesn't repeat the list;
  - the agency's charge must be there;
  - the police clearance comes after an offer;
  - the white-background photos.

## Before and after, from the free replay (`phase-2-replay.txt`)

| Message | Before | After |
|---|---|---|
| Oman 2, 3, 4 (English) | Bangla reply | English reply |
| Oman 1, Oman 5, all Saudi (Banglish) | Bangla | Bangla |
| Oman 4 | "the list stands" reminder | none (Phase 1) |
| Saudi 4 | "the list stands" | still "the list stands" (kept) |
| Every turn after the first | no state | "The last reply drew on: BRAC ওমান গাইড › …" |

**An example card,** rendered by code from a profile like the one the updater should write after Oman 3. The profile is hand-written, because building a real one needs a model call.

```
What they told you about themselves:
- goal: work in Oman
- destination: Oman

Still open for them:
- what happens if laid off

Already told them (don't say it again; point back in a few words if it still matters):
- Oman shut to new work visas (status, 17 Dec 2026)
- papers: OEP, passport Tk 4,025, Wafid medical, PDO, BMET card
- pay: no minimum wage for foreigners; 90 rials agreed, not enforced
- who pays what: employer pays visa and flight

Guesses, not confirmed (never state them as fact; ask if it matters):
- may be a man (no sign either way)
```

The improved replies the model is now steered towards are the verified ones in REPORT.md section 5. **No new model reply has been generated.** Whether the model actually writes them is what Phase 3 measures.

## Time and cost (expected, not measured)

- **Language:** a few regular expressions. One extra database read, only for a message whose language can't be told.
- **Fixed prompt:** about 750 tokens more, in the cached part. A fraction of a cent per reply.
- **Card:** up to about 200 tokens more in the per-person part.
- **Memory update:** up to about 150 more output tokens, on the cheap model, after the reply. Under $0.0002 a reply, and it adds no waiting time.
- **Model calls:** no new call. The edit call is unchanged.
- **Overall:** no change to reply time is expected. It may fall slightly if fewer replies trip the question and length edits, but that is unmeasured.

## Remaining risks

- **Not tested live.** Whether the model obeys "already told", stops assuming, and attributes news in plain words is unproven until Phase 3.
- **News attribution relies on the model.** The rule to put a marker on every news sentence is gone. Code still translates any marker that leaks through.
- **The card lags one turn.** The update runs after the reply, but the recent messages are still in the history.
- **Language is word-list based.** Mixed or very short messages fall back to their earlier language. Someone who asked for Bangla and then types in English gets English, because only an English choice is stored.
- **The word-matching routing (`asksForIt` and its edits) is still there.** It is tied to the edit call, which waits for Phase 4.
- **The prompt grew by 540 words.**
