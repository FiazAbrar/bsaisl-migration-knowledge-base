# Measure, batch C

What was measured: changed or new sentences in each guide's doc.md, meaning sentences not found word for word in `passes/2026-12-20-video-method/<guide>/doc-before.md`. Sentences were split the same way as `sample_six.py`, keeping those over 25 characters. Up to 17 were drawn per guide, uniformly and without replacement, with `random.Random(20261221 + i)`, where i is the guide's 0-based index in this list: italy 0, greece 1, united-kingdom 2, canada 3, united-states 4, jordan 5, faq 6. The draw script is `/tmp/measureC/draw.py`, and the drawn sentences are in `/tmp/measureC/<guide>.txt` (C01 to C17).

Each guide went to its own reader. The reader checked every drawn sentence against the cited facts (`tools/facts.py cited`), the transcripts at the cited second, claims.csv, and doc-before.md. Every source needed was found. Readers marked each sentence OK, MINOR or ERROR. Two readers' totals did not match their item lists (Italy, United States); the table counts the item verdicts. Where a reader's MINOR matched an error type in check.md, I reclassified it as ERROR; those are marked "reclassified".

| Guide | Changed | Drawn | OK | MINOR | ERROR |
|---|---|---|---|---|---|
| countries/italy | 69 | 17 | 13 | 3 | 1 |
| countries/greece | 70 | 17 | 9 | 7 | 1 |
| countries/united-kingdom | 50 | 17 | 16 | 1 | 0 |
| countries/canada | 53 | 17 | 10 | 4 | 3 |
| countries/united-states | 54 | 17 | 15 | 2 | 0 |
| countries/jordan | 8 | 8 | 6 | 1 | 1 |
| global/faq | 27 | 17 | 12 | 5 | 0 |
| **Total** | 331 | 110 | 81 | 23 | 6 |

The error rate is 6/110 = 5.5%. With a sample this size, the 95% interval is about 2% to 11%. The target of 1% or less is not met.

## Errors

**Italy C01 (reclassified, citation does not support).** "The rest is a TV report, a vineyard worker in a video that looks rehearsed, and video makers and advisers in Italy saying what they have seen or heard [YT0068, YT0022, YT0011]."
- Evidence: YT0011 is Riyad Islam, who is already counted in the previous sentence among the 11 people who told their own story.
- No adviser appears in this section. The only adviser in claims.csv, the Cross Point guest, is not in doc.md.
- Correct: "The rest is a TV report, a vineyard worker in a video that looks rehearsed, and video makers in Italy saying what they have seen or heard [YT0068, YT0022, YT0004, YT0045, YT0027]."

**Greece C16 (reclassified, true detail lost).** "Book the appointment yourself [OG0059]."
- Evidence: doc-before line 230 says "Book on the website in your own name." The words "own name" no longer appear anywhere in doc.md. OG0059 supports booking through the GVCW website.
- Correct: "Book the appointment yourself, on the GVCW website, in your own name [OG0059]."

