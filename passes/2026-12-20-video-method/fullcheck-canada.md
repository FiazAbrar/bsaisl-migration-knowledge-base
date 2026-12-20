# Full check of the Canada video-method rewrite

53 changed or new sentences checked (all of /tmp/fc4/canada-changed.txt), plus the 46 removed sentences for lost detail.

Result before fixes: 44 OK, 7 MINOR, 2 ERROR (error rate 2/53 = 3.8%). All 9 are fixed in doc.md, facts.csv and claims.csv; none known remain.

## How I checked

For each sentence I read its cited rows (`facts.py cited doc.md 113 185` and 283 to 295), the claims.csv rows for that person, and the transcript at the cited second myself, reading about a minute either side: yt-WVe6Wx13Rvw (whole), yt-DLRn4223gWk (0:30 to 10:00, 13:00 to 18:00, 23:00 to end), yt-CjB6RMRUD08 (2:28 to 2:56, 19:00 to 28:56), yt-vtccaByqQr8 (6:25 to 11:06), yt-BEnbYRE0huk (0:32 to 2:35, 7:43 to 8:39, 10:54 to 11:22), yt-lp6akxoAtvc (10:43 to 13:32), yt-y-VwOAOrkAE (0:00 to 1:05, 8:25 to 10:26), yt-XHj42itSSvU (0:00 to 3:00), yt-f-qJWjowQhI (8:10 to 9:37, 11:41 to 13:25). Official and news rows (OC, XC, YT0041 to YT0072 official) were checked against their quotes. I listed every count with `video_counts.py --list` (ca-workers 2, ca-students 3, ca-toronto-newcomers 6, ca-toronto-nowork 4) and checked each person against the transcript, and listed every person in claims.csv to look for anyone missing. Video dates: earliest used is December 2023 (BEnbYRE0huk), latest November 2026 (Q7Vrl4GDZKQ), so "2023 to November 2026" holds.

## Errors by type

