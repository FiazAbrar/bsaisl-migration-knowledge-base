9 OK, 6 MINOR, 0 ERROR. Error rate = 0/15

# Check: Women going abroad (global/women/doc.md)

The sample is the 15 sentences in `.vm4-scratch/women-sample.txt`, drawn from the 69 changed or new sentences, with sentences that carry a count weighted 3x. For each one I found it in doc.md and read the cited rows in global/women/facts.csv and claims.csv. I read the Bangla transcript at the cited second (or the saved report text), and compared the area with doc-before.md. The counts come from `python3 tools/video_counts.py --list`. Every transcript I needed was there.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, or a true detail lost).

## Items

**S01 MINOR.** Line 286. yHl032BIUHY 3:44: "কফিলের আরেকটা ভাইয়া এসে বলতেছে, ঠিক আছে তোর নেট আমি দিমু। কফিল তাও নেট দেয় নাই। দুইটা বছর থাইকাই গেছি।" The old "It was dropped" had no support, and the new text is better. But "stayed on" leaves out the two years that the fact row (WV0003) records.
- Current: "Then another brother of her kafil said he would give her the internet, and she stayed on [WV0003]."
- Replacement: "Then another brother of her kafil said he would give her the internet, and she has stayed two years [WV0003]."

**S02 OK.** Line 277. `wm-more-houses-stopped` = 1 (t9igwvTWi4s-b6a8, WM0011, kind own). 4:30–4:38: "আমি এই বাসার কথা কইয়া আমারে আনছস ... তো পরে সবার বাসায় নেওয়া বন্ধ কইরা দিছে". Neither the OKUP woman (Jo7uwHFokpQ 8:57) nor GAATW woman-1 (3:28) tells of stopping it. `wm-more-houses` = 3, and all three rows are `own`. Side note on line 279 (not sampled): "They stopped" leaves out 4:56, "তার পরও মাঝে মাঝে বলে ... একটু কাজ করবি" (even so, the old woman still sometimes asks her to come and do a little work).

**S03 OK.** Line 11. Ke3GQC_ZrTQ 4:59–5:06: "সাথে টাকা পয়সা নিয়ে বাইর হবেন ... হোটেলে থাকতে হইলে টাকা লাগবে ... গাড়ি হইলে টাকা লাগবে". The claim is `opinion` and the sentence gives it as his words ("says"). "Whom women phone for help" fits 0:18 ("আমাকে মেসেজ দেয়, ভয়েস দেয়, কল করে"). The seller label comes in the next sentence, from the saved words at 6:11 [WV0009]. The channel and month are given.

**S04 MINOR.** Line 467. The film is posted by Sahos Mostafiz. That it is OKUP's rests on the facts note and the "ওকা ... বাংলাদেশী প্রবাসী" title cards (8:44, 18:40). Every speaker thanks OKUP for help (2:35, 5:22, 13:29, 17:03). "And chose who speaks" is our own inference about how the film was made. Nothing in the source says it.
- Current: "OKUP made its film about women it had helped, and chose who speaks [WM0049]."
- Replacement: "OKUP made the film, and every woman in it is one OKUP had helped [WM0049]."

**S05 OK.** Line 279. 3:54–4:00: "এক বাসায় কাজে এনে চার বাসা, পাঁচ বাসায় কাজ করাইবো। তো এরকম আমিও ফাস্টে এসে পড়ছি" (I too fell into this when I first came). Small note: "first months" is a little more exact than "when I first came", but it is a fair reading. The channel and month are the upload; the story is before August 2023, which the wording allows.

**S06 OK.** Line 81. Ke3GQC_ZrTQ 1:23: "আমি ভাষা জানি, কাজ করতে পারি, সব করতে পারি, কিন্তু আমাকে মারে". The kind is `heard`, and the sentence says it is what she "told Faisal", so it is not told as seen. His seller label and the April 2025 date stand at lines 11 and 296.

