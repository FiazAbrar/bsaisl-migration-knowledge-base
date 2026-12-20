# Malaysia videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/malaysia/doc.md`, 20 December 2026. No paid API.

- `make_draft.py`, `claims-draft.csv`: the guide's 144 video facts (108 cited) and 185 second-reading notes about Malaysia, 329 rows from 58 videos.
- `build_claims.py` and `claims.csv`: 329 claims, one per draft row, with person, kind, gain, road and seller evidence, set by hand after reading each transcript at the quoted second. 62 people. Kinds: 142 own, 21 saw, 59 heard, 99 opinion, 8 official. Gain: 17 rows `sells` (Nazifa Nehal Overseas, ARJ Tours & Travels, Kibria Rony, the agency speaker on Somoy TV), 12 `contact` (NextStep International, K Danger2), the rest `views` or `none`.
- `counts.tsv`: 11 counts, all checked by `tools/video_counts.py`.
- `before-after.md`, `changed.tsv`, `doc-before.md`.
- 23 notes brought in as facts VY0001 to VY0023; transcripts of fRRHCv_k_u4 (Channel Satkahon) and htuAJeOjkZY (Probas tv) copied into the guide's `sources/` and registered.

## First-hand people counted

| Count | People | Who is missing |
|---|---|---|
| Men who told their own story of working in Malaysia (`my-workers`) | 11, 2022 to 2026 | women; anyone who went in 2026; men who paid and never left |
| Said what they paid (`my-paid`) | 3: Tk 6,45,000 (2023-24), Tk 5 lakh (2023), Tk 4 to 4.5 lakh (year not given) | anyone who went through a private agency in 2026 |
| 2026 deals at the medical, Somoy TV (`my-2026-deal`) | 2: Tk 7.5 lakh paid, Tk 7 lakh agreed | |
| Gave own pay (`my-pay`) | 6: 3 on RM2,500 to 2,900 with daily overtime, 3 gave only the basic | construction and palm workers' own pay |
| Said what job was promised (`my-promised`) | 3, 2 got it | |
| Said what they send home (`my-senthome`) | 2: Tk 50,000; Tk 50,000 to 60,000 | |
| Own detention story (`my-detained`) | 4, 2016 to 2025; 3 had a valid pass or visa | anyone held in 2026 |

## Left open

- Kinds, gains and counts not yet checked by a second reader.
- The RM2,800 to 2,900 supermarket month is the filmer's sum in the worker's presence (Shanto gave basic, hours and rate); told so in the guide.
- Portal how-to steps shown on screen (IMI status page, eVISA check, ePass, Merchantrade app, FWCMS lists, MiGRAMS) left as they were apart from "usually" lines: they show official screens.
- Satkahon's first deportee says "10,000 taka" for his fine; the unit is unclear (ringgit is likely, given the compound amounts); left as he said it.
- Adnan3.0's speaker assumes a RM2,000 basic from June 2026; we found no source for that rise.
- global/jobs/doc.md line 865 still has "about RM2,975 (our sum)" for the hotel worker; this guide dropped its own sums.
