# Check of the Cambodia video-method rewrite (countries/cambodia/doc.md)

Second reader, 20 December 2026. No paid API. The sample is the 15 sentences in `check-sample.tsv`, drawn by script from the sentences in doc.md that are not word for word in `doc-before.md` (3x weight for counts, 4x for the people-say parts, seed 20261220). For each item I read the cited facts, the claims.csv rows, the Bangla transcript at the cited second and a minute either side, and the same place in doc-before.md. For counts I recounted from claims.csv and ran `python3 tools/video_counts.py --list <id>`. Every transcript I needed was in `countries/cambodia/sources/`.

| | OK | MINOR | ERROR | Error rate |
|---|---|---|---|---|
| countries/cambodia | 9 | 5 | 1 | 7% (1/15) |

The sample:

| Item | Line | Verdict |
|---|---|---|
| S01 | 240 We counted 12 people ... 5 of them were held in scam compounds | MINOR |
| S02 | 243 What they paid. 6 of the 12 said what was paid ... | ERROR |
| S03 | 250 after about 42 days he offered the official money himself ... Tk 16,320 | OK |
| S04 | 254 Seven other Bangladeshis ... two years each | OK |
| S05 | 255 He got USD 20 from home ... construction without papers | OK |
| S06 | 256 The film doesn't say who asked the father for the money | MINOR |
| S07 | 257 His mother went between the union council ... no record of him | OK |
| S08 | 258 sent home after 23 days ... Tk 5 lakh is lost | OK |
| S09 | 259 Sent back at the airport | MINOR |
| S10 | 265 2 of the 5 people held in compounds said they were given typing | OK |
| S11 | 266 A man promised Canada ... USD 20,000 ... nine months | OK |
| S12 | 271 Of the 12 people on video, 1 got ordinary work | MINOR |
| S13 | 273 Goes badly is Nur Hossain's own | OK |
| S14 | 275 BMET clearance and a work letter did not protect the men | OK |
| S15 | 275 BRAC says people who go with BMET clearance and a smart card are sold | MINOR |

## The writer's two judgment calls

**News narration of a named person's case filed as `own`.** It changes no count, because every count is of people who speak on camera (or whose family speaks), and narration only supplies a sum or a detail for a person already counted. What it did get wrong is the wording: S02 said all 6 "said what was paid", but 3 of the 6 sums are the reporter's, not the person's: Nur Hossain's Tk 6 lakh (LodUg1qOOCU 0:29, narrator: "দালাল নূরের কাছে দাবি করেন ৬ লাখ টাকা"), Sohag Molla's Tk 8 lakh (L52Ey_9tH5E 0:00, narrator: "ধার দেনা করে ৮ লক্ষ টাকা খরচ করে"; his mother speaks but gives no sum) and the Rajbari and Bogura men's Tk 4.5 to 5 lakh (BGzsYL6SzD4 3:02, narrator). Fixed in S02.

**The Daily Star's men as one id.** The transcript labels everyone "A", so which man says what can't be settled. There are at least two held men (the one who paid the "rescuer" says "আমরা সেখানে দুইজন ছিলাম", 8:52; the man with no passport says "আমরা পাঁচ জন ছিলাম", 11:33), possibly more. Counting them as one makes 12 and the 5 held in compounds floors, and S01 says so. That is acceptable. The stated reason was not accurate (the film shows several men; it's the words that don't tell them apart). Fixed in S01.

**The Rajbari and Bogura men as one id.** The film names all three: "রাজবাড়ির আলামিন ও জাহিদ শেখ বগুড়ার সানোয়ারের গল্পগুলো" (BGzsYL6SzD4 2:54). Only one speaks (3:08 to 3:17). The people counts are of people who told a story, so one is right, but "the film doesn't show which of them speaks" was wrong, and the names were dropped. Fixed in S02 with the names (VZ0001).

