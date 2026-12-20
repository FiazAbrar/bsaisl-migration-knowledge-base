# Full check: Other destinations (global/other-destinations), video-method rewrite

Done 20 December 2026. No paid API was used; every check was done by Claude subagents reading the saved transcripts.

## What was checked

- **Round 1.** Every sentence of doc.md that differs from passes/2026-12-20-video-method/other-destinations/doc-before.md, split by a script into sentences: 691 sentences. Seven checkers took one block of country sections each: In one minute to Bahrain; Cyprus and Malta; France and Portugal; South Africa to Fiji; Mauritius, Seychelles and Bulgaria; Romania, Serbia and North Macedonia; Croatia to Algeria. Each read the cited facts.csv rows, the claims.csv rows and the transcript at the cited second (sources/yt-*.md), recounted every count, and compared the area with doc-before.md.
- **Our own sums removed.** At the coordinator's request, every "Goes well / Goes badly" worked sum and "our guess" figure was replaced with a "What goes into the sum" list. These lists give only the cited inputs (price, wait, pay, living costs, rate, interest cap) and point to "How to work it out for yourself" in the Jobs abroad by what you can do guide. The changed sections are Spain, France (the riders' hourly estimate and the loan comparison), Portugal, Laos, Fiji, Mauritius, Bulgaria, Romania, Serbia, North Macedonia (and its "By our sums" line), Russia (and "Neither sum counts the war"), Belarus and Mongolia. One plain currency conversion marked "(our sum)" is left, in Australia.
- **Round 2.** Every sentence added or changed by the round-1 fixes and the sum rewrite (git diff of doc.md): 512 sentences, split across six fresh checkers who had not done round 1. They used the same method and read the transcripts themselves.

## Errors found

| | Sentences | OK | MINOR | ERROR | Error rate |
|---|---|---|---|---|---|
| Round 1 (rewrite) | 691 | 575 | 82 | 34 | 4.9% |
| Round 2 (the fixes and the sum rewrite) | 512 | 454 | 51 | 7 | 1.4% |

Round 1 ERRORs by type:
- citation missing or not supporting: 7
- count: 6
- true detail lost: 6
- stronger than the source: 4
- figure: 2
- kind (heard told as saw or own): 2
- seller not labelled: 1
- year: 1
- other (wrong person or misread): 5

Round 1 MINORs by type:
- other wording: 20
- stronger: 13
- citation: 11
- kind: 10
- lost: 9
- year: 7
- count: 5
- figure: 5
- seller: 1

Round 2 ERRORs:
- Two sums of our own were left in input lists: the Cyprus "Living" bullet and the Serbia warehouse EUR 1,070.
- Laos pay was given as "USD 450 to 460", but nobody said 450, and the supplier, who sells, was not labelled.
- An uncited "come on top" line in Bulgaria and in Romania.
- An agent's EUR 300 was stated as fact, though it is a complaint passed on to Saju.
- "The same man" pointed to the wrong person in Russia.

Every ERROR and MINOR from both rounds is fixed in doc.md, facts.csv and claims.csv, with two exceptions from round 1 (A15 and B108). Their sentences had already been rewritten before the fixes were applied, and the new text already met the point. The round-2 fixes (52 blocks) were not checked a third time.

Counts that changed:
- **Vietnam:** 8 men, 3 in Hanoi and 4 at Ho Chi Minh City airport.
  - avt-hanoi-man-trc is now an alias of avt-hanoi-man-2months.
  - rtr-hcmc-man-escaped is no longer merged with rtr-hcmc-man-4lakh.
  - 4 men said what pay they were promised (the doc said 2).
- **Russia war:** 5 men, not 4. A second unnamed soldier in the BBC video was added (C1241).
- **Serbia:** 5 men, not 4. Shariful Islam of Guru Europe Diary came with Taisir, and new counts od-rs-start (5) and od-rs-start-month (4) replace "all started within about a month".

New facts: KC0001 to KC0022 (round 1) and KD0001 to KD0006 (round 2). New claims rows: C1241 to C1257. Fixed fact rows: 18 in round 1, plus 3 in round 2.

## Checks after the fixes

