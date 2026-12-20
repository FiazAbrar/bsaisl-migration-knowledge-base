# Japan videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/japan/doc.md`, 20 December 2026. No paid API.

- `claims-draft.csv` (229 rows: 85 video facts, 62 of them cited, and 144 second-reading notes) was checked against the transcripts by four readers (`SUBBRIEF.md`, `rows-a.csv` to `rows-d.csv`, each row read about a minute either side of its second). `merge.py` joins them into `claims.csv`: 256 rows (27 splits), 25 people. Kinds: 118 opinion, 80 heard, 30 own, 9 saw, 19 official. Gain: 53 sells (Hamid Azad in 2026, JFT Bangladesh Japan), 26 contact, 159 views, 18 none.
- `tx.py`: reads a transcript around a second. `changed.py` writes `changed.tsv` (41 sentences changed or added).
- Facts VY0001 to VY0015 added to the guide; the transcript of onIsg0qE4d8 (Kamrul) was copied from global/other-destinations.

## First-hand people counted

Counts come from `tools/video_counts.py` (tags in `claims.csv`, phrases in `counts.tsv`).

| Road | People | Who is missing |
|---|---|---|
| All who told their own story of life in Japan (`jp-own`) | 8 | anyone sent home or refused a renewal; a woman student |
| Students (`jp-students`) | 6 (Tanvir Hasan 2018, Mahabub 2023, Mahedi, Moazz, Abdexplores host, Piyash); 1 gave his own pay; none said what he paid | anyone who borrowed and said so; a student who broke the 28-hour rule and was caught |
| Technical interns, SSW | 0 first-hand (an engineer relays 4 or 5 interns; one intern's Tk 5 lakh is retold by a seller) | any intern or SSW worker with a payslip or a price paid |
| Care | 1 (Jannat; no visa, year or pay given) | a carer who says her visa and pay |

## Left open

- Kinds and labels not yet checked by a second reader.
- Abdexplores has two timestamps only; one speaker (a man at a Japanese IT school) may be a third man, filed under the host's id in J0004 and J0004b.
- Mithun's video (q5UUE7GDM-Q) has no timestamps; its seconds are estimated.
- The tables in What people who went say (student's first year, what interns keep) and their "our guess" sums were kept as they were.
- Mirza no Nikki's "agency" sign is only a word in the video title; not labelled a seller.
