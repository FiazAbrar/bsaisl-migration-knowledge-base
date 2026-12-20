# Measurement, batch E: countries/kuwait and global/jobs

An independent measurement made after the full check. Nothing was fixed and no guide file was edited. No paid API was used.

## How the sample was drawn

- A sentence counts as changed if it is in doc.md but not word for word in the pass folder's doc-before.md. Sentences are split the same way as in sample_six.py.
- The draw is uniform, with no weights. The seed is random.seed(20261221 + index), counting from 0: kuwait 20261221, jobs 20261222.
- Kuwait has 84 changed sentences and 17 were drawn. Jobs has 613 changed sentences and 60 were drawn.
- Five subagent checkers did the reading. For each sentence they ran `facts.py cited` on its line, read the transcript at the cited second, and looked at claims.csv, counts.tsv and people-aliases.csv. They compared the area around the sentence with doc-before.md.
- Every transcript needed was found.
- The verdicts follow check.md: ERROR, MINOR (wording or precision only), or OK.

| Guide | Changed | Drawn | OK | MINOR | ERROR | Error rate |
|---|---|---|---|---|---|---|
| countries/kuwait | 84 | 17 | 11 | 6 | 0 | 0% (0/17) |
| global/jobs | 613 | 60 | 42 | 14 | 4 | 6.7% (4/60) |
| Total | 697 | 77 | 53 | 20 | 4 | 5.2% (4/77) |

Neither guide shows the 1% target being met:
- Jobs: 4 errors in 60 gives about 1.8% to 16% (95% Clopper-Pearson).
- Kuwait: 0 errors in 17 gives an upper bound of about 20%, so the sample is too small to show 1%.

Patterns in the jobs errors:
- An upload year given as the year of travel (J54).
- A speaker's forecast told as something he was told (J48).
- One person's line stated as fact for "others" or "some" (J55).
- A seller not named at the first use of his words, with a rule taken from his transcript alone (J35).

Item ids: K01 to K17 are kuwait items, and J01 to J60 are jobs items. Both are in line order within each guide.

## countries/kuwait

84 changed or new sentences; 17 drawn uniformly (seed 20261221). Result: 11 OK, 6 MINOR, 0 ERROR, 0 can't check. Error rate 0/17.

Every transcript needed was in countries/kuwait/sources/. Counts were recounted from claims.csv by distinct person id, with the Ismail alias merged. kw-told is 17. kw-cleaners-pay is 9. The others in the section are 7 on KD 75, 4 newcomers and 4 channels.

OK: K01 (16-hour work, LeesMO3Yy0c 2:21–2:57), K03, K05, K06, K07, K08, K09, K10, K13, K14 (a heading), K15.

### Minor

- **K02**, line 164, the restaurant helper: "leave only for serious illness".
  - Evidence: iFeITDd04PE 2:42 "ছুটি নাই" and 2:56 "বেশি গুরুতর অসুস্থ হইলে". At 1:56 he also gives "প্রতি বছরে এক মাস", a month a year.
  - Better: "no weekly day off, and sick leave only when seriously ill (he mentions a month's leave a year)". The same wording was in doc-before.
- **K04**, line 222: "a welder, a security guard and a tradesman who came on house visas".
  - Problem: this can be read as the welder also coming on a house visa. He came through a training centre and an agency (cqnatKcE7ms 1:02–1:25).
  - Better: "a welder, a security guard and a tradesman (these last two on house visas)".
- **K11**, line 240: "Monir Mirza Eid spoke to all four as still without one".
  - Problem: he speaks to the group in the plural at 6:23–6:46 (OjvF0RLPM9s), before Rakibul is introduced at 7:24.
  - Better: "spoke to the group as still without one".
- **K12**, line 268: "AC technician ... KD 200-250 or more".
  - Evidence: 4a7BsFO2j3M 4:07 "200 থেকে 250 300 প্লাস".
  - Better: "KD 200-250, up to 300 or more".
