# Brief: weigh the video claims in one part of the jobs guide, then rewrite that part

**Hard rule: no paid API.** No OpenRouter or any other paid service, no script that calls one. You read, sort, check and write yourself. Don't start subagents.

Repository: /Users/rarba/Programming/brac/bits-migration/kb-germany (branch germany-video-method). Other agents work here at the same time. You may write only: your files in `passes/2026-12-20-video-method/jobs/` (named with your letter X below) and new rows in `global/jobs/facts.csv` through `tools/facts.py add` with your own prefix. Don't edit `global/jobs/doc.md`, LOG.md, README.md or anything else. Don't commit.

## Read first

1. `CLAUDE.md` (format, citation and quality rules of the guides).
2. `METHOD-videos.md` (the rules for using videos: this is what you apply).
3. `passes/2026-12-18-germany-videos/before-after.md` (the worked example on Germany: copy its tone).
4. Your lines of `global/jobs/doc.md` (given in your task). `passes/2026-12-20-video-method/jobs/doc-before.md` is the same text, frozen.

## Step 1: classify (classified-X.csv)

Input: `passes/2026-12-20-video-method/jobs/input-X.csv`. Each row is a claim from a video: either a fact already cited in the guide (`source` = `fact <id>`, in `global/jobs/facts.csv`) or a note from a second reading of the transcript (`source` = `note pack:line`; its `nkind`, `ngain`, `when`, `speaker` were already marked by that reader: check them, don't trust blindly). Transcripts: `global/jobs/sources/yt-<video>.md` (lines start with [m:ss]). Video lists with who speaks: `passes/2026-12-17-jobs-study/roads/*/videos.csv`.

Read each video's transcript (once per video, not once per claim) and write `classified-X.csv`: the input columns plus

- `speaker`: role, place, year came, sex and name only if the video shows them. The channel owner is not always the speaker.
- `person`: a stable short id per human (`sajib-riyadh-filmer`), the same across all his videos and channels and across facts and notes, so one person counts once. Interviewer and interviewee are different people.
- `kind`: own, saw, heard, opinion, official (definitions in METHOD-videos.md section 1). A sweeping line resting on his own case is opinion.
- `gain`: sells, views, none (seller signs in METHOD-videos.md; WhatsApp number or "contact me" in the transcript or title counts; staged, AI-voiced or reuploaded = sells/unusable, say so in doubt).
- `when`: when it happened if said, not the upload date.
- `repeats`: yes if he repeats a broker's pitch, an advert, a rumour or another YouTuber.
- `outcome` (own claims only): how his road ended or stands: working, paid, not paid, no job, quit, sent home, jailed, waiting, ran away, or empty.
- `paid_bdt`, `pay`, `wait`: for own claims, what he paid to come (taka), what he earns (amount, currency, per month, before or after food, with or without overtime, as said), how long something took. Else empty.
- `check_item`, `official_fact`, `verdict`: if the claim states something an official source can settle (a fee, a rule, a wage floor, a law), name it, find the official fact (`global/jobs/facts.csv` rows with source_type official, and `countries/<country>/facts.csv`; grep), and give right, wrong, out of date or no official fact.
- `doubt`, `note`: short and plain.

Write it with Python's csv module, one row per input row, same claim_id, nothing dropped.

## Step 2: track records (creators-X.csv)

One row per channel in your input: channel, people (ids), claims, own, saw, heard, opinion, official, checked, right, wrong, out_of_date, sells (what, or "nothing seen"), opinion_share, trust (high, medium, low, or "no score" under three checked claims), reason (one or two sentences with the counts, as in `passes/2026-12-18-germany-videos/creators.csv`).

## Step 3: rewrite your lines (rewrite-X.md)

Rewrite each of your line ranges by the method:

- A case becomes one person's case with who, where, when: role, city or country, the year he went or the story's year, the channel and month, what happened. Keep every true detail; reword, don't drop.
- A general claim ("most", "many", "usually", "expect", a "normal" price or wait, "nobody") becomes the pattern with its count and denominator ("3 of the 5 cleaners on video who gave their pay got SR 1,000 to 1,200"), counting only own and saw accounts, one per person, from at least three people on at least two channels with no shared seller, or an official number; otherwise it becomes one person's view, said as such, or goes.
- An opinion is said as one person's view, with what he sells if he sells, or left out. Our own advice or conclusions drawn from cases go.
- A seller is named as a seller ("the man who runs X, a channel that advertises Saudi visas"). A low-trust channel is never the only source for a sentence except as an example of what is being claimed, set against the rule.
- Out-of-date accounts carry their year.
- For each job part with at least three first-hand people (own or saw), add a short **What people who went found** (a bold lead-in label paragraph or a short H4 if the part already has H4s; keep heading depth within H4): how many people, the counts that matter (paid, earned, got the promised job or not, paid on time, still there), what separated those who did well, the official number beside it (OEP clearances or a legal minimum wage already cited in the guide), and who is missing (women, people sent home, people who did fine and didn't film...). Every sentence cites the facts of each person counted.
- Use the notes: they add first-hand accounts and strengthen counts. To cite a note, add it as a fact first, from `global/jobs`:
  `python3 ../../tools/facts.py add --prefix <your prefix> --name yt-<video> --claim "<plain English, who said it>" --quote "<5 to 25 words copied exactly from sources/yt-<video>.md>" --page-date <the video's date from sources.csv, YYYY-MM-DD> --status unofficial --at <m:ss>`
  It prints the id to cite. If the quote check fails, copy the words again from the transcript file (the note's `quote` usually works).
- Keep the guide's format and rules (CLAUDE.md): every sentence cited with fact ids in brackets like [JL0004] or [VA0003], explanations in prose, lists for scannable items, no tables, no own advice, plain short sentences, cross-references by exact heading text, terms explained at first use. Keep headings exactly as they are (other guides and the bot link to them). Keep the guide's existing official facts and numbers where they are.
- Don't lengthen for its own sake: counts replace vague words; they don't add paragraphs of method talk. Don't write about "the method" or "videos we classified" in the guide.

Write `rewrite-X.md` as blocks, one per line range, exactly:

    <<<LINES 22-81>>>
    (the complete new text for those lines, headings included)

Each block replaces the whole range, so include everything you keep. Check every fact id you cite exists in `global/jobs/facts.csv` (`grep -c`).

## Step 4: hand back (in your final message, and in `summary-X.md`)

- How many sentences you changed, per part.
- Per job part: how many first-hand people you could count (and how many of them sell something).
- The 3 most telling before/after pairs (short excerpts, as in the Germany before-after.md).
- Contradictions within one person, sellers whose facts were wrong, the same person under two names.

## Update (20 Dec): METHOD-videos.md changed, re-read it and apply

- `gain` now: `sells` only when a paid offer is seen (price, course or service on offer, "enrol on WhatsApp", sponsored, staff of a school or agency); `sells (customer)` for someone who bought from the channel filming him; `contact` when he only invites messages; `views`; `none`. Put the seller evidence in a column `gain_evidence`: the words and [m:ss] from the transcript, or the description text saved with it. No saved evidence, no seller mark.
- `heard` also covers a general fact given without a source. A forecast about his own future is opinion. A claim mixing his own case with a general rate is split into two rows (claim_id with a suffix, e.g. C0123b).
- Verdicts: right, partly right, wrong, out of date, against the law, against official advice, can't settle (not counted).
- creators-X.csv is per **person**, not per channel (host and guests apart): columns person, channels, claims, own, saw, heard, opinion, official, checked, right, partly_right, wrong, out_of_date, against_law, sells (what, with evidence), trust, reason. Fewer than three checkable claims: no score. No own case is not low by itself. Low = wrong on checked facts, or sells the very step the claim is about.
- In the doc: every count gives its denominator, also inside one road ("three of the six said how long it took"); summaries keep the year the thing happened, not only the upload month. A seller's customer's case is told as one customer's case, never the only source for a pattern.
