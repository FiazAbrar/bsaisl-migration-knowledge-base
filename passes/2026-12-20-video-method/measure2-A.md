# Measure 2, batch A: error rate after the full check

Guides, in order (index from 0): Saudi Arabia, Qatar, United Arab Emirates, Oman, Lebanon, broker scams (global/dalal-scams), Germany, Kuwait. Target: 1% or fewer errors.

**How the sentences were drawn.** A sentence counted as changed if it was in doc.md but not word for word in the pass folder's doc-before.md. Germany has no 2026-12-20 folder, so its before-state is `passes/2026-12-18-germany-videos/doc-before.md`. Sentences were split with the `sample_six.py` splitter (sentences over 25 characters, headings skipped). From each guide, 17 sentences were drawn uniformly with `random.seed(20261222 + i); random.sample(...)`, where i is the guide's index in the list above. The draw script and the samples are in `bot-sessions/tmp/measure2A/`.

**How they were checked.** One checker per guide, run in parallel, none of whom wrote or checked the guides. Each one:
- read the cited facts (`facts.py cited`) and the claims.csv rows (kind, gain, person ids);
- checked counts with `tools/video_counts.py` (it reports all 303 count phrases match);
- read the transcript at the cited second;
- compared the sentence with doc-before.md.

The error list is the one in check.md. Wording issues are MINOR. Nothing was edited.

**Borderline.** A MINOR item is marked borderline when it fits a category on the error list on a strict reading: a year taken from an uncited video, a group label one member doesn't support, a past figure given as current, a citation for a different claim, a hedge or "directly" dropped, or a period added to a figure.

**What it can't show.** The sample is 17 sentences per guide, 136 in all, and each sentence was read by one checker. With 2 errors in 136, the 95% interval for the true rate runs from about 0.2% to 5.2%. So this sample can't confirm the 1% target either way.

## Result

| Guide | Changed | Drawn | Errors | Borderline | Other minor |
|---|---|---|---|---|---|
| Saudi Arabia | 91 | 17 | 0 | 5 (S05, S07, S08, S09, S10) | 1 |
| Qatar | 71 | 17 | 0 | 1 (S07) | 1 |
| United Arab Emirates | 56 | 17 | 2 (S06, S14) | 0 | 2 |
| Oman | 52 | 17 | 0 | 1 (S05) | 2 |
| Lebanon | 36 | 17 | 0 | 1 (S10) | 0 |
| Broker scams | 60 | 17 | 0 | 1 (S12) | 0 |
| Germany | 85 | 17 | 0 | 2 (S01, S11) | 1 |
| Kuwait | 84 | 17 | 0 | 2 (S05, S10) | 1 |
| **Total** | 535 | 136 | **2 (1.5%)** | 13 | 8 |

Counting the borderline items as errors gives 15 of 136 (11%).

**Compared with measure A.**
- Every count sentence drawn now holds. In measure A a count missed a person; here the one count error is a person wrongly tagged (UAE S06).
- No seller label is missing in the 136.
- What is left is mostly precision:
  - hedges dropped ("maybe", "directly", "at least");
  - a figure moved to the wrong time or given a period it didn't have;
  - a group label one member doesn't fit;
  - a fact cited to a sibling claim.

## Saudi Arabia (countries/saudi-arabia): 91 changed, 17 drawn (seed 20261222), 0 errors, 6 minor (5 borderline)

`tools/video_counts.py` passes. The checker recounted sa-freevisa-men by hand from claims.csv and got 12 (5 with no job, 2 who lost their status, 5 working).