- **K16**, line 290: "nothing protects him".
  - Evidence: zTeMfThCSWw 4:38–4:43 "গ্যারান্টি নাই ... যেকোনো মুহূর্তে সফর".
  - Better: "If police catch him working outside, he says, there is no guarantee: he can be sent home at any moment."
- **K17**, line 1783: the Embassy's success is stated as plain fact, and the whole account is the Embassy's own (qXX_O0F1LJo 0:17, 1:55–2:16).
  - Better: "In this one case, as the Embassy tells it, its call got the late pay paid...".

## global/jobs

613 changed or new sentences, 60 drawn uniformly (seed 20261222). Result: 42 OK, 14 MINOR, 4 ERROR, 0 can't check. Error rate 4/60.

The checker for part 4 also found that claims.csv C0528 has kind `heard`, which should be `opinion`. It found two Jordan women filed under a second, untagged id; this does not change the count.

### Part 1

Part 1, J01 to J15: 11 OK, 4 MINOR, 0 ERROR. tools/video_counts.py: "All 301 count phrases match".

OK: J01, J02 (7 working, recounted), J03 (4 with no work, recounted), J04, J05, J06, J07, J08, J09, J12, J13, J14.
- J07: the "advertises visas" label was dropped. claims.csv records that no words showing an offer were saved.

- **J10 MINOR.** "Fatima and Sabina had left on good terms". Neither source says how they left (uc9imWpdn30 0:46, 0:56). The name is spelled "Arju" here but "Arzu" in the Saudi guide.
  - Better: "Fatima and Sabina had good houses and came home".
- **J11 MINOR (borderline).** "Tk 10,000 for her passport and Tk 60,000 to a neighbour broker (2019)".
  - In 0gtnDuUrjBA the Tk 10,000 is ITV's narration. Only the Tk 60,000 is in her own words.
  - 2019 is the year of the report. The year she went is not given.
  - Better: "Tk 60,000 to a neighbour broker, after Tk 10,000 for her passport, ITV reported (September 2019)".
- **J15 MINOR.** "real work for the sponsor's household". Nurul Islam is a building's haris (guard or caretaker) who rents out the owner's rooms (fKp-kmO51r4 1:16-1:25).
  - Better: "All 3 had real work for their sponsor."

### Part 2

Part 2, J16 to J30: 11 OK, 4 MINOR, 0 ERROR.

OK: J16, J17, J18, J20, J21, J22 (count of 3 recounted), J23, J24, J26, J28, J29.
- J24: the "channel advertises Saudi visas" label was dropped. claims.csv agrees with the drop: gain = views, with no seller evidence saved.
- Next to J16, outside the sampled sentence (not counted): doc-before's line "ask for a test date in writing" is gone.

- **J19 MINOR.** The Tk equivalents "(Tk 38,000)" and "(Tk 21,000)" from doc-before were dropped.
  - Better: "…at most about S$390 (Tk 38,000) … or S$218 (Tk 21,000) without…".
- **J25 MINOR.** The host gives the pay three ways in jmC1E32Vte8: SR 600-700 (0:17), SR 500-600 (0:35) and SR 600 (1:26).
  - Better: "found SR 600 (the host also says SR 500 to 700 in the same video)".
- **J27 MINOR.** The source says "often" (JFmmQi83PSs 4:13), not "many suppliers". "From there" was dropped.
  - Better: "The presenter of Rittik In KSA, who lives there, says supply companies often hold back one or two months' pay (March 2025)."
- **J30 MINOR.** The KD 98 is what Ismail was paid when he came (LeesMO3Yy0c 1:23-1:27), so "gets" overstates it.
  - Better: "Ismail, who came in 2024, was paid KD 98 for 10 hours a day in a government office".

### Part 3

Part 3, J31 to J45: 12 OK, 2 MINOR, 1 ERROR. Count sentences were recounted with tools/video_counts.py and the aliases file, and match the doc: shop-employ 5, sariders 3, crash 1, month 1, rooms 7, 5 and 2.

OK: J31, J32, J33, J34, J36, J38, J39, J40, J41, J42, J43, J44.
- J32/33: VA0018's saved quote is about overtime. Farhan's direct hire is at 5:00 in the same video.

