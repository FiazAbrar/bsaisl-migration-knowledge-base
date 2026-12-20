# Pass 2: global/women

Worked through all 66 sentences in women-gone.md and all 71 in women-changed.md, plus the 3 measure-D minors. I checked each one against facts.csv, the saved transcript at the cited second, claims.csv and the Jobs abroad guide where it is cited. No paid API was used and no subagents were spawned. New fact: ZP0001.

## Details restored

- Arju was told SR 1,200 and got SR 1,000. The old "SR 800 to 1,200" line was replaced by cases, and the promise half of her case was lost. It is now back in Which work, the house-work bullet. Source: Jobs abroad guide, Women in private homes in Saudi Arabia (JH0001). Kind 1.

All other gone sentences were checked. Their facts survive reworded, or they were cut on purpose because they were unsupported or were our own judgement:
- "one of the commonest things women tell"
- "the employer comes first... that is luck"
- "the training in courage helped them as much as the money"
- "the films are by the organisations that gave the help"
- "what these women have in common"
- "proof of the price"

## Sentences fixed

1. Thirty-day course, WM0016. Kind 2/3.
   - Old: "...said a person who works with women migrants in BBC Bangla's November 2019 report"
   - New: "...said a person who works with women migrants and spoke of "what we teach", in BBC Bangla's November 2019 report"
   - Evidence: yt-9TbzGwcI9ko 3:08, "আমরা যেটা শেখাই সেটা এনাফ না". This is measure-D D-women-06.
2. Men you meet online. Kind 2.
   - Old: "She left her employer's house and lived with him in Riyadh (Channel Satkahon...)." The sentence had no citation.
   - New: "She left her employer's house for a room he rented for her in Riyadh, where he came once or twice a week or month (...) [ZP0001]."
   - Evidence: yt-OU1k6cSuTZM 3:02. This is measure-D D-women-11.
3. Earning again. Kind 2.
   - Old: "OKUP made the film, and every woman in it is one OKUP had helped [WM0049]."
   - New: "Every woman in the film (uploaded by Sahos Mostafiz, May 2022) is one OKUP had helped [WM0049]."
   - Evidence: yt-Jo7uwHFokpQ header, channel Sahos Mostafiz. No saved text names OKUP as the maker. This is measure-D D-women-17.
4. More than one house. Kind 2, same reason as item 3.
   - Old: "a woman in OKUP's film (May 2022)"
   - New: "a woman in a film about women OKUP had helped (May 2022)"
5. What people say. Kind 2, same reason as item 3.
   - Old: "In OKUP's film of May 2022, a woman..."
   - New: "In a film of May 2022 about women OKUP had helped, a woman..."
6. Which work. Kind 1.
   - Old: "Arju ... got SR 1,000 and reached SR 1,200..."
   - New: "Arju ... was told SR 1,200, got SR 1,000, and reached SR 1,200..."
   - Evidence: Jobs abroad guide, line 94 (JH0001). This is the same item as the one under Details restored.

These were checked and found correct, so I made no change:
- Faisal's seller label and his "trace" claim: Ke3GQC_ZrTQ 2:26, 6:11.
- WM0295, a woman who worked "for years": 1:14, "তিন চার বছর".
- Shamina's name and her eight months: KN7epg4Twbo.
- The custody woman is a different speaker in the same film, and her sentences do not name her as Shamina.
- Arju: the mattress, the key in 2026, the madam upstairs, worrying about her house. FcR9VMw84QI 12:09–16:44.
- Shopna: WV0003, WV0008, WV0010.
- GAATW WM0180: "told one month's pay had been sent" is more exact than the old "paid for one".
- OKUP WM0053 and WM0052: 8:57 and 9:11. The old "for the pay of one" and "as much as the money" were not supported.
- Jamuna TV: "middle son", "raped", "about 2019".
- Jordan WM0038 "after a year": 0:23. WM0310 at 4:02. Hello Tourist WM0043, WM0045 ("at home" is right, the old "there" was wrong), WM0178, WM0179.
- Makka Madina WM0036/37 at 0:13–0:27.
- Keraniganj WM0285 at 1:03.
- The count sentences: all match in video_counts.py.

## Totals

- Restored (kind 1): 1. This is the same Arju sentence as fix 6, counted once.
- Fixed: 6. Kind 1: 1. Kind 2: 5 (one of them also kind 3). Kind 3: 0 alone. Kind 4: 0.
- Checks:
  - build.py: OK.
  - `facts.py cited doc.md | grep -c MISSING`: 0.
  - video_counts.py: all 303 phrases match.
  - The built PDF was deleted.

## Left open

- Other lines still say "film by OKUP" for yt-Jo7uwHFokpQ: Keep the pay in your own name, Don't go yet, Before you fly, and Your pay. These are pre-existing and were not in either worklist. Same gap as item 3.
- The Hello Tourist man's "no free doctor" (WM0045) rests on "আপনি অসুস্থ হলে বাইরে যেতে পারবেন না" (5:59). This is loose, but it was not changed in this pass.
- These README items are still open:
  - GAATW speaker ids
  - "BRAC and had helped" typo
  - the uncited nurse comment line
