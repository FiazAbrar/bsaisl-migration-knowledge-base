# Germany videos: weighing what people say

Trial of the method in `METHOD-videos.md` on the Germany guide, 18 to 20 December 2026.

- `make_draft.py`: joins the 150 video facts in `countries/germany/facts.csv` and the 200 Germany notes of the second reading (kb-harvest `notes/*.ok.jsonl`) into `claims-draft.csv`.
- `BRIEF-classify.md`: the brief for three readers (no paid API) who read every claim against its transcript and wrote `classified-A/B/C.csv`.
- `claims.csv`: the 350 claims merged, one row each: video, speaker, `person` (one id per human across videos), kind (own, saw, heard, opinion, official), gain (sells, views, none), when it happened, road, outcome, cost, wait, the official fact it was checked against and the verdict. In the merge the two nursing trainees were set to `none` (the channel links their Facebook pages, nothing is sold) and MK Haque to `sells` (he prepares students).
- `make_creators.py` and `creators.csv`: each channel's track record and trust note.
- `doc-before.md`: the guide before this pass. `before-after.md`: the ten most telling changes.

## By road: first-hand accounts (own or saw)

| Road | People | Who is missing |
|---|---|---|
| Study | 3 (Bindu, Rokon, Asif) | refused, ran out of money, went home |
| Training | 6 (2 nursing, Sajjadur, Tanjil, Khadija, the hotel man) | never found a place, quit, sent home; 1 woman |
| Nursing and care | 3 (2 nursing trainees, 1 assistant nurse married there) | a nurse trained in Bangladesh working as a nurse |
| Skilled work and IT | 2 (hotel man after training, IT team lead) | anyone who got a work visa in Dhaka for a job found from Bangladesh |
| Opportunity Card | 1 (the engineer, a seller's customer) | anyone who found no job |
| Side jobs and delivery | 3 (Asif, Rokon, Sajjadur); 1 rider | riders on the Opportunity Card |
| Asylum | 1 (deported 2021, story from 2013) | anyone under the June 2026 rules |
| Seasonal, family | 0 | everyone |

## What the readers found that the guide hadn't said

- Rokon says he lived on the blocked money for two or three months (September) and that he sent every payment home (October).
- Asif's EUR 863 budget uses the under-30 insurance price, though he says he pays EUR 260 to 270.
- Rakibul on Point said students could apply with their family (15 November) and that they can't fly together (24 November).
- Life360 Germany gives three waits for one man: 45 days (title), nine months (the man), 15 months (the host, later).
- Aim Genius (sells courses): 0 of 3 checked facts right.
- Nurse Cosmos presents an agency fee charged to a trainee as normal; under German law a contract for it is void. The guide never cited it.

## Left open

- The guide's other video-backed lines in "Life and work" (eGaL's net pay, which the readers' rough sum puts too high for a single person) were kept, since the guide already says "a single person gets less".
- The readers' verdicts were not checked again by a second reader. Of 141 claims an official source could settle, 91 were checked (70 right, 17 wrong, 4 out of date); for 50 the guide has no official fact.
- Totals: 350 claims from 27 people in 38 videos: 168 own, 9 saw, 48 heard, 107 opinion, 18 official; 96 from people or channels that sell something.
