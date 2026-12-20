# Brief: weigh the video claims in the Other destinations guide, for your countries

**Hard rule: no paid API.** No OpenRouter or any other paid service, no script that calls one. You read, sort, check and write yourself. No web needed. If you start subagents, repeat this rule to them.

Repository: /Users/rarba/Programming/brac/bits-migration/kb-germany (branch germany-video-method). Other agents work on other countries of the same guide at the same time. **Never edit `global/other-destinations/doc.md`**, LOG.md, README.md or anything outside your own output files. Don't commit. The only shared file you may change is `global/other-destinations/facts.csv`, and only through `tools/facts.py add` with your own prefix.

## Read first

1. `CLAUDE.md` (format and citation rules of the guides).
2. `METHOD-videos.md`: the rules. Follow them exactly.
3. `passes/2026-12-18-germany-videos/before-after.md` and `README.md` there: the worked example on Germany. Look at a few rows of `passes/2026-12-18-germany-videos/claims.csv` and `creators.csv` for the shape.

## Your input

`passes/2026-12-20-video-method/other-destinations/claims-draft.csv`, the rows whose `group` is your letter. Each row is either `fact <id>` (a video fact in `global/other-destinations/facts.csv` that the guide cites) or `note <pack>:<line>` (a note from the second reading, `/Users/rarba/Programming/brac/bits-migration/kb-harvest/passes/2026-12-17-jobs-study/harvest/notes/<pack>.ok.jsonl`, read only; it already carries `note_kind`, `note_gain`, `note_when`, `note_doubt`; check them, don't trust them blindly). Transcripts: `global/other-destinations/sources/yt-<video>.md` (every video is there). Who speaks in each video: `passes/2026-12-17-jobs-study/roads/*/videos.csv` and `findings.md` there.

Your countries' sections in the guide: `global/other-destinations/doc.md`, each from its `## Country` line to the line before the next `## `. The full old text is also in `passes/2026-12-20-video-method/other-destinations/doc-before.md`.

## Step 1: classify (claims)

For every row, open the transcript at `time_s` and read about a minute either side. Write `passes/2026-12-20-video-method/other-destinations/classified-<letter>.csv` with the input columns plus: `speaker` (role, city, year came, name only if the video gives it; the channel owner is not always the speaker), `person` (stable id per human, same across videos and channels), `kind` (own, saw, heard, opinion, official), `gain` (sells, views, none; say what is sold in `note`), `when` (when it happened, not upload date), `repeats` (yes/empty), `outcome`, `paid_bdt`, `wait`, `check_item`, `official_fact` (id of an official fact in `global/other-destinations/facts.csv`, source_type official*, found with grep), `verdict` (right, wrong, out of date, no official fact), `doubt`, `note`. Definitions are exactly those in `passes/2026-12-18-germany-videos/BRIEF-classify.md`. One row per input row, same claim_id, nothing dropped. Write with Python's csv module.

## Step 2: track records

`passes/2026-12-20-video-method/other-destinations/creators-<letter>.csv`, same columns as the Germany `creators.csv`, for each channel your sentences lean on: people, claims, counts by kind, checked/right/wrong/out of date, what it sells, opinion share, trust (high, medium, low, or "no score" under three checkable claims), reason.

## Step 3: rewrite your countries' sections

Write the new text of your countries' sections, complete (unchanged lines too), each starting with its `## Country` line, in the order they stand in the guide, to `passes/2026-12-20-video-method/other-destinations/sections-<letter>.md`. The coordinator splices it into doc.md; keep every heading text exactly as it is (other parts of the guide link to them), and add headings only if truly needed.

Rules (METHOD-videos.md sections 2 to 7):
- Touch every sentence whose citations are all video facts, and every sentence where a video is the only support for a general claim. Leave sentences resting on official or news sources alone.
- A case becomes one person's case: who (role, city, year he went), the channel and month, what happened.
- A general claim ("most", "many", "normal", "expect", a usual price or wait, "nobody") becomes the pattern with its count and denominator ("2 of the 3 workers on video who said what they paid..."), only when at least three people from at least two channels with no shared seller agree, or an official number backs it; otherwise it becomes one person's case or goes.
- An opinion is said as one person's view, or left out. Our own advice drawn from one case goes.
- A seller is named as a seller ("a man who runs X and sells visas"). A low-trust channel is never the only source for a sentence except as an example of what is being claimed, set against the rule.
- Many countries here rest on one or two people. Where a country (or a road in it) rests on one or two people, say so plainly once in that country's part, e.g. "Everything we know first-hand about work in Fiji comes from two men on video: ...". Say who is missing (women, people refused, people who went home, etc.) once per country where there are first-hand accounts.
- Nothing true is removed: reword, don't drop a true detail. Disagreement stays visible, never averaged.
- Use the notes too: a note that adds a real first-hand case, a count, or a detail a migrant needs may be added. To cite a note, add it as a fact from inside `global/other-destinations`: `python3 ../../tools/facts.py add --prefix <your prefix> --name yt-<video> --claim "..." --quote "<the note's q, copied exactly>" --page-date <video date YYYY-MM-DD> --status unofficial --at <m:ss>`. The quote must stand in the transcript (the tool checks). Cite the printed id.
- Keep the guide's format: short dense paragraphs, every sentence cited, `[Nn]`-style ids in square brackets as the guide already does, no tables, no conclusions or advice of our own, English only, "people"/"workers", never "beneficiaries". Explain any new term at first use. Keep cross-references with exact heading text.
- Every id you cite must exist in `global/other-destinations/facts.csv`. Check with `python3 ../../tools/facts.py cited <file>` won't work on your sections file in another folder, so check with a small script that every `[A-Z]{1,2}\d{4}` id in your sections file is in facts.csv.

## Step 4: hand back

Write `passes/2026-12-20-video-method/other-destinations/changes-<letter>.md`: how many sentences you changed, added and removed (and that nothing true was removed); the countries or roads that rest on one or two people, with who; counts by kind and gain; the 3 most telling before/after pairs (Before / After, verbatim); anything you noticed (a seller with wrong facts, one person under two names, contradictions). Then hand back a short report (under 150 words) with the file paths.

## Update 20 Dec

METHOD-videos.md was revised after a fresh check of the Germany trial (trust per person not per channel; "sells" needs a paid offer seen and saved as words and second or description text; verdicts may be partly right, against the law or can't settle; counts give denominators; summaries keep the year). It overrides anything above.