The Jamuna TV man who paid Tk 4.5 lakh plus USD 1,000 is not in the 5 held in compounds. Jamuna's narration says all 38 brought home were rescued "বিভিন্ন অপরাধ স্থান বা স্ক্যাম কম্পাউন্ড থেকে" (from crime sites or scam compounds, BZJTe5o0xww 0:43), which doesn't put him in a compound for sure. His own words (2:02 to 2:12) don't say. Leaving him out is right.

## Items

**S01 MINOR.** Recount from claims.csv: kh-people = sohag-molla-family, kh-jamuna-relatives-man, kh-jamuna-airport-paid-man, tofayel-ahmed-sirajganj, nur-hossain-dhamrai, taalash-mamun-pirojpur, taalash-rajbari-bogura-men, taalash-hridoy, taalash-canada-man, taalash-brother-of-24, dailystar-father, dailystar-2022-men = 12; the tool gives 12. Own 9, relatives 3 (Sohag's mother and brother, the Daily Star father, the brother on Taalash's phone call). Held in compounds 5: Jamuna relatives man (17eHWSigreE 0:50 "সিয়ান বিল নিয়ে যায় একটি কোম্পানিতে"), Tofayel (AcK3R8h_-VY 2:30 "চাইনিজ স্ক্যাম সেন্টারে বিক্রি"), Hridoy (BGzsYL6SzD4 2:29), the Canada man (3:30 "স্ক্যাম সেন্টারে বিক্রি করে দেয়"), the Daily Star men (8:22 "স্ক্যামিং কম্পাউন্ডে থাকা অবস্থায়"). Years 2022 to 2026 check.
- Problem: "because the film doesn't tell them apart": the film shows several men; it's what they say that we can't attribute.
- Fix: "counting The Daily Star's several unnamed men of 2022 as one, because we can't tell which of them says what". The next sentence also gets "through the people who sent him" (see S12).
- Fixed.

**S02 ERROR.** The six sums check against the videos: Jamuna airport man "আমি দিছি সাড়ে ৪ লক্ষ টাকা ... কম্বোডিয়া যাইয়া দিছি ১০০০ ডলার ... ৪০০ ডলার প্লাস ক্লাস ওয়ার্ক টাইম কিন্তু আসলে বাস্তবে কোন মিল নাই" (BZJTe5o0xww 2:02 to 2:12); Mamun "আমার ৫ লাখ টাকা একদম জলে গেছে" (BGzsYL6SzD4 6:55); Tofayel "7 লক্ষ টাকার চুক্তিপত্র" (Lan74N8mqxM 0:55) and "মৌখিক চুক্তি হয় 7 লক্ষ 70 হাজার টাকা" (AcK3R8h_-VY 1:42), both given, not merged.
- Problem 1: "said what was paid" puts the reporter's figures in three people's mouths (Nur Hossain, Sohag Molla, the Rajbari and Bogura men; quotes above).
- Problem 2: "counted as one because the film doesn't show which of them speaks" is wrong: the film names all three (2:54) and one speaks. The names were left out.
- Problem 3: "Sohag Molla's family" paid Tk 8 lakh: the sum is the reporter's, and Sohag, 20, of Shailkupa, Jhenaidah is the one it was spent on.
- Fix: "For 6 of the 12 the video gives what was paid to send them, in their own words or, where marked, the reporter's: ...; Tk 4.5 to 5 lakh each, the reporter says, for Al Amin and Zahid Sheikh of Rajbari and Sanowar of Bogura, counted as one because only one of them speaks (Taalash, March 2026) [YT0024, VZ0001]; ...; Tk 6 lakh, borrowed, the reporter says (Nur Hossain ...); ...; Tk 8 lakh, borrowed, the reporter says (Sohag Molla, 20, of Shailkupa, Jhenaidah, whose mother and brother speak; Eagle TV, January 2026) [VY0013]." counts.tsv phrases for kh-people and kh-paid changed to match; the count stays 6.
- Fixed. New fact VZ0001 (names, BGzsYL6SzD4 2:54).

