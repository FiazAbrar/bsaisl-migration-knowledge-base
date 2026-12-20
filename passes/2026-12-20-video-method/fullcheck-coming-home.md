# Full sentence check: Coming home with something (global/coming-home/doc.md)

## How I checked

Every sentence in /tmp/fullcheck/coming-home.txt (67 new or changed sentences, plus the 48 gone sentences of doc-before.md). For each one I looked up the cited fact ids in global/coming-home/facts.csv and the matching rows in claims.csv (person, kind, gain, seller evidence, counts), then read the saved transcript in global/coming-home/sources/yt-*.md at the cited second, plus the lines around it. I read the Bangla myself and didn't rely on the writer's quotes. Every transcript I needed was there.

For the counts I ran `python3 tools/video_counts.py --list` on ch-told (17), ch-well-start (8), ch-well-small (5), ch-well-mid (1) and ch-well-big (2), and checked each person against the transcript. The numbers are right. I also checked the 17 against everyone else who speaks in the 21 videos: Billal (Ashuganj) says he did well but never gives his own start, and Alamin (BRAC) and Monir (CNG) don't say they did well, so none of them belongs in the "did well" groups. Then I compared each sentence with its gone counterpart to see whether a who, where, when or seller label was lost.

## Result

- Sentences checked: 67
- OK: 58
- MINOR: 4
- ERROR: 5 (7.5% before the fixes; all are fixed)

Errors by type: count 0, person 1, kind 0, seller 2, year 0, stronger than source 2 (one of them says something the transcript contradicts), true detail lost 0, other 0.

After the fixes, `python3 tools/video_counts.py` ends "All 290 count phrases match.", and `facts.py cited doc.md` shows no MISSING.

## Errors

**L10, sentence 1 (count of who did well), ERROR (seller), plus a MINOR wording problem.** Two of the five "small start" people speak in a seller's or lender's film, and the sentence doesn't say so. Noman (Fulbaria) sells quail chicks: BN_0B6LOW7U 21:57 "যাদের কোয়েল পাখির বাচ্চা লাগবে, ভাইয়ের নাম্বার স্ক্রিনে দেওয়া থাকবে" (claims gain `sells`). The Ghatail couple appear in Shakti Foundation's own film: g9XUNAzs1WQ 2:27 "শক্তি ফাউন্ডেশন থেকে পুঁজি নিয়ে" (gain `sells (customer)`). Separately, Nazrul (Companiganj) never says he did well or that he began with four cows. Both come from the voiceover (4xgdjiQom5s 0:11 "2015 সালে চারটে গরু দিয়ে শুরু করেন খামার") and the livestock officer ("সফল উদ্যোক্তা"), so "people who say they did well" was not true of him.
- Fix: "of the 8 people on video who say they did well and what they began with" -> "of the 8 people on video who did well, by their own word or the reporter's, and whose start is told". "1 with four cows" -> "1 with four cows, as the reporter and the livestock officer tell it". Added: "Two of the five sell animals: the quail farmer in Fulbaria sells chicks and the cow keeper in Dhaka sells bulls from his farm [VH0015, VH0007]. The Ghatail couple's film was made by the lender that funds them [VH0009]." The phrase for ch-well-start in counts.tsv was changed to match. The count itself (8) is unchanged.

**L10, sentence 2 (know the work, be there yourself), ERROR (seller).** It used the Ghatail wife's words (HM0099; she is in the lender's film) with no label. The Dhaka seller label stood in this sentence.
- Fix: the labels moved into the new sentences before it (see above). The sentence now reads "The man back from Singapore, the wife in Ghatail and the cow keeper in Dhaka each say you must know the work and be there yourself [HM0072, HM0099, HM0090]."

**L56, sentence 1 (Keraniganj), ERROR (stronger than source; the transcript says the opposite).** The sentence said "drivers he didn't watch". At 8RZL-pkAfmY 1:54 he says "ড্রাইভার তো চালাইছে আমি নিজে কন্ট্রোল করছি" (the drivers drove, I controlled it myself). It also said "bought at once", but the cows were bought within one or two months (2:28), and the vet, the main cause he gives (3:39, 5:27), was left out.
- Fix: "in Keraniganj, seven or eight cows bought at once that the owner didn't know, and drivers he didn't watch [HM0065, HM0066]." -> "in Keraniganj, cars run by hired drivers, though he says he kept control himself, then seven or eight cows of a breed he didn't know, bought within two months, and no vet asked until it was late [HM0065, HM0066, HM0067]."