- build.py: ran.
- tools/video_counts.py: "All 303 count phrases match".
- facts.py cited doc.md: 0 MISSING.
- Other destinations.pdf: deleted.

Not committed, and LOG.md not touched, as the brief asked.

## Each fix

The full per-item trail, with the transcript evidence, the old and new text and the facts and claims changes, is in the checker files. They are copied next to this file in fullcheck-other-destinations/:
- findings-A.md to findings-G.md (round 1)
- recheck-P1.md to recheck-P6.md (round 2)
- applied.md and applied2.md (how each block was applied)

### Round 1 items

- findings-A 3 L7 ERROR count. Now: None of the seven men on video who went through brokers on short visas in 2024 and 2025 got a work permit, and the three who said what they were promised got Tk 25,000 a month instead of Tk 40,000, Tk 22,000 to 24,000 for 19-hour days instead of Tk 70,000, and nothing instead of Tk 35,000 to 40,000 (see Vietnam) [SQ0056, SQ0060, SQ0057, SQ0074, SQ0059, VG0007].
- findings-A 6 L11 MINOR other. Now: soon after landing in May 2026, one of them told Kalbela News [XQ0042]. A worker who told Jamuna TV (December 2025) that when his visa was ending he was told to choose the war or Bangladesh was taken away in an army car, and was let go only after other Bangladeshis begged the officer [XQ0059, XQ0060, XQ0061].
- findings-A 9 L15 MINOR stronger. Now: Two Bangladeshi students there say a job can't pay a university's whole fee, one of them speaking of the top universities (Bangladeshi Migrant in Australia, March 2026; Travel With Zihad, August 2026) [FQ0100, FQ0101].
- findings-A 11 L17 ERROR stronger. Now: two Bangladeshis there say on video that in most cases the supply company keeps the pay for overtime and Saturdays, though a good one pays it (Sohel Rana, Europe Sohel, August 2026)
- findings-A 12 L17 MINOR lost. Now: one man who worked for a big company there says he was paid EUR 390 a month when he came, with room and food paid by the company (VLOG LOVER BD, November 2026) [BQ0064, BQ0146, BQ0086, BQ0088].
- findings-A 15 L23 MINOR citation. Now: a man who studied there puts at about EUR 3,000 for a college and up to EUR 5,000 for a university (Jack Sargey, August 2026) [CQ0008, CQ0062, CQ0088].
- findings-A 18 L88 ERROR lost. Now: The students on them are men: Rakibul Hasan and two newer students met with him, Mohammad Ezaz Hossain and Jaminul Islam, who say only what they study; Zihad; Imran Hossain; and a Bangladeshi in New South Wales who sets out a student's costs [FQ0193, FQ0101, FQ0106, FQ0103].
- findings-A 20 L88 ERROR lost. Now: The others are a driver who was cheated, filmed by a man who sells visa advice; a presenter in Australia who sells paid personal sessions; and the presenter of Sakib Explains, who reads out rule changes (October 2026) [FQ0109, FQ0108].
- findings-A 25 L96 ERROR figure. Now: Imran said his own income was below the example he had worked out, AUD 22 an hour for 24 hours a week, because he drives for Uber, and that jobs were hard to find (Imran Hossain From Australia, January 2025) [<new>, FQ0106].
- findings-A 26 L97 MINOR kind. Now: by the estimate of a Bangladeshi in New South Wales who sets out a student's costs (Ontor is On, November 2025) [FQ0103]
- findings-A 43 L204 ERROR citation. Now: In the same video he said that from Bangladesh you could get neither BMET clearance nor fingerprints for Iraq, which was wrong: 68 were cleared in 2024 [<new>, LQ0008].
- findings-A 47 L213 MINOR citation. Now: whether a real employer pays you [VG0021]; and whether
- findings-A 77 L342 MINOR other. Now: - **Housing:** one of the riders says that when many newcomers arrive
- findings-A 78 L344 ERROR citation. Now: The rider from Habiganj says some account owners don't pay at the end of the month [FQ0117]. The account is in another person's name, so you have no contract of your own to show [FQ0137].
- findings-A 79 L346 MINOR other. Now: **Two riders' numbers against a loan.**
- findings-A 84 L350 MINOR stronger. Now: Both riders on video came on another country's permit, and the one from Habiganj works on another person's account [FQ0035, FQ0139, FQ0137].
- findings-A 86 L354 MINOR other. Now: One of the riders says one address can carry about eight people
- findings-A 91 L457 ERROR figure. Now: A man promised a Danish work permit paid a sum Rakib Khan won't name, on a contract written on Tk 10 stamp paper, was sent to BMET training more than once, and was then told by someone at BMET that the visa was fake, says Rakib Khan, who runs the recruiting agency tGal (May 2026) [VG0018, <new1>, <new2>].
- findings-B 94 L518 MINOR year. Now: Sohel Hasan, who studied there for about a year and had left by August 2026 (interviewed by Jack Sargey, August 2026)
- findings-B 95 L518 MINOR other. Now: the figures are general ones, from men who make videos about Cyprus and from Sohel Hasan.
- findings-B 103 L525 ERROR citation. Now: **Work:** Sohel walked 8 km to a restaurant to ask for a job and didn't get it [CQ0092]. He did building work first, then found event work after four or five months [CQ0091].
- findings-B 108 L529 ERROR stronger. Now: The one student on video who told his own year, Sohel Hasan, did building work first and found event work, called in when needed, after four or five months; neither is on the list [CQ0091, CQ0164].
- findings-B 113 L536 MINOR other. Now: at least EUR 800 to 900 for any food and drink job (Sohel Hasan, a student, August 2026) [CQ0093]
- findings-B 119 L547 MINOR figure. Now: He says students pay brokers Tk 13 to 14 lakh, that most brokers take over Tk 10 lakh, and that Tk 7 or 8 lakh is rare [CQ0118, CQ-new1].
- findings-B 123 L558 MINOR other. Now: In the Republic, two men who make videos about it, neither telling his own case, say companies let go people who can't do the job or follow English; the man who runs Europe Journey says it happens after 15 days, a month or two months (Europe Journey, January 2026; Shakib Everything, June 2026) [CQ0108, CQ0104].
- findings-B 128 L564 ERROR citation. Now: **False papers for a student card.** New students need a rental contract and a bank account, says the man on Guide Man: the house agreement is the first hurdle and very hard to get, and no bank date is free for three or four months (November 2026) [VC0003, CQ0078];
- findings-B 131 L567 MINOR year. Now: A man in a clip at the start of a Tulok Jeba video (September 2026) says he flew there on a student visa and was sent back from the airport with three others; he doesn't say when [CQ0121].
- findings-B 135 L580 MINOR lost. Now: Don't just walk out of the job: a man who makes videos in the Republic says an employer's report that you ran away can get your card cancelled (Akmol Tube, April 2025) [CQ0097].
- findings-B 136 L589 MINOR lost. Now: - Each month, ask the employer to show you that your visa is live and your social insurance is paid. Tulok says a company can cancel your visa, or stop paying your social insurance so that you become illegal, without telling you (August 2026) [CQ0114, CQ0172].
- findings-B 141 L632 MINOR year. Now: and a man in Nilphamari who paid a deposit to a fake seller and told it in June 2025 (Channel 24) [VC0011].
- findings-B 144 L632 ERROR lost. Now: No woman speaks about Malta, and nobody on video lost a job there or was refused a visa.
- findings-B 149 L638 MINOR other. Now: **Living costs.** The man who runs Ranga Lifestyle, who reads a script and doesn't say he went, puts a shared room
- findings-B 151 L638 MINOR lost. Now: Kafyat ullah's video, in a scripted opening, says rent takes a big part of the pay for someone living alone in the main city areas [CQ0137].
- findings-B 153 L646 MINOR citation. Now: got his job about 2020 through a Nepali man who had worked under him in Dubai and had moved to Malta, and a Skype interview, with no agent (his channel Europe Update, May 2020) [CQ0152, CQ-new2].
- findings-B 156 L650 MINOR lost. Now: that had brought far more workers than they needed [CQ0151]. Ask the company directly how many it is hiring, and for what.
- findings-C 174 L759 ERROR kind. Now: Asked whether he would move to state housing, he said yes, but that he was staying free at his uncle's; they let him stay there and paid him EUR 210 a month [VH0013, NEW-C1].
- findings-C 184 L773 ERROR kind. Now: about two years before, she saw an elderly French couple, who she heard had waited seven hours, leave untreated (June 2024) [FQ0087, VH0012].
- findings-C 192 L839 ERROR other (and lost). Now: We found no video by anyone whose D1 visa was refused for good, anyone who lost money to an agency, anyone sent back or who went home, or anyone from the farms of Odemira.
- findings-C 250 L887 ERROR lost (and stronger). Now: Rakib, the apple picker above, who says he has vowed never again to work for an Asian-run firm, says such firms try to keep back days and tax: for example, paying 22 days for 24 worked and saying the rest comes next month. He says they pay a month's wage in the middle of the next month, so a worker who leaves has to work 14 or 15 days more; his Portuguese company pays full tax and social security 
- findings-C 257 L889 ERROR lost. Now: He worked 28 months without a day off, then bought a shop in April 2022 for about EUR 29,000: EUR 3,000 to 4,000 from his own savings, the rest from family and friends [YT0124, YT0127, YT0128].
- findings-C 160 L736 MINOR stronger. Now: the two who were refused gave a view on how many get it, and both think few do.
- findings-C 165 L738 MINOR stronger. Now: warns that people who do this and then can't get papers in France lose that job and can't go back to it (June 2024) [FQ0085].
- findings-C 166 L738 MINOR stronger. Now: In France, working without a work permit in your first three months there can bring an order to leave [FQ0143].
- findings-C 167 L746 MINOR other. Now: The rider numbers here come from a study of 1,004 delivery riders in 2025 [FQ0067].
- findings-C 175 L761 MINOR citation. Now: The street seller came in 2017, he said in August 2022 (interviewed by SR Selim reja) [FQ0077].
- findings-C 178 L761 MINOR citation. Now: Rakib Hasan was refused after about half a year (interviewed by Mahmudul Hassan, January 2026) [FQ0126].
- findings-C 180 L761 MINOR citation (and kind). Now: In January 2026 he had waited 14 to 15 months for the court, and he said people without papers, like him, work 12 to 13 hours for what others get for eight [FQ0127, FQ0129].
- findings-C 191 L839 MINOR other. Now: Mani Rahman, who speaks of rooms and riders, Raju Rabby, who came from another Schengen country and was applying for his card in Braga, and six women in one video from 2022, below [YT0072, VA0010, YT0083, VA0019, YT0124, YT0118, YT0028, YT0034, VA0032].
- findings-C 217 L865 MINOR other. Now: He made EUR 15 on his first day, on Bolt, on someone else's account that already got orders; at first he rode only four to five hours a day.
- findings-C 236 L873 MINOR other. Now: You live on EUR 475, the middle of the EUR 450 to 500 TecH SaimoN gives; Manaf puts it at EUR 450 [YT0048, YT0091].
- findings-D 266 L940 MINOR other. Now: Sohag Howlader, who owns a restaurant and guest house in Pattaya and has lived there about 20 years, says there never has been one
- findings-D 277 L1002 MINOR stronger. Now: Everything first-hand on video about work in Laos comes from one channel, Time to Travel Bangla,
- findings-D 283 L1004 MINOR other. Now: The presenter says that once, at Dhaka airport, he met a man travelling with a group from his village who said he had paid Tk 8.5 lakh and called Laos "a country in Europe" (he told it in July 2026, without a date) [SQ0040].
- findings-D 289 L1006 MINOR figure. Now: A man from Meherpur, four months in Laos, was due USD 460 for his month at this site, to be paid that day, with nothing for days without work [SQ0036, SQ0037].
- findings-D 292 L1015 MINOR kind. Now: At the filmed site, a Bangladeshi named Saddam had left with a month and a half's pay of 25 men: the presenter says one of the men told him, and the labour supplier says he heard it from the site's Chinese owner (August 2026) [SQ0038, NEW-D3].
- findings-D 300 L1021 MINOR kind. Now: At the filmed site, the labour supplier says, after a supplier ran off with the pay the owner hands over wages only if he pays them out in front of her and the men [SQ0075]
- findings-D 302 L1055 MINOR count. Now: three of a group stranded outside the embassy in Hanoi (Asian Television, January 2025); and four leaving from Ho Chi Minh City airport (filmed by Rahman TR, a passing traveller, October 2024)
- findings-D 304 L1055 MINOR citation. Now: among them the wood workers and welders cleared in 2026 [SQ0052, SQ0053].
- findings-D 305 L1057 ERROR count. Now: Five of the eight said what they were promised. Tanvir was told a work permit would come within a month of arriving on a three-month tourist visa, and Tk 40,000 a month [SQ0056, SQ0057]; all three men in Hanoi were told their broker would get them a residence card, one of them within a month [SQ0060, NEW-D1, SQ0074], and two of them were also told Tk 70,000 or Tk 70,000 to 80,000 a month [SQ0074, 
- findings-D 308 L1058 MINOR count. Now: (keep, if C1118 is assigned to the man two months in Vietnam; otherwise) The 4 who said paid Tk 3 lakh, Tk 3.5 lakh, about Tk 4 lakh and Tk 4.25 lakh, some of it on instalment loans [VG0007, SQ0055, SQ0063, VG0006].
- findings-D 309 L1058 MINOR kind. Now: Tanvir says other Bangladeshis there had paid Tk 3 to 4 lakh, and one man in his room Tk 5.5 lakh [VG0004].
- findings-D 310 L1059 MINOR other. Now: about what he had earned at home working for phone brands such as Oppo and Vivo [SQ0057, VG0005]
- findings-D 314 L1060 ERROR count. Now: Three of the men at Ho Chi Minh City airport in October 2024 said they had been held.
- findings-D 315 L1060 ERROR other. Now: One, about two months in Vietnam, said they were kept as if in a jail and not let out [SQ0107]; another, who had arrived on 30 September on a visa with two days left, said he got out with two others at two in the morning [SQ0108, SQ0067].
- findings-D 329 L1096 MINOR lost. Now: Nobody speaks who was refused a permit or changed employer, and no woman speaks; 13 women were cleared for Fiji in 2026 [IQ0062].
- findings-D 330 L1100 MINOR kind. Now: Only one man on video has a known cost: Hiron, the crane driver, went for Tk 6 lakh, Channel 24's report says (February 2024; he had gone by late 2023) [IQ0088].
- findings-D 344 L1119 MINOR kind. Now: Hiron, a crane driver from Netrokona, went to Fiji for Tk 6 lakh, Channel 24 reported in February 2024 [VF0001, IQ0088].
- findings-D 359 L1143 ERROR citation. Now: **When the contract ends.** Renewal is the company's job and costs you nothing [IQ0179].
- findings-E 450 L1370 ERROR seller. Now: Two others are by presenters who speak from no case of their own [RQ0124, RQ0128]. One of them, the presenter of Nazmul The Great, names agencies in his videos and in January 2026 advertised one agency's offer for Romania, asking other agencies to come to him for promotion [VE0015, VE0014]. The seventh is a student's own visit to the embassy in 2024 [VE0012].
- findings-E 457 L1374 ERROR lost. Now: The only person on video who gave his own pay from a Bulgarian job is Raju, a student, not on a work visa: EUR 800 to 850 a month from a year-round job, sometimes 900, working full time though his papers say half time (June 2025) [VE0013].
- findings-E 367 L1203 MINOR kind. Now: In October 2025 a Bangladeshi in Mauritius said on his channel Mauritius Bangla Explorer that no recruitment had opened and no circular was out, though viewers were writing to him that they were doing medicals and handing over their passports [VF0021].
- findings-E 400 L1233 MINOR figure. Now: One of the supermarket workers spends Rs 2,000 to 3,000 a month on food and Rs 5,000 to 6,000 in all [VF0019]; asked what they can send home a month, the two answered Tk 60,000 and Tk 65,000 [IQ0142].
- findings-E 404 L1247 MINOR figure. Now: who said they can send Tk 60,000 and Tk 65,000 a month (October 2025) [IQ0058, IQ0142].
- findings-E 413 L1292 MINOR seller. Now: Sharif Hossain, who says that people like him find one or two jobs there and bring people for them [IQ0202], calls them false (November 2026) [IQ0118], and says the biggest hypermarket there has no foreign workers at all [VF0028].
- findings-E 442 L1357 MINOR year. Now: took five to five and a half months to get the visa, about four of them waiting to face the embassy, and landed in May 2025 [VE0003].
- findings-E 443 L1359 MINOR stronger. Now: says (June 2026) that it is the most common kind, for six or nine months [RQ0124].
- findings-E 462 L1378 MINOR citation. Now: Tk 14 lakh, inside the range Raju gives for a work permit [RQ0109], and the Tk 2 lakh.
- findings-F 499 L1520 ERROR year. Now: **The visa is fake.** Two brothers in Barlekha took Tk 8.6 lakh in instalments to send Mission Lal Das to Romania; immigration at the Romanian airport found the visa false and sent him back, and he was home by March 2023 [VE0009, CF0001].
- findings-F 510 L1577 ERROR citation. Now: A forged visa can come with a real BMET clearance card [VD0001, CF0002]. In September
- findings-F 514 L1588 ERROR count. Now: **Who this rests on.** Five men and a group of riders in Serbia tell of their own work on video, 2024 to 2026: Taisir, a restaurant helper in Belgrade (Guru Europe Diary, June 2025) [BQ0035, VD0014]; Shariful Islam, who came with Taisir through the same supply company in 2025 and runs Guru Europe Diary [VD0032, CF0004]; Mohammad Farhad Mia from Habiganj, a warehouse worker (Saju in Europe, April 2
- findings-F 515 L1588 MINOR count. Now: (see 514)
- findings-F 516 L1588 MINOR lost. Now: Nobody on video who found no work tells of it himself, and no woman who works there, or anyone who came home, speaks.
- findings-F 524 L1594 ERROR stronger. Now: Of the people on video who said how long they waited after landing, four started within about a month: Taisir after a month (2025) [BQ0039], a group of three new Glovo riders after six days (they landed on 5 September 2024 and started on 11 September) [VD0008], Hossain Mumin from his arrival (2026) [CF0003], and a group of welders whom Shariful Islam met, and who he says started work seven days af
- findings-F 525 L1594 ERROR count. Now: (see 524)
- findings-F 538 L1601 ERROR citation. Now: He is paid 400 dinars an hour, about EUR 3.40 at our own rate of 117 dinars to a euro [BQ0042]. The shift is from 8 am to 8.30 pm [BQ0041].
- findings-F 547 L1613 ERROR other. Now: A Glovo rider in Serbia says a man who came with his group
- findings-F 480 L1499 MINOR stronger. Now: Emdadul Parvez, in Bucharest since about 2022, gives living costs there, with rents from his own first years (Parvez The European) [RQ0072, VE0006].
- findings-F 483 L1499 MINOR lost. Now: We found no woman on video, and no first-hand video from anyone who came under the law of April 2026, or from anyone who came home after working there.
- findings-F 492 L1507 MINOR stronger. Now: though he adds that not everyone gets even 4,000, once tax and health insurance are taken [VE0007].
- findings-F 494 L1509 MINOR kind. Now: A Bangladeshi in Romania who runs Dulal Vlogs says (April 2025), giving no source and not from his own pay: with an agency,
- findings-F 502 L1524 MINOR other. Now: Rafik's agency blamed those earlier runaways for the nine men's return [RQ0066]; Rafik says the agency's mistake was to send them without first making sure the company would take them [CF0005].
- findings-F 506 L1537 MINOR other. Now: The Probashi TV interviewer told Lutfor Rahman to get the numbers of men his agency had sent before (December 2026) [VE0011].
- findings-F 509 L1575 MINOR kind. Now: He gives no source, and names no one it happened to [BQ0007, BQ0009].
- findings-F 518 L1590 MINOR kind. Now: Tk 10 to 12 lakh, Ekhon TV reported of people stuck in Dhaka in September 2026 [BQ0005];
- findings-F 521 L1592 MINOR count. Now: Three men living there put the share of jobs with a labour-supply company at 97% or 99%: Saju, a factory worker (Saju in Europe, April 2026), the man who runs a page for Bangladeshis in Serbia (interviewed by Saju, May 2026), and Shariful Islam, who came in 2025 and runs Guru Europe Diary (November 2025) [CF0006, BQ0025, BQ0026, VD0032]. None of them counted; it is their impression [CF0006, BQ0025
- findings-F 529 L1598 MINOR stronger. Now: - **The basic, as one video maker gives it:** EUR 550 to 600 a month
- findings-F 536 L1600 MINOR other. Now: Many from his area sent for delivery or packing got other work, or no steady work, says Shahidul,
- findings-F 563 L1673 MINOR lost. Now: Nobody who found no work speaks, no woman, and nobody who worked for a supply company.
- findings-F 571 L1678 MINOR stronger. Now: Siam's company, a big company in Bitola, gave both [BQ0088, BQ0090].
- findings-G 599 L1809 ERROR count. Now: What we know first-hand from video about the war comes from five men, and from a widow who tells what her husband told her: Rajon Hossain, an electrician in the group of 30 who flew in May 2026 (Kalbela News, September 2026) [XQ0042, VB0023]; a man sent through SRM Overseas who came home in late 2025 (Jamuna TV, December 2025) [XQ0056, VB0027]; Mohon Miaji, an electrician who joined the army in Ja
- findings-G 604 L1813 ERROR other. Now: Another of the group, Adnan from Narayanganj, had no SIM card or internet to translate them either, Bonik Barta reported in August 2026, when he was in a hospital in Moscow [XQ0010].
- findings-G 650 L1905 ERROR stronger. Now: Miaji says soldiers are due 15 to 17 days' leave every six months [VB0031], but that commanders know foreigners run away and rarely give it; he got his because his commander was new [VB0033], and he told Prothom Alo
- findings-G 656 L1927 ERROR other. Now: Alamin, a Bangladeshi packer in Belarus, and his friend Jihan were filmed together by the channel Mr. Darshonik in December 2024, and one of them, the video doesn't show which, says he had just met a man who spent Tk 50 lakh trying to cross, has no papers now and can't go home [XQ0196].
- findings-G 577 L1717 MINOR stronger. Now: Everything we know first-hand about Croatia comes from two men on video, and neither stayed: both moved on within two months, one to Italy and one to Spain [VD0017, VD0019].
- findings-G 578 L1717 MINOR figure. Now: Swapan from Brahmanbaria flew there in a group of 46 men sent by brokers,
- findings-G 587 L1717 MINOR citation. Now: For what happens to people who go on without a visa, see "Irregular routes, and where an irregular stay ends" in the Italy guide.
- findings-G 594 L1794 MINOR citation. Now: - Once a man has signed, getting him out is very hard [XQ0083].
- findings-G 595 L1794 MINOR stronger. Now: Foreign Ministry officials hinted to BBC News Bangla in March 2026 that there is very little chance before the contract ends [XQ0083].
- findings-G 600 L1809 MINOR count. Now: (no doc change)
- findings-G 613 L1815 MINOR other. Now: Army adverts kept appearing on HeadHunter, Russia's job app, and he got in touch with a woman recruiter there [VB0030].
- findings-G 620 L1833 MINOR year. Now: said in February 2025 that agencies had advertised for several months [XQ0084];
- findings-G 621 L1834 MINOR year. Now: BBC News Bangla found three men sent that way, the papers signed about a year before its March 2026 report, who ended up in the war,
- findings-G 628 L1851 MINOR other. Now: **Pay, as people on video give it.** None of these is a payslip, and none is the speaker's own pay; the sewing worker on Garments Live gives only his piece rate, RUB 22 to 26 a pair of shorts [XQ0105].
- findings-G 670 L1964 MINOR citation. Now: **59 men sent there are being brought home this month [XQ0139, XQ0202].** They say they were held, not paid in full, and some were beaten [XQ0201, XQ0134, XQ0137].
- findings-G 674 L1966 MINOR year. Now: By November 2025 157 had gone,

### Round 2 items

- 1. ERROR: Republic work-permit "Living" bullet is a worked sum of our own, on mixed bases
- 2. MINOR: student "Loan" bullet keeps a sum of our own, and its Tk 15 lakh is uncited in the line
- 3. MINOR: "Pay at most" says more than the sources
- 4. MINOR: Sohel Hasan "had left by August 2026" has no supporting citation
- 5. MINOR: north broker price drops "at least"
- 6. MINOR: new instruction in the north has no "how", and it relies on the party the source warns about
- 7. MINOR: Malta list uses "above" as a cross-reference
- 8. MINOR: "No woman speaks about Malta" can't be checked from the transcripts
- 9. MINOR: France "Against a loan" drops "before costs" from the riders' average
- MINOR 1. Raju Rabby's route is inferred, not said (Portugal, line 855)
- MINOR 2. The Portugal "Pay" item overstates Raju Rabby and leaves the 15 days unattributed (line 891)
- MINOR 3. "One of the men told him" is stronger than the presenter's words (Laos, line 1035)
- ERROR 4. The Laos "Pay" item gives a range nobody said and doesn't label the seller (line 1029)
- MINOR 5. The Laos "Price" item gives one man's word as fact (line 1028)
- MINOR 6. "The men in Hanoi nearly three" spreads one man's wait to all three (Vietnam, line 1077)
- MINOR 7. "Working for phone brands" is stronger than "phone sector" (Vietnam, line 1079)
- MINOR 8. A clearance is not a work permit (Vietnam, line 1075)
- MINOR 9. "He had gone by late 2023" is our own inference and has no citation (Fiji, line 1120)
- MINOR 10. The Fiji "Price" item says "paid", against the fix made elsewhere (line 1134)
- MINOR 11. The Fiji "If it ends early" item goes beyond IQ0091 and is missing citations (line 1137)
- ERROR 1: Bulgaria sum, "come on top" is uncited and our own assumption
- ERROR 2: Romania sum, "come on top" is uncited and our own assumption
- MINOR 1: Mauritius sum, the Rs 3,000 deduction has no speaker, and the speaker is given by channel name
- MINOR 2: Bulgaria, "the most common kind" is stronger than the source
- MINOR 3: Bulgaria, "four of the seven videos" no longer holds
- MINOR 4: Bulgaria, Tuhin's time is to the visa only, beside Raju's "in all"
- MINOR 5: Romania sum, the EUR 120 consular fee is due each time, not only for a first permit
- MINOR 6: Romania, vague cross-reference "The man above"
- MINOR 7: Romania, cross-reference ends in "above"
- ERROR 1: the EUR 300 is given as fact, but it is a complaint passed on to Saju (Serbia "What goes into the sum", Price)
- ERROR 2: the warehouse paragraph keeps our own sum and an uncited rate (Serbia pay, warehouse worker)
- MINOR 3: the two-to-three-month wait has no speaker (Serbia "What goes into the sum", Wait)
- MINOR 4: the food figure has no speaker (North Macedonia "What goes into the sum", Food)
- MINOR 5: hand counts in "When work starts" are not in counts.tsv
- ERROR 1: power of attorney attributed to "the same man"
- MINOR 1-2: "who says brokers made him sign" is not in the cited fact
- MINOR 3: Adnan "another of the group" is stronger than the source
- MINOR 4: Beacon, "the papers signed about a year before" mislabels the date
- MINOR 5: Russia Price merges four accounts into a range nobody said, and "the people here" is vague
- MINOR 6: Russia, the war-risk line was dropped
- MINOR 7: Miaji leave, the timestamp on VB0031 is wrong (facts change only)
- MINOR 8: Belarus Price says "above" and merges the presenters' figures
- MINOR 9: Belarus "What is left" gives the host's sum without what it leaves out, and the list has no pay
- MINOR 10: Mongolia "this month" has no date
- MINOR 11: Mongolia Pay, "with room and food" is not in XQ0134
- MINOR 12: Mongolia "How long" lost how long the 59 were there
