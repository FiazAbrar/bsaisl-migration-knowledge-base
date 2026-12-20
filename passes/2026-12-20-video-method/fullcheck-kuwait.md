# Full check: countries/kuwait video-method rewrite

No paid API was used. Every transcript was read directly by the checker.

## Result

- Sentences checked: all 86 changed or new sentences in `countries/kuwait/doc.md` (against `kuwait/doc-before.md`), plus the 75 removed lines, checked for lost true detail.
- 75 OK, 8 MINOR, 3 ERROR in the list; all are fixed. One more error was found outside the list while settling a Jobs-guide question, and it is fixed too (see the end).
- Errors by type: wrong person, or stronger than the source: 3 (counting the line outside the list); seller label: 1; count, year, figure, kind, citation: 0.
- Shared counts with the Jobs guide (`jobs-kwc-*`, `kw-cleaners-*`) give the same numbers in both guides. `tools/video_counts.py`: all 301 count phrases match. `facts.py cited doc.md`: no MISSING. Rebuilt; the PDF was deleted.

The checker's full notes follow. They also cover the Jobs guide's "Cleaning in Kuwait and Qatar" part, which shares the Kuwait cleaner counts; that part is counted in `fullcheck-jobs.md`.

No paid API was used. Every transcript was read directly (Bangla, plus YouTube's captions where the speaker was unclear). No subagents.

## How it was checked

All listed sentences were checked against the cited facts, the claims rows (person, kind, gain, counts) and the transcript at and around the cited second. Every shared count was rerun with `tools/video_counts.py --list`. The claims tables were also searched for `own` or `saw` people missing from a count. Removed lines were compared with the current text.

## Part A: Kuwait guide (countries/kuwait/doc.md)

- Sentences checked: 86. Removed lines checked: 75.
- Verdicts: 75 OK, 8 MINOR (all fixed), 3 ERROR (all fixed). Error rate 3/86 = 3.5%.
- Errors by type: wrong person or stronger than source 2 (items 5 and 40, the same claim); seller label 1 (item 78, also a lost detail from removed line R69). No errors of count, year, figure or citation.

### Errors

**K5 (Sohel Rana, What the job pays) and K40 (Earning back): speaker unclear, told as his.**
- The doc said "four, he said". The transcript reads: [5:07] "তিন বছরে মনে হয় না উঠবে।" (I don't think it will come back in three years), then [5:10] "না। চার বছর লাগবে। তো তিন বছর পরে তো আপনার কন্টাক্ট শেষ" (it will take four years; after three years your contract ends).
- YouTube's captions put "চার বছর লাগব" in the same turn as the interviewer's "তিন বছর পরে তো আপনার কন্টাক্ট শেষ". So the four years may be Monir Mirza Eid's words, not Sohel's. The old text said "it was said".
- Fix, K5: "four, it was said in the interview, and his company's contract is five years".
- Fix, K40: "more than three years for Sohel Rana (four, it was said in the interview) [VK0006, VK0003, WK0004, WK0026]".
- claims.csv:
  - The `kw-cleaners-years` tag moved from K0162 to K0161 (WK0004, his own "not in three years").
  - K0162 changed from `own` to `heard`, with a note.
  - The count stays at 3.

**K78 (Farm visa): seller label lost.**
- The old text called the man who runs Tushar Mia 16 one "who may be selling". The new text dropped that.
- What he says on video:
  - qvmunt_tOkA 0:47 "আসার ইচ্ছে থাকবে আমাকে কমেন্ট করে জানাবেন বা আমার সাথে যোগাযোগ করবেন" (if you want to come, comment or contact me).
  - 2:19 he gives a price of Tk 3 to 3.5 lakh.
  - 4:18 "আমি সাজেস্ট করব যে আপনারা এই ভিসাটাই আসেন" (I suggest you come on this visa).
- Fix: "says the man who runs Tushar Mia 16, who urges viewers to come on this visa and asks those who want to come to contact him, so he may be selling (June 2024) [YT0060, QK0001, VK0037]". The seller's price was left out, under hard line 1.
- New fact QK0001 (4:18). K0303's gain changed from `contact` to `sells`.

### Minor fixes

- **K10:** "A cook in his restaurant" became "A cook". At iFeITDd04PE 1:44 the helper speaks of cooks in general.
- **K49 and K53:** "two men there since 2017 say" became "one of two men ... says". At IEjY5P4owSA 2:20 and 3:11 the line is one man's.
- **K51:** at 12kDui-a7Ms 2:41 Abdul Hakim says "অনেকদিন ঘুইরা তারপরে পাওয়া যায়" (you find it after going round for many days). Changed to "nobody finds it easily on arrival: those who look, at their own risk, find it only after going round for many days".
- **K61:** the AC technician's 12-hour pay at 4a7BsFO2j3M 4:07 is "200 থেকে 250 300 প্লাস". Changed to "KD 200-250 or more".
- **K66:** "if the company gives none" became "if the job gives none". The guard is on a house visa and speaks of people who work outside (zTeMfThCSWw 3:58).
- **K68:** at iqerLe4-DSg 2:28-2:37 the speaker lines for the KD 350 stay-on cost are not labelled, and could be the presenter's. Changed to "it is said in the interview with Alamin and Riyad". The YT0008 claim text and the K0248 claim were changed to match.
- **K72:** Asikul (L7PciTgDE3g 1:42) says "একটি ভালো প্রতিষ্ঠান বা কোম্পানিতে আকামা লাগিয়ে সেখানেই ... কাজ করা" (put your residence at a good company and work there). Changed to "with a good company and to work there".

### Other changes

- claims.csv had two rows with id KV004. The Riyad row is now KV041, citing fact VK0041.

### Notes, OK as written

- The Sarail cleaner says he sends about Tk 30,000 (vyXp_jRGQqQ 2:56). In the same video he agrees that about Tk 18,000 is left after food and room (1:07-1:11). Both are his words; the doc uses the first.
- The KD 90 rule line (FPuqqwT2Td0 1:36) is in Sohel's turn by the captions. The Kuwait doc's "it was said in the interview" fits.
- In 17 people, the Marafie striker (2019), the school-cleaner striker (2022) and the KUWAIT INfORMATION driver are left out. None of them is cited in this guide's video section, and the count sentence points drivers to the Jobs guide. So 17 holds.

## Part B: Jobs guide, "Cleaning in Kuwait and Qatar" (global/jobs/doc.md)

- Sentences checked: 28. Removed lines checked: 8.
- Verdicts: 20 OK, 5 MINOR (fixed), 3 ERROR (fixed). Error rate 3/28 = 10.7%.
- Errors by type: wrong person or stronger than source 2 (J204, J213); wrong fact, a missing first-hand case 1 (J226). No errors of count, year, figure, seller label or citation. Removed lines: no true detail lost. "By our sum..." and "So don't count a second shift..." were our own sum and our own advice, cut by rule.

### Errors

**J204:** "four, he expects [WK0232]". This has the same speaker problem as K5. Fix: "four, it was said in the interview [WK0232], and his company's contract is five years [VC0052]". Jobs claims C0195 changed from `opinion` to `heard`, with a note.

**J213:** "Alamin ... and Riyad ... each paid Tk 7 lakh, get KD 75 and spend KD 30 a month". Only Riyad gave a monthly cost: iqerLe4-DSg 2:10-2:12 "প্রত্যেক মাসে খরচ ৩০", after he gives his name at 1:54. Fix: "each paid Tk 7 lakh and get KD 75, and Riyad spends KD 30 a month".

**J226:** "No woman cleaner ... and nobody who did well enough not to complain told their own story" is wrong on two counts:
- Nipa told her own case. PXZ1twE__8I 1:18: "আমিও একজন ক্লিন কোম্পানিতে বর্তমানে আছি আমার বেতনও ৭৫ দিনার" (I am with a cleaning company now, my pay is also KD 75). 1:27: "আমি গত দেড় বছরে কিছুই করতে পারিনি" (in the last year and a half I could do nothing).
- Alamin says the pay and job fully matched what he was told and that he is well. iqerLe4-DSg 0:37: "সম্পূর্ণ মিল পাইছি। আলহামদুলিল্লাহ ভালো আছি।" The same section already cites this (VC0024).

Fix: "One woman cleaner told her own case: Nipa from Dinajpur, a year and a half with a cleaning company on KD 75, says she has been able to do nothing with her pay in that time (Monir Mirza Eid, September 2026) [QL0001, QL0002]. No cleaner who was sent home told their own story; the two men who earn more work nine or ten hours [VC0006, WK0028]."

To support it:
- yt-PXZ1twE__8I.md was copied into global/jobs/sources and registered.
- Facts QL0001 and QL0002 were added.
- Jobs claims rows QL001 and QL002 were added for Nipa, with no count tags.

This settles the open item in the Kuwait pass README. Both guides now count 11 men who clean and give Nipa as a separate case.

### Minor fixes

- **J203:** "the interviewer said" became "it was said in the interview". The captions put the KD 90 rule line in Sohel's turn: ">> 90 দিনার নিয়ম করছে সরকার থেকে ... >> হতে পারে সময় লাগবে".
- **J207:** the Gafargaon man first says he was told KD 90 (OjvF0RLPM9s 2:03 "বলছিল ৯০ টাকা"), and later says about KD 120 (5:10). The two accounts are now both given ("though earlier in the video he says he was told KD 90"), with new fact QL0003.
- **J218:** "an older cleaner on strike at the Marafie company" became "an older worker". The transcript (ahb65bTd2O8) calls him "চাচা" (uncle) and names Marafie workers, but never says he is a cleaner.
- **J219:** "Eleven Bangladeshi cleaners in Kuwait" became "Eleven Bangladeshi men who clean in Kuwait", since Nipa is now named. The jobs counts.tsv phrase for `jobs-kwc-told` was updated to match.
- **J222:** "KD 90 ... since 2025" became "KD 90 ... on visas issued since August 2025". The Kuwait guide says workers already there are not covered.

## Shared counts (both guides)

`jobs-kwc-told` 11, `jobs-kwc-cost` 8, `kw-cleaners-pay` 9, `kw-cleaners-pay75` 7, `jobs-kwc-promised` 3, `jobs-kwc-known` 2, `kw-cleaners-sent` 4. Every listed person was checked against the transcripts, and both guides give the same numbers.

`kw-cleaners-sent` already includes Riyad in both guides. That open item in the Kuwait README is already settled.

No count number changed. Only the tag for `kw-cleaners-years` moved between Sohel's rows (K0162 to K0161), and the `jobs-kwc-told` phrase in the jobs counts.tsv changed.

## Not settled

- Who says "four years" at FPuqqwT2Td0 5:10, and who gives the KD 350 at iqerLe4-DSg 2:37, can't be told from the transcript or captions. Both are now worded as "it was said in the interview".
- "Longer hours raise the pay" (Jobs, the Ismail paragraph) was not on my list; another agent added it. It is a generalisation from two men (KD 95 for 9 hours, KD 98 for 10). I left it.
- `video_counts.py` reports other people's problems in global/jobs: `jobs-sariders-month`, `sa-shoppump-employer` (2 phrases), `sa-shoppump-supplier`, `sa-shoppump-pay`. All Kuwait and jobs-kwc counts match.
- facts.py cited shows no MISSING in either doc.

## Outside the list: the KUWAIT INfORMATION man

The Jobs guide's checker asked whether the man who runs KUWAIT INfORMATION is a company driver, as the Kuwait guide said ("who drives for a company" [GV0028]). He isn't shown to be one. In Pp923JYf0Sg he speaks of company drivers in general and in the second person ("আপনি যে গাড়িটা চালাচ্ছেন কোম্পানির", 1:09, "the company car you drive"). In KTyeEI7rXcU, 1:15, he says only that he holds a three-year licence ("যেমন আমি তিন বছরের জন্য পাইছি", "for example, I got one for three years"). Fix: "The Bangladeshi who runs KUWAIT INfORMATION said in June 2026 that companies cut the money from a driver's pay without saying which fine it was [GV0028]." The Jobs guide's Kuwait drivers count stays at 4.
