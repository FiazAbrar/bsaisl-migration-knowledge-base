# Measure 2, batch D: error rate after the full check

Independent measurer. I did none of the writing or checking, and I edited no guide. No paid API was used.

**Guides, in order (index from 0):** global/services, global/women, global/skills, global/money, global/coming-home, global/departure.

**How the sample was drawn:**
- Changed or new means any sentence of doc.md not found word for word in passes/2026-12-20-video-method/<guide>/doc-before.md. The splitter is the one in sample_six.py.
- 17 were drawn uniformly with `random.Random(20261222 + i).sample`, where i is the guide's index above. The sampler is /tmp/measureD2/draw.py, outside the repo.

**How each sentence was checked:** one second reader per guide, working in parallel. Each read the sentence against `facts.py cited`, claims.csv and the transcript or saved source at the cited second, and compared the passage with doc-before.md. Every source needed was found.

| Guide | Changed/new | Drawn | OK | MINOR | ERROR |
|---|---|---|---|---|---|
| global/services | 113 | 17 | 16 | 1 | 0 |
| global/women | 71 | 17 | 15 | 2 | 0 |
| global/skills | 69 | 17 | 15 | 2 | 0 |
| global/money | 62 | 17 | 14 | 3 | 0 |
| global/coming-home | 69 | 17 | 14 | 3 | 0 |
| global/departure | 44 | 17 | 17 | 0 | 0 |
| **Total** | 428 | 102 | 91 | 11 | 0 |

**Error rate: 0/102.**
- With 0 errors in 102, the 95% upper bound is about 2.9%. The sample can't show the true rate is at or below 1%; it only shows the rate is low.
- Four MINOR items sit near the error line under a strict reading: D-services-11 (wrong speaker), D-skills-14 (merged disagreement), D-coming-home-07 (half the sentence uncited) and D-coming-home-09 (a general estimate told as his own figure). Counted as errors, the rate would be 4/102, about 3.9%. They are marked "Borderline" below.

## global/services

113 changed or new; 17 drawn (seed 20261222). 16 OK, 1 MINOR, 0 ERROR.

### Minor
- **D-services-11 (borderline: wrong speaker).**
  - Sentence: "The mother of Sohag Molla, 20, of Shailkupa, Jhenaidah, says that Royel Sheikh of Khudro Royna, a broker who has lived in Cambodia for some years and had taken him there, asked for a signed stamp paper and said the ticket would follow."
  - Evidence: in yt-L52Ey_9tH5E (Eagle TV) at about 3:22, the mother never names the broker: "স্টামের সই দেন ... তারপরে আপনার টিকিট দেব ছেলের". The name and the description are the reporter's (0:00–0:25: "ক্ষুদ্র রয়না গ্রামের জামিরুল শেখের ছেলে রয়েল শেখ। রয়েল শেখ বেশ কয়েক বছর যাবত কম্বোডিয়ায়"). claims.csv splits the two (TR0085 is the mother, TR0126 the reporter).
  - Correct: "The mother of Sohag Molla, 20, of Shailkupa, Jhenaidah, says the man who held him asked for a signed stamp paper and said the ticket would follow. Eagle TV names the broker who took him there as Royel Sheikh of Khudro Royna, who has lived in Cambodia for some years."

## global/women

71 changed or new; 17 drawn (seed 20261223). 15 OK, 2 MINOR, 0 ERROR.

### Minor
- **D-women-07.**
  - Sentence: "...relatives and neighbours already there, who vouched for them [WM0205]."
  - Evidence: yt-9TbzGwcI9ko 1:34, "ভরসা দিচ্ছেন" means they reassure the women, not that they guarantee them to a third party.
  - Correct: "who reassured them".
- **D-women-17.**
  - Sentence: "Every woman in the film (uploaded by Sahos Mostafiz, May 2022) is one OKUP had helped [WM0049]."
  - Evidence: the claim is true of the film (yt-Jo7uwHFokpQ at 2:35, 5:22, 10:12, 11:51, 13:29, 17:03 and 18:13), but WM0049 supports only one woman's Tk 25,000.
  - Correct: cite the other women's rows too, or add one fact row covering the whole film.

## global/skills

69 changed or new; 17 drawn (seed 20261224). 15 OK, 2 MINOR, 0 ERROR.