**S07 MINOR.** Line 196. This item uses the writer's guess about who speaks. jUOa4H_e33k 7:12–7:17: "ট্রেনিং করতে ৳5,000 নিছে, কিন্তু আমার টাকা নিয়া আমারে ট্রেনিং করায় নাই, বিনা ট্রেনিং এ পাঠাইছে। কয় ট্রেনিং লাগবো না।" The fee, "told she didn't need it" and "sent without it" all check. The place does not. The film shows no speaker at 7:12. The only tie to Oman is "ওমানের মেডিকেল" at 6:55, a few lines earlier in a run where the sums don't agree (6:36 ৳60,000 / 6:49 ৳80,000), which suggests more than one voice. The film also has at least two Oman voices: 1:14, who went in December and was back in February, and 1:28, who worked in a house in Muscat. The person id gaatw-2012-woman-2 ("back from a house in Muscat") also holds WM0169 (1:45–2:20). That speaker says "আমি বিদেশে যেতে চাই" (I want to go abroad), so she has not been. So "went to a house in Muscat" is a guess presented as fact. It is not a fee rule: it is one woman's charge.
- Current: "A woman who went to a house in Muscat, in the film I Am a Migrant (GAATW, 2012), paid Tk 5,000 for the training, was told she didn't need it, and was sent without it [WM0173]."
- Replacement: "A woman in the film I Am a Migrant (GAATW, 2012) paid Tk 5,000 for the training, was told she didn't need it, and was sent without it [WM0173]."
- Retag in claims.csv: in WM0173 set `who` to "Woman in I Am a Migrant who tells of her Oman medical and training fee (speaker not shown)". Give it a person id of its own (e.g. gaatw-2012-woman-training), not gaatw-2012-woman-2. Its `wm-women` tag can stay: she is one distinct returnee either way. Also check WM0169: its speaker at 1:45–2:20 is a would-be migrant, not the woman back from Muscat.
- The writer's other guess, WM0172/WM0309 under woman-1, is not used by any sampled sentence. The dollar sums (6:00 "৳750" on the form, 6:11 "200 ডলার") fit Lebanon more than Oman, so the guess is plausible but not shown. Separately, WM0171 ("ফ্যামিলি আছিল 17 জন", 5:30) sits in a passage told about someone else ("ওই মাইয়ারে ঢুকাইয়া দিয়া", 5:36: a girl placed to care for a disabled child). Its tie to woman-1's house of 17 (3:28) is also a guess.

**S08 MINOR.** Line 422. The old text said "in the videos we found". The new "None tells her own on video" drops what "none" and "her own" refer to, and loses that scope. I found no nurse or carer in claims.csv giving her own pay and hours. Shopna is brought to look after old parents (WV0008), but she gives no pay or hours.
- Current: "> - What pay and hours do Bangladeshi nurses and carers abroad really get? None tells her own on video."
- Replacement: "> - What pay and hours do Bangladeshi nurses and carers abroad really get? No nurse or carer in the videos used here gives her own."

**S09 OK.** Line 293. Jobs guide lines 104–105, JH0007 (uc9imWpdn30 0:46): "আমি ১৯ মাস হাউজবিসে থেকেছি, যেমন মায়ের কোলে থাকছি তার চাইতে বেশি ভালো থেকেছি". JH0008 (wRJgVjv9Q58): "১৫ বছর প্রায় শেষ হয়ে আসছে". "Good months" is her own judgement, and the dates are in the guide it points to. Side note (not sampled): the old "They exist, and women go back to them" became "They exist." Sabina going back is still stated, so nothing is lost.

**S10 OK.** Line 279. yHl032BIUHY 5:38: "আমার কফিল থেকে রিয়াদে পুলিশ অফিসারের চাকরি করে আর তার মা এবং বাবা আছে বয়স্ক ... মূলত এদের দেখাশোনা করার জন্য এখানে আমাকে এনেছে".

**S11 OK.** Line 324. The count of two joins one study case (WM0196, OKUP Far Cry 2025: "I told my madam ... She warned me not to speak up about it. I had no way to flee so I became the victim not only of her husband but of her three sons", and then a daily "vitamin" tablet) and one video case (h6AaQ66xyLM ~1:10: "গৃহকর্তার মেঝো ছেলের নির্যাতনের শিকার ... অন্তঃসত্ত্বা হয়ে পড়লে ... আমারে ম্যাডামে মাইর ধইরো করছে। সিড়ে থেইকা আমারে ফালায় দিছে"). "Made it worse" holds for both. The new "knowing" fixes the old "telling her": the Jamuna woman never says she told the madam. Because it is not a count of video people only, no count tag is needed. "(Jamuna TV, June 2021)" is the channel and month. The story itself is from about 2019–21 ("দুই বছর আগে সৌদি আরব যান").

