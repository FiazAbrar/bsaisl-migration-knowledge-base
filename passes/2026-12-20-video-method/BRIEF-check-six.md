# Brief: second reader for one guide's video-method rewrite

**Hard rule: no paid API.** No OpenRouter or any other paid service, no script that calls one. You read and check yourself. No web needed.

Repository: /Users/rarba/Programming/brac/bits-migration/kb-germany. You did not write this pass; read it fresh. **Change nothing** except your own output file `passes/2026-12-20-video-method/<guide>/check.md`. Don't commit.

## Read first

`METHOD-videos.md` (three hard lines, principles), and `passes/2026-12-20-video-method/check.md` (an earlier check: its verdict shape and the mistakes it found: hand counts wrong, `heard` told as `saw`, upload year given as the story's year, seller labels dropped, one person under two ids, true details lost, a pay figure on a different basis).

## What to check

`passes/2026-12-20-video-method/<guide>/sample.md`: 15 changed or new sentences of `countries/<guide>/doc.md`, drawn weighted to counts. For each item:
1. Find the sentence in doc.md (line given) and its cited ids in `countries/<guide>/facts.csv` (claim, quote, saved_file, url with `t=` second).
2. Read the transcript at that second, a minute either side: `countries/<guide>/sources/yt-<id>.md` (or `passes/2026-12-17-jobs-study/roads/*/transcripts/<id>.md`). Official or news citations: check against the saved source.
3. Read the matching rows of `passes/2026-12-20-video-method/<guide>/claims.csv` (person id, kind, gain, when, counts). For any count of people, recount the distinct people yourself from the tagged rows (`python3 tools/video_counts.py --list <count_id>` from the repo root lists them) and check each one against the transcript: is he really in that group, on his own (`own`/`saw`) word? Is anyone missing who should be in it?
4. Compare with the old text (`passes/2026-12-20-video-method/<guide>/doc-before.md`): was a true, useful detail lost (a who, where, when, sum, seller label)?
5. Check the method: the story's year (not the upload year), seller named as seller where his words are used (with saved evidence), no fee or legal rule from a transcript alone, opinion told as opinion, heard not told as seen, no merged range neither person said.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, a fee or rule from a transcript alone, or a true detail lost). For every MINOR and ERROR give the problem with the transcript words and second, and the exact replacement text (and any claims.csv / counts.tsv change).

Also note, briefly, anything outside the sample you trip over that is clearly wrong.

## Output

`passes/2026-12-20-video-method/<guide>/check.md`: a header line "N OK, N MINOR, N ERROR; error rate N/15", how you checked, then one entry per item (**S01 OK.** ... in the shape of the earlier check.md). Hand back under 80 words: the counts of verdicts and the ERROR items in one line each.
