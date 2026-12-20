# Check of the South Korea video-method rewrite (countries/south-korea/doc.md)

9 OK, 6 MINOR, 0 ERROR; error rate 0/15

How I checked: second reader, did not do the pass. No paid API, no web. For each of the 15 sampled sentences (`sample.md`) I found the line in doc.md, read the cited rows in `countries/south-korea/facts.csv` (claim, quote, saved_file, `t=` second) and the matching rows of `claims.csv` (person, kind, gain, when, counts), then read the transcript in `countries/south-korea/sources/yt-<id>.md` at the cited second, a minute either side. I recounted the three counts with `python3 tools/video_counts.py --list` (kr-workers 6, kr-ownpay 2, kr-roster-own 2; all 284 count phrases match) and checked each listed person against the transcript. I compared the area with `doc-before.md` (lines 240 to 292). Every transcript needed was there. Nazmul The Great's timed transcript is garbled; I read his video in YouTube's captions in the same file.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, a fee or rule from a transcript alone, or a true detail lost).

## Items

**S01 OK.** Line 242. The intro counts match the code (6 workers, 2 on the roster). Of the TV people used in this part, the Maasranga, Daily Inqilab and Bangladesh Pratidin speakers are protesters; the Somoy TV and Channel 24 speakers are not, so "mostly" holds. The line is said once for the guide, as the method asks. The old intro's "one who came home" had no citation in this part (the returnee facts YT0049, YT0050 are not cited anywhere in doc.md), so dropping it loses nothing.

**S02 OK.** WV0013, YBvttiqcMOY 1:16–1:18: "১৩ হাজারের ফাইল একবারও কোনো কোম্পানিতে যায় নাই। আমার ফাইলটা যদি কোম্পানিতে যেত আমি রিজেক্টও হতাম তাহলে আমার কোনো দাবি-দাবা ছিল না।" "If my file had gone" says his own file did not go. KR0046b is kind `own`, gain none, tagged kr-roster-own. That is right.

**S03 OK.** iZPlRBLGKGM 2:30: "আমার দুই বছর, আমার ভার্সিটি, দুই বছর আমার গ্যাপ গেছে"; 2:44: "২০২২ সালে আমার প্রায় ১ লাখ টাকার উপরে, মানে আমার থাকা, ... ঢাকার বাহির থেকে"; 2:55: "২০২২ সালে লটারিতে পেয়ে, পরীক্ষা দিয়ে ... উত্তীর্ণ হয়েছি". He is a university student ("সেকেন্ড ইয়ারে আছি"), and the story's year (2022) is kept apart from the April 2025 upload. The old text's who, sum and source are all kept. KR0069/KR0070 are `own` and counted once.

**S04 MINOR.** WV0011, d2G1om30Bt8 7:09–7:19: "সরকারি চাকরি ছেড়ে কোরিয়াতে এসেছি। সর্বশেষ পুলিশের সাব ইন্সপেক্টর ডিরেক্ট নন ক্যাডেড এসআই থেকে". The police sub-inspector part checks.
- Problem: WV0011 doesn't support "14 years in Korea", and no fact on this line does. The figure comes from 9:15: "গত 14 বছর ধরে আমি কিন্তু ওয়েল্ডিং করি" (I have welded for the last 14 years), said in February 2023. It is welding years, not stated years in Korea, though he came straight from the police, so they are in Korea.
- Fix: add a fact (d2G1om30Bt8, t=555s, quote "গত 14 বছর ধরে আমি কিন্তু ওয়েল্ডিং করি") and write: "M A Bashar, who had welded in Korea for 14 years by February 2023, left a job as a police sub-inspector to go [WV0011, <new id>]."

**S05 OK.** YT0021, d2G1om30Bt8 0:59–1:02: "ফ্যাক্টরি লেভেলে আমরা কাজ করে কোরিয়াতে এসেছি এরকম সংখ্যা কিন্তু খুবই কম". KR0060 is `opinion` and the doc gives it as what he said.

**S06 OK.** WV0012 (2:19–2:27): "প্রত্যেক দিন মিনিমাম 500 ইনবক্স আসে একটা চ্যানেলে। আমার তিনটা YouTube, তিনটা Facebook". YT0019 (2:35–2:47): "মালিক শুধু গালাগালি করে ... মেসের বিল কাটছে ... বেতন ঠিকমতো দেয় না". YT0023 (Q41C4Qbhbo4, August 2022): "এক মেসে তিনজন থাকতে হয়, মেসের বিল কাটে, ... ট্যাক্স বেশি কেটে নিয়ে যায়". Both are `heard`, and "hears of" is right. Both dates are given. His gain is `contact` ("আপনি আমার কাছে চলে আসবেন বা ফোন দিবেন", 8:19), not `sells`, so no seller label is due.

