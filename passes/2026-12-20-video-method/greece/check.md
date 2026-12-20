# Check of the Greece video-method rewrite (countries/greece/doc.md)

7 OK, 7 MINOR, 1 ERROR; error rate 1/15

How I checked: for each of the 15 items in `sample.md` I found the sentence in the current doc.md, read its cited rows in `countries/greece/facts.csv`, read the Bangla transcript in `countries/greece/sources/yt-<id>.md` at the cited second, a minute either side, and read the matching rows of `claims.csv` (person, kind, gain, when, counts). I listed both counts with `python3 tools/video_counts.py --list gr-own` and `--list gr-farm-pay` and checked each person against the transcript. I compared each passage with `doc-before.md`. Every transcript needed was there. No paid API, no web.

Counts as listed: `gr-own` 5 (dbc-stranded-men, hasan-in-europe, hb-bhanga-strawberry, hb-rajbari-strawberry, monir-barishal-garment); `gr-farm-pay` 2 (hasan-in-europe, hb-crew-speaker). Monir's place in `gr-own` is doubtful (see "Outside the sample", item 1).

### Items

**S01 MINOR.** "The rest are news reports and video makers passing on what they have heard."
- Problem: the rest are not all hearsay. The section also cites a strawberry worker giving his crew's own hours and pay (hb-crew-speaker, `own`, GR0006/GR0007, 0PD4YHayMMI 10:49–11:02 "আমাদের ৭ ঘণ্টা ডিউটি হয় ... ৩৫ থেকে ৪০"), Embassy officials (`official`, YT0094, YT0095), a travel agency selling visa help (Asia Adventure, `sells`), and video makers' own advice and estimates (`opinion`).
- Fix: "The rest are a third man on the Manolada crew who gives the crew's pay but isn't shown, so may be one of the two, a hotel worker, Embassy officials, a travel agency that sells visa help, and news reports and video makers passing on what they have heard or think."