- Count: 0 (all four counts right; the six Deepto newcomers are 0:47, 2:07, 3:06, 4:27, 4:54, 6:47; the seven-year resident and the reporter rightly left out)
- Kind: 0 (the reporter's "many six or seven months in with no job" at 1:49 is the reporter's, as the doc now says; the old text gave it to a newcomer)
- Seller label: 0 (C M Aminul Bahar's "paid appointments" is backed by "শুধুমাত্র একটা অ্যাপয়েন্টমেন্ট ফি দিয়ে আপনি আমার সাথে একটা কনসালটেশন করতে পারেন", near 23:34; Nazmul labelled as selling his own services)
- Year or figure: 0 wrong; 2 MINOR on basis (after tax missing for Raisa)
- Stronger than source: 1 ERROR (C43), 1 MINOR (C50)
- Lost detail: 1 ERROR (C10), 1 MINOR (C40)
- Citation: 1 MINOR (C36 had no citation)
- Precision: 2 MINOR (C38, C42)

## Fixes

**C10 ERROR, lost detail (L135).** "One seller took Tk 1 lakh from him and switched off his phone." The old text had "The first seller, who also promised Australia". DLRn4223gWk 6:56: "সর্বপ্রথম আমার সাথে বেইমানিটা করছে ... মুন্সিগঞ্জ" (the first to cheat me, from Munshiganj), 7:02 he lives in Dubai, 8:02 "সে আমাকে অস্ট্রেলিয়ার ফিঙ্গারও করায় সিলেট" (he also had me give Australia fingerprints in Sylhet), 8:46 "তখন আমি দিলাম মামলা কইরা" (then I filed a case). Fix: "The first seller who cheated him, a man from Munshiganj living in Dubai, also had him give fingerprints for Australia in Sylhet, took Tk 1 lakh from him and switched off his phone; Kamal filed a case [FV0001, YT0017, FV0002]." New facts FV0001 (8:02), FV0002 (8:46). CA0053 claim text updated. The seller's name, said on video, is left out: he is a private person, not an agency.

**C43 ERROR, stronger than source (L159).** "Four of them said they had no steady work: ... one from Munshiganj, four months in, still without a work permit." The Munshiganj man (6:50 to 6:53) says only "ওয়ার্ক পারমিট এখনো পাই নাই" (I haven't got a work permit yet); he never says he has no work. Fix: "Four of them said they had no steady work or no permit to work: ...". counts.tsv phrase still matches.

**C24 and C32 MINOR, basis (L143, L149).** Raisa's CAD 1,350 to 1,400 is after tax: lp6akxoAtvc 13:04 "আফটার ট্যাক্স ইউ উইল গেট মে বি 14 এন্ড হাফ ডলার". The list line set it beside the Montreal figure, which is "without saying whether before or after tax". Fix: "after tax" added in both; new fact FV0004 (13:04) cited in the list line.

**C36 MINOR, citation (L155).** "With the Winnipeg arts tuition that is about CAD 45,000 (Tk 39 lakh), with the Ontario average about CAD 73,000 (Tk 63 lakh), plus travel." had no citation. Sums check: 21,500 + 23,448 = 44,948, at Tk 86.1 = Tk 38.7 lakh; 49,800 + 23,448 = 73,248 = Tk 63.1 lakh. Fix: cited [YT0071, XC0152, OC0032, YT0064].

**C38 MINOR, precision (L157).** "he said 28 in his own company". BEnbYRE0huk 8:06 "আরেক ফ্রেন্ডের কোম্পানিতে আছে প্রায় ২৪ জন" and 8:12 "১০০ জনের উপরে আমি চিনি এখানে". Fix: "he said 28 in his own company and about 24 in a friend's, and that he knows more than 100 in Vancouver [WV0006, FV0003, FV0005]". These match claim CA0019b (`heard`).

**C40 MINOR, lost detail (L159).** "paid CAD 500 a month for his place". The old text had "in a shared room"; WVe6Wx13Rvw 1:18 to 1:22 "পার হেড ... জাস্ট পার হেড". Fix: "for his share of a shared place".

**C42 MINOR, precision (L159).** "an older Bangladeshi resident". The helper is the man seven years in Toronto (4:08 to 4:17 "সাত বছর হয়ে গেছে ... যতটুকু সম্ভব করতেছি"; 4:32 "এই ভাই আমাগো বহুত হেল্প করছে"). Fix: "a Bangladeshi who had lived in Toronto seven years"; WV0012 claim text changed to match.

**C50 MINOR, stronger than source (L283).** "to a low-wage LMIA worker". CjB6RMRUD08 20:24 to 20:41: he speaks of LMIA workers at his own designation or job level ("আমি যে ডেজিগনেশনে বা যে সেক্টরে আসছি") and "আমার দেখা মতে চারজনের মধ্যে তিনটা রিফিউজ হইছে"; he never says low-wage. Fix: "of four applications Sayem has seen to bring a family to an LMIA worker in jobs at his level, three were refused".

## Checked OK (notes)

- C05: the host says at 21:54 he saw the Tk 22 lakh "in one of your videos"; Sayem answers at 22:55 "এটা সম্ভব না" without disputing it.
- C06 to C09, C11, C12: Kamal named at 2:37; he came by appointment (2:40); the call is played from 13:08; Tk 15,000 and Tk 1,20,000 at 16:00 to 16:05; Tk 65,000 at 6:01 after the link was shown (5:13 to 5:46); dead man's Dutch-Bangla account at 9:00 to 9:40; the adviser's 10 to 15 minutes in the closing segment.
- C14 to C22, C48: all match vtccaByqQr8 and CjB6RMRUD08 (8:01 "আমি যতজনের সাথে এ পর্যন্ত কথা বলেছি, তারা কেউই ১৫ থেকে ২০ এর বেশি পায় না"; 9:24 "ম্যাক্সিমাম উইকে আমি থার্টি আওয়ার্স পাই"; 7:03 "আমি যা পাই একচুয়ালি আমি তার থেকে বেশিই বলবো"; 24:01, 24:18, 25:45, 28:09, 28:28).
- C23, C27, C28: y-VwOAOrkAE 10:07, 8:46, 9:08, 8:34, 0:45, 0:56.
- C31: XHj42itSSvU 1:35 (450 to 500, "my" rent), 1:52 (Toronto 800 to 1,000; the "or more" is said of Vancouver), 2:46 (groceries 150 to 200).
- C39: 3:50 "সাইলেম করার পরে ... আমরা এখান থেকে মুভ অন করে যাই ... আমেরিকাতে যাই". The 3 March man also speaks of the lawyer the government gives "every refugee here" (2:44); "one spoke" is still true.
- C44: 1:49 "আমি অনেকের সাথে কথা বলেছি, তারা ছয় মাস, সাত মাস" follows "আপনি তো মাত্র তিন মাস", so the reporter is the one speaking.
- C51 to C53: f-qJWjowQhI 12:23, 12:39 to 12:47 (4 December 2024; uploaded 28 December 2024), 8:20, 9:13 to 9:23, 13:08.

## Outside the changed sentences

- claims.csv CA0080b said "USD 1,000"; the man is in Toronto and says "১০০০ ডলার". Changed to CAD.
- Removed sentences: the rest are our own sums, advice or framing ("What decides it", "goes well / goes badly", "With his own hours it would be far less"), which the method lets go. No other true detail was lost.

## Checks

- `build.py`: passes (67 official, 30 news or third-party sources).
- `video_counts.py`: all 290 count phrases match.
- `facts.py cited doc.md | grep MISSING`: nothing.
- Canada.pdf deleted.
