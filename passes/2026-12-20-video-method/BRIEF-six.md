# Brief: apply the video method to one guide (Italy, Greece, United Kingdom, Canada, United States or South Korea)

**Hard rule: no paid API.** No OpenRouter or any other paid service, no script that calls one. You read, sort, check and write yourself. No web needed. If you start subagents, repeat this rule to them.

Repository: /Users/rarba/Programming/brac/bits-migration/kb-germany (branch germany-video-method). Other agents work in this folder at the same time. Change only: `countries/<guide>/doc.md`, `countries/<guide>/facts.csv` and `sources.csv`/`sources/` (only through `tools/facts.py` with prefix `WV`, plus copying transcripts in, see below), and files in `passes/2026-12-20-video-method/<guide>/`. Never touch LOG.md, any other guide, other pass folders, `people-aliases.csv` (tell the coordinator instead) or the tools. Don't commit. Don't build PDFs to keep.

## Read first

1. `CLAUDE.md` (format and citation rules of the guides).
2. `METHOD-videos.md`: three hard lines and the principles. Follow them.
3. The finished Saudi example: `passes/2026-12-20-video-method/saudi-arabia/` (README.md, the shape of `claims.csv` and `counts.tsv`, `before-after.md`), and `passes/2026-12-20-video-method/check.md` (the mistakes a checker found: mostly head counts done by hand, `heard` told as `saw`, upload year given as the story's year, seller labels dropped, one person under two ids, true details lost).
4. `tools/video_counts.py` (top of file): how counts are computed.

## Your input

`passes/2026-12-20-video-method/<guide>/claims-draft.csv`. Each row is `fact <id>` (a video fact the guide cites, with `doc_lines` = the doc.md lines that cite it) or `note <pack>:<line>` (a second-reading note from kb-harvest; it carries `note_kind`, `note_gain`, `note_when`, `note_doubt`; check them, don't trust them). `transcript` is the path of the transcript (guide `sources/yt-<id>.md`, or `passes/2026-12-17-jobs-study/roads/*/transcripts/<id>.md`). Who speaks in each video: `passes/2026-12-17-jobs-study/roads/*/videos.csv`, `findings.md`, `seller-signs.csv` (italy, greece, north-america, south-korea roads). `doc-before.md` in your pass folder is the old guide.

Person ids: if the same video already appears in `passes/2026-12-20-video-method/jobs/claims.csv` or `other-destinations/claims.csv`, reuse the person id used there for the same human.

## Step 1: claims.csv

For every draft row, open the transcript at `time_s` and read about a minute either side. Write `passes/2026-12-20-video-method/<guide>/claims.csv` (Python csv module) with columns:
`claim_id,video,channel,date,time_s,source,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,note,seller_evidence,counts`
- `person`: a stable id per human (not per channel or video). One person on two channels is one id. Unnamed different speakers get different ids.
- `who`: as the video shows him (role, place, year he went), not the channel name.
- `kind`: own / saw / heard / opinion / official (definitions in METHOD-videos.md). Split a row that mixes his own case with a general line.
- `gain`: sells / sells (customer) / contact / views / none. `sells` needs a paid offer seen: put the words and second, or the description text, in `seller_evidence`. A label with no saved words doesn't count.
- `when`: when the story happened, not the upload date. Empty if he doesn't say.
- `counts`: count ids (prefix `it-`, `gr-`, `uk-`, `ca-`, `us-`, `kr-`), `;`-separated, only on `own` or `saw` rows whose quote shows the person belongs in that count.
- AI-voiced, staged, scripted videos and reuploads: unusable for numbers; say so in `note`.

## Step 2: rewrite the guide

Edit `countries/<guide>/doc.md` directly.
- Touch every sentence that rests on video facts (all its citations are yt- facts, or a video is the only support for a general claim). Leave sentences resting on official or news sources alone.
- A case becomes one person's case: who (role, place, the year it happened), the channel and month, what happened.
- "Usually", "most", "many", "normal", "nobody", a usual price or wait, drawn from videos: give the count and what it rests on ("4 of the 6 cleaners on video who gave their pay ..."), counted people not videos. Every number of people you write must come from `python3 tools/video_counts.py` (run from the repo root): tag the rows, add a line per phrase to `passes/2026-12-20-video-method/<guide>/counts.tsv` (`count_id<TAB>doc<TAB>phrase`, `{n}` for the digits, `{w}`/`{W}` for the word), run the tool, and write the number it prints. Never count by hand. If there is no count and no official figure, make it one person's case.
- Opinions are said as that person's view. Our own advice drawn from one case goes.
- Sellers are named as sellers, where their words are used ("a man who runs X, which sells ..."), and a seller's fee or promise needs an independent source before it carries weight (hard line 1). No fee, cap, deadline or legal rule from a transcript alone (hard line 2).
- Never drop a true, useful detail; reword it. Never merge two people who disagree into one range.
- A "who is missing" line only where its absence could mislead a choice (e.g. "we found no one who went on a seasonal farm visa and got the permesso"). Say once in the guide that people on video are not a sample, where the guide's people-on-video part is; not in every section.
- Keep it a guide a worker can use, not a research log: no "source X says" narration beyond who said it, no method talk in the doc. Keep the format of CLAUDE.md: every sentence cited, no tables, English only, exact heading texts kept (other parts link to them), explain any new term at first use.
- Notes may be brought in when they add a real first-hand case, a count, or a detail a worker needs. To cite one, the transcript must be in the guide's `sources/`: if it is only under roads/, copy it to `countries/<guide>/sources/yt-<id>.md` and register it from inside the guide folder: `python3 ../../tools/facts.py source --name yt-<id> --publisher "<channel> (YouTube)" --title "<title from videos.csv>" --official no --page-date <YYYY-MM-DD>` (look at an existing yt- row in sources.csv for the shape; if facts.py needs a fetchlog row, add it the way existing yt- sources were added). Then `python3 ../../tools/facts.py add --prefix WV --name yt-<id> --claim "..." --quote "<exact words>" --page-date <date> --status unofficial --at <m:ss>` and cite the printed id.

## Step 3: check your own work

From the repo root: `python3 tools/video_counts.py` must show no PROBLEMS for your counts (other guides' problems, if any, aren't yours: report them). From the guide folder: `python3 ../../tools/build.py` must succeed, and `python3 ../../tools/facts.py cited doc.md | grep MISSING` must print nothing. Delete any .pdf the build makes.

## Step 4: trail and hand back

In `passes/2026-12-20-video-method/<guide>/`:
- `before-after.md`: the 5 most telling changes, Before / After verbatim, one line on why each.
- `README.md`, short: what was done; claims, people, kinds and gains; a list of the counts (people per road) with who is missing; changed sentences (changed, added, removed, and that nothing true was removed); anything left open.
- `changed.txt`: the line numbers in the new doc.md of every sentence you changed or added (one per line), for the checker.

Hand back under 120 words: sentences changed/added, people counted (per count id), anything unsettled, any person who should be merged with an id in another guide (for people-aliases.csv).