**S02 OK.** J2DLfXCbwFo 0:00 (fact t=22): "ভুক্তভোগীদের মতে অসধ দালালরা গ্রীসের জমির মালিকদের সাবান [সামান্য] টাকার লোভ দেখিয়ে ভুয়া ওয়ার্ক পারমিট তৈরি করেন" (in the victims' view, brokers lure Greek landowners with a little money to make fake work permits). The report gives it as the men's view; "believe" is right, and claims.csv has it `heard`.

**S03 OK.** 0:50: "প্রায় দুই থেকে 250 জন লোক এরকম পাওয়া গেছে" (about 200 to 250 such people found), one stranded man, `saw`. Marzia Sultana, first labour secretary, 2:08: "কিছু সংখ্যক বাংলাদেশী" (some Bangladeshis). Both match.

**S04 MINOR.** 0PD4YHayMMI 10:49–11:02: "সকাল ৭:০০ টায় ... দুইটার ভিতরে কাজ শেষ ... ৭ ঘণ্টা ডিউটি ... ৩৫ থেকে ৪০ টাকা ... ওভারটাইম আছে"; 11:07 confirms "টাকা" means euros. Hours and pay check.
- Problem: "filmed at work" isn't supported. claims.csv GR0006 says "Speaker not shown", and the transcript has a gap (10:29–10:49) before he speaks.
- Fix: "a man on a strawberry crew at Manolada, speaking in Hasan Bro's video of November 2025, said the crew starts at 7 am and finishes by 2 pm, seven hours, for EUR 35 to 40, with overtime on top [YT0019, YT0018]."

**S05 ERROR.** "In his farm year many pick olives November to January, then strawberries February to April, then watermelons, grapes and blueberries in May and June [WV0009]."
- Problem: the calendar stops at June. Under the label "No work lasts all year", that reads as four empty months. Hasan's point is the opposite. ZmfV6jNjAf0 (one block from 0:01): July and August go on preparing the strawberry beds and changing the plastic ("লাইনগুলোকে আপনার পরিপাটি করতে হবে, পানি দিতে হবে ... পলিথিন, প্লাস্টিক আবার চেঞ্জ করতে হবে ... জুলাই, আগস্ট"). September and October go on planting ("সেপ্টেম্বর, অক্টোবর এই দুই মাস স্ট্রবেরি চারা লাগাবে"). Then: "ভাই গ্রীসে 12 মাস কৃষি কাজ হয়" (farm work does go on 12 months in Greece), and with an owner who grows several crops "এক মালিকের আন্ডারে 12 মাস কাজ করতে পারবেন" (you can work 12 months under one owner). claims.csv GR0073 already has July to October. The doc dropped it. A true detail is lost, and his meaning is turned around.
- Fix (needs a new fact from the same transcript, quoting "সেপ্টেম্বর, অক্টোবর এই দুই মাস স্ট্রবেরি চারা লাগাবে" and "এক মালিকের আন্ডারে 12 মাস কাজ করতে পারবেন"): change the label to "**No one crop lasts all year.**" and the sentence to "In his farm year many pick olives November to January, then strawberries February to April, then watermelons, grapes and blueberries in May and June; July and August go on readying the strawberry beds and September and October on planting, so he says a man can work all twelve months by moving between crops, or with one owner who grows several [WV0009, new fact]."

**S06 MINOR.** kmxjtvjTmXE 1:14–1:17: "নরমালিতে সব জায়গায় ... ৫ ইউরো ... এখন এই সাড়ে ৩ ইউরো, ৩ ইউরো করে ঘণ্টা, ১০ ঘণ্টা, ১২ ঘণ্টা"; 2:03–2:11: "৩ টাকা, সাড়ে ৩ টাকা যে যে লোকটা কাজ করে, ওই লোকটা গ্রীসে আইসা কোনো পেপার থাকে না" (the man on 3 to 3.50 has no papers); 0:28–0:37 Hasan: "সবার মুখ থেকে দুঃখ শুনি" (I hear grief from all of them). The pay, the hours and "without papers" check, and Hasan's `heard` is told as heard.
- Problem 1: "Monir, a garment worker from Barishal" doesn't sit with the next sentence, where nobody hires him. The transcript doesn't settle which is true (see "Outside the sample", item 1).
- Problem 2: the comparison that gives the figure its meaning is lost: elsewhere pays EUR 5 an hour (1:14, GR0092).
- Fix: "Hasan, who says he hears it from the garment workers he meets, and Monir, from Barishal, said in March 2026 that Bangladeshi-run sewing shops pay new people without papers EUR 3 to 3.50 an hour, for 10 to 12 hours a day, where other work pays about EUR 5 [YT0035]."

**S07 MINOR.** xxg3z0CNkE8 2:39–3:08: "মোস্ট অফ দা প্লেসে আপনার কন্টেইনার দিবে ... মালিকের যদি ... আলাদা ... বিল্ডিং থাকে তাহলে মালিক আপনাকে বিল্ডিং দিবে। কিংবা গরম পানির ব্যবস্থা করে দিবে গোসল করার জন্য ... ম্যাক্সিমাম জায়গাতে ... কন্টেইনার ... ঠান্ডা পানি". The facts match.
- Problem: "give that, or hot water" is hard to parse. The way people heat water (3:12, GR0128, `saw`) is a useful how.
- Fix: "Hasan says most farm owners give a container with only cold water, which workers heat with electric kettles to bathe; an owner with a building of his own may give a room in it, or hot water for bathing (November 2024) [YT0026, WV0008]."

**S08 OK.** XGsnfgFEpqM (published 6 April 2020) 3:31–3:53: "খুব অল্প সংখ্যক লোক ... ভালো থাকার ঘর পায় ... বাকি ... বাঁশ, পলিথিন, রড ইত্যাদি দিয়ে জমিনের মধ্যে ... আবাসন বানিয়ে নেয়", with "আপনারা দেখতেছেন ভিডিওতে". "Shows" and "most" both hold. The 2020 date is the filming date.

**S09 OK.** 0PD4YHayMMI 3:00–3:55: Rajbari, "দুই বৎসর", "ইনশাআল্লাহ, সব টাকা দিয়ে দেয়", "মাস্তরের বাড়ি সিলেট", "টাকা পয়সা লেনদেন যে সময় দেয়, সেই সময় দেয়" (pays when it is due). Many workers are filmed together from 2:32. The praise caveat ("filmed at work beside the crew") is kept.

**S10 MINOR.** 9:54–10:00: "মাস্তুরের নাম হইছে সাব্বাজ ভাই ... আপদ-বিপদে যেকোনো সময় টাকা পয়সা যাই লাগে চাইলে সে সাথে সাথে আমাদের পে করে"; 5:45–6:04: "আপনি কাজ করবেন, টাকা পাবেন, কাজ করবেন না, টাকা পাবেন না".
- Problem: the vlogger asked (5:45) about pay being cut or fines ("টাকা টুকো মাইরা অথবা কাইট") when sick. The man's answer is that there is nothing of the kind, only no pay for days not worked. WV0002's own claim keeps that, but the sentence drops it. Also "when one of them is in trouble" leaves out "if we ask".
- Fix: "Another man on the crew, from Bhanga in Faridpur, said his foreman, Sabbaz, pays them money at once when one of them is in trouble and asks, and that you are paid for the days you work and nothing for days you miss, sick or not, but nobody is fined or has pay cut beyond that [WV0003, WV0002]."

**S11 OK.** No row in claims.csv has a person on the farm visa with a real employer. The only people who say they are visa holders are the DBC men (YT0003, YT0008 "সবার ভিসা মেয়াদ শেষ"). Jabed (Bappy Eu Vlog) gives no visa. The sentence keeps to what the evidence can show.

**S12 OK.** "We found no report of a result." The DBC report (March 2026) ends with "সমাধানের চেষ্টা করা হচ্ছে" (a solution is being tried). The Prothom Alo report (November 2026) gives the ambassador's duty line but no outcome. This matches the old "We found no result."

**S13 OK.** iAuO1v9-miY 1:05: "ঠিক এপ্রিল মাস থেকে শুরু করে এই জটিলতাটি সৃষ্টি হয়েছে"; 3:24–3:26: "বাংলাদেশে বিএফএস অ্যাপয়েন্টমেন্ট এভেলেবেল আছে". The seller label is backed by saved words: 0:21 "যারা আমাদের মাধ্যমে ডাবল এন্ট্রি ভিসা করেছেন", 2:38 "আমাদের মাধ্যমে ফাইল গোছাইতে পারেন", 3:13. The Bangladesh dates are offered "আমাদের মাধ্যমে" (through us), and the label covers that. The old "sends files to New Delhi" is kept in substance by "help with Greek visa files", with the VIP-lounge offer in the next paragraph.

**S14 MINOR.** 5Suv_lIbXA0 0:30–0:49: "লেবস্কোস, সামোস ও লেসবোস দ্বীপের আটক কেন্দ্রে থাকা নয়জন বাংলাদেশীর সঙ্গে কথা বলে জানা গেছে ... খাবারের খরচ চালাতে অনেককে এখনো পরিবার থেকে টাকা নিতে হচ্ছে। কারো কারো অভিযোগ আটক কেন্দ্রে দিনে একবার খাবার দেওয়া হয়। সেই খাবারও খাওয়ার উপযোগী থাকে না।"
- Problem: "often not fit to eat" adds "often", which the report doesn't say. The once-a-day food is the complaint of some ("কারো কারো"), not of all who spoke. The number who spoke, nine, is lost. "লেবস্কোস" is a garbled island name; "Leros" is a guess (it could be Kos).
- Fix: "Nine Bangladeshis held in detention centres on Samos, Lesbos and a third island told Prothom Alo in November 2026 that many still need money from home to pay for food; some said food comes once a day and is not fit to eat [WV0017]."

**S15 MINOR.** 2:06: the ambassador: "বাংলাদেশকে নিরাপদ দেশ হিসেবে বিবেচনা করায় বাংলাদেশীরা এখন রাজনৈতিক আশ্রয় পাচ্ছেন না". 2:16–2:22: Prothom Alo's own narration: "চলতি বছরের প্রথম নয় মাসে ... 7,000 এর বেশি ... প্রথম ধাপে ... 1% এরও কম".
- Problem: the semicolon gives the under-1% figure to the ambassador. It is the report's figure (claims.csv GR0024: prothom-alo-report, `heard`). It also covers January to September 2026, not all of 2026.
- Fix: "The Bangladesh ambassador, Nahida Rahman Sumon, told Prothom Alo in November 2026 that Bangladesh is treated as a safe country, so Bangladeshis aren't getting asylum now [YT0041]. Prothom Alo reported over 7,000 asylum claims by Bangladeshis in January to September 2026, and under 1% of those decided at the first stage got protection [YT0042]."

### Outside the sample

1. **`gr-own` likely 4, not 5.** Monir's row GR0095a (`own`) rests on 2:42–2:48: "যার বাড়ি সিলেট, সিলেটের লোক হইতে হইব, তারে হে কাজে নেবে। আমার বাড়ি বরিশাল, আমি অধম। আমারে কেউ কাজে নেবে না". The same video role-plays the hiring at 0:19–0:23 ("তোমার বাড়ি কোন জায়গায়? কুমিল্লা ... হেলে তুমি কাজে নেবা"). Hasan says (0:31–0:33) the man beside him "উনিও গার্মেন্টসে কাজ করে" (also works in garments). At 2:52 Hasan says Monir "ব্যাপারটা ক্লিয়ার করছে যে নতুন অবস্থা আসার পরে" (explained what happens to newcomers). So the line reads as Monir illustrating how newcomers are hired, not his own case. If he is the garment worker beside Hasan, he has a job. The transcript has no speaker labels, so I can't settle this.
   - Fix: re-tag GR0095a `opinion`, drop `gr-own`, and rerun `video_counts.py`.
   - In the doc (line 116): "We counted 4 men who told their own case in Greece on video, 2024 to 2026: two men on a strawberry crew at Manolada, an olive picker who makes videos, and the men on valid visas with no employer in a DBC News report, counted as one [YT0020, WV0001, WV0005, YT0008]", and "None of the 4 ...".
   - Monir's line (line 138) then becomes "Monir, from Barishal, said the shops hire by home district: a Sylheti foreman takes Sylhetis, and a Barishal man has nobody to take him [WV0010]".
2. **Minimum-wage comparison (line 134, carried over from the old text).** The EUR 35 to 40 was said in November 2025. It is set against EUR 41.09, the minimum from 1 April 2026 (OG0093). The minimum in force in November 2025 was lower. "About EUR 36 for seven hours out of eight" also assumes the daily wage is for 8 hours. The saved FEK should be read for the day's hours before this stands. Compare like with like, or date the comparison: "the minimum from April 2026 is EUR 41.09 a day".
3. **Line 140** says the Rajbari man "was filmed at work beside the crew". That is right for him (2:32–3:00). Don't carry it over to the crew speaker in S04, who isn't shown.
