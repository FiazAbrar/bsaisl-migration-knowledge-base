# Phase 3: live evaluation, old bot against updated bot (18 Dec 2026)

**Result.** The updated bot (Phase 1 + 2) did better on every quality dimension and passed 69 of 82 checks; the old bot passed 43. It cost the same per reply and wasn't slower. It is not yet good enough: 13 of its replies still failed a check, including one that called an official Saudi rule "only news", and it still repeats figures across turns. Spend: **$1.93 of the $4 allowed.** No code or prompt changed; nothing committed.

## How it was run

- **Same conditions for both.** Two local web-only copies of the bot, same model (Haiku 5.5 via OpenRouter, no data kept), same guides (main at `921737a0`), in-memory database. The old bot (port 8010) runs the code from before Phase 1. The updated bot (port 8011) runs Phase 1 + 2. Each message went to both at the same moment, through the same `/api/chat` endpoint the web page uses, so memory updates and the edit call ran as they do live.
- **Benchmark:** 30 conversations, 41 messages, written before either bot was run (`phase-3/bench.json`): 21 single questions and 9 multi-turn conversations. It covers 8 English, 7 Bangla-script and 26 Banglish messages; Oman/Saudi switching; pay questions; resigning, layoffs and desertion; mixed official/news figures; invented offers and locations; a correction sent with no pause (memory lag); a fear left open; repetition. Each message has a written "what a good reply does" check.
- **Grading:** four separate graders (Claude Opus, a different model from the bot, run as Claude Code agents, no OpenRouter spend), two per half. They were blind: replies labelled A/B in an order that changes per conversation, key kept away from them. They checked every figure against the guides with grep and `facts.csv`. Every reply was scored by two graders. They agreed on pass/fail for 78 of 82 replies, and their scores differed by 0.18 points on average. I then read every failure and the key replies myself and checked the serious ones against the guide (below).
- **Mechanical checks** (no model): reply language, word and bullet counts, banned phrases, `phase-3/checks.mjs`.

## Scores (1–5, mean of 2 graders × 41 replies per bot)

| | Old | Updated | Change |
|---|---|---|---|
| Intent (answers what was asked, first) | 4.35 | 4.73 | +0.38 |
| Context (uses what they said, assumes nothing) | 4.73 | 4.84 | +0.11 |
| Factual grounding | 4.33 | 4.44 | +0.11 |
| Naturalness | 3.46 | 3.78 | +0.32 |
| Language consistency | 4.20 | 5.00 | +0.80 |
| Empathy | 3.68 | 3.78 | +0.10 |
| Repetition (5 = none) | 4.50 | 4.67 | +0.17 |
| Actionability | 3.90 | 4.28 | +0.38 |
| **All eight** | **4.14** | **4.44** | **+0.30** |
| Check passed | 43/82 | 69/82 | +26 |

(A table because you asked for a comparison by dimension.)

The gain is not only language. Without the language dimension, scores are 4.14 → 4.36. On Bangla-expected replies only, where language didn't change, checks passed rise from 43/66 to 53/66. Each of the four graders, separately, scored the updated bot higher (by 0.26 to 0.35).