**S05 MINOR, borderline (wrong year).** Sabbir, "2023". All his figures check. But in the cited July 2025 video he says at 6:25 "আমি মোটামুটি এখানে কাজ করতেছি দেড় বছর হয়ে গেছে" (I've been working here about a year and a half), which points to early 2024. "2023" can only come from his September 2025 video (WK0028, "গত দুই বছর", the past two years), which isn't cited here.
- Correct version: "Sabbir, restaurant chain, from about 2024 (a year and a half in by July 2025)…", or cite WK0028 too and note that the two videos differ by about six months.

**S07 MINOR, borderline (claim stronger than the source).** "Lost his status after paying for it (2)". The Rtv man paid (d8ybrC2wVk4 4:20 to 4:51: "কফিলকে আকামার জন্য টাকা দিছি", I paid the kafil for the iqama; "৳6,250 নিছে"). The Probash Time man (qXd_MFdcVeA 1:12 to 1:35) never says he paid.
- Correct version: "Lost his status (2), one after paying for his iqama:".

**S08 MINOR, borderline (a past figure given as current).** "Three said what they send home…". Zakir's Tk 50,000 to 60,000 was what he sent as a helper. At oKcOmKEZyqM 2:08 to 2:14 he says "যে সময় হেল্পার ছিলাম তখন 50000 60000 পাঠাইতাম। এখন একটু একটু বেশি" (as a helper I sent 50 to 60 thousand; now a bit more). The list item above it has this right.
- Correct version: "Zakir, Tk 50,000 to 60,000 as a helper and a little more as a welder, and the duct fitter Tk 60,000 to 70,000 a month".

**S09 MINOR, borderline (citation doesn't support the sentence).** The Noon rider, "about nine months in through a supplier himself", is cited to VM0056, which is only his line about other suppliers (kind `saw`). His own case is in the transcript at u4OnI4IV4Cg 0:06 "আমি প্রায় নয় মাসের মতো" (about nine months) and 4:11, but it has no fact id.
- He also says at 3:45 "বেশিরভাগ সাপ্লাই গুলাই আপনার সেলারি দেয় না ঠিকঠাক মতো" (most suppliers don't pay properly), which the "some… others pay properly" wording leaves out.
- Correct version: add a fact for his own nine months, and write "…says some suppliers stop paying after two or three months and that most don't pay properly, though his own is fairly good (June 2026)".

**S10 MINOR, borderline (claim stronger than the source).** Elias, a seller and so labelled (yKzLY8kqmUo 1:06 to 1:11): "বাংলাদেশ থেকে সরাসরি… ক্লিনার পদের… ভিসা পাঠায় না" (they don't send cleaner visas directly from Bangladesh). The doc drops "directly".
- Correct version: "…don't take cleaners or beginners directly from Bangladesh [SV0096]".

**S12 MINOR.** At ul0sled2Bbs 0:00 Tareq gives the "ask in writing, then 10 days" step as a rule ("প্রথমত আপনি লিখিত ভাবে… বলতে হবে… 10 দিনের ভিতরে", first you must tell them in writing… within 10 days). The doc calls it advice. No official source backs the 10 days, and C0146 says the employer's approval isn't needed.
- Correct version: "He says you must first ask your employer in writing and may apply yourself only if he hasn't answered in 10 days; we found no official source for that step [VM0072]."

The other 11 are OK. Small note on S03: the DLA Piper article reports an announcement in February 2026, not a start date; that wording predates the pass.

## Qatar (countries/qatar): 71 changed, 17 drawn (seed 20261223), 0 errors, 2 minor (one borderline)

`tools/video_counts.py`: every Qatar count passes (qa-told 15, qa-told-bd 10, jobs-qa-told 3, qa-pay 3, qa-room 3, qa-keep 2, qa-howjob 3).

**S07 MINOR, borderline (place and outcome stated more firmly than the source).** The list of Bangladeshi men. The count of 10 among 15 passes, and so do the channels and dates.
- Billal says he went to the "লেবার কোট" (labour court) in Sanaiya, not the labour office (KteGIj5uR8k 0:52: "লেবার কোটের মাধ্যমে আমি আসতে পারছি", I got out through the labour court).
- "Infory, who changed company" (VQ0008, k2tNrVL8A4o 3:44 to 3:54): he tells of the ministry approval not coming and the Al Khor office telling him to wait. He never says the change went through.
- Correct version: "Billal, who took his own case to the labour court in Sanaiya … the maker of the channel Infory, who applied to change company (told November 2025)".

**S13 MINOR.** "a single QR 12,000 settlement [L0120] is a year of the QR 1,000 minimum basic wage [L0074]." The arithmetic and both citations are right. The before-text's free-visa sums (about QR 750 kept at 20 days' work, a QR 250 a month loss at 10 days) are gone. They were our own estimates, so dropping them follows hard line 2 and is not a lost fact.

The other 15 are OK.

## United Arab Emirates (countries/united-arab-emirates): 56 changed, 17 drawn (seed 20261224), 2 errors, 2 minor

`tools/video_counts.py` gives uae-own 12, uae-pay-own 3, uae-refused 4 and uae-renewed 2, so the doc matches the tags. The S06 fault is in the tags themselves.

**S06 ERROR (wrong count).** "We counted 12 people who told their own work, pay or papers in the UAE..."
- One of the 12 is Arshad Khan (Full time help, yT-d-S9ATYk; U0100/GV0009, tagged uae-own). He is an Indian who files UAE visas for other people. At 1:31 to 1:51 he says "humne ... kareeb 20 visa apply kiya tha Dubai ke liye ... ek mahine se zyada ho gaya visa nahi aaya hai" (we applied for about 20 Dubai visas; after more than a month none has come).
- That is about other people's papers. Nothing shows he is in the UAE: he points viewers to PayTM, an Indian app.
- Correct version: "We counted 11 people...", and "None of the 11" in What it costs. Also drop the uae-own tag from U0100. His claims.csv gain is `none`, though he files visas for money.

**S14 ERROR (claim stronger than the source).** "If not, a bed costs AED 300 to 500 and travel about AED 200, says a scripted video read over pictures on the channel Bhromonpoth..."
- The quotes are right: u9yCwGAGr_s 2:43 "একটা বেডস্পেসের ভাড়া ... 300 থেকে 500 দিরহামের মতো" (a bed space rents for about 300 to 500 dirhams) and 2:56 "মাসে আরো 200 দিরহামের মতো" (about 200 more a month).
- METHOD-videos.md makes scripted videos unusable for numbers, and claims.csv itself says "a script read over pictures, no one shown". Here those figures are used as the costs. The same video's food figure (YT0049) feeds the AED 350 in "Goes badly".
- Correct version: drop the figures, or cite an independent source for bed and travel costs.

**S02 MINOR.** "On video we found 4 people refused in 2026, one telling his own case and three told by someone who knows them..."
- It sits under "Renewals ... are uncertain too", but only 2 of the 4 were renewals:
  - Arif's worker: v_kKlGj0ILU 3:59 "স্ট্যাম্পিং এ যাইয়া রিজেক্ট" (rejected at stamping).
  - Zerolife's acquaintance: _vpNvyI8O70 1:08.
  - Shakil's friend was moving company: uBlleaRYTaI 7:12.
  - Sohel's employee: the video doesn't say which kind (2:15).
- Correct version: "...4 people refused in 2026: two at renewal, one changing company and one who didn't say which..."

**S17 MINOR.** "On video we found 4 people refused in 2026 and 2 renewed..." This is the same mix as S02.
- Correct version: "...4 people refused in 2026 (2 at renewal, 1 changing company, 1 not said) and 2 renewed..."

The other 13 are OK. Side note: line 254 opens with "The same rider" but now sits after the Bhromonpoth bullet. The before-text named him ("The rider of MD Morad Vlogs").

## Oman (countries/oman): 52 changed, 17 drawn (seed 20261225), 0 errors, 3 minor (one borderline)

`tools/video_counts.py`: om-told 8, om-steady 4, om-left 4, om-pay 4, om-cost 1, all as the doc says.

**S05 MINOR, borderline (detail stated more firmly than the source).** The three men and the Jamuna TV visa check.
- The man went to check at what the narrator calls "স্থানীয় ট্রাভেল এজেন্সি" (a local travel agency, IeCUtAXZc_M 5:15, 5:34). The same agency later told Jamuna the visa was "টোটালি ফেক" (totally fake, 6:01).
- He says only "গাড়িভাড়া করছি" (I hired a car, VO0012 5:28), not that it was for the airport.
- Correct version: "A local travel agency one of them asked said an Oman visa can't be checked (it later told Jamuna TV the visa looked fake); after they had bought clothes and hired a car, the man's phone was off…"

**S07 MINOR.** The gardener's start time. QF0001, IqWpQox4VuU 9:38 to 9:46: "সাড়ে ছয়টা সাড়ে সাতটা" (6:30 to 7:30).
- Correct version: "at about 6:30 to 7:30 am".

**S08 MINOR.** YT0066 16:46: "আপনাকে অন্তত ৩ ঘন্টা বেশি করতে হবে, অথবা ৪ ঘন্টা বেশি… অথবা মাঝে মধ্যে কাজ থাকে না" (you must do at least 3 or 4 hours more, or sometimes there's no work). The doc's "3 or 4 more" drops "at least" and "hours".
- Correct version: "...no fixed hours: at least 3 or 4 hours more when there is work, and sometimes none."

The other 14 are OK, including the count of 8 (recounted by person id) and the seller label on the WhatsApp visa-check channel (uvRZNEpHaro 2:19).

## Lebanon (countries/lebanon): 36 changed, 17 drawn (seed 20261226), 0 errors, 1 minor (borderline)

`tools/video_counts.py`: all count phrases match, including Lebanon's five.

**S10 MINOR, borderline (claim stronger than the source).** "Miraj… says it lets you change or quit jobs and pays a little more than a contract, but you pay your own akama, room and food."
- The job change, akama, room and food all check (VL0015, qT426v).
- The pay line is hedged in the source: "তার থেকে একটু বেশি বেতন হয়তো" (maybe a little higher pay).
- Correct version: "...and may pay a little more than a contract..."

The other 16 are OK. The checker recounted:
- the 9 videos on 7 channels (2012 to 2026)
- the 3 women and their years
- "all 3 beaten"
- "2 of the 3 could not phone"
- the Tk 31,000, 3-month and 25-month sums

Side note: the pass README says the "our guess" small-costs line was kept, but doc.md no longer has it.

## Broker scams (global/dalal-scams): 60 changed, 17 drawn (seed 20261227), 0 errors, 1 minor (borderline)

**S12 MINOR, borderline (a label the saved words do not support).** "A worker in Serbia said in April 2026 that people pay Tk 12 to 13 lakh to come [BQ0008]."
- The figure and date are right (L5z_HnmqAqI, 20260402, 1:42 and 2:16: "অনেকে 12 লক্ষ 13 লক্ষ টাকা দিয়েও সার্ভিয়াতে আসে", many pay Tk 12 or 13 lakh to come to Serbia).
- He never says he works in Serbia, only "সার্ভিয়া থেকে আমি" (I am in Serbia). The "worker" label comes from claims.csv, not his words.
- Correct version: "A man in Serbia who runs the channel Saju in Europe said in April 2026 that many pay Tk 12 to 13 lakh to come [BQ0008]."

The other 16 are OK (S01 to S11, S13 to S17). Side notes from the checker, not counted:
- Line 126 has "Fayaz International", but the transcript has "ফায়ার ইন্টারন্যাশনাল". This may be a transcription slip.
- Line 148 quotes three of the four promises. It leaves out the two-year iqama (1YEvdLChW2c 4:51).
- S17: the 3,320 / 528 / 497 case figures are under the 2012 act, for the five years to March 2024. They sit in a paragraph about the 2026 act.

## Germany (countries/germany): 85 changed (before-state passes/2026-12-18-germany-videos/doc-before.md), 17 drawn (seed 20261228), 0 errors, 3 minor (2 borderline)

**S01 MINOR, borderline (citation doesn't support all of the sentence).** "about Tk 3.4 to 4.8 lakh … by our sum from the estimates of Sajjadur Rahman … [GV0052, GV0054, GV0056]"
- His own total (m6E2fXjebAc, end of video) is about Tk 2.95 to 4.3 lakh: Tk 80,000 preparation, "দেড় লাখ" (1.5 lakh) for flight and shopping, then Tk 60,000 or "আরো 2 লাখ" (another 2 lakh). The doc's line 686 says the same.
- The 3.4 to 4.8 also adds the visa fee and a check of papers, which are neither in his estimates nor in the cited facts.
- Correct version: "about Tk 3.4 to 4.8 lakh … by our sum: Sajjadur Rahman's estimates (about Tk 2.95 to 4.3 lakh) plus the visa fee and a check of papers (see What it costs and what you keep)."

**S02 MINOR.** "For training the price is German." Cutting the before-text's "...: plan one and a half to two and a half years..." leaves the sentence unclear.
- Correct version: "For training, the price is learning German."

**S11 MINOR, borderline (claim stronger than the source).** "No one on video learned German and never found a place, quit the training or was sent home."
- This is true of people telling their own story. But GV0087 (5KpSagPtHl0 6:25, a course seller) says "আমি অনেককে চিনি যারাই আওয়াস বিল্ডিং ছেড়েও দিয়েছে" (I know many who quit the training). The guide uses that line at 797.
- Correct version: "No trainee on video told of learning German and never finding a place, quitting or being sent home; one course seller says he knows many who left nursing training, naming none [GV0087]."

The other 14 are OK. Small note on S09: GV0072 links to t=0, the teaser; the words are at 9:02.

## Kuwait (countries/kuwait): 84 changed, 17 drawn (seed 20261229), 0 errors, 3 minor (2 borderline)

`tools/video_counts.py`: all 303 count phrases match. The checker also listed the people behind kw-told 17, jobs-kwc-told 11, jobs-kwc-cost 8, kw-cleaners-pay 9 and jobs-kwc-promised 3 and checked them against the transcripts.

**S05 MINOR, borderline (claim stronger than the source; condition lost).** "Monir Mirza Eid says in every video that nobody should come on a cleaner visa [VK0018]."
- OjvF0RLPM9s 8:03: "আমার প্রত্যেক ভিডিওতে আমি বলি, ... ক্লিনার ভিসায় কেউ ভুলেও আসবেন না" (in every video I say: nobody come on a cleaner visa, even by mistake). That is his own self-description, and the doc gives it as our finding.
- At 8:07 and 9:51 he adds "কাজ জানা থাকলে আসেন" (come if you know a trade).
- Correct version: "Monir Mirza Eid says he tells viewers in every video not to come on a cleaner visa, only with a trade (November 2025) [VK0018]."

**S10 MINOR, borderline (a period added to a figure).** Abdul Hakim, 12kDui-a7Ms 5:34: "বাইরে আউটকাম ইনকাম করেন যে এক লাখ দেড় লাখ" (outside income would bring 1 to 1.5 lakh). He gives no "a month".
- Correct version: "was told before he came that outside work would bring Tk 1 to 1.5 lakh".

**S01 MINOR.** "...it was said in the interview [WK0003]." The speaker can be identified as Monir Mirza Eid (FPuqqwT2Td0 1:32 to 1:36).
- claims.csv contradicts itself: K0160 gives the line to Sohel Rana as `heard`, and K0163 gives the same turn to Monir.
- Correct version: "..., Monir Mirza Eid told him [WK0003]".

The other 14 are OK.

## Samples drawn

### countries/saudi-arabia: 91 changed, 17 drawn (random.seed(20261222), before-file passes/2026-12-20-video-method/saudi-arabia/doc-before.md)

**S01** (line 466, under "What people who went say"): House work: see Work visa: domestic worker, What women who went found.

**S02** (line 466, under "What people who went say"): House drivers: see House drivers.

**S03** (line 495, under "What people who went say"): Since February 2026 a firm that employs men illegally can be fined up to SR 100,000 [RC0034].

**S04** (line 497, under "What people who went say"): **Two real cases, at both ends.**

**S05** (line 499, under "What people who went say"): - **Sabbir, restaurant chain, 2023 to 2025:** paid an agency Tk 3.7 lakh, got the restaurant job he was sold, started on SR 1,000 for 9 hours with at most two hours' overtime a day at SR 5.5 an hour, pays SR 300 to 310 for food, and says it took him almost a year to pay back what he paid to come (Sabbir On The Way, July 2025) [YT0001, YT0107, YT0002, YT0003, YT0004, YT0008, YT0009].

**S06** (line 502, under "What people who went say"): **Men on free, labourer and load-unload visas: what they found.** We counted 12 men with no trade, or none they went for, whose own story was told on video, 2020 to 2026.

**S07** (line 505, under "What people who went say"): - **Lost his status after paying for it (2):** one promised a one-year iqama got three months, then worked hidden in cities from Tabuk to Riyadh until he was caught (Probash Time, September 2025) [VM0045]; one paid his sponsor SR 6,250 for his fourth iqama and was reported absent five days later (Rtv News, April 2025) [YT0079, YT0080, YT0119].

**S08** (line 506, under "What people who went say"): Three said what they send home: Zakir and the duct fitter, who learned their trade there, Tk 50,000 to 60,000 and Tk 60,000 to 70,000 a month [VM0047, VM0048, VM0061]; and the cargo loader, who learned none, Tk 30,000 a month after three years, and he has not yet earned back the Tk 4 lakh he paid to come (Fruit World Bost, April 2025) [JA0004, JA0003, JA0001, JA0002].

**S09** (line 519, under "What people who went say"): - **Through a supplier or another sponsor:** a new worker at a Panda hypermarket is paid through a supplier company (June 2025) [VM0053]; a supermarket worker has worked there two years while his papers are with another sponsor (June 2022) [VM0055]; a Noon delivery rider, about nine months in through a supplier himself, says some suppliers stop paying after two or three months and others pay properly (June 2026) [VM0056].

**S10** (line 692, under "Before you pay anyone"): He also said, without a source, that McDonald's, KFC and Albaik don't send visas to Bangladesh for cleaners or beginners [SV0096]; a man who drives for McDonald's there said in December 2026 that its cleaners come only through supply companies [VM0062].

**S11** (line 1302, under "Pay and deductions"): Tareq, a worker who makes how-to videos, says sponsors of free-visa workers try to take SR 100-200 a month from many of them in its name (December 2025) [SV0076].

**S12** (line 1411, under "Going home on leave and coming back"): He advises asking your employer in writing first, and applying yourself only if he hasn't answered in 10 days [VM0072].

**S13** (line 1765, under "If you want to change employer"): **If the request shows "Cancelled (no response)",** it may have passed its 10 days [SV0029], or you may not yet have been 12 months in Saudi Arabia while your iqama is valid, said the technician there since 2009 who runs Basic Bangla Tech and says he does visa work (January 2026) [SV0034].

**S14** (line 1765, under "If you want to change employer"): He puts their charge at SR 20-50, his estimate, not a price he paid [SV0036].

**S15** (line 1888, under "What women who went found"): - **Left the house, then home (1):** a woman from Kamrangirchar, Dhaka, who went for house work in 2019, met a Bangladeshi man on the Likee app and left the house to live in a flat he rented in Riyadh; he went home when she was five months pregnant, the landlord put her out over two months' rent, and a Bangladeshi man helped her home, eight months pregnant (Channel Satkahon, December 2023) [ZR0001, ZR0002, ZR0003, ZR0004].

**S16** (line 2021, under "House drivers"): New private drivers earn about SR 1,500-1,800 a month, one guide says [D0077]; the presenter of Sojib Vlog 11, a Bangladeshi in Saudi Arabia who gave no pay of his own, put it at SR 1,200-1,500 in May 2026 [YT0062].

**S17** (line 2036, under "House drivers"): Mamun spends most of the day waiting in the car, drives for his employer's two wives in two houses, and says the job depends wholly on the family, with tips and food in a good one and abuse in a bad one, which he has seen (April 2022) [VM0057, VM0058, VM0059].

### countries/qatar: 71 changed, 17 drawn (random.seed(20261223), before-file passes/2026-12-20-video-method/qatar/doc-before.md)

**S01** (line 196, under "What the job pays, and how workers live"): Shakil, a Bangladeshi maintenance man at a villa compound who was covering a guard's night shifts (his channel I'm Shakil, March 2025), says the compound's guards get QR 1,600 basic for a fixed 12 hours with no overtime pay and one day off a month [WK0006, WK0007, WK0008].

**S02** (line 196, under "What the job pays, and how workers live"): He calls it easy work, sitting inside with air conditioning, though the shift is long, the guard must stay awake all 12 hours, and he answers for any stranger who gets in [WK0015, VQ0025, VQ0026], and says that where overtime is paid, guards pass QR 2,000 [WK0016].

**S03** (line 206, under "What the job pays, and how workers live"): Russell, a Bangladeshi who films in Qatar (Panda Mystery Lab), walked into a camp in the Industrial Area (Sanaiya) in May 2025 and found one room with two bunk beds for four men and the next with three for six, with the kitchen and toilets down the passage [WK0001, WK0002, WK0003].

**S04** (line 303, under "The "free visa""): > - What does a free-visa sponsor charge for the yearly QID renewal in 2026, government fee and its profit together?

**S05** (line 303, under "The "free visa""): The Bangladeshi in Qatar who runs the channel Infory said in January 2025 that some take QR 2,500 to 3,000 a year; YouTube's captions of the same words (at 2:02) have QR 3,500 for the top [ZR0001, YT0033].

**S06** (line 361, under "What people who went say"): We counted only what people said happened to them or what they saw themselves; presenters' general lines are told as their view.

**S07** (line 364, under "What people who went say"): - **Bangladeshi men:** Shakil, a maintenance man covering a guard's shifts at a villa compound (his channel I'm Shakil, March 2025) [WK0006]; Billal, who took his own case to the labour office (Information billal, told March 2026) [GV0029]; the maker of the channel Infory, who changed company (told November 2025) [VQ0008]; Selim, who sued for his pay and has since moved to the company of the man behind SRP A2Z, who takes on workers changing employer (SRP A2Z, told September 2022) [YT0058, VQ0022, VQ0011]; a worker whose company had closed and who asked the Bangladesh embassy for help, in a Channel 24 report on men left jobless after the World Cup (August 2023) [VQ0002]; and the three men in Driving in Qatar in the Jobs guide (two house drivers, one of them most likely Johirul of Johirul Network, and a food-delivery rider).

**S08** (line 366, under "What people who went say"): - **Not Bangladeshi:** Madan, a Nepali guard (Samar007 Vlogs, July 2024) [WK0009]; a Nepali cleaner on the Doha metro (Gulf2Europe Consultantcy, May 2023) [WK0012]; Sahabuddin, from Kolkata in India, in a coffee shop (Samar007 Vlogs, February 2023) [YT0072]; and two who showed their camps on their own channels, Arun Sah, a Nepali worker (January 2023) [VQ0001], and Sunil Sharma, who speaks Hindi (September 2026) [WK0004].

**S09** (line 392, under "What people who went say"): Thousands of Bangladeshis walk about without work in Doha Jadeed, Fereej Abdel Aziz, Najma and Sanaiya, he says (July 2026) [YT0043, VQ0016].

**S10** (line 392, under "What people who went say"): The maker of Infory says those who do find work through a labour supplier get QR 100 a day or more [YT0036], and that most such firms pay every two or three months (January 2025) [YT0037].

**S11** (line 399, under "What people who went say"): - **Building trades:** helpers in every trade QR 1,300, that is QR 1,000 plus QR 300, with a company room and their own food [YT0060]; masons and plasterers QR 1,800 to 1,900 with their own food [YT0062]; an electrician who knows the whole job QR 2,200 with his own food [YT0061]

**S12** (line 401, under "What people who went say"): - **Supermarket:** QR 1,200 to 1,300 basic, with long duty [YT0067, YT0086]

**S13** (line 413, under "What people who went say"): We give no payback time for a free visa: it is illegal work, and a single QR 12,000 settlement [L0120] is a year of the QR 1,000 minimum basic wage [L0074].

**S14** (line 415, under "What people who went say"): Two came without an agent or broker: Madan heard of the vacancy from his wife, who worked at a manpower office in Nepal [VQ0013], and Sahabuddin's uncle, who supplied the shop's owner, asked for him; the owner paid for the visa and Sahabuddin paid only his ticket [YT0088, YT0075].

**S15** (line 426, under "What people who went say"): - **Company closed?** A worker whose company had closed, in a Channel 24 report on Bangladeshis left without work after the World Cup (August 2023), said he and others applied to the Bangladesh Embassy for help and were getting some [VQ0002].

**S16** (line 428, under "What people who went say"): A man whose company in Qatar takes on workers who change employer, and who asks viewers to change to his company or ones like it (SRP A2Z, March 2021) [VQ0011], says many who applied without telling the sponsor were reported as runaways [YT0055].

**S17** (line 1352, under "If your employer reports you absent ("absconding")"): Hanif, who makes the channel Probashi media Bangla in Qatar, said in March 2022 that the residence prosecution has a counter inside the CID (CEID) building: go there at once and explain [YT0079, VQ0020, VQ0021].

### countries/united-arab-emirates: 56 changed, 17 drawn (random.seed(20261224), before-file passes/2026-12-20-video-method/united-arab-emirates/doc-before.md)

**S01** (line 30, under "Is it open now, and who can go?"): Renewals for people already there are uncertain too: the law minister said on 13 October that many were pending [N0100], and two Bangladeshis who make videos there (Zerolife 0.0yt and Sohel Khan Vlogs) said in October that people were refused with every paper in order, as their view of what they see around them [YT0005, YT0010].

**S02** (line 30, under "Is it open now, and who can go?"): On video we found 4 people refused in 2026, one telling his own case and three told by someone who knows them; that shows refusals happen, not how often (see "What people who went say") [YT0013, YT0006, YT0009, YT0020].

**S03** (line 161, under "What the job pays"): - **Labourer at Noor al Sahara, Dubai, an Indian (gulf labor life, September 2026):** a basic of AED 800 plus 200, AED 1,000 in all, for 8 hours a day, and AED 1,450 to 1,600 with overtime only if he works all 30 days [WK0002, WK0001].

**S04** (line 161, under "What the job pays"): About AED 500 goes on food, phone and small things, and about AED 1,000 is left in a full month, AED 800 to 900 after a day or two off [WK0003].

**S05** (line 167, under "What the job pays"): - **Transguard guard:** AED 1,920 before overtime, of which AED 1,200 is basic, says the man who runs the channel Emon UAE in Dubai, who tells people with no one to bring them to contact him on the Bangladesh phone number he gives (September 2026).

**S06** (line 221, under "What people who went say"): We counted 12 people who told their own work, pay or papers in the UAE; the rest are presenters, channels that explain procedures, and people telling someone else's case.

**S07** (line 229, under "What people who went say"): The man who types visa applications for customers (M BD Bangla Vlog, 3 December 2026) said his system still offers "high profession" visas for Bangladeshis, for people with certificates, and nothing else [YT0002].

**S08** (line 231, under "What people who went say"): In June 2026 his renewal was refused at stamping, after the medical, the ID typing and the labour payment; he blames the labour card, which still said marketing manager [YT0015, YT0013].

**S09** (line 239, under "What people who went say"): - **Delivery rider:** nobody was cleared as a rider in November or the first half of December 2026, after 323 in September and 58 in October [WK0014].

**S10** (line 240, under "What people who went say"): - **Delivery rider in 2023,** says Rohul Amin, who makes videos in Dubai (RK Rohul Amin UAE, May 2023): about Tk 5 to 5.5 lakh, with the licence and living costs while you wait [YT0033].

**S11** (line 241, under "What people who went say"): After two years you pay about the same again, if the company agrees to renew it, he says [YT0054].

**S12** (line 242, under "What people who went say"): Aktar Hossain, who runs Aktar89 Official and is probably the same man, sold health insurance for visit-visa travellers in October 2020 [VU0001].

**S13** (line 248, under "What people who went say"): - **Street cleaner of eight years:** AED 1,400 a month for 8 hours a day, then about five hours more in a second cleaning job in a hotel; he told this to a Bangladeshi with a small business in Dubai, who repeats it on his channel Mashum Billah Dubai (September 2024) [YT0040, YT0041].

**S14** (line 253, under "What people who went say"): If not, a bed costs AED 300 to 500 and travel about AED 200, says a scripted video read over pictures on the channel Bhromonpoth (April 2026) [YT0048, YT0068].

**S15** (line 254, under "What people who went say"): He would have moved to other work, which he knows, but visas were closed (September 2025) [YT0029].

**S16** (line 264, under "What people who went say"): We found no count of how many renewals are refused; in October 2026 Bangladesh's law minister said many renewals were still pending [N0100].

**S17** (line 264, under "What people who went say"): On video we found 4 people refused in 2026 and 2 renewed, too few to say how many are refused:

### countries/oman: 52 changed, 17 drawn (random.seed(20261225), before-file passes/2026-12-20-video-method/oman/doc-before.md)

**S01** (line 201, under "What people who went say"): We counted 8 people who told their own story of work in Oman on video, one of them through his mother; their stories run from 2015 to 2025 [YT0033, YT0035, VO0014, YT0056, YT0052, WK0001, VO0001, VO0005]:

**S02** (line 206, under "What people who went say"): A count here describes the people we found, not everyone who went.

**S03** (line 214, under "What people who went say"): Abdul Gani went on borrowed money in 2017 and did not say how much [VO0001].

**S04** (line 224, under "What people who went say"): She says he was passed between brokers six times and had no passport or papers [YT0054].

**S05** (line 225, under "What people who went say"): A place where one of them went to check told him an Oman visa can't be checked; after they had bought clothes and hired a car for the airport, the man's phone was off, and BMET's Oman desk found the visas not valid (Jamuna TV, filmed in 2018) [VO0010, VO0012, VO0011].

**S06** (line 229, under "What people who went say"): - **Mall in Ibri:** Mahfuz, June 2025: RO 150 fixed, and RO 169 in the month he showed, the RO 19 extra paid because he took no days off [YT0033, VO0019].

**S07** (line 230, under "What people who went say"): He says he comes to the garden at about 6:30 or 7 am, after the dawn prayer [QF0001]; Mahfuz, summing up, puts the garden day at 6 am to noon and 4 or 5 pm to sunset [YT0037].

**S08** (line 230, under "What people who went say"): He says new garden workers get RO 100, or RO 120 from good owners [YT0065]; Mahfuz says garden work has no fixed hours, 3 or 4 more when there is work [YT0066].

**S09** (line 231, under "What people who went say"): She keeps about RO 20 a month for her food and sends about Tk 30,000 home to her mother [QF0002, VO0016].

**S10** (line 236, under "What people who went say"): Mahfuz's fixed RO 150 is about Tk 48,300, before his own food [YT0033, YT0034].

**S11** (line 240, under "What people who went say"): **What decides it.** So few people can't show it.

**S12** (line 240, under "What people who went say"): Of the 4 who had left, the young man was passed between brokers [YT0054], the Indian worker's company paid men on a basic RO 60 less than RO 100 a month for 12-hour days every day of the week, and he left through a labour case he won [WK0006, WK0003], Abdul Gani fell ill [VO0002], and the cleaner from Gafargaon left after five months and calls it his own mistake [VO0008].

**S13** (line 246, under "What people who went say"): Mahfuz tells people to settle this with whoever gives the visa before paying (November 2025) [YT0019].

**S14** (line 440, under "Step 6: The employer gets the employment visa from the ROP; check it"): Open evisa.rop.gov.om/en/track-your-application, or on the ROP site choose "Online Services", then "Visa Application Status Enquiry", as the channel Zero Chinta Life showed in September 2026; the channel also invites people to have the check done through it on WhatsApp [V0128, GV0024, VO0013].

**S15** (line 444, under "Step 6: The employer gets the employment visa from the ROP; check it"): You don't need to pay a shop in the bazaar, or anyone else, to do this check for you [GV0026, V0128].

**S16** (line 594, under "When and how you are paid"): Kashif Ahmed Zaeem, who makes videos in Oman about work there, said in November 2026 that MOL now compares what WPS pays with the wage in the registered contract and can call the company to answer for a difference; he named no case [GV0029].

**S17** (line 594, under "When and how you are paid"): Read the wage in the contract before you sign it (Step 8, item 5) [GV0002].

### countries/lebanon: 36 changed, 17 drawn (random.seed(20261226), before-file passes/2026-12-20-video-method/lebanon/doc-before.md)

**S01** (line 101, under "What people who went say"): **Who speaks.** This part draws on nine YouTube videos on seven channels, June 2012 to December 2026.

**S02** (line 101, under "What people who went say"): We counted 3 women who told their own story of live-in house work in Lebanon, between 2007 and some time before October 2017: Ranu, who was there in 2007 and 2008 (Probash24, December 2026); a woman who went some time before June 2012 (a film by GAATW, the Global Alliance Against Traffic in Women, June 2012); and Fatema Begum of Barishal (Somoy TV, told in October 2017) [YT0021, VL0001, VL0007].

**S03** (line 101, under "What people who went say"): All 3 had come home, and all 3 said they were beaten [YT0024, VL0002, VL0008].

**S04** (line 101, under "What people who went say"): Two Bangladeshi men who live in Lebanon speak about pay, work and visas on their own channels: the man who runs RafiKings, who says he gives no one visas, and Miraj, who runs Miras official and came on a "free visa" himself [VL0018, VL0016].

**S05** (line 101, under "What people who went say"): For a figure, Somoy TV reported in October 2017 that a study by OKUP (Ovibashi Karmi Unnayan Program, a Bangladeshi migrant workers' organisation) found 58% of women workers back from Lebanon had been physically abused [VL0011].

**S06** (line 101, under "What people who went say"): We found no woman who went after 2017 telling her own story of a live-in job, and no man on a company visa giving his own pay.

**S07** (line 109, under "What people who went say"): Ranu paid about Tk 1.2 lakh in 2007, the reporter says, and the woman in the GAATW film paid a broker Tk 90,000, some time before the June 2012 film [YT0022, VL0005].

**S08** (line 111, under "What people who went say"): - Fake visas are common in Lebanon, he says [YT0009]; the Embassy says they now look exactly like real ones [YT0042].

**S09** (line 113, under "What people who went say"): **"Free visa".** There is no such visa, says the man who runs RafiKings (August 2026): the people who bring you keep your passport, and you pay for the card every year [YT0007, YT0008].

**S10** (line 113, under "What people who went say"): Miraj of Miras official, who came on one, says it lets you change or quit jobs and pays a little more than a contract, but you pay your own akama, room and food (April 2024) [VL0016, VL0015].

**S11** (line 117, under "What people who went say"): Without a trade, on a free visa or a contract, the work is cleaning, from floor to toilet, Miraj says (April 2024) [YT0015, JA0001]; 2,974 of the 3,518 men cleared for Lebanon in 2026, to 16 December, were cleared as cleaners [YT0036].

**S12** (line 118, under "What people who went say"): A worker in a News24 report of October 2023 said seven or eight hours' work a day brings US$400 to 500 a month [YT0017].

**S13** (line 121, under "What people who went say"): **The figures for a man on the US$350 the two video makers give,** with a free room, as the first says a company gives: food about US$100 a month, his example [YT0005, YT0006], US$1 is Tk 124 [YT0064], and a microcredit NGO may charge up to 24% a year on a loan [YT0063].

**S14** (line 121, under "What people who went say"): US$350 less US$100 for food leaves US$250, about Tk 31,000 a month [YT0004, YT0006, YT0064].

**S15** (line 121, under "What people who went say"): With pay every month and nothing else spent, each Tk 1 lakh paid takes a little over 3 months to earn back without interest, and Tk 6 lakh, the middle of the prices quoted to the first, takes about 25 months if borrowed at 24% [YT0001, YT0063].

**S16** (line 125, under "What people who went say"): **What the three women's stories turn on.** 2 of the 3 could not phone for help freely: Ranu, given two minutes on the family's phone, and the woman in the GAATW film, who had no helpline number until she came home, and whose call, to the Bangladeshi who had placed her, brought a beating [VL0013, VL0004, VL0001, VL0002].

**S17** (line 125, under "What people who went say"): Ranu got out after she reached, at night, a women's organisation in Bangladesh she had spoken to before she left [YT0026, YT0025].

### global/dalal-scams: 60 changed, 17 drawn (random.seed(20261227), before-file passes/2026-12-20-video-method/dalal-scams/doc-before.md)

**S01** (line 92, under "The eight moments"): - In 2021, once word went round that Malaysia's medicals had opened, brokers in the villages took lakhs of taka in advance, says a villager who runs the channel Probashi Barta and saw it himself [VM0009].

**S02** (line 94, under "The eight moments"): **The interview and the medical, on the same day.** The office can earn a commission on each medical, says Rakib Khan, the head of a licensed agency who sells visas himself (see The staged interview); that is his account of the trade, with no case named [SC0037].

**S03** (line 95, under "The eight moments"): **The wait.** Some agencies have no jobs at all, and still take in 500 to 1,000 files with a deposit each, says Nazmul, a YouTuber, in a July 2025 video that promotes a rival agency; he names no agency and gives no case [SC0066, SC0067].

**S04** (line 116, under "The eight moments"): - The Narsingdi woman paid Tk 60,000 when her passport was ready [SC0002].

**S05** (line 117, under "The eight moments"): - The man who paid Al Safa paid Tk 50,000 with his passport, then the rest in steps [SC0025, SC0156].

**S06** (line 118, under "The eight moments"): - The Keraniganj man had paid Tk 4 lakh by the fingerprint stage [SC0004].

**S07** (line 119, under "The eight moments"): - In RTV's report, two people paid Tk 16 lakh each: a student after he saw a visa and a BMET clearance, and another after the BMET card came.

**S08** (line 143, under "What they say, and what it means"): Channel 24's report on a fake-visa ring in Nilphamari (June 2025) says its Facebook adverts promised well-paid jobs in Australia, Italy, Malta or Portugal with no education or training needed [ZD0001].

**S09** (line 148, under "What they say, and what it means"): He says the migrants who came on them are the ones in trouble, as they told him, but names none of them [FC0001].

**S10** (line 407, under "The medical "slip" and "unfit, pay to pass""): VIBE International Travels advertises it on YouTube for Saudi Arabia, with a phone and WhatsApp number (June 2024) [SC0096].

**S11** (line 566, under "Fake European work permits"): TV news in September 2026 said that people with Serbian visas had spent Tk 10 to 12 lakh [BQ0007].

**S12** (line 566, under "Fake European work permits"): A worker in Serbia said in April 2026 that people pay Tk 12 to 13 lakh to come [BQ0008].

**S13** (line 674, under "Online job adverts, Facebook and WhatsApp scams, and fake government sites"): The programme says that the ring's main target is Bangladeshis who already work in the Middle East [SC0079].

**S14** (line 932, under "Recruited while abroad or just back"): He says the job may end after one to three months, and then you can't blame the broker: he did put you in a job [SC0130, FC0004].

**S15** (line 932, under "Recruited while abroad or just back"): The electrician also says many Bangladeshis there end up on the street, unable to find their sponsor [VM0002].

**S16** (line 996, under "Today"): Don't delete any chat: if you have no receipt, screenshots and voice messages can be evidence, says the legal-advice channel LEGAL FIST [MR0072].

**S17** (line 1162, under "File a trafficking case"): The Home Ministry figures it gave: 3,320 trafficking cases filed in five years, only 528 decided by a court, and in 497 of those the accused were acquitted [VM0008].

### countries/germany: 85 changed, 17 drawn (random.seed(20261228), before-file passes/2026-12-18-germany-videos/doc-before.md)

**S01** (line 42, under "What it really costs"): - **Training:** about Tk 3.4 to 4.8 lakh for a person who does it alone, by our sum from the estimates of Sajjadur Rahman, a Bangladeshi trainee in Germany (his own channel, March 2026) [GV0052, GV0054, GV0056].

**S02** (line 61, under "In one minute"): For training the price is German.

**S03** (line 242, under "What goes wrong"): In 2025, 215 Bangladeshis changed from a study permit to a work permit in Germany [GF0020].

**S04** (line 433, under "Step 7: Apply in the portal"): Asif Rahaman, a graduate in Stuttgart who follows the list, said in February 2026 that many people called from the old list no longer had a valid admission letter, without giving a count [GV0043].

**S05** (line 445, under "Step 8: Go to VFS, then wait for the decision"): A bachelor's student who came in 2026 says, without giving a source, that only bachelor's applicants are called (Bindu Cristiano, August 2026) [GV0005]; the embassy says it depends on the case.

**S06** (line 563, under "What people who went found"): - **A job beside study.** Asif, who came in October 2023, found one in about 20 days through an older student, as he told it in September 2024 [GW0007, GV0039].

**S07** (line 563, under "What people who went found"): Rokon found none for two or three months in a small city, until he set the job app to bigger cities nearby [GV0020, GV0021].

**S08** (line 566, under "What people who went found"): We found no student on video who was refused a visa, ran out of money, failed or went home.

**S09** (line 723, under "What people who went found"): - **Finding the place.** Three of the six said how long it took: one week after B1, three to four months or a little more, and for Tanjil close to 1,000 refused applications in four to five months of 2024, then more refusals after he passed B2 parts that December, before a place in building work [GV0072, GW0001, GV0078, FC0004, FC0005].

**S10** (line 725, under "What people who went found"): On 31 March 2026, 316 Bangladeshis were in paid training in Germany [GB0148], and in company trades in 2024, 38.2% of foreign trainees' contracts ended early, against 28.3% for Germans [GB0261].

**S11** (line 727, under "What people who went found"): No one on video learned German and never found a place, quit the training or was sent home.

**S12** (line 727, under "What people who went found"): The 38.2% counts contracts, not people who leave: about half of all trainees whose contract ends early sign a new training contract [GB0261, GB0269].

**S13** (line 803, under "What people who went found"): The third is a woman with law degrees from Bangladesh, married and living in Germany, who works as an assistant nurse (PatEva, March 2023) [GV0094].

**S14** (line 803, under "What people who went found"): In March 2026, 264 Bangladeshis worked in health care and 331 in care homes and social work [GF0033, GF0034].

**S15** (line 839, under "If you are not a nurse"): Sajjadur Rahman, a Bangladeshi trainee in another trade (September 2025), heard from an Indian trainee and a phone call or two that brokers who sell a "reference" send people to nursing schools that take mostly foreign students, more than 50 by his count, and that take applications directly [GV0067].

**S16** (line 1049, under "What people who went found"): - A man who finished hotel training in Germany earns EUR 2,400 to 2,800 a month before deductions in his first job (March 2026), and now sells German courses on the channel that filmed him (Aim Genius) [GV0085].

**S17** (line 1413, under "Do people find work?"): We found no video by anyone who came on this card, found no work and went home, and the only official figure is the 767 the government could see moving to a work permit by October 2025, which it says is far below the true number [GB0239, GB0240].

### countries/kuwait: 84 changed, 17 drawn (random.seed(20261229), before-file passes/2026-12-20-video-method/kuwait/doc-before.md)

**S01** (line 162, under "What the job pays"): The KD 90 rule had been made but not yet applied, it was said in the interview [WK0003].

**S02** (line 163, under "What the job pays"): He has asked for 16-hour work for years and can't get it while his contract is tied to the office he cleans; some companies give it, he says [WK0007, WK0028].

**S03** (line 164, under "What the job pays"): A cook who knows all the work gets KD 350 to 400 for 11 hours, he says [WK0011, WK0012].

**S04** (line 222, under "What people who went say"): All 17 were in Kuwait when filmed; we found nobody who had been sent home tell their own story, and no cleaner who said he came on a visa issued under the KD 90 minimum of August 2025 (see What the job pays) [M0014].

**S05** (line 235, under "What people who went say"): Monir Mirza Eid says in every video that nobody should come on a cleaner visa [VK0018].

**S06** (line 237, under "What people who went say"): - **Cost:** 8 of the 11 said what they paid: Tk 7 lakh for Alamin, Riyad, Rahmat Ali and Abdul Hakim; Tk 8 lakh for Sohel Rana and for one of the four newcomers; Tk 8.5 lakh for another newcomer, from Gafargaon; Tk 9 lakh for the cleaner from Sarail [YT0043, VK0001, YT0045, YT0087, WK0001, YT0018, YT0023, YT0011].

**S07** (line 238, under "What people who went say"): - **Pay:** 9 of the 11 gave their own pay.

**S08** (line 239, under "What people who went say"): - **Promise and pay:** 3 of the 4 newcomers say brokers spoke of about KD 120, two of them for eight hours [YT0019, YT0020, VK0014, VK0016].

**S09** (line 252, under "What people who went say"): - **The price now:** one of two men there since 2017 says people now pay Tk 8, 9 or 12 lakh to come, and calls it foolish (BD Jahangir Vlog, August 2026) [YT0067].

**S10** (line 258, under "What people who went say"): Abdul Hakim was told before he came that outside work would bring Tk 1 to 1.5 lakh a month; he says nobody finds it easily on arrival: those who look, at their own risk, find it only after going round for many days (BD Jahangir Vlog, August 2025) [YT0091, YT0092].

**S11** (line 258, under "What people who went say"): The cleaner from Sarail says brokers promise another Tk 40,000 to 50,000 from part-time work; he has none [VK0012, VK0013].

**S12** (line 270, under "What people who went say"): - food delivery: mostly 12 hours, for KD 120 and KD 20 for food [YT0079].

**S13** (line 276, under "What people who went say"): Food costs Abdul Hakim KD 20 to 25 a month [YT0089], and Rahmat Ali about KD 30 for food and everything else [YT0048].

**S14** (line 276, under "What people who went say"): A room, if the job gives none, is about KD 20, says the security guard on BD Jahangir Vlog (January 2026) [YT0039].

**S15** (line 283, under "What people who went say"): - **Goes well:** Raihan from Fatikchhari, Chattogram, came on a soun ahli visa his uncle got him for about Tk 2.5 lakh; a year and a half later he had long earned it back and works as a salesman in an electrical and plumbing shop (BD Jahangir Vlog, October 2026) [PS0002, VK0035, VK0033, VK0034].

**S16** (line 290, under "What people who went say"): Abdul Salam from Rangunia, Chattogram, paid Tk 13 lakh for a khadem visa that passed through two or three hands (BD Jahangir Vlog, October 2026) [VK0028, VK0030].

**S17** (line 922, under "Going home on leave"): > - Does PAM charge anything for an exit permit?

