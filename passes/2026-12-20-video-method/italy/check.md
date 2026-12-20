# Check of the Italy video-method rewrite (countries/italy/doc.md)

10 OK, 5 MINOR, 0 ERROR; error rate 0/15

How I checked: for each of the 15 sample sentences I found the line in doc.md, read the cited rows in countries/italy/facts.csv, and read the transcript in countries/italy/sources/yt-<id>.md at the cited second and about a minute either side (whole transcript where the time is 0). I read the matching claims.csv rows (person, kind, gain, when, counts) and ran `python3 tools/video_counts.py --list` for it-own (10), it-irregular (3), it-workvisa (1) and it-sums (2), checking each listed person against his transcript. I compared each area with doc-before.md. Every transcript needed was there. No web, no paid API.

### Items

**S01 OK.** jrKnZdvTXkc 6:45: "আমার ক্ষেত্রে আমি ২০২২ সালে আবেদন করছি"; 6:59: "বুধবার দিন কাগজ জমা দেই, বৃহস্পতিবারে বিকেলে আমাকে মেসেজ আসে"; the video is about the work visa after a nulla osta ("বাংলাদেশের ওয়ার্ক ভিসার জন্য আবেদন", 0:42) and his "মালিক" (employer). it-workvisa = 1 (naim-khan-milan, IT0176, `own`) is right; nobody else in claims.csv tells his own work-visa arrival (the vineyard worker never says how he came; the DBC man is narration). The it-own list of 10 rechecks: each is `own` on his own words. See "Outside the sample" on Rana Sikder.

**S02 OK.** kNDSKPawZPI 9:42–10:04: "পনসার যেটা ... ২৫ লাখ, ২৬ লাখ টাকা নিতাছে ... এগ্রিকালচার ... 12 লাখ থেকে 15 লাখ 16 লাখ যার থেকে যেমন নিতে পারতেছে". The context is dalals (title and opening). Kind `heard`, told as "he says". Matches the old text with Amir now named.

**S03 MINOR.** s2vl5h0RxcY 1:16: "এই ভাইটা জমা ছিল আগস্টের ২৪ তারিখ ২০২৩ ... ঢাকা জমা ছিল আমি সিলেটে জমা দিছি এক সাথে এক দিনে ... এই একটা বছর তাদের পাসপোর্টে এভাবে আটকে রাখা". 2:40: "এক বছর হচ্ছে আমার পাসপোর্ট আমার বাসায় নাই". Upload 10 September 2024.
- Problem: the transcript gives every voice as speaker A at a noisy protest; the 2:40 "my passport" line may be a different man from the 1:16 Sylhet filer, so joining them into one person's story is not shown. The 1:16 speaker does say their passports had been held a year, so the fact stands; only the "he" is uncertain.
- Fix: "- A man who handed in his visa file in Sylhet on 24 August 2023, the same day as another man in Dhaka, said at a protest in September 2024 that their passports had been held for a year (KAZI KAWSAR) [WV0033, WV0034]." claims.csv: add to IT0277's doubt "may be a second protester; all voices tagged A". Count unchanged (one person, IT0276/IT0277 either way).

**S04 OK.** JjiYfyMN7D8: "আমার এখানে আসার পর পরে আপনার একজন মানুষের সাথে পরিচয় হয় ... সে আমাকে একটা রেস্টুরেন্টের মধ্যে চাকরি দেয়। যে রেস্টুরেন্টে সে চাকরি করে ... সেফকে সাহায্য করা, মানে আয়তু দি কোকো"; "বলছিল যে কাজ হবে আপনার আট ঘন্টা। কিন্তু ... 10 ঘন্টা, 11 ঘন্টা"; "আমার বেতন ছিল আপনার 950 ইউরো". All `own`.

**S05 OK.** 1gd0BwwlxQg 2:38: "চার ঘন্টা হলো কন্ট্রাক্ট ... বিকেলের টাইমের"; 2:47: "পাঁচ ঘন্টা, ছয় মানে সন্ধ্যা পর্যন্ত"; 5:48: "সকালে অন্য জায়গায় কাজ করি ... আঙ্গুরের কাজ". Rehearsed-looking video is flagged in the same item, and the worker is rightly kept out of it-own.