- **J35 ERROR, seller not named and a rule from a seller's transcript alone.** Line 461: "A licence from another Gulf country lets you go straight to the test, says a house driver on Johirul Network (August 2025) [JL0129]."
  - claims.csv marks him gain=sells. The saved words are at B0HP0wYs0GI 5:23-5:41: "আপনি আমার মাধ্যমে আপনার পাসপোর্টটা আমাকে দিবেন ... আমার মতো যারা এই দালালি করবে" (you give your passport to me, through me ... people like me who do this broker work).
  - This is his first mention, and the label appears only at line 467.
  - The rule rests on his kind=`heard` claim at 2:18. The Qatar guide has an independent source for it [QM0011].
  - Correct: "A licence from another Gulf (GCC) country lets you go straight to the test (Qatar guide, If you go as a driver); the house driver on Johirul Network, who passes house-driver visas on himself, says the same (August 2025) [JL0129, VC0041]."
- **J37 MINOR.** "people with real visas have been stopped".
  - The Other destinations guide says people "with Serbian visas couldn't leave" [BQ0004, BQ0005]. It never says the visas were real.
  - Better: "people holding Serbian visas have been kept from leaving without clearance".
- **J45 MINOR.** "4 to 6 men to a room" for 5 men.
  - The "six" rests on WK0168, which isn't cited.
  - "Filmed their own" is loose: one man was filmed by his uncle, and Russell filmed a camp he doesn't live in.
  - Better: add WK0168, and write "Of the 7 men whose own room or camp rooms were filmed".

### Part 4

Part 4, J46 to J60: 8 OK, 4 MINOR, 3 ERROR.

OK: J47, J49, J51, J52, J53, J56, J58, J60.
- J56: the count of 4 Jordan women was recounted from claims.csv. Two of the women also have a second, untagged id (khadija-gazipur-jordan, ekattor-boesl-woman-15yrs).

### Errors

