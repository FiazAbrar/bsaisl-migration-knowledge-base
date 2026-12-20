# Full check: countries/oman/doc.md (video-method rewrite)

## How I checked

Every changed or new sentence (52, from /tmp/fc/oman-changed.txt) was read against its cited facts (`facts.py cited`), the claims.csv rows, and the transcript itself at the cited second (countries/oman/sources/yt-*.md). Transcripts read: ofja8Uj8py4 (Mahfuz pay), IqWpQox4VuU (gardener), HzMYObTfFdY (Habiba), b5QugIzNYDo (Shykh Seraj farm), ikPGmF7oBh4 (RK News24 mother), RGVricO5WWI (Voicetak, Hindi), lE3Ep5eSx3k (DBC, Abdul Gani), OjvF0RLPM9s (Monir Mirza Eid), Z-vlCeoLNf8 (Mahfuz cost video), 2PV7mx6LIzU and jq1TlRGByC0 and XJmjc6IdkHQ (Talk ik), IeCUtAXZc_M (Jamuna TV), A_CpU_HkPcY (Batagashi), _Gr-GEA4TFk (Easy life vlog), T1ZA3y7Z41o (K Danger2), l7vYDJQocFQ (Probashir Awaz), uvRZNEpHaro (Zero Chinta Life), aI18FetzuEw (Kashif Ahmed Zaeem, Urdu). The 45 removed sentences (/tmp/fc/oman-removed.txt) were checked for lost true details.

Counts: `video_counts.py --list` for om-told (8), om-steady (4), om-left (4), om-pay (4), om-cost (1). Every listed person belongs, from the transcripts. Nobody is missing: the other people with their own story in the claims are the three Jamuna TV men who never left (kept out, and the doc says so); the Shykh Seraj farm owners (Najib Uddin came in 2008) are owners, are not quoted, and are not in claims.csv. The Gafargaon man's cost was for Kuwait, so "only 1 said what it cost" holds. Nobody among the 8 says how long the debt took to repay (the DBC narrator says Abdul Gani's pay repaid the loan, with no time), so "Nobody on video said how long it took" holds.

The earlier sample check's fixes (S08 Habiba RO 130, S10 farm-visa, S12 the 2021 rules) were already applied; I confirmed them against the transcripts and sources.

## Result

52 sentences checked: 42 OK, 7 MINOR, 3 ERROR. Error rate before fixes 3/52 = 5.8%; after fixes, 0 known errors.

Errors by type: count 0; kind/who said it 2 (C15, C26); seller 0; year/figure 0 (C26 also had the wrong start time for the gardener); stronger than source 1 (C15, same sentence); lost detail 0 (one MINOR, C07); citation 1 (C41).

## Errors and fixes

**C15 (line 223) ERROR, kind / stronger than source.** "the presenter of Talk ik, going by reports in Times of Oman, Oman Observer and other Omani media on renewal fees, said many sponsors were asking workers for RO 421 or 450". XJmjc6IdkHQ 0:00 block: the media reports he names ("ওমানের টাইমস অফ ওমান, ওমান অবজারভার ... এই নিউজ গুলা প্রকাশিত করা হয়েছে") are about the green/yellow/red fee rules. The sponsor asks are his own line after his sum: "এখন এই জন্য অনেক মালিকরা কোন লেভারদের কাছ থেকে ৪২১ রিয়াল চাচ্ছে, ৪৫০ রিয়াল চাচ্ছে". The sentence made the media the source of the sponsor asks. Fix: "the presenter of Talk ik explained new renewal fees reported in Times of Oman, Oman Observer and other Omani media, then said in his own words that because of them many sponsors were asking workers for RO 421 or 450 to renew ...; he named no one". claims.csv O0176 note corrected.

**C26 (line 230) ERROR, who said it / figure.** "His day runs from 6 am to noon and from 4 or 5 pm to sunset [YT0037]", told as the gardener's. IqWpQox4VuU 18:56 is Mahfuz's own summing-up at the end ("সকাল ছয়টা থেকে দুপুর বারোটা পর্যন্ত"); fact YT0037 itself says "the video maker says". The gardener's own words, 9:38: "সাড়ে ছয়টা কিংবা সাতটার দিকে আসি বাগানে" (I come to the garden at about 6:30 or 7). Fix: "He says he comes to the garden at about 6:30 or 7 am, after the dawn prayer [QF0001]; Mahfuz, summing up, puts the garden day at 6 am to noon and 4 or 5 pm to sunset [YT0037]." claims.csv O0049 moved to person mahfuz-ibri-mall, kind opinion; new row QF0001.

