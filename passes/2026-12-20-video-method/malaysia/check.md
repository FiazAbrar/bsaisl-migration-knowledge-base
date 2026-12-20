# Check of the Malaysia video-method rewrite (countries/malaysia/doc.md)

Second reader, 20 December 2026. No paid API. Sample: 15 changed or new sentences from `check-sample.tsv` (drawn by script, weighted 3x to counts and 4x to the people-say parts, seed 20261220). Each was read against the cited facts in facts.csv, the claims.csv rows, the Bangla transcript in `countries/malaysia/sources/yt-<video>.md` at the cited second (a minute either side), and the same place in doc-before.md. Counts were rechecked with `python3 tools/video_counts.py --list <id>` and the person ids in claims.csv. Every transcript needed was there.

| Item | Line | Verdict |
|---|---|---|
| S01 | 678 | OK |
| S02 | 680 | OK |
| S03 | 684 | OK |
| S04 | 692 | OK |
| S05 | 695 | OK |
| S06 | 698 (with list label 700) | MINOR |
| S07 | 701 | OK |
| S08 | 702 | MINOR |
| S09 | 703 | OK |
| S10 | 706 | OK |
| S11 | 710 | OK |
| S12 | 726 | ERROR |
| S13 | 3636 | OK |
| S14 | 3643 | OK |
| S15 | 3647 | OK |

12 OK, 2 MINOR, 1 ERROR. Error rate = 1/15 = 7%.

## Items

**S01 OK.** `my-workers` = 11: ainuddin-thakurgaon, bipul-malaysia, mafizul-family-store, manik-shah-factory, monir-calling-2023, probashi-bhai-saab-kl-hotel, ramjan-malaysia-palm, shanto-nsk, tazuddin-factory-2yrs, unseen-africa-kl-construction, unseen-africa-kl-renewal. All tagged rows are `own`, one id per man. Story years run from Ramjan's plantation (2022) to Shanto and the Unseen AFRICA men (2026). Side note: the Adnan3.0 supermarket worker (12 years in Malaysia) has `own` rows too, about cooking and going home, but none about his work; leaving him out is defensible.

**S02 OK.** Mxr7m_MdglA 0:03 "কিন্তু জানে না কোন এজেন্সির মাধ্যমে যাবেন। যদিও টাকা দিয়েছেন সাড়ে সাত লাখ", 0:41–0:46 "রংপুর থেকে ... যাওয়ার জন্য সাত লাখের কথা বলছে ... কোন এজেন্সির নাম নাই", 0:57 "আত্মীয়র আত্মীয়র সাথে আমার চুক্তি হইছে". `my-2026-deal` = 2.

**S03 OK.** qNqsl-Tsggk 4:28 "যখন তিন লাখ টাকা দিয়ে দিলাম, তখন উনি বলল যে ... কলিং এর দাম বাড়ি গেছে"; 4:44 "যখন টাকা মোটামুটি ধরেন যে পাঁচ লাখ চলেই গেছে"; 5:01 "আমি আর টাকা ... না দিই, ... টাকাটা পুরাটাই মার হয়ে যাবে".

**S04 OK.** Ainuddin 6:42–7:00 "যেন কোম্পানি বিশা আসতে পারি ... সেটা সত্য হয়েছিল ... ফার্নিচার সেটাই কোম্পানি সমস্যা নাই". Mafizul uLgcs5Oor8A 0:52–0:56 "ফ্যামিলি স্টোর, এটা হচ্ছে একটা সুপার মার্কেট ... এজেন্সির কথা মতো সেটাই দিয়েছে". The third (dtIh6awFrlw) got the basic but not the packing work. `my-promised` 3, `my-promised-got` 2.

**S05 OK.** vEUI_tK19-M 0:00 "মালয়েশিয়াতে বেতন পাইছি প্রথম" (first pay), 0:57 "নতুন কলিঙে অনেক লোক আসছে ... ওভারটাইম নাই", 1:50 "বেসিক স্যালারিটা আবার ১১২ টাকা কেটে নিছে".

