# Full check: Services for migrants and their families (global/services/doc.md)

## How I checked

Every sentence of doc.md that isn't word for word in `services/doc-before.md` was checked. That came to 110 sentences by the splitter, and 112 after the readers split a few. Two readers split them: lines 514 to 896, and lines 901 to 1182. Neither had written the pass.

For each sentence, the reader read:
- the cited facts.csv rows;
- the matching rows of `services/claims.csv` (person, kind, gain, seller evidence, counts);
- the Bangla transcript in `global/services/sources/yt-*.md` at the cited second, or the saved PKB, myGov and Board pages;
- the old sentences from doc-before.md that the new text replaced.

`tools/video_counts.py --list sv-pkb-borrowers-2026` gives 3 people: Aslam, Saiful and the second borrower. That matches "Three men" (line 514).

No paid API was used. The pass was done by Claude and subagents only.

## Result

- Sentences checked: 112
- OK: 94
- MINOR: 12
- ERROR: 6 (5.4%; all fixed)

Errors by type:
- stronger than source: 2 (522; 870, which also loses a true detail)
- stronger than source plus wrong person: 1 (973)
- true detail lost: 3 (925, 1017, 1155)
- count, kind, seller or year: 0

MINORs by type:
- kind or wording (rule told as own case, "was told"): 4 (518, 520, 521, 854)
- person or identity: 1 (832)
- currency or basis: 1 (869)
- true detail dropped: 5 (875, 880, 896, 1152, 1168)
- other wording: 1 (947)

Every seller label is in place with saved evidence: Elias, the Jeddah man who sends bodies home, Healing Heart, and Shakti Foundation with the couple who are its customers.

## ERRORS

**522, the guarantor's papers (stronger than source).** The saved PKB page (pkb-migration-loan-page.md) asks the first guarantor for "স্বাক্ষরিত ০৩ (তিন) টি MICR চেকের পাতা, সংশ্লিষ্ট ব্যাংক হিসাবের স্টেটমেন্ট এবং আয়ের উৎস বা পেশার প্রমাণক" (three signed cheque leaves, the statement, and proof of income or occupation). "Only for proof of income" hid the official cheques.
- Current: "asks the first guarantor only for proof of income or occupation [OV0008]"
- New: "asks the first guarantor for three signed cheque leaves, the account statement and proof of income or occupation, not for a government officer [OV0008]"

**870, the Dammam centre (stronger than source, true detail lost).** Before [10:00] he says "এর মধ্যে পুলিশ আসছে মানে ধান্দা করার জন্য যে আইসা বলতেছে যাদের কাছে দেরশো" (police came, on the make, saying those with 150...). At [10:10] the older prisoners say "ওরা থাপড় দিতেছে ওরা এভাবে টাকা নিবে" (they "slap"; they take money this way). Three problems:
- He never says he saw anyone slapped. "থাপড়" is probably a mishearing of "ধাপ্পা" (bluff).
- The men asking for money were police, not guards.
- The police's demand for 150 was lost.

The fix:
- Current: "says guards there slapped the men, and a Bangladeshi was sent round asking for 15, 20 or 50 ... the older prisoners told him there was nothing to fear, everyone would fly, and he flew [TR0077, SW0008]."
- New: "says that on the day of the flight police came asking the men for 150, saying those without it would not fly, and then sent a Bangladeshi round two or three times asking for 50, 20 or 15 (he didn't say riyals or taka); the older prisoners told them there was nothing to fear, this was how the police took money and everyone would fly, and he flew [SW0015, TR0077, SW0008]."
- Also: new fact SW0015 (claim SV0205, saw), and the TR0077 claim no longer mentions guards.

**925, Royel Sheikh (true detail lost).** The old text called him a broker who lives in Cambodia. L52Ey_9tH5E 0:00: "রয়েল শেখ বেশ কয়েক বছর যাবত কম্বোডিয়ায় রয়েছেন" (Royel Sheikh has been in Cambodia for several years).
- Current: "Royel Sheikh of Khudro Royna, who had taken him to Cambodia"
- New: "Royel Sheikh of Khudro Royna, a broker who has lived in Cambodia for some years and had taken him there"

**973, Healing Heart (stronger than source, wrong person).** jCShLssG4rk 7:57: "আমি কোনো দেশের ক্লায়েন্ট আমাদের যারা আছে ... সাইকিয়াট্রিক মেডিসিনের কথা বলি, উনারা মানে খুব ইতস্তত বোধ করেন" (some of our clients, from some countries, hesitate a lot when we mention psychiatric medicine). Two problems:
- The source says some clients hesitate. "Many refuse a doctor" is stronger.
- Both lines, and the 16:12 line, are the director's, not "its two counsellors'".

