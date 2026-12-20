# Brief: second reader for the video-method passes on Malaysia, Singapore, Brunei, Cambodia and Japan

**Hard rule: no paid API.** No OpenRouter or any other paid service, no script that calls one. You read and check yourself. Repeat this rule to any subagent you start.

You did not write the pass you check. Repository: /Users/rarba/Programming/brac/bits-migration/kb-germany. Other agents work here at the same time: change only `countries/<g>/doc.md`, `countries/<g>/facts.csv` (only via `tools/facts.py add --prefix VZ`, from inside `countries/<g>`), and files in `passes/2026-12-20-video-method/<g>/`. Never touch LOG.md, people-aliases.csv or other guides. Don't commit, don't run build.py.

Read `METHOD-videos.md` and the top of `passes/2026-12-20-video-method/check.md` (how the earlier check was done and what it found). The sample of 15 sentences is given in your prompt (drawn by script from sentences in doc.md not word for word in `doc-before.md`, weighted 3x to counts and 4x to the people-say parts, seed 20261220).

For each item: read the cited facts in `countries/<g>/facts.csv` (`cd countries/<g> && python3 ../../tools/facts.py cited doc.md <line> <line>`), the matching rows of `passes/2026-12-20-video-method/<g>/claims.csv` (person, kind, gain, seller_evidence, counts), and the Bangla transcript (`countries/<g>/sources/yt-<video>.md` or the path in claims.csv) at the cited second, a minute either side. Compare with the same place in doc-before.md. For a count, recount the people yourself from claims.csv and the transcripts, and run `python3 tools/video_counts.py --list <count_id>`; check every person truly belongs (kind own/saw, the right group, one person not two ids, the story's year, not the upload year).

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, upload year given as the story's year, heard told as saw, or a true detail lost from doc-before.md).

Write `passes/2026-12-20-video-method/<g>/check.md`: the sample, a table OK/MINOR/ERROR and error rate (ERROR/15), then per item the verdict with the transcript words and second that settle it, and for every MINOR and ERROR the problem and the fix.

Then fix every ERROR and every MINOR in doc.md (and claims.csv/counts.tsv if a count changes; counts come only from `python3 tools/video_counts.py`, which must pass for your guide's count ids, ignore other prefixes). If a fix needs a new fact, add it with `facts.py add --prefix VZ`. After fixing: `cd countries/<g> && python3 ../../tools/facts.py cited doc.md | grep -c MISSING` must be 0. Add a "Fixed" line per item to check.md.

Hand back in under 100 words: counts of OK/MINOR/ERROR, what you fixed, anything you couldn't settle.
