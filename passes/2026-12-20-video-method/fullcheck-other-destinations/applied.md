# Applied: other-destinations check fixes (20 Dec 2026)

New facts (prefix KC): KC0001 to KC0022. New claim rows: C1241 to C1253.
Checks: build.py OK; facts.py cited MISSING = 0; video_counts.py: every other-destinations count matches. The only failures are 3 global/jobs counts (jobs-herd-*), which belong to another agent's guide. The PDF was deleted.

## findings-A
- 3 (L7): applied with change. Eight men, not seven: see Vietnam below. L7 now reads "of the four who said what pay they were promised, the three who said what they got had Tk 25,000 instead of 40,000, Tk 22,000 to 24,000 for 19-hour days instead of 70,000, and nothing instead of 35,000 to 40,000" [+SQ0074, SQ0059, KC0011]. Alias avt-hanoi-man-trc -> avt-hanoi-man-2months added. L1059 now says the 19-hours man was promised Tk 70,000 [SQ0074].
- 6: applied.
- 9: applied.
- 11: applied. New fact KC0001, citations now [BQ0004, BQ0120, BQ0033, BQ0034, KC0001, BQ0027]. BQ0033 quote is now "বেশিরভাগ ক্ষেত্রে এজেন্সি নিয়ে নেয়", t=183s, and its claim says "in most cases". Claim C1241 (opinion, views).
- 12: applied.
- 15: not applied. L23 had already been rewritten before this pass: the "our sum" sentence is gone, and the hours sentence already cites CQ0008.
- 18: applied. FQ0103 claim now says "A Bangladeshi in New South Wales".
- 20: applied with change: cites FQ0107 (Sakib Explains) as well.
- 25: applied. New fact KC0002. FQ0106 claim, quote ("আমার নিজের ইনকাম এত না") and URL (t=251s) fixed.
- 26: applied.
- 43: applied. New fact KC0003, claim C1242 (heard, views, 172 s).
- 47: applied.
- 77: applied. VH0003 claim and note fixed. C1192 person set to "habiganj-rider-madrid-2025|chunarughat-rider-madrid-malta". The od-es tag moved to C1193; od-es is still 3.
- 78, 79, 84: applied.
- 86: applied. VH0002 claim and note fixed; C1191 person set to the same pair.
- 91: applied. New facts KC0004 and KC0005. VG0018 claim, quote ("10 টাকার স্ট্যাম্প") and t=94s fixed. C0976 claim text fixed.

## findings-B
- 94, 95, 103, 113: applied.
- 108: not applied. The sentence is no longer in doc.md (it was rewritten before this pass). L533 already says he did building work first, then event work.
- 119: applied. New fact KC0006, claim C1243.
- 123, 128 (covers 129), 131, 135, 136, 141, 144, 149: applied.
- 151: applied. CQ0137 claim and quote fixed; C0417 claim text fixed.
- 153: applied. New fact KC0007.
- 156: applied.

