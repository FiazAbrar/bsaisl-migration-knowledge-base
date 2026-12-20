# Error measure 2, batch B: Malaysia, Singapore, Brunei, Cambodia, Japan, South Korea, Kyrgyzstan

Measured only; no guide was changed. No paid API.

**How the sample was drawn.** Changed or new = a sentence of the guide's doc.md (split as in sample_six.py: lines split at sentence ends, headings skipped, sentences over 25 characters) not found word for word in the pass folder's doc-before.md. 17 drawn per guide, unweighted: `random.seed(20261222 + i); random.sample(changed, 17)`, i = the guide's 0-based place in the list (Malaysia 0 to Kyrgyzstan 6). The script and the drawn lists are in bot-sessions/tmp/measure2B/. One fresh reader per guide, who did none of the writing, checked each sentence against the cited facts (`tools/facts.py cited doc.md`), claims.csv with its count tags and people-aliases.csv, the transcript at the cited second, saved official sources, and the same area of doc-before.md. Every item could be checked. I re-read the transcript or doc for MAL-16, SOU-10 and the Cambodia and Japan items before scoring them.

**Scoring.** The brief's error list applied literally: a citation that doesn't support the sentence, a claim stronger than the source and a seller not named all count, as do wrong facts. Three items the readers marked MINOR are scored ERROR here under that list (SOU-10, CAM-03, CAM-17), and five more are scored ERROR as "citation doesn't support" or "stronger than the source" (MAL-16, CAM-07, JAP-13, JAP-09, SOU-12). The column "strict" shows those; "narrow" counts only wrong figures, facts, people or seller labels.

| Guide | Changed/new | Drawn | OK | MINOR | ERROR (strict) | ERROR (narrow) |
|---|---|---|---|---|---|---|
| malaysia | 72 | 17 | 14 | 2 | 1 | 0 |
| singapore | 47 | 17 | 17 | 0 | 0 | 0 |
| brunei | 49 | 17 | 16 | 1 | 0 | 0 |
| cambodia | 53 | 17 | 14 | 0 | 3 | 2 |
| japan | 86 | 17 | 14 | 1 | 2 | 0 |
| south-korea | 36 | 17 | 14 | 1 | 2 | 1 |
| kyrgyzstan | 39 | 17 | 16 | 1 | 0 | 0 |
| **Total** | 382 | 119 | 109 | 6 | 8 | 3 |

(OK + MINOR + ERROR = 17 per guide, with the strict scoring.)

**Error rate.** Strict: 8/119 = 6.7% (exact binomial 95% interval 2.9% to 12.8%). Narrow: 3/119 = 2.5% (0.5% to 7.2%). The 1% target is not met on either reading. The sample is unweighted, so it is a rate over all changed text, not the count-weighted rate in check.md.

**Patterns.**
- The guide's own advice is given a video citation that doesn't state it: MAL-16, CAM-07 and JAP-13. In all three, doc-before had the advice sentence without a citation, and the rewrite added one.
- A legal limit or official guidance is told more firmly than the source: JAP-09 ("last three years" where the law says "not exceeding"), and SOU-12 (HRD Korea guidance written as a legal cap).
- Two statements are merged into one range the speaker never gave (SOU-10).
- A broker is called "a man" (CAM-03).
- Some MINOR dates are the upload date, not the date of the story (MAL-06).

## countries/malaysia

72 changed or new sentences; 17 drawn (seed 20261222). 14 OK, 2 MINOR, 1 ERROR.

**ERROR, MAL-16** (line 3636): "If the pass is valid, the family should tell the employer at once [YT0070, YT0071]."
- Evidence: IiTQhEMqZz4 4:56 "কাজের বস ছিল, বস জানাই দিছিল মালিকরে" (the boss at the site told the employer); 5:09 "যদি কোনো খোঁজখবর না নেয় তাইলে জেলে পইড়ে থাকতে হবে" (if nobody asks after you, you stay in jail). Neither fact mentions the family or "at once". doc-before line 3634 had the sentence with no citation. The rewrite added citations that don't state it, and the sentence repeats the one before it.
- Correct: delete it, or keep it uncited as the guide's advice: "So if someone with a valid pass is held, someone outside needs to tell the employer."

**MINOR, MAL-03**: "**Monir**, company worker on the 2023 calling: Tk 5 lakh (his own channel, October 2023) [VY0006]."
- Evidence: vEUI_tK19-M 1:20 "অনেক ভাই বলে ... ৫ লাখ টাকা খরচ করে বিদেশে আসছেন" (many say you spent Tk 5 lakh to come). The figure comes from his critics and he accepts it (1:42); claims M0324 notes the same. "2023 calling" is inferred from his first pay in October 2023.
- Better: "Monir, a new company worker (first pay October 2023): Tk 5 lakh, the figure his critics put to him and he took as his own."

