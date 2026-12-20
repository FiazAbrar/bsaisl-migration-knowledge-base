# Pass 2: global/coming-home

All 69 sentences of coming-home-gone.md and all 69 of coming-home-changed.md were checked: gone ones against doc.md, fullcheck-coming-home.md and before-after.md; changed ones against facts.csv and the saved transcript at the cited second. No paid API was used.

## Details restored

None. Every fact of every gone sentence is still in doc.md, reworded, or was removed on purpose:
- Removed on purpose because it was our own conclusion with no source: "What to look for before you begin" (B56), "The profit is in the calf and in your own grass" (B85), "Vaccinate first, then count" (B89), "So the question isn't cows or ducks..." (B106), and "We found only a few who tell it" (B233). See before-after.md item 5 and fullcheck-coming-home.md.
- Removed on purpose because it was wrong: the Barura "Tk 5 lakh a year from Tk 4 to 5 lakh put in" (B92; the Tk 4 to 5 lakh is the cost of going abroad, 6U5hpSmZxzw 0:37), "went home for good" (B144; 29:17 "না আপাতত তো যাচ্ছি না"), "Some still got the message with the money" (B180; one commenter).
- B191 "Our guess is the upazila social services office..." became a Need to know. Its companion line, "Ask for 'the loan with 2% service charge for people back from abroad'", is our own phrasing, not a sourced fact, so I didn't restore it (see open items).

## Sentences fixed

1. L10: "Two of the five sell animals: ..." -> "Two of the five offer animals to viewers: ...". Kind 2 (measure-D D-coming-home-02). Evidence: the Ghatail couple also sell cows (yt-g9XUNAzs1WQ 2:02 "কিছু রিজার্ভ গাভী বিক্রি করে"). Only the quail farmer and the Dhaka cow keeper offer animals to viewers (BN_0B6LOW7U 21:57; db6Z20WEEM8 7:53).
2. L179: "One commenter wrote around April 2026 that the message with his money had come [HM0112]." -> "...that a message about his Tk 13,500 had come [HM0112]." Kind 2 (measure-D D-coming-home-16). Evidence: yt-comments-raise.md, about 2026-04: "আমার 13500 টাকা র একটা ম‍্যাসেজ আসছে".
3. L13: "puts it as his own rule: a quarter of what you earn, kept until you die" -> "asks one thing of people abroad: keep a quarter of what you earn for yourself until you die". Kind 2: he is asking other migrants to do this, and doesn't say he does it himself. Evidence: yt-Cerlam3ixkk 0:00 "আপনাদের চার ভাগের একবার মৃত্যুর আগ পর্যন্ত আপনাদের জন্য রেখে দিবো, আমি এতটুকু রিকোয়েস্ট করবো".
4. L45: "A man who came home in the early 2000s from five years of building work in Singapore" -> "A man who came home from five years of building work in Singapore, in the early 2000s going by the years he gives". Kind 2: he never gives the year. It is worked out from 14 or 15 years of farming by June 2019 (uALc65Ri5hI 1:04) plus two years of looking about (13:11). The doc now says it is worked out.
5. L66: "...fattened ten bulls from 2017, on land of his own" -> "...on three acres in front of his house". Kind 2: the report says where the farm stands, not who owns the land. Evidence: 4xgdjiQom5s 0:32 "বাড়ির সামনে তিন আকর জমির উপর" (HM0138).
6. L109: "The man from Boalmari bought land in 2010 and 2011 at Tk 8,000 a decimal. Now it is worth Tk 50,000 to one lakh [HM0061]. He bought a lot of it, and Khamar BD's presenter reckons..." -> "...at Tk 8,000 a decimal, and it is now worth Tk 50,000 to one lakh, Khamar BD's presenter says [HM0061]. He bought a lot of it, and the presenter reckons...". Kind 3: the prices and the value come from the presenter. The farmer only confirms "১০ ১১" (n4ve888Vu9k 25:29 to 25:33).
7. L176: "The returnee who filmed them says one was called two to three months after handing in his papers, the other within two months" -> "The returnee who filmed them thinks one was called two to three months after..., the other within two months at most". Kind 2: he hedges both ("মনে হয়"), and the second is a ceiling. Evidence: ZZnrmHxuLjQ 1:24 to 1:32 "মনে হয় দুই থেকে তিন মাস পরে... মনে হয় মানে সর্বোচ্চ দুই মাসের ভিতরে" (VH0012).
8. L217: "A man who went to Saudi Arabia on a PKB loan, and whom the broker gave no work, asks..." -> "...whom the broker gave no work and who came home, asks...". Kind 1: "he came home" had been lost. Evidence: yt-comments-raise.md, about 2026-05: "দালাল আমারে কাজ দেয় নাই আমি চলেে আইছি" (HM0114).

All the other changed sentences matched their cited seconds: Keraniganj 0:37 to 5:55, Rangpur DBC, Hafiz 1:01 to 2:05 and 5:26 to 5:58, Misir 0:55, 8:46 to 9:16 and 12:20 to 13:15, Ashuganj, Manikganj (Malaysia 5:18 to 6:45, 10:51, 16:43; Saudi 14:54 to 15:16), Boalmari 2:14 to 4:53, 8:07, 13:49 and 15:34, Ghatail 0:07 to 1:59 and 3:25 to 4:10, Ullapara 2:39 and 11:47 to 12:03, Barura, the CNG driver, Companiganj, Pabna 10:18 to 29:41, BRAC's Alamin film and the RAISE comments.

## Totals

- Restored (kind 1): 0
- Fixed: 8. Kind 1: 1. Kind 2: 6. Kind 3: 1. Kind 4: 0.
- Checks: build.py ran. `facts.py cited doc.md | grep -c MISSING` gives 0. `tools/video_counts.py` gives "All 303 count phrases match". The built PDF was deleted.

## Left open

- L117, "He had land: three acres in front of the house..." (not a changed sentence): like fix 5, "had land" goes slightly past the report.
- L102: the quote "A hired man gives the feed..." is given as the wife's. The voiceover at 3:25 attributes the view to Sumi, but the speaker at 3:37 isn't named on screen (see fullcheck-coming-home.md).
- B191: no wording for what to ask for at the office, because where one applies for the 2% loan is still a Need to know.