**S07 MINOR.** YT0014, lldJ0IUrkMA 8:49: "বিগত দিনগুলোতে যারা একনবার মৎস্য খাতে বাংলাদেশ থেকে লোক আসছিল ... বেশিরভাগ লোকই কাজ ছেড়ে দিছিল". KR0077 is `heard` with no `when`. "Didn't say how he knew" is right. He works in manufacturing (MJ_vLcuLQMo 2:18, romanised transcript: "Amra jara EPS kormi E-9 visate asi amra hosse manufacturing shakay"), so "does not fish himself" holds.
- Problem: he said they left the work ("কাজ ছেড়ে দিছিল"), not that they left Korea. A bare "left" can be read as left the country.
- Fix: "Most Bangladeshis who went for it left the work, said Sufian, ..."

**S08 OK.** No claims.csv row and no transcript in sources has anyone working on a Korean fishing boat or fish farm. The missing group is named where it bears on a choice (applying for the fishing sector).

**S09 OK.** UtC3BJuCQPI 8:28–8:32: "পাঁচ দিন ডিউটি এবং দুই দিন ছুটি এবং প্রতিদিন দেড় থেকে দুই ঘন্টা ওভারটাইম"; 9:44–9:51: most firms add one to three hours of overtime, "সেই অনুসারে তাদের বেতন আড়াই থেকে তিন লাখ, এমনকি সাড়ে তিন লাখ পর্যন্ত অনেকের"; 10:00: "এটা আমি সরাসরি হিসেব করে বললাম না". The sentence says both that the pay is his view and that he gave none of his own. The old text's facts (five days, 1.5 to 2 hours, Tk 2.5 to 3 lakh) are all kept.

**S10 OK.** I recounted kr-ownpay as 2: Bashar (KR0064, d2G1om30Bt8 6:19 "পার ডে সত্তর হাজার ওন") and the Hello Korea Life man (KR0023). The other four workers in kr-workers gave no pay for their job. Reza gives only a general range. Rakib declines (10:00). Piyas and Khairul give only the KRW 50,000 for the side job.
- Note on the denominator: Sufian (This Is Sufian, MJ_vLcuLQMo 3:30–3:46) says "amra pai 1700 dollar ... 1 lakh 70 hazar taka basic", meaning "we E-9 workers get" about $1,700 basic (September 2023). He is an E-9 manufacturing worker, and this "we" includes him. KR0026 files it as `heard` and he isn't in kr-workers. This is borderline (a group's basic said in the first person plural, not his own payslip), so I leave the count. If the pass author reads it as `own`, both counts change (7 workers, 3 gave pay).

**S11 MINOR.** WV0006 (5:29 "আমার ১০ বছর প্লাস কোড়িয়াতে"), WV0005 (0:15 full-time, 8:30 to 5:30), WV0007 (2:47–3:08 "প্রায় আড়াই এর মতো থাকে"), WV0008 (3:08 "২ লক্ষ ৮০ ৯০") all check. "Visa not stated" is right ("যেকোনো ভিসা ধারী", 1:04).
- Problem: WV0009 (4:03–4:23) gives Tk 1.2 to 1.3 lakh for the couple, then at 4:19 "বাসা ভাড়া প্লাস ফুড এবং তারপর শপিংটা বাদ দিলে" (leaving shopping out), and at 4:23 "শপিং যদি ইনক্লুড করি প্রায় ... ২ লক্ষ টাকার মতো" (about Tk 2 lakh with shopping). At 5:08 he gives Tk 1.5 to 1.7 lakh with shopping and weekend outings. The doc gives Tk 1.2 to 1.3 lakh as the couple's whole spend.
- Fix: "...he and his wife spend about Tk 1.2 to 1.3 lakh a month before shopping, Tk 50,000 of it on rent, electricity and gas, and about Tk 2 lakh with shopping (January 2026) [WV0006, WV0005, WV0007, WV0008, WV0009, <new id>]". Add a fact for 4:23 (quote "শপিং যদি ইনক্লুড করি প্রায় আপনার প্রায় ২ লক্ষ টাকার মতো"). KR0024 already holds both figures.