**S06 OK.** KkHu1Tt-eIY 3:51–4:22: "ফ্যাক্টরিতে ... ঘণ্টা হিসেবে পে করবে ... মিনিমাম স্যালারি ... ২০২৩ সালের আইন অনুযায়ী ৮ ইউরো ৯০ সেন্ট ... সপ্তাহ পাঁচ দিন"; 4:30–4:41 overtime. He calls it the 2023 legal minimum; the doc rightly does not repeat that as a rule (Italy has no statutory minimum) and says it is his figure. `heard`, told as his.

**S07 MINOR.** 9DK5PgX79dQ 0:00: "আমি শাকিব ... ইতালির মিলা সিটি থেকে বলছি"; "প্রথম অবস্থায় ... প্রতি ঘন্টাতে আপনাকে আট থেকে নয় ইউরো"; "যদি শিপে কাজ করেন, তাহলে থাকা খাওয়া দিবে না" (preceded by "হয়তোবা"). Upload February 2024.
- Problem: "who is not a welder himself" is stronger than he says. His words: "যারা ... ওয়েল্ডিংয়ের কাজ করেন, হয়তোবা তারা আমার থেকে এই সম্পর্কে বেশি কিছু জানেন" (welders perhaps know more about it than he does). He never says he isn't one.
- Fix: "- **New shipyard welder, with papers:** EUR 8 to 9 an hour in 2024, likely no room or food, says the man in Milan who runs Skr Europe, who says welders know the trade better than he does (February 2024) [YT0030]."

**S08 OK.** QpriZEGUFlE 3:20–3:30: "পুলিশ আসে মাঝে মধ্যে ... যদি পুলিশ যদি দেখে, তাহলে আপনাদের সব মালছানা সবকিছু নিয়ে যাবে". Small gap, not a loss from the old text: at 3:30–3:36 he adds they won't arrest or beat you ("ভয় পাওয়ার কিছু নাই যে আপনাদেরকে ধরে নিয়ে যাবে বা ... মারধর করবে"). Worth adding as his view if the line is touched again.

**S09 OK.** WVYxVUi0Vp4 0:18 "আমার নাম স্বপন। আমার বাড়ি ব্রাহ্মণবাড়িয়া"; 0:30 direct flight to Croatia, then "বাইপথে ইতালিতে"; 0:51 "প্রায় ১৩ লাখ টাকার মতো"; 1:32–1:37 all to dalals; 2:05 "জানুয়ারিতে এখানে ইতালি আসছি"; 4:23 "বোন জামাই দিছে। ভাই বোন স্বজন দিছে আমারেও কিছু আছিল". January 2024 follows from the May 2024 interview ("চার পাঁচ মাস"). it-irregular and it-sums both list him on `own` rows.

**S10 OK.** JjiYfyMN7D8: "950 ইউরো ... 98 টাকা ... 99 টাকা, 98 টাকা, 95, 96 ... 1 লক্ষ টাকার কাছাকাছি". 950 × 95–99 = Tk 90,250–94,050, so "just under Tk 1 lakh" is right. `own`, in it-sums.

**S11 OK.** e71RpeQJ6dE 24:53 "সিএস ফোর মানে জার্মানের শিপ"; 26:41 "শিপের মাঝে পাঁচ দিন ছিলাম"; 26:54–27:02 "রাগুজা ... কোয়ারেন্টাইনে রাখছিল একমাস". `own`.

**S12 MINOR.** i4CXkc-P0o0 0:00 (reporter): "নোয়াখালীর এক দালালের মাধ্যমে সাত মাস আগে কৃষি ভিসায় ইতালি পাড়ি জমান ... ইতালির রোমে গিয়ে সাত মাস বেকার থাকার পর".
- Problem: "a real visa" is our word; the report says only that he went on a farm visa through a Noakhali broker. That he entered Italy on it is shown; that it was "real" in the sense the guide uses elsewhere (genuine employer, genuine job) is not.
- Fix: "The DBC News case shows that reaching Italy on a farm visa can still end with no job [YT0069, YT0009]."

