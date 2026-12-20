Checked 123 sentences: OK 114, MINOR 8, ERROR 1.

Counts: `python3 tools/video_counts.py` passes (301 phrases match). od-cy-republic 2, od-cy-north 3, od-mt 4, od-fr 3, od-fr-refused 2 all agree with the doc. New facts KC0006, KC0007, KC0008 match their transcripts (NByHgGr6gYI 2:31-2:48; 1DWs_NWiU5g 1:47-2:05; 0w11Fm9H6-8 3:50-4:07). The "How to work it out for yourself" section exists in global/jobs/doc.md (line 783), title "Jobs abroad by what you can do".

## 1. ERROR: Republic work-permit "Living" bullet is a worked sum of our own, on mixed bases

Evidence: the brief says these lists hold only cited inputs. This bullet subtracts a student's living estimate (Risa, CQ0086, "for a student") from a worker's net minimum wage (CQ0169), takes only the top of her range, and gives a result in taka (our sum). That is the "what is left" sum the rewrite was meant to remove, and it compares unlike bases. Sohel Hasan's own figure for rent, bills and food (EUR 300, CQ0094) is a cited input that is left out.

OLD:
- **Living:** EUR 410 to 450 a month in Nicosia, sharing a home, Risa estimates for a student [CQ0086]. EUR 963 less EUR 450 leaves EUR 513, about Tk 71,600 at EUR 1 to Tk 139.6 (our sum) [CQ0169, CQ0027].

NEW:
- **Living:** EUR 410 to 450 a month in Nicosia, sharing a home, Risa estimates for a student [CQ0086]; rent, bills and food fit in EUR 300, says Sohel Hasan [CQ0094].

And the Loan bullet in the same list:

OLD:
- **Loan:** a microcredit NGO may charge up to 24% a year [CQ0028].

NEW:
- **Loan:** a microcredit NGO may charge up to 24% a year [CQ0028]. EUR 1 is Tk 139.6 [CQ0027].

## 2. MINOR: student "Loan" bullet keeps a sum of our own, and its Tk 15 lakh is uncited in the line

Evidence: "(our sum)" interest on Tk 15 lakh. The Tk 15 lakh comes from CQ0076 (Tk 15 to 16 lakh, Guide Man), which is not cited here. Malta's and the Republic worker lists give the rate only.

OLD:
- **Loan:** on Tk 15 lakh at 24% a year, the most a microcredit NGO may charge, interest is up to Tk 3.6 lakh a year (our sum) [CQ0028].

NEW:
- **Loan:** a microcredit NGO may charge up to 24% a year [CQ0028]. EUR 1 is Tk 139.6 [CQ0027].

## 3. MINOR: "Pay at most" says more than the sources

Evidence: CQ0008 caps hours, not pay. CQ0062 is a floor (minimum wage), not a ceiling. Also CQ0063 says the minimum wage doesn't cover hotel workers, and many student-list jobs are hotel jobs (CQ0006). This should be dropped, not added.

OLD:
- **Pay at most:** 20 hours a week in class time and 38 in the breaks [CQ0008], at the minimum wage of EUR 979 a month for full time, before tax and insurance [CQ0062].

NEW:
- **Hours and pay:** at most 20 hours a week in class time and 38 in the breaks [CQ0008]. The minimum wage is EUR 979 a month for full time, before tax and insurance [CQ0062], but it doesn't cover hotel work [CQ0063].