**S06 MINOR.** "Six men ... 2023 to 2026" is right (`my-pay` = 6: Monir 2023, Manik 2024, Ainuddin 2024-25, the hotel worker and the Tazuddin factory worker 2025, Shanto 2026).
- Problem: the list label under it, "with overtime every day (3)", doesn't fit two of the three. Manik's payslip (Qmk0bo5hUfw 1:43) has overtime on 17 of 24 days ("17 দিন দুই হর্স করে"); the hotel worker (INCSuELaTYw 14:13–14:15) calls his RM2,500 for 12-hour days his basic and names no overtime.
- Fix: label "RM2,500 to 2,900 a month, on 11- to 12-hour days (3)", and the same phrase in counts.tsv.
- Fixed: doc.md label and counts.tsv `my-pay-ot` phrase changed; video_counts.py passes.

**S07 OK.** VT_OU_qHfDc 7:11 "সাড়ে সাত ঘন্টা বেসিক, চার ঘন্টা ওটি", 7:23–7:32 "বেসিক 1700 ... 12 টাকা 25 পয়সা" (Shanto), 7:33 "তার মানে মাসে আপনাদের 28-29 টাকার মতো আসে। তাই না?" (Mishu, the filmer; no answer heard), 7:40 "থাকা কোম্পানি, খাওয়া নিজের". The sentence gives the month as the filmer's sum, which is right. Side note: Mishu later says RM12.40 for overtime (11:39, 14:13); the guide rightly uses Shanto's own RM12.25. claims.csv M0126 has the filmer's sum as `saw`; it is his own sum (`opinion`), and it isn't counted, so no count changes.

**S08 MINOR.** INCSuELaTYw 4:11 "সামনে ডিসেম্বরে ... তিন বছর হইবো" (so since December 2022), 0:46 "এই রুম ... আমার এজেন্টে আমাদেরকে দিছে ... ১৬ জন", 1:41 "এই রুমে চারজন", 4:49 "ছুটি আছে মাসে চারটা", 6:00 "তিন বেলাই ফ্রি খাওয়ন", 14:15 "২৫০০ রিঙ্গিত".
- Problem: 14:27–14:35 "কিছু কিছু মানুষের আছে ২০০০ ... ২২০০ ... কিছু কিছু এজেন্ট দেয় ২৫০০ ... ২৮০০ পর্যন্ত দেয়। তো যার এজেন্ট যেরকম". He doesn't say "for the same work"; he says it depends on the agent.
- Fix: "he says some people get RM2,000 or 2,200 and some agents pay up to RM2,800, depending on the agent."
- Fixed in doc.md.

**S09 OK.** Qmk0bo5hUfw 1:19 "24 দিনে 11 হর্স ... 264 ঘন্টা ... 1900 রিংগিত", 1:43 "45 ঘণ্টা ... 324", "34 ঘণ্টা ... 326", 2:00 "সর্বমোট ... 2551 রিংগিত". The "RM200 to 500 short (our sum)" line in doc-before.md was our own arithmetic, not a source fact; dropping it loses no sourced detail.

**S10 OK.** Ue8JmaIp-iw 1:39 (in a small roadside restaurant), 1:52 "আমরা যাদের সাথে কথা বলেছি ... তারা বলেছে ... 1,700 ... ওভার টাইম", 2:06 "টোটাল মিলাইয়া 2,500 রিঙ্গিত", 4:23 "রেস্টুরেন্টগুলোতে খাওয়াও ফ্রি থাকে সবসময়ই". Told as heard and as his view.

**S11 OK.** YI0024: RM1 = Tk 30.64.

**S12 ERROR.** `my-detained` = 4 is right. `my-detained-valid` = 3 is not.
- Problem: the second Satkahon deportee (fRRHCv_k_u4 4:21–4:40) says "আমার পাসপোর্ট আছে, ভিসা আছে", but asked why he was held answers "আম্বাদ চালা, কাজ চালা ... আমার কাজটা ছিল ... এটাই আমার চালা ... সুরাত ছিল তারপরেও আমাকে ছাড়ে নাই". The words are garbled. They read as Malay "salah" (wrong): his permit and his work didn't match. claims.csv's own note says he worked at a different place from his permit. A pass stops being valid once its conditions are broken [K0025], so he can't be put among men "with a valid pass or visa held anyway".
- Fix: count 2 (raid worker, student); tell his case separately with the doubt stated, new fact VZ0001. The same claim at line 3636 ("Two other men with valid papers were held too") needs the same fix.
- Fixed: M0042 untagged from `my-detained-valid` in claims.csv (video_counts.py now gives 2 and passes); doc.md lines 726 and 3636 rewritten; VZ0001 added.

