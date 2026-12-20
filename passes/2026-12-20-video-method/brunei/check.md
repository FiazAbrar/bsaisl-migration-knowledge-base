# Check of the Brunei video-method pass (countries/brunei/doc.md)

Second reader, 20 December 2026. No paid API. The sample is the 15 sentences given in the brief, drawn by script from the 49 changed or new sentences (weighted 3x for counts and 4x for the people-say parts, seed 20261220). For each one I read the cited facts (`facts.py cited`), the claims.csv rows, and the Bangla transcript at the cited second, a minute either side. I compared each with the same place in doc-before.md and recounted every count with `video_counts.py --list`. All the transcripts I needed were there.

## Sample

| # | Line | Sentence (start) | Verdict |
|---|---|---|---|
| S01 | 244 | We counted 3 Bangladeshis who told their own story of work in Brunei on video | OK |
| S02 | 250 | Ratan, a Bangladeshi driver there for 12 years ... Tk 2.5 to 4 lakh ... two years | OK |
| S03 | 252 | **The interview.** We found 2 people on video who applied to BOESL | OK |
| S04 | 252 | He believes a ring decides who is picked | ERROR |
| S05 | 256 | Only 1 of the 3 workers who told their own story on video gave his own pay | OK |
| S06 | 257 | **Rain.** ... a day of rain is a day without pay | OK |
| S07 | 258 | He says it of the companies there, not of his own pay slip | OK |
| S08 | 259 | **Medical and insurance.** Hasibur says the worker pays these himself | MINOR |
| S09 | 261 | **No work at first.** In February 2023 Arif said | OK |
| S10 | 262 | **Rooms.** Arif lived in a wooden room ... Falau | OK |
| S11 | 267 | No one on video gave every number | OK |
| S12 | 272 | None of the 3 workers on video said what he paid to go | OK |
| S13 | 521 | **A message with a link in BOESL's name.** ... more than fifty | OK |
| S14 | 521 | **How to spot it:** | OK |
| S15 | 521 | A BOESL IT officer said | OK |

**Totals: 13 OK, 1 MINOR, 1 ERROR. Error rate = 1/15 = 7%.**

## Items

**S01 OK.** `video_counts.py --list bn-workers` = 3: arif-bdarif-brunei (B0001b, B0002), hasibur-brunei (B0029), sumon-khan-brunei (B0051). All are `own`. Arif, 2BLk7BZP8L8 0:27: "আমি দীর্ঘ প্রায় পাঁচ বছর ধরে ব্রুনাই আছি". Hasibur, 6Wf_G4HzUE0 1:33: "ডেইলি 20 টাকা হাজিরা". Sumon Khan, PrHcUc92jzM 5:53: "আমি ব্রুনাইতে সাত আট বছর ছিলাম", and 10:00 he struggled "১৫, ১৬, ১৭ সালে", which gives "from about 2015". Who is left out is right. The graveyard man is told by the presenter and is not on camera. Ratan and the Sherpur man give only `heard` or `opinion` lines. Side note, outside the sample: Ratan gives his own car-hire prices (V2yNrb-al9Q 9:10, "পার ডে ৬০ ডলার, ৭০ ডলার, ৮০ ডলার"), so "not of their own pay" in the next sentence is loose for him. Those are hire prices, not a wage, so I didn't change it. At 5:59 someone says "আমি তো নিজে নিজেই ভিসা করছি ... ১৪০০ টাকা ভিসার ... ১৫০০ টাকা ইন্স্যুরেন্স". From the context this is most likely the visiting presenter's own visa, not a worker's cost, so "Neither said what he paid" stands.

**S02 OK.** V2yNrb-al9Q 10:16: "দালাল দুই তিন দালালের হাত পাইলে ৩ লাখ টাকা আড়াই লাখ, ৩ লাখ, ৪ লাখ ও নিয়েনে". 10:25: "ঐ দুই বছর তো লাগবেই টাকা". He is the driver introduced at 8:25–8:47 ("আমাদের ড্রাইভার ... ১২ বছর ধরে ... রতন"). The seller label ("drives visitors around for hire") is backed by 9:06–9:18. The kinds (`heard`, `opinion`) fit "told ... that".

**S03 OK.** `--list bn-boesl` = 2: sumon-khan-brunei (B0041) and boesl-victims (B0009). Sumon, 0:00: "এপ্লাই করার প্রায় এক মাস পরে মোবাইলে এসএমএস পাই". Victim, P1ODSobLxFs 2:22: "আমি আবেদন করছি BOESL এর মাধ্যমে BOESL এর ওনাদের নিজস্ব ওয়েবসাইটে", and 1:50 tells what followed. "An applicant" is one speaking victim, so one id is right here.

**S04 ERROR (true detail lost).** PrHcUc92jzM 8:13–8:46: "আমি শুধু এই ইন্টারভিউটা দেই বা এপ্লাইটা করি জাস্ট দেখার জন্য ... আমি 95% শিওর ছিলাম যে এটা একটা চক্রের মাধ্যমে হয় ... আগে যারা দিছে ... তাদের অভিজ্ঞতা থেকে". The new basis ("from what earlier applicants told him") is right. The problem is what the rewrite lost:
- doc-before had "and thought so before he went". The new sentence no longer says he held the belief before the interview, or that he applied only to see how it runs.
- doc-before ended the paragraph with "Be ready to name the tools and steps of the trade you apply for." The rewrite dropped that line, and it isn't anywhere else in the doc. YT0024 backs it (9:21: "আচ্ছা বলেন তো এই কাজে কি কি জিনিস ব্যবহার হয়").
- Fix: "He was 95% sure before he applied that a ring decides who is picked, from what earlier applicants had told him, and says he applied mainly to see how it works; he gives no proof [YT0026]. Be ready to name the tools and materials of the trade you apply for [YT0024]."
- **Fixed** in doc.md line 252.

