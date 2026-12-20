# Oman videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/oman/doc.md`, 20 December 2026. No paid API.

- `claims-draft.csv`: 87 video facts in the guide and 155 second-reading notes, from `_gulf5/make_draft.py`. 62 of the notes are about Romania, not Oman (the keyword "oman" matches "Romania"); they were dropped.
- `make_claims.py` and `claims.csv`: 98 rows: every video fact the guide cites (classified by hand in the script, each read against its transcript at the second) and 8 notes that bear on a sentence or carry seller evidence.
- `counts.tsv`: where each count appears in the guide. No Jobs-guide count covers an Oman group, so all ids are new (`om-`). Person ids reused from other passes: `voicetak-oman-worker` and `gafargaon-cleaner-kuwait` (jobs), `oman-three` (dalal-scams).
- New facts VO0001 to VO0023 in `countries/oman/facts.csv`; transcripts for lE3Ep5eSx3k (DBC News), OjvF0RLPM9s (Monir Mirza Eid) and IeCUtAXZc_M (Jamuna TV) copied into `countries/oman/sources/`.
- `doc-before.md`, `before-after.md`: the guide before, and the 5 most telling changes.

## First-hand people counted

| Group | People | Who is missing |
|---|---|---|
| Told their own story of work in Oman (`om-told`) | 8: Mahfuz (mall, Ibri), the gardener, Habiba (house work), the Cumilla farm worker, the young man (through his mother), the Indian worker (labour case), Abdul Gani (cleaner, home ill), the Gafargaon cleaner | anyone on a "free visa" telling his own case; anyone who went on the 2026 farm or fishing quotas; anyone on a building site |
| In steady work when they spoke (`om-steady`) | 4: Mahfuz, the gardener, Habiba, the Cumilla farm worker | |
| Had left Oman (`om-left`) | 4: the young man, the Indian worker, Abdul Gani, the Gafargaon cleaner | |
| Gave their own pay (`om-pay`) | 4: Mahfuz, the gardener, Habiba, the Gafargaon cleaner | a fisherman; a labourer; a supermarket worker speaking for himself |
| Said what it cost to go (`om-cost`) | 1: the young man's mother (Tk 3.65 lakh, 2020) | everyone else |

The three Dhaka men in the Jamuna TV report paid and never left; they are cited but not in these counts.

## Seller labels

- Zero Chinta Life: `contact` (invites people to have the ROP check done through it on WhatsApp, 2:19; no price stated). Said in the guide.
- tGal (a Dhaka agency selling Oman visas) is not cited in the guide, so it needs no label there.
- Mahfuz's uncle "has done this work before" (arranged visas); no offer to sell was seen, so he is not labelled a seller.

## Left open

- Kinds and labels were not checked by a second reader.
- The Seraj farm worker's own arrival line is garbled in the transcript ("2020, 12th month" then "came in 15, went in 21, came again in 22"); the guide follows the second.
- The gardener video's speaker labels (A/B) are mixed up; lines were assigned to the gardener or to Mahfuz by what they say.