**S13 MINOR.** 5VjyVAA3AEI 0:48: "the only person who can check the status online is the person who submitted the application"; 0:55: "This is usually your employer ... or the family member in Italy"; 1:08 SPID or CIE. Not a seller in the transcript (no offer; closes with like and subscribe).
- Problem: in a guide read by workers, "the person who applied" reads as the worker. GoSettly means the employer or relative in Italy.
- Fix: "In most cases only the person in Italy who filed the application (the employer, or the relative for a family visa) can see it, logging in with his SPID or CIE, says GoSettly, a channel on moving to Italy (November 2025) [EV0001, EV0002]."

**S14 MINOR.** hXo6tcmYJ5Q 0:05 (one long segment): child: "2026 সালের জানুয়ারি মাসের ছয় তারিখে আমরা এম্বাসি থেকে ভিসা উঠায়া আনি ... ও টান দিয়া আমার আম্মুর হাতে থেকে পাসপোর্ট গুলা নিয়া নেয়"; Rana Sikder: "টিকেট কেটেছি 26 তারিখে জুলাই ... ইমিগ্রেশন কর্তৃপক্ষ আমার ফ্যামিলিকে আটকে দিয়েছে বলতেছে সেই ভিসা দিয়ে তিনজন লোক চলে গেছে". The sentence is right.
- Problem: it skips the step that explains the airport stop, which the child tells in the same segment: on 31 January the airport phoned the mother, saying two people had tried to fly on her and her son's passports and been held; the father came home and had the broker caught; Gulshan police seized the passports, a court returned them, and a case filed against the mother was later dropped of their names; on 26 July the officer saw "handover to police" in two passports and insisted they had travelled before. This is new text (not a loss from doc-before), but without it the reader can't see how the stolen passports were used.
- Fix: after the S14 sentence add: "On 31 January the airport phoned the mother: two people had tried to fly on her and her son's passports and had been held; the father came home and had the broker caught, police seized the passports, and a court returned them [WV0037]. On 26 July the officer saw "handover to police" written in two of the passports and insisted they had travelled before [WV0038]." (Log a fact for the 31 January call and the "handover to police" line if WV0037/WV0038 quotes don't cover them; claims IT0156 already holds the latter.)

**S15 OK.** IhGwcmdLsJo 0:00: "৫০ ৬০ রুপির বিনিময়ে কিন্তু আমরা একটি অনলাইন অ্যাপয়েন্টমেন্ট নিয়ে আসি ... অথচ এই জিনিসটা কিন্তু খুবই সহজ". The old "50 to 60 euros" was a wrong currency; "in his words" fixes it. Not labelled a seller: his "আমরা" reads as people in general, and he shows how to do it yourself; claims IT0064/IT0069 note he registers others, but no fee for that is said. Clearer wording, optional: "People pay others 50 to 60 to book it ("rupees", he says; the currency isn't clear)".

### Outside the sample

- it-own leaves out Rana Sikder (italy-family), who has lived in Italy 15 years and tells his own family-visa case on ATN (October 2026). The README's reason ("told in Scams") is where it is told, not why he isn't one of the people who told their own Italy story. Either add him (11, and the list in line 232) or say in the list that family-visa cases are counted separately.
- Line 270, Naim Khan: "he puts that down to an employer who was very active". At 6:53 he also credits the intermediary: "আমার যে মাধ্যম দিয়ে আবেদন করছে, সেই মাধ্যম খুবই একটিভ ছিল" (IT0176 has it). Fix: "to an employer, and an intermediary, who were very active".
- Line 243, DBC case: the report names the broker as from Noakhali ("নোয়াখালীর এক দালালের মাধ্যমে"); claims IT0166 has it, the guide doesn't. Adding "through a Noakhali broker" keeps the man unnamed and is a useful where.
