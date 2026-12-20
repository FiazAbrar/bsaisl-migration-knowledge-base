# Error measure, batch B: Malaysia, Singapore, Brunei, Cambodia, Japan, South Korea, Kyrgyzstan

Measured only; no guide was changed. No paid API.

**How the sample was drawn.** Changed or new = a sentence of the guide's doc.md (split as in sample_six.py: lines split at sentence ends, headings skipped, sentences over 25 characters) not found word for word in the pass folder's doc-before.md. 17 drawn per guide, unweighted, with `random.seed(20261221 + i); random.sample(changed, 17)`, i = the guide's 0-based place in the list (Malaysia 0 to Kyrgyzstan 6). One reader per guide (a fresh subagent who did none of the writing) checked each sentence against the cited facts (`tools/facts.py cited doc.md`), claims.csv, the transcript at the cited second, and doc-before.md. Every transcript needed was found.

| Guide | Changed/new | Drawn | OK | MINOR | ERROR |
|---|---|---|---|---|---|
| malaysia | 70 | 17 | 16 | 1 | 0 |
| singapore | 47 | 17 | 14 | 3 | 0 |
| brunei | 49 | 17 | 15 | 2 | 0 |
| cambodia | 46 | 17 | 14 | 3 | 0 |
| japan | 85 | 17 | 15 | 2 | 0 |
| south-korea | 35 | 17 | 13 | 4 | 0 |
| kyrgyzstan | 39 | 17 | 15 | 1 | 1 |
| **Total** | 371 | 119 | 102 | 16 | 1 |

**Error rate: 1/119 = 0.8%.** The 95% upper bound (exact binomial) is 4.6%, so this sample can't show the 1% target is met; it shows the rate is low and not clearly above it. Three MINORs are borderline (CAM-04 a "where" partly lost, JAP-16 a speaker's "but you still have to" left out, SOU-04 an "E-9" visa the video never states). Counted as errors, the rate is 4/119 = 3.4% (upper bound 8.4%). The sample is unweighted, so it is a whole-changed-text rate, not the count-weighted rate of check.md.