**S03 OK.** _jJn89636gM 12:34 "৪২ থেকে ৪৩ দিনের দিন", 12:37 to 12:48 he offers the official money ("দুইজন আপনাকে কিছু টাকা দিয়ে দিমু ... ২০০ ইউএস ডলার"), 12:53 "১৬ হাজার ৩২০ টাকা পাঠাইতে", 12:58 "পরের দিন কাগজপত্র এসে পড়বো ... সত্যিই তাই". Better than doc-before's "about Tk 16,000", which left out that he offered the money first. "That is his word only" follows.

**S04 OK.** 17eHWSigreE 5:49 to 6:23: seven more Bangladeshis brought to that house kept working, "আগস্টের ... পাঁচ তারিখে সেই সাতজন বাংলাদেশীকে অ্যারেস্ট করা হয় ... দুই বছর করে সাজা হয়". Same words at BZJTe5o0xww 1:13, which is why the writer made the two speakers one id; I agree. Doc-before's line "Once you are out, never go back to the broker or his friends, even for a ticket" became the case ("Going back to the broker's men for help is how he lost those six months"), as the writer's brief asked for advice resting on one case.

**S05 OK.** AcK3R8h_-VY 5:00 "20 US ডলার ম্যানেজ করি ... অন্য একটি শহরে পালিয়ে চলে যাই", 5:14 "পুরো অবৈধ ... কনস্ট্রাকশনে কিছুদিন কাজ করেছি".

**S06 MINOR.** _jJn89636gM 9:21 "যদি আপনার ছেলেকে দেখতে চান, আগামী কালকের ভিতরে ১ লক্ষ টাকা দিতে হবে" with no speaker named; 9:29 "ফসলের জমি বন্ধক রেখে ... ১১ আগস্ট". The fact is right.
- Problem: a stand-alone sentence about what the film doesn't say reads as research log.
- Fix: fold it into the sentence before: "then someone, he doesn't say who, told him to send Tk 1 lakh by the next day if he wanted to see his son, and he mortgaged farmland to pay it [YT0014]."
- Fixed.

**S07 OK.** _jJn89636gM 11:50 to 12:28: chairman, member, the UNO's office, then "জনস্বার্থ অফিস" (the transcript's mishearing of the birth registration office, which fits "আপনার ছেলের কোনো ডাটা ... নাই"). Doc-before had "went from office to office".

**S08 OK.** BGzsYL6SzD4 6:53 "আমাকে ২৩ দিন রাখার পর বাংলাদেশে ফেরত পাঠাইছে", 6:55 "আমার কাজ মাছ কিছু দেয়নি আমার ৫ লাখ টাকা একদম জলে গেছে". Mamun's name and Al Jamir Overseas (6:37 to 6:48) are now in, as Taalash gives them.

**S09 MINOR.** BGzsYL6SzD4 12:44 "কয়েকজনের সাথে কথা হয় টেলিফোনে", 12:47 "আমার ভাইয়ের জন্য কেউ ছিল না, তখন তাদের সেই পুলিশগুলো ... বিমানে উঠিয়ে ... বাংলাদেশে ব্যাক করে দিয়েছিল". The fact is right.
- Problem: no year and no context. Taalash tells it as one of the 24 workers who went with BMET clearance after BMET's approval of 27 August (2025) for a list including Sok Hang Group (12:28 to 12:39). That is the detail that makes the case matter to a reader: clearance and a named employer didn't get him in.
- Fix: "A man told Taalash by phone that nobody from the company met his brother ... [VY0020]. Taalash tells it as the case of one of 24 workers who went in 2025 with BMET clearance for employers including Sok Hang Group [VZ0002]."
- Fixed. New fact VZ0002 (BGzsYL6SzD4 12:39).
- Not settled: whether the speaker went too (12:54 "তারপরে আসছি" can be read as "then we came"). If he did, he has his own story as well; filed as `saw` it still counts once.

