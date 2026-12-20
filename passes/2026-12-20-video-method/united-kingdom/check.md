# Check of the video-method rewrite: united-kingdom

12 OK, 2 MINOR, 1 ERROR; error rate 1/15

How I checked: I took the 15 sentences in `sample.md` and found each in `countries/united-kingdom/doc.md`. For each, I read the cited rows in `facts.csv`, and the matching rows of `claims.csv` (person, kind, gain, when, counts). I then read the transcript in `countries/united-kingdom/sources/yt-<id>.md` at the cited second, a minute either side. For short videos (Sajal, Onti, Eka's April 2026 video, the BB TV item, both TV3 Bangla calls) I read the whole transcript. I recounted all four counts with `python3 tools/video_counts.py --list` and checked each person against the transcript. I compared each area with `doc-before.md` and `before-after.md`. For the official items I read the saved GOV.UK sponsor guidance (part 3) and the saved GOV.UK cancellation guidance. Every transcript I needed was there. I used no paid API.

### Items

**S01 MINOR.** "Two nursing auxiliaries (job code 6131) whose sponsor lost its licence asked advisers on TV3 Bangla…" The count of 2 is right: tv3-caller-6131-woman (UK0111) and tv3-caller-6131-man (UK0112), both `own`. The woman gives the code herself (i7PP7oKWiuU 0:29, 1:11: "2025 সালের এপ্রিলে 6131 যেটা অক্সিলারি নার্সিং কোড ওটা … আমি ওটাতেই আছি"), and her sponsor lost its licence "লাস্ট মান্থে" (0:50).
- Problem: the man never says 6131. ubb1MAmruQQ 0:47 reads "নার্সিং রিলেটেড টি ওয়ান এর … টি ওয়ান কোডের". That is probably "(sixty-)thirty-one" garbled, but it is our reading, not his words. The two callers also had different sponsors, so "whose sponsor lost its licence" should be plural.
- Fix: "Two people on nursing visas whose sponsors lost their licence asked advisers on TV3 Bangla, a London Bangla channel, for help in June 2026: a woman on job code 6131 (nursing auxiliary), and a man who called his job "nursing-related" [YT0072, YT0075]."
- counts.tsv: change the uk-callers phrase to `{W} people on nursing visas whose sponsors`.
- claims.csv: in the `who` field of UK0112/UK0121, note "code heard as 'টি ওয়ান' (likely 6131)".

**S02 OK.** YT0020 is official. In the saved Part 3 sponsor guidance, item cc in the list of revocation grounds covers a sponsor that asks the worker to pay "some or all of the charge" for a CoS. "Can lose" fits a discretionary ground. This sentence now carries the rule in place of Eka's opinion, which is right.

**S03 MINOR.** GDFt8FR225w 20:42: "যদি ফুল দিয়ে যেতে হয় সেক্ষেত্রে আপনারও কিন্তু মোটামুটি 27 থেকে 28 লক্ষ টাকার একটা প্রিপারেশন নিতে হবে মাস্টার্স স্টুডেন্টের জন্য" (if you have to pay in full, prepare about Tk 27 to 28 lakh). Basanta is labelled a commission-paid seller in the first bullet of the same list (UK0026, gain `sells`, evidence saved).
- Problem: "is enough" makes his figure sound like a ceiling. He says to have it ready, and only for when the whole fee is due. The next sentence already says the figure leaves out the living money, so "enough" contradicts it.
- Fix: "Basanta tells master's students for January 2027 to have about Tk 27 to 28 lakh ready if the university wants the whole fee [YT0044]."

**S04 OK.** HHCmNjIiuX4 3:41–3:59: "লন্ডনে করেন, তাহলে আপনার ১৫০ থেকে ২০০ পাউন্ডের মতো যাবে … বাসা ভাড়া … ৩৫০-৪০০". It is a monthly comparison with his Birmingham costs, and kind `opinion` fits "He reckons".

**S05 OK.** OZbSwS6YC70 2:08: "2021 সালে আসছিলাম". At 2:31–2:39: "ছয় মাস পরে আমি একটা জব পাইছি। যদিও আমি এর আগে ক্যাশ ইন হ্যান্ডের জব … পোস্ট অফিসে একটা জব পাইছি". Counted in uk-students-findwork (UK0055, `own`). Small note: Eka is introduced twice in this part ("who came for a bachelor's in 2021", in Restaurants and here). The second could be just "Eka".

**S06 OK.** uk-students-fees-work = 2 (eka-uk UK0056, onti-london UK0008). Both are `own`, and both had help. Eka's family paid the first year (OZbSwS6YC70 2:27 "প্রথম বছরের টিউশন ফিজটা আমি বাংলাদেশ থেকে দিয়ে আসছিলাম"). Onti's husband's pay covered her fees, and she says "Ami kokhono kothao boli nai, being a part time student, I managed whole tuition fees". Nobody is missing: Sajal (HHCmNjIiuX4) and Nazmul (jOD-qd-zI7s) say nothing about fees.

**S07 OK.** 5bbpoiF-79k: "Ashik er full time work permission chilo … as many hours as he wants", "65, 70 hours porjonto kaj korto just to arrange the tuition fees", "Ashik er income ta amra save kortam, amar tuition fee ta baki … ebong amader kichu Bangladeshi loan chilo", "দুই মাসে কিন্তু আমার টিউশন ফির … অলমোস্ট 40% আমরা ম্যানেজ করে টিউশন ফি পে করে দেই". All match. She also says "60 hours, 65 hours" in passing; the sentence uses her first figure, which is fine.

**S08 OK.** Same passage: "oi income tar moddhe amader basa bhara, thaka khaota cover up korte transportation".

**S09 OK.** YT0081, Daily Star Bangla, January 2024, quotes the regulator's official: "২০১৯ সালে ২৪ শতাংশে নামিয়ে আনা হয়েছে". It is an independent source, not a transcript, and the build adds the year. An MRA (Microcredit Regulatory Authority) circular would be better if one turns up. This is a source preference, not a fault.

**S10 OK.**
- £12.71 is the April 2026 rate for workers 21 and over (OK0182). 12.71 × 40 × 52 = £26,437, so "about £26,400 (our sum)" is right.
- MHzCGAbcrK8 ~11:05–11:35: £25,000, tax and NI £3,480, "মান্থলি স্যালারি আফটার ট্যাক্স এবং এনআই হবে 1793 পাউন্ড". At 16:01: "আমি অলমোস্ট 17 ইয়ার্স এখানে আছি". The video was uploaded 24 January 2026, and the figure is his own arithmetic.
- The two amounts are on different bases (our £26,437 and his £25,000), but each is labelled. The old derived "£1,880" no longer rests on his video, which is right.

**S11 OK.** zSzic4hkLes 1:09: "আমি ব্যরিস্টার সাইমের সাথে একটু আলোচনা করব". At 1:42–1:50: "খুব সাম্প্রতিক দু থেকে তিনজন, যারা আমার সাথে ব্যক্তিগতভাবে ক্লোজ … আমার কাছে এসেছে … একেবারে ক্লায়েন্ট হিসেবে তো নয়". The video is from July 2023, and the story year matches. "UK lawyer" rests on TV3 Bangla being London-based and his reference to "আইন পেশায় জড়িত … আমাদেরই … কলিগ" (2:44). This is fair.
- Side note: claims.csv UK0120 has this row as `heard`. That people came to him is his own experience (`own`). Their stories, told to him, are `heard` (UK0105–0107, correct).

**S12 OK.** 1h8t5-c94hY, presenter reading her words: "আমার লন্ডনে কোনো আত্মীয়-স্বজন ছিল না … ছেলেটার সাথে এক বাসাতেই থাকা শুরু করি … প্রতিনিয়ত মারধর করে … অন্য একটি সিটিতে চলে যায়। আমার সাথে সব ধরনের যোগাযোগ বন্ধ করে দেয় … বাসা ভাড়া, নিজের খাবার খরচ কিছু চালাতে পারছি না, ফলে বাধ্য হয়ে আমাকে রাস্তায় নামতে হয়েছে". Every clause checks. The story year (late 2023) and the channel month (February 2025) are kept apart correctly.

**S13 OK.** eHw45jlZ_30 ~0:55–1:05: "agar main bhi usi website se company ka naam dekh sakta hu, to kya main wo naam ek letter par nahi likh sakta? … Company asli ho sakti hai lekin ho sakta hai ke us company ne aapko kabhi job offer hi na ki ho." Kind `opinion` and "Shahzeb says" fit. The full label (Desi Boy in UK, December 2026) moved to the earlier sentence in the same item, so nothing was lost.

**S14 OK.** eHw45jlZ_30 6:27: "Agar jawab na aaye to khamoshi ko tasdeeq na samjhen." Told as his word.

**S15 ERROR.** "Selim … told a caller in June 2026 that if the family's visas were cut too, they must also apply by then [WV0021, YT0076], and that if you get a new visa before any letter comes, the family keep theirs [YT0109]."
- The transcript checks. ubb1MAmruQQ 0:32: "এই সেলিম ভাই". At 3:11–3:22: "যদি সিক্সটি ডেসের লেটার ইসু হয়ে যায়, তাহলে তো সবারই ভিসা সিক্সটি ডেস হয়ে গেল … ওনাদেরকেও সুইচ করাতে হবে ওই ৬০ দিনের মধ্যে". At 2:58: "যদি সিক্সটি ডেসের লেটার এর আগে হয় … ডিপেন্ডেন্টদেরটা থেকেও যাবে".
- Problem: both halves are legal rules, and the step tells people what to do with their family's visas on the strength of a transcript alone (hard line 2).
- For the first half, an official source is already saved in the guide's `sources/`. In `govuk-cancellation-guidance-2026-09.md`, "Cancelling the permission of dependants" says: "It will normally only be in exceptional cases that you would decide not to cancel a dependant's permission when you cancel a main applicant's permission" and "if you cancel the main applicant's permission to 60 days … you should normally also cancel the dependant's permission to 60 days".
- The second half (switch before the letter and the family keep their visas) has no official support that I found. The same section allows cancelling a dependant's permission "even if the main applicant's permission was not cancelled" where the relationship has broken down, and dependants of a Student are allowed only on some courses. So it is one adviser's view on a point that changes what a family does.
- Fix:
  - Log a fact from govuk-cancellation-guidance-2026-09.md with the "you should normally also cancel the dependant's permission to 60 days" quote. Then write: "Your family's visas are normally cut to the same date as yours, so they must also apply for a new visa by then [new fact]. Selim, an immigration adviser on TV3 Bangla, told a caller in June 2026 that if you get a new visa before any letter comes, the family keep theirs [WV0021, YT0109]. Ask a registered adviser before relying on it."
  - Add a line to the step's Need to know block: "If a sponsored worker switches to a Student visa before any cancellation letter, can his partner and children stay on their old dependant visas, or must they switch too?"
  - YT0076 can then go.
- Side note on Selim's gain: the caller says he booked an appointment with Selim two months before ("আপনার প্রায় দুই মাস আগে একটা অ্যাপয়েন্টমেন্ট নিয়েছিলাম", 0:32). Selim takes clients, so `gain` for selim-tv3-adviser (UK0098–0100) should be at least `contact`, with that quote as `seller_evidence`. "Immigration adviser" in the doc already signals it.

### Outside the sample

- Sajal "lives on about £450 in all" (line 132). His £450 is rent £300 plus food £100 to £150, with no bus because he cycles (HHCmNjIiuX4 2:37). The £76 phone instalment (0:37) is on top. "In all" overstates it, and the old text's £580 for his full list (YT0061 note) is gone. Fix: "lives on about £450, plus £76 a month for a phone on instalments [YT0061, UK0030]", or log the phone line as a fact.
