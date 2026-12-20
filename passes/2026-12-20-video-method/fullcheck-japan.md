# Full check: countries/japan video-method rewrite

No paid API was used. Every transcript was read directly by the checkers.

## How it was checked

All 80 changed or new sentences were checked, not a sample. These are the sentences in doc.md that are not word for word in `japan/doc-before.md`. The 82 old sentences that no longer appear word for word were also read. Two readers split the work: C01-C40 and C41-C80. For each sentence they checked:
- the cited facts and the rows in `japan/claims.csv`;
- the transcript at the cited second and about a minute either side;
- the counts jp-own (8), jp-students (6) and jp-students-pay (1), rerun with `tools/video_counts.py --list`. claims.csv was then searched for anyone left out.

## Result

80 sentences: 65 OK, 15 MINOR, 0 ERROR. One detail was lost, through a removed table. Everything was fixed. All counts are right.

## Lost detail

The first-year table was removed (old L280-287). That left "four months, about ¥280,000" and "up to ¥520,000 of the second year's fee" (L335) with no basis in the doc. Fixes:
- L335 now gives the sourced figures instead: "many need three or four months to find work" [YT0014] and living at ¥60,000 to 70,000 a month [YT0023]. The ¥520,000 is no longer used as a figure.
- A new bullet, "Second year's fee", restores the agency owner's working: nine months of work saving ¥540,000 towards it [YT0019].

## MINOR fixes

- C02: the Tk 6 to 7 lakh for SSW is Hamid Azad's own budget advice. Only the Tk 11 lakh comes from news he mentions.
- C06 and C25: Moazz only landed at Osaka's Kansai airport. His school's city is not given, so the doc no longer says Osaka. facts YT0029 and VY0010 were corrected.
- C08: "No technical intern or SSW worker" became "Nobody who says he came as a technical intern or on SSW", because Jannat doesn't say her visa.
- C24 and C35: "some less than a month" became "many others find it within a month" (h2GFZQ4Yv_0 3:14, "অনেকের").
- C47: the interns did not give the saving figure. It is what the engineer understood interns "can save", from talking to four or five of them.
- C48: the Tk 11 lakh is "in the news, which he finds strange (September 2026)" [VZ0004].
- C49: Medul says "60,000 taka" and probably means yen. The doc now says this is our reading, and fact YT0038 was corrected.
- C56: Mahabub says "borrow as little as possible, and from relatives", not "if at all".
- C60: the sum taken is Tk 25,000 to 50,000 of a Tk 2 to 3 lakh charge, with the rest promised after the visa.
- C67: Mahim is now introduced as running his own Japanese academy at first mention. claims J0107-J0112 were changed to gain sells, with the seller evidence saved.
- C71: schools "usually give 7 to 10 days, most of them seven".
- C73: the embassy "has lately been phoning each bank ... so a false statement that got past the COE is caught there". This also restores old R77.
- C77: Sharif has had cash-job offers "but doesn't take them, having no time".
- claims.csv J0004 and J0004b were refiled from the host to the guest (ithyw8cJ5CU 10:00, "আমি তো এখন নিজেই স্টুডেন্ট"). No count changes.

Left open (not changed): item 2 in "Before you pay" no longer has an action line ("don't hand over your passport...") since its heading became descriptive. Restoring it needs an official source.

The build, `video_counts.py` (all phrases match) and `facts.py cited` (no MISSING) all pass. Built PDFs were deleted.