**L92, sentence 3 (Barura vegetables), ERROR (person).** "fertiliser, medicine and pesticide cost too much ... he says" gave Faruk the words of an unnamed farmer. 6U5hpSmZxzw 1:19 "সার ওষুধ দাম বেশি, কীটনাশকের দাম বেশি" is a speaker not named on screen (claims VH073, person gtv-reporter, note "Speaker not named"). Only the price line is Faruk's, through the voiceover at 2:30: "ফারুক জানায়, কৃষি কাজে যে পরিমাণ উৎপাদন খরচ সে অনুযায়ী বাজারে দাম পাওয়া যাচ্ছে না".
- Fix: -> "The market price doesn't match what it costs to grow, he says, and growers there blame a dealers' syndicate [VH0018]; a farmer in the report, not named, says fertiliser, medicine and pesticide cost too much [VH0003]."

**L143, sentence 2 (Pabna electrician), ERROR (stronger than source).** The sentence said "went home for good in December 2022". At Q53bPeOJlB0 29:17, asked whether he is going abroad again, he says "না আপাতত তো যাচ্ছি না" (no, not for now).
- Fix: "and went home for good in December 2022 [HM0104]" -> "and came home in December 2022; for now he isn't going back [HM0104]". Fixed the same way in facts.csv HM0104 and claims.csv VH050.

## Minor

**L25 (Manikganj, Malaysia).** He gives two starts. At xJadyw2Kboo 6:36 he says "15 20 টা বাছুর গরু কিনে আনলাম", and at 10:51 "যেমন আমি 10 টা গরু নিয়া করলাম". The doc gave only the first.
- Fix: "began with 15 to 20 calves [HM0082, VH0011, HM0083]" -> "began with 15 to 20 calves; at another point he says ten [HM0082, VH0011, HM0083, VH0024]". New fact VH0024. claims VH094 now points to it.

**L60 (Delwar's tea stall).** "in late 2024" was a guess. He says only "আমার দোকানের বয়স এখন নয় থেকে 10 মাস" (sT9Xb2iTrNI), and the video is from January 2025, so the filming date isn't known.
- Fix: "Nine or ten months later, in late 2024," -> "Nine or ten months later, when DBC News filmed him (January 2025),".

**L66 (Companiganj).** The sentence sits in "What worked" for returnees, but Nazrul never went abroad, and the four-cow start comes from the report, not from him (see L10).
- Fix: "The man in Companiganj began with four cows in 2015 and fattened" -> "The man in Companiganj, who never went abroad, began with four cows in 2015, the report says, and fattened".

**L98 (Boalmari, came home August 2026).** The date was cited to VH0001, which is about the milk cow and doesn't back it. The source is n4ve888Vu9k 4:26: "আমি কোরিয়ার থেকে আসছি হলো আট মাসের ৭ তারিখে". The year 2026 follows from the losses being counted to December 2025 while he was abroad, and from the video's date of November 2026.
- Fix: cite the new fact VH0023 in place of VH0001. Added claims row VH102.

## Notes, no change made

- L45 "came home in the early 2000s" is worked out by arithmetic: farming 14 or 15 years by June 2019, after two years of looking about (uALc65Ri5hI 1:04, 13:11). He never says the year.
- L102: the quote "A hired man gives the feed..." (g9XUNAzs1WQ 3:37 to 3:57) is spoken by someone not named. The voiceover at 3:25 gives the view as Sumi's, and claims VH045 notes this. The sentence wasn't changed in this rewrite.
- claims VH039 files the reporter's four-cow line under Nazrul with kind `saw`, so that he counts in ch-well-start and ch-well-mid. The doc now says the report tells it. A cleaner model would need a kind for "told by the reporter about him".
- A gone sentence, "We found only a few who tell it" (Need to know, second time), was dropped. It is a remark, not a fact; the question stays.
- A gone sentence, "The profit is in the calf and in your own grass" (old L85), was our own summing up, not a cited fact. Misir (uALc65Ri5hI 8:56) and Atik (1kB0Nv0RmrY 4:18) do say the calves are the gain, if it is wanted back.