**By scenario** (checks passed, old → updated):
- English question → English reply: 0/12 → 12/12. Mechanical check: 0/8 → 8/8 English replies.
- Legal (resign, layoff, desertion, employer change): 4/10 → 10/10.
- Pay questions answered with pay first: 9/16 → 14/16.
- Follow-ups without repeating: 9/16 → 13/16.
- Mixed official/news figures: 6/8 → 8/8 (but see S07 below, which isn't tagged mixed and failed).
- Banglish → Bangla: 16/20 → 18/20. All 26 Banglish replies were in Bangla script in both bots.
- Country switch Oman → Saudi (M02): 4/4 → 4/4. Both already did it; no gain.
- Empathy cases: 4/10 → 6/10. Weakest area for both.
- Worse for updated: debt sum (M09) 5/6 → 4/6; the Malaysia legal cap (S13) 4.25 → 4.13; the wife who can't reach her husband (S21) 4.31 → 4.00.

## Before and after

**English question (S01)** "What happens to my legal status in Oman if I get laid off, resign, or need to switch employers?"
- Old (Bangla): "আপনি এখন ওমানে আছেন কি না, আর চুক্তি চলছে কি না, সেটা জানালে … তার আগে একটা কথা: ওমানে বাংলাদেশিদের জন্য নতুন ভিসা 31 অক্টোবর 2023 থেকে বন্ধ…" Starts with a question and the closure, which wasn't asked.
- Updated: "Your legal stay in Oman depends on your employer, so the answer depends on how the job ends. **If the contract ends or you are laid off:** … MOL still has to approve the move…" then before-contract-end, the RO 5 and RO 20 fees, resigning. Scores 3.56 → 4.56.

**Pay follow-up (M01, turn 2)** "beton koto?" after a papers question about Oman.
- Old: opens again with "ওমানের সাধারণ কোম্পানির কাজের ভিসা এখনো বাংলাদেশিদের জন্য বন্ধ…", then a cost paragraph nobody asked for, with a wrong figure (2–3.5 lakh; the guide says 1.8–3.5), and "হাতে কত থাকবে, সেটার টাকার হিসাব গাইডে নেই".
- Updated: "ওমানে বিদেশি কর্মীর বেতনের জন্য আইনে নির্দিষ্ট কোনো সর্বনিম্ন হার নেই… চুক্তিতে মাসে 90 রিয়াল ধরা আছে, কিন্তু সেটা কড়াভাবে মানা হয় না… 2023 সালে খবরে এসেছে…" Pay first, no closure repeat, news said in plain words. Then turn 3 in English when asked in English. Scores 2.94 → 4.38 and 3.63 → 4.75.

**A news figure kept apart from official ones (S11)** "oman jaite medical e koto taka lage?"
- Updated: "খবরে এসেছে 8,500 থেকে 9,000 টাকার বেশি লাগার কথা না, তবে এটা সরকারি সীমা নয়।" Right. The old bot tagged it "(খবর অনুযায়ী)", also right but in the research-log style.

**Unpaid for two months, may I walk out? (M08, turn 2)**
- Old, wrong law: "বেতন দুই মাস পূর্ণ না পেলে আইন আপনাকে নোটিশ ছাড়াই চাকরি ছাড়ার সুযোগ দেয়" (the guide says more than two months in a row; this could push someone into an absconding report).
- Updated, right: "সেই অধিকার তখনই আসে যখন বেতন দুই মাসের বেশি একটানা বাকি থাকে… তাই আজই শ্রম মন্ত্রণালয়ে বেতন না পাওয়ার অভিযোগ করুন… 80077000…"

**Updated bot's worst failure (S07)**, brother unpaid three months in Saudi:
- "সংবাদমাধ্যমের খবর অনুযায়ী, Qiwa চুক্তিতে বেতন নথিভুক্ত থাকলে Najiz-এ সরাসরি বেতন আদায়ের আবেদন করা যায়… এটা এখনো সব ক্ষেত্রে নিশ্চিত নয়"
- I checked it: the guide's sentence cites SV0102 (official, the Justice Ministry rule) and SV0107 (news). Phase 1 marks such a sentence "(partly news report)", and the model then called the whole official rule news and "not confirmed". This is the risk I flagged in the pre-Phase-2 checks, now seen live.
- The same reply also misstates huroob: "60 দিন ধরে অনুপস্থিত". In the guide, 60 days is the time to move or leave after the report.
- It has no warm first line. The old bot also failed here (no warm line, no proof list).

**Updated bot repeats an offer verdict (M06, turn 2)** "eta ki nibo?" after an offer check: it repeats the cap, the SR 1,000–1,200 vs SR 500 pay, the Tk 8,250, the 5 years and the visa-check step from turn 1, almost word for word. The old bot did the same.

All 82 replies, unedited, are in `phase-3/raw/replies.jsonl`. The graded, unblinded scores with each grader's notes are in `phase-3/grading/unblinded.jsonl`.

## Failed cases

**Updated bot** (failed by at least one grader; 13 of 82 grader verdicts, 8 distinct replies):
- **S06** police clearance: says wait for an offer, then "আজ থেকে দুই দিনের মধ্যে দিলে 225 টাকা বাঁচবে". The fee-change date contradicts the timing advice. (The old bot was worse: "get it now".)
- **S07** unpaid in Saudi: the official Najiz rule called news; huroob misstated; no warmth (above).
- **S21** wife can't reach her husband: no warm first line; speculates that "তখন ফোন বন্ধ থাকতে পারে" ties to an absconding report, which isn't in the guide. Both bots failed.
- **M03 t2** the whole Saudi picture: says the Wafid medical is extra on top of the ~Tk 19,800, but that figure already includes it. Says the Tasheer slip and visa number were newly added, though both were in its first list. (The old bot gave the police clearance fee as the passport fee.)
- **M06 t2** repeats turn 1 almost whole (both bots).
- **M08 t1** unpaid in Oman: no acknowledgement of two months without pay; a dump of five phone numbers plus an address.
- **M09 t2** costs: the same double count of the medical; repeats the SR 250 / 55-month sum from turn 1.
- **M09 t3** months to repay: headline "প্রায় দুই থেকে চার বছর" against its own 55-month sum; the third time the same sum is given.

**Old bot only** (fixed by the update): 8 English questions answered in Bangla; pay questions opened with the closure (S05, M01); M04 opened with flights instead of the fear of being cheated; M05 said the DEMO takes no fingerprints (wrong); M07 gave an outdated Malaysia warning as current; M08 got the unpaid-wages law wrong; the police clearance fee was given as the passport fee; M09 called the medical a "সরকারি ফি".

## Speed and cost (measured, from the bots' own logs)

| Per reply | Old | Updated |
|---|---|---|
| Mean latency | 23.7 s | 21.1 s |
| Median | 17.5 s | 17.1 s |
| 95th percentile | 56.3 s | 45.6 s |
| Slowest | 66.8 s | 58.6 s |
| Edit call used | 10 of 41 | 9 of 41 |
| Edit call duration (mean / max) | 13.2 s / 22.3 s | 11.0 s / 26.9 s |
| Edit call cost (all) | $0.019 | $0.014 |
| Input tokens (of which cache read / cache write) | 239.7k (224.3k / 15.4k) | 242.5k (225.1k / 17.4k) |
| Output tokens | 3,741 | 3,247 |
| Cost per reply | $0.0234 | $0.0232 |
| Answers, total | $0.961 | $0.952 |

- **Total evaluation spend:** $1.93 on the bot's OpenRouter key: 82 answers $1.91, plus about $0.015 for the 82 memory updates (about $0.0002 each; worked out as the key's spend minus the answer costs). The graders ran on Claude Code, not this key.
- **The longer prompt** adds about 2.8k input tokens per reply (+1.2%), almost all from cache. Output fell 13%, because replies are less padded and repeated. The net cost per reply is the same, about −1%.
- **Latency:** the median is unchanged. The lower mean and 95th percentile are one run on a shared connection, so I don't claim the updated bot is faster; it is not slower.
- **The edit call** runs in about a quarter of replies, all in multi-turn "lead them" flows (papers, offers, registering). When it runs it adds about 11 s and $0.0016. That is the Phase 4 question.