- **J48 ERROR, kind wrong.** Line 744: "After the third month, food and room are your own, about Tk 20,000 to 25,000 a month, he was told [JL0152]."
  - Evidence: yt-DllMVUHSKPg 4:15-4:22: "আমি উনার সাথে কথা বললাম যে, তিন মাস না, ও ছয় মাস আপনাকে লাইসেন্স নিয়ে দিতে পারবে না, তো তিন মাস পরে ... বলবে যে এগুলা আপনার। প্রতি মাসে লাগবে আপনার ২০-২৫ হাজার টাকা" (I told him, he can't get you the licence even in six months; after three months he'll say these costs are yours; you'll need Tk 20-25 thousand a month).
  - The house driver is giving his own forecast. He was not told this. claims.csv C0528 has kind `heard`; it should be `opinion`.
  - Correct: "After the third month the broker will say food and room are your own, and that costs about Tk 20,000 to 25,000 a month, the same house driver warns [JL0152]."
- **J54 ERROR, wrong year.** Line 768: "Tk 5 lakh in 2021, a street cleaner".
  - Evidence: yt-jmC1E32Vte8 0:31 "পাঁচ লাখ টাকা" (five lakh taka), and no year of travel is given. 2021 is the upload year (December 2021). The doc's own line 264 says "year of travel not given".
  - Correct: "Tk 5 lakh, a street cleaner (told in December 2021, year of travel not given)".
- **J55 ERROR, claim stronger than the source and speaker lost.** Line 805: "Others are worked day and night at first, and some brokers promise a company and give you camels."
  - The first half is one herder's line, Shamsuddin of Habiganj (The maskara ltd, January 2024): a newcomer is worked into the night for his first three months, until his iqama is made [Saudi guide YT0033, YT0034]. The sentence states it as fact.
  - "Some brokers ... camels" rests on one case, the Channel Satkahon man.
  - Correct: "Shamsuddin says a newcomer is worked all day and into the night for his first three months, until his iqama is made, and the Channel Satkahon man found camels and dogs where he was promised a company."

### Minor

- **J46 MINOR.** Line 699: "a small sponsor of 15 or 16 men".
  - Evidence: yt-8W6Luo17eV0 7:40-7:48. It was the room that was small and broken-down, not the sponsor.
  - Better: "with his earlier sponsor, who had 15 or 16 men and gave them a small, broken-down room".
- **J50 MINOR.** Line 757: "Tk 10 lakh in 2014, tested".
  - Evidence: yt-GPbBsBzL8I0 1:39. 2014 is the year of his test.
  - Better: "Tk 10 lakh, for a worker tested in 2014 (Hello Visa BD, September 2023)".
- **J57 MINOR.** Line 829: "A broker gives no proof of your cash".
  - Evidence: yt-vQX4vFwGR34 1:43-1:45 goes on: some give a bank cheque, or hand the money over in front of respected people. The qualifier was dropped. doc-before had the same wording.
- **J59 MINOR.** Line 851: "JD 10, then 20, then 35".
  - Evidence: yt-p7zWfIQLrHE 1:52-2:16. After that he got JD 35 a week for two or three more weeks, which is how the total reaches JD 110-115. He also says JD 35 each was taken for room and food.
  - Better: "JD 10, then 20, then 35 a week for two or three weeks".

## The drawn sentences

countries/kuwait: 84 changed; drew 17, seed 20261221

E-kuwait-01 (line 163, under "What the job pays"): He has asked for 16-hour work for years and can't get it while his contract is tied to the office he cleans; some companies give it, he says [WK0007, WK0028].

E-kuwait-02 (line 164, under "What the job pays"): - **Restaurant helper, six months there in 2024:** KD 140 and food, for 12 to 13 hours with no day off, and leave only for serious illness (Monir Mirza Eid, November 2024) [WK0009, WK0023, WK0008, WK0010, WK0029].

E-kuwait-03 (line 164, under "What the job pays"): A cook who knows all the work gets KD 350 to 400 for 11 hours, he says [WK0011, WK0012].

E-kuwait-04 (line 222, under "What people who went say"): We counted 17 people who told their own story of work in Kuwait on video, 2023 to 2026: 11 men and a woman who clean, a restaurant helper, a welder, a security guard and a tradesman who came on house visas, and a shop salesman [YT0043, VK0001, YT0045, YT0087, VK0009, WK0001, YT0018, YT0023, YT0025, VK0016, WK0005, VK0020, WK0009, WK0013, VK0023, VK0028, VK0034].

E-kuwait-05 (line 222, under "What people who went say"): So this shows what can happen and how, not how often.

E-kuwait-06 (line 231, under "What people who went say"): - on BD Jahangir Vlog, Abdul Hakim, a hospital cleaner there since 2023 (August 2025), and a cleaner from Sarail there since early 2024 (April 2026) [YT0087, VK0009];

E-kuwait-07 (line 238, under "What people who went say"): - **Pay:** 9 of the 11 gave their own pay.

E-kuwait-08 (line 238, under "What people who went say"): The cleaner from Sarail gets KD 95 for nine hours and pays his own food and room, KD 40 to 50 a month [VK0009, VK0010, VK0011]; Ismail gets KD 98 for ten hours [WK0005].

E-kuwait-09 (line 239, under "What people who went say"): The one from Gafargaon first says he was told KD 90 [VK0042]; later he says the broker in Dhaka spoke of about KD 120 and he then heard KD 90 [VK0014, VK0015].

E-kuwait-10 (line 239, under "What people who went say"): Two of them get KD 75, and after three months had been paid KD 39 and KD 36 in all [YT0107, YT0024, YT0021].

E-kuwait-11 (line 240, under "What people who went say"): - **Residence card:** Sohan still had none more than three months after arriving, and Monir Mirza Eid spoke to all four as still without one [YT0026, VK0039].

E-kuwait-12 (line 268, under "What people who went say"): - AC technician: KD 150-160; KD 200-250 or more [YT0117];

E-kuwait-13 (line 278, under "What people who went say"): When the contract ends, staying on with the company costs KD 350, it is said in the interview with Alamin and Riyad (June 2024) [YT0008].

E-kuwait-14 (line 280, under "What people who went say"): **Two cases, at both ends**

E-kuwait-15 (line 282, under "What people who went say"): - **Goes badly:** a cleaner who came in 2025 paid Tk 8 lakh through a broker who promised KD 120 for eight hours; he gets KD 75, and in three months had been paid KD 39 in all (Monir Mirza Eid, November 2025) [YT0018, YT0019, YT0020, YT0107, YT0021].

E-kuwait-16 (line 290, under "What people who went say"): If caught working outside, he says, nothing protects him [YT0040].

E-kuwait-17 (line 1783, under "Before you are deported: wages and belongings"): In this one case, the Embassy's call got the late pay paid, and the strike and the group complaint at the police station ended in the deportation centre [WK0018, WK0021].

global/jobs: 613 changed; drew 60, seed 20261222

E-jobs-01 (line 24, under "Loading and unloading in Saudi Arabia (load-unload visa)"): Some real companies use the name too, says the man who runs the channel Rittik In KSA from there (December 2025) [JL0005].

E-jobs-02 (line 30, under "What happens to people on a load-unload visa"): - **Working, 7 of the 21:** at a petrol pump (12 hours a day, SR 1,100 a month) [JL0006], in a shop [JL0007], as a cleaner [JL0008], at a McDonald's [JL0034], in a job found after two months [JL0012], at a company his sponsorship (kafala) had moved to, which he wants to leave [ZJ0006], and loading cargo (a loader interviewed by the channel Fruit World Bost, April 2025) [JL0009].

E-jobs-03 (line 32, under "What happens to people on a load-unload visa"): - **No work when they wrote, 4 of the 21:** one with no iqama and no work [JL0011], one sitting six months [JL0010], one told he would be made a driver [JL0023], and an electrician whose sponsor gives him none [JL0025].

E-jobs-04 (line 39, under "What happens to people on a load-unload visa"): - **The man who found a job after two months** runs the channel Pordeshe Ami.

E-jobs-05 (line 42, under "What happens to people on a load-unload visa"): **What people who went found.** The counts are in the list above.

E-jobs-06 (line 42, under "What happens to people on a load-unload visa"): We found nobody who said a real company had hired him for loading; 2 of the 21 had moved their sponsorship to a company after arriving, and both asked how to leave it [ZJ0005, ZJ0006].

E-jobs-07 (line 50, under "What a load-unload visa costs, and who takes the money"): - Labour suppliers hire men out to other firms for more than they pay them, says the same man (August 2024): SR 2,000 to 2,500 charged [JL0055] and SR 800 to 1,200 paid [JL0054].

E-jobs-08 (line 57, under "Is it a company, a supplier or a private person?"): Companies don't hire straight from Bangladesh at SR 2,500 or 3,000, he says [JL0060].

E-jobs-09 (line 71, under "What to ask before paying for a load-unload visa"): That is wrong: working for anyone but your sponsor without a permit or transfer is illegal even with a valid iqama (Saudi Arabia guide, What ties you to the employer).

E-jobs-10 (line 121, under "Women in private homes in Saudi Arabia"): **What people who went found.** We found 22 women on video who told their own story of a Saudi house; all are listed in the Saudi Arabia guide (Saudi Arabia guide, What women who went found). 4 were still at work when they spoke, Arju, Zharna, Shopna (14 months in, June 2024) and Sanjida (in a teacher's home, September 2024), and Fatima and Sabina had left on good terms; Sabina, who had worked two stints with no trouble, is in the Saudi Arabia guide (BBC Bangla, November 2019) [JH0001, JH0008, VB0009, VB0010, JH0007].

E-jobs-11 (line 121, under "Women in private homes in Saudi Arabia"): Only Nuri Begum of Narsingdi said what it cost her to go: Tk 10,000 for her passport and Tk 60,000 to a neighbour broker (2019) [QA0001, VB0007].

E-jobs-12 (line 144, under "Men on the household visa (amel manzil, আমেল মঞ্জিল)"): The 19-year-old works for his sponsor from 7 to 4 (2021) [JH0034].

E-jobs-13 (line 150, under "Men on the household visa (amel manzil, আমেল মঞ্জিল)"): The technician who runs Basic Bangla Tech, and invites viewers' WhatsApp messages, says new household workers ask him about sponsors who won't make the iqama or show them a cost of SR 8,000 to 10,000; he doesn't explain the cost (February 2026) [JH0052].

E-jobs-14 (line 150, under "Men on the household visa (amel manzil, আমেল মঞ্জিল)"): The rule says otherwise: if you have no iqama after 30 days, the ministry can move you without the sponsor's consent (Saudi Arabia guide, Domestic worker to another household).

E-jobs-15 (line 154, under "Men on the household visa (amel manzil, আমেল মঞ্জিল)"): All 3 had real work for the sponsor's household. 2 of the 3 gave their pay, SR 1,500 each in 2021, Bilal's through his friend [JH0035, JH0038], and 1 gave his price, Tk 4.2 lakh in 2020 [JH0032].

E-jobs-16 (line 174, under "Building work in Singapore"): In Nuruzzaman's view the sub-centres still open live off fines on people who fail [JX0002], and his advice is to wait, perhaps six months, for a place at a main centre rather than enrol at a sub-centre [QB0005].

E-jobs-17 (line 181, under "Building work in Singapore"): The same steel fixer came on a "PCM" (plant work) permit and his company had him tested after 16 months [JS0014, JS0015], in painting [VC0046].

E-jobs-18 (line 186, under "Building work in Singapore"): - **Untested:** the steel fixer paid Tk 9.5 lakh in about 2023 (interviewed by TasiN joy, May 2025) [JS0002], and a 20-year-old from Rajbari, 21 days in Singapore, Tk 10 lakh in 2024 (interviewed by Younus Ahmed Sami, August 2024) [JS0001].

E-jobs-19 (line 196, under "Building work in Singapore"): From S$18 a day that leaves at most about S$390 with two hours' overtime every day, or S$218 without, if no rent is taken [JS0022, JS0023, JS0026].

E-jobs-20 (line 196, under "Building work in Singapore"): Ripon, a shipyard worker 14 years in Singapore, paid nearly S$200 a month for his dormitory in October 2024 [WK0161].

E-jobs-21 (line 252, under "A building worker's day in the Gulf"): Nobody manages all 30, he says, so most get AED 1,300 to 1,400 [WK0219].

E-jobs-22 (line 264, under "Cleaning work in Saudi Arabia"): **Price.** Three cleaners gave what they paid: the man who runs Bp Shojib Khan, Tk 5.5 lakh for a municipality visa in May 2018 (July 2024); a street cleaner, Tk 5 lakh (interviewed by Saudi vs Bangla vlog, December 2021, year of travel not given); and Tajmul Islam, a new cleaner at the Makkah mosque, Tk 4.7 lakh in 2022 (interviewed by Imrul Activity, December 2022) [JB0011, JB0001, JB0054].

E-jobs-23 (line 270, under "Cleaning work in Saudi Arabia"): - **Offices:** SR 800 to 1,200 for eight hours, says the man who runs Somrat Official (December 2025), who was cleaning outdoors himself in July 2023 [JB0040, JB0041, QB0006].

E-jobs-24 (line 272, under "Cleaning work in Saudi Arabia"): - **Streets, for the municipality itself:** the man who runs Bp Shojib Khan, on this visa since May 2018, got SR 1,100 basic for eight hours, food his own [JB0011, JB0013].

E-jobs-25 (line 272, under "Cleaning work in Saudi Arabia"): A street cleaner on what his interviewer calls a city corporation visa, filmed in December 2021, found SR 600; the broker had told him Tk 60,000 to 70,000 a month [JB0002, JB0003].

E-jobs-26 (line 274, under "Cleaning work in Saudi Arabia"): - **The Makkah mosque:** Emon from Brahmanbaria, a cleaner there one year, gets SR 400 for eight hours, with food and room (interviewed by Raihan Blog636, October 2025) [JB0058].

E-jobs-27 (line 283, under "Cleaning work in Saudi Arabia"): The presenter of Rittik In KSA says many labour suppliers hold back one or two months (March 2025) [JB0069].

E-jobs-28 (line 287, under "Cleaning work in Saudi Arabia"): - A Makkah cleaner interviewed by a visa seller (SOHI VISA, February 2024) says tips are SR 20 to 50 a day, sometimes 100 or 150 [JB0061].

E-jobs-29 (line 299, under "Cleaning work in Saudi Arabia"): If not, Rony's food cost him SR 400 to 600 a month [JB0008].

E-jobs-30 (line 319, under "Cleaning in Kuwait and Qatar"): Ismail, who came in 2024, gets KD 98 for 10 hours a day in a government office (NK Ismail Vlogs, November 2026) [WK0028].

E-jobs-31 (line 333, under "Cleaning in Kuwait and Qatar"): **Qatar.** A Nepali cleaner on the Doha metro had QR 1,200 basic and two hours' overtime a day, with food, transport and laundry from the company (Gulf2Europe Consultantcy, May 2023) [WK0099, WK0100], above the QR 1,000 legal minimum (Qatar guide, What the job pays, and how workers live).

E-jobs-32 (line 345, under "Warehouse, packing and shop-floor work in Saudi Arabia"): Of the 5 shop and pump workers on video who said who employs them, 3 came through a labour supplier: a man 20 days into a Panda shop (interviewed by Sahaban bangla vlog, June 2025) [JW0005, VA0012], a Bangladeshi rider for Noon, the online shop (interviewed by Saudi Info BD Masud, June 2026) [VA0017], and Sujon, at an Al Drees petrol pump (Mamun On The Go-Bangla, December 2021) [VA0020, QC0001].

E-jobs-33 (line 345, under "Warehouse, packing and shop-floor work in Saudi Arabia"): The other two were hired directly: Farhan Labhi by Al Drees itself for its pumps [VA0018], and a petrol pump manager from Lohagara, Chattogram, whose shop does all its men's visas itself (March 2025) [QC0007].

E-jobs-34 (line 397, under "Security guard"): He says Transguard asks people from Bangladesh for SSC or HSC and a height of 5 ft 6 in [VA0038].

E-jobs-35 (line 461, under "Driving in Qatar"): A licence from another Gulf country lets you go straight to the test, says a house driver on Johirul Network (August 2025) [JL0129].

E-jobs-36 (line 493, under "Delivery riders: which countries, and what it costs"): - **Serbia:** 21, 0, 3, 4, 1, 0, then 73 and 175 [WK0173].

E-jobs-37 (line 511, under "Delivery riders: which countries, and what it costs"): **Serbia: the counts jumped in November and December.** The ministry's approval is needed for each person, and people with real visas have been stopped (Other destinations guide, Serbia, Is it open, and how people go).

E-jobs-38 (line 558, under "Riding for a food app: targets, fines and crashes in Saudi Arabia and the UAE"): - 1 of the 3, Lavlo, gave what a month brings at his own company: SR 2,100 to 2,400 for 450 orders in 2026, varying by man, down from SR 3,000 when he began [WK0059, WK0060].

E-jobs-39 (line 560, under "Riding for a food app: targets, fines and crashes in Saudi Arabia and the UAE"): - 1 of the 3, Lavlo, told of crashes of his own [WK0063].

E-jobs-40 (line 602, under "Working in the Maldives"): What others say a company pays:

E-jobs-41 (line 609, under "Working in the Maldives"): - Government job orders show less: USD 250 to 300 for labourers and USD 325 to 350 for trades (Maldives guide, Step 1: Find a real job).

E-jobs-42 (line 616, under "Working in the Maldives"): Most people's pay is set in dollars but paid in rufiyaa at 15.42, and buying a dollar back costs MVR 18 to 20, said Ariful Islam, a Bangladeshi businessman there, to BanglaVision News in September 2026 [JV0050, JV0051].

E-jobs-43 (line 683, under "What Nepalis and Indians pay for the same work"): Bangladeshis' pay was lower, partly because it was earlier, but in dollars a Bangladeshi paid about three times as much to reach Saudi Arabia (our rough sum).

E-jobs-44 (line 697, under "The room and the food"): Suman, the Nepali guard in the UAE, says food cooked for a thousand or two thousand men isn't good [WK0098].

E-jobs-45 (line 699, under "The room and the food"): **What people who went found.** Of the 7 men who filmed their own room or a camp's rooms, 5 showed four to six men to a room [WK0167, WK0091, WK0017, WK0109, WK0155], and 2 showed fewer: three men in a plantation house in Malaysia in 2022 and a house driver alone in a tiny room in Saudi Arabia in 2022 [WK0254, WK0147].

E-jobs-46 (line 699, under "The room and the food"): The one who had lived both ways had the worse room with a small sponsor of 15 or 16 men, not the big company [WK0020].

E-jobs-47 (line 722, under "If the pay doesn't come: three cases that ended well and one that didn't"): In Kuwait strikes and protests are illegal and can lead to arrest, prison and deportation (Kuwait guide, Strikes and protests).

E-jobs-48 (line 744, under "How long until you get your money back"): After the third month, food and room are your own, about Tk 20,000 to 25,000 a month, he was told [JL0152].

E-jobs-49 (line 750, under "How long until you get your money back"): - **Pay:** Nahid, KD 150 a month for two shifts, 16 hours a day, though he first said eight hours [JL0101, VC0040].

E-jobs-50 (line 757, under "How long until you get your money back"): - **Price:** Tk 9.5 lakh in all, about 2023, for the steel fixer, who came without the skills test [JS0002] and then had S$1,500 taken from his pay for the test in Singapore [JS0016]; Tk 10 lakh in 2024, untested, for the man from Rajbari [JS0001]; Tk 10 lakh in 2014, tested [VC0030]; Tk 13 to 14 lakh for the tested route now, the presenter of Life in Singapore (MR) said in September 2025 [JS0003].

E-jobs-51 (line 759, under "How long until you get your money back"): - **Food, phone and travel:** at least S$250 a month, not counting rent, Nuruzzaman says [JS0026].

E-jobs-52 (line 763, under "How long until you get your money back"): - **Pay:** USD 300 (Maldives guide, Step 1: Find a real job) to MVR 5,500 for a labourer with a company, which pays room, food and the visa, says Sd Faruk (November 2025) [JV0028, JV0029].

E-jobs-53 (line 766, under "How long until you get your money back"): - **Pay:** SR 1,500 without food, of which the same young man keeps SR 1,000 to 1,200 (2021) [JH0035].

E-jobs-54 (line 768, under "How long until you get your money back"): - **Price:** 3 cleaners gave what they paid: Tk 5.5 lakh in 2018, the man who runs Bp Shojib Khan; Tk 5 lakh in 2021, a street cleaner; Tk 4.7 lakh in 2022, Tajmul Islam [JB0011, JB0001, JB0054].

E-jobs-55 (line 805, under "A herder's day in Saudi Arabia"): Others are worked day and night at first, and some brokers promise a company and give you camels: see Saudi Arabia guide, What people who went say.

E-jobs-56 (line 822, under "Sewing in a factory in Jordan"): Four women speak of their own time: one interviewed inside her factory in 2023, one a year into her factory job in 2024, one back home in 2020, and one waiting at BOESL's office in 2021.

E-jobs-57 (line 829, under "Sewing in a factory in Jordan"): - A broker gives no proof of your cash, the Hello Tourist man says [JJ0006], and brokers promise Tk 50,000 to 1 lakh a month, with nothing in writing [JJ0005].

E-jobs-58 (line 847, under "Sewing in a factory in Jordan"): The women were kept in and their phones taken, she says [QF0003, QF0004]; her husband, hearing nothing from her, thought she might be dead and remarried [VA0026].

E-jobs-59 (line 851, under "Sewing in a factory in Jordan"): His first month outside brought only JD 110 to 115, before room and food [JJ0028], paid by the week: JD 10, then 20, then 35 [VA0033].

E-jobs-60 (line 851, under "Sewing in a factory in Jordan"): Learning took a year and a half [JJ0029]; now he earns JD 15 to 22 a day as a tailor [VA0034].

