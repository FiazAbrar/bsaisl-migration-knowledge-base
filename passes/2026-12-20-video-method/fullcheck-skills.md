# Full check of the skills rewrite (global/skills/doc.md)

## How I checked

Every sentence in /tmp/fullcheck/skills.txt: 62 new or changed sentences, plus the 62 gone sentences from doc-before.md to compare for lost detail. For each new sentence I looked up every cited fact in global/skills/facts.csv, the matching rows in skills/claims.csv (person, kind, gain, seller evidence, counts), and read the transcript in global/skills/sources/yt-*.md myself at the cited second (all 28 cited videos are saved there). Both counts were rerun with `python3 tools/video_counts.py --list`: sk-saudi-pay-gap = 4 (AC duct fitter, Riyadh tile layer, Pakistani pipe worker, Zakir, all own or saw) and sk-saudi-trade-stories = 3 (Zakir, AC duct fitter, tile layer, all own). The "28 videos" in the intro was counted from the facts the doc cites: 28 distinct saved videos.

## Result

- Sentences checked: 62
- OK: 52
- MINOR: 8
- ERROR: 2 (error rate 2/62 = 3% before fixes; both fixed)

Errors by type: count 0; person 0; kind 1 (heard told as seen); seller 0; year 0; stronger than source / wrong fact 1; true detail lost 0; other 0.

Gone sentences: nothing true was lost. Two uncited lines of the guide's own advice were dropped ("You paid little, for the course and for the visa..." and "Either way, do both. A course gives you the names and the rules. Work gives you the hands."); they were our conclusions, not facts from a source, so I left them out.

After the fixes: `python3 tools/video_counts.py` ends "All 290 count phrases match."; `python3 ../../tools/facts.py cited doc.md` shows nothing MISSING.

## Errors

**Line 54 (ERROR, stronger than source).** sxo0VaG7zMM 1:21: "আর্ক, মিগ, টিগ আপনার কাছ থেকে নিবে 80 হাজার টাকা, 85 হাজার, 90 হাজার"; 1:28: "অনেক বড় বড় সুনামধন্য সেন্টারগুলো 1 লক্ষ, 1 লক্ষ 20 হাজার টাকা পর্যন্ত". Tk 90,000 is not the top of what he says centres charge; well-known ones take up to Tk 1.2 lakh.
- Current: "A private welding course costs Tk 90,000, the top of what a welder abroad says centres charge for arc, MIG and TIG together [TR0080], plus Tk 40,000 you didn't earn..."
- New: "A private welding course costs Tk 90,000, the top of what a welder abroad says ordinary centres charge for arc, MIG and TIG together; well-known ones take up to Tk 1.2 lakh [TR0080, TR0081]. Add Tk 40,000 you didn't earn..."

**Line 268 (ERROR, kind).** oKcOmKEZyqM 4:54–4:57: the host asks "অনেকেই বলে যে অনেক বাংলাদেশি না খাইয়া রইছে কাজ কাম নাই এইডা কি আসলেই সত্যি?" and Zakir answers "এইডা সত্যি ... পাঁচ লাখ টাকা ... কাজ কাম মিলে না বহুত আছে". claims.csv has it as `heard`; the doc said "that is what he has seen around him", which reads as saw.
- Current: "Zakir says himself that many come for Tk 5 lakh and find no work [TR0136]; that is what he has seen around him, not a count."
- New: "Asked whether it is true, as many say, that many Bangladeshis there have no work, Zakir says it is: many come for Tk 5 lakh and find no work [TR0136]. That is his general impression, not something he says he saw, and not a count."
- claims.csv SKCTR0136 note updated.

## Minor

**Line 10, count phrase.** "Four men on Saudi building sites": Zakir (oKcOmKEZyqM) never says he works on a building site, and the Pakistani gave rates for his site, not a crew of his own.
- Current: "Four men on Saudi building sites gave the gap from their own pay or their own crew, 2021 to 2025."
- New: "Four men working in Saudi Arabia gave the gap from their own pay or the pay of men working beside them, 2021 to 2025."
- counts.tsv phrase for sk-saudi-pay-gap changed to match. Count unchanged at 4.