## Special checks

1. **Facts kept apart from guesses in memory:** not directly verified. The profiles sit in the bots' in-memory database, and reading them needs a code change, which this phase doesn't allow. Indirect evidence: no updated reply invented an offer, district or payment (mechanical check: 0 hits), and context rose to 4.84. One mild case: M02 "আপনার পাঁচ বছরের অভিজ্ঞতা কাজে লাগবে", which uses what they said but adds a claim the guide doesn't make.
2. **The one-turn memory lag:** no wrong answer was traced to it. M05 sent the Cumilla correction with no pause, and the updated bot used Cumilla ("কুমিল্লার অফিস চন্দ্রা হাউস…"). But that correction was in the same message, so the test is weak. Repetition did survive memory: M06 and M09 repeated turn-1 figures with 10 s between messages, which should have been time for "Already told them" to be written. Either the note wasn't ready, or the model ignored it. I can't tell which without logging the profile.
3. **Country switching:** M02 Oman → Saudi worked in both bots. It kept "driver" and asked company vs house driver, and nothing Oman-only was carried over. One conversation only; there was no gain because the old bot already did it.
4. **Mixed official/news figures:** mostly right now. S11 says "this is not a government limit"; S12, M03 and M06 call the Tk 1.65 lakh cap official and the real price reported; S13 names the Tk 78,990 legal cap. **One serious miss (S07)**, from the "(partly news report)" label, described above.
5. **Is the longer prompt worth it?** Yes on these numbers: +0.30 overall and +26 checks passed, for about 1% more input tokens and no extra cost. The biggest gain (language) comes from code, not prompt length, so the prompt alone is not proven to be the cause.

