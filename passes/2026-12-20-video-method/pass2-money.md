# Pass 2: global/money

20 December 2026. No paid API, no subagents. Worked through all 55 sentences in money-gone.md and all 61 in money-changed.md, each against facts.csv, claims.csv, the pass README and check.md, and the saved transcript at the cited second. Five new facts added (ZP0001 to ZP0005; ZP was unused).

## Details restored

1. Hafiz's Tk 40 lakh to the shop manager went "month after month" (before: B458). Now: "Tk 40 lakh in two years, about Tk 1.75 lakh month after month", Who holds the money at home, The shop manager [HM0021, ZP0003]. Cerlam3ixkk 5:53. Kind 1.
2. Hafiz's quarter is to be touched "for nobody" (before: B473). Now: "...until you die, not even if your own mother, sister, brother, child or wife dies", What people who thought about it do, item 3 [MV0010, ZP0004]. Cerlam3ixkk 9:01 (also 0:00). Kind 1.
3. The cheques asked of the News Flash 71 man are the officer's own (before: B27, "a government officer's cheques"). Now: "the signature of an officer who works at a government bank and three of that officer's blank cheques", Which money to use first, item 3 [HM0006, HM0007]. 2tKA_oiOsPg 0:51. Kind 1.

## Sentences fixed

1. "Never read out a code that comes by SMS, the police's cyber crime unit says [HM0039]." -> "Never give a PIN or a code from a message to anyone you don't know: fraudsters ask for exactly that, a deputy commissioner of the police's Cyber and Special Crime division says (News24, June 2021) [HM0039, ZP0005]." Kind 2 (measure-D D-money-06). W-GGlpCI3Mw 0:01: "পিন অথবা ওটিপি"; "অপরিচিত কাউকে কোনো অজুহাতে নিজের মোবাইলের পাসওয়ার্ড না দেওয়ার".
2. "...a Bangladeshi in Saudi Arabia who makes videos for workers there..." -> "...who makes videos for people abroad..." Kind 2 (measure-D D-money-17). HoEzxNk9Dss 0:53 "আমরা যেহেতু প্রবাসী".
3. "He doesn't blame his father, "an honest man" (Traveler Mijan, September 2026) [MV0004]." -> same text cited [ZP0001, ZP0002]. MV0004 is the Tk 30 lakh to the father, not the blame or the "honest man". Kind 4. Cerlam3ixkk 1:09 "এটা আমার বাবা মা কারো দোষ ছিল না", 5:36 "সৎ মানুষ".
4. "The bank had a borrower sign that the statement he gave was false, not the agency [MV0026]." -> "The bank had a borrower sign, with the cheque numbers, that he had submitted a false statement, though the agency had prepared the papers [MV0026, HM0009]." "Not the agency" was our inference; the engineer says only that the borrower signed. Kind 2. aq6RCNjkyYs 3:44, 4:51.
5. "One borrower told him that an agency..." -> "One borrower told the bank that an agency..." The engineer says "we" spoke to him. Kind 3 (whose account). aq6RCNjkyYs 4:18-4:29.
6. Pension: "At the Tk 64,700 ... it is about 29 months." had no citation, and "And it all begins ... (April 2026) [HM0050, OM0064]" carried the table cite meant for the sentence before. Now: "...about 29 months [HM0050, OM0064]. And it all begins many years from now (April 2026) [HM0050]." The uncited "Pay Tk 5,000 a month for 30 years and you have put in Tk 18 lakh" now cites [HM0050, OM0064]. Kind 4. HoEzxNk9Dss 3:27, 4:36, 5:35; OM0064 table.

Checked and left as they are (all other items on both lists): the reworded sentences keep every true fact of doc-before.md, or the dropped part was our own conclusion with no source ("Land is what most people trust", "But somebody must guard it", "it was never written down", "So this isn't about who is good or bad", "If you hide the savings, they find out", "A small sum that arrives proves nothing", "For years he could send almost nothing", which the transcript contradicts: he cleared the loans within four years, 17:06), or was unsupported ("a Dhaka lawyer": Dhaka is not in WwWL8PVXCUA). "Not through a relative" became "not through someone else", which matches the lawyer's "অন্য কোনো মাধ্যমে".

## Totals

- Kind 1: 3 restored.
- Kind 2: 3 fixed. Kind 3: 1 fixed. Kind 4: 2 fixed.
- Checks: build passed; `facts.py cited doc.md | grep -c MISSING` = 0; `tools/video_counts.py`: all 303 count phrases match. The PDF the build made was deleted.

## Left open

- The fake-TapTap deposit is still SR 6,000 (transcript) against SR 4,000 (YouTube's captions), as the pass README notes.
- HM0039's claim text in facts.csv still says "police say never read out a code that comes by SMS"; the doc no longer relies on that wording (ZP0005 carries the advice). facts.csv rows were not reworded.
