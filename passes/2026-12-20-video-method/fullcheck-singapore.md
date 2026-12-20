# Full check: countries/singapore video-method rewrite

No paid API was used. All transcripts were read directly.

## How it was checked

All 46 changed or new sentences in `/tmp/fc/singapore-changed.txt` were checked, not a sample. For each one:
- the cited facts (`facts.py cited doc.md`) and the rows in this folder's `singapore/claims.csv`;
- the transcript itself at the cited second (`countries/singapore/sources/yt-*.md`), read in Bangla or English, including the passages around it;
- every count rerun with `python3 tools/video_counts.py --list <id>`. Each listed person was checked, and the claims table was searched for anyone with an `own` row who was missing;
- the 21 lines in `/tmp/fc/singapore-removed.txt`, to look for true details lost.

The earlier sample check's fixes (S02, S08, S09, S14, S15, untouched lines 537, 1008-1011, 1096-1105) were all found in place. This check found new problems in some of those same sentences.

## Result

46 sentences: 34 OK, 4 MINOR, 8 ERROR. All were fixed.

Errors by type:
- count: 4 (the "who told" list and the cost, starting-pay and test counts)
- year: 1 (the range of story years)
- kind: 2 (a general line told as his own case; a claim credited to the wrong source)
- stronger than source: 1 (a legal rule on test deductions stated as settled)
- seller label: 0
- lost detail: 0
- citation: 0 (separate from the fixes above)

## Errors and fixes

**C04 (L199), count.** "Nine people's Singapore cases were told" left out two people in the same doc who tell their own Singapore cases:
- Islam Mahbub (jmuX0UUq5Jk 0:39-0:52, "350,000 skill certificate ... total 7 lakh"; claims row G0118, `own`). He appears at L228.
- Siraj (gBEZ3lNP3r4 4:31, "আমি এপ্লাই করেছি হচ্ছে গিয়ে 15 ই মে"; row G0102, `own`). He is the worker at L1096 who changed employer.

Fix: "Eleven people's Singapore cases were told, ten of them by the man himself", with both added to the list. This uses new Singapore-only count ids: `sg-told` (11), `sg-cost` (4), `sg-start` (5) and `sg-tested` (3). The `jobs-sg-*` tags are left as they are, so the Jobs guide's own counts (9, 3, 4, 2) don't change. `counts.tsv` was updated.

**C05 (L200), count.** The cost count left out Islam Mahbub, who gave Tk 7 lakh for his first job (0:46 "total 7 lakh"). Fix: "4 of the 11", with his figure added.

**C06 (L201), count.** The starting-pay count left out Islam Mahbub. He gave about S$700 a month at his first job: the TWC2 interviewer says "salary 700 something" at 1:00, he accepts it, and the speaker labels are swapped. Fix: "5 of the 11", with his figure added and marked as monthly.

**C12 (L204), count.** The test count left out Islam Mahbub. He went to a skill training centre before he first came and paid Tk 3.5 lakh for the skill certificate (0:28-0:46). Fix: "3 of the 11", with him added.

**C02 (L199) and the Misir Ali entry in C04, year.** "From YouTube, 2014 to 2026" and claims row G0075 (when: "about 2013 to 2018") are wrong for Misir Ali.
- He started his dairy farm 14 or 15 years before the June 2019 video: 0:58 "কতদিন আগে?", 1:04 "আনুমানিক 14 15 বছর".
- He was in Singapore before the farm: 12:15 "খামার করার আগে আমি ছিলাম সিঙ্গাপুর".
- So his Singapore years ended by about 2005.

Fix: "the stories run from before 2005 to 2026". His entry now says his building work "had ended by about 2005". New fact VX0001. G0075's `when` is now "ended by about 2005".

**C09 (L202), kind.** "About S$100 a month was cut for washing, laundry and rent" was told as Tuhin's own deduction. At PuGjn3t-8ho 4:10-4:28 he speaks of supply companies in general, in the second person: "সাপ্লাই কোম্পানিগুলোতে হচ্ছে পরে আপনার ওয়াশিং বিল কেটে থাকে ... প্রায় 100 ডলার এরা কেটে নেয় প্রতি মাসে". Fix: "he says supply companies take about S$100 a month for washing, laundry and some rent". G0020b was changed from `own` to `heard`, and the VY0022 claim text was corrected.