**S12 MINOR.** Line 467. The count of two is right. Of the women in "Earning again", the duck woman borrowed (2:53 "আমি আরো ৬ লাখ টাকা ছাড়া আমি লোন করছি ... জায়গাটা আমি ছুড়াইছি") and so did the rickshaw woman (5:22 "সমিতি চাইয়া ... তুইলা একটা রিক্সা কিনছি"). The shop woman at 17:03 added her own money ("আমার নিজের কাছে কিছু দিয়ে"). There are two problems.
- (1) "A month" is not in the transcript. 5:34: "মাসে হিসাব বলে দুই হাজারের মতন আমার ইনকাম আসতো। ১৬০০ টেহা কিস্তি দিয়াও আমার ফ্যামিলিজামের সাত জন মানুষ খাওয়াইছি". "A month" goes with her income. How often she pays the instalment is not said. This was carried over from the old text.
- (2) The count is not tagged, so the code doesn't check it.
- Current: "Two of them borrowed as well: the woman with the ducks took a loan of about Tk 6 lakh to free her land [WV0004], and the woman with the rickshaw pays Tk 1,600 a month from what it brings [WM0308]."
- Replacement: "Two of them borrowed as well: the woman with the ducks took a loan of about Tk 6 lakh to free her land [WV0004], and the woman with the rickshaw pays instalments of Tk 1,600 out of what it brings [WM0308]."
- Retag: add a count id, e.g. `wm-earning-borrowed`, to the `counts` column of WV0004 and WM0308 (both `own`). Add to counts.tsv: `wm-earning-borrowed	global/women/doc.md	{W} of them borrowed as well`.
- Optional new fact, if the source of the loan is wanted: Jo7uwHFokpQ [5:22], "সমিতি চাইয়া এই হাজার টেহা তুইলা একটা রিক্সা কিনছি" (she raised the money from a samiti, a savings and loan group).

**S13 MINOR.** Line 77. In "Keep the pay in your own name", only the husband (WM0082) and the children (WM0081) "spent" the pay. The neighbour paid back Tk 1,40,000 of Tk 1,70,000 (WM0077). The Jordan madam kept nine months' pay and never returned it (WM0048). "Each spent" overstates both. It is not a wrong person, but the act is wrong.
- Current: "In this guide a husband, children, a neighbour and an employer each spent a woman's pay (see Keep the pay in your own name)."
- Replacement: "In this guide a husband and children spent a woman's pay, a neighbour kept part of it, and an employer kept nine months of it (see Keep the pay in your own name)."

**S14 OK.** Line 433. The question rests on the Hello Tourist man's words (WM0179), which are given as "his words, not a written rule". The Jordan guide (Food and the dormitory; lines 199–204, 699–702) covers dormitories but has no rule on nights spent outside. The gap stands.

**S15 OK.** Line 261. FcR9VMw84QI (~6:38): "পাঁচ বছর হইছে আমি বিছানায় ও ঘুমাই নাই সোফার উপরে ঘুমাইছি ... এভাবে আমি এই বাড়িতে পাঁচটা বছর সময় দিছি ছয়টা বছর সময় দিছি". "Five or six years" is right; the old "five years" was too narrow. The old "before she got a bed" is now covered by the mattress sentence that follows (WV0001: "মালিকায় এক থেকে তিনবার নিছে"). Small note: the transcript also says she first got the driver's bed after he left ("ড্রাইভার চলে যাওয়ার পরে ব্যাট টাইনা"). The guide doesn't give this, but it changes no decision.

## Notes across the sample

- There are no count errors. The one untagged count (S12) is right, but it should go through the code.
- The two weak points are inference stated as fact: who speaks in the GAATW film (S07), and what the OKUP film "chose" (S04). The GAATW person ids woman-1 and woman-2 each seem to mix voices (WM0169, WM0171). They should be split before more GAATW lines go into a count.
- The seller label for Faisal is present wherever his own advice is used (line 11). It is not invented elsewhere.