The fix:
- Current: "In the view of its two counsellors on that video, telling one close person already helps, and many refuse a doctor because they fear shame or a mark on their papers [TR0099, TR0098]."
- New: "In the view of its director on that video, telling one close person already helps; she says some of their clients hesitate when psychiatric medicine is mentioned, because they fear a mark on their papers [TR0099, SW0021, TR0098]."
- Also: new fact SW0021 (SV0211). SV0065 and SV0066 now have person healing-heart-director. TR0098 and TR0099 claims now name the director.

**1017, the Jeddah man's price (true detail lost).** The old text said "from SR 4,500". rLi_ZYBTcn0 8:07: "নিম্নতম আমাদের এখানে যে খরচটা আমরা 4,500 রিয়াল" (our lowest cost here is SR 4,500).
- Current: "SR 4,500 with the ticket"
- New: "at least SR 4,500 with the ticket ... [SW0022, TR0116, TR0117]"
- Also: new fact SW0022 (SV0212, own, sells).

**1155, Alim (true detail lost).** The old text said "while he was in Malaysia". Sr0DhXcNAoE 4:51: "আমার স্ত্রী সবাইকে নিয়ে আমি মালয়েশিয়া থেকে আমি কানাডা যাবো" (from Malaysia I would go to Canada with my wife and all).
- Current: "Alim, who spent eight years abroad and whose marriage broke"
- New: "Alim, who spent eight years abroad, working in Malaysia, and whose marriage broke ... [SW0002, SW0023, HM0010]"
- Also: new fact SW0023 (SV0213).

## MINORs

**518, Aslam's guarantor.** At 0:00 he states a rule: "সরকারি চাকরিজীবী হলে হলেও হবে আবার বেসরকারি চাকরিজীবী হলেও হবে" (a government or a private employee will do). He doesn't describe his own guarantor.
- Current: "says his guarantor could have had a private job ... or been a shopkeeper"
- New: "says the guarantor can have a government or a private job ... or be a shopkeeper"
- Also: "Aslam, who got Tk 2 lakh in April 2026" now cites new fact SW0026, his own words at 0:00: "আপনার এপ্রিল মাসে আমি দুই লাখ টাকা তুলছিলাম".

**520, the 12 to 13 days.** At 3:57 he speaks in the general present tense: "আপনার উঠতে গেলে ১২ থেকে ১৩ কার্যদিবস সময় লাগে" (it takes 12 to 13 working days).
- Current: "For Aslam it took 12 to 13 working days from applying to the money (April 2026) [PV0006]."
- New: "Aslam, who got his loan in April 2026, says it takes 12 to 13 working days from applying to the money [PV0006]."
- Claims: SV0005 is now kind heard with its count tag removed. The count now rests on SV0216 (SW0026, own, sv-pkb-borrowers-2026), and the count is still 3.

**521, the bribe.** At 1:13: "চতুর্থ দিন আমি একজন পাইছি যিনি ঋণ পাইছেন তাও পঁয়ত্রিশ হাজার টাকার বিনিময়ে" (on the fourth day I found one who got the loan, and that for Tk 35,000). He doesn't say the borrower told him.
- Current: "a borrower who said he had got the loan by paying Tk 35,000 [PV0008]. That is what the borrower told him, and his word alone."
- New: "a borrower who had got the loan by paying Tk 35,000 [PV0008]. He didn't say how he knew; it is his word alone."
- Claims: the SV0007 note changed to match.

**832, Omar Faruque Shipon.** The speaker never names himself or says he works in Singapore. The name is the channel's.
- Current: "Omar Faruque Shipon, a Bangladeshi worker there who makes videos for workers, says"
- New: "a Bangladeshi who makes videos for workers there (channel Omar Faruque Shipon) says"
- Claims: the "who" of SV0058 and SV0059 changed to match.

**854, Kawsar's money.** At 4:55 and 4:59 he gives rules ("আপনার পকেট থেকে দিতে হবে", "500 রিয়ালের বেশি থাকে, এখানে জমা দিতে হবে"). At 5:05 he says his own 150 or 200 riyals "আমার পকেট থেকে নেয় নাই" (were not taken).
- New text: "at the centre, he says, the phone is kept for SR 50 from your pocket and money over SR 500 is handed in and given back later; his own 150 or 200 riyals were not taken ... [TR0176, TR0113, TR0175, SW0018]"
- Also: new fact SW0018 (SV0208, own).