(Optional, for structure: the three student bullets follow the Work bullet with no lead-in after "Our sums for..." was removed. Put this before "- **Before the first pay:**": "**What goes into the sum.** The figures below go into the sum under "How to work it out for yourself" in the Jobs abroad by what you can do guide." That matches the doc's other lists. Do the same before the Republic worker "- **Living:**" bullet.)

## 4. MINOR: Sohel Hasan "had left by August 2026" has no supporting citation

Evidence: the transcript supports it. At 0:45 the host says Sohel "ছিল" (was) there about a year. At 8:00 Sohel says "সাইপ্রাস থেকে আমি যখন গেছিলাম" (when I left Cyprus). At 8:28-8:49 he applied to an embassy himself and "পজিটিভ ডিসিশন পেলাম" (got a positive decision). But the sentence cites only CQ0091 (the event job), and no fact covers the year or the leaving. CQ0088 covers "about a year".

OLD:
...two students: Sohel Hasan, who studied there for about a year and had left by August 2026 (interviewed by Jack Sargey, August 2026), and Risa, a woman student in Limassol (Risa's Vlog, December 2025) [CQ0091, VC0004].

NEW:
...two students: Sohel Hasan, who studied there for about a year and had left by August 2026 (interviewed by Jack Sargey, August 2026), and Risa, a woman student in Limassol (Risa's Vlog, December 2025) [CQ0088, KC0023, VC0004].

Facts change: add KC0023 to facts.csv. "Sohel Hasan says he left Cyprus after an embassy gave him a positive decision on a Schengen visa he applied for himself (August 2026)", quote "লাকিলি দেন পজিটিভ ডিসিশন পেলাম", yt-KBsFq5cbAM0.md, https://www.youtube.com/watch?v=KBsFq5cbAM0&t=516s, 2026-08-13, news, unofficial.

## 5. MINOR: north broker price drops "at least"

Evidence: NByHgGr6gYI 2:31 "কম হলেও ১৩, ১৪ লাখ টাকা দিবেন দালালরে" (at least 13, 14 lakh). The old line had "at least", which is a true detail lost. At 2:39 he gives "ম্যাক্সিমাম ৮০%" (80%), and "most" hides that this is his figure.

OLD:
He says students pay brokers Tk 13 to 14 lakh, that most brokers take over Tk 10 lakh, and that Tk 7 or 8 lakh is rare [CQ0118, KC0006].

NEW:
He says students pay brokers at least Tk 13 to 14 lakh, that by his reckoning about 80 in 100 brokers take over Tk 10 lakh, and that Tk 7 or 8 lakh is rare [CQ0118, KC0006].

## 6. MINOR: new instruction in the north has no "how", and it relies on the party the source warns about

Evidence: CQ0114 and CQ0172 say the company cancels the visa or stops paying insurance without telling the worker. So asking that same employer to "show you" is a weak check, and no source gives a way to check independently. The HOW rule says to use a "Need to know" in that case.

OLD:
- Each month, ask the employer to show you that your visa is live and your social insurance is paid. Tulok says a company can cancel your visa, or stop paying your social insurance so that you become illegal, without telling you (August 2026) [CQ0114, CQ0172].

NEW:
- Tulok says a company can cancel your visa, or stop paying your social insurance so that you become illegal, without telling you (August 2026) [CQ0114, CQ0172].

> **Need to know**
> - How can a worker in the north check, without asking the employer, that his visa is live and his social insurance has been paid?

## 7. MINOR: Malta list uses "above" as a cross-reference

Evidence: the brief says never use "above".

OLD:
- **Price:** Tk 9 to 12 lakh to a broker, the weak figure above [CQ0143]; EUR 475 for the two courses, what an agency's client paid in November 2026 [CQ0147].

NEW:
- **Price:** Tk 9 to 12 lakh to a broker, the weak figure under "What brokers ask" (Ranga Lifestyle, December 2025) [CQ0143]; EUR 475 for the two courses, what an agency's client paid in November 2026 [CQ0147].

## 8. MINOR: "No woman speaks about Malta" can't be checked from the transcripts

Evidence: there are no speaker genders in the transcripts. The Channel 24 report (p53FdpE5fLs) has a reporter narrating, and Ranga Lifestyle is a scripted voice-over. What can be checked is that every person telling his own case is a man: the od-mt count is 4, all men in claims.csv.

OLD:
No woman speaks about Malta, and nobody on video lost a job there or was refused a visa.

NEW:
No woman tells her own case about Malta, and nobody on video lost a job there or was refused a visa.

## 9. MINOR: France "Against a loan" drops "before costs" from the riders' average

Evidence: FQ0067 "1 480 euros bruts", which the claim gives as "before costs". The sentence puts that figure next to the EUR 528 account rent, so the basis must be stated (compare like with like).

OLD:
Riders in Paris and Bordeaux averaged EUR 1,480 a month in 2025, and those on another person's account paid EUR 528 a month on average for it [FQ0067, FQ0069].

NEW:
Riders in Paris and Bordeaux averaged EUR 1,480 a month before costs in 2025, and those on another person's account paid EUR 528 a month on average for it [FQ0067, FQ0069].
