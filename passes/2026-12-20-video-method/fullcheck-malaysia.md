# Full check: countries/malaysia video-method rewrite

No paid API was used. Every transcript was read directly by the checkers.

## How it was checked

All 69 changed or new sentences were checked, not a sample. These are the sentences in doc.md that are not word for word in `malaysia/doc-before.md`. The 65 old sentences that no longer appear word for word were also read, to catch true details that were lost. Three readers split the work: C01-C23, C24-C44 and C45-C69. For each sentence they checked:
- the cited facts in facts.csv and the matching rows in `malaysia/claims.csv`;
- the transcript itself (`countries/malaysia/sources/yt-*.md`), at the cited second and about a minute either side;
- each count, rerun with `tools/video_counts.py --list` (my-workers, my-pay, my-senthome, my-detained, my-detained-valid). claims.csv was then searched for anyone left out.

## Result

69 sentences: 53 OK, 12 MINOR, 4 ERROR (5.8% before the fixes). One further detail was lost from a removed sentence. Everything was fixed.

Errors by type:
- figure: 1 (C27)
- lost detail: 3 in changed sentences (C46, C49, C65), plus 1 in a removed sentence (R25)
- count, kind, seller, year, stronger than source, citation: 0

All counts are right: my-workers 11, my-pay 6, my-senthome 2, my-detained 4, my-detained-valid 2. Nobody qualifying is missing.

## Errors and fixes

- **C27 (L700), figure.** The heading said "11- to 12-hour days", but Manik Shah's payslip shows 11-hour days plus 2 hours of overtime on 17 days (Qmk0bo5hUfw 1:19, 1:43). Now "11- to 13-hour days", and the payslip line says "24 days of 11 hours" and "(2 a day on 17 days)". The counts.tsv phrase was changed to match.
- **C46 (L726), lost detail.** The advice to learn your passport number by heart was dropped. J For Jamal gives it at SzgqD1qiQWM 10:55: "পাসপোর্ট নাম্বারটা অন্তত মুখস্ত করে রাখতো". Restored, citing new fact QC0002.
- **C65 (L3636), lost detail.** The same passport-number advice was dropped here. Al Qays also said a close relative's number, not someone's in Malaysia (dPGFZuXMI60 6:47). Restored with both presenters' versions, citing new fact QC0003.
- **C49 (L726), lost detail.** The fourth detainee served 26 days in jail before the fine and the 50 days with Immigration (fRRHCv_k_u4 3:18-3:23, 76 days in all). Added with new fact QC0001, and the claims row M0039 was updated.
- **R25 (old L698), lost detail.** The sum showing that the hotel worker's RM2,500 for 12-hour days is below the legal minimum plus overtime had been dropped. It was restored as our own sums, with the meal hours left open: about RM2,650 if one hour of the 12 is meals, about RM2,975 if not [Z0137].

## MINOR fixes

- C05: "told their own story of working" made the count sound wider than it is. Now "said ... what their own cost, job, pay or work was like; detention stories are counted apart below". The counts.tsv phrase was changed to match.
- C17: Mafizul's channel, month and landing date were added [YT0058].
- C29: "at a five-star hotel ... since December 2022" claimed more than he said. Now "in Malaysia since December 2022, working through an agent at a five-star hotel".
- C33: the RM1,500 basic is what he was promised when he came, "told in October 2025".
- C40: "with no overtime, less at least RM300".
- C41: "nothing going wrong" was not in the source. Now "sending Tk 60,000 to 62,000 a month, on the RM2,000 basic he says is coming ... (uploaded November 2026)".
- C43: "many workers pay" was stronger than the source. Now "workers are made to bear ... a CPD researcher said in October 2025".
- C45: the RM10,000 fine applies "when something more is found against them".
- C58: maintenance was added as a cause of failed transfers.
- C66: "so they left to work elsewhere and were caught".
- C69: Khokon says he has seen this happen to many. claims.csv M0161 was changed from heard to saw.
- C50: the doc text was fine. claims.csv M0095 was changed from saw to heard.

New facts: QC0001, QC0002, QC0003. The build, `video_counts.py` (all phrases match) and `facts.py cited` (no MISSING) all pass. Built PDFs were deleted.