**Canada C03 (reclassified, a seller's word given as fact and a date misread).** "Kamal Hossain, a driver cheated five times over Canada and Australia jobs since 2024, told his case in July 2025 on the channel of C M Aminul Bahar ..."
- Evidence: "five times" is the presenter's count at 0:35, not Kamal's, and the presenter is the seller.
- At 2:52 Kamal says "২০২৪ সাল থেকে আমার স্বপ্ন ছিল" (my dream since 2024). That is when his plan began, not when the cheating began.
- The name and "driver" are not in the cited facts. The transcript has the name at 2:37 and his work at 8:50 ("আমি গাড়ি থেকে ইনকাম করে").
- Correct: "Kamal Hossain, a driver who has tried for Canada and Australia jobs since 2024 and who, the presenter says, was cheated five times, told his case in July 2025 on the channel of C M Aminul Bahar, an adviser he had come to see, who sells paid appointments for advice and services [YT0015, WV0017]." The name also needs a fact id.

**Canada C08 (reclassified, claim stronger than source and a detail lost).** "With full hours, about CAD 3,000 a month after tax, a person living alone could save Tk 1 to 1.5 lakh a month before sending anything home, Sayem reckons [YT0011, YT0012]."
- Evidence: at 25:45 Sayem says "ম্যাক্সিমাম 3000 ডলার" (CAD 3,000 at most) at CAD 20 an hour.
- doc-before had "With his own hours it would be far less". The words "far less" no longer appear in doc.md.
- Correct: "At CAD 20 an hour, at most CAD 3,000 a month after tax with no overtime, a person living alone could save Tk 1 to 1.5 lakh a month before sending anything home, Sayem reckons; on his own 30 hours it would be far less [YT0011, YT0012]."

**Canada C11 (a gap that the sources answer; borderline).** "How many months does a Bangladeshi student in Canada usually take to find a first part-time job, and what do bus, phone and books cost a month?"
- Evidence: the Winnipeg student (Zuhayr, Sakib Canada, May 2025, yt-XHj42itSSvU) gives most of these costs (CA0095 to CA0097).
  - Bus pass: about CAD 300 a term, which the host puts at about 100 a month (6:22).
  - Phone plan with a new phone: about CAD 94 a month (6:48). A plan alone is from about CAD 35 (7:06).
  - A CAD 100 textbook, and about CAD 200 a month of university extras (7:29).
- Correct: add those costs as a bullet with fact ids, and cut the Need to know to the first-job question only.
- Why borderline: this is not in check.md's list. I count it because the sentence states as unknown something the pass's own sources answer.

**Jordan C05 (claim stronger than citation).** The sentence says "private agencies also send workers to Jordan" [A0084].
- Evidence: A0084 is one Ministry permission of 31 Oct 2023, for one agency, Al-Sourav Overseas (RL-1028), to recruit 100 machine operators for Friends Apparels, Aqaba. It shows a permission, not workers sent, and its status is possibly-outdated.
- Correct: "He gave no source, and a private agency, Al-Sourav Overseas, held a 2023 Ministry permission and a BMET letter for 100 Jordan factory visas [A0084, G0042]."

## Minor (not counted)

- Italy
  - C08: "perhaps" was dropped from the EUR 1,000 to 1,300 figure (1:19); this was already in doc-before.
  - C11: the EUR 300 to 400 comes from a general line with no clear speaker (5:10). His own figure is Tk 40,000 to 50,000 a month (4:34), which comes to about the same.
  - C17: "three people had already gone" is Rana Sikder's line (WV0038), but the sentence reads as if the child said it.
- Greece
  - C01: the general sample line is broader than meant.
  - C02: Tk 10 to 15 lakh was spent "through brokers" (0:12), which the sentence turns into "paid brokers".
  - C03: "to sign" adds a step the source doesn't give (0:22).
  - C07: "hotel worker" for Jabed has no saved evidence; this was already in doc-before.
  - C10: EUR 920 is the monthly minimum for salaried staff; a manual worker's minimum is EUR 41.09 a day (OG0093).
  - C14 and C17: the ambassador's words come from a Prothom Alo report, not an interview with the paper.
- United Kingdom
  - C05: "paid a commission by universities" is an inference. Basanta says only that the agency claims a commission on enrolment (23:17).
- Canada
  - C01: the count of 17 videos was dropped.
  - C02: "mostly" has no count behind it.
  - C13: the asylum line was a general, hypothetical "we", not about the people around him (3:37).
  - C17: "or elsewhere" was dropped from the brokers' offer (3:21).
- United States
  - C02: "taxi driver" is a guess from "TLC".
  - C17: Moin Chowdhury, an immigration lawyer, lost his "earns from such cases" label. claims.csv gives his gain as none, since no saved words show an offer.
- Jordan
  - C03: "free" is our inference; the video only shows no fee step. This was already in doc-before.
- FAQ
  - C01: "after the visa" is not in the cited facts. It is in Sahajjo BD at 4:44.
  - C03: CQ0224 says the app's BMET service was cancelled, not the app itself.
  - C08: "with the payment charge" comes from the TTC Magura note in F0215, not from the cited videos.
  - C14: "Apply the day you have the card" now stands alone as uncited advice.
  - C15: the bank's promise to lend on the 15th was conditional ("if all was in order", 1:27).

Outside the sample, a reader flagged two things. Each is worth one look.
- United States, line 132: one man says nine countries (1:52) and someone else says 12 (3:10).
- United Kingdom C15: Selim takes appointments, which may make him a seller.