Patterns: dropped guide advice (not scored as an error, since it isn't a sourced fact) in Cambodia, Malaysia, Singapore; a sentence clause true but with no fact cited (SIN-03, SOU-14); MOM's online check called "the IPA" (SIN-01, SIN-10).

## countries/malaysia

70 changed or new sentences; 17 drawn (seed 20261221). 16 OK, 1 MINOR, 0 ERROR.

**MINOR, MAL-13** (line 726 area): "Of the 4 men we found who told their own detention story on video (2016 to 2025), two had a valid pass or visa and were held anyway: ..."
- Evidence: the 4 and the 2 match the claims.csv count tags (my-detained, my-detained-valid). But the next sentence's third man also had passport, visa and company letter (fRRHCv_k_u4 4:25 "আমার পাসপোর্ট আছে, ভিসা আছে, সবকিছু আছে"); the split rests on his half-heard "work didn't match the permit", stated only after the count.
- Better: say before the count that the third man had papers but seemingly worked away from the place on his permit, so he is left out of the two.

Notes (not scored): MAL-09 area: doc-before's own sum "By law he looks RM200 to 500 short" for Manik Shah's payslip is gone (our sum, not a sourced fact). Outside the sample: "If the pass is valid, the family should tell the employer at once" dropped from "If you are detained" (line 3636); advice, not a sourced fact.

## countries/singapore

47 changed or new sentences; 17 drawn (seed 20261222). 14 OK, 3 MINOR, 0 ERROR.

**MINOR, SIN-01**: "...and S$650 a month as the basic printed on the 2026 IPA of Tauhid's brother, as Tauhid showed it before he went [VY0001]."
- Evidence: OgNM8r-_ugU about 3:32: the S$650 shows on MOM's online check ("Salary details ... SGD 650.00"; "তার বেসিক স্যালারি হচ্ছে 650 সিঙ্গাপুরিয়ান ডলার"), not printed on the IPA letter. Rest checks (LfY1fJv-yag 0:12; PuGjn3t-8ho 2:47-2:55; foyj1dVMVfc 0:01, 1:40; jmuX0UUq5Jk 0:57); count of 5 matches the sg-start tags.
- Better: "...the basic that MOM's online check showed for the 2026 IPA of Tauhid's brother".

**MINOR, SIN-03**: "The steel fixer praises his: S$1,100 to 1,200 a month ..., with overtime to 10 pm every day as TasiN joy explains it, ... (May 2025) [VY0012, VY0013, VY0014]."
- Evidence: pay, bonus, double pay check (ecuHzweXghY 3:01, 3:35-3:42). The 10 pm clause is true (TasiN joy at 4:19 "রাউত্র ১০ টা পর্যন্ত প্রতিদিন") but no cited fact covers it.
- Better: add a fact for ecuHzweXghY at 259 s and cite it.

**MINOR, SIN-10**: "...the company had applied on 24 April 2026, and the IPA showed a basic salary of S$650 a month for a construction worker [VY0002, VY0001]."
- Evidence: the date is on the IPA; the S$650 and job come from MOM's online check (as SIN-01).
- Better: "...and MOM's check then showed a basic salary of S$650 a month for a construction worker."

## countries/brunei

49 changed or new sentences; 17 drawn (seed 20261223). 15 OK, 2 MINOR, 0 ERROR.

**MINOR, BRU-11** (line 270, worked example): "**Pay:** BND 20 a day for 8 hours, on a two-year contract, BOESL's terms [KB0004, KB0005]."
- Evidence: KB0004 is one circular (29 Sep 2026, Unity Land) where BND 20 is the labourer rate; the same circular pays BND 22 to electricians, drivers, operators, plumbers, welders (KB0003); KB0005 says "2-year renewable". The full range stays at lines 181, 256 and 396, so no fact is lost.
- Better: "BND 20 a day for 8 hours for a construction labourer, on a two-year renewable contract, in BOESL's September 2026 circular [KB0004, KB0005]."

**MINOR, BRU-13**: "Only an agency or a company with an NLMS account can look it up, says the man who runs NoyanRoshni, a channel about Brunei, passing on what a friend who works at a local agency in Brunei told him (May 2024) [EV0001]."
- Evidence: dropping "worker" is right (claims B0022: job not stated), but the video implies he is in Brunei (gqkwVPYRocY 0:00 "যারা বুরুনাই আসার জন্য টাকা জমা দিছেন"; 4:02). Only implied, so not scored as a lost fact.
- Better: "...the man who runs NoyanRoshni, a channel about Brunei, who appears to be in Brunei himself, ..."

Notes (not scored): BRU-12 fixes an old error (medical and insurance are said of companies in general, not paid by him). Outside the sample, line 244 says the two men on Man From Bangladesh spoke "not of their own pay", but Ratan gives his own driving rates (V2yNrb-al9Q 9:10 "পার ডে ৬০ ডলার, ৭০ ডলার, ৮০ ডলার"); "not of their own wages" would be exact.

## countries/cambodia

46 changed or new sentences; 17 drawn (seed 20261224). 14 OK, 3 MINOR, 0 ERROR.

**MINOR, CAM-01**: "So a number printed on the paper can reach a seller of demand letters, not the company [YT0021]."
- Evidence: right (BGzsYL6SzD4 9:10-9:47, number saved as "Faruk bhai Cambodia", "৩০-৪০ হাজার টাকা" at 9:33). But doc-before's step "Call the company on a number you found yourself, not the one on the paper" is gone from lines 80 and 268 and from the whole doc. Advice, not a sourced fact, so not scored.
- Better: keep the sentence and restore the advice.

**MINOR (borderline), CAM-04** (line 250): "...waited 37 days for an answer from the official dealing with Cambodia [YT0015]."
- Evidence: _jJn89636gM 11:24-11:43 names "মিস্টার হাদি", who handles Cambodia from the Bangladesh Embassy in Thailand; "৩৭ দিন পরে আমারে রিপ্লাই দিছে". doc-before said "the embassy's side"; the new text no longer says where the official sits (the step's context still reads as embassy help). A "where" partly lost.
- Better: "...from the Bangladesh Embassy in Bangkok's official for Cambodia".

**MINOR, CAM-05**: "Going back to the broker's men for help is how he lost those six months [YT0008, YT0010]."
- Evidence: supported (17eHWSigreE 4:13 phoned Sakib Sarkar and Shawon Molla; 5:38 held six months "দেশে পাঠানোর কথা বলে"). doc-before's advice "never go back to the broker or his friends, even for a ticket ... call the embassy or BRAC from there" was dropped from the doc. Advice, not scored.
- Better: restore the advice after this sentence.

Notes (not scored), outside the sample: other doc-before advice lines are gone from doc.md: "Call the embassy before you pay anyone", "If you are safe, don't sign...", "A typing test is a warning sign", "The family should find his birth certificate, NID and passport copy on the first day." In the 12-person count, the brother on the phone to Taalash (claims K0058, VY0020) is filed `saw` and counted first-hand, but he was not in Cambodia, so his account is `heard`: a likely count error, outside the sample.

## countries/japan

85 changed or new sentences; 17 drawn (seed 20261225). 15 OK, 2 MINOR, 0 ERROR.

**MINOR, JAP-07**: "a month at ¥130,000, the low end of city pay for the full 28 hours, less ¥60,000 to 70,000 for living, Mahabub's figure, leaves ¥60,000 to 70,000 [YT0017, YT0023]".
- Evidence: sums right, but ¥130,000 is cited only to the agency owner (YT0017, a seller) and the bullet doesn't say whose figure it is. Mahabub's own low end is also ¥130,000 (YT0024).
- Better: "a month at ¥130,000, the low end both the agency owner and Mahabub give for the full 28 hours in a city ... [YT0017, YT0024, YT0023]".

**MINOR (borderline), JAP-16**: "Sharif ... thinks 80 to 90% of students take cash jobs, and 80 to 85% a moment later; he says that it isn't legal, and that he has had such offers himself but doesn't take them, having no time."
- Evidence: each part checks (QRn4__IaljA 363s, 383s, 3:20 "হ্যান্ড ক্যাশটা লিগ্যাল না", 3:41-3:47). Left out: 3:24-3:38 "কিন্তু তারপরও করতে হয় ... এইজন্য হ্যান্ড ক্যাশটা আসলে করা লাগে" (you still have to do it, to support the family). Under "Cash in hand is no way round it" this makes him sound firmer against cash work than he is. Close to "claim stronger than the source"; scored MINOR as no stated fact is wrong.
- Better: add "though he also says students end up doing it to support their families".

Note (not scored), JAP-17: the "any seven days" rule rests only on EV0031 (an employers' channel). The checker recalls ISA guidance that 28 hours hold whichever day the week starts ("どの曜日から1週の期間を起算した場合でも"), not in saved sources, unverified; could close that Need-to-know.

## countries/south-korea

35 changed or new sentences; 17 drawn (seed 20261226). 13 OK, 4 MINOR, 0 ERROR.

**MINOR (borderline), SOU-04**: "...said Reza, a Bangladeshi E-9 machine operator there (Reza's Notebook, November 2022) [YT0032]."
- Evidence: quote and job check (8GOiGPjSVIM 4:38 "কার কোন কোম্পানিতে পড়বে এটা তো কেউ জানে না"; 0:41 "মেশিন পরিচালনা করাই হলো আমাদের কাজ"). The video never states his visa; "E-9" is an inference written into claims.csv (KR0005-KR0009) and doc-before said only "factory worker". The same section writes "visa not stated" for another man. Likely true, but stronger than the source.
- Better: "...said Reza, a Bangladeshi machine operator in a Korean factory (Reza's Notebook, November 2022)."

**MINOR, SOU-09**: "Most Bangladeshis who went for it left the work, said Sufian..."
- Evidence: lldJ0IUrkMA 8:49 "বিগত দিনগুলোতে যারা ... বেশিরভাগ লোকই কাজ ছেড়ে দিছিল": those who came in earlier years. Also missing in doc-before, so not lost in the rewrite.
- Better: "Most Bangladeshis who came for it in earlier years left the work, said Sufian..."

**MINOR, SOU-12**: "...and about Tk 2 lakh with shopping (January 2026)."
- Evidence: IR4914wWQJs gives three totals: 4:23 "প্রায় ২ লক্ষ", 4:37 "১ লক্ষ ৭০ ৮০ হাজার", 5:08 "১.৫ লক্ষ টাকা থেকে ১ লক্ষ ৭০ হাজার"; claims KR0024 "1.5 to 1.8 lakh, at times near 2 lakh". The doc keeps only the top figure.
- Better: "...and Tk 1.5 to 1.8 lakh with shopping and weekend outings, at times near 2 lakh."

**MINOR, SOU-14**: "**Tax and insurance:** you pay half of the health insurance premium, taken from your wage [E0036]."
- Evidence: E0036 supports the 50/50 split only, not deduction from the wage (true in Korean law, but uncited). Same at doc line 734.
- Better: drop "taken from your wage", or add a fact for the employer's withholding.

## countries/kyrgyzstan

39 changed or new sentences; 17 drawn (seed 20261227). 15 OK, 1 MINOR, 1 ERROR.

**ERROR, KYR-12** (heading, line ~233): "**The figures, for people who went before it closed.**"
- Evidence: the heading replaced doc-before line 233 "A worked sum... Interest at 24% a year is the most a microcredit NGO may charge" and the Goes well / Goes badly sum. The 24% microcredit cap is now nowhere in doc.md (no "microcredit", no "24 per"), though before-after.md says the worked sum "stayed". A true detail lost (uncited even before, so low weight; the cap itself is true: the Japan guide cites it as YT0065).
- Correct: restore under Price "Interest at 24% a year is the most a microcredit NGO may charge", cited to the Microcredit Regulatory Authority (MRA, Bangladesh's microcredit regulator); correct before-after.md.

**MINOR, KYR-06**: "\"That's how we work,\" he says [YT0016, VK0006, VK0007]."
- Evidence: qezeO-4KTHA 3:47 "আমরা তো এভাবে কাজ করছি" stands alone between ">>" speaker-turn marks, the pattern of the presenter's interjections. The speaker can't be confirmed.
- Better: drop the quote, or "The worker, or the presenter (the captions don't show which), adds: 'That's how we work.'"

Notes (not scored): KYR-02 corrects the old "in Bishkek" (no transcript names Bishkek). KYR-03's cited VK0002 at 2:27 may be the presenter's line; 0:46 alone supports the sentence.

## The drawn sentences

### malaysia: 70 changed/new sentences, 17 drawn (seed 20261221)

**MAL-01** (line 678, under "What people who went say"): Video is not a sample: people filmed by TV at the airport are mostly those who came back in trouble, people who film themselves are mostly still there, and people who did fine or failed quietly rarely film at all.

**MAL-02** (line 680, under "What people who went say"): A Somoy TV report of November 2026 says many people had agreed Tk 6 to 7 lakh with agents and brokers [YT0005].

**MAL-03** (line 682, under "What people who went say"): Three men working there said what they paid to go:

**MAL-04** (line 684, under "What people who went say"): - **Mohammad Ainuddin** of Ranisankail, Thakurgaon, furniture factory, arrived 5 February 2024 on a 2023 calling (interviewed by Tazuddin Hawlader, September 2025): a man from the next village, whom he called uncle, told his father Tk 4 to 4.5 lakh would be enough [VY0001, YT0006, YT0007].

**MAL-05** (line 685, under "What people who went say"): - **Monir**, company worker on the 2023 calling: Tk 5 lakh (his own channel, October 2023) [VY0006].

**MAL-06** (line 692, under "What people who went say"): - **The job.** Of the 3 who said what job they had been promised, two got it: Ainuddin, who had been told by friends already there to take a company visa whatever the pay, works at the furniture factory he was sent for [YT0012], and Mafizul, who landed on 7 January 2023, got the supermarket work at Family Store his agency had promised (his own channel, Explore with Mafizul, February 2023) [VY0009, YT0058].

**MAL-07** (line 702, under "What people who went say"): Sixteen men share one floor that the agent gives them, four to his room (August 2025) [VY0019, WK0006, WK0005, WK0008, WK0007, WK0003, WK0004].

**MAL-08** (line 702, under "What people who went say"): The RM1,700 minimum plus overtime for 12 hours a day on 26 days would be about RM2,650 if an hour of it is meals, or RM2,975 if not (our sums; see What the job pays: a correct payslip) [Z0137].

**MAL-09** (line 703, under "What people who went say"): Check your own: see What the job pays: a correct payslip.

**MAL-10** (line 704, under "What people who went say"): - **Gave only their basic (3):** Ainuddin, RM1,500 for his first five or six months, then RM1,700, a little more when there is overtime (September 2025) [VY0002, YT0014]; the factory worker about two years there, the RM1,500 basic he had been promised when he came (told in October 2025) [YT0017]; Monir, the basic less RM112, with no overtime (October 2023) [YT0027, YT0026].

**MAL-11** (line 710, under "What people who went say"): A supermarket worker 12 years in Malaysia, on Adnan3.0, puts it at about 12 months, sending Tk 60,000 to 62,000 a month, on the RM2,000 basic he says is coming and at least 30 hours of overtime a month (uploaded November 2026) [VY0011]; the minimum is RM1,700 [Z0137].

**MAL-12** (line 710, under "What people who went say"): Pay is cut for EPF (2%) and SOCSO (0.5%) [I0014, M0170].

**MAL-13** (line 726, under "What people who went say"): Of the 4 men we found who told their own detention story on video (2016 to 2025), two had a valid pass or visa and were held anyway: a worker caught in a raid at work who showed copies of his permit and passport, held about two weeks until his boss came with his papers (J For Jamal, March 2025), and a student whose passport was at home, held 12 days in 2016 (Probas tv, 2020) [YT0068, YT0069, YT0070, VY0016, VY0023].

**MAL-14** (line 726, under "What people who went say"): The fourth spent 26 days in jail on a four-month sentence, paid what he three times called a "10,000 taka" fine to avoid serving the rest, and was then held 50 days by Immigration until his own people brought him a ticket (Channel Satkahon, October 2025) [VY0012, QC0001, VY0013].

**MAL-15** (line 3450, under "Sending money home"): On his transfer the 2.5% came with the money [AV0061].

**MAL-16** (line 3554, under "Step 2: Buy a ticket home"): He says tickets on Batik Air, AirAsia and Malaysia Airlines are often group tickets that don't show yet [AV0040].

**MAL-17** (line 3636, under "If you are detained"): A man deported in October 2025 says he had his passport and visa and was held 70 days in a camp; asked why, he seemed to say, in words hard to make out, that his work didn't match his permit (Channel Satkahon, October 2025) [VY0014, VZ0001].

### singapore: 47 changed/new sentences, 17 drawn (seed 20261222)

**SIN-01** (line 201, under "What people really pay"): - **Starting pay:** 5 of the 11 gave it, not all on the same basis: S$18 a day basic for the man from Rajbari (2024) [VY0018], S$16 a day plus a S$2 allowance for Tuhin at his first company [VY0020], S$22 a day basic for Shakil, who arrived in November 2022 [VY0024, VY0025], about S$700 a month for Islam Mahbub at his first job, before 2016 [VY0030], and S$650 a month as the basic printed on the 2026 IPA of Tauhid's brother, as Tauhid showed it before he went [VY0001].

**SIN-02** (line 202, under "What people really pay"): - **Supply companies:** 2 of the 11 said plainly that their company was a labour-supply company, one with no sites of its own that hires its men out to other firms.

**SIN-03** (line 202, under "What people really pay"): The steel fixer praises his: S$1,100 to 1,200 a month when he works the full month, with overtime to 10 pm every day as TasiN joy explains it, a S$70 bonus for 28 days' work and double pay on Sundays and public holidays (May 2025) [VY0012, VY0013, VY0014].

**SIN-04** (line 203, under "What people really pay"): - **Sent home:** 1 of the 11 was sent home: Nuruzzaman, after his first year, because his company had no quota and no new tender (told in April 2025); he later got back into the same company [VY0026].

**SIN-05** (line 204, under "What people really pay"): MOM's 2011 guide for agencies puts the cost of training in Singapore on the employer, and deducting employment costs from pay carries a penalty [R0180, R0181]; but in BMET's March 2025 permission letter for one Singapore group the worker pays for the SEC(K) test in Singapore [R0280]

**SIN-06** (line 204, under "What people really pay"): The steel fixer's company had him tested in Singapore after 16 months and took S$300 a month from his pay for five months, S$1,500 in all, for it [VY0015, VY0016].

**SIN-07** (line 206, under "What people really pay"): No woman, nobody who failed the test and lost the money, and nobody refused an IPA told their own story on video; what happens to them comes second-hand.

**SIN-08** (line 421, under "Step 3: The skills test"): In October 2026 Nuruzzaman, a Bangladeshi there who makes videos (nuruzzaman bd), said that even the main training centres had no quota and most sub-centres had shut [VY0007].

**SIN-09** (line 421, under "Step 3: The skills test"): In September 2026 a door installer in Singapore, interviewed by MX Saidur Rahman, said skills tests in Bangladesh were "off for now" [VY0006].

**SIN-10** (line 535, under "Step 5: The employer applies; check your IPA"): The man behind the YouTube channel Technical Tauhid checked his brother's IPA this way in May 2026; the company had applied on 24 April 2026, and the IPA showed a basic salary of S$650 a month for a construction worker [VY0002, VY0001].

**SIN-11** (line 1012, under "If you aren't paid"): A Singapore agency may take at most one month's salary per year of service, two months' at most, and a worker charged more can contact MOM in confidence [C0195, D0262].

**SIN-12** (line 1015, under "If you aren't paid"): - The ECT gives free Bengali interpretation [E0275, KC0019], and TWC2 said in 2018 that TADM has Bangla interpreters too [AV0026].

**SIN-13** (line 1103, under "If you want to change employer"): - Companies bring the renewal paper six weeks to two months before the permit ends, and most press you to sign it, he says [AV0016, VY0003].

**SIN-14** (line 1103, under "If you want to change employer"): His advice is not to sign, and to say you will answer after discussing it with your family [VY0004].

**SIN-15** (line 1103, under "If you want to change employer"): If you sign it, you can't move, he says [AV0017]; once the permit is renewed, a move without the company's consent waits until the renewed permit is 40 to 21 days from its end [E0351].

**SIN-16** (line 1107, under "If you want to change employer"): - His new company was to send a driver for him and take him straight to a medical [AV0021].

**SIN-17** (line 2452, under "Send through a bank or licensed remittance company, never hundi"): An agent's number doesn't work, he says [AV0030].

### brunei: 49 changed/new sentences, 17 drawn (seed 20261223)

**BRU-01** (line 244, under "What people who went say"): People on video are not a sample: those who film themselves are mostly still there, and those who did fine or failed quietly rarely film at all, so none of this shows how often a thing happens.

**BRU-02** (line 244, under "What people who went say"): We counted 3 Bangladeshis who told their own story of work in Brunei on video: Arif, about five years there by February 2023, who runs BdArif Bruneii [VY0001]; Hasibur, a building worker paid by the day, who runs Probashi Hasibur (2026) [YT0004]; and Sumon Khan, there from about 2015 for seven or eight years, who filmed his BOESL interview in 2024 on his own channel [VY0007, VY0005].

**BRU-03** (line 244, under "What people who went say"): We found no video by a man who went through BOESL and tells how it turned out, and none by a woman.

**BRU-04** (line 250, under "What people who went say"): Another man in the same video, there about three and a half years, said people say even those who come the government way pay about Tk 5 or 6 lakh, because brokers take it [FB0001, YT0015].

**BRU-05** (line 250, under "What people who went say"): The government way doesn't cost much, he said [YT0029].

**BRU-06** (line 252, under "What people who went say"): Applicants cheated through a fake BOESL link in 2026, before any interview, spoke to Jamuna TV (Done to workers) [VY0011, FB0003].

**BRU-07** (line 252, under "What people who went say"): He was 95% sure before he applied that a ring decides who is picked, from what earlier applicants had told him, and says he applied mainly to see how it works; he gives no proof [YT0026].

**BRU-08** (line 256, under "What people who went say"): A man there about three and a half years (interviewed by Man From Bangladesh, January 2026), who didn't give his own pay, says Chinese companies pay a labourer BND 35 to 40 a day, and Bangladeshi-run ones BND 30 to 35 [YT0012, YT0028].

**BRU-09** (line 256, under "What people who went say"): Only 1 of the 3 workers who told their own story on video gave his own pay [YT0004].

**BRU-10** (line 265, under "What people who went say"): He puts the usual living costs at Tk 10,000 to 15,000 [YT0011].

**BRU-11** (line 270, under "What people who went say"): - **Pay:** BND 20 a day for 8 hours, on a two-year contract, BOESL's terms [KB0004, KB0005].

**BRU-12** (line 323, under "What the employer pays"): (Hasibur, a Bangladeshi building worker there, said on his channel Probashi Hasibur in April 2026 that the worker pays the medical and insurance himself [YT0008]; if you are asked to, ask to see your contract);

**BRU-13** (line 430, under "Step 4: The employer gets the licence and your visa"): **You can't check the licence (LD) yourself.** Only an agency or a company with an NLMS account can look it up, says the man who runs NoyanRoshni, a channel about Brunei, passing on what a friend who works at a local agency in Brunei told him (May 2024) [EV0001].

**BRU-14** (line 525, under "Done to workers"): **A message with a link in BOESL's name.** In 2026 people who had applied online to BOESL for Brunei and paid the real Tk 100 fee got a message saying they must apply again, through a link with BOESL's logo, to be called for interview; more than fifty lost money from their bKash accounts when they went to pay, Jamuna TV reported in September 2026 [VY0010, VY0013].

**BRU-15** (line 525, under "Done to workers"): **How to spot it:** a message that asks you to apply or pay again through a link, or comes from any sender but BOESL; the Dalal scams doc has more under Online job adverts, Facebook and WhatsApp scams, and fake government sites [VY0012, VY0014].

**BRU-16** (line 525, under "Done to workers"): A BOESL IT officer said BOESL's own messages come only under the sender name BOESL, and the ministry said BOESL never sends a link like this [VY0012, VY0014].

**BRU-17** (line 525, under "Done to workers"): One of them complained to bKash, was told two days later the money was not recovered, and filed a general diary (GD, a police record of a complaint) at Kaliakair police station [VY0011].

### cambodia: 46 changed/new sentences, 17 drawn (seed 20261224)

**CAM-01** (line 80, under "The employers"): So a number printed on the paper can reach a seller of demand letters, not the company [YT0021].

**CAM-02** (line 240, under "What people who went say"): This comes from eight news videos on six channels, published January 2023 to December 2026.

**CAM-03** (line 240, under "What people who went say"): We found no video by anyone who got an ordinary job there at the promised pay, and none by anyone who went with BMET clearance and found the employer named on it [YT0019].

**CAM-04** (line 250, under "What people who went say"): **Keep writing.** In 2022 a man without a passport, who told his story to The Daily Star (January 2023), waited 37 days for an answer from the official dealing with Cambodia [YT0015].

**CAM-05** (line 254, under "What people who went say"): Going back to the broker's men for help is how he lost those six months [YT0008, YT0010].

**CAM-06** (line 254, under "What people who went say"): Seven other Bangladeshis working in that house were arrested and got two years each, he says [YT0011].

**CAM-07** (line 254, under "What people who went say"): The bosses first wanted USD 5,000 each before they would hand back the two men's passports, then gave them back [YT0007].

**CAM-08** (line 255, under "What people who went say"): He got USD 20 from home, moved to another town and worked some days in construction without papers [VY0007].

**CAM-09** (line 256, under "What people who went say"): A father in the same film says his son's agent kept telling him the son was fine and working [VY0021]; then someone, he doesn't say who, told him to send Tk 1 lakh by the next day if he wanted to see his son, and he mortgaged farmland to pay it [YT0014].

**CAM-10** (line 258, under "What people who went say"): - **Signing to go home.** Mamun of Pirojpur went through Al Jamir Overseas, whose owner gave him his visa, Taalash (Independent TV, March 2026) says [VY0019].

**CAM-11** (line 258, under "What people who went say"): He was sent home after 23 days with no work, and says his Tk 5 lakh is lost [YT0022].

**CAM-12** (line 259, under "What people who went say"): - **Sent back at the airport.** A man told Taalash by phone that nobody from the company met his brother in Cambodia, so police put him back on the plane to Bangladesh [VY0020].

**CAM-13** (line 266, under "What people who went say"): A man promised Canada says he was sold for USD 20,000, and Taalash says he was held nine months [VY0018].

**CAM-14** (line 266, under "What people who went say"): The compound told the two relatives it had paid the man who brought them USD 5,000 a head [VY0011].

**CAM-15** (line 267, under "What people who went say"): - **The papers said construction.** Tofayel told Jamuna TV (July 2026) that he told the officer at Dhaka airport he had an invitation letter for construction work, and was let through [YT0026].

**CAM-16** (line 269, under "What people who went say"): - **Europe later.** Tofayel, sent by Puspita Overseas (RL-2648), told Jamuna TV (July 2026) that he told the agency's owner he would not work in the scam centre.

**CAM-17** (line 271, under "What people who went say"): Of the 12 people on video, 1 got ordinary work through the people who sent him: Nur Hossain, a Dhamrai shopkeeper (Kaler Kantho, May 2026), who sold his shop to go [VY0024].

### japan: 85 changed/new sentences, 17 drawn (seed 20261225)

**JAP-01** (line 27, under "What it really costs"): On video, nobody who went to Japan said what he paid to get there, but a new technical intern told Hamid Azad, who runs Japan Bangladesh Vlog and an agency in Uttara and Narayanganj, that he had spent Tk 5 lakh in all (September 2026) [YT0001].

**JAP-02** (line 256, under "What people who went say"): He sells the student road and Japanese courses for the work visas, and still warns against borrowing for the student road [YT0007, VY0008].

**JAP-03** (line 256, under "What people who went say"): In September 2026 he says he opened an agency about seven or eight months before, with branches in Uttara and Narayanganj that teach Japanese and send students, and that it charges Tk 80,000 after the visa [YT0007, VZ0002, VZ0001].

**JAP-04** (line 274, under "What people who went say"): Piyash, at university there, works 40 hours a week while the university is closed [VY0002].

**JAP-05** (line 276, under "What people who went say"): Mahedi, new in a restaurant, wasn't given the full 28 hours: he earned ¥50,000 in his first month and paid ¥35,000 rent [YT0028, YT0026, YT0027].

**JAP-06** (line 280, under "What people who went say"): **A student's first year: the figures to weigh**

**JAP-07** (line 282, under "What people who went say"): - **Pay against living:** a month at ¥130,000, the low end of city pay for the full 28 hours, less ¥60,000 to 70,000 for living, Mahabub's figure, leaves ¥60,000 to 70,000 [YT0017, YT0023].

**JAP-08** (line 282, under "What people who went say"): Mahedi earned ¥50,000 in his first month [YT0026].

**JAP-09** (line 286, under "What people who went say"): - **Holidays:** in your school's own long holidays, and only then, you may work up to 8 hours a day [V0089].

**JAP-10** (line 293, under "What people who went say"): **Probashi Kallyan Bank's loan.** It lends up to Tk 10 lakh for a language course abroad, at 11% over at most three years (April 2026) [YT0054].

**JAP-11** (line 309, under "What people who went say"): You may save little for six months to a year after coming on a work visa, says the agency owner, who sells courses for the work visas [YT0077].

**JAP-12** (line 311, under "What people who went say"): - **Loan:** a microcredit NGO may charge up to 24% a year [YT0065].

**JAP-13** (line 314, under "What people who went say"): > - How many months does a technical intern who paid Tk 7 to 10 lakh take to repay it, and how much does he send home in his first year?

**JAP-14** (line 322, under "What people who went say"): Moazz says N5 from Bangladesh is no use once you are in Japan, and Jannat, the carer, didn't speak Japanese well when she came and says to learn as much as you can in Bangladesh [YT0029, VY0011, YT0053].

**JAP-15** (line 1475, under "Step 4: The school applies for your COE"): Hamid Azad, a Bangladeshi in Sendai who by 2026 ran a student agency (Japan Bangladesh Vlog, February 2025), tells what comes next, without sources:

**JAP-16** (line 1517, under "Part-time work"): - **Cash in hand is no way round it.** Sharif, a Bangladeshi in Japan who quotes Tokyo pay (vanish man sharif, April 2025), thinks 80 to 90% of students take cash jobs, and 80 to 85% a moment later; he says that it isn't legal, and that he has had such offers himself but doesn't take them, having no time [EV0033, VZ0003, EV0032, VY0015].

**JAP-17** (line 1520, under "Part-time work"): Only a channel for employers says any seven days [EV0031].

### south-korea: 35 changed/new sentences, 17 drawn (seed 20261226)

**SOU-01** (line 242, under "What people who went say"): People who film themselves are mostly still there, and people on TV news mostly came to protest, so they are not a sample: they show what can happen, not how often.

**SOU-02** (line 246, under "What people who went say"): One of them said his file never went to a single company, and he would have had no complaint had it gone and been rejected [WV0013].

**SOU-03** (line 250, under "What people who went say"): - *The wait.* A university student who passed the tests in 2022 and was still on the roster in April 2025 told The Daily Inqilab the test had cost him over Tk 1 lakh in 2022, with living away from home, and two years of university [YT0035, YT0036].

**SOU-04** (line 257, under "What people who went say"): "Nobody knows which company they will land in," said Reza, a Bangladeshi E-9 machine operator there (Reza's Notebook, November 2022) [YT0032].

**SOU-05** (line 257, under "What people who went say"): He also said 90% of firms are busy, and that many have no overtime and pay only the basic [YT0054, YT0031].

**SOU-06** (line 259, under "What people who went say"): He said very few Bangladeshis who come had done factory work before [YT0021].

**SOU-07** (line 260, under "What people who went say"): - **What new workers complain of.** M A Bashar, who says he gets at least 500 messages a day on one of his channels, hears of three to a room, mess bills and heavy deductions, and owners who swear and don't pay properly (August 2022 and February 2023) [WV0012, YT0023, YT0019].

**SOU-08** (line 260, under "What people who went say"): He calls most of it excuses.

**SOU-09** (line 261, under "What people who went say"): - **Fishing is cold.** Most Bangladeshis who went for it left the work, said Sufian, a Bangladeshi worker there who does not fish himself and didn't say how he knew (This Is Sufian, February 2024) [YT0014].

**SOU-10** (line 269, under "What people who went say"): Reza (November 2022) and Rakib (August 2026) each say the basic is the same for everyone and the difference is overtime [WV0002, WV0003].

**SOU-11** (line 273, under "What people who went say"): - **M A Bashar:** 70,000 won a day for all the building and repair work at his company (February 2023) [WV0010].

**SOU-12** (line 274, under "What people who went say"): - **The man on Hello Korea Life,** more than ten years in Korea in a full-time company job, so not a newcomer, visa not stated: about Tk 2.5 lakh a month left after tax and insurance, or Tk 2.8 to 2.9 lakh with overtime; he and his wife spend about Tk 1.2 to 1.3 lakh a month before shopping, Tk 50,000 of it on rent, electricity and gas, and about Tk 2 lakh with shopping (January 2026) [WV0006, WV0005, WV0007, WV0008, WV0009, WV0020].

**SOU-13** (line 278, under "What people who went say"): In a 2024 survey of manufacturers, foreign workers' overtime averaged KRW 425,000 a month [C0130].

**SOU-14** (line 281, under "What people who went say"): - **Tax and insurance:** you pay half of the health insurance premium, taken from your wage [E0036].

**SOU-15** (line 285, under "What people who went say"): > - How much is taken in all from an E-9 worker's minimum monthly pay in 2026 for income tax, health insurance and employment insurance?

**SOU-16** (line 296, under "What people who went say"): - *"Study, work and send money home."* Tanvir, a Bangladeshi student over three years there (Tanvir in Korea, May 2026), puts what students who keep the rules earn at Tk 1 to 1.5 lakh a month before costs [YT0053], and says the first six months to a year are hard for finding a job [YT0027]

**SOU-17** (line 300, under "What people who went say"): - **Don't take a Sunday job elsewhere,** even if your boss suggests it [E0129, E0170].

### kyrgyzstan: 39 changed/new sentences, 17 drawn (seed 20261227)

**KYR-01** (line 220, under "What people who went say"): He says that since officials of the two countries met, people in Bangladesh who pose as agencies have been taking files and advances by saying it opens next month, and that many have already paid [YT0005, VK0001].

**KYR-02** (line 220, under "What people who went say"): On 19 October the Bangladeshi in Kyrgyzstan who runs Ami Bangladeshi said every kind of visa was closed to Bangladeshis, tourist visas too, with no date for opening [YT0003, YT0004].

**KYR-03** (line 226, under "What people who went say"): A Bangladeshi worker interviewed by Kg Safu 07 in Kyrgyzstan in April 2026 says "we" are not getting the money properly and calls it the main trouble [YT0012, VK0002].

**KYR-04** (line 226, under "What people who went say"): He puts this trouble at 80 in 100, and later says 80 or 85 in 100 are badly off; those are his guesses, not counts [YT0012, QK0001].

**KYR-05** (line 227, under "What people who went say"): He says he will try to give information and help to anyone who wants to come for garment work, but would not give his number on the video in case people took him for a broker [VK0004, VK0005].

**KYR-06** (line 228, under "What people who went say"): "That's how we work," he says [YT0016, VK0006, VK0007].

**KYR-07** (line 229, under "What people who went say"): Nobody met them at Bishkek airport, and the ten slept in one six-by-four-foot container [VK0009, YT0027].

**KYR-08** (line 229, under "What people who went say"): One of them says he sold land at home for the visa and was kept waiting a year before he was suddenly sent [VK0011, VK0010].

**KYR-09** (line 231, under "What people who went say"): **Pay.** Both workers interviewed by Kg Safu 07 say a newcomer gets US$400 a month, about Tk 49,800; neither gives his own pay or his hours [YT0015, YT0021, G0002].

**KYR-10** (line 231, under "What people who went say"): In October Alamin said 60,000 to 70,000 som a month on piece work is easy to earn, and he and the presenter put it at about Tk 1 lakh for someone at a good company who works nights; neither says he earns it [VK0012, YT0028].

**KYR-11** (line 231, under "What people who went say"): The April worker says a good factory that pays by the piece gives US$500 to 600 [YT0017].

**KYR-12** (line 233, under "What people who went say"): **The figures, for people who went before it closed.**

**KYR-13** (line 236, under "What people who went say"): Some places make workers buy their own food, the April worker says [YT0019].

**KYR-14** (line 237, under "What people who went say"): - **Unpaid:** one of the ten men from Jashore and other districts says he is not paid and is beaten when he asks [YT0025, YT0026].

**KYR-15** (line 238, under "What people who went say"): - **Going home without papers:** an exit visa and the violation report come to about 120,000 to 130,000 som (about Tk 1.7 to 1.85 lakh), plus the ticket [U0103, G0003].

**KYR-16** (line 249, under "What people who went say"): Hundi is also illegal in Bangladesh [G0022].

**KYR-17** (line 251, under "What people who went say"): Every new visa needs a medical, he says, and a resident card does need a medical certificate (see Step 7, item 2) [VK0016, K0010, V0053].

