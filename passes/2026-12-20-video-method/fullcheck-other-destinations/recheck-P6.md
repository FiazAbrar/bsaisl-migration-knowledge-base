Checked 66 sentences: OK 53, MINOR 12, ERROR 1.

Scope: every sentence on a + line of fix-P6.patch, checked against global/other-destinations/facts.csv and the transcripts or articles in sources/. Counts were run with `python3 tools/video_counts.py`: od-ru-war 5, od-ru-lostwork 3, od-ru-embassy 2, and all 301 count phrases match. The five people in od-ru-war are bbc-unnamed-soldier, bbc-unnamed-soldier-sohel, miaji-electrician-2025, rajon-hossain-2026 and srm-returnee-2025. The cross-reference "How to work it out for yourself" exists in jobs/doc.md, line 783. KC0021 (BBC 0:05 block: "ধাপে ধাপে অনেক জন কোম্পানি থেকে আস্তে থাকি", a second unnamed soldier from Miaji's Chinese company) and KC0022 (Prothom Alo 9:17-9:20: commanders know foreigners run away; leave came because "আমাদের কম্যান্ডারটাই নতুন ছিল") both check out.

---

## ERROR 1: power of attorney attributed to "the same man"

Evidence: the bullet before this one, in the "Never sign" list, is about the family's man (VB0004/XQ0081, "he was going to the war"). So "The same man" now reads as that family's relative. The speaker of XQ0079 (BBC 10:38, "আমাদেরকে পাওয়ার অফ পার্টনারি করে নিয়ে নিছে") is the unnamed soldier from VB0005 (10:28), claims row C0245, person bbc-unnamed-soldier. The last time that man was named was in item 3 of a different subsection. This is a misattribution, and it is also a cross-reference that isn't specific.

OLD: `- **A power of attorney,** a paper that lets someone act for you. The same man told BBC News Bangla (March 2026) that brokers took one from him and the others, so that money for a death or injury would go to them [XQ0079].`

NEW: `- **A power of attorney,** a paper that lets someone act for you. The unnamed Bangladeshi still in the army who says the brokers took most of his signing money (item 3 under "How a worker ends up in the army") told BBC News Bangla (March 2026) that brokers took one from him and the others, so that money for a death or injury would go to them [XQ0079].`

## MINOR 1-2: "who says brokers made him sign" is not in the cited fact

Evidence: the descriptor cites only VB0005. VB0005 says brokers took RUB 12 lakh of his RUB 20 lakh signing money; it doesn't cover forced signing. His forced-signing words (BBC around 9:40, "জোর জবলদস্তি কইরই কন্ট্রাক্ট সাইন করানো", passports held) exist only as claims note C0243. They have no fact id, and he says "they", not "brokers". Use the descriptor the cited fact supports. The same change is needed in two sentences.

OLD (sentence 1, "What goes wrong" intro): `two unnamed Bangladeshis still in the army, one who left the same Chinese company as Miaji after a colleague recruited him [KC0021] and one who says brokers made him sign [VB0005];`

NEW: `two unnamed Bangladeshis still in the army, one who left the same Chinese company as Miaji after a colleague recruited him [KC0021] and one who says brokers took most of his signing money [VB0005];`

OLD (sentence 2, item 3): `The unnamed Bangladeshi who says brokers made him sign told BBC News Bangla (March 2026) that his contract promised RUB 20 lakh to sign, he got RUB 8 lakh, and the brokers took the rest [VB0005].`

NEW: `The other unnamed Bangladeshi still in the army, not the one from Miaji's company, told BBC News Bangla (March 2026) that his contract promised RUB 20 lakh to sign, he got RUB 8 lakh, and the brokers took the rest [VB0005].`

Optional facts change: add a fact for BBC around 9:40 ("জোর জবলদস্তি কইরই কন্ট্রাক্ট সাইন করানো আমাদের দিয়ে"; passports held; told only where to tick) if "made to sign" is wanted back.

## MINOR 3: Adnan "another of the group" is stronger than the source

Evidence: Bonik Barta (ru-bonikbarta-five-agencies-2026.md, lines 79 and 97) says Adnan left on 7 May with a BMET clearance and that "Jabal E Noor promised us construction work". It mentions "one recent cohort of 30 men" separately (line 85) and doesn't say Adnan was one of them. The match is our own inference from the date and the agency.

OLD: `Another of the group, Adnan from Narayanganj, had no SIM card or internet to translate them either, Bonik Barta reported in August 2026, when he was in a hospital in Moscow [XQ0010].`

NEW: `Adnan from Narayanganj, who also flew on 7 May 2026 and was sent by Jabal-e-Noor, had no SIM card or internet to translate them either, Bonik Barta reported in August 2026, when he was in a hospital in Moscow [XQ0010].`

## MINOR 4: Beacon, "the papers signed about a year before" mislabels the date

Evidence: BBC 13:24 says "বছর খানিক আগে তাদের কাছ থেকে কিছু সাদা কাগজে সই নেওয়া হয়েছিল". That is the families signing blank papers about a year before, not the men's travel papers, and VB0001-3 don't contain it. The video gives no date for when the three men were sent. The old "in 2025" was unsupported too.

OLD: `- a hospital guard's job or a furniture factory job through Beacon Tour and Travels: BBC News Bangla found three men sent that way, the papers signed about a year before its March 2026 report, who ended up in the war, and the agency denies it [VB0001, VB0002, VB0003];`

NEW: `- a hospital guard's job or a furniture factory job through Beacon Tour and Travels: BBC News Bangla (March 2026) found three men sent that way who ended up in the war, and the agency denies it [VB0001, VB0002, VB0003];`

## MINOR 5: Russia Price merges four accounts into a range nobody said, and "the people here" is vague

Evidence: XQ0023 gives Tk 7.5 to 9.5 lakh "or more". XQ0055 gives 8 to 10. XQ0067 gives 7.5. VB0004 gives 11.5 paid of an agreed 13. "Tk 7.5 to 11.5 lakh" is our own range, and it drops the agreed 13 lakh and the "or more".

OLD: `- **Price:** Tk 7.5 to 11.5 lakh, from the people here who said what they paid [XQ0023, XQ0055, XQ0067, VB0004].`

NEW: `- **Price:** the nine stranded men paid Tk 7.5 to 9.5 lakh or more each [XQ0023]; Rajon Hossain says each of the 30 families spent Tk 8 to 10 lakh [XQ0055]; the man from Gaibandha paid Tk 7.5 lakh [XQ0067]; one family paid Tk 11.5 lakh of an agreed 13 lakh [VB0004].`

## MINOR 6: Russia, the war-risk line was dropped

Evidence: the - line "Neither sum counts the chance of the war." was a true statement about the sum, and nothing replaces it. "No wage pays for that" was our own conclusion and can stay out.

OLD: `**What goes into the sum.** The figures below go into the sum under "How to work it out for yourself" in the Jobs abroad by what you can do guide.` (the Russia one, just before `- **Price:** Tk 7.5 to 11.5 lakh`)

NEW: `**What goes into the sum.** The figures below go into the sum under "How to work it out for yourself" in the Jobs abroad by what you can do guide. The sum doesn't count the chance of ending up in the war ("How a worker ends up in the army" in the Russia part).`

## MINOR 7: Miaji leave, the timestamp on VB0031 is wrong (facts change only)

Evidence: the quote "সবাইকে ছয় মাস অন্তর একটা ছুটি দেওয়া হয়। 15 থেকে 16 17 দিন" is at [9:04] in yt-xAtB6sncbho.md, which is 544 s. The fact's URL has t=663 (11:03, outside the passage). The doc text is fine.

Facts change: VB0031 url `...xAtB6sncbho&t=663s` becomes `...xAtB6sncbho&t=544s`. Claims row C0326 time_s 663 becomes 544.

## MINOR 8: Belarus Price says "above" and merges the presenters' figures

Evidence: the cross-reference uses "above". XQ0124 (8 to 9), XQ0127 (8 to 10) and XQ0129 (7 to 10, visa and flight) are presenters who never went (claims C0191, C0184, C0171: kind heard, gain views). Folding them into one "Tk 7 to 10 lakh" hides that no one paid that and that the three figures differ.

OLD: `- **Price:** Tk 7 to 10 lakh, the presenters' figures listed above under Cost [XQ0124, XQ0127, XQ0129].`

NEW: `- **Price:** no worker on video says what he paid. Presenters of three channels, none of whom went, give Tk 8 to 9 lakh [XQ0124], Tk 8 to 10 lakh [XQ0127], and Tk 7 to 10 lakh for visa and flight [XQ0129].`

## MINOR 9: Belarus "What is left" gives the host's sum without what it leaves out, and the list has no pay

Evidence: in yt-a2T6iIG5L5w.md, at 2:03-2:16 Alamin says he pays BYN 270 (about US$100) rent plus up to US$100 for food. At 2:22-2:32 the host computes "700 ডলার ইনকাম ... 100 ডলার খরচ ... বাকি 600", which takes off one US$100 and not the rent. Claims C0178 records this ("Host's sum (700 minus 100) leaves out rent; Alamin only agrees"; kind opinion). The host also wants every Bangladeshi to come (XQ0197). The old "Basic pay only" line was our own sum, but Alamin's pay and costs are cited inputs and the list now omits them.

OLD: `- **What is left:** the man filming Alamin says Alamin can save about Tk 50,000 a month with overtime, and Alamin agrees [XQ0152].`

NEW: `- **Pay and costs:** Alamin's basic is BYN 1,300, or about BYN 2,200 with overtime; he pays BYN 270 for a room and up to US$100 for food and other things (December 2024) [XQ0120, XQ0121, XQ0122, XQ0155, XQ0153].`
`- **What is left:** the man filming Alamin, who wants every Bangladeshi to come, says Alamin can save about Tk 50,000 a month with overtime, and Alamin agrees; the man takes US$100 off Alamin's pay for costs, not the room as well [XQ0152, XQ0197].`

## MINOR 10: Mongolia "this month" has no date

Evidence: XQ0202 (12 December 2026, all expected home within two weeks) and XQ0139 (25 home or on the way by 14 December 2026). "This month" goes stale and gives no year.

OLD: `**59 men sent there are being brought home this month [XQ0139, XQ0202].**`

NEW: `**59 men sent there are being brought home in December 2026 [XQ0139, XQ0202].**`

## MINOR 11: Mongolia Pay, "with room and food" is not in XQ0134

Evidence: XQ0134 covers only the US$550 not paid in full, no overtime, and food and money held back. The promise of room and food comes from another of the men, Simanto, in mn-bdnews24-beg-2026-12-04.md line 44: "The company would provide weekly holidays, accommodation and food". That sentence has no fact.

OLD: `- **Pay:** US$550 a month promised to the 59, with room and food, not paid in full [XQ0134]; US$350, the pay the Raselup man warns of [XQ0146]; US$400 from BOESL [XQ0207].`

NEW: `- **Pay:** US$550 a month promised to the 59, with a room and food, they say, not paid in full [KC0023, XQ0134]; US$350 for 10 to 12 hours, the pay the Raselup man warns of [XQ0146]; US$400 from BOESL, with US$4 a day for food and a free room [XQ0207].`

Facts change: add KC0023, "Simanto, one of the 59 (bdnews24, 4 December 2026): they were told of 10-hour shifts at a meat factory, with overtime, weekly holidays, accommodation and food", quote "The company would provide weekly holidays, accommodation and food.", saved_file mn-bdnews24-beg-2026-12-04.md, url https://bdnews24.com/special/pnn4o4zj4i, page_date 2026-12-04, news, unofficial.

## MINOR 12: Mongolia "How long" lost how long the 59 were there

Evidence: the - line said "you are home after five months". The new line gives only the return. The landing date is in the source (mn-bdnews24-beg-2026-12-04.md line 32, "arrived in Mongolia on Jul 17") but has no fact; doc line "They landed on 17 July 2026." under "What goes wrong" is uncited as well.

OLD: `- **How long:** the 59 are being brought home, 25 of them home or on the way by 14 December 2026 [XQ0139, XQ0202].`

NEW: `- **How long:** the 59 landed on 17 July 2026 [KC0024] and are being brought home, 25 of them home or on the way by 14 December 2026 [XQ0139, XQ0202].`

Facts change: add KC0024, "The 59 workers arrived in Mongolia on 17 July 2026", quote "The workers, who arrived in Mongolia on Jul 17", saved_file mn-bdnews24-beg-2026-12-04.md, url https://bdnews24.com/special/pnn4o4zj4i, page_date 2026-12-04, news, unofficial. Also cite it on "They landed on 17 July 2026." under "The 59 men at a meat factory" (not a + line).

---

Noted, not counted: "Is any job real?" still says the Garments Live worker "gives no amount" [XQ0105]. The new Pay line gives his piece rate, RUB 22 to 26 a pair, from the same fact. That wording is true only of monthly pay; "gives no monthly amount" would fix it.
