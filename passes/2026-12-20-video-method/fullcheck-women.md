# Full check: For women going abroad to work (global/women/doc.md)

## How I checked

Every sentence of doc.md that is not word for word in `women/doc-before.md` was checked. The splitter found 70; the readers split a few further, so 73 were checked. Two readers who had not done the pass took half each: lines 5 to 261, and 268 to 467.

For each sentence they read:
- the cited facts.csv rows;
- the matching `women/claims.csv` rows;
- the Bangla transcript in `global/women/sources/yt-*.md` at the cited second;
- the old sentences it replaced;
- every cross-guide reference against the other guide's current text.

Counts were run with `tools/video_counts.py --list`:
- wm-women 28, made up of 12 Saudi house workers;
- sa-house-women 22, sa-house-women-home 15 and sa-house-women-unpaid 7, all matching the Saudi guide's "What women who went found";
- wm-more-houses 3 and wm-more-houses-stopped 1;
- wm-key 1;
- wm-earning-borrowed 2.

On line 5, the 12 cited facts map one to one onto the 12 women.

No paid API was used. The pass was done by Claude and subagents only.

## Result

- Sentences checked: 73
- OK: 61
- MINOR: 11
- ERROR: 1 (1.4%, fixed)

Errors by type: true detail lost 1 (line 198). There were no count, person, kind, seller, year or stronger-than-source errors.

MINORs by type:
- stronger than source: 5 (79, 181, 277, 446, 335 wording)
- kind: 1 (177)
- detail narrowed or dropped: 4 (173 village, 268, 281, 299)
- label: 1 (173 "government")

One fact claim was also wrong with no doc text behind it (WM0009).

## ERROR

**198, the course is not enough (true detail lost).** The source is 9TbzGwcI9ko [3:08]: "সৌদি ল্যাঙ্গুয়েজ যেটা কলকাল ব্যবহার করা হয়, আমরা যেটা শেখাই সেটা এনাফ না ... এক মাসের চাইতে তিন মাসের জায়গাতে করতে হবে, রেসিডেনশিয়াল" (the everyday Saudi language, what we teach is not enough ... three months instead of one, residential). The rewrite dropped "language", so the quote reads as a complaint about the whole course.
- Current: ""What we teach is not enough," said a person who works with women migrants in BBC Bangla's 2019 report; the course should be three months and residential, in that person's view [WM0016]."
- New: "The everyday Saudi Arabic taught in the course is not enough, said a person who works with women migrants in BBC Bangla's November 2019 report; the course should be three months instead of one, and residential, in that person's view [WM0016]."
- The WM0016 claim was changed to match. It no longer says "a trainer".

## MINORs

**79.** The Jobs abroad guide says it "still wasn't easy": a cousin with contacts and Tk 6.5 lakh, and an embassy officer. "Because" made the complaint the only cause.
- "because their families complained" -> "after their families complained"

**173, sentence 1.** 0GRjYTZHW_U [0:27]: "গ্রামের বা শহরের যেকোনো মাধ্যম" (any middleman, in a village or a town).
- "someone in the village" -> "someone in a village or town"

**173, sentence 2.** Both figures above are OKUP's. The 35 complaints are OKUP's follow-up of complaints made to BMET.
- "the OKUP and government figures above" -> "the two OKUP figures above"

**177, the Keraniganj fee.** 7P32MqK-v-8 [1:03]: "এখানে ভর্তি হওয়ার জন্য আপনার টাকা লাগবে হচ্ছে ৮৭৭০ টাকা ... তিন বেলা খাওয়া দিবে এবং থাকা দিবে" (to enrol here you need Tk 8,770, with three meals a day and a place to stay). He says it himself and shows no one telling him.
- "was told Tk 8,770, with a bed and meals" -> "says enrolling there costs Tk 8,770, with a bed and three meals a day"
- claims WM0285 kind changed from saw to heard. The row has no count tag.