**S05 OK.** `--list bn-workers-pay` = 1 (hasibur-brunei, B0029). Arif gives no amount for his own pay. He has "যা বেসিক তাই কামাইছি" (4:11), and at 2:25 Falau paid him for 29 of 30 days, again with no sum. Sumon Khan gives no pay.

**S06 OK.** V2yNrb-al9Q 3:30–3:39: "যেগুলা বাঙালি কোম্পানির ... দৈনিক হাজিরা। বৃষ্টি হইলে ওদের কাজ বন্ধ, আমার হাজিরাও বন্ধ". "আমার" is the speaker's generic voice inside a line about "them", so `heard` fits. "The same man" refers back to the three-and-a-half-years man in the line before.

**S07 OK.** 7Nc1h_zmpsk 0:36–0:41: "আপনি তিন মাস কাজ করলে দুই মাসের বেতন পাবেন। অর্থাৎ যতদিন কাজ করবেন, আপনার এক মাসের বেতন কোম্পানির হাতে থাকবে". It is told in the general "you". He never mentions his own slip.

**S08 MINOR.** 7Nc1h_zmpsk 0:45: "মেডিকেল খরচ নিজের করতে হবে, ইনসুরেন্স নিজের করতে হবে". This is a general line (B0034 `heard`).
- Problem: "without saying what he paid" implies that Hasibur himself paid, which he doesn't say.
- Fix: "Hasibur says the worker pays these himself (April 2026), and gives no sum [YT0008]."
- **Fixed** in doc.md line 259. Outside the sample, line 319 already reads "the worker pays ... himself", so it needs no fix.

**S09 OK.** 2BLk7BZP8L8 6:01–6:09: "প্রথম আসলে অনেকে হয়তো কাজ পাবেন না বা দুই এক মাস বইসা থাকবেন ... আমাদেরও এরকম হইছে, আমারও". 4:06–4:11: "যেমন আমি দুই বছরে যা বেসিক তাই কামাইছি". "Five years earlier" comes from 0:27.

**S10 OK.** 2BLk7BZP8L8 5:04: "সাইডের ছোট টিনের ঘরে বা কাঠের ঘরে, আমি ছিলাম কাঠের ঘরে". 5:08–5:12: "ফালাউতে কাজ করছি, ওখানে স্টিলের ঘর ছিল বড় বড় ... এসি". 5:19: "আমি বড় এক কোম্পানিতে কাজ করছি, কাঠের ঘরে ছিলাম". VY0003's link (t=304, 5:04) lands on "I was in a wooden room". The "big company" words in its quote come at 5:19, 15 seconds later. I left the link alone: it lands on the right passage, and facts.csv may only take new VZ rows. That Falau is a firm rests on 2:19 ("ফালাউ এই দেশে যারা আছে পুরান"), which places it among the big companies he names. It is likely, but the video never names it as a company.

**S11 OK.** This is a method line. YT0010 and YT0016 are the two video numbers the sums use.

**S12 OK.** None of the three gives a cost to go. Hasibur names only who brought him (6Wf_G4HzUE0 2:30, "ইনি আমাকে বিদেশে নিয়ে আসছিল"), with no sum. Arif and Sumon Khan give none. The "all men" from doc-before's "few people, all men" is still in line 244 ("none by a woman").

**S13 OK.** P1ODSobLxFs 0:29–1:12: "ফি বাবদ পরিশোধ করেন ১০০ টাকা ... মোবাইলে মেসেজ আসে ইন্টারভিউ কল পেতে আবার আবেদন করতে হবে ... BOESL এর লোগোসহ একটি লিংকে ... বিকাশ পেমেন্ট অপশনে গেলেই খালি হয়ে যাচ্ছে একাউন্ট। এর শিকার ব্রুনাই যেতে ইচ্ছুক অর্ধশতাধিক". This is new text with nothing to compare in doc-before.

**S14 OK.** It is drawn from 3:15 ("BOESL এর মেসেজ শুধু BOESL নামে থাকবে") and 3:23 ("BOESL কখনো এভাবে ... লিংক পাঠায় না"). "Apply or pay again" fits the message asking for a fresh application through a payment link. The cross-reference to Dalal scams, "Online job adverts, Facebook and WhatsApp scams, and fake government sites", exists (global/dalal-scams/doc.md line 663).

**S15 OK.** 2:59 introduces "আইটি বিভাগের দায়িত্বপ্রাপ্ত এই কর্মকর্তা", and 3:08–3:15 is his line. 3:23 is the ministry. The diarisation labels the IT officer "C", the same label as the victim, but the narration makes clear who is speaking.

## After fixing

- `facts.py cited doc.md | grep -c MISSING` = 0.
- `video_counts.py`: bn-boesl 2, bn-workers 3, bn-workers-pay 1. No Brunei problems. No count changed, so claims.csv and counts.tsv are unchanged.
- No new facts were needed.

Coordinator, after the check: the restored "Be ready to name the tools and materials of the trade you apply for" was taken out again: it is our own advice from one case, and the true detail (the interviewer asked which tools and materials the trade uses, YT0024) stands in the sentence before it. VY0003's link moved to 5:19, where its words are said.
