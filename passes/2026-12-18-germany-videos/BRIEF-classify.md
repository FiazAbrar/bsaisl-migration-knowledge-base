# Brief: classify every video claim about Germany

**Hard rule: no paid API.** No OpenRouter or any other paid service, no script that calls one. You read, sort, check and write yourself. If you start subagents, repeat this rule to them.

Repository: /Users/rarba/Programming/brac/bits-migration/kb-germany (read only, except your one output file).

## Input

`passes/2026-12-18-germany-videos/claims-draft.csv`: 350 claims from YouTube videos by Bangladeshis about Germany. Each row: claim_id, video, channel, date (upload date), speaker (may be empty), time_s (seconds into the video), source (a fact id in countries/germany/facts.csv or a note), claim (plain English), quote (Bangla, from the transcript). You get only the rows of the channels named in your task.

Transcripts: `passes/2026-12-17-jobs-study/roads/germany/transcripts/<video>.md` (also `countries/germany/sources/yt-<video>.md`). Video list with who speaks: `passes/2026-12-17-jobs-study/roads/germany/videos.csv`. Earlier summary: `passes/2026-12-17-jobs-study/roads/germany/findings.md`.

For every claim, open the transcript at time_s and read about a minute either side. Do not classify from the claim text alone.

## Output

Write `passes/2026-12-18-germany-videos/classified-<letter>.csv` with the input columns plus these, one row per input row, same claim_id, nothing dropped:

- `speaker`: fill or correct from what the video shows (role, city, year came, sex if shown, name if the video gives it). Never guess. The channel owner is not always the speaker.
- `person`: a short stable id for the human speaking, e.g. `rokon-masters-2026`, the same across all his videos and channels, so one person counts once. Interviewer and interviewee are different people.
- `kind`: `own` (happened to the speaker), `saw` (he saw it happen to others at first hand), `heard` (hearsay: what others told him, "many people say"), `opinion` (judgement, advice, prediction, a sweeping line like "nobody gets IT jobs"), `official` (he reads out or shows a rule, an official page or paper). A sweeping line that rests on his own case is `opinion`; say in `note` what his own case is. A how-to based on what he did himself is `own`.
- `gain`: what the speaker gets if believed, as the video or its channel shows it: `sells` (visas, courses, agency work, a paid service; also a WhatsApp number, "contact me", sponsored, staged or AI-voiced content, a reupload), `views` (earns from views only), `none` (nothing visible, e.g. an interviewee not selling). Add in `note` what is sold.
- `when`: when the thing happened if said (a year, "last month", "2025 intake"), not the upload date. Empty if not said.
- `repeats`: `yes` when he repeats someone else's claim (a broker's pitch, an advert, a rumour, another YouTuber), even to mock it; say whose in `note`.
- `road`: one of `training` (Ausbildung, paid vocational training), `study`, `jobseeker` (Opportunity Card / Chancenkarte, job-seeker visa), `skilled` (skilled-worker or IT work visa, Blue Card, job market in general), `nursing` (nursing and care, incl. nursing training), `seasonal`, `sidejob` (student and trainee part-time jobs, delivery, mini-jobs), `asylum` (asylum, irregular stay, deportation), `family` (spouse and family reunion), `scam` (fake visas or offers), `general` (cost of living, tax, life, other).
- `outcome`: for `own` claims that say how the person's road ended or stands: `got visa`, `got place`, `got job`, `working`, `waiting`, `refused`, `quit`, `deported`, `no job yet`, or empty.
- `paid_bdt`: for `own` claims of a total cost to come, the amount in taka as said (state basis in note: blocked money in or out). Else empty.
- `wait`: for `own` claims of how long something took (visa, job, place), the time as said. Else empty.
- `check_item`: if the claim states something an official source can confirm or refute (a fee, an amount, a rule, a deadline, a requirement, a processing step, a legal limit), name it in a few words ("blocked amount 2026", "student work limit 140 days"). Else empty.
- `official_fact`: for a check_item, the id of the matching official fact in `countries/germany/facts.csv` (rows whose source_type is official; search claims and quotes with grep). Empty if none.
- `verdict`: for a check_item with an official fact: `right`, `wrong` or `out of date` (right when he said it or for the year he speaks of, not now). `no official fact` if none found. Compare on the same basis: same year, same unit, before or after tax, per month or per year.
- `doubt`: anything that weakens the claim: garbled audio, lakh or thousand unclear, gross or net unclear, a group's "we", staged look, numbers that don't add up.
- `note`: short, plain.

Write the CSV with Python's csv module (UTF-8, all fields quoted as needed). Then hand back: the file path, counts by kind, by gain and by verdict, and the five most important things you noticed (contradictions within one person, sellers whose facts are wrong, the same person under two names).
