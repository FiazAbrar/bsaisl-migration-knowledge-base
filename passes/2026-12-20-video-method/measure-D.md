# Measure D: error rate after the full check

Independent measurer. I did none of the writing or checking, and I edited no guide. No paid API was used.

**Guides:** global/services, global/women, global/skills, global/money, global/coming-home and global/departure. countries/kuwait was dropped from this batch on the coordinator's instruction, because its full check is still running. It will be measured later with global/jobs.

**How the sample was drawn:**
- Changed or new means any sentence of doc.md that is not found word for word in passes/2026-12-20-video-method/<guide>/doc-before.md. The sentence splitter is the same as in sample_six.py.
- 17 were drawn uniformly at random, with `random.Random(20261221 + i).sample`, where i is the guide's 0-based index in the list above.
- The sampler is /tmp/measureD/draw.py, outside the repo.

**How each sentence was checked:**
- One second reader per guide, working in parallel. Each reader read the sentence against `facts.py cited`, claims.csv and the Bangla transcript or saved source at the cited second, and compared the passage with doc-before.md.
- I re-checked the one ERROR myself against doc.md, doc-before.md and the GOSI page.
- Every source needed was found.

| Guide | Changed/new | Drawn | OK | MINOR | ERROR |
|---|---|---|---|---|---|
| global/services | 109 | 17 | 15 | 1 | 1 |
| global/women | 71 | 17 | 14 | 3 | 0 |
| global/skills | 67 | 17 | 16 | 1 | 0 |
| global/money | 61 | 17 | 15 | 2 | 0 |
| global/coming-home | 69 | 17 | 15 | 2 | 0 |
| global/departure | 44 | 17 | 15 | 2 | 0 |
| **Total** | 421 | 102 | 90 | 11 | 1 |

**Error rate: 1/102, about 1.0%.**
- This sample can't show that the true rate is at or below 1%. With 1 error in 102, the 95% upper bound is about 5.3%. The sample is evidence that the rate is low, not proof that it meets the target.
- MINOR items are wording or precision only. They are listed separately and not counted.

## global/services

109 changed or new sentences; 17 drawn (seed 20261221). 15 OK, 1 MINOR, 1 ERROR.

### Errors

- D-services-05 (line 832, "If he is hurt at work"). The citation doesn't support the sentence.
  - Sentence: "If it hasn't, report it yourself: in Saudi Arabia, to GOSI on 199044, free there [TR0139]."
  - Evidence:
    - TR0139 supports only the number: sources/gosi-occupational-hazard.md line 699, "Toll Free 199044".
    - The same page puts the duty on the employer. Line 355: "The employer should notify the approved treatment body or the concerned GOSI office about the injury". Line 360: within three days of being told.
    - TR0155 says only that the worker tells the employer within seven days.
    - No GOSI source in global/services or countries/saudi-arabia says a worker can report his own injury.
    - In doc-before the general "report it yourself" was cited to [TR0091], a Singapore video. The rewrite moved TR0091 to Singapore only, so the Saudi instruction now has no support. I confirmed this against both texts.
  - Correct version: "Ask whether the company has reported it: in Saudi Arabia GOSI says the employer reports an injury within three days of being told [gosi-occupational-hazard]. If it hasn't, call GOSI on 199044 (free) and ask what to do [TR0139]." Plus a "Need to know": can a worker report his own injury to GOSI if the employer doesn't?

### Minor (not counted)

- D-services-03 (line 519): "The bank's own rule is a decision within 7 working days of a complete application [OV0013]."
  - Evidence: pkb-migration-loan-page.md lines 282-284: "সেবা প্রদানের সময়সীমা: যথাযথ কাগজপত্রসহ আবেদন প্রাপ্তির পর ৭ (সাত) কর্মদিবস". That is a time limit for the service. It doesn't say "decision".
  - Fix: "The bank's own page gives 7 working days from a complete application as its time limit for the service [OV0013]." The claim on OV0013 in facts.csv has the same wording.

## global/women

71 changed or new sentences; 17 drawn (seed 20261222). 14 OK, 3 MINOR, 0 ERROR.

### Errors

None.

### Minor (not counted)

- D-women-06: "The everyday Saudi Arabic taught in the course is not enough, said a person who works with women migrants in BBC Bangla's November 2019 report..." [WM0016]
  - Evidence: at 3:08 the speaker says "আমরা যেটা শেখাই সেটা এনাফ না" ("what we teach is not enough"), so he is on the teaching side. The old text said "a trainer".
  - Fix: keep the narration's introduction, but add that he speaks of "what we teach".
- D-women-11: "She left her employer's house and lived with him in Riyadh..."
  - Evidence: yt-OU1k6cSuTZM 3:02: "ও আমাকে একটা বাসা ভাড়া নিয়ে দিচ্ছিল ... ও সবসময় থাকতো না ... মাসে বা সপ্তাহে দুই একবার আসা-যাওয়া করতো". The narration at 6:30 says "একসাথে থাকতেন". The sentence was carried over from the old text.
  - Fix: "...for a room he rented for her in Riyadh, where he came once or twice a week or month."
