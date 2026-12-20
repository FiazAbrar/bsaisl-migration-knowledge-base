# Check of the Japan video-method pass (countries/japan/doc.md)

Second reader, 20 December 2026. No paid API. Sample: 15 sentences from `check-sample.tsv` (drawn by script from sentences not word for word in `doc-before.md`, weighted 3x to counts and 4x to the people-say parts, seed 20261220). Each item was read against its cited facts, the claims.csv rows and the Bangla transcript about a minute either side of the second, and compared with doc-before.md. Counts were rerun with `tools/video_counts.py --list` for jp-own, jp-students and jp-students-pay.

| Item | Verdict |
|---|---|
| S01 | OK |
| S02 | OK |
| S03 | MINOR |
| S04 | MINOR |
| S05 | MINOR |
| S06 | OK |
| S07 | OK |
| S08 | OK |
| S09 | OK |
| S10 | OK |
| S11 | MINOR |
| S12 | MINOR |
| S13 | OK |
| S14 | MINOR |
| S15 | MINOR |

8 OK, 7 MINOR, 0 ERROR. Error rate = 0/15 = 0%.

## Items

**S01 OK.** "Only 1 of the 6 gave his own pay, and none said what he paid to come." `video_counts --list jp-students-pay` = mahedi-student-2025 only. Mahedi, gZ9LtZaX6lU 3:04: "আমার এক মাসের ইনকাম ছিল কিন্তু 50,000 টাকা". Tanvir, E0WRnGLboAs 2:56: "অনেক ভালো একটা স্যালারি পাই" (no figure). Piyash (ithyw8cJ5CU) gives hours, no pay. Mahabub (mGJFesV_CJY 4:58) gives a general sum, not his own. Moazz (bxINFTk79lQ 3:05) only "বাবার টাকা খরচ করে আসছি", no amount. No student names a price paid to come.

**S02 OK.** The "not a sample" line appears once in the guide, as METHOD asks.

**S03 MINOR.** jp-own = 8 and jp-students = 6 recount right (all `own`, one id each). Abdexplores intro (0:00): "আমার সাথে আছে আরো দুইজন বাঙালি ভাই, যারা জাপানে আছে চার বছর"; host: "আমার স্টুডেন্ট লাইফ অলরেডি শেষ হয়ে গেছে"; Piyash: "আমি এখন ইউনিভার্সিটিতে পড়ি".
- Problem: "Sharif, who lives in Tokyo". Sharif (QRn4__IaljA) never says where he lives; he quotes Tokyo rates (2:25, 3:50 "টোকিও প্রিফেন্সে"). claims.csv: "living in Japan, quotes Tokyo rates".
- Fix: "Sharif, who lives in Japan, quotes Tokyo pay and doesn't say his visa".

**S04 MINOR.** 0D6jWezIUfw 0:10 "আমার নিজেরও একটা প্রতিষ্ঠান আছে উত্তরাতে এবং নারায়নগঞ্জে", 0:15 "ভিসার পরে শুধুমাত্র 80,000 টাকা". Seller label right (gain sells, evidence saved).
- Problem: "teaches Japanese" is not in the cited video; it is in 20WWOkkXqhU 0:00 ("আমাদের উত্তরা ব্রাঞ্চ আছে, নারায়ণগঞ্জের ব্রাঞ্চ আছে। সেখানে চাইলে আপনারা জাপানি ভাষা শিখতে পারবেন"). "In 2026" is vague: at 0:56 he says he opened it "মাত্র সাত আট মাস" before (September 2026).
- Fix: "In September 2026 he says he opened an agency about seven or eight months before, with branches in Uttara and Narayanganj that teach Japanese and send students, and that it charges Tk 80,000 after the visa [YT0007, VZ0002, VZ0001]."

**S05 MINOR.** 20WWOkkXqhU 11:49–11:54: "এখন আপনি অনেক নিউজ শুনবেন যে টিআইটিবি ভিসায় আসতেছে ১১ লক্ষ টাকা খরচ করে। যেটা আমার কাছে মনে হয় যে অদ্ভুত একটা বিষয়।"
- Problem: the source (news) and his doubt ("strange") are left out, so the figure reads as his.
- Fix: "The agency owner says you will hear in the news of interns going for Tk 11 lakh, which he finds strange [YT0002, VZ0004]."

**S06 OK.** WiJxdBhrzdc 3:22: "৭ থেকে ১০ লাখ টাকা পর্যন্ত আপনার টিআইটি বিষয়ে যেতে লাগবে". claims: he never says he has been to Japan.

**S07 OK.** ithyw8cJ5CU 10:00 block: "দেখো আমি তো এখন নিজেই স্টুডেন্ট ... আমার গাক্কোতে এখন পর্যন্ত আমি কাউকে শুনি নাই যে সে দেশে চলে যাচ্ছে". Note: the speaker says he is still a student, while the host says his student life is over, so this is probably not the host (claims J0004b files him under abdexplores-host). The transcript has only two timestamps and no speaker labels, and the intro mentions two guests, so he may be a third man or Piyash. The doc doesn't name him, and he is not counted, which is the safe reading. Not settled.