### Minor
- **D-skills-14 (borderline: merged disagreement).**
  - Sentence: "He and the vlogger put tiling helpers in general at SR 85 to 90 a day to start, ordinary tile layers at SR 120 to 140, and the best up to SR 200 [TR0139, TR0140]."
  - Evidence: BDK9JGBMTJo. SR 120 to 140 is the vlogger's (6:00). The tile layer himself says SR 150 to 200 (6:26), and in Riyadh SR 110 for labourers and SR 140 to 170 for tile layers (9:23). The helper start of SR 85 to 90 is his (9:45).
  - Correct: "New tiling helpers start at SR 85 to 90 a day, he said [TR0139]. The vlogger put ordinary tile layers at SR 120 to 140 and the best at up to SR 200 [TR0140]. The tile layer himself put full tile layers at SR 150 to 200, and in Riyadh labourers at SR 110 and tile layers at SR 140 to 170 (6:26, 9:23)." The last two figures need fact rows.
- **D-skills-17.**
  - Sentence: "Private courses cost at least Tk 20,000 to 25,000, and Tk 30,000 to 35,000 at some places, says the presenter of the channel JMS Study Center (August 2025) [TR0122, TR0193]; he names no centre."
  - Evidence: Nm7LmShmOLE 0:29–0:47. The quote matches, but the claim is `heard`, and he uses the figure to promote the free government course.
  - Correct: "The presenter of JMS Study Center, promoting the free government course, says private courses cost at least Tk 20,000 to 25,000 and up to Tk 30,000 to 35,000 at some places (August 2025) [TR0122, TR0193]; he names no centre and no one who paid."

## global/money

62 changed or new; 17 drawn (seed 20261225). 14 OK, 3 MINOR, 0 ERROR. The counts were rechecked with tools/video_counts.py: mn-lost-at-home 4, mn-lost-bank 2, mn-comments-well 2, all matching the doc.

### Minor
- **D-money-05.**
  - Sentence: "Sohel, of Mora village near Boalmari, Faridpur, who went to South Korea in 2008, bought land there in 2010-11 ..."
  - Evidence: yt-n4ve888Vu9k 1:23–1:29. Mora is "in" Boalmari upazila, and he went "পড়ালেখার জন্য" (to study), then stayed in business. "To study" was missing from doc-before too, so nothing was lost in the rewrite. "Bought land there" reads as South Korea; the land is at home.
  - Correct: "Sohel, of Mora village in Boalmari, Faridpur, who went to South Korea in 2008 to study and stayed there in business, bought land at home in 2010-11 ..."
- **D-money-12.**
  - Sentence: "Alim's case against his wife was dismissed [HM0084]."
  - Evidence: yt-Sr0DhXcNAoE 18:22. It is his own account of one side.
  - Correct: add "he says".
- **D-money-01.** No change needed. "Officer who works at a government bank" is one fair reading of the garbled line at 0:51.

## global/coming-home

69 changed or new; 17 drawn (seed 20261226). 14 OK, 3 MINOR, 0 ERROR.

### Minor
- **D-coming-home-04.**
  - Sentence: "A man in Ashuganj had his chicken farm planned before he left for home, and began it in 2012."
  - Evidence: yt-kCNpvZqhWOw, "আমি বিদেশ থাকাকালীন আমার চিন্তাভাবনা ছিল ... একটা মুরগির ফার্ম করব". That is an idea, not a plan.
  - Correct: "already had a chicken farm in mind while he was abroad".
- **D-coming-home-07 (borderline: citation).**
  - Sentence: "The house in Dhaka took Tk 50,000 to 60,000 a month out of it, and the loans he took to keep it open took another Tk 60,000 [HM0129]."
  - Evidence: yt-Cerlam3ixkk 1:51–1:57 supports both figures, but HM0129 covers only the Tk 60,000. The Tk 50,000 to 60,000 is HM0106, which is cited two sentences later.
  - Correct: cite [HM0106, HM0129].
- **D-coming-home-09 (borderline: general told as own).**
  - Sentence: "... grows his grass himself, and says an animal costs him about Tk 100 a day that way [HM0085]."
  - Evidence: yt-xJadyw2Kboo 16:38–16:53, "এভারেজ বলেন ... সব যদি সে ঘাস উৎপাদন করতে পারে ... প্রতিটা গরুতে মোটামুটি 100 টাকা". That is an average for anyone who grows all his grass, not his own cost.
  - Correct: "grows his grass himself; asked for an average, he reckons someone who grows all his grass spends about Tk 100 a day on each animal."

## global/departure

44 changed or new; 17 drawn (seed 20261227). 17 OK, 0 MINOR, 0 ERROR.

Outside the sample, not scored: the old closing paragraph (doc-before.md line 338) is gone. Its pointer "the country you fly to can still turn you back (see Refused entry at the destination)" was true and useful; the other two lines were uncited advice.
