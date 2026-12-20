9 OK, 5 MINOR, 1 ERROR. Error rate = 1/15

# Check: Services for migrants and their families (global/services/doc.md)

How I checked: the 15 sentences in `.vm4-scratch/services-sample.txt`, each found in doc.md and read against the cited facts.csv rows, the claims.csv rows and the Bangla transcript in `global/services/sources/yt-<video>.md` at the cited second, with the area compared to doc-before.md. Every transcript needed was there. The guide's only count (`sv-pkb-borrowers-2026`, 3 people) was not drawn; `video_counts.py --list` gives 3 distinct people, all `own`, matching the doc. S01 was flagged as a count by the sampler, but its "38" is Jamuna TV's figure for the flight, not a count of people on video.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, or a true detail lost).

## Items

**S01 OK.** BZJTe5o0xww 2:10: "সেটা আমার কাছে স্ক্রিনশট আছে, আমার প্রুফ আছে" (the job promise at 2:06). 0:16 "মামলার প্রস্তুতি নিচ্ছেন প্রতারণার শিকার অনেকেই" and 1:49 "কেউ কেউ", so "some of the 38" fits. Side note: TR0123's url (t=114s) and SV0083's second (1:54) point to the "সুস্থ বিচার চাই" line; the screenshot quote is at 2:10.

**S02 MINOR.** Tk 7.7 lakh (1:22), Facebook, the Bangkok waiver (5:49), 24 days (6:06) and money from home (6:06 "বাংলাদেশ থেকে আবার টাকা নিয়ে") all check, and the rewrite fixes the old "paid his own ticket".
- Problem: he says "14 জুন" with no year (6:06). 2026 comes from the December 2026 upload; SV0051's `when=2026-06` has nothing behind it.
- Current: "He applied, was approved after 24 days, and landed on 14 June 2026 on a ticket paid with money from home (Probash24, December 2026) [TR0083, TR0084]."
- Replacement: "He applied, was approved after 24 days, and landed on 14 June, a date he gives without the year, on a ticket paid with money from home (Probash24, December 2026) [TR0083, TR0084]."

**S03 OK.** OV0008 and the saved PKB page (line 118): "আয়ের উৎস বা পেশার প্রমাণক". The list says nothing about a government job, so "not for a government job" is accurate, and "(What to bring)" is the exact heading.

**S04 OK.** _l-ICdzAhIs 14:49 "সমস্ত এজেন্টকে ব্লক মাইরা রাখেন", 14:52 "জুয়ার অ্যাপস রাখবেন না, ডিলিট করে রাখবেন". He introduces himself at 0:00 as "প্রিন্স ফরাদ হেল্পলাইন". The old text gave the advice as ours; now it is the helpline's (`opinion`, gain `contact`).

**S05 MINOR.** SekmPFTtrjs 2:20: file at the police station of his area; the iqama photo (1:03–1:52). Elias's seller label ("the travel agent above", runs Elias Travels at line 815) is close by.
- Problem: "a friend whose own papers are valid" is not in the video, but the sentence calls the whole step "Elias's advice". He says a close relative is best, and anyone can file if there is none (2:20). That detail is lost. (He also tells the filer to claim to be a close relative. Leave that out.)
- Current: "3. Otherwise, ask a friend whose own papers are valid to go to the police station for the area where he lived, with a photo of his residence card, and open a missing-person file: that is Elias's advice for Saudi Arabia [TR0177]."
- Replacement: "3. Otherwise, someone goes to the police station for the area where he lived, with a photo of his residence card, and opens a missing-person file. That is Elias's advice for Saudi Arabia: best a close relative such as a father, brother or uncle, and anyone if there is none [TR0177, new fact]."
- "Whose own papers are valid" has no source; it is our own advice, carried over from the old text. It is dropped here, not moved, because the guide can't carry our own advice. Step 2 already covers a man whose papers have ended.
- New fact: SekmPFTtrjs [2:20] "সবচেয়ে ভালো হয় নিকট আত্মীয় যদি কেউ থাকে যেমন বাবা, ভাই, চাচা, মামা যদি থাকে তাইলে বেশি ভালো। যদি না থাকে যে কেউ ওই মিসিং ফাইল করতে পারবে।" Claims row: Elias, `opinion`, gain `sells`, same seller evidence as SV0101.

**S06 MINOR.** This is the guide's one "video is not a sample" line, as the method asks.
- Problem: "mostly" has no count behind it. The section cites 28 videos. Most are TV reports or self-filmed, but 7 are explainers or sellers (HealthServe, Healing Heart, Voice of Elias, two SA Media, two Channel Satkahon rule videos). No count is needed if the line names the groups instead. The old "38 videos; about 20" was research narration, so dropping it loses nothing.
- Current: "The people on video are mostly those a TV channel filmed after something went wrong, or who film themselves; each case shows what can happen and what helped, not how often."
- Replacement: "The people on video are workers and families a TV channel filmed after something went wrong, workers who film themselves, and counsellors, agents and others who explain a step; each case shows what can happen and what helped, not how often."

**S07 OK.** lE3Ep5eSx3k: "আমি ২০১৭ সালে জানুয়ারি মাসে ... ওমানে", tests too costly in Oman, "গত জুলাই মাসে আমি দেশে আসি ছুটি নিয়ে" (video of 2 February 2026, so July 2025), "দুটি কিডনি প্রায় ৯০ শতাংশ নষ্ট", "জুলাই মাস থেকে ... প্রায় ছয় থেকে সাত লক্ষ টাকা". `own`.