**S10 OK.** 17eHWSigreE 0:37 "এক সপ্তাহ সেখানে কম্পিউটার টাইপ করতে বলে ... রেস্টুরেন্টের কাজে দরকার পড়বে"; Lan74N8mqxM 3:14 to 3:28 interview in English, "কম্পিউটারের টাইপিং", and only then "ততক্ষণে বুঝে ফেলছি ... স্ক্যাম সেন্টার". Count 2 by the tool. No Daily Star man mentions a typing test.

**S11 OK.** BGzsYL6SzD4 3:24 narrator "৯ মাস জিম্মি ছিলেন", 3:30 the man "স্ক্যাম সেন্টারে বিক্রি করে দেয় ২০ হাজার ডলার দিয়ে", 3:43 "কানাডার প্রলোভন". Attribution split correctly between him and Taalash.

**S12 MINOR.** LodUg1qOOCU 0:40 "সেই দোকান বিক্রি কইরা আমি ... কম্বোডিয়ায় যাই". Count 1 by the tool.
- Problem: Tofayel also worked some days in construction, without papers, after escaping (AcK3R8h_-VY 5:14, in the guide at line 255). "1 got ordinary work" reads as if no one else did any.
- Fix: "1 got ordinary work through the people who sent him" here and in S01's paragraph. The counts.tsv phrases still match.
- Fixed.

**S13 OK.** Tk 25,000 a month (LodUg1qOOCU 0:56) for at most two months is at most Tk 50,000; "সাড়ে আট লাখ টাকার মতো আমি এখন ঋণগ্রস্ত" (2:12). Same sum as doc-before, now named.

**S14 OK.** YT0018 (Al Amin's and Zahid Sheikh's clearances named Chip Hong Insee), YT0019 (BGzsYL6SzD4: "কোনোটিরই অস্তিত্ব পাননি ভুক্তভোগীরা"), Lan74N8mqxM 2:23 "ইনভাইটেশন লেটার ... কনস্ট্রাকশনের কাজের জন্য ... আপনি যান", and AcK3R8h_-VY 2:30 sold to a scam centre. Doc-before's "We think nothing you can check from Bangladesh makes this road safe now" was our opinion and went, as the writer's brief asked.

**S15 MINOR.** S0051 (The Daily Star Bangla, July 2026), BRAC's Shariful Hasan: "কেউ যখন বিএমইটির ক্লিয়ারেন্স ও স্মার্ট কার্ড নিয়ে বিদেশে যান, তখন তিনি ভাবেন যে তিনি সরকারি নিয়ম মেনেই যাচ্ছেন। কিন্তু চাকরির বদলে তাকে বিক্রি করে দেওয়া হচ্ছে।"
- Problem: dropping "think they are following government rules" makes it read as if everyone who goes with clearance is sold, which BRAC doesn't say.
- Fix: "BRAC says people who go with BMET clearance and a smart card think they are following government rules, but are sold instead of getting a job [S0051]."
- Fixed.

## Research-log tone

Outside the sample, the people-say part now drops several action lines doc-before had: "The family should find his birth certificate, NID and passport copy on the first day" (No passport), "If you are safe, don't sign. If you had to, tell the police and BMET at home that you were forced" (Signing to go home), "Call the embassy before you pay anyone" (Paid rescuers), "So call the company yourself, on a number you found yourself" (A company's name on the papers), "A typing test is a warning sign". The writer's brief said advice resting on one case goes, so I didn't restore them. But the bullets now read more like a case file than a guide: each case no longer ends with what a worker should do. The coordinator should decide whether those lines come back with an independent source (for example the Welfare Board or BRAC on forced signatures, or the embassy's own advice on rescuers).

## After fixing

`python3 tools/video_counts.py`: every kh- count passes (people 12, own 9, relatives 3, scam 5, paid 6, typing 2, price 3, ordinary job 1). `facts.py cited doc.md | grep -c MISSING` = 0. New facts: VZ0001, VZ0002.
