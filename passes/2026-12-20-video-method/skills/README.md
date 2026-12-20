# Skills and training guide: video method pass

The method in `METHOD-videos.md` applied to `global/skills/doc.md`, 20 December 2026. No paid API; no subagents.

- `doc-before.md`: the guide before this pass (equal to `git show HEAD:global/skills/doc.md`).
- `make_claims.py` and `claims.csv`: one row per video fact in `global/skills/facts.csv` (every `yt-` row, 132), classified by hand in the script: person, who, kind, gain, seller evidence, story year, quote and second.
- `counts.tsv`: the two counted phrases. `before-after.md`: the 5 most telling changes.

## Claims

- By kind: 52 own, 12 saw, 31 heard, 31 opinion, 6 official.
- By gain: 69 none, 50 views, 11 sells, 2 contact. 35 people on 30 videos; 129 of the 132 facts are cited in the doc (TR0098, TR0105, TR0153 are not).
- Sellers named in the doc, each with saved evidence in `claims.csv`: the AC trainer in Electrician Knowledge's mock interview (staff of the training centre, SK0011), the person at Safe Scan Technical Training Centre, New Life Welding Training Center, Bhorosha Institute, As-Sunnah's institute staff. Global Welder Bangladesh is `views`: he only plans a centre; the doc says so. K Danger2 is `contact` (WhatsApp group). Asun Jiban Gori is `sells` (offers to arrange work, 4:30) but isn't cited in the doc.

## People counted

| Count id | People | Who |
|---|---|---|
| sk-saudi-pay-gap | 4 | AC duct fitter from Chandpur (own), Zakir (own), Pakistani pipe worker (his crew, saw), tile layer from Sakhipur (own monthly; his own helper, saw) |
| sk-saudi-trade-stories | 3 | Zakir, the AC duct fitter, the tile layer |

The old "Five workers" included Ariful Islam's general site rates (heard), now given as his view.

## Sentences changed

60 sentences in doc.md are not word for word in doc-before.md (script: split on sentence ends, compare against the whitespace-normalised old text). 13 new facts (SK0001 to SK0013): names, places and years of the people already cited, Hasan's free-visa figure, K Danger2's "guarantee", the trainer's seller evidence, Zakir's relative, and the Kumudini notice date.

## Person ids and aliases

Ids from the Saudi pass are reused (0z4BfjPfbzc-2477, oKcOmKEZyqM-1415, BDK9JGBMTJo-714e, J1JRrwbMUdY-ed8b, GH9JRuJtdck-9393, saudi-electric-work-presenter, channel-24-presenter, manik-miah-official-presenter, asun-jiban-gori-presenter) and from the jobs pass (naim-pordeshe-ami, 5min-jobcircular-presenter). Three aliases appended to `people-aliases.csv` for people the Saudi pass filed twice: J1JRrwbMUdY-3c8c -> J1JRrwbMUdY-ed8b (Mohammad Hasan), oKcOmKEZyqM-d25f -> oKcOmKEZyqM-1415 (Zakir), JeGw1xneORA-b965 -> naim-pordeshe-ami (Shahidul Islam Naim). None of the three aliased ids carried a count tag.

## Left open

- The Kumudini caregiver notice's closing date reads 2022 in our transcript and 2025 in YouTube's captions (SK0013 note); TR0191's note says 2022. The doc now says only that the date has passed.
- The tile-layer video's speaker labels are unreliable: the general tiling rates (TR0139, TR0140) are given as "he and the vlogger".
- Kinds and seller marks have not been checked by a second reader.
- `tools/video_counts.py` reports no problem with this pass's counts; it still exits 1 because other passes running now have tags not yet in their counts.tsv.