**S08 ERROR.** Wrong fact, and the story year is missing.
- Problem 1: Q53bPeOJlB0 16:18–16:34: "আমরা কয়েকদিন টানা না খেয়েও থেকেছি ... কিন্তু কেউ কোনো খোঁজ নেয় নাই" (also at 15:42). That means nobody looked in on them, not that nobody told him. The "not told" part of the item comes from HM0012 (the father's accident, 20:00, "আমাকে জানায় নাই"), which the next sentence already cites, so the bold lead-in still holds.
- Problem 2: he went "২০০২ সালের শেষের দিকে" (10:44) and came home "চার বছর পর" (16:02), so about 2006–07. The item gives only the January 2026 upload.
- Current: "- **Nobody tells him.** An electrician from Pabna came home after four years in Saudi Arabia and learned that his parents and his sister had gone hungry while he was away; nobody had told him (Kebria RJ, January 2026) [HM0011]."
- Replacement: "- **Nobody tells him.** An electrician from Pabna who went to Saudi Arabia at the end of 2002 came home four years later and learned that his parents and his sister had gone hungry for days while he was away, and that nobody had looked in on them (Kebria RJ, January 2026) [HM0011, new fact]."
- Fix HM0011's claim in facts.csv and SV0107's claim in claims.csv the same way ("nobody had looked in on them"), and put SV0107's `when` at about 2006.
- New fact: Q53bPeOJlB0 [10:44] "২০০২ সালের শেষের দিকে সৌদি আরব চলে গেলাম।" Kind `own`.

**S09 OK.** kDesS3m7CPk 0:37 "দীর্ঘ 25 বছর ধরে বাবার সঙ্গে কোনো সম্পর্ক ছিল না পরিবারের", repeated at 5:21, 7:17 and 9:24. (At 0:59 the reporter says he last came home 30 years ago. The 25 is said four times.)

**S10 MINOR.** SekmPFTtrjs 0:00–0:42 gives all four reasons: of his own will, not in touch with the family; held by police (iqama or crime); hospital; morgue. Elias's label is in place, and claims kind `heard` fits "says".
- Problem: the only citation, TR0079, quotes the police look-up (2:51). It does not support "stopped calling" or the list of reasons.
- Current: "In Saudi Arabia, says Elias, the travel agent above, a man can go silent because he is held, because he is in hospital or dead, or because he has stopped calling [TR0079]."
- Replacement: "In Saudi Arabia, says Elias, the travel agent above, a man can go silent because he is held, because he is in hospital or dead, or because he has stopped calling [new fact]."
- New fact: SekmPFTtrjs [0:00] "হতে পারে সে স্বেচ্ছায় নিখোজ হয়ে গেছে, পরিবারের সাথে যোগাযোগ করছে না। আবার কেউ হতে পারে তাকে পুলিশে ধরেছে।" Kind `heard`, gain `sells`.

**S11 OK.** jCShLssG4rk 1:54 "হিলিং হার্টে আমাদের কয়েকজন কাউন্সিলর আছেন ... মিডিল ইস্ট, মালয়েশিয়া থেকে অনেকেই আমাদের সেবা গ্রহণ করছেন", 2:13 "বাংলা ভাষায়", 2:27 "হোয়াটসঅ্যাপে ভিডিও কল কিংবা ইমোতে". "Whose counsellors offer sessions" is a seller label that matches the saved evidence, which shows the service they offer but no price. The old "who sell this service" said more than that evidence shows.

**S12 OK.** _l-ICdzAhIs 14:59: "মাঝে মাঝে যদি না খেলাই ওনারা মেসেজ দেয় পাই কেমন আছেন?" These are the worker's words. `own`.

**S13 MINOR.** 2tKA_oiOsPg: Tk 3 lakh for Saudi Arabia (0:00), the officer's signature and three blank cheques (0:51), "আমার তো সরকারি কোনো অফিসার নাই" and giving up (1:53, 1:22), May 2025. All check.
- Problem: he speaks of the Tk 12,000 in the present, as what the bank does ("আগে কাইট্টা নিয়া যায় ১২ হাজার টাকা", 0:23; "টাকা নেওয়ার আগেই ১২ হাজার নিয়া যাচ্ছেন", 1:22). He never says he paid it, and he gave up before the loan. "Was taken" says he paid it. HM0024's own claim says "was asked".
- Current: "A man who wanted Tk 3 lakh to go to Saudi Arabia told News Flash 71 in May 2025 that Tk 12,000 was taken before the loan was paid, and that he was asked for the signature and three blank cheques of a government officer; he knew no such person and gave up [HM0024, HM0025]."
- Replacement: "A man who wanted Tk 3 lakh to go to Saudi Arabia told News Flash 71 in May 2025 that Tk 12,000 is cut before the loan money is paid, and that he was asked for the signature and three blank cheques of a government officer; he knew no such person and gave up [HM0024, HM0025]."

**S14 OK.** _l-ICdzAhIs 12:33 "আমি বিয়া করছি আপনার টেলিফোনে ... প্রায় এক বছর", 12:42 "দেশে ... যাইতে পারি না ... [এটার] কারণে". `own`.

**S15 OK.** F86LJF8ipAk 9:55 "২৬ সেপ্টেম্বর আবুল বাশারকে ২০ বছরের জেল দেয় সৌদি আদালত" (film of October 2021). After 10:00 the labour counsellor at the Jeddah consulate, Mohammad Amin Islam: "এ রায়ের বিরুদ্ধে আপিল করতে আইনি পদক্ষেপ নিচ্ছেন তারা". Side note: SV0032 gives 9:49; the line is at 9:55.

## Across the sample

- Elias's paragraph (S05, S10) now carries his seller label, which the old text lacked. Its citations still lean on facts that quote other lines of his video.
- One story year was missing (S08) and one year was guessed from the upload date (S02).
