# Lebanon videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/lebanon/doc.md`, 20 December 2026. No paid API.

- `claims-draft.csv`: the guide's 31 video facts and the second-reading notes about Lebanon (given).
- `make_claims.py` and `claims.csv`: 55 claims, classified by hand in the script (person, kind, gain, when, counts), each read against its transcript at the second. Kept: every cited fact, the notes turned into facts, and notes that bear on a sentence. Dropped: Bd24lb (L0001-L0003), Jamuna TV 2024 (L0011), Ruby Akter and the 2022 report lines not used (L0013, L0014, L0016, L0017), News24's demand line (L0031), Miraj's contract advice (L0022, L0023), RafiKings on visit visas (L0058), Nazmul The Great's Romania advert (L0032, a seller; nothing in the guide rests on it) and the Oxfam film about a Sri Lankan woman (L0033).
- Facts added: VL0001 to VL0020. Two transcripts copied into the guide's `sources/` and registered: `yt-lOgYcTJI6qo` (GAATW, 2012) and `yt-30Ohuddcexw` (Somoy TV, 2017).
- `doc-before.md`, `before-after.md`: the guide before, and the 5 most telling changes. 34 sentences in the guide are new or changed, all in "What people who went say".

## First-hand people counted

Counts come from `tools/video_counts.py` (tags in the `counts` column of `claims.csv`, phrases in `counts.tsv`). No other guide counts people in Lebanon, so no jobs-* or od-* id was reused.

| Group | People | Who is missing |
|---|---|---|
| Women who told their own story of live-in house work (`lb-house-women`) | 3: Ranu (2007 to 2008), the GAATW woman (about 2011), Fatema Begum (before 2017); all home, all 3 beaten (`lb-house-women-beaten`), 2 could not phone for help freely (`lb-house-women-phone`) | any woman who went after 2017; any woman still working there on a live-in contract; any woman who did fine |
| Men | not counted: only Miraj speaks of his own case (came on a "free visa"), and neither he nor the RafiKings presenter gives his own pay | any man on a company visa with his own pay and cost |

## Left open

- The GAATW film "I AM A MIGRANT" (jUOa4H_e33k, `gaatw-2012-woman-1` in the jobs table) has a woman who names Lebanon, but the film cuts between several women, so her lines can't be tied to her. She is not counted.
- Seller labels: no seller evidence was found for RafiKings (he says at 1:22 that he gives no one visas) or Miras official; both are `views`. Video descriptions were not saved, so this rests on the transcripts only.
- The NEWS24 worker on US$400 to 500 (YT0017) is not shown to be a woman in the transcript; the guide says "a worker".
- The worked sum for a man on US$350 (with "our guess" for small costs) was kept; it now says the US$350 comes from the two video makers.
- Kinds and counts were not checked by a second reader; METHOD asks for that before the pass merges.