**S13 OK.** htuAJeOjkZY 24:52 "যাকে ইমিগ্রেশন একবার গ্রেপ্তার করছে, তাকে মিনিমাম আপনাকে ১২ দিন থেকে ১৪ দিন থাকতে হবে", 25:12 "অরজিনাল পাসপোর্টটা রাখার চেষ্টা". The sentence gives it as his word. Arrest date 14 August 2016 (1:00).

**S14 OK.** T0039 (NST): PRM 2.0 lets undocumented migrants go home without prosecution, extended to 31 May 2027. doc-before.md's "So don't plan on returning to Malaysia soon after PRM 2.0" was advice resting on two video speakers; dropping it is in line with the method.

**S15 OK.** N9TspiOBZTI (about 2:40–3:20): "অনেক এজেন্টই বলতেছে বা অনেক দালাল বলতেছে তুমি আমাকে এত টাকা দাও আমি তোমাকে ওই ব্ল্যাকলিস্টটা কেটে ... আসলে এরকম কোন সুযোগ নেই ... পাসপোর্ট নেওয়া শেষে আপনাকে ঘুরাইতে থাকবে ... আমার টাকা লাগবে না আমার পাসপোর্ট দিয়ে দাও". Told as his word, November 2026.

## Writer's flags

- The deportee's "10,000 taka" fine (fRRHCv_k_u4 3:23–3:32): left as he said it, "(he said taka)". The same man says "ইমিগ্রেশনে ১২০০ টাকা" at 3:45, also most likely ringgit. It can't be settled from the video.
- Shanto's RM2,800 to 2,900: confirmed as the filmer's sum (7:33, 11:33, 13:32), not Shanto's. The guide says so.

## Untouched video-only sentences

I read all 50 in `untouched-video-only.txt` against rules (a) to (d). Portal, app and counter how-to steps that show official screens were left as they are. I fixed these:

| Line | Rule | Was | Now |
|---|---|---|---|
| 485 | (b) | "Somoy TV found many men agreeing Tk 6 to 7 lakh" | "a Somoy TV report said many people had agreed Tk 6 to 7 lakh with agents and brokers, and filmed one man ..." (the reporter's word; YT0005 says "people") |
| 1340 | (d) | "...makes you watch adverts first [AV0068]; open Immigration's page yourself instead." | "...makes you watch adverts first [AV0068]. Immigration's own ePass check, linked above, shows the same details: name, nationality, pass type and expiry [W0066]." |
| 3447 | (a) | "The charge was RM7 below RM1,000 and RM10 above it; it changes [AV0054]." | Given as J For Jamal's video, with the World Bank's official total cost for Merchantrade (5.49% of MYR 610, Q3 2025) [B0097] cited alongside |
| 3554 | (b) | "Tickets on Batik Air, AirAsia and Malaysia Airlines are often group tickets..." | "He says tickets on ... are often group tickets..." |
| 3588 | (a) | "The Special Pass is for 14 days [AV0038]." | "J For Jamal says the Special Pass is for 14 days [AV0038]; Immigration's own rule is a ticket home within 14 days [L0116]." |

Left as they are, with the reason:
- 1251 (NextStep International, "usually"): labelled as an agency and given as its word.
- 1249 (Kibria Rony): labelled as a seller in the sentence before (line 1247).
- 1847 (Yasir, RM200 to 500): what he was asked to pay, not a price; the Gmail address is already marked as not Immigration's.
- 3643 (ban lengths from J For Jamal and Mohammad Khokon): each given as his word with channel and month. The paragraph says plainly that no Immigration source gives the length. The official power to bar for a set period or for life [K0012] follows two paragraphs down.
- 3645 (RM3,000 to 4,000 compound): already backed alongside by the official RM3,000 compound cap [L0086].
- 3522 and 3585 to 3590: practice at the counter, given under a heading that names whose account it is.
- 3636 (raid worker): fine as it was. The next sentence on that line was fixed under S12.

## After fixing

- `python3 tools/video_counts.py`: Malaysia counts all pass (`my-detained-valid` now 2). The remaining problems are Japan, Italy and UK ids.
- `facts.py cited doc.md | grep -c MISSING`: 0.
- New fact: VZ0001.