**MINOR, MAL-06**: "... and that two had come to him that day (Unseen AFRICA, August 2026) [VY0018]."
- Evidence: AHCRIHzGZxo 19:58 to 20:14: the content is right. But August 2026 is the upload date. At 19:08 to 19:42 he dates the filming himself: he applied in December 2025 and six months have passed, so about May 2026.
- Better: "(Unseen AFRICA, filmed about May 2026, uploaded August 2026)".

## countries/singapore

47 changed or new sentences; 17 drawn (seed 20261223). 17 OK, 0 MINOR, 0 ERROR.

The count of 4 cost-givers (sg-cost) and the 2 supply-company workers (sg-supply) recount correctly. Not scored: SIN-05, Tuhin names the supply company (KTNT, also called Acnovate and K2) at PuGjn3t-8ho 2:19 to 2:34. Neither version of the doc has the name. SIN-09: the speaker, Shakil, is not named here but is named elsewhere in the guide.

## countries/brunei

49 changed or new sentences; 17 drawn (seed 20261224). 16 OK, 1 MINOR, 0 ERROR.

**MINOR, BRU-09**: "He also tells viewers who want to come and find no other way to contact him on WhatsApp, and says he will try to help; he names no price [YT0031, FB0002]."
- Evidence: 7Nc1h_zmpsk (12 April 2026) 2:28, 2:38. The content is right, but the sentence has no date and follows an October 2026 video, so it reads as from that one.
- Better: add "(Probashi Hasibur, April 2026)".

Not scored: BRU-15, the speaker turns in V2yNrb-al9Q are muddled around 2:58. claims.csv gives the lines to one man, and the reader couldn't settle that from the transcript alone.

## countries/cambodia

53 changed or new sentences; 17 drawn (seed 20261225). 14 OK, 0 MINOR, 3 ERROR. The counts (11 people, 9 own, 6 paid, 5 held, 3 priced, 2 typing test, 1 ordinary job) recount correctly from claims.csv.

**ERROR, CAM-03** (seller not named): "A man who went on 14 December 2025 with a relative, promised restaurant work through a man from Gazipur, told Jamuna TV (September 2026) ..."
- Evidence: 17eHWSigreE 0:23 "রাব্বি হাসানের মাধ্যমে ... গাজীপুর" (through Rabbi Hasan of Gazipur); 2:29 "আমাদের দালালকে কল করি রাব্বি হাসানকে" (we called our broker, Rabbi Hasan). The rest checks: the dates, the relative (1:08), the shutdown about 15 days later (3:13), the hotel (3:30).
- Correct: "... promised restaurant work by a broker from Gazipur, Rabbi Hasan, ..." (whether to give the name falls under the naming-agencies rule; "broker" at least).

