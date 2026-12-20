8 OK, 6 MINOR, 1 ERROR. Error rate = 1/15

# Check of the skills rewrite (global/skills/doc.md)

How I checked: the 15 sentences in `.vm4-scratch/skills-sample.txt` (drawn from 59 changed or new sentences, weighted 3x to sentences with a count). For each I read the cited rows in global/skills/facts.csv, the matching rows in skills/claims.csv (person, kind, gain, seller evidence), and the transcript in global/skills/sources/ at the cited second, and compared the area with skills/doc-before.md. Both counts were rerun with `python3 tools/video_counts.py --list`. Every transcript needed was there.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, or a true detail lost).

## Items

**S01 MINOR.** TR0091, y_d9HG3i_wc 1:30: "সার্টিফিকেট ছাড়া কিন্তু মনে হয় কোনো স্যালারি বাড়েও না" (without certificates I think pay doesn't even rise). It is his opinion (claims kind `opinion`), and "he thinks" is right.
- Problem: the sentence comes straight after Mohammad Hasan's "Skill," so "he thinks" first reads as Hasan. The speaker is named only at the end.
- Current: "In Singapore it is different: he thinks pay hardly rises without certificates, says a worker there who runs the channel Younus Ahmed Sami (April 2025) [TR0091]."
- Fix: "In Singapore it is different: a worker there who runs the channel Younus Ahmed Sami thinks pay hardly rises without certificates (April 2025) [TR0091]."

**S02 MINOR.** TR0085, sxo0VaG7zMM 3:46–3:58: "আবার অনেকে বলতেছে ভাই আমি ট্রেনিং সেন্টারের ছাত্র ... কোম্পানি আমি সহ প্রায় 10-15 জন লোক, আমার বন্ধু-বান্ধব যারা ছিল অনেকে দেশে পাঠায় দিছে ... এরা এখানে জব টেস্টে ফেল করছে". Told as heard, which is right (claims kind `heard`), and "the welder didn't see it himself" is good.
- Problem: he introduces it as what "many" write, and the trainee says "many" of a group of about 10 to 15, his friends, were sent home. The doc makes all 10 to 15 sent home and drops "about".
- Current: "One trainee wrote to him that his company sent 10 to 15 men home for failing its welding test [TR0085]; the welder didn't see it himself."
- Fix: "One trainee wrote to him that his company sent many of a group of about 10 to 15, his friends among them, home for failing its job test [TR0085]; the welder didn't see it himself."

**S03 OK.** aQ6aU-FiHdQ 12:49: "লেবার ক্যা হে তাকিবান 110 ... উস্তাদ কা 150 রিয়াল". Kind `saw` (rates on his own crew), story and upload both December 2021. He says "about" (তাকিবান) 110; small enough to leave. The count he sits in, "Four men on Saudi building sites", checks: `--list sk-saudi-pay-gap` = 4 distinct people (AC duct fitter, Riyadh tile layer, the Pakistani, Zakir), all `own` or `saw`.

**S04 MINOR.** QdBBr91b1cg 1:38: "গেল পাঁচ বছরে 2049 জন নারী পুরুষকে কেয়ারগিভার সহ বিভিন্ন অকুপেশনে প্রশিক্ষণ দিয়েছে প্রতিষ্ঠানটি" (the institute trained 2,049 in caregiving and other jobs). 2:41: "গেল পাঁচ বছরে 352 জনকে চাকরি দিয়েছে ভরসা কেয়ার" (Bhorosha Care gave jobs to 352).
- Problem: the 352 are given by Bhorosha Care, the care business, not said to be from the 2,049, so "of them" is an inference. The report month is missing.
- Current: "Bhorosha's institute trained 2,049 people in several jobs in five years and placed 352 of them in work, The Business Standard reported [TR0119]."
- Fix: "Bhorosha's institute trained 2,049 people, in care and other jobs, in five years, and Bhorosha Care gave jobs to 352 people in the same five years, The Business Standard reported (August 2026) [TR0119]."

**S05 OK.** Ip-5YX57qqk 1:05: "৫০ হাজার টাকা খরচ করে ট্রেনিং নিলে আমরা ১ লক্ষ টাকারও বেশি বেতনের চাকরির সুব্যবস্থা করে দেওয়ার চেষ্টা করব"; 1:16: "নিচে দেওয়া নাম্বারে ফোন করেন", and the title carries the phone number. The seller label is new and rests on saved evidence (claims gain `sells`). Month May 2024 matches the upload.

**S06 MINOR.** The two items behind it check: Zakir's company had no tiling work (oKcOmKEZyqM 5:55, `own`) and Ariful Islam's 20 or 25 years line (130ps9g2X3I 2:33, `opinion`).
- Problem: the old text said the list is the guide's own conclusion ("This is our own conclusion, from the points above and the stories below"). The rewrite drops that, so the heading and point 3 now read as fact.
- Current: "**Three things can undo a trade.** The first two are one man's case and one man's view, not rules:"
- Fix: "**Three things can undo a trade.** This is our own reading of the points above and the stories below. The first two rest on one man's case and one man's view, not on rules:"

**S07 MINOR.** J1JRrwbMUdY 3:51: "ফ্রি ভিসা থাকেন, তাহলে আপনার ধরেন 2400-2500, আর যদি কোম্পানি হয় তাহলে আপনি ওই যে টোটাল 1200, 1400". Kind `opinion`, and "that is his reckoning, not his own pay" says so. The legal point is cited to the Saudi guide, not the transcript.
- Problem: the two amounts are not on the same basis. The company figure is a total with a company behind it; a free-visa worker pays his own sponsor fees, room and food out of his, as the AC duct fitter in the same guide does [TR0076].
- Current: "A new welder in a company gets SR 1,200 to 1,400 in all, he says, and one on a free visa, working outside his sponsor, SR 2,400 to 2,500 [TR0060, SK0001]; that is his reckoning, not his own pay, and working outside your sponsor is illegal (Saudi Arabia guide, What ties you to the employer)."
- Fix: "A new welder in a company gets SR 1,200 to 1,400 in all, he says, and one on a free visa, working outside his sponsor, SR 2,400 to 2,500 [TR0060, SK0001]; that is his reckoning, not his own pay. A free-visa worker pays his own sponsor fees, room and food out of that, as the AC duct fitter below does [TR0076], and working outside your sponsor is illegal (Saudi Arabia guide, What ties you to the employer)."

**S08 MINOR.** 130ps9g2X3I (no timestamps in this transcript; the line is in the paragraph cited at 5:17): "একদম নতুন, বাংলাদেশে কোনো কাজ করে নাই, এখানে এসে দুই চার পাঁচ দিন আমি নিজের সাথে রেখে ... মিস্ত্রিতে কাজে ঢুকাতে পেরেছি। কারণ মেধাও তার ভালো".
- Problem: "(August 2024)" is the upload month, placed so it reads as the date of the story. claims.csv has the story as "2024 or before". He also gives the reason it worked: the man was quick to learn.
- Current: "He says he once kept a complete beginner with him for a few days, taught him, and got him in as an electrician (August 2024) [TR0071]."
- Fix: "In a video of August 2024 he says he once kept a complete beginner with him for a few days, taught him, and got him in as an electrician, because the man was quick to learn [TR0071]."

**S09 OK.** J1JRrwbMUdY 10:29–10:31: "স্কিল নাকি সার্টিফিকেট? স্কিল।" A quick-fire round; the name comes from 0:44 (SK0002).

**S10 OK.** sxo0VaG7zMM 1:21: "ফুল প্যাকেজ ... আর্ক, মিগ, টিগ ... 80 হাজার টাকা, 85 হাজার, 90 হাজার"; 1:28: "সুনামধন্য সেন্টারগুলো 1 লক্ষ, 1 লক্ষ 20 হাজার টাকা পর্যন্ত". Attributed, kind `heard`. The seller note in the next sentence matches the saved evidence (4:51 "ছোট্ট করে একটা ট্রেনিং সেন্টার দিব", 5:11 helping students go abroad); claims say plans only, no paid offer yet, and the doc says "plans".

**S11 OK.** `--list sk-saudi-trade-stories` = 3 distinct people: Zakir (SKCTR0128), the AC duct fitter (SKCTR0072), the Riyadh tile layer (SKCTR0137), all `own`. "Two who learned there" (welding, AC duct work) and "one who went as a tradesman" (tiles, after six years in Libya) fit.

**S12 OK.** Nm7LmShmOLE, the notice read in the video: "আবেদনের শেষ তারিখ 10 সেপ্টেম্বর 2025". The facts note says one transcript reads 2022; either way the date has passed. Upload August 2025 matches.

**S13 OK.** oKcOmKEZyqM 0:56 "15 মাস হইছে আইছি", 0:59 "15 মাসের প্রায় ... 10 মাস হেল্পার", 0:06 tiles to welder, 2:57 Faridpur, Bhanga; the name Zakir is in the title. "Went in 2024" follows from 15 months before September 2025. He says "about" 10 months; small enough to leave.

**S14 OK.** Nm7LmShmOLE 0:29–0:43: "কমপক্ষে ২০ থেকে ২৫ হাজার টাকা ... কোনো কোনো প্রতিষ্ঠানে ৩০ থেকে ৩৫ হাজার". Attributed to the presenter, `heard`, "he names no centre" is right. He says "at least"; small enough to leave.

**S15 ERROR.** iRHt6MJ-3YQ 3:41: "সিসেফ একটি এনআইডি দিয়ে একবার করা যাবে" (SICIP once per NID). But 3:01–3:34 the same presenter says someone who did a course under SEIP can now do the renamed course under SICIP, except driving ("সেইফে যদি আপনি এর আগে ইলেকট্রনিক্সে কোর্স করে থাকেন, তাহলে এবার সিসেফ এর অধীনে আপনি ইলেকট্রনিক্স করতে পারবেন ... কিন্তু ড্রাইভিং এর ক্ষেত্রে ভাই করা যাবে না"), and at 3:44 restates his rule as once per trade ("একটি অকুপেশনে একবারই").
- Problem: the new clause "which fits BKTTC's own notice [TR0041]" claims agreement that isn't there. BKTTC says anyone who took a SEIP or SICIP course needn't apply; the channel says a SEIP trainee can take SICIP. This merges a disagreement and lets a channel's rule borrow an official source's weight.
- Current: "Each NID can take SICIP once, says a channel about TTC courses (Ttc and Electronics, August 2025) [TR0123], which fits BKTTC's own notice [TR0041]."
- Fix: "Each NID can take SICIP once, says a channel about TTC courses (Ttc and Electronics, August 2025) [TR0123]. The same presenter says someone who took a SEIP course can take its renamed course under SICIP, but not driving [new fact: iRHt6MJ-3YQ 3:01–3:34]; BKTTC's notice says the opposite [TR0041]. Go by your own centre's notice."
- A new facts.csv row (and claims row, kind `heard`, gain `views`) is needed for the 3:01–3:34 quote. No count is involved, so no retagging.

## Counts

Both counts in the sample match code: sk-saudi-pay-gap = 4, sk-saudi-trade-stories = 3. No claims.csv rows need retagging.