- D-women-17: "OKUP made the film, and every woman in it is one OKUP had helped [WM0049]."
  - Evidence: every speaker credits OKUP (for example 2:35 and 18:13), so the second half holds. But the video was uploaded by the channel Sahos Mostafiz, and no saved text names OKUP as the maker. The old text ("its film") had the same gap.
  - Fix: "Every woman in the film (uploaded by Sahos Mostafiz, May 2022) is one OKUP had helped [WM0049]."
  - Note: this is borderline. It could be read as a claim stronger than the source. I kept it MINOR because the unsupported part is who made the film, which changes no fact a migrant acts on, and it was already in the old text.

## global/skills

67 changed or new sentences; 17 drawn (seed 20261223). 16 OK, 1 MINOR, 0 ERROR.

Also checked: `tools/video_counts.py` gives sk-saudi-pay-gap = 4, which matches "Four men" in D-skills-01.

### Errors

None.

### Minor (not counted)

- D-skills-17 (line 317): "The head of Bhorosha Institute in Dhaka... says care can be taught here but the language isn't, so few reach Japan [TR0120]."
  - Evidence: the quote checks (yt-QdBBr91b1cg 4:17: "কেয়ারগিভিং শিখাতে পারলেও আমরা ভাষাটা শেখাতে পারছি না").
  - Problem: no saved words give him the title "head". At 4:35 he speaks only as one of "যারা ম্যানেজমেন্টে আছেন" (those in management). The seller label holds: the institute placed 352 people (2:41).
  - Fix: save the on-screen title as evidence, or write "Someone from the management of Bhorosha Institute...".

## global/money

61 changed or new sentences; 17 drawn (seed 20261224). 15 OK, 2 MINOR, 0 ERROR.

Also checked: the count of 4 in D-money-07 matches claims.csv and counts.tsv.

### Errors

None.

### Minor (not counted)

- D-money-06 (line 175): "Never read out a code that comes by SMS, the police's cyber crime unit says [HM0039]."
  - Evidence: W-GGlpCI3Mw (News24). The deputy commissioner describes fraudsters asking for "পিন অথবা ওটিপি". His advice is "অপরিচিত কাউকে ... মোবাইলের পাসওয়ার্ড না দেওয়ার". He never words it as a rule about SMS codes.
  - Fix: "Never give a PIN or a code from a message to anyone you don't know: fraudsters ask for exactly that, a deputy commissioner of the police's Cyber and Special Crime division says (News24, June 2021)."
- D-money-17 (line 523): "...a Bangladeshi in Saudi Arabia who makes videos for workers there..."
  - Evidence: HoEzxNk9Dss 0:53: "আমরা যেহেতু প্রবাসী". He speaks to all migrants, not only workers in Saudi Arabia. "Risk" (7:18) and "do the sum" (5:32) are supported.
  - Fix: "...who makes videos for people abroad".

## global/coming-home

69 changed or new sentences; 17 drawn (seed 20261225). 15 OK, 2 MINOR, 0 ERROR.

Also checked: `tools/video_counts.py` gives ch-told = 17, which matches D-coming-home-01.

### Errors

None.

### Minor (not counted)

- D-coming-home-02: "Two of the five sell animals: the quail farmer in Fulbaria sells chicks and the cow keeper in Dhaka sells bulls from his farm."
  - Evidence: the Ghatail couple also sell cows (yt-g9XUNAzs1WQ 2:02: "কিছু রিজার্ভ গাভী বিক্রি করে… প্রফিট আসে"). The seller labels themselves are right (Amin Agro 21:57; PSP Bangla 7:53-8:15).
  - Fix: "Two of the five offer animals to viewers: ..."
- D-coming-home-16: "One commenter wrote around April 2026 that the message with his money had come [HM0112]."
  - Evidence: yt-comments-raise.md, about April 2026: "আমার 13500 টাকা র একটা ম‍্যাসেজ আসছে". That is a message about Tk 13,500. He doesn't say the money itself arrived.
  - Fix: "...that a message about his Tk 13,500 had come."

## global/departure

44 changed or new sentences; 17 drawn (seed 20261226). 15 OK, 2 MINOR, 0 ERROR.

### Errors

None.

### Minor (not counted)

- D-departure-02: "In that recording the page refused a file over 200 KB, so make the picture smaller [PV0005]."
  - Evidence: yt-kUIauw46ulA 4:05: "200 kb-র উপরে আমাদের এটি নেয় না, সো আমরা ফটোশপে নিয়ে চলে আসবো". He states the limit and shrinks the file before uploading. No refusal is shown on screen. "Refused" was already in doc-before.
  - Fix: "In that recording Bokhtiar Tech says the page doesn't take a file over 200 KB and shrinks the challan before uploading..."
- D-departure-12: "Jahangir (a pseudonym), who works in Dubai, says his wife and daughter were stopped at Chattogram airport."
  - Evidence: Dhaka Post, line 74: "আমি এখানে দুই বছর আগে এসেছি ... বিমানবন্দরের ইমিগ্রেশন পুলিশ প্রথমে তাদের আটকে দেয়". The article says he lives in Dubai, not that he works there, and that immigration police stopped them.
  - Fix: "Jahangir (a pseudonym), who went to Dubai two years earlier, says immigration police at Chattogram airport stopped his wife and daughter."

