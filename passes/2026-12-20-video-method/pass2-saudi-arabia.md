# Pass 2: Saudi Arabia

20 December 2026, no paid API. Every sentence of doc-before.md missing word for word from doc.md was checked for lost facts, and every changed sentence of doc.md was read against its cited facts and the transcript at the cited second. Measure-A items S05, S06, S12, S13, S14 and S17 were checked and fixed first. Kinds: 1 lost detail, 2 claim stronger than the source, 3 seller's or presenter's word as fact, 4 citation that doesn't support its sentence.

Totals: 1 detail restored; 17 sentences fixed (kind 1: 1, kind 2: 12, kind 3: 1, kind 4: 3). New facts JA0001-JA0008, JB0001-JB0004; a missing _fetchlog.csv row added for yt-FMNZL8zLzmk. VM0018 is no longer cited, but its claim text still has the misread midnight.

Checks: facts.py cited doc.md shows no MISSING; tools/video_counts.py passes (303 phrases); build.py ran; the built PDF was deleted.

## saudi-arabia-A

- measure-A S06 | fixed | "Zakir and the duct fitter, the two who said what they send home..." -> three said what they send home; cargo loader added: learned no trade, Tk 30,000 a month after three years, has not earned back the Tk 4 lakh (Fruit World Bost, April 2025); Zakir and duct fitter amounts given separately, not merged into one range | JA0001-JA0004, VM0061
- measure-A S05 | fixed | Independent TV clips: "a man who got no work on a three-month visa was held 17 days in jail" -> clips name no speaker; one says they give a three-month visa and no work, one says he was held 17 days in jail | JA0005, VM0042
- measure-A S12, S13, S14, S17 | not in my part (lines 1765, 1885, 2036, 2558), left to part B
- fixed | 4 | Sabbir costs: "He got SR 1,844 and keeps SR 1,400" cited WK0028 (paid on time) -> cites WK0001, WK0004; food line now cites WK0003 | WK0001, WK0004, WK0003, WK0028
- fixed | 2 | Sabbir "SR 300 for food" -> "SR 300 at most" (ম্যাক্সিমাম ৩০০); "anyone who works normally" -> "anyone in a restaurant who works normally" | WK0003, WK0029
- fixed | 2 | Kawsar "stopped by plain-clothes police" -> "police in an unmarked car while cycling to work" (সাদা গাড়ি, সিভিল বেসের গাড়ি) | VM0050
- fixed | 4 | Fardin "about two to two and a half years in a Saudi restaurant" had no quote behind it -> new row at 4:17 | JA0006
- fixed | 1 | Somrat building row: lost that SR 1,000-1,200 is for a company visa -> "Building, new, on a company visa" | YT0049
- fixed | 4 | Supermarket worker on SR 2,500: pay, five years and 12 hours had no quote behind them -> new rows; "same supermarket as the man above" (read as Kamrul) -> "as the man whose papers are with another sponsor" | JA0007, JA0008
- checked, left out on purpose | G015-G027 "Two sums" block: our-guess scenario removed under METHOD 3 (before-after.md 1, check.md lost item 2); YT0073 was a presenter's general line; YT0051 helper pay is kept in the table; SR 1 = Tk 33 only fed the sums; 24% cap kept (YT0106)
- checked, left out on purpose | G028-G032 "What decides it. We think...": our own opinion; electrician/plumber counts kept (YT0102-YT0104)
- checked, still there | G001-G004, G009-G013 reworded with details kept (Musa named; scaffolder now as an estimate; Sojib Vlog 11 seller/presenter label; herder's three months as his view); G005-G008 intro replaced by counts; Jobs abroad pointer still at line 316; G014 "Don't copy him" was advice
- checked OK | C005-C045 other changed sentences (Insan/Rikab against tob transcript, Emon SR 400, herder YT0033/34, Fardin estimates, Somrat cleaner identity, cleaner/shop lists)
- totals: restored 0; fixed by kind (1: 1, 2: 2, 3: 0, 4: 3); measure-A fixed 2 (S05, S06); video_counts.py passes; no MISSING citations in lines 1-560

## saudi-arabia-B

# Pass 2 notes: saudi-arabia, part B (doc.md from "Work visa: company worker" to the end; doc-before 522 to end). Prefix JB.

fixed | 2 | Fayaz International (tGal) "medical to flight 1.5-2.5 months, a month at the fastest" -> "a month at the fastest and normally up to 1.5-2 or 2-2.5 months, sometimes three" (his words: max standard 2-2.5 or 1.5-2, sometimes 3) | RB0031
fixed | 2 | Tareq: e-visa "can be issued in 3-4 days" -> "comes within 3-4 days at most" (সর্বোচ্চ তিন থেকে চার দিনের ভিতর) | RB0046
fixed | 2 | tGal: "agencies usually book the slip ... some bad agencies ask money" -> "the agency books the slip ... many fake agencies may ask for money" (no "usually" said; অনেক বুয়া এজেন্সি) | RB0024, RB0026
fixed | 2 | Labour office after Absher refusal: "do this only while your iqama is valid" (not said) -> "he says ... since your iqama is still valid, it contacts your employer and may tell him to give the leave or exit" | SV0121
fixed | 2 | Bagher Nati: "two restaurant men he knew" -> "two restaurant men" ("he knew" not said) | WK0011
fixed | 2 | Labour office transfer: "in the same man's estimate it arranges the move about half the time" -> "it sometimes arranges the move and sometimes doesn't, ... putting it at 50-50" (his words: not 100% sure, 50-50) | SV0035
restored | 1 | Lawyers' offices in front of the labour office, each doing one kind of work; find the one that does transfers (from measure-A S12; new fact row) | JB0001
fixed | 2 | SR 20-50 now "his estimate, not a price he paid" (seller's transcript fee, hard line 2) | SV0036
fixed | 2 | Shopna "washes up until midnight" (idiom বারোটা বাজা read literally) -> "alone with the cooking and a mountain of dishes when guests come, worked from noon and again from the sunset prayer and said she was worn out (June 2024)"; VM0018 no longer cited (its claim row still carries the midnight reading) | JB0002, JB0003, JB0004
fixed | 2 | Foreign ministry 1-2% abused: added its basis (asking women who come for passport services, and a third-party survey) | SP0551, SP0552
fixed | 3 | House-driver rooms: named the channel (Hasan bd official), the new driver filmed by his uncle, and the 2024 speaker's "one in a hundred bigger"; did not call the 2024 speaker "the uncle", as claims.csv gives him a separate id and the transcript doesn't show it is the same man | WK0017, VM0060
fixed | 2 | "When it shows COMPLETED, the permit is issued" -> "In Nazmul's case the status turned COMPLETED, and the message with it said a work permit for final exit had been issued" (his narration says COMPLETED means accepted for checking) | SV0053, SV0054

Checked and left as is (GONE list):
- G033 Rittik In KSA "from there": not shown in the video or claims.csv; the current "it can take six or seven months" matches "for many six months, for many seven". Line is just above "Work visa: company worker"; not edited.
- G034/C047 Elias: "most such firms" matches বেশিরভাগ ক্ষেত্রেই; Elias Travels label added already. Fine.
- G035/C048: "so be doubtful of a visa sold that way" was a seller's inference, dropped on purpose; corroborated instead by VM0062 (checked 1:09). Fine.
- G036/G037/C049/C050: "issued as amel adi or load-unload" was wrong (Ujjal: new free visas no longer come under the amel name); current wording right. RB0045 (Tareq: brokers chose load-unload for convenience) dropped from that sentence; the skill-test point is kept with official cites. Fine.
- G038/C051: "often leaves the passport unusable" was stronger than the source (he can't guarantee it); current wording right.
- G039/C052: "A sponsor who won't attest is a warning" was our inference; dropped on purpose.
- G042/C055: "Tk 15,000-20,000 a visa": "a visa" not in Khaborer Kagoj; current wording right.
- G043/C056/C057, G044/C058: checked against TOB and Real Life Ujjal (minimum SR 7,000 small establishment, 10-12k average all in) and VM0045 (1:12). Fine.
- G046/C060: "try to take ... from many of them" matches নেওয়ার চেষ্টা করে. Fine.
- G047/C061: checked. Fine.
- G048/G049: "he can issue the visa" (uncited) dropped; the employer route is elsewhere. Not restored.
- G054/G055/C068/C069: "don't give up the job, the room or the ticket money before the request goes through" was our own uncited advice; left out.
- G056/C080: Sojib Vlog 11 presenter, opinion, views; fine.
- G057/C086: Bin Mishal label checked in claims.csv seller_evidence. The SADAD sentence is uncited carry-over; not changed.
- G058/C087/C088: see the COMPLETED fix.

Checked, no change (CHANGED list): C053-C054 Tareq "a worker who makes how-to videos" (source header: took the information from people who do this work); C062/C069 VM0072 (0:00); C064 rest; C065-C067 against FMNZL8zLzmk 4:07-8:12; C070-C079 women (spot-checked Moyna, Fatima 100/98/99 and 190, BBC desert woman office-work promise and police, Nuri Begum); C081-C085 drivers.

Measure-A items in this part:
- S12 (SR 20-50): fixed as "Better" says, with a new fact row JB0001 for the lawyers' offices.
- S13 (Shopna midnight): fixed as "Correct" says, with JB0002-JB0004.
- S14 (driver rooms, channel): fixed; did not adopt "the uncle, himself a house driver" for the 2024 speaker (see above).
- S17 (COMPLETED): fixed.
- S05, S06: their sentences are in the Background (doc.md lines 504-506), the other agent's part; not handled here.

Other: added the missing _fetchlog.csv row for yt-FMNZL8zLzmk (its sources.csv row and saved file already existed) so facts.py add could use it. `facts.py cited doc.md 561 2950 | grep MISSING` prints nothing; `tools/video_counts.py`: all 303 count phrases match.

Totals: restored 1; fixed by kind (1: 0, 2: 10, 3: 1, 4: 0).