**S08 OK.** ithyw8cJ5CU: "আমি এখন ইউনিভার্সিটিতে পড়ি। ... আড়াই মাস পর্যন্ত ইউনিভার্সিটি বন্ধ ... ৪০ ঘণ্টা করে কাজ করি".

**S09 OK.** 0D6jWezIUfw 3:27: "ইন্টার পাস করে আসেন, তাহলে জাপানে এসে চার বছর পড়াশোনা করতে হবে". The seller label was added in the extra pass.

**S10 OK.** bxINFTk79lQ 4:48–4:53: "একটু পারা যায় যে হাই হুই ... কিন্তু ভাই জাপানে আসার পরে আপনার N5 দিয়া কিছুই হবে না". "Almost nothing" is fair.

**S11 MINOR.** h2GFZQ4Yv_0 J0075: "সবকিছু মিলায়ে ... ৫০ হাজার ইয়েনের ভিতরে ... বা ৬০ হাজার"; mGJFesV_CJY 3:44: "60 থেকে 70 হাজার ইয়েন ... পার মান্থে ... শেয়ারড রুমে".
- Problem: "in all" is attached only to Mahabub, so the agency owner's figure reads as rent alone. Both are all-in.
- Fix: "costs ¥50,000 to 60,000 a month in all, says the agency owner, and ¥60,000 to 70,000, says Mahabub".

**S12 MINOR.** Jannat vm6fR0-ToV4 18:11 "আপনি যতটুকু পারেন যতটা বাংলাদেশ থেকে পড়ে আসতে পারেন" and 18:43 "আমি নিজেও কিন্তু এত ভালো জাপানিজ পারতাম না" check.
- Problem: Moazz (4:53) says N5 is no use at all once you arrive (you understand nothing), not only for finding work.
- Fix: "Moazz says N5 from Bangladesh is no use once you are in Japan".

**S13 OK.** pmZtFPei0OI 0:00: "আমি হামিদ আজাদ জাপানের সেন্দাই থেকে বলছি". That video has no offer, link or agency mention, so `none` for February 2025 is right. His agency opened about January–February 2026 (0D6jWezIUfw 0:56), so "by 2026 ran a student agency" is right.

**S14 MINOR.** QRn4__IaljA 6:03 "৮০ থেকে ৯০% স্টুডেন্টরাই করে"; 3:20 "হ্যান্ড ক্যাশটা লিগ্যাল না"; 3:41 "হ্যান্ড ক্যাশ আমি নিজেও আসলে সুযোগ পাইছি". Dropping "student" from doc-before is right: he never says his visa.
- Problem: "in Tokyo" is not said (see S03). At 6:23 he lowers it to "৮০ থেকে ৮৫%".
- Fix: "Sharif, a Bangladeshi in Japan who quotes Tokyo pay (vanish man sharif, April 2025), thinks 80 to 90% of students take cash jobs, and 80 to 85% a moment later; he says that it isn't legal, and he has had such offers himself [EV0033, VZ0003, EV0032, VY0015]."

**S15 MINOR.** The count is right (jp-students-pay = 1).
- Problem: two people's figures are merged into ¥115,000–150,000, a range neither said (h2GFZQ4Yv_0 J0073/J0074: 115–125 rural, 130–140 city; Mahabub 4:58: 130–150). The agency owner is not marked as a seller. Both problems were already in doc-before.
- Fix: "An agency owner in Japan who sells the student road (…, October 2026) works out ¥115,000 to 140,000 a month for full hours by day, and a student there since 2023 (…) ¥130,000 to 150,000; only 1 of the 6 …".

## Fixed

- S03: Sharif "lives in Japan, quotes Tokyo pay".
- S04: rewritten as above. New facts VZ0001 (branches teach Japanese, 20WWOkkXqhU 0:00) and VZ0002 (opened 7–8 months before, 0D6jWezIUfw 0:56).
- S05: "in the news … which he finds strange". New fact VZ0004 (20WWOkkXqhU 11:49).
- S11: "in all" moved to the agency owner's figure.
- S12: "no use once you are in Japan".
- S14: rewritten as above. New fact VZ0003 (QRn4__IaljA 6:23). I first added VZ0003 with page date 2026-04-25 by mistake and corrected only that cell of my own row to 2025-04-25.
- S15: the ranges are split and the seller is labelled.
- No count changed; `video_counts.py` gives jp-own 8, jp-students 6, jp-students-pay 1, with no Japan problems.

## Untouched video-only sentences

From `untouched-video-only.txt` (33 sentences). Line numbers are from before the edits.