**C41 (line 240) ERROR, citation (plus MINOR wording).** "the Indian worker's company paid a man on a basic RO 60 less than RO 100 for 12-hour days, and he left through a labour case [WK0006, WK0007]". RGVricO5WWI 10:00 block: "inko cancel work permit diya" (WK0007) is about his friend's order, not his own leaving; his own outcome is "faisla hum logon ke hi paksh mein aaya aur hum log jab wapas aaye India ... airport pe wapas de diya" (WK0003). And the pay line is general, about men at the company: "12 ghante continue kaam karne ke baad jinka basic salary 60 riyal hota hai unko 100 riyal se kam hi salary aata hai ... saptah mein [7] din". Fix: "paid men on a basic RO 60 less than RO 100 a month for 12-hour days, and he left through a labour case he won [WK0006, WK0003]". WK0006 claim text and claims.csv O0213 corrected.

## MINOR and fixes

**C03 (line 204).** "left a university job in Oman after five months": OjvF0RLPM9s 4:25 "পাঁচ মাস ছিলাম" is five months in Oman, not in the job. Fix: "who had a job at a university in Oman, left after five months there".

**C04 (line 206).** "everyone else quoted here" also took in OKUP and the immigration officer, who are not on video. Fix: "everyone else on video quoted here".

**C07 (line 214), lost detail.** doc-before said the relative is "a man in Oman"; the rewrite dropped "in Oman". Z-vlCeoLNf8 4:30 "তো চলুন উনার কাছে যাওয়া যাক, উনার রুমে" (Mahfuz, filming in Oman, goes to his room); 4:15 "উনি এই কাজগুলো করেছে আগেই" backs "has arranged visas before", which had no cited fact. Fix: "a relative of Mahfuz in Oman who has arranged visas before ... [QF0004, QF0003, YT0015]".

**C24 and C38 (lines 229, 236).** "cooks for himself" / "the food he buys and cooks himself": ofja8Uj8py4 6:43 says "নিজেরা নিজেরা খাওয়া" (we see to our own food); he never says he cooks or buys. Fix: "sees to his own food" and "before his own food". YT0034 claim and quote widened to include the words; claims.csv O0079 matched.

**C29 (line 231).** "She keeps about RO 20 a month": HzMYObTfFdY 0:00 "খাওয়া খরচ বলতে এখান থেকে রেখে দেই 20 রিয়ালের মতো" (for food costs I keep about RO 20), and the cited YT0045 quote didn't cover it. Fix: "keeps about RO 20 a month for her food [QF0002, VO0016]"; YT0045 claim trimmed to what its quote shows.

**C35 (line 234).** "who works in the Gulf": T1ZA3y7Z41o 3:47 "আমি যেহেতু আরব দেশে থাকি" (since I live in an Arab country); and at 4:43 he calls RO 120 to 130 "সর্বোচ্চ হিসাব" (the top figure). Fix: "who lives in an Arab country ... and calls that the most by his own sum [QF0005, YT0027, QF0006]".

## OK (checked, no change)

C01, C02, C05, C06, C08 to C14, C16 to C23, C25, C27, C28, C30 to C34, C36, C37, C39, C40, C42 to C52. Points worth noting: the mall is "Ibri Bawadi Mall" (ofja8Uj8py4 0:44); the Seraj farm worker says "১৫ সালে আসছিলাম, ২১ সালে গেছি। আবার ২২ সালে আবার আইছি" (14:24, after a garbled "২০২০" at 14:20); Jamuna TV's story is dated 16 April 2018 (0:27) and its BMET desk check is at 8:13 to 8:52; Mahfuz's 2.5/3/4 lakh is at 8:04 with "এর চেয়ে বেশিও নেই" at 7:43; Talk ik's 2022 and 2023 points are heard, told as his; Probashir Awaz 6:37 to 6:54 matches C45; Kashif Ahmed Zaeem (Pakistani, speaking to company owners, no offer) matches C50.

## Removed sentences

Only R06's "in Oman" was a true detail lost (fixed under C07). R01 to R05 (video and channel tallies), R24 to R36 (our worked sums and "we think" lines) were cut on purpose by the method. The table rows R16 to R23 are all carried into the bullets. R39 is replaced by a more literal rendering of the same words.

## Files changed

countries/oman/doc.md; countries/oman/facts.csv (new QF0001 to QF0006; claim text fixed on YT0034, YT0045, WK0006, quote widened on YT0034); passes/2026-12-20-video-method/oman/claims.csv (O0041, O0049, O0079, O0130, O0176, O0213 fixed; rows QF0001 to QF0006 added). counts.tsv unchanged (no count phrase changed). Built: README.md, Oman.docx; PDF deleted.

Checks: build.py passes; video_counts.py "All 290 count phrases match"; `facts.py cited doc.md | grep MISSING` prints nothing.
