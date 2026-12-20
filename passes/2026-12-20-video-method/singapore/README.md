# Singapore videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/singapore/doc.md`, 20 December 2026. No paid API.

- `make_draft.py`, `claims-draft.csv`: the guide's 43 video facts and 126 second-reading notes about Singapore (169 rows).
- `make_claims.py`, `claims.csv`: 186 claims (the 169, plus 17 suffix rows for the new facts VY0001 to VY0032), 35 people. Kinds: 74 opinion, 54 own, 31 heard, 21 official, 6 saw. Gain: 4 `sells` with saved words (Healing Heart, Nazmul The Great, the Shah Paran training centre owner), 20 `views`; the old "sells work visas" label on Travel With Rubel and "paid help" on Business In Singapore had no offer words in the transcripts and were dropped.
- `counts.tsv`: the Singapore building-worker counts reuse the jobs guide's ids (`jobs-sg-told`, `-cost`, `-start`, `-senthome`, `-tested`) with the same people ids; one new count, `sg-supply`.
- `changed.tsv`, `before-after.md`, `doc-before.md`.

## First-hand people counted

| Group | People | Who is missing |
|---|---|---|
| Singapore stories (jobs-sg-told) | 9: Tuhin, the man tested in 2014, the steel fixer, the man from Rajbari, Shakil, Nuruzzaman, Ripon, Misir Ali, Technical Tauhid's brother | women; anyone who failed the test and lost the money; anyone refused an IPA |
| Said what they paid | 3 (Tk 10 lakh in 2014, Tk 9.5 lakh about 2023, Tk 10 lakh in 2024) | anyone tested in Bangladesh after 2014 who gave a price |
| Gave a starting pay | 4 (S$18 a day; S$16 + S$2; S$22 a day; S$650 a month on an IPA) | |
| Said plainly they were at a supply company | 2 (Tuhin, steel fixer); the man from Rajbari left out, his recording is unclear on who said "supply" | |
| Sent home | 1 (Nuruzzaman, after year one) | anyone sent home for good |
| Tested in Bangladesh | 2 | |

## Left open

- `jobs-sg-start` mixes bases: Tauhid's brother is a `saw` row for the basic printed on an IPA before he went, not pay received, and Tuhin's is S$16 plus a S$2 allowance. The Singapore guide says "not all on the same basis" and names each; the jobs guide's count was left as it is (check.md, S08).
- `jobs-sg-tested` counts Tuhin from "I first came through a training centre"; he doesn't say in so many words that he passed the test in Bangladesh.
- One person under two ids in the jobs claims: `tauhid-brother-singapore-2026` / `tauhid-brother-singapore-ipa`, and `misir-ali-returnee-singapore` / `misir-ali-singapore-returnee`; Nazmul The Great is `nazmul-great` (dalal-scams, used here), `nazmul-presenter` and `nazmul-the-great` (other-destinations). Not added to people-aliases.csv.
- Kinds were checked against the transcripts for every row the guide cites or counts; the other notes' kinds were checked from the draft's quote and who line only.
- Siraj's "once the new IPA is approved the old company can do nothing to you" stays as his words; no MOM page found saying so.