**Line 10, Pakistani.** aQ6aU-FiHdQ 12:44–12:49: asked "ইহা আপকা জো সেলারি কিতনা ... লেবার কা" (here, a labourer's pay), he says "তাকিবান 110" (about 110). It is the site's rate, and "about".
- Current: "A Pakistani on a pipe crew said its helpers got SR 110 a day and its master SR 150 (December 2021) [TR0078]."
- New: "A Pakistani pipe worker said helpers on his site got about SR 110 a day and the master SR 150 (December 2021) [TR0078]."
- claims.csv SKCTR0078 note and facts.csv TR0078 claim updated.

**Line 10, tile layer.** BDK9JGBMTJo 7:18: "এই ভাইয়ের বেতন ১০০ টাকা, দু বেলা খানা"; 8:52: "সাড়ে তিন হাজার ৩৬০০ হয়তো ৪০০০ টাকা পর্যন্ত ওঠানো সম্ভব". He doesn't say he pays the helper himself, and the 3,500 to 4,000 is what he can make.
- Current: "A tile layer in Riyadh paid his own helper SR 100 a day and two meals and made SR 3,500 to 4,000 a month himself (November 2021)"
- New: "A tile layer in Riyadh said his own helper got SR 100 a day and two meals, and he himself could make SR 3,500 to 4,000 a month (November 2021)"

**Line 83, excavator.** tsamQLMNbY0 2:07: "আমি এইখানে কাজ করি". The old text said he works there; the rewrite lost it.
- Current: "filmed at a work site there and says an excavator driver told him"
- New: "filmed at the site where he works and says an excavator driver told him"

**Line 163, SICIP.** iRHt6MJ-3YQ 3:41 "সিসেফ একটি এনআইডি দিয়ে একবার করা যাবে", then 3:44 "অর্থাৎ আপনি সিসেফ এর কোর্স একটি অকুপেশনে একবারই করতে পারবেন" (once in each occupation). The restatement was missing, and the BKTTC notice was given twice in the same paragraph.
- Current: "Each NID can take SICIP once, says a channel about TTC courses (Ttc and Electronics, August 2025) [TR0123]. The same presenter says ... but not driving [SK0014]; BKTTC's own notice says anyone who took a SEIP or SICIP course needn't apply [TR0041]."
- New: "Each NID can take SICIP once, says a channel about TTC courses (Ttc and Electronics, August 2025) [TR0123], and in the next breath he puts it as once in each trade [SK0015]. The same presenter says ... but not driving [SK0014]. That goes against BKTTC's notice above, so go by your own centre's notice."
- New fact SK0015 (3:44, exact quote) and claims row SKCSK0015 (heard, views).

**Line 266, Pakistani.** The same as line 10: the site's rate, "about" 110.
- Current: "said helpers on his crew got SR 110 and the master SR 150"
- New: "said helpers on that site got about SR 110 and the master SR 150"

**Line 298, Manik Miah.** nsHBR7CEB20: he lives in Saudi Arabia ("আমিও তো নতুন আসছিলাম", 3:31) but never says what work he does.
- Current: "says Manik Miah, a worker in Saudi Arabia, on his own channel"
- New: "says Manik Miah, a Bangladeshi living in Saudi Arabia, on his own channel"

**Line 315, Bhorosha.** QdBBr91b1cg 4:17–4:19: "কিন্তু আমরা জাপানে প্রচুর লোক কেন পাঠাতে পারছি না? কেয়ারগিভিং শিখাতে পারলেও আমরা ভাষাটা শেখাতে পারছি না". The "we" is Bangladesh in general (why can't we send many to Japan), not Bhorosha alone, and the speaker is the institute's head.
- Current: "Bhorosha Institute in Dhaka, which trains carers and places them in jobs, says they can teach care but not the language, so few reach Japan"
- New: "The head of Bhorosha Institute in Dhaka, which trains carers and places them in jobs, says care can be taught here but the language isn't, so few reach Japan"

## Other fixes

facts.csv claim texts brought in line with the transcript (quotes unchanged): TR0085 (many of a group of about 10 to 15, not all 10 to 15) and TR0119 (352 given jobs by Bhorosha Care, not "placed" from the 2,049).

## Left as they are

- Line 15 and line 262: Zakir says "প্রায়" (about) 10 months as a helper; the doc gives 10. Small enough to leave.
- Line 181: the welder gives the trainee's message as one of what "many" write ("আবার অনেকে বলতেছে"); the doc tells it as one trainee's message, which is weaker, not stronger.
- Line 314: the JMS presenter says "at least" Tk 20,000 to 25,000; small enough to leave.