- 260 agency owner's Tk 80,000 (hard line 1): now "The agency owner, who sells the student road, gives his own charge as Tk 80,000 after the visa; we have no independent check of it".
- 262 SSW Tk 6–7 lakh (d): "says the agency owner, who sells courses for SSW".
- 270 ten months / 1–1.5 years: already labelled "who sells the course". "You may still not go" is now "He says you may still not go".
- 274, 276 (S09 sentence and "many need three or four months"; b, d): seller label added.
- 278 28-hour pay (b, d): split into ¥115,000–125,000 outside the cities and ¥130,000–140,000 in a city, as he said, with the seller label.
- 282–287 student table (e): turned into three list items (best case, common start, goes badly). Every figure is kept: work months and pay, living ¥780,000/¥780,000/¥840,000, fee ¥750,000/¥750,000/¥800,000, short ¥100,000 (Tk 78,000)/¥520,000 (Tk 4.1 lakh)/¥750,000 (Tk 5.9 lakh). A sentence now cites the inputs and gives the official JASSO range of first-year fees at language schools, ¥610,000–1,900,000 [V0120], next to the agency owner's ¥700,000–750,000 (a).
- 311 "Use it to test your own numbers, not as what will happen" (c): no longer bold advice. It now says the sum rests on one engineer's talk and second-hand prices, "so it shows only what those figures would mean".
- The intern table under "What interns keep" was also a table (forbidden by the format), so it is now two list items with every figure kept (Tk 8.5/11 lakh, ¥70,000 (Tk 54,700)/¥50,000 (Tk 39,100), 28/61 months, 54 months/never), and the inputs are cited [YT0001, YT0004, YT0002, YT0065].
- 320 save little for 6–12 months (d): seller label added.
- 324 COE four to five months (a): backed by ISA's standard of 1 to 3 months for a COE [V0198], with the presenter's figure as his word (June 2026).
- 330 a year or more of study, may not go (d): "the agency owner, who sells the courses, says…" [YT0041, YT0042, YT0077].
- 339 heading "Don't hand over your passport…" (c): now "**Agencies that take papers and money for an interview.**" and the Mirza no Nikki account follows, unchanged.
- 340 heading "Pay an SSW agency after the visa, not before" (c): now "**When money changes hands for SSW.**" The bank-payment advice stays because it rests on BMET's leaflet [R0046], and the COE line on MOFA [V0050].
- 341 "Never use a made-up bank statement": kept as a heading because an official source backs it. The Immigration Act line (status can be cancelled for false documents) [V0127] now follows the heading directly. The Just Bidyut and Tanvir Sensei sentences already say whose word they are.
- 342 "choose a fee of ¥700,000 to 750,000" (a, d): now JASSO's ¥610,000–1,900,000 [V0120], then the seller's advice of ¥700,000–750,000, or up to ¥800,000 in a city, with his label.
- 433 test trips Tk 1.5–3 lakh: already attributed to Mirza no Nikki, and it warns rather than leads anyone to pay. Kept.
- 465 dual-currency card: already attributed. Kept.
- 471 Prometric ID steps: on-screen how-to. Kept.
- 472 "Don't refresh or leave that page" (c): now "The candidate who runs Medul From Zero says not to refresh or leave that page, or you go to the back of the queue (September 2026)". The colours are the site's own screen. Kept.
- 493 "Care is two tests": on-screen, and in line with Prometric's "Skills/Japanese" line [R0192]. Kept. "The Bengali test was Tk 1,600 in May 2026" is now "Mahim paid Tk 1,600 for the Bengali test in May 2026" (what one person was charged, next to the official Tk 1,600 [R0192]). "Many choose … say two teachers" was already attributed.
- 565 Mithun: "It was false" is now "Mithun judged it false". "A Japan visa has nothing on it you can scan" is now attributed to the immigration officer Mithun says he asked. "He had no COE…" is his account. Kept.
- 1483 "Most schools give 7 to 10 days" (a, b): now "He says most schools give…". No official source on school payment deadlines was found in facts.csv. Visa time: the embassy's standard of at least 7 working days [V0006] comes first, then Hamid's "7 to 25 days … many a month to a month and a half" as his word. The COE validity line was already backed by ISA [EV0046].
- 1518 combined jobs and any seven days (a): no official fact in facts.csv says either. Both are now given as what the Japanese employers' channel チサータチャンネル (November 2020) explains, "two points we haven't found on ISA's pages". An ISA page would settle them: this needs a new fetched source, which is outside what this check may change.

## Left open

- The Abdexplores speaker at the IT school (S07) is probably not the host. Whether he is a third man can't be settled without speaker labels. Leaving him out of the counts is the conservative choice; if he is a third man, jp-own would be 9 and jp-students 7.
- Mithun's video has no timestamps. Its seconds weren't rechecked; the facts match the saved quotes.
- JFT Bangladesh Japan is labelled a seller in claims.csv (offers to book for "clients"), and the doc says so at its one use.
- The 28-hour combined-jobs and rolling-week rules still need an ISA source (a new fetch).
