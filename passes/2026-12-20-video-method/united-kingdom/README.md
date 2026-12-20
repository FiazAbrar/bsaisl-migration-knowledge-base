# United Kingdom videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/united-kingdom/doc.md`, 20 December 2026. No paid API.

- `make_claims.py` and `claims.csv`: 123 claims (the 110 draft rows, each read against its transcript, plus 13 rows for facts now cited: the two callers, Sajal's rent, Eka's tax line and the WV facts that aren't one draft row). `doc-before.md` is the old guide; `changed.txt` lists the changed lines; `counts.tsv` the counted phrases.
- New facts WV0001 to WV0021 (all from transcripts already in the guide's `sources/`; no new source registered).

## Claims, people, kinds, gains

25 people. Kinds: own 32, saw 3, heard 13, opinion 66, official 9. Gains: none for all but Basanta of Tripploy Study Abroad (`sells`: "WhatsApp us today for free counseling" in the description, and his own words at 23:17 that the firm claims a commission once the student enrols), UK Knowledge Guru and Tausif on MR Khan (`contact`: WhatsApp links only, no paid offer seen), and Selim on TV3 Bangla (`contact`: a caller booked an appointment with him, 0:32). Labels not given for want of saved words: Taj Solicitors "advertising in the show" (5dbW7RY7nv8), the "paid promotion" flags on Your Knowledge Buddy and TV3 Bangla (i7PP7oKWiuU). Person ids reused: `honest-migrant-narrator` (other-destinations), `tv3-bangla` (dalal-scams).

## Counts (from `tools/video_counts.py`)

- `uk-students` 3: Sajal, Onti, Eka (Nazmul dropped in the full check: he never says on which visa he came).
- `uk-students-findwork` 3: Onti (7 days), Eka (6 months), Nazmul (none after about two months). Sajal didn't say.
- `uk-students-fees-work` 2: Eka (family paid year one), Onti (husband's 65-70 hours).
- `uk-callers` 2: the two callers on nursing visas on TV3 Bangla, June 2026 (the woman on 6131; the man's code heard as 'টি ওয়ান', likely 6131).

Who is missing: anyone who paid for a care visa and tells it; anyone sent home; a farm worker; a student refused or left without a CAS; a student who paid the whole fee from part-time work alone. The guide says the first of these where it matters ("Nobody who paid tells their own story").

## Changed sentences

18 lines in the new doc.md (`changed.txt`). Changed: the opening line of What people who went say (counts, names, the one "not a sample" line), restaurants, study costs (Basanta named as a commission seller, his Greenwich case added), part-time work (counts, Sajal's rent, Onti's and Nazmul's details), the care-visa paragraph (Saim's line split from his cases; Shahan Ahmed Chowdhury named, with his reason), the marriage item (the woman's fuller story; a solicitor's cases), and attributions for The Honest Migrant (Step 1 for students), Shahzeb (Step 1 for workers) and Selim (the 60-day letter). Removed: the "Two sums" scenarios built on our guesses, and "What decides it" (our view). The official numbers in the sums (24% cap, Graduate visa £2,490, minimum wage, sponsor pay floors) and the surcharge refund stayed; the derived "£1,880 a month after tax" became the presenter's own figure (£25,000 leaves £1,793). Nothing else true was removed.

## Left open

- The 13 June and 17 June 2026 TV3 Bangla advisers may be one person (Selim); filed under two ids because the 13 June one isn't named.
- Onti's times are approximate (her transcript has no timestamps before 10:00), as YT0057 already noted.
- Kinds and gains were not checked by a second reader.

Fixed after the check (`check.md`, 20 December): S01 callers now "two people on nursing visas whose sponsors lost their licence", the man's code given as his own word (counts.tsv phrase changed); S03 Basanta's Tk 27-28 lakh is what to have ready if the whole fee is due, not "enough"; S15 the family-visa rule now rests on GOV.UK's cancellation guidance (WV0022, WV0023), Selim keeps only his switch-before-the-letter view, YT0076 dropped, and a Need to know line added; Selim's gain set to `contact`; UK0120 (people came to Saim) set to `own`; Eka introduced once; Sajal's £450 no longer "in all", his £76 phone added (WV0024).