## findings-C
- 174: applied. New fact KC0008; doc cites [VH0013, KC0008]. VH0014 claim reworded and no longer cited. C1167 is now `heard` with the general line; new row C1244 is `own` (uncle's flat, EUR 210).
- 184: applied. VH0012 claim fixed; C1147 claim and note fixed.
- 192, 257, 160, 165, 166, 167, 175, 178, 180, 191: applied. For 191, the counts.tsv od-pt-women phrase is now "applying for his card in Braga, and {w} women in one video from 2022" (count still 6).
- 250: applied. C0055 changed from own to opinion (Rakib is still counted through C0060). New row C1245 (late pay, opinion).
- 217: applied. VA0018 claim fixed.
- 236: applied.
- L893 note: applied. "Ask him" is now "Ask the company owner for the embassy's reply about your date."

## findings-D
- 266, 277, 283: applied.
- 289: applied. SQ0036 claim fixed.
- 292: applied. New fact KC0009.
- 300: applied.
- 302: applied. Three in Hanoi, four at Ho Chi Minh City; [SQ0067] added to the list. Alias rtr-hcmc-man-escaped -> rtr-hcmc-man-4lakh removed.
- 304: applied.
- 305 (covers 306): applied. "Five of the eight said what they were promised…" uses KC0010 (D1) and KC0011 (D2). The next sentence now reads "Tanvir waited two and a half months, the men in Hanoi nearly three" (Tanvir, 4:28: "দুই মাস ১৫ দিন").
- 308: applied in the 4-person form. Four people now: Tk 3 lakh, 3.5 lakh, about 4 lakh and 4.25 lakh [+SQ0063]. C1118 (4.25 lakh) moved to rtr-hcmc-man-escaped. New row C1249 (about 4 lakh, rtr-hcmc-man-4lakh) tagged od-vn-paid.
- 309: applied. VG0004 claim fixed.
- 310: applied. VG0005 claim fixed.
- 314, 315: applied ("Three of the men…"; one man about two months in, another who arrived 30 September, then "A third" for the wall).
- 329, 330, 344, 359: applied.

## findings-E
- 450: applied. KC0012 (= VE0014 in the brief) and KC0013 (= VE0015). C0641, C0642, C0643, C0644 and C0646 gain changed from views to sells.
- 457: applied. KC0014 (= VE0013).
- 367, 404, 413 (IQ0202 exists), 442, 443, 462: applied.
- 400: applied. C0847 note added (one man's spending; which one is not identifiable).

## findings-F
- 499: applied. KC0015 (= CF0001). C0751 note_when fixed.
- 510: applied. KC0016 (= CF0002).
- 514, 515: applied. KC0018 (= CF0004). New claim C1250 (Shariful, own, od-rs); od-rs = 5.
- 516: applied.
- 524, 525: applied. KC0017 (= CF0003) and KC0018. New claim C1251 (Mumin, own, 40 s). The "five accounts" figure was not given a count id: two of the accounts are groups (the riders and the welders), and the welders sit under Shariful's own person id, so code would merge them with him.
- 538, 547, 480, 483: applied.
- 492: applied. VE0007 claim fixed.
- 494: applied.
- 502: applied. KC0019 (= CF0005); claim C1252 (opinion).
- 506, 509, 518: applied.
- 521: applied. KC0020 (= CF0006). BQ0025 note fixed.
- 529, 536, 563, 571: applied.

## findings-G
- 599: applied, with both follow-on renames. KC0021 (= VB0032); claim C1253 (bbc-unnamed-soldier-sohel, own, od-ru-war); od-ru-war = 5.
- 604: applied. XQ0010 claim fixed.
- 650: applied. KC0022 (= VB0033).
- 656, 577, 578, 587, 594, 595, 620, 621, 628, 670, 674: applied.
- 600: applied (claims only). od-ru-lostwork moved from C0260 to C0267; the count is still 3.
- 613: applied. The VB0030 claim was also changed to "he got in touch with a woman recruiter".

## Vietnam: final numbers and evidence
Eight men tell their own story: Tanvir, 3 in Hanoi and 4 at Ho Chi Minh City airport. Finding A's seven is wrong because it kept the false merge at Ho Chi Minh City.

- **Hanoi (yt-95c4d3bb2Mo), 3 men.**
  - Man A speaks from 0:22 to 2:15 with no new greeting. He says "two months" at 0:38 and 1:47, and the card "within a month" at 1:59. So C1096 and C1097 are one man (alias added).
  - Man B starts at 3:02 with "আসসালামু আলাইকুম".
  - At 4:06, "আমি আবার … সামনে আসছি" ("I'm in front again") means this is A or B again.
  - Man C starts at 5:02 and 5:14 ("I was talking off camera").
- **Ho Chi Minh City (yt-KtRzMiM04BI), 4 men.**
  - At 0:52 one man says he has been in Vietnam "about two months" and paid "about Tk 4 lakh" (1:06).
  - At 2:35 the next man says "আমি নিজেও আটকে গেছি" ("I myself was stuck too"). At 3:03 to 3:16 he says he arrived on 30 September with a visa ending 2 October. The video went up on 8 October 2024, so he cannot be the two-months man.
  - The other two are the Kishoreganj man (5:14 to 5:54) and the Manikganj man (6:03 on).
  - The Tk 4.25 lakh (4:13) comes inside the 30 September man's questioning (passport, agency at Naya Paltan, the jungle video), before "আর আপনারটা বলেন" at 5:14. So I filed it under him (C1118, and also C1117).
  - Residual doubt: "about 4 lakh" and "4.25 lakh" could be one man, since there are no speaker labels. If so, od-vn-paid would be 3.
- **Promised anything: 5 people.** Tanvir (permit plus Tk 40,000); Hanoi A, B and C (residence card); Kishoreganj (Tk 35,000 to 40,000). Count id od-vn-promised-any.
- **Promised pay: 4 people.** Tanvir, Kishoreganj, Hanoi C (Tk 70,000), and the 4:19 speaker (Tk 70,000 to 80,000). The 4:19 speaker is A or B, so he is a different man from C. Row C1247 has person "avt-hanoi-man-2months|avt-hanoi-man-passports" and is tagged od-vn-promised only.
- **Paid: 4 people.** Tk 3 lakh, 3.5 lakh, about 4 lakh, 4.25 lakh.
- **Held at Ho Chi Minh City: 3 people** (1:42, 2:35, 7:58).
- **New counts.tsv ids:** od-vn-hanoi (3), od-vn-hcmc (4), od-vn-held (3), od-vn-promised-any (5). od-vn-promised now uses the phrase "of the {w} who said what pay they were promised" (4). od-vn is still 8.
- **New claim rows:** C1246 (Hanoi B card), C1247 (4:19 pay), C1248 (Hanoi C card plus Tk 70,000) and C1249 (HCMC about 4 lakh).
- **Also changed:** SQ0074's quote now includes the card ("দালাল বলে এখানে টিএসসি কার্ড করে দিবে … ৭০ হাজার স্যালারি দিবে"), and its claim is updated to match.