**869, the 1,200.** At 3:30 and 3:44 he uses "টাকা" for both the fine and the 1,200, and it's unclear whether the 1,200 is the ticket.
- New text: "(he said "taka" for both sums, which may mean ringgit, and didn't say whether the 1,200 was the ticket)"

**875, the sentenced men.** In the Dammam passage: "তিনটে বছরের সাজা ... এরা হলো সাজা প্রাপ্ত আসামি ... হয়তো আর ছয় মাস, সাত মাস, এক বছর কাইটটা বাড়ি পাঠাই দিব" (three-year sentences; these are sentenced prisoners; perhaps another six months to a year before they are sent home).
- New text: "met men already sentenced after the kafil had brought a case or a fine of SR 30,000 to 40,000 against them; they had been there six or seven months, and he thought they might wait six months to a year more [TR0075, SW0016, SW0017]"
- Also: new facts SW0016 and SW0017 (SV0206 saw, SV0207 opinion). TR0075's claim adds "sentenced".

**880, BRAC at the airport.** At 5:50 the BRAC officer himself says "আমরা তাৎক্ষণিক খাবার সহায়তা করেছি ... রিইন্টিগ্রেশন সহায়তা ... আমরা কাজ করব" (we gave food on the spot ... we will work on reintegration). So the food was not only the reporter's word. The reporter said 31 men at 0:23; the officer said 34.
- New text: "when 34 men came back from Malaysian jails (the reporter said 31), a BRAC officer told Channel Satkahon that its migration programme gave each of them the fare home and food on the spot, and would work on their resettlement through BRAC's district offices [TR0070, SW0019]"
- Also: new fact SW0019 (SV0209).

**896, Tofayel's escape.** The old text said he escaped. The source at 3:51: "এক রাতে বিদ্যুৎ না থাকায় ... প্রায় 11 ফুট উচু দেওয়াল টপকে স্ক্যাম সেন্টার থেকে পালিয়ে যান তিনি" (one night when the power was out, he climbed a wall of about 11 feet and escaped).
- New text: "escaped over its wall of about 11 feet one night when the power was out ... [SW0020, TR0083, TR0084]"
- Also: new fact SW0020 (SV0210).

**947, Sagar.** "after nine and a half months" read as time since he left. The source says "সাড়ে ৯ মাস জীবনের সঙ্গে লড়াই করে" (fought for his life for 9.5 months).
- New text: "after nine and a half months in their hands"

**1152, the woman on RJ Nirob.** At 25:26: "মা-বাবা রাখলো না। ঘাড় ধাক্কা দিয়ে বের করে দিছে" (my parents wouldn't keep me and threw me out).
- New text: "and she lost her marriage, and her parents turned her out [HM0008]"

**1168, Sumon and Sumi.** At 0:48 he says he added a third cow before going back. At 1:14 the narration says "একটা সময় বিদেশের চাকরি ছেড়ে দেশে এসে স্ত্রীর সাথে যোগ দেন সুমন" (in time Sumon left his job abroad and came home to join his wife).
- New text: "bought two cows in 2019, added a third and left them with his wife ... later he left his job abroad and came home to join her ... [HM0023, SW0024, SW0025, SW0010]"
- Also: new facts SW0024 and SW0025 (SV0214 own, customer; SV0215 saw, sells).

## Files changed

- `global/services/doc.md`: the fixes above.
- `global/services/facts.csv`:
  - new facts SW0015 to SW0026, each with an exact quote from the saved transcript;
  - claims of TR0075, TR0077, TR0098 and TR0099 rewritten.
- `services/claims.csv`:
  - SV0005, SV0007, SV0044, SV0058, SV0059, SV0065 and SV0066 edited;
  - SV0205 to SV0216 added.
- `make_claims.py`: changed to match for PV0006, TR0098 and TR0099. claims.csv now carries hand edits the script doesn't regenerate.

The ZR0001 to ZR0003 lines (SR 5,000 embalming fee) are another agent's uncommitted work. I left them as they were.

## Checks

- `python3 tools/video_counts.py`: sv-pkb-borrowers-2026 is 3 and matches. The run still reports other guides' failures (od-pt-women, qa-room and others), which aren't mine.
- `facts.py cited doc.md`: 0 MISSING.
- `build.py`: OK. The built PDF was deleted.

## Not settled

- 870: whether the word is "থাপড়" or "ধাপ্পা" needs the audio. The fix now avoids both.
- The seconds in the untimed Dammam passage (SW0015 to SW0017) are approximate.
- 1178: "car mechanic" rests on garbled words, "আমার গাড়ির মারত" and "মারুতি চালাই গাড়ি" (he may drive). It is unchanged from the old text.
