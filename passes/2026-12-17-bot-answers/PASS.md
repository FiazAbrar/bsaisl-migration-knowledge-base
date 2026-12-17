# The bot's answers: long or short instructions, and how hard it thinks

**The question:** when a worried person asks the bot something real, what makes the answer good: shorter instructions, more thinking, or a stronger model?

This is the side-by-side test that `plans.md` ("The bot's answers") asks for before `navigator-bot/prompts/system.md` is changed. Nothing in this folder changes the live bot.

## How it is done

1. **Real questions.** Two typed by a teammate into the bot, three from YouTube comments on Saudi load-unload visas (`passes/2026-12-17-jobs-study/roads/saudi-loaders/questions-V.csv`), and two written for this test (pay in Korea, and paying to be passed "fit").
2. **What a right answer contains is written first** (`SCORING.md`), from the guides, before any answer exists. What we expect to happen is in `EXPECT.md`, so it can be proved wrong.
3. **The same questions go to every version** through the bot's own code: its guides, its number check and its source line.
   - Haiku 5.5, long instructions (5,667 words) and short (611 words, `drafts/short.md`), each with normal and high thinking, every question twice.
   - Sonnet 5.5, long and short, once, on the five questions where someone must decide something.
4. **Read with the version names hidden.** Answers are shuffled and coded; the key is opened after scoring.
5. **A fresh checker** who has not seen the work scores them again from `briefs/checker.md` and checks every fact against the guides.
6. **Then the project lead reads old and new on one page** and says which sounds like someone who cares. No automatic scores decide it.

## Limits

Seven questions and one or two runs each show big differences, not small ones. All are first messages, so nothing here tests a long conversation. The scorer and the checker are AI, reading Bangla.

## Result (17 December 2026)

66 answers, no failures, $2.05 (the stop was set at $2; the last answers went just over). Scores below are the fresh checkers'. A "wrong" answer has at least one fact that doesn't match the guides, or a garbled line. "Could cost money" means the mistake makes a bad deal look good.

All seven questions, Haiku:

