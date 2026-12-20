# Pass 2: global/services

Worked through all 106 sentences of services-gone.md and all 109 of services-changed.md against facts.csv, the saved transcripts and pages in global/services/sources/, and doc-before.md. No paid API, no subagents.

## Details restored

1. PKB loan, "The time" bullet: "Don't promise the agency money that depends on this loan." Own advice (uncited in doc-before too), dropped in the rewrite. Kind 1.
2. "If something was found in his bag": "So if this happens, go to the Airport Armed Police at the airport at once." Own advice from the Abul Bashar case [TR0133, TR0064 precede it]. Kind 1.
3. "If there is no word from him", first day, item 3: "Whoever goes should have valid papers himself." The condition "whose own papers are valid" was lost when the step was rewritten as Elias's advice. It isn't Elias's (yt-SekmPFTtrjs 2:20 says only a close relative, or anyone), so it goes back as our own advice in its own sentence. Kind 1.
4. Betting, "What he says himself": "So ask someone he respects to live with him, or to eat with him every day." Own advice drawn from HM0018, dropped in the rewrite. Kind 1.

Checked and not restored: the "38 videos, about 20" count in the section intro (hand count; the rewrite drops it on purpose); "They had hidden it from him" for the Pabna electrician (yt-Q53bPeOJlB0 15:42-16:34 says only that nobody looked in on them); "most people were stopped there, because nobody would sign cheques" (the cheque line is the interviewer's at 3:55, not Saiful's). Every other gone sentence survives reworded, usually with more detail.

## Sentences fixed

1. Measure-D D-services-05 (hurt at work, first day, item 4). Old: "Ask whether the company has reported it. If it hasn't, report it yourself: in Saudi Arabia, to GOSI on 199044, free there [TR0139]." New: "Ask whether the company has reported it: in Saudi Arabia GOSI says the employer reports an injury within three days of being told [ZP0001]. If it hasn't, call GOSI on 199044 (free) and ask what to do [TR0139]." Also added a Need to know: "In Saudi Arabia, can a worker report his own injury to GOSI if the employer doesn't [ZP0001, TR0139]?" Kind 4. Evidence: sources/gosi-occupational-hazard.md lines 355 and 360. New fact ZP0001. To add it, the gosi-occupational-hazard row was copied from countries/saudi-arabia/sources/_fetchlog.csv into global/services/sources/_fetchlog.csv. The saved file is identical in both places.
2. Measure-D D-services-03 (minor). Old: "The bank's own rule is a decision within 7 working days of a complete application [OV0013]." New: "The bank's own page gives 7 working days from a complete application as its time limit for the service [OV0013]." Kind 2. Evidence: pkb-migration-loan-page.md lines 282-284.
3. Old: "He says most migrants he saw were handed a list of papers and did not come back, and that most of those he saw were stuck on the guarantor [SW0001, PV0010]." New: "He says every migrant he saw was handed a list of papers, most looked at it and left, and most of the many people he saw over those four days were stuck on the guarantor [SW0001, PV0010]." Kind 2. He said they looked and left, not that they never came back. Evidence: yt-Mg-XGlutl_U 1:02-1:09, 4:03-4:06.
4. Old: "The loan can be applied for only once the visa and smart card are in hand [OV0003], so tell the branch the day your visa ends." New: "The bank asks for the visa copy and the BMET card (not needed for a re-entry visa) with the application [OV0003], so tell the branch the day your visa ends." Kind 2/4: OV0003 lists papers; it has no "only once", and the BMET card isn't required for re-entry. Evidence: facts.csv OV0003 quote.
5. Old: "He came home on 9 July 2025, starved and beaten, after nine and a half months in their hands." New: "He came home on 9 July 2025, starved and beaten; Samakal says he had fought for his life for nine and a half months." Kind 2. He left in October 2023. The reporter says "সাড়ে ৯ মাস জীবনের সঙ্গে লড়াই", not 9.5 months held. Evidence: yt-d3KOLV9W0w4 0:20, 0:37.
6. Old: "The SR 5,000 is real: India's embassy in Riyadh says ..." New: "Two official pages give the same SR 5,000: India's embassy in Riyadh says ..." Kind 2 (a verdict the sources don't give; they give the fee). Evidence: ZR0001, ZR0003.
7. Old: "By law the sponsor bears the cost of burial or of sending the body home, unless GOSI insurance covers it [ZR0002]. Burial in Saudi Arabia costs nothing [ZR0003]." New: "India's embassy adds that by law the sponsor bears the cost ... [ZR0002]. Pakistan's consulate says burial in Saudi Arabia is free [ZR0003]." Kind 4. The citations are other countries' missions, and the old text gave them as general fact. Evidence: in-eoiriyadh-mortal-remains.md; pk-cgjeddah-cww-faq.md ("The local burial is free of cost").
8. Old: "Kazi Shafiqul Islam Bijoy of the channel SA Media, who filmed the handover in 2023, says nobody there will ask you for one [TR0059]." New: "... says you won't have to pay a single taka in bribes at the place where bodies are handed over [TR0059]." Kind 2 (closer to what he said). Evidence: yt-hz7_13hGNHI 11:29.

Checked and left as they are: all other changed sentences. Names come from the transcripts (Saiful 0:00, Rifatul Islam 0:12, Belal Hossain, Islam Mahbub, Abdul Goni, Abul Bashar and Rabeya, Abul Kashem, Sohag Molla, Iqbal Madbar, Motiar Rahman Sagar, Tofayel Ahmed, Marjan). Kawsar and Aslam are named from their channel names. Dates, sums and seller labels were checked at the cited seconds: Elias as travel agent, the Jeddah body sender, Healing Heart, Shakti Foundation, and Prince Farhad's helpline.

## Totals

- Restored: 4 (all kind 1).
- Fixed: 8. Kind 2: 5 (items 2, 3, 5, 6, 8). Kind 4: 3 (items 1, 4, 7; item 4 is partly kind 2 as well). Kind 3: 0.
- Checks: build.py ran; `facts.py cited doc.md | grep -c MISSING` = 0; `tools/video_counts.py` passes (303 count phrases match). The build's PDF was deleted.

## Left open

- Whether a Saudi worker can report his own injury to GOSI (now a Need to know).
- "Aslam" and "Kawsar" are named only from their channel names; the transcripts don't say their names.
- Healing Heart is labelled as offering its own sessions. The video doesn't say whether they are paid, so "sells" isn't used.