**181.** 9TbzGwcI9ko [1:34]: "এর মধ্যে অনেকেই আছেন, সৌদি তে থাকা তাদের আত্মীয়-স্বজন,পাড়া-প্রতিবেশীরা তাদেরকে নিয়ে যাচ্ছেন, ভরসা দিচ্ছেন" (among them many are being taken by relatives and neighbours in Saudi Arabia, who give them assurance). The reporter gives no "because", and he is speaking only of the women bound for Saudi Arabia.
- New: "BBC Bangla's reporter said that many of the women there who were going to Saudi Arabia were being taken by relatives and neighbours already there, who vouched for them [WM0205]."
- The WM0205 claim was changed to match.

**268.** KN7epg4Twbo: "রাত দেড়টা দুইটা পর্যন্ত" (until half past one or two at night).
- "to half past one at night" -> "to half past one or two at night"

**277 and 446, and the "If a month is missed" bullet (287).** Jo7uwHFokpQ 8:57: "এক বাসার কাজ তিন বাসার কাজ করাইতো" (instead of one house's work they made me do three). She never mentions pay, so "for the pay of one" was our inference.
- 277: "who did the work of three houses for the pay of one" -> "who was made to do the work of three houses instead of one"
- 446: "who had done three houses' work for one pay" -> "who had been made to do three houses' work instead of one"
- 287: "who had done three houses for the pay of one" -> "who had been made to do three houses' work instead of one"
- The WM0053 claim and the claims.csv "who" text were changed to match.

**281.** FcR9VMw84QI 13:01 to 13:24: she cooks for the flat upstairs ("ওর বাসায় রান্নাবান্না আমি করতেছি"), and "আমাকে উপরে কাজ দিছে" (they gave me the work upstairs). It was not only cleaning.
- "to clean the madam's flat upstairs" -> "to work in the madam's flat upstairs"
- The WM0003 claim was changed to match.

**299.** FcR9VMw84QI 16:16 to 16:44: "মাসে ১৫ হাজার টাকা লাগবে ... আমার আয় যদি না থাকে আমি ব্যয় কিভাবে করব?" (I'll need Tk 15,000 a month ... with no income, how will I meet the costs?).
- "how she will pay for its upkeep when she comes home" -> "how she will run her house with no income once she goes home"

**335.** WM0024 is the second woman in KN7epg4Twbo ("জেলে ছিলাম প্রায় ১৫ দিনের মতো", I was in jail about 15 days), not Shamina, whom line 268 names from the same film.
- "the woman in Probash Barta's film" -> "the woman in Probash Barta's film who ran from her house"

**WM0009 (facts.csv only).** The claim ended "and it was dropped". yHl032BIUHY 3:44 says only that another brother of the kafil offered the internet, the kafil still didn't give it, and she stayed two years. The words "and it was dropped" were removed from the facts.csv and claims.csv text. The doc's own words were already right.

## Files changed

- `global/women/doc.md`
- `global/women/facts.csv`: WM0003, WM0009, WM0016, WM0053 and WM0205
- `women/claims.csv` and `make_claims.py`: WM0285 kind, and the matching claim and who texts

The line-5 change from 19 to 22 and the line-335 change from 13 to 15 are another agent's uncommitted edits. They match the Saudi guide and the code, so I left them.

## Checks

- `python3 tools/video_counts.py`: all wm- and sa-house- phrases match. The run fails only on other guides (od-pt-women and others).
- `facts.py cited doc.md`: 0 MISSING.
- `build.py`: OK. The built PDF was deleted.

## Not settled

- Line 214 ("No woman in the videos and studies behind this guide describes it") was checked against facts.csv, not by reading every study in full.
- GAATW's film has no speaker labels, so "Her advice" (198) and the training-fee woman (196) rest on a continuous passage.
- The OKUP caveat now covers only OKUP's film. Who made the Deshe-Probashe video of the woman BRAC helped (WM0168) was not checked.
- `women/README.md` still says sa-house-women-home is 13. The code says 15. I left the README alone.
