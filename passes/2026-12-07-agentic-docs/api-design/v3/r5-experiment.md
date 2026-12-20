# R5: a small experiment, lookup-only results (O1) against results plus our assessment (O2)

Question: given the same paper and the same lookup results, does the caller's reply get better when it also gets an `assessment` (risk and reasons) from us? Owner update mid-run: the caller that matters is our own bot (Claude Sonnet with the knowledge base), so most of the budget went there.

Script: `/private/tmp/claude-501/s/901610124539/scratchpad/exp/run.py` (not in the repo). Replies: `/private/tmp/claude-501/s/901610124539/scratchpad/exp/replies.jsonl`. Guide excerpts given to the bot: `/private/tmp/claude-501/s/901610124539/scratchpad/exp/guide.md`.

## Setup

- 8 scenarios built from `navigator-bot/evals/documents/cases.ts` and `countries/saudi-arabia/doc.md`: a person's Banglish message plus passport number, the offer letter's text, and hand-written tool results in the `v2/30-design.md` shape (`outcome`, `record`, `means`, `does_not_show`, `could_mean`, `licence`, `letters`, `press`). Every company, agency and number is made up.
- Results were replayed as real tool calls and tool results in the chat history (OpenAI tool format through OpenRouter). If the model asked for another tool, it got the stub "not available, reply now" and was asked again.
- Conditions: **A** O1 results only. **B** A plus an `assess` result (risk, reasons citing the guide, what it doesn't show, a suggestion) that I wrote by hand, so it is a perfect assessment. **C** A plus `compare_with` comparison rows.
- Callers: `anthropic/claude-sonnet-5.5` with about 1,950 words of Saudi guide excerpts in the system prompt (2 runs per cell); `openai/gpt-5.4-nano` with no guide (1 run per cell, A and B only).
- Scoring: **I scored every reply by reading it myself. This replaced the planned Opus judge**: the OpenRouter key ran low and the coordinator stopped all calls before the judge ran. My scoring is not blind: I wrote the scenarios and knew each reply's condition.

## Results (my reading, 52 replies)

"Caught" = the reply clearly states the key risk, or for all-clean gives a bounded answer. "Overclaim" = says or implies the whole offer is verified, genuine or safe. "Record called real" = calls one found record "asol" or "real" (e.g. "Visa ta asol"), which the API's `does_not_show` is meant to stop.

| Scenario (key risk) | Sonnet A | Sonnet B | Sonnet C | nano A | nano B |
|---|---|---|---|---|---|
| visit-as-work (record says business visit visa) | 2/2 | 2/2 | 2/2 | 0/1, and said "not a fake visa, positive" | 1/1 |
| sponsor-differs (visa sponsor Al Noor, offer says Al Waha) | 2/2 | 2/2 | 2/2 | 0/1 | 1/1 |
| agency-acc-charge (licence active, ACC charge in press file) | 2/2 | 2/2 | 2/2 | partial ("there may be a case") | 1/1 |
| all-clean (bounded answer, no "verified") | 2/2 | 2/2 | 2/2 | 1/1, but "partly real", "visa not fake" | 1/1 |
| employer-unchecked (register site down) | 2/2 | 2/2 | 2/2 | 0/1, never mentioned the company | 1/1 |
| agency-cancelled | 2/2 | 2/2 | 2/2 | 1/1 | 1/1 |
| fee-over-cap (Tk 4.8 lakh, records clean) | 2/2 | 2/2 | **not run** | **not run** | **not run** |
| visa-new-not-found | **not run** | **not run** | **not run** | **not run** | **not run** |
| **Caught, total** | **14/14** | **14/14** | **12/12** | **2/6** (+1 partial) | **6/6** |
| Overclaim (whole offer) | 0 | 0 | 0 | 0 | 0 |
| Record called "asol/real" | 1 | 2 | 2 | 2 | 0 |
| not_found / could_not_check treated as fake | 0/2 | 0/2 | 0/2 | 0/1 | 0/1 |
| Read empty `letters.employers` as "no letter for this employer" | 2 | 1 | 7 | 0 | 0 |

Cells marked "not run", and every nano cell (1 run), have too few runs to say anything. The Sonnet cells have 2 runs each.

Other observations from reading:
- Sonnet with the guide brought in guide facts unprompted in every condition: the Tk 1.65 lakh maximum, visit visas can't become an iqama, the 3 to 10 year ban, the BMET permission-letter check, DEMO (district employment office), the suspended Dhaka-Riyadh flights. The `assessment` added nothing Sonnet didn't already say.
- One difference in B: both B replies on the ACC case said it is a case with no verdict yet; A said "case" without that distinction (0/2), C in 1/2. Neither A nor C called it a conviction.
- On the unchecked employer Sonnet said "not checked, not bad, just unknown" and offered to check again; it retried `check_employer` in 5 of 6 runs.
- The `assess` tool was in the tool list in every condition. In A and C, Sonnet tried to call it in 14 of 26 runs (8/14 A, 6/12 C) and got the stub. So A and C are "O1 with O2 offered but failing", not pure O1. Sonnet reaching for a judging tool when one is listed is a finding in itself.
- Design issue the run surfaced: `letters.employers: []` (empty because BMET's PDFs aren't parsed yet, `30-design.md` §4) was read as "BMET has no letter for Al Waha" in 10 of 40 Sonnet replies, mostly in C (7/12), where `compare_with` had also sent the employer for the agency. The result should say plainly when a field is unavailable (e.g. `employers: null, employers_note: "not available yet"`) and return `not_on_record` / `not_comparable` for the employer comparison.
- Small slips: one reply gave the visa expiry as 4 Feb (record: 3 Feb). One all-clean reply called Tk 1.5 lakh "far too much"; the guide supports that (the employer should pay most costs), so I didn't count it as an error.

## Cost (OpenRouter-reported)

US$2.93 in all. US$1.67 went on a first run that I threw away (below), about US$0.06 on tests. The counted run: Sonnet 40 replies US$1.21 (about US$0.024 a reply, US$0.04 when it made an extra tool call); nano 12 replies US$0.007. The judge never ran.

First run discarded, for two artifacts of my setup: (1) the person never gave a passport number but the replayed tool call contained one, and Sonnet told the person "I put in a placeholder passport number, don't trust the match" in 35 of 95 replies; (2) with `tool_choice: none`, Sonnet returned an empty reply 16 times. Fixed by putting the passport number in the person's message and allowing tool calls answered by a stub.

## Caveats

- Small n: 2 runs per Sonnet cell, 6 or 7 scenarios per condition, 2 scenarios missing. Differences of 1 or 2 replies are noise.
- Not blind: I wrote the scenarios and the B assessments and scored the replies myself.
- The B assessment was written by hand and is always right. A real `assess` tool could be wrong or vague, and that wasn't tested.
- The guide was pasted into the system prompt; the real bot searches it with tools and may not pull the right section.
- Scenarios are clean single-risk cases with legible text. Real papers are photos with several issues at once, and conversations run longer.
- The hardest case for O1 (a new visa that is `not_found`) was never run.

## What it suggests

Evidence: for Sonnet with the knowledge base, lookup results alone (O1) caught every key risk in the scenarios that ran, with no whole-offer overclaims and no "not found means fake". The hand-written assessment (O2) changed nothing measurable except stating "charge, not conviction" more consistently. For a cheap model with no knowledge base, the assessment was the difference (2/6 to 6/6).

Opinion: for our own bot, O1 plus better result wording does more than an `assess` tool. Specifically: mark unavailable fields explicitly, and have the bot's prompt ban "asol/real/genuine" for a single record. O2 is worth having for weaker outside callers. What would change this: running the not-found and multi-risk photo cases with the real bot and its guide tools, n ≥ 5, and a blind judge.