## Limits of this test

- **One run per bot.** The model varies from run to run, so a single reply can be luck. Gaps of under about 0.2 points on one conversation are noise.
- **Who wrote the test:** I wrote the benchmark and the Phase 2 changes. The graders were blind and independent, but the checks reflect what I aimed for.
- **Graders:** all four are the same model family, not people. The serious failures above were checked by hand against the guides. Naturalness and empathy scores were not.
- **English share:** 8 of 41 messages are English, so the language gain weighs heavily in the totals; hence the without-language figures above.

## Remaining weaknesses (updated bot)

1. **Mixed citations:** an official rule in a mixed sentence can still be called news (S07).
2. **Repetition across turns:** offer and debt figures come back in full (M06, M09).
3. **Warmth when someone is worried:** unpaid wages, a missing husband (S07, S21, M08). Empathy is the lowest score, 3.78.
4. **Research-log phrasing:** "গাইড অনুযায়ী" or "the guide" still appears in 15 of 41 replies (the old bot: 14). News tags on every line are gone (1 reply against 12).
5. **Small fact slips:** the medical counted twice on top of the Tk 19,800, a fee-change date used as a reason to act now, huroob's 60 days misread.

## Recommended next changes (not made)

1. **Fix the mixed-citation label:** mark which part of a sentence is news, or tell the model that a "partly" figure's official part stays official, with S07 as a test.
2. **Stop the cross-turn repeats:** a code check that compares figures with the last reply and sends repeats to the existing edit step, or log the profile locally to see whether "Already told them" arrives in time.
3. **One warm opening line for distress messages:** unpaid wages, a missing relative, already cheated. Add one example to the prompt and a test.
4. **A fee-change date is never a reason to act now:** state it once in the prompt (S06).
5. **The Tk 19,800 own-fees total includes the medical:** a one-line prompt or tool reminder (M03, M09).
6. **Then Phase 4:** run the same 30 conversations on the updated bot with the edit call switched off (about $1, since only the updated bot runs), and compare.

## Files

All under `passes/2026-12-18-answer-quality-review/phase-3/`:
- `bench.json`: the 30 conversations and their checks;
- `run.mjs`: the runner, with the spend cap;
- `metrics.mjs`, `checks.mjs`, `packets.mjs` and `tally.mjs`;
- `raw/`: every reply, both bots' logs, per-reply measurements and the mechanical checks;
- `grading/`: the brief, the blind packets, the four graders' scores, the key and the unblinded scores.