**C22 (L418), kind/source.** The doc said Nuruzzaman's line about training centres came "from what several people told him on Messenger" [VY0008]. That is wrong.
- At h4O3hpwZJeo 1:20 the Messenger contacts are people who failed a sub-centre test and were fined.
- The line about the centres (0:55, "বর্তমানে মেইনটেনিং সেন্টারই কুঠায় নাই ভাই ... বেশিরভাগই বন্ধ হয়ে গেছে") is his own, with no source.
- "No places" was also loose. "কুঠায় নাই" most likely means no quota, since he talks about quota at 0:25. At 1:55 he also says the main centres still enrol students.

Fix: "said that even the main training centres had no quota and most sub-centres had shut [VY0007]". The claim texts of VY0007 and VY0008 and the note on G0169b were corrected.

**C13 (L204), stronger than source.** "An employer may not take employment costs from pay or take money in connection with a worker's job [R0181, C0148]" stated as settled that the steel fixer's S$1,500 test deduction (ecuHzweXghY 5:11-5:20) was not allowed. The official sources don't settle it:
- R0181 names the levy and other employment costs. C0148 is about employers receiving money in connection with hiring.
- MOM's 2011 agency guide puts the cost of training in Singapore on the employer [R0180].
- BMET's March 2025 permission letter says "Skill Test: The worker will cover the cost of attending the SEC (K) test in Singapore" [R0280].

Fix: both official positions are given side by side, with "see Who pays what". A Need to know was added: "May a Singapore employer take the cost of a worker's SEC(K) test in Singapore from his pay?"

## Minor fixes

- **C01 (L104).** "16 or more men" changed to "16 to 20 men ... depending on its size". At XBUkvOCcaHY 14:11 he says "16 to 20% stay in a room. Is depend on room size", where "%" is a transcription slip for people. WK0005 and G0059 were changed to match.
- **C10 (L202).** The steel fixer's S$1,100 to 1,200 is on a basis that includes overtime. TasiN joy explains at 4:19-4:29 that the duty runs to 10 pm every day with plenty of overtime. "with overtime to 10 pm every day as TasiN joy explains it" was added.
- **C25 (L537).** The channel never says "ask for a copy". At fx46tJtUxLQ 3:00-3:28 it says the reason is in MOM's rejection advisory, that this is where to look, and that the employer or EA sees it in myMOM Portal. Reworded to match. The Need to know on whether a worker can get a copy stays.
- **C38 (L1101).** "So he tells the new company beforehand" read as if he had done it himself. At gBEZ3lNP3r4 7:52 it is advice to viewers ("জানিয়ে রাখবেন"). Changed to "So his advice is to tell the new company".

## Checked and found OK (notes)

- The seller check found no seller whose words are used. Hello Visa BD offers nothing in the video: "আমরা ... দিতাম" at 2:15 is him as a paying worker. TasiN joy helped the steel fixer with advice only. Technical Tauhid, Siraj vlog, Neel Official, Amader Khobor 24 TV and TWC2 sell nothing.
- C21: it is not certain which of the two door installers in the MX Saidur Rahman video says "বাংলাদেশে এখন স্কিল অফ আছে আপাতত" (5:55). Both work for the same company doing the same job, so "a door installer" holds.
- C24: the IPA screen shows SGD 650.00 and 24 Apr 2026, and the narration says "কনস্ট্রাকশন ওয়ার্কার".
- C45 and C46 (the WEWB notice on screen at 8DcrGuhG2cw 0:51) are as the earlier check left them. The notice on screen mixes 2023 dates with a line about 2025, so its own date is unclear. The doc only says it was "shown in a March 2026 video".
- Removed lines: no true sourced detail was lost. R04 "We could not confirm this officially" is now "Neither gave a source" plus the official rule. R15 and R18 were the guide's own advice. R19 (medical first) is now Siraj's own, more exact account (6:53-6:57).

## Left for others

The Jobs abroad guide still says 9 people (`jobs-sg-told`) for its "Building work in Singapore" group. The Singapore guide now counts 11, because it includes Islam Mahbub and Siraj, whose videos the jobs pass did not tag. Under separate ids the tool passes. The Jobs guide may want to add them. Its `jobs-sg-tested` still counts Tuhin by inference (see the earlier check).

## Checks after the fixes

- `tools/build.py` succeeded. The built PDF was deleted.
- `tools/video_counts.py` gives exit 0, "All 290 count phrases match": sg-told 11, sg-cost 4, sg-start 5, sg-supply 2, jobs-sg-senthome 1, sg-tested 3.
- `facts.py cited doc.md | grep MISSING` prints nothing.