- **Long, normal thinking (today's setup, plus four small wording fixes not yet committed):** 28 of 44 must-haves (64%). Wrong: 4 of 14. Could cost money: 0. About $0.011 an answer.
- **Short, normal thinking:** 32 of 44 (73%). Wrong: 10 of 14. Could cost money: 1. About $0.007.
- **Long, high thinking:** 35 of 44 (80%). Wrong: 7 of 14. Could cost money: 4. About $0.021.
- **Short, high thinking:** 36 of 44 (82%). Wrong: 8 of 14. Could cost money: 1. About $0.006.

The five decision questions, where Sonnet can be compared:

- **Haiku, long, normal:** 18 of 32 (56%). Wrong: 2 of 10.
- **Haiku, short, high:** 27 of 32 (84%). Wrong: 5 of 10.
- **Sonnet, long:** 13 of 16 (81%). Wrong: 0 of 5. Picked as best for three of the five questions. $0.04 to $0.11 an answer, $0.40 for the first one, before the cache is warm.
- **Sonnet, short:** 14 of 16 (88%). Wrong: 3 of 5. Same cost.

### What we conclude

- **High thinking makes Haiku say more of what matters** (68% to 81% across both lengths). It does not make the facts right.
- **The short version we wrote says more of what matters but gets more facts wrong**, in all three pairs: 21 of 33 answers against 11 of 33. `EXPECT.md` said this would change our mind about shortening. Not this version, not yet. It says nothing about every possible short version.
- **Today's setup is wrong least often among the Haiku ones partly because it says least.** On "where is best for me?" it got 1 of 6 must-haves.
- **No Haiku version is good enough for someone deciding whether to borrow.** Sonnet with today's instructions is the only one with no wrong fact, but that is five answers.

### Against what we expected

1. Short answers start with the person's question: yes. Facts no better: worse.
2. High thinking helps the long version more: 16 points against 9. Likely, not proven.
3. Sonnet gives a better view, and the gap shrinks with short instructions: yes on must-haves.
4. The short version loses something: yes, accuracy. Not warnings.
5. Some faults come from the guides: yes, see below.

### Faults that are not the AI's

- **The number check can spoil an answer.** When it finds a number that isn't in the guides, it sends the draft back to the AI (`navigator-bot/src/ai/answerer.ts`). In Q6-B the AI then replied to its own draft as if the person had written it ("your calculation", "corrected"). It ran on 6 of 66 answers and clearly spoiled this one.
- **The FAQ guide still says Malaysia's medical tests haven't started** (`global/faq/doc.md`, lines 18 and 731). One answer repeated it.
- **The "MOFA fine".** An agency usually charges Tk 3,000 if you drop out after the visa is filed (`countries/saudi-arabia/doc.md`, line 654). It answers Q4, and all ten answers, our own scoring list and the first reader missed it. The loading section of the jobs guide doesn't mention it.
- **The guides disagree about "unfit":** `global/departure/doc.md`, line 80, says the passport can't be used for a Gulf medical until it expires; the Saudi guide and the FAQ say three months.

### How far to trust this

- Seven questions, two runs each (Sonnet one). Big differences only. Answers to the same question are not independent.
- The two styles are easy to tell apart, so the first reader, who wrote the short version, was only partly blind. The checkers had seen neither version's instructions.
- "At own cost" (Q7) was in no answer, so that point is scored on "tested again and sent home".
- Nobody who has been through this has read the answers yet. `checks/old-and-new.md` is for that.

## Second test (17 December 2026, evening): the live bot against the new answers

After the first test the bot's instructions were changed for tone and for wrong facts (see `LOG.md`). Then the same seven questions went to the live version (commit 53291e96) and to the new one, both on the same guides, both Haiku. 31 answers: 14 live, 17 new. Two fresh checkers scored them with the version names hidden. Scores are theirs.

- **Must-haves:** live 29 of 44 (66%), new 38 of 54 (70%). No real difference.
- **Answers with a wrong fact or a garbled line:** live 11 of 14, new 10 of 17. Still high. Most are small; these checkers were stricter than the first ones, so don't compare with the first test.
- **Mistakes that could cost the person money or safety:** live 5 of 14, new 2 of 17.
- **Length:** the new answers are about 29% shorter (1,343 characters against 1,881).
- **Price:** $0.019 an answer against $0.014. Some of that is the first, uncached questions.
- **Where the new one was worse:** Korea (no longer always says that passing the test is not a job) and "unfit" (one answer left out being tested again on arrival).

**Two dangers the new version missed, fixed after the scoring:** working for someone other than the sponsor is illegal (0 of 2 answers on Q5 said it), and the free legal help line for someone who had already paid (1 of 3 on Q3). Asked again: 2 of 2 on each. On two questions written afterwards, so the fix was not made for them, 3 of 3 answers said it. Nobody but the agent who made the change has read these last 7 answers (`checks/second-after-fixes.jsonl`).

**Still wrong:** answers on food delivery say the guide has nothing about it, though the Saudi guide does (lines 465 and 1374). "Complain within two weeks" is sometimes counted from the result instead of the test. Nothing says supply work can be legal with a licence (Q4).

Cost of this round, with the tries on single questions: $0.93.

## Third test (17 December 2026, night): is the answer useful?

`USEFUL.md` says how usefulness is judged. It was written before any of these questions were asked. All questions are public YouTube comments. A fresh reader judged each round with the version names hidden, checking claims against the guides.

**Round 1: ten questions, 25 answers.** After the instructions were rewritten around "what don't they know that changes what they do?", the new answers were shorter but **no more insightful**: 1.40 of 2, against 1.50 live and 1.60 for Sonnet. 7 of 10 had something wrong, live and new alike; Sonnet 1 of 5. The reader gave three reasons: the closest case in the guides was missed, the person's words were misread (সামি, "husband", taken for a name), and stock lines ("don't pay yet", "send a photo") took the space.

**What was changed.** The AI sees only the guides' headings, so it can't know that a man with the very same job is inside a section. Now, each time it opens sections, it also writes down the person's case in a few words, and the code (`navigator-bot/src/ai/cases.ts`) returns up to eight lines of the guides closest to it. No extra AI call. It also restates the message in plain words first, and is told to leave stock lines out.

**Round 2: eight new questions, 24 answers.**

- **Insight, 0 to 2:** live 1.63, new 1.88.
- **Wasted sentences an answer:** live 6.3, new 1.4.
- **Answers with something wrong:** live 3 of 8, new 3 of 8 (two of those three are minor, says the reader).
- **Risky:** live 2 of 8, new 0 of 8.
- **Picked as best of three:** live 1, new 4, new with high thinking 3.
- **High thinking:** same insight, 1 of 8 wrong, 1 of 8 risky, $0.029 an answer against $0.021 (live $0.019). Too few to choose on.

**Changed after the scoring, so not judged by a reader:** asked whether an unpaid man may leave Qatar without permission, every version described the danger and none said plainly that there is no exit permit (`countries/qatar/doc.md`, line 1122). The bot is now told to say what the law allows first. Asked three more times: one says it plainly, one only for leave, one still doesn't. **Still open.** The guide's own part on unpaid wages doesn't say it either, so that is one for the guide team.

**Still missed by every version:** the price of an Italian farm visa, and that one season can't pay it back; free factory jobs in Jordan, for a woman asking about Dubai; changing employer in Saudi Arabia without consent, for a man whose iqama ran out.

**How far to trust this.** Eight questions, one answer each, one AI reader, whose "best" was a close call on four of them. The gap in wasted words is large; the gap in insight is small. The two rounds had different questions and readers, so don't compare their scores. The live version's length makes it easy to tell apart.

Cost of both rounds with the tries: $2.14. Answers and keys: `checks/useful-*`.

## Fourth step: practical help near home

Ten rules for the bot's answers were compared with what it already did. Seven were there. Missing: the free way first, an office near the person, and starting from the skill they have.

- **Guide:** 64 district offices and 110 training centres with address, phone and courses, and how many people from each course got work abroad (`global/services/doc.md`). Built with `offices/`.
- **Bot:** told a district, code looks up that district's lines (`navigator-bot/src/ai/near.ts`); when a course comes up it is handed the course figures.
- **Fresh checker:** all 174 phones and districts right. It found wrong courses at several centres and figures that misled: housekeeping's average of 43 in 100 was 4 at one centre and about 85 at the rest. All corrected in the guide.
- **Tries:** eight made-up questions, 18 answers with the new version and 4 with the live one, read by the agent that built it, not scored blind. Found and fixed on the way: a course figure turned round, the UAE named without saying its visas have almost stopped (now also said in the Jobs guide), and a fee called unknown that the Singapore guide gives. Cost $0.62. Answers: `checks/near-*.jsonl` (from several versions, in order).
- **Still wrong at times:** names of buildings change a little when turned into Bangla; it doesn't always say that project-run courses are free.

**First question from a person's own test.** "Amar bari Patiya. Bideshe jawar kagoj kothay dekhabo?" got the right office and phone, but registration and clearance papers instead of the free visa check. Fixed, then the same question and two like it were asked again (8 answers, $0.20, `checks/papers.jsonl`): every answer about showing papers now gives the free check. On the way it said the office checks contracts too, which the guide doesn't say; fixed.

**Three more questions from the same person's test** (a load-unload visa and a dalal asking for more; a Qatar ID seven months expired; a husband arrested in Oman).

- **Qatar, serious:** the bot told him changing employer was closed. The law has an exception for a permit that expired for reasons beyond his control, and the guide gave it in only one of four places. Guide and bot both corrected; the 4 answers since all say the way may be open and to ask the ministry.
- **Load-unload, incomplete:** right, but not how to complain, nor what others found on that visa. Now both, in most answers.
- **Oman, misread:** "undocumented for 2 years" became "no news for 2 years", in 4 of 12 tries after the first. Two changes of wording and a note the bot wrote itself first didn't stop it, so code now drops such a line.

Cost $0.55, read only by the agent that built it. Answers: `checks/three-*.jsonl`.