**ERROR, CAM-07** (citation doesn't support the sentence): "The family should find his birth certificate, NID and passport copy on the first day [YT0016, YT0040]."
- Evidence: _jJn89636gM 12:01 to 12:23: the mother went between offices and was told there was no record of him. Neither fact mentions finding these documents. doc-before had the same advice with no citation.
- Correct: drop the citations, as doc-before did, or "Because of this, the family should ...".

**ERROR, CAM-17** (claim stronger than the source; citation doesn't support "sold"): "BMET clearance and a work letter did not protect the men on these videos: Taalash followed men whose clearances named employers they never found [YT0018, YT0019], and Tofayel was let through at Dhaka airport on a construction letter before he was sold [YT0026]."
- Evidence: Lan74N8mqxM 1:02: asked whether he had BMET clearance, Tofayel answers "আমাকে দেয়া হয়েছিল ই ভিসা" (I was given an e-visa), so he names no clearance. "Sold" is in AcK3R8h_-VY 0:00 and 2:30 "চাইনিজ স্ক্যাম সেন্টারে বিক্রি করে দিয়েছিল" (sold me to a Chinese scam centre). That fact is not cited, and YT0026 covers only the airport.
- Correct: "Papers did not protect some of the men on these videos: Taalash followed men whose BMET clearances named employers they never found [YT0018, YT0019], and Tofayel was let through at Dhaka airport on a construction invitation letter and an e-visa, then sold to a scam centre [YT0026, + a fact quoting AcK3R8h_-VY 2:30]."

Not scored: CAM-06, the son's phone call just before the demand (K0076) is not in the sentence; it wasn't in doc-before either.

## countries/japan

86 changed or new sentences; 17 drawn (seed 20261226). 14 OK, 1 MINOR, 2 ERROR. The count of 6 students recounts correctly.

**ERROR, JAP-09** (claim stronger than the source): "**Length:** an intern's first two stages last three years [C0084]."
- Evidence: isa-titp-status.md: stage 1 "（１年を超えない範囲）" (not exceeding one year), stage 2 "（２年を超えない範囲）" (not exceeding two years). These are upper limits. The wording was the same in doc-before.
- Correct: "an intern's first two stages last up to three years in all (up to 1 year, then up to 2) [C0084]."

**ERROR, JAP-13** (citation doesn't support the sentence): "Have someone who can pay what you can't save of the second year's fee without a loan [YT0019]."
- Evidence: h2GFZQ4Yv_0 7:17 supports only the ¥540,000 saved in nine months. "Without a loan" is the guide's own advice. At 7:40 to 8:10 the cited speaker says students cover the gap with ¥200,000 to 300,000 on two or three credit cards or by borrowing from friends. doc-before had the advice with no citation.
- Correct: "The agency owner works out ¥540,000 saved in nine months towards the second year's fee, and says many cover the rest with credit cards or loans from friends [YT0019]. Have someone who can pay that gap without a loan."

**MINOR, JAP-05**: "A man on Abdexplores now at a Japanese school says he has not heard of anyone at his school going home (April 2026) [VY0004, YT0050]."
- Evidence: ithyw8cJ5CU about 10:00. The quote is right, but the speaker is the video's only guest, Piyash (the same id in claims.csv), so "a man" reads as a seventh person. YT0050 is a different claim.
- Better: "Piyash, at university there, says he has not heard of anyone at his school going home (April 2026) [VY0004]."

## countries/south-korea

36 changed or new sentences; 17 drawn (seed 20261227). 14 OK, 1 MINOR, 2 ERROR.

**ERROR, SOU-10** (wrong figure; two statements merged into a range neither said): "... with shopping he first put it at about Tk 2 lakh, then at Tk 1.5 to 1.8 lakh with shopping and weekend outings (January 2026)."
- Evidence: IR4914wWQJs 4:23 "প্রায় ২ লক্ষ" (about Tk 2 lakh, with shopping). At 4:37 "আড়াই তিন লক্ষ টাকা কামাইলে প্রায় ১ লক্ষ ৭০ ৮০ হাজার টাকা খরচই আছে ... ভালোভাবে বসবাস করতে গেলে" (earning 2.5 to 3 lakh, 1.7 to 1.8 lakh goes, to live well). At 5:03 to 5:08, for a family with shopping and weekend outings: "প্রায় ১.৫ লক্ষ টাকা থেকে ১ লক্ষ ৭০ হাজার" (Tk 1.5 to 1.7 lakh). METHOD-videos.md forbids merging figures into a range neither said.
- Correct: "... about Tk 2 lakh with shopping, Tk 1.7 to 1.8 lakh to live well, and Tk 1.5 to 1.7 lakh for a family with some shopping and weekend outings (January 2026)."

**ERROR, SOU-12** (guidance told as a legal cap): "**Room:** an employer who gives housing only may take at most 15% of the monthly ordinary wage (8% for a temporary structure), or 20% with meals (13%) [C0078]."
- Evidence: hrdk-housing-food-deduction.md line 51 "아래의 상한을 준수하도록 지도함" (guides employers to keep within the caps below). The figures are right. The guide's own deductions section says "HRD Korea guides employers".
- Correct: "HRD Korea guides an employer who gives housing only to take at most 15% ...".

**MINOR, SOU-15**: "Sufian advises getting used to hard physical work before you go (This Is Sufian, February 2024) [YT0017]."
- Evidence: lldJ0IUrkMA 10:00 to 10:15 (gym, digging earth). He is speaking to people who applied for fishing work, and the general paragraph drops that.
- Better: "Sufian advises people who applied for fishing work to get used to hard physical work (gym, digging) before they go."

Not scored: the fact text of YT0037 still says "a man on the roster", where claims KR0071 and the doc now say "the same student".

## countries/kyrgyzstan

39 changed or new sentences; 17 drawn (seed 20261228). 16 OK, 1 MINOR, 0 ERROR.

**MINOR, KYR-03**: the counts (3 workers, 2 unpaid) match the claims tags. But the April 2026 worker (qezeO-4KTHA 0:46, 2:27) speaks only of "our" money and gives no case of his own, as claims.csv notes.
- Better: "Of the 3 workers who told their own case, 2 said they were not paid properly; one of them speaks of 'our' money in general and gives no case of his own."

Not scored: KYR-08, the worked interest sum from doc-before is gone, so the 24% line now stands alone. That sum was the authors' own reckoning, not a sourced fact.