**S12 MINOR.** WV0017 and WV0018 check in the captions: "এই টুরিস্ট ভিসাটাকে আপনি ওয়ার্ক পারমিটে কনভার্ট করতে পারবেন" and "ট্রাভেলনেস বিডির সাথে কথা বলতে পারেন". The seller label is there ("sent viewers to the travel agency Travel Nest BD"). No fee of his is used. The doc says the route doesn't work. All of that is right.
- Problem: the italic pitch "we will make papers there" is not what he said. His pitch is to go on a 90-day tourist visa and find a sponsor who applies to switch your status. He also offers to try to find a job or sponsor through his followers in Korea: "আপনাকে একটা কাজ খুঁজে দিতে হবে বা একটা স্পন্সর ম্যানেজ করে দিতে হবে আমরা ট্রাই করব ... আমাদের অনেক ফ্যান ফলোয়াররা সেখানে থাকে". That offer is a true and useful detail, and the sentence leaves it out.
- Fix: "The presenter of the YouTube channel Nazmul The Great told viewers in April 2026 to go on a 90-day tourist visa and find a sponsor to switch to a work permit, offered to try to find them a job or sponsor through his followers there, and sent them to the travel agency Travel Nest BD for the tourist-visa papers [WV0017, WV0018, <new id>]." Add a fact for the offer, from the captions (no timestamp). Add the offer to KR0042's seller_evidence.

**S13 MINOR.** YT0044, bS83dC3ou9o 10:24–10:36: "হঠাৎ করে মালিক বলতেছে যে ওখানে কৃষি কাজের জন্য একটু টাইম দিতে পারিস। তিন ঘণ্টা কাজ করবি, ৫০ হাজার ওন দিবে". Sunday is at 4:34 ("আজকে রবিবার"). The names check (WV0015 0:02, WV0016 0:05). "Came for a company" is at 10:24 ("আমরা তো কোম্পানির জন্য আসছি"). The September 2023 date is the story's own.
- Problem: "sent them to" is stronger than what was said. The boss said they could give some time to farm work there, and they went gladly ("খুশিতে আনন্দেই চলে আসলাম", 10:40). The bullet's own lead-in says "suggests".
- Fix: "The boss of Mohammad Piyas Hossain and Mohammad Khairul Islam, E-9 factory workers, offered them three hours of farm work on a Sunday for KRW 50,000, which they filmed for Days in South Korea in September 2023 [YT0044, WV0015, WV0016]."
- claims.csv: KR0059b's quote is only Khairul's name. His own words about the work are at 1:52–2:02 ("কষ্টের এক কাজ আসলে ... কুরিয়াতে অনেক পরিশ্রমের কাজ। তবে টাকাটা অনেক বেশি হয়"). Use that quote and time_s 112, so his place in kr-workers rests on his own words. The count of 6 stands.

**S14 MINOR.** The rule is right. Doc line 805 says "You may work only at the workplace named for you" [E0129], and an employer who makes you work at another site can be barred [E0170].
- Problem: the sentence has no citation. In the old text it shared a sentence with [YT0044]. The split left the instruction bare.
- Fix: "- **Don't take a Sunday job elsewhere,** even if your boss suggests it [E0129, E0170]."

**S15 OK.** YT0024 and WV0014, sLWmIvPyyJU 0:55–1:18: "দেশে যাওয়ার মতো এনাফ পরিমাণ আমার কাছে ই-নাই যেটাকে আমি ভাবছিলাম ... বা দেশে গিয়ে আমি কি করব একটা হতাশা কাজ করে। যেটার থেকে অনেকেই অবৈধ হয়ে যায়।" The narration just before (0:45) introduces him as one of the expatriate Bangladeshis. KR0079 is `opinion`. "Some" is softer than his "অনেকেই" (many), which is right without a count. The old bold advice "Save for going home" is now his view, not ours, and that is right.

## Outside the sample

- Line 250, YT0037: "said a man on the roster at the same protest". In the Inqilab transcript, 2:30 to 3:52 runs on as one speaker: the student, then 3:14 "প্রায় ১৫ হাজার ভাই", then 3:30 "অনেকে চাকরি ছেড়েছি". So this is most likely the same student (the README's open question KR0071). If so, write "said the same student" and give KR0071 his person id.
- Sufian's "we get about $1,700 basic" (S10 note): decide `own` or `heard` once, then rerun the counts.
