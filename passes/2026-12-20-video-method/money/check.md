12 OK, 3 MINOR, 0 ERROR. Error rate = 0/15

# Check: Money (global/money/doc.md)

How I checked: the 15 sentences in `.vm4-scratch/money-sample.txt` (drawn from 60 changed or new sentences, 3x weight to sentences with a count). For each I read the cited rows in global/money/facts.csv, the matching rows in money/claims.csv, and the Bangla transcript in global/money/sources/ at the cited second, and compared the passage with money/doc-before.md. Counts were listed with `python3 tools/video_counts.py --list` (mn-lost-at-home 4, mn-lost-bank 2, mn-comments-well 2). Every transcript needed was there.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, or a true detail lost).

## Items

**S01 OK.** Cerlam3ixkk 5:34 "প্রথম বাবার কাছে দিছিলাম ৩০ লক্ষ টাকা", 5:49 "দুই বছর ওখানে উনাকে ৪০ লক্ষ টাকা পাঠাইছি". 70 − 30 = 40. Old "month after month" is kept in substance (5:53, about Tk 1.75 lakh a month).

**S02 MINOR.** 31 July checks: Prothom News 4:38 (came on leave 31 July and decided to marry), Star News 1:22 (married 31 July).
- Problem: the gold was sent home, not bought by him there as far as the video shows. mFbR3gL98rQ 6:24 "স্বর্ণের পরে স্বর্ণ পাঠাইছি", 6:41 "১৫ বরি স্বর্ণ পাঠাইলাম". The words are relayed by a man speaking for him (claims mn015, `heard`). The old text had the same "bought".
- Current: "On leave from 31 July 2026 he married and asked for one bhori of the 15 bhori of gold he had bought [MV0022, HM0018]."
- Replacement: "On leave from 31 July 2026 he married and asked for one bhori of the 15 bhori of gold he had sent home [MV0022, HM0018]."

**S03 OK.** aq6RCNjkyYs 0:12 name and post; 0:38 "আজকে ... ফাইল আসছে"; 2:10 ten files with false statements; 1:21–1:30 the false statements are the guarantors'; 2:59 "লোনগুলো বাতিল করেছি". He works for PKB and is named as such, so his interest is visible.

**S04 MINOR.** HoEzxNk9Dss 4:36 "মাসে ৬৪,৭০০ টাকা বা ৬৫,০০০ টাকা", 5:35 "কমপক্ষে ২৭ মাস". OM0064: the Authority's table gives Tk 62,330 for Tk 5,000 a month over 30 years.
- Problem: he did not round Tk 62,330; he gave Tk 64,700, about Tk 65,000. And on the Authority's Tk 62,330 the payback is Tk 18 lakh ÷ 62,330 ≈ 29 months, not 27. The sentence ties his 27 months to the official figure.
- Current: "At about Tk 65,000 a month, his round figure for the Authority's Tk 62,330, the first 27 months only give you back your own money, and it all begins many years from now (April 2026) [HM0050, OM0064]."
- Replacement: "At the Tk 64,700, about Tk 65,000, a month he took, the first 27 months only give you back your own money; at the Tk 62,330 in the Authority's own table it is about 29 months. And it all begins many years from now (April 2026) [HM0050, OM0064]."

**S05 OK.** mFbR3gL98rQ 7:15 "১৬ লাখ টাকার একটি মামলায়", 7:19 "দুই দিন হাজতেও থাকতে হয়েছে বলে দাবি তার"; Star News 1:38 the same. Told as his claim ("This is his side" follows).

**S06 OK.** Cerlam3ixkk 1:25 home with Tk 11 lakh cash, 1:38 "সাড়ে বারো বছর কসমেটিক্সের ব্যবসা করতে করতে জায়গা বিক্রি করলাম, স্বর্ণ বিক্রি করলাম", 5:13 "২০ লক্ষ টাকার ঋণ". Video of 10 September 2026; return 2013 + 12.5 years fits. The old "and then his shop" is now said more exactly.

**S07 OK.** n4ve888Vu9k 1:23 "বলমারি উপজেলার মোড়া গ্রামের", 1:29 "২০০৮ সালে দক্ষিণ কোরিয়া", 25:16 land "উনার এলাকায়", 25:30 "১০ ১১ সালে ... ৮ হাজার টাকা শতক", 25:33 "৫০ হাজার, কোন জমি ১ লাখ". Sohel confirms "১০ ১১" at 25:29. Small note: he went to study and stayed on in business (1:29–1:33, MV0011); the sentence doesn't need it, but it is there if wanted.

**S08 OK.** Sr0DhXcNAoE 13:21–13:50 the fight and hospital, 13:52 "যৌতুকের মামলা করছে", 16:13 "মামলাটা মিথ্যা প্রমাণিত হইছে". Told as "he says".

**S09 OK.** Cerlam3ixkk 5:58 "দোকানের মালও নাই, ... ক্যাশ টাকা ... কোনো খবর নেই".

**S10 MINOR.** mFbR3gL98rQ 6:35 "এই একবরি স্বর্ণ চাওয়াই থেকে সূত্রধরে অনেকটা কথাবার্তাও হইছে".
- Problem: this is said by a man speaking for Mosharraf (claims mn015, kind `heard`, not named), not by Mosharraf or the reporter. The doc states it as plain fact, and the "This is his side" that follows reads as Mosharraf's own words.
- Current: "The quarrel began with that [HM0018]."
- Replacement: "The quarrel began with that, a man who spoke for him in the report says [HM0018]."

**S11 OK.** mn-comments-well = 2 (comment-own-account-man, comment-wife-two-accounts), both `own`. Notes give about November and about October 2026. The new "who say" is better than the old "who arranged".

**S12 OK.** claims mn037: presenter, a Bangladeshi in Saudi Arabia, gain `views`, no seller words saved. The Saudi guide describes him as a Bangladeshi worker who runs the channel and helps others. The new text restores the who that the old text lacked.

**S13 OK.** aq6RCNjkyYs 5:06 "নিজে পায়ে হেঁটে প্রবাসী কল্যাণ ব্যাংকে আসেন", 5:15 "কোনো দালালের দারস্থ হয়েন না". Advice (`opinion`), told as "he says".

**S14 OK.** Four on video = mn-lost-at-home (4); two viewers = mn-comments-well (2). I found no other `own` or `saw` person in claims.csv who lost money at home: the Pabna electrician, the Fulbaria man and the Riyadh app victim are about other losses, Hafiz's colleague is `heard`, and the Oman commenter (HM0058) is a viewer, not on video.

**S15 OK.** mn-lost-at-home: bhola-mosharraf (mn014), korea-hafiz-shop (mn018), korea-sohel-farm (mn062), sirajganj-alim (mn022), all `own`, distinct people, each fits "sent or put into something at home". Mosharraf on two channels is one id.

## Outside the sample

The old "If it has already gone wrong" paragraph (HM0027, HM0030) is still in the doc (line 482); nothing lost there.
