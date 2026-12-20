# Women guide: weighing what people say on video

The method in `METHOD-videos.md` applied to `global/women/doc.md`, 20 December 2026. No paid API; no subagents.

- `doc-before.md`: the guide before (same as `git show HEAD:global/women/doc.md`).
- `make_claims.py` -> `claims.csv`: every facts.csv row with a `yt-` source (WM and the new WV facts), classified by hand in the script after reading each transcript at the cited second; two facts are split into two rows (WM0008, WM0014). Person ids reuse the Saudi pass ids where it counted the same woman (Arju, Shopna, Sanjida, Shamina, Dalia, Sabina ...), the jobs and Lebanon pass ids otherwise.
- `counts.tsv`: where each count appears. `count_changed.py`: changed-sentence count.
- `before-after.md`: the 5 most telling changes.

## Claims

126 rows, 46 people. By kind: 93 own, 5 saw, 8 heard, 20 opinion, 0 official. By gain: 79 none, 37 views (women's own vlogs, Hello Tourist, Somota Global Vlogs, Explore With Akash), 7 sells, 3 contact. Sells = Faisal (FAISAL VLOG 101, "I do all kinds of Saudi work, call the number", [6:11]) and Habibur Rahman of Makka Madina Travels (VIBE INTERNATIONAL TRAVELS, "call the number on screen", [0:13]); contact = Shariful Hasan of BRAC (asks families for numbers so BRAC can write for them).

New facts (WV0001 to WV0009), all from transcripts already in `sources/`: Arju's mattress; the Lebanon woman sent to more houses; Shopna's kafil's brother and the internet; the duck woman's Tk 6 lakh loan; the Mauritius woman went about 2019; the Jamuna TV woman went about 2019 and it was the middle son; the Likee man left with his uncle's help; Shopna's kafil is a police officer; Faisal's own offer (seller evidence).

## People counted (tools/video_counts.py)

| Count id | People | Who |
|---|---|---|
| wm-women | 28 | women who worked abroad and tell their own story in a video the guide cites |
| wm-women-saudi-house | 12 | of those, house work in Saudi Arabia (incl. the OKUP woman who went to Saudi Arabia after Lebanon) |
| wm-more-houses | 3 | Shopna, the OKUP woman with three houses' work, GAATW woman-1 in Lebanon |
| wm-more-houses-stopped | 1 | Shopna |
| wm-key | 1 | Arju |
| sa-house-women (reused) | 19 | Saudi pass's count, quoted as the Saudi guide's |
| sa-house-women-home / -unpaid (reused) | 13 / 7 | Saudi pass's counts, quoted with a cross-reference |

## Sentences changed

72 sentences in doc.md are not word for word in doc-before.md (69 old ones gone), by `count_changed.py`; the splitter counts list items and short clauses separately, so this overstates the edits. Headings unchanged. `python3 tools/video_counts.py`: all women counts match (the run still lists other passes' unfinished ca-, jp-, my- tags). `facts.py cited doc.md`: 0 MISSING.

## Left open

- The Saudi pass's 19 house women leave out three women this guide cites who did Saudi house work on video: the Likee woman (OU1k6cSuTZM), the Jamuna TV mother (h6AaQ66xyLM) and the OKUP woman who went on from Lebanon (Jo7uwHFokpQ). Not tagged here with sa- ids (brief); the Saudi pass should decide.
- GAATW's I Am a Migrant interleaves several women without names. WM0172/WM0309 (the 750 form, USD 200 kept) are filed under woman-1 because the pay was in dollars, as in her Lebanese house; WM0173 (training fee) under woman-2 (Oman) because it follows her Oman medical. A second reader should check.
- Aliases appended to people-aliases.csv for the same women under Saudi/jobs ids (Arju, Shopna, Sanjida, Zharna, Shamina, the PBC and Prothom Alo second women, Moyna, the Likee woman, Najma, the OKUP Lebanon woman, the Patharghata woman). Counts unchanged after.
- Keraniganj TTC fee (Tk 8,770) still rests on one vlogger's video; the doc now says so. An official fee list would settle it.
- Not touched (no video): "BRAC and had helped in 12 such cases by 2021" has a typo; the "woman asked under a video on Saudi jobs" comment line has no citation.
- No second reader yet (METHOD asks for one before merging).
