# Pass 2: United Arab Emirates

20 December 2026, no paid API. Every sentence of doc-before.md missing word for word from doc.md was checked for lost facts, and every changed sentence of doc.md was read against its cited facts and the transcript at the cited second. Measure-A items for this guide were checked and fixed first. Kinds: 1 lost detail, 2 claim stronger than the source, 3 seller's or presenter's word as fact, 4 citation that doesn't support its sentence.

Totals: 1 detail restored; 4 sentences fixed (kind 2: 3, kind 4: 1).

Checks: facts.py cited doc.md shows no MISSING; tools/video_counts.py passes (303 phrases); build.py ran; the built PDF was deleted.

## united-arab-emirates-A

fixed | 2 | "None is a Bangladeshi, a construction helper or a cleaner" -> "None is a Bangladeshi, and none says he works as a construction helper or a cleaner" (Dharmendra never names his trade) | N0090
fixed | 2 | "AED 800 basic plus 200, AED 1,000" -> "a basic of AED 800 plus 200, AED 1,000 in all" (vCuKTECYj14: "basic salary rehti hai 800+200"; he doesn't split basic from the 200) | WK0002, WK0001
restored | 1 | labourer's savings by days worked: "about AED 1,000 left in a full month, AED 800 to 900 after a day or two off" (doc-before G006; transcript 5:49-6:10) | WK0003
fixed | 2 | Emon UAE "offers ... to bring people who have no one else to bring them" -> "tells people with no one to bring them to contact him on the Bangladesh phone number he gives" (eEAf2PSaqY4 12:17-12:39: "যোগাযোগ করতে পারেন ... পরামর্শ"; seller label kept) | WK0011
measure-A S02 (line 159) | fixed | as "Better" line, see first line above
measure-A S16 (line 436) | not mine | outside lines 1-235, other agent's part
measure-A S01, S14 count sentences | already fine | 4 refused, 12 own; tools/video_counts.py passes (303 phrases match)
gone G001 | already fine | kept in C001 with "as their view" added
gone G002 | already fine | replaced by the coded count sentence (4 refused)
gone G003 | already fine | C003; "worked as a cleaner" dropped correctly: transcript says only his ID/visa said cleaner
gone G004-G006 | restored | AED 1,300-1,400 kept (C007); full-month vs day-off savings restored (above)
gone G007-G009 | already fine | same facts, "he says" added
gone G010 | left out | "21 videos" is no longer true (claims.csv now has 35 videos); date span kept
gone G011-G012 | already fine | "about ten" replaced by coded count 12; "not how often" covered by the sample sentences
gone G013-G014 | already fine | C017/C018 checked against yY6kDuI0KZA 0:01
gone G015-G018 | already fine | C019-C021 checked against v_kKlGj0ILU 3:41-5:08 (Arif's telling separated from the worker's)
gone G019-G022 | already fine | C022-C024 checked against uBlleaRYTaI 3:34-4:11, 6:06-7:58 ("Shakil" at 0:01)
changed C001-C024 | checked | all others read against cited facts and transcripts; no further errors
MISSING check for lines 1-235: none
totals: restored 1; fixed by kind (1: 0, 2: 3, 3: 0, 4: 0)

## united-arab-emirates-B

- fixed | 4 | MB-number sentence (Step 2) cited GV0013 (Mark Explains, MOHRE complaint number) -> GV0014 (Daily News Dubai, application MB number) | GV0014, GV0015, VU0003
- measure-A S16 | fixed | citation GV0013 -> GV0014, as "Better" says; checked 65iRemT_gYk 0:00 (MB number, "دو نمبری") and NQ3K6TxJ3UY (fees 320 to 350)
- measure-A S14 | already fine | 4 refused, 2 renewed match counts.tsv; the bullets say which are renewal refusals
- measure-A S02 | not in my part (line 159)
- checked, kept out | 1 | labourer "8 a day, sometimes 10" (old table, no citation): Sumon (VSf7-_4_Roc 1:31) says companies cap work at 8 hours and then says "8 to 10 hours", which contradicts itself; doc keeps the 8 hours he states first | YT0043
- checked, already fine | G023 "Nobody gave a 2026 price" -> "None of the 12 ... said what they paid": NextStep did give a 2026 price, so the new line is the correct one; no own/saw claim in claims.csv gives a price paid | uae-own
- checked, already fine | G029 -> C029: Equidem's AED 1,100 rider is Yasir, a Pakistani (footnote 319); the old "Bangladeshi" was wrong | WK0015
- checked, already fine | C028 Shakib: licence AED 3,200 if you go normally, 5,000 to 7,000 by contract with any number of fails, about AED 800 per failed booking (B_Tmtijmd7Q 2:02 to 2:39) | WK0019, WK0020
- checked, already fine | C033 Rohul Amin: "most cases 5-6, 4-5 months"; "2 months for some, a year for some" (buBkkQEMC_0) | YT0031, YT0070
- checked, already fine | C039 street cleaner: 1,400 (corrected from 1,600 by the speaker), 8 hours, "about five hours" in a hotel (933V2XDFPys 2:56 to 3:27) | YT0040, YT0041
- checked, already fine | C043, C046, C047 MD Morad: AED 1,800 to 2,000 for a new rider who works with care; broken leg, four months home; would move to other work he knows if visas were open (bcb7xAWDSl8 2:41, 3:22, 6:19) | YT0027, YT0026, YT0029
- checked, already fine | G026/G027 merged into C027; G024/G032 to G034 merged into C032/C033; G035 to C034; G036 to C035; table rows G037 to G043 to list items C037 to C043; source lines G044 to G046 now sit in each item (the "own work" line for the guard and rider was replaced because their pay lines are general, not their own); G047 to G049, G050 to G054, G055, G056: every fact is still present
- totals: restored 0, fixed by kind (1: 0, 2: 0, 3: 0, 4: 1)
