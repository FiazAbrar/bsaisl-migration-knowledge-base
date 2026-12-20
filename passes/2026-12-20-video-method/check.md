# Check of the four video-method rewrites

How the sample was drawn: for each guide, every sentence in the current doc.md that is not word for word in the old text (`git show HEAD~4:<path>/doc.md`, the same as doc-before.md) counted as changed or new. 25 were drawn without replacement, seed 20261220. Weights: 4x in a "What people who went found/say" or "Who speaks on video" part, and 3x for a sentence with a count of people. The sampler is in the session scratchpad. Some items take in the list line that follows. Each item was read against the cited facts.csv rows, the claims.csv rows and the Bangla transcript at the cited second, with the area compared to doc-before.md. Every transcript needed was found.

Verdicts: OK; MINOR (wording or precision, no wrong fact); ERROR (wrong count, wrong fact, wrong kind or seller label, or a true detail lost).

| Guide | Changed/new sentences | OK | MINOR | ERROR | Error rate |
|---|---|---|---|---|---|
| global/jobs | 488 | 14 | 8 | 3 | 12% (3/25) |
| global/other-destinations | 635 | 16 | 8 | 1 | 4% (1/25) |
| global/dalal-scams | 49 | 17 | 5 | 3 | 12% (3/25) |
| countries/saudi-arabia | 72 | 13 | 5 | 7 | 28% (7/25) |

Each rate is a 25-sentence sample weighted to counts. It doesn't give a whole-guide rate: counts were drawn more often and fail more often, so a whole-guide rate would be lower. The Saudi rate is high enough that its count paragraphs need a full recheck before merging, not spot fixes.

Across guides:
- The two guides count the same people differently. For Saudi cleaners, the Saudi guide says 5 gave pay, all SR 400 to 650, and names 4. The jobs guide has 6, two of them on SR 1,000 and SR 1,100. For Saudi house work it is 17 women against 15, with no explanation in either guide. Use one claims table for both.
- claims.csv files some people under two ids (Ripon, Ismail and Shipa in jobs), which breaks "the person counts, not the video".
- Seller labels are dropped where the evidence is saved. The man who runs Bin Mishal Official runs Bin Mishal Travels (Saudi S24, S25). A lawyer marked as a seller in claims.csv is not labelled in the dalal doc (S23).
- "Heard" told as "saw": dalal S20 (brokers taking money from newcomers) and the Australia informant in other-destinations.


---

## Check: Jobs abroad by what you can do (global/jobs/doc.md)

14 OK, 8 MINOR, 3 ERROR, 0 can't check. Error rate = 3/25 = 12%.

How I checked: for each item I read the cited facts in global/jobs/facts.csv and the matching claims.csv rows (person id, kind, gain), and read the Bangla transcript at the cited second. I also compared the surrounding text with doc-before.md. All the transcripts I needed were there.

### Items

**S01 OK.** Load-unload, 18 people. I recounted from the claims.csv person ids. Working: V22, V21, V25, cargo-loader-ghatail, naim-pordeshe-ami, mcd-cleaner = 6. Worked without pay: V06, V20, V08, rtv-deported = 4. No work: V10, V19, V23, V12 = 4. The other 4: V11, V13, V24, V18. That makes 18 distinct people. The iqama group is V10, V19, V06, V20, V11, V13, V24, rtv = 8, and it overlaps the other groups, which is fine. All of them are kind `own`.

**S02 OK.** JH0023, AQcdEMupCrk 6:15–6:30: "আনুমানিক ৳২২০০ ... ১২০০ ... ৬০০ ... ৪০০" and "আমারে একটা পয়সা হাতে দেয় নাই" (not a paisa put in my hand). JH0024/25, gfQMrop31wI: "বছরখানেক আগে" (about a year before February 2026, so 2025), "অফিসে কাজ দেওয়ার কথা বলে", "টাকাও পাই নাই, খাবারও পাই নাই". The sentence matches.

**S03 MINOR.** The count of 7 of 10 is right. Prothom Alo, aFAgEyfTK4Q 1:35–1:39: "আসলাম ১১ মাস ... চার মাসের বেতন দিছিল", so 7 of 11 months unpaid. Shamina, KN7epg4Twbo: "আট মাসের ভিতরে আমাকে দুই মাসের বেতন দেয় নাই". Somoy, kTsrfQlk1-w 0:36: "এক টাকাও না". DW, bMn4OKkDMHg 0:58: "দুই মাস ... চার পাঁচ মাসের আমারে টাকা দেয়নি".
- Problem: the DW woman's "(2025)" is the upload year (published 20251023). She never gives the year of her own story, and the method says the story's own date decides.
- Fix: "a woman to DW Bangla 4 or 5 months (told in October 2025)".

**S04 OK.** Two of the three say on camera that they are on the amel manzil visa (geobCPR3rxw, fKp-kmO51r4 1:03 "ভাই এখন আমেল মঞ্জিল ভিসাতেই আছে"). Bilal's case is told by his friend (kind `saw`), which counts. Small note: "work shown first-hand" is fair, but Bilal's SR 1,500 comes from the friend, not from Bilal.

**S05 OK.** M7Qf-QRO41s 1:13: "ম্যাক্সিমাম কোম্পানিগুলোই ... দুই ঘন্টা অভারটাইম দেয়". cpW9NYXztYw 1:12: "বহু শত শত কোম্পানি আছে যাদের কোনো ওভারটাইম নাই". Both are `heard`, and the sentence says they are his words. See "Lost" for the paragraph around it.

**S06 OK.** PuGjn3t-8ho 5:12: "আইপি দেখে চেনার কোনো উপায় নেই". It is told as his view.

**S07 MINOR.** Kapasia (4:19), 7 November 2022 (1:40), S$22 basic and "হাজার বারোশত" for the first six months (8:29–8:37) all check. The S$2,500–3,000 figure is said in his presence at 6:46. The problem is the next step.
- Problem: VC0035, foyj1dVMVfc 8:38: "প্রায় দুই হাজার প্লাস" means about 2,000-plus, not clearly over S$2,000.
- Fix: "then about S$2,000 or a little more [VC0035]".

**S08 MINOR.** The costs check: 10 lakh (GPbBsBzL8I0 2:39 "১০ লাখ"), 9.5 lakh (ecuHzweXghY "সাড়ে নয় লক্ষ"), 10 lakh (LfY1fJv-yag 0:08). The starting pays are not on one basis.
- Problem 1: Tuhin's "S$18 a day" is S$16 basic plus a S$2 allowance (VC0028, PuGjn3t-8ho 2:47 "স্যালারি ধরা হয় $16"). The Rajbari man's S$18 is his basic ("18 টাকা", VC0032).
- Problem 2: the "S$650 a month" is the basic printed on Tauhid's brother's 2026 IPA (VC0033). It is what the entry letter says, not pay he was given, and it is told by his brother (`saw`). The intro line calls him one of nine who "told their own Singapore story".
- Fix: "**Starting pay:** 4 of the 9 gave it: S$18 a day for the Rajbari man, S$16 plus a S$2 allowance for Tuhin, S$22 for Shakil, and S$650 a month on the IPA of Tauhid's brother, as Tauhid showed it [VC0032, VC0028, JS0041, VC0033]."
- Side note: Ripon has two person ids in claims.csv (ripon-shipyard-singapore and ripon-singapore-shipyard). The doc still counts him once.

**S09 OK.** jmC1E32Vte8 1:18–1:26: "মাসে বেতন ৬০,০০০ টাকা, ৭০,০০০ টাকা ... এখন আইসা দেখি বেতন, ছয়শো রিয়াল". This is the host speaking for the man beside him, and the claims mark it `own`. lyWT3edhm2o: SR 1,800 promised, SR 1,000 paid. hDkmvub37KM 1:11: "৫৫০ ... ৬৫০". Small note: at 0:35 the host also says "পাঁচ থেকে ছয়শো" (500 to 600) for the same man.

**S10 MINOR.** The count is right. Sujon came through a supplier ("সাপ্লাইয়ের মাধ্যমে এখানে আসছি", gb2DDST4WJo 0:22). The Panda man works for Mancom (VA0012). The Noon rider is with a supplier.
- Problem: the Noon rider is cited to JW0012, which is his general claim that Noon hires no one directly (claims.csv kind = `heard`). His own case is VA0017 ("আমি প্রায় নয় মাসের মত", nine months with his supplier).
- Fix: cite VA0017 in place of JW0012.

**S11 MINOR.**
- Problem 1: JW0001 is 26,746 + 26,435 + 1,676 = 54,857. That rounds to 54,900, not 54,800 (54,800 is the sum of the three already-rounded figures).
- Problem 2: "nobody sent home spoke" sits right after the woman kept in a house, and she was flown home (JH0014/JH0016).
- Fix: "though about 54,900 people were cleared under those names in 2026 [JW0001]; no woman spoke of shop work except the one kept in a house instead, who came home [JW0053, JH0012], and no shop or warehouse worker sent home spoke."
- Side note: the same woman has two person ids (probash-khabor-returnee-woman and shipa-ahmed-riyadh).

**S12 OK.** JX0011, 50VrGstxgeE 4:57: "১০ থেকে ১৫ লাখ টাকা ... লাগে". This is the filmer, `heard`, gain `contact`, and "it is said" is accurate. See "Lost" for the advice line cut after it.

**S13 ERROR.** "Five drivers in Kuwait spoke from their own work on four channels."
- The KUWAIT INfORMATION man (JL0078, KTyeEI7rXcU) holds a 3-year licence that runs out at the end of 2027 ("আমি তিন বছরের জন্য পাইছি", 1:15). He never says he works as a driver. His cited claim ("লাইসেন্সটা আপনি পাবেন না", 1:40) is about the rule, not his own work.
- The Saifuddin man's cited claim (JL0098, C0473, kind `saw`) is about company drivers, which he isn't. His own house-driving claims are JL0103–JL0106.
- So four drivers spoke from their work. The fifth person is a licence holder speaking about the rule.
- Fix: "Four drivers in Kuwait spoke from their own work on three channels, 2023 to 2026: Naim [JL0091], Nahid [JL0101], the house driver from Patuakhali, who also passes visas on [JL0107, VC0042], and the house driver on Saifuddin Chowdhury Vlogs [JL0103, JL0104]. A licence holder on KUWAIT INfORMATION spoke of the stop [JL0078]." The later "Only 1 of the 5" then becomes "of the 4".

**S14 MINOR.** Naim (k9VDTmPK1Xs 0:29) speaks in general terms: "ড্রাইভিং ভিসায় আসেন শুরুতে লাইসেন্স হওয়ার আগ পর্যন্ত কোনো কাজকর্ম করা যায় না। বসে থাকতে হয়" (if you come on a driving visa you can't work until the licence; you have to sit). He came on that visa and is driving now ("ড্রাইভিং ভিসা আসছি। ড্রাইভিং করতেছি"), so the reading is likely but not his literal words. Nahid's part checks (L0GRdR_fIUU 6:36 "ছয় বছর পরে", 0:59 "ক্লিন থেকে ... ড্রাইভিংএ").
- Fix: "Naim, who came on a driver visa, said a new driver sits without work until the licence comes [JL0092]".

**S15 ERROR.** "Nahid, KD 150 for 16 hours [JL0101], against the KD 150 minimum for 8."
- The Kuwait guide's "What the job pays" says these minimums apply to new visas from 1 August 2025, and "Workers already in Kuwait are not covered". Nahid came in about 2016 (VC0038).
- His company works at a ministry. If that is a government contract, the driver minimum is KD 120, not 150.
- In the same interview he first said eight hours (VC0040). The body text notes this; the summary drops it.
- This comparison was already in the old text, but the new sentence repeats it.
- Fix: "Only 1 of the 4 gave his own pay: Nahid, KD 150 a month, for two shifts of 8 hours [JL0101, VC0040]. The Embassy's minimums (KD 150 for a private-company driver, KD 120 on a government contract, for 8 hours) cover only visas issued from August 2025, so not him (Kuwait guide, What the job pays)."

**S16 OK.** The table became a list. Every number matches WK0171–0173: UAE 107/120/134/46/323/58/0/0, Maldives 28/22/54/60/67/79/102/57, Serbia 21/0/3/4/1/0/73/175.

**S17 OK.** B_Tmtijmd7Q 2:02: "কন্টাক্টে গেলে ... 7,000, 5,000 প্লাস ... নরমালি ... 3,200 টাকা স্টার্টিং" (dirham). He is Shakib (0:01). His claims are `heard`, and the sentence says he doesn't give his own cost. "No rider on video said what he paid" fits the five riders counted.

**S18 OK.** JV0032/33 are `heard` from a cook, and the sentence says he "doesn't build". "Overtime pay rare on islands" is a little softer than his "আইল্যান্ডে কিন্তু আপনি ওভারটাইম পাইবেন না" (on islands you won't get overtime); that is acceptable. JV0060 ("লেবারের বেতন অনেক কমাই দিছে") is attributed to Joy.

**S19 OK.** d2fSPNmPYlI 22:03: "টাইসিল কাজ করি ... প্রতি মাসে আমার 50-60 হাজার পরে ... খাওয়া কোম্পানির". The room comes from the old text, and the transcript is muddled here. No change.

**S20 OK.** Ismail ("bangla taka 30,000", after food), Ripon ("Around 500 or 400", after dormitory, food, bus and phone), Sabbir ("১৪০০ রিয়াল বাঁচবে", after food and small things). All three are amounts left after living costs. The bases are close but not identical; the part's lead line says so ("Keeps is before loan payments").
- Side note: Ismail has two person ids (nk-ismail-kuwait-cleaner and ismail-cleaner-kuwait).

**S21 MINOR.** "We found no herder who said what he paid to come, and none who left the job."
- The doc's own paragraph above has the Channel Satkahon man in the desert (X4uexoQjSRY). He says "কয়েকটা উর [উট] ছাড়া আর কয়েকটা কুত্তা ছাড়া কিছু দেহি না" (I see nothing but a few camels and dogs) and "তুই ৪ লাখ টাকা নিছস" (you took Tk 4 lakh). He also says he is coming home in a few days ("আর মাত্র কয়েকটা দিন ... আমি আসতাছি").
- He never names his job, so "herder" is a likely reading, not certain.
- Fix: "We found no herder who named his job and said what he paid; the man filmed among camels by Channel Satkahon paid Tk 4 lakh and said he was going home [VB0029]."

**S22 MINOR.** WN0002 checks (cXQNzoh0Eo4: "২৮, ২৯, ৩০ যদি ওভারটাইম বেশি হয়"). The comparison does not.
- Problem: her 2024 take-home (Tk 26,000) is set against today's JD 130 basic. The doc itself gives the 2024 basic as JD 125 (JJ0008).
- Fix: "about Tk 26,000 a month in 2024, more with overtime [WN0002], when the basic was JD 125, about Tk 21,000 [JJ0008]."

**S23 ERROR.** "Of the 16 men who flew to Kuala Lumpur with the hotel worker in December 2022, only he and his friend were still at the hotel in 2025."
- INCSuELaTYw 4:23–4:31: "একসাথে ১৬ জন আইছিলাম একটা ফ্লাইটে। তো সবাই কিন্তু আলাদা আলাদা হইয়া গেছে। আর আমরা দুইজন আছি একসাথে। আর একই হোটেলে কিন্তু কাজ করি।" This means: 16 of us came on one flight; everyone went separate ways; we two are together, and work in the same hotel.
- The 16 includes him, so "16 who flew with him" is wrong.
- He never says the others ever worked at the hotel, so "only he and his friend were still at the hotel" invents an attrition rate.
- Fix: "Of the 16 who flew to Kuala Lumpur together in December 2022, he and one friend are the only two still together, at the same hotel, in 2025; the rest went separate ways [VA0046, VA0047]."

**S24 OK.** The lead line checks: seven months, Kishoreganj, BD Jahangir Vlog, September 2026 (WK0073, cqnatKcE7ms).
- Side issue in the next bullet (not in the sample): "the cleaners on video get KD 75". Ismail gets KD 98 [WK0028] and the Sarail cleaner KD 95 [VC0006]. Better: "most new cleaners on video get KD 75".
- See "Lost" for the company name.

**S25 OK.** YVOdMk5ecSI 1:20–1:35: "আল খারিজ এই ধরনের বিজনেস খুব ওপেনলি করা যায় ... রিয়াদে এই স্ক্রাপের বিজনেসগুলো ওপেনলি করা যায় না". At 4:11: "20, 30 হাজার রিয়াল ক্যাশ লাগবে". At 0:43: "একটু পুলিশের ঝামেলা আছে".

### Lost in the rewrite

Most cuts are advice or "our sum" lines, which the method allows to go (rule 3). The true, sourced details that went are the bold ones.

- **Welder in Kuwait:** "He calls the company 'Combite Group'. We think he means Combined Group, but check the name on the visa." This is a true detail from his own words, now gone. Also cut: "If food takes the KD 25, Tk 7 lakh takes about 10 months to earn back..." (our sum) and the Ask line ("which kind of welding is the job, am I paid while I train, and what happens if I fail the test there?").
- **Maldives restaurant pay:** the old table had "USD 300 to 350, plus tips". The new line drops tips. Sd Faruk says tips run about 1,500 to 2,000 a month (_8bnboGFqgM 0:58 "২০০০ ১৫০০ টাকা টিপস আসবে"). Fix: "USD 300 to 350 at most, with room and food, plus tips of about MVR 1,500 to 2,000 a month, he says".
- **Maldives exchange:** "So USD 350 buys back only USD 270 to 300." This is correct arithmetic from JV0050/51 and useful. Also cut: "Ask someone there what it is like today before you pay."
- **Singapore:** "From S$18 a day, that leaves at most about S$390 (Tk 38,000) with overtime, or S$218 (Tk 21,000) without, before any rent." (our sum). "Overtime is never sure" went too, though Nuruzzaman says it himself (cpW9NYXztYw 1:11 "এই ওভারটাইম কিন্তু শিওর না"); it could come back as his words. "Use only the five approved centres, and ask for a test date in writing" became "The approved centres are listed there", which loses "five" and the ask.
- **UAE riders:** "Pay nobody for a UAE rider visa today. If it opens again, reckon with about Tk 5.5 lakh before you earn for yourself..." (our sum), and "Ask if the app guarantees a monthly minimum".
- **Maldives bike:** "So count on the bike being the employer's. Ask who pays fuel, repairs and fines."
- **Serbia:** "At that rate the first 17 or 18 orders of every day go to the company (our sum)." The arithmetic is right (3,000 / 172 = 17.4).
- **Kuwait:** "So ask how many people the visa has passed through." Also "Don't be told the rule makes it impossible, or that it doesn't matter."
- **Herders:** "often alone" (no source given in the old text either).

### Readability

The rewritten parts are mostly still a usable guide: cases keep a name, place and year, sellers are named as sellers, and the "What people who went found" paragraphs are short. The weak spots are repetition and counting language:
- The load-unload part gives the same 6/4/4/8/5 counts twice, once as a list and again in the summary.
- Saudi cleaning repeats its pay figures three times: Pay, Does the pay come, and What people who went found.
- Some summaries drift into research-log phrasing ("Of the 3 who have been there seven years or more, 2 ..."; "4 of the 9 gave it").
- Cutting all "our sum" and "Ask" lines leaves several parts (welder, UAE riders, Maldives) with no practical next step. A short Ask list at the end of each part would restore that without breaking the method.
- claims.csv has at least three people under two ids each (Ripon, Ismail in Kuwait, Shipa). The counts I checked still treat each as one person, but this should be merged before it causes a double count.

---

## Check: Other destinations, video-method rewrite (sample of 25)

16 OK, 8 MINOR, 1 ERROR, 0 can't check. Error rate = 1/25 = 4%.

All transcripts were found in global/other-destinations/sources/. For each item I read the quoted passage at its timestamp, the fact rows in facts.csv, and the speaker's rows in claims.csv, and compared the area with doc-before.md.

### Per item

**S01 MINOR** (Australia, What goes wrong). "Three people on three channels tell of it." The count is three people on three channels: Kamal Hossain (C M Aminul Bahar, own, sells (customer)), Sachibur Rahman (Jamuna TV, own: "আমাদের থেকে ফিঙ্গার নিছে" = "they took our fingerprints") and the Nilphamari man (Channel 24). The problem is the third man. The doc says he "says he saw how such visas are made". In p53FdpE5fLs at 4:56 to 6:27 he is an anonymous informant ("পরিচয় গোপন রাখার শর্তে" = "on condition his identity is hidden") who explains the trick in general terms: "এরাই হচ্ছে আবার দেখা যাচ্ছে গুলশানে আপনার ফিঙ্গারও করে আসে" ("these same people even get your fingerprints done in Gulshan"). He never says he saw it. claims.csv C0943 marks him `saw`, which is generous; he could be read as `heard`, and then only two people count. Kamal is also the host's customer, so his case is one customer's case.
Corrected: "...A man in Nilphamari who showed Channel 24, without giving his name, how such visas are made says the makers even take victims to Gulshan to give fingerprints so it looks real (June 2025) [VG0016]." The lead line should become "Two people tell of it from their own case, and a man who showed Channel 24 how the fakes are made says the same."

**S02 OK** (Spain). The three first-hand men all come from Hasan Bro: the Habiganj rider, the Chunarughat rider and the Madaripur shop worker. No woman worker, no one who came straight from Bangladesh, and no one refused appears in claims.csv. The shop worker has a card, but he never says how he got it (xeOPyw6uiAc 0:50, 1:54), so "no one who got papers by the two-year road" holds. One small point: the TRAVEL TALES presenter, who says he works legally in Spain, has one `own` claim (C1225, on flight discounts). It doesn't touch this sentence, but the previous sentence ("Everything we know first-hand ... three men") ignores him.

**S03 OK** (Spain). 1-cVV9SAf4I at 10:32: "একটা বাসায় করা যাবে আটজনের ... 10 12 টা কইরা ফেলে, এটা অটো ক্যানসেল হইয়া যায়" = "one address can take eight ... if he puts 10 or 12, it is cancelled automatically". The sentence matches. The transcript doesn't label speakers, so I couldn't confirm it was the Chunarughat rider who said it.

**S04 OK** (Cyprus). CQ0120 (NByHgGr6gYI, second 198): "কাজ করার উদ্দেশ্যে আসবেন ... ডিপোর্ট কইরা বাংলাদেশে পাঠায় দেবে" = "if you come to work, they will deport you to Bangladesh". CQ0114 (4fGxJm7xiqk, second 160): "প্রায় ৬০% মানুষের আমি এমন দেখছি" = "I have seen this with about 60% of people". It is correctly called an impression and not a count. Nothing was lost against the old text.

**S05 MINOR** (France). "...others got EUR 400, some 200 and some nothing [VH0013]." In 0w11Fm9H6-8 at 3:04 to 3:35, Sayem says the EUR 400 (200 rent plus 200 food) was the old system. Now people given state housing get 200, those who refuse the housing may get nothing ("এক টাকাও দেয় না"), and "অনেক ক্ষেত্রে আবার ৪০০ ইউরোও দেয়" = "in many cases they still give 400". The sentence drops the condition attached to "nothing" and the fact that 400 was the old rate.
Corrected: "...He said the allowance used to be EUR 400 (200 for rent, 200 for food); now those given state housing get 200, some still get 400, and those who refuse the housing can get nothing [VH0013]."

**S06 OK** (France). tmbO-JR8JX8: he came on 6 August 2017 (0:20). At 3:06 he says "ফাইল শেষ হয়ে গেছে সরকারি পাতাটা বন্ধ হয়ে গেছে" = "the file ended, the allowance stopped", and he has no papers (0:28). "Refused" is a fair reading. The count of two is right.

**S07 OK** (France). FQ0082 at second 589: "১০ লাখ, ১৫ লাখ, ২০ লাখ টাকা খরচ করে এখানে আসে" = "they spend 10, 15, 20 lakh to come here". It is the interviewer's own claim (C1162, opinion), and the sentence attributes it and adds "he gave no case". The "We think it is one thing..." line from the old text was correctly removed.

**S08 MINOR** (Portugal). "...about fifteen men and at least five women..." claims.csv has 20 Portugal speakers across 20 videos; the doc says 19 videos, possibly leaving out the AI-voiced প্রেক্ষাপট narrator. The method asks for exact counts, not "about". b7Z8nXO6ZUg alone has at least six women: the woman 24 years there (1:31), Sharmin (3:24), Aliya (5:35), Farzana Sultana (6:40), Dr Parsana (7:10) and the staff nurse (7:47, possibly the same person as Dr Parsana). Boni Mirza (4:49) probably makes seven. The old text said "at least six"; the rewrite lowered it to five. claims.csv records only three of these women as speakers.
Corrected: "...19 videos made between 2022 and November 2026, in which 15 men and at least six women who live or lived in Portugal speak."

**S09 OK** (Laos). VG0012 (44oNS4taJfQ, 6:04): "সে ম্যানপাওয়ারই বন্ধ করে দিছে" = "he [the ambassador] stopped manpower altogether". SQ0020 = 692 cleared in September (OEP). The presenter's claim is correctly set against the official count, and he is labelled as a sender.

**S10 OK** (Fiji). In wP01JiAytTI, Habibur Rahman (0:02), Jamalpur (0:34), "তিন-চার মাস" = "three or four months" (0:06). Abu Sanowar (2:48), Pabna (2:55), "নয় মাস" = "nine months" (3:14). The site is "ফিজির নান্দিতে" = "in Fiji's Nadi" (2:40), next to the hotel (2:26 to 2:36). Published 16 Dec 2024.

**S11 OK** (Fiji). G40bf1ekO0A: Hiron from Netrokona, crane driver (0:43). Mostafa from Tangail, "শূন্য হাতে ফিরেছেন" = "came back empty-handed" (1:24). Both speak in their own voices. Published Feb 2024.

**S12 MINOR** (Fiji). "Both men ... went through the unlicensed travel agency Channel 24 found." At 2:09 to 2:19 the report says that more than 100 Bangladeshis like Hiron and Mostafa are stuck, then "তাদের দেওয়া তথ্যের ভিত্তিতে ... উত্তরা শান ট্রাভেল এজেন্সিতে যাই" = "based on information they gave, we went to Shan Travel Agency, Uttara". It never says that Hiron and Mostafa themselves went through Shan, and Mostafa went after a Facebook advert.
Corrected: "Channel 24 traced the men stuck in Fiji, Hiron and Mostafa among them, to an unlicensed travel agency in Uttara [IQ0093, VF0004]."
**Same paragraph, outside the sample, a real error:** "Habibur Rahman and Rakibul Islam Hridoy don't say" how they came. Habibur does say, at wP01JiAytTI 0:11: "এখানে আমার এক চাচা থাকে তো, উনি নিয়ে আসছে" = "an uncle of mine lives here; he brought me". claims.csv C0789 records this. So the paragraph should say that 2 of the 4 men still working came through relatives (Habibur, Mukhlesur), Abu Sanowar dealt with no broker, and Rakibul doesn't say.

**S13 OK** (Mauritius). In 9_WCGvnceCk, IQ0058 at second 270 is "১৯৫০০ ... আট ঘন্টা" = "19,500 ... eight hours", and VF0016 at second 288 is "আমি নিচে পোস্ট এ কাজ করি" = "I work in the lower post". They are two people (creators.csv mbe-supermarket-6yr and -lower). Shimul's figures are general, not his own, so "only two" holds.

**S14 OK** (Mauritius). MBz6fCZfcwA (Mission T World, published 18 Dec 2025) is an arrival-at-Dhaka video titled "7 Years in Mauritius". The transcript gives no pay or cost figures.

**S15 OK** (Mauritius). VF0015 (PVofPm3QDP8, 4:30, published 4 Feb 2025): "দালাল মুক্তভাবে যেন খুব কম খরচের মধ্যে আসতে পারে ... আমি এই ব্যবস্থা ইনশাল্লাহ করে দিব" = "so they can come without brokers at very low cost ... I will arrange it". The offer is stated in the sentence, and the trust limits match creators.csv (no own case, scripted, no score).

**S16 OK** (Seychelles). claims.csv: Ashik, 2 videos from May 2025; Sharif, 5 videos up to 5 Nov 2026. Two people; the K Danger2 presenter's claims are all heard or opinion. The span is right.

**S17 MINOR** (Seychelles). "Sharif Hossain made five of the videos [IQ0124]." The count of five is right (GIfAbozT_eE, K2gjOhe3QS8, PCvnH1H1DvM, Py3lNWlhzlE, mzH85YsVlHI), but IQ0124 is a pay-range fact from one video and doesn't support the count. Cite the five videos' facts (for example IQ0124, IQ0202 and the others), or drop the citation and state the count in the "Who speaks" line.

**S18 MINOR** (Romania). "Rafik, whose company refused him at the airport in Romania in 2025..." Km2wgzGewR4 (published 10 Sep 2025) never dates the trip. At 0:00 he says he hasn't posted "অনেকদিন যাবতই" ("for a long time"), and at 4:22 he is already in Qatar ("আমি এখন কাতারে আছি"). The year 2025 is the upload year, not the story's year. The interview in India (0:38, "ইন্টারভিউ দিছি পরে ভিসা পাইছি ইন্ডিয়াতে") is right.
Corrected: "Rafik, whose company refused him at the airport in Romania (he told it in September 2025, without a date), also had his interview in India [RQ0166]." The same "in 2025" appears again at lines 1501, 1520 and 1539.

**S19 ERROR** (Romania). "Everything we know first-hand about work in Romania comes from four men." claims.csv has a fifth: arif-rider-romania-2025, a Bolt food-delivery rider in a Romanian city (VOICE OF ARIF, sYSspbHoJP8, Aug 2025), with seven `own` rows (C0771 to C0780). Examples: 1:46 "১ কিলোমিটারের জন্য আমারে দিচ্ছে হয়তো ১০লেই" = "for 1 km they give me maybe 10 lei"; 8:43 "15 মিনিটে আমি ইনকাম করছি 22 লে" = "22 lei in 15 minutes"; 17:47 "আমার টার্গেট হচ্ছে 100" = "my target is 100". He is not in the doc at all. Of the four named, one (RQ0049) is a news investigation, not a video.
Corrected: "Everything we know first-hand about work in Romania comes from five men: Rafik ...; a man who landed in July 2024 and told a news investigation ...; Lutfor Rahman ...; Emdadul Parvez ...; and Arif, a Bolt food-delivery rider who filmed a working day in August 2025 (VOICE OF ARIF)." His own figures (about 10 lei for a 1 km midday trip, a target of 100 lei a morning and 100 to 150 more later) also belong under "Food delivery", which now rests only on Dulal Vlogs' heard figures.

**S20 OK** (Serbia). This is a caveat and correctly carries no citation.

**S21 OK** (Russia). 1kf-g1AjwLs at 0:08: "এরপর আমি বিভিন্ন ফেসবুকে ওদের অ্যাড দেখি" = "then I saw their adverts on various Facebook pages". SRM is named at second 70 (VB0027). Every old fact in item 2 is kept.

**S22 MINOR** (Russia). "Hundi is illegal." The sentence now has no citation; the old version shared XQ0112, and XQ0111's claim text says "which is illegal" from the presenter. Every sentence must be cited, and this is a legal claim that needs an official source, for example from global/money.
Corrected: keep the sentence and cite an official fact on hundi (Foreign Exchange Regulation Act / Bangladesh Bank), added to facts.csv.

**S23 MINOR** (Belarus). "The presenters of three channels say Tk 7 to 10 lakh: Probashi Shahin..., Deshi Bhai On Fire and InfoBangla." The sentence is unchanged from the old text, but it breaks method §4 ("never average them into a range that neither said"). XQ0124 (iOATkFRKw7A, second 438): "আট থেকে ৯ লাখ" = 8 to 9 lakh. XQ0127 (SvTG9XYk63k, second 178): "৮-১০ লাখ" = 8 to 10. XQ0129 (7kB4JSTwiVo, second 206): "৭ লক্ষ থেকে ১০ লক্ষ" = 7 to 10, and that is a package price.
Corrected: "Presenters of three channels, none of whom went: Tk 8 to 9 lakh (Probashi Shahin, June 2026), Tk 8 to 10 lakh (Deshi Bhai On Fire, June 2025), Tk 7 to 10 lakh for visa and flight (InfoBangla, June 2025)."
The list line about Alamin's pay is OK: a2T6iIG5L5w 0:44 "মাসে ... দুইবার সেলারি" ("salary twice a month"), 1:09 "2200 ... ওভারটাইম নিয়া" ("2,200 with overtime"), 1:23 "বেসিক ... 1300" ("basic 1,300"), 1:50 "আগের বেসিক আছিলো 1100" ("the old basic was 1,100").

**S24 OK** (Mongolia). db3SqfrYZ8E at 2:58 to 3:16: BMET's additional DG and deputy director would not speak on camera, "তবে মঙ্গোলিয়ার শ্রমিকেরা চীন দূতাবাসের সহায়তা নিতে পারবেন বলে জানানো হয়" = "but it was said that workers in Mongolia can seek the China embassy's help". Saying BMET officers said it is a fair reading. The hotline matches XQ0143. This is more careful than the old "which also covers Mongolia".

**S25 OK** (Algeria). Q7aWJDsdxcc (Italian Info 2.0, published 5 May 2025): court and camp (13:46 to 14:14), "ট্রাকে গরু ভরার ট্রাক" = "a cattle truck" (14:39), "সারারাত গাড়ি চালাবে" = "they drive all night" (15:07), the Algeria-Niger zero point (14:56), "তিনবার ধরা খাইছি" = "I was caught three times" (15:36). Everything in the sentence is in the source. Not in the doc, but in the same passage (15:46 to 15:59): drivers wait at the drop-off point, take people back in and phone their families for money. That is a ransom step a reader would want.

### Lost in the rewrite

- **Portugal (S08):** the old text had "at least six women"; the rewrite says "at least five". The transcript supports six or more.
- **Russia (S22):** the old text "Hundi is illegal, and the dealer can keep your money [XQ0112]" was split. The dealer point is kept and attributed, but "Hundi is illegal" lost its citation.
- I found nothing else true that was dropped in the sampled areas. The Fiji old "A second man, who answered a Facebook advert, hurt his foot" is kept (Mostafa, VF0003, IQ0188), and so is the old Shan agency detail (VF0004, IQ0094). The old "Anyone can be sent to give fingerprints" (Australia) and France's "What decides it. We think..." were our own opinion and were rightly removed.

### Readability

The "Who speaks on video" paragraphs work. They name each person with role, place, year and channel, say once who is missing, and the rest of each section then reads as a guide, not a research log (Fiji, Mauritius, Belarus and Laos read best). Some are getting heavy: Fiji's runs about ten clauses before any money figure, and Portugal's "Much of this part and the next comes from 19 videos..." opens with research narration a worker doesn't need. "It can't show how often things happen" is repeated in nearly every country; once in the intro would do. Two "We think" lines of our own remain, in Australia (line 105) and Russia (line 1870, "We think nobody can tell from the papers"), as do "we would not go" and "we would wait" in "In one minute". Australia and Russia weren't among the countries before-after.md says were cleaned. The counts are mostly exact and carry their denominators. Romania's count is the exception: it misses a whole first-hand speaker.

---

## Check: Dalal scams video-method rewrite (sample of 25)

17 OK, 5 MINOR, 3 ERROR, 0 can't check. Error rate = 3/25 = 12%.

What I read: METHOD-videos.md; the sample; doc.md lines 76-125 and the items in context; the full diff `git diff HEAD~4 HEAD -- global/dalal-scams/doc.md`; before-after.md; claims.csv rows for every cited id; facts.csv rows; the transcript passage at each timestamp in global/dalal-scams/sources/yt-*.md (all present), the Prothom Alo file pa-2026-06-18-7czazo9ci2.md, and seller-signs.csv / videos.csv for seller evidence.

### Per item

**S01 OK.** SC0013, jpUCiWvs5Hw 8:22-8:27: "গ্রুপটা 27 জন লোক গেছে গা। 27 জন লোক গিয়া কাজ করতেছে … স্যালারি ঠিকমতো পাঠাইতেছে" (27 went, are working, salary comes). Matches. "None follows someone who … got the job promised" can't be proved across all ~40 videos, but I found no counter-case in the parts I read.

**S02 OK.** SC0008 (IeCUtAXZc_M 281s): "যে টাকা জাহিদ তুলে দেন মেয়ে জামাই … লিমনের হাতে" (Zahid handed the money to his son-in-law). The old line "So the man you know may not know either" was our own inference, not a fact.

**S03 OK.** SC0011, p53FdpE5fLs 1:49: "আমার ছেলে আছে ছেলের কসম দিয়ে বলতেছি … একটা টাকাও মারবো না" (I swear on my son, I won't take a single taka). The offer was Portugal, Italy or Malta (1:23), and 2:16 says the trap is set "ফেসবুকের প্রচারণায়" (through Facebook adverts). "A seller may send a first group" is a fair rewording.

**S04 OK.** VM0009, aAYSfW8qLMk 0:16-0:54: "আমাদের চোখের সামনে দেখা … গ্রামগঞ্জে সাধারণ মানুষের কাছ থেকে লক্ষ লক্ষ টাকা হাতিয়ে নিছে" (we saw it with our own eyes; brokers took lakhs from ordinary village people). SC0126 at 2:02 is a rhetorical question, and the doc now presents it as one. The year 2021 has support: at 4:05-4:09 he says "২০২১ সালে যদি মেডিকেল চালু না হয়, ২০২২ সালেও পারবো না। কারণ ২০২২ সালে মালয়েশিয়া নির্বাচন" (if medicals don't open in 2021, not in 2022 either, because of the 2022 election). That suggests the November 2026 upload is old 2021 material, maybe a reupload. No number rests on it, so OK. The trail should note this.

**S05 OK.** SC0037, Zub0Gp2slG8 4:31: "বিকজ আপনাকে যে মেডিকেল করাবে, করায়ে নিলে হচ্ছে দে উইল গেট কমিশন" (whoever gets you to do the medical gets a commission). There is saved seller evidence. At 3:24 he says he is CEO of Fayaz International, RL 2824, Banani, and the OEP list confirms RL2824 FAYAZ INTERNATIONAL. In the captions he says "আমরা … সুযোগ দিয়েছি … সৌদি আরবে যাওয়ার" (we have given someone the chance to go to Saudi Arabia). He is labelled as a seller, and the sentence is attributed to him.

**S06 MINOR.**
- **Sentence:** "Kamal Hossain, a driver cheated over Canada and Australia jobs in 2024, …"
- **Evidence:** VM0005, DLRn4223gWk 6:14: "লিংকের মধ্যে দেখা যাইতেছে সে এলএমআই জব লেটার, তারপরে … স্টিকার ভিসা … এই লিংকের ভিতরে এরা টাকাগুলো আস্তে আস্তে নেয়" (the link showed an LMIA job letter and a sticker visa; through this link they take the money bit by bit). That part is correct.
- **The year:** the only 2024 is at 2:52, "২০২৪ সাল থেকে আমার স্বপ্ন ছিল" (from 2024 it was my dream). That dates the dream, not the fraud. The video is from July 2025.
- **"Driver":** this rests only on "আমি গাড়ি থেকে ইনকাম করে" (I earn from the car, 8:50). Acceptable.
- **Unlabelled customer:** he came on an appointment ("অ্যাপয়েন্টমেন্ট নিয়ে এসেছেন", 2:40) with C M Aminul Bahar, who sells consultations ("আমাদের কোনো সার্ভিস নিতে চাইলে … হোয়াটসঅ্যাপ নাম্বারে অ্যাপয়েন্টমেন্ট বুক করে", 2:19). By rule 1 he may be a `sells (customer)`. claims.csv says `none`.
- **Fix:** "Kamal Hossain, a driver cheated over Canada and Australia jobs (on the channel of C M Aminul Bahar, an immigration consultant he had come to see, July 2025), was sent a link …"

**S07 ERROR.** The count is wrong.
- **Sentence:** "Of the 6 cases above that say when the money was paid, 3 paid almost everything before they saw any paper … 2 paid Tk 16 lakh … 1, the man with the Australia visa …"
- **Mixed units:** "3" counts the three Oman men as one case ("all of it for Oman, for three men", SC0007: "এদের প্রত্যেকেই … দিয়েছিলেন", each of them gave). "2" counts two RTV payers as two. Counted by person, the first group is 5, so the total is 8, not 6.
- **Not "above":** MR0080 (Bagerhat man, Serbia) is not in the cases above. He appears later, under The passport kept by the dalal. His Tk 2.5 lakh was a deposit on signing the contract ("আড়াই লাখ টাকা জমা দিয়ে স্বাক্ষর করেন চুক্তিপত্রে", _49LtfahuMg 0:43). His full price is never given, so "almost everything" is not supported.
- **Cases left out:** these cases above also say when money was paid.
  - The Narsingdi woman paid Tk 60,000 when her passport was ready (SC0002).
  - The Al Safa man paid Tk 50,000 with the passport, then Tk 9 lakh in steps (SC0025, SC0156).
  - The garment worker paid Tk 2.5 lakh first and his last Tk 1 lakh at the airport (SC0159, SC0017).
  - The Keraniganj man had paid Tk 4 lakh by the fingerprint stage (SC0004).
- **Fine:** SC0160 and SC0016 are one man (jpUCiWvs5Hw 3:07-3:11, "সাড়ে তিন লাখ … প্রথমে তিন লাখ … টিকেট হওয়ার পরে ৫০ হাজার", 3.5 lakh in all, 3 lakh first, 50,000 after the ticket). He is correctly counted once.
- **Fix:** "**When the money went.** Of the people above who say when they paid, the Uzbekistan worker paid Tk 3 lakh of Tk 3.5 lakh before any paper [SC0160, SC0016], and the three men going to Oman paid all of it before they had the visas checked [SC0007, SC0009]. The garment worker paid Tk 2.5 lakh first and his last Tk 1 lakh at the airport [SC0159, SC0017]. The Narsingdi woman paid Tk 60,000 when her passport was ready [SC0002]. The man who paid Al Safa paid Tk 50,000 with his passport, then the rest in steps [SC0025, SC0156]. The RTV student paid Tk 16 lakh after he saw a visa and a BMET clearance [SC0032]. The man with the Australia visa had it checked when he had paid Tk 50,000 of Tk 5 lakh, and lost only that [SC0045, SC0047, SC0053]. These cases were chosen by TV programmes and video makers, so they can't show which order is most common." Leave out MR0080, or move it there and give it as a deposit with the total unknown.

**S08 MINOR.**
- **Sentence:** "2 paid Tk 16 lakh after they saw a visa and a BMET clearance, both fake visas [SC0032, SC0035]."
- **Evidence:** SC0035, nv1JAQczmEE 1:21: "BMET কার্ড পাওয়ার পরে 16 লক্ষ টাকা দিছে। আমি কিস্তির থেকে … টাকা উঠাইয়া দিছি" (16 lakh was paid after the BMET card came; I raised it from instalment loans). This second speaker mentions only the BMET card, not seeing a visa. The diarization puts all interviewees under "A", and the identical Tk 16 lakh plus "দিছে" (he paid) suggest it may be a parent paying for another young man. It follows the line about 19 such cases, so it is probably a different case. "2 paid Tk 16 lakh" also reads as Tk 16 lakh between them.
- **Fix:** "Two paid Tk 16 lakh each: a student after he saw a visa and a BMET clearance, and another family after the BMET card came; both visas were fake."

**S09 OK.** SC0070-72, 1YEvdLChW2c 0:06 and 112/201/374s: these are warnings, so they are opinion. The seller label has saved evidence in passes/2026-12-17-jobs-study/roads/seller-signs.csv. For sE0gIuJHxf8 (same channel) it records "offers a visa or job; agency", with WhatsApp numbers in the description. "He names no one who came on them" matches the transcript.

**S10 MINOR.**
- **Sentence:** "There is no fee, says a travel agent who sells visas …; the ministry's own handling in December 2026 fits his steps [MR0082]."
- **Evidence:** y8fvEaGjMXo 4:18: "কিছু নিয়মের মধ্য দিয়ে যেতে হয়, যেখানে ১ টাকাও ফি লাগে না" (you go through some rules, where not one taka of fee is charged). Seller evidence: the same channel (ARJ Tours & Travels) has trL64iWzfBM, "সরাসরি কোম্পানি ভিসা" (direct company visa), in global/videos.csv. That part is OK.
- **Overclaim:** "fits his steps" goes beyond the evidence. MR0077 shows only that the ministry returned passports on written complaints. It says nothing about a fee or about writing to the Director General with copies.
- **Fix:** "…, says a travel agent who sells visas; in December 2026 the ministry did return passports first to those who had complained in writing [MR0082, MR0077]."

**S11 OK.** MR0080, _49LtfahuMg 0:46: "এখন দেড় বছর ধরে ঘুরছেন পাসপোর্ট ফেরতের জন্য" (going round for a year and a half for his passport). MR0119 at 0:38 confirms Platinum Overseas. The man himself says "সাত মাস আটকে রাখছে" (kept it seven months, 0:52). That is not a conflict for the doc.

**S12 OK.** VM0010, _49LtfahuMg 1:28: "বিএমটির তথ্য বলছে তিন বছর আগে অনুমোদন পেলেও একজন কর্মীও পাঠাতে পারেনি প্লাটিনাম ওভারসিজ" (BMET data: licensed three years ago, it sent not one worker). VM0011 at 1:09 is right too.

**S13 OK.** SC0099, tzKW-CnlQyI 6:27: "19শে ডিসেম্বর বিকেল 3 টায় 23 হাজার টাকায় চুক্তি হয় দালালের সাথে" (the deal with the broker was made at Tk 23,000). At 5:45 Team Taalash is the party trying, so "the reporters" is fair. SC0100 at 6:42 shows "fit" on the website by 10 pm. VM0007 (in the captions): "অনলাইন করানোর টাকার আশা বইসা রইছে" (they sit waiting for the money to put it online).

**S14 MINOR.**
- **Sentence:** "What people paid for Serbia in 2026: three videos, each giving a range without a single named person's bill."
- **Problem:** the three are reported correctly, but the heading implies the doc has no named bill for Serbia in 2026. It has three: Abhijit Ghosh (RTV, September 2026) paid Tk 16 lakh (SC0032), Giasuddin paid Tk 3.5 lakh (VM0011), and the Bagerhat man paid a Tk 2.5 lakh deposit (MR0080).
- **Fix:** add one line: "Named cases in this doc: a student paid Tk 16 lakh for a visa that was fake [SC0032]; two men paid Platinum Overseas Tk 2.5 lakh and Tk 3.5 lakh and did not go [MR0080, VM0011]."

**S15 OK.** BQ0007, c6GkRHVYpzE 0:04 (EKHON TV): "10 থেকে 12 লাখ টাকা খরচ করে সার্বিয়ার ভিসা পেয়েও" (got a Serbian visa after spending 10-12 lakh). Kind `heard` is right, and it is not counted.

**S16 OK.** BQ0008, L5z_HnmqAqI 1:42: "অনেকে 12 লক্ষ 13 লক্ষ টাকা দিয়েও সার্ভিয়াতে আসে" (many come to Serbia even paying 12-13 lakh). He speaks "from Serbia" (0:00).

**S17 OK.** BQ0009, gcfQ2q4V7ms 5:12: "১৪ লাখ টাকা, ১৫ লাখ টাকা খরচ করে যাচ্ছে, কোনো কাজ-বাজ পাচ্ছে না" (spend 14 or 15 lakh, find no work). The three ranges are kept apart instead of averaged into one range, which is right.

**S18 OK.** VM0006, DLRn4223gWk 10:16-10:56: "বিকাশে পাঠাইছি ২০ হাজার টাকা … এটা তো ভাই গাইবান্ধা … এজেন্টের নাম্বার" (sent 20,000 by bKash; it's Gaibandha; an agent's number). The customer point from S06 applies here too.

**S19 OK.** SC0084, p53FdpE5fLs 16:15-16:20: "তার বাবা আর বিকাশ ব্যবসায়ী এজাবুলকে ধরে নিয়ে যায় … ৪০ দিন জেল খেটেছেন এজাবুল" (the bKash trader Ejabul was arrested and served 40 days). SC0082 and SC0083 are right too.

**S20 ERROR.** The FV0124 sentence is correct: Prothom Alo, "ভুক্তভোগী একজন ওমানপ্রবাসী। গত বছরের ডিসেম্বরে তাঁর এক পূর্বপরিচিত ব্যক্তি …" (the victim works in Oman; last December a person he knew approached him). The list line that follows has the error.
- **Sentence:** "Two Bangladeshi workers there, on two channels, say they saw brokers there take money from newcomers to put them into a job."
- **Musafir BD 24 did not say he saw it.** At 6x8-ZcmYxCE 4:42-5:17 he speaks in general: "শত শত দালাল। তাদের সাথে দেখা করলে বুঝা যাইবো … এলার ধান্দারা হইলো গিয়া, আপনার কাছ থেকে … 300 রিয়াল নেয় … 1,000 রিয়ালও নেয়" (hundreds of brokers; if you meet them you'll understand; their racket is to take 300 … even 1,000 riyal from you). He names no case he witnessed. By rule 1 this is `heard` (a general fact with no source) or `opinion`, not `saw`. claims.csv has SC0128-0130 as `saw`.
- **The Pabna electrician:** "কিছু কিছু মানুষ আমাদের নতুনদেরকে বলতো যে 1000 রিয়াল দেন বা 1500 রিয়াল দেন" (some people used to tell us newcomers, give 1,000 or 1,500 riyal, Q53bPeOJlB0 25:31) is first-hand. But VM0002 "অনেক প্রবাসীরাই দেখা যায় রাস্তার পরে বসে আছে" (22:23) follows "আপনারা তো জানেন" (you know). That is general, so "he also saw" overstates it.
- **Fix:** "**In Saudi Arabia, after you land.** An electrician from Pabna who worked there from 2002 to 2022 says that after Covid men told newcomers like him to pay SR 1,000 or 1,500 for a job, then took it and vanished [VM0001]. A worker who runs the channel Musafir BD 24 says (November 2026) that such brokers take SR 200 to 1,000 …" Then: "He also says many newcomers end up on the street, unable to find their sponsor [VM0002]." Set SC0128-0130 to `heard` and VM0002 to `heard`.

**S21 OK.** SC0143, 5dbW7RY7nv8 1:15: "১০ বছরের জন্য তারা ব্যান্ড হয়ে গিয়েছেন, মিথ্যা ডকুমেন্ট দেওয়ার জন্য" (banned for 10 years for false documents). At 1:33 there are 19 students. SC0144 at 2:03: "১ কোটি ২৬ লক্ষ ২১ হাজার ২৫০ টাকা" (Tk 1 crore 26 lakh 21,250). The Korea "one student and one programme" line is true, but see Readability.

**S22 OK.** MR0077, yPUXLhxP7mI 11s: "প্রাথমিকভাগে লিখিত অভিযোগের ভিত্তিতে ২২ জনকে তাদের পাসপোর্ট ও টাকা ফেরত দেওয়া হয়েছে" (in the first phase, on written complaints, 22 were given back their passports and money). MR0017 (TBS): "the highest Tk1.5 lakh". One problem sits next to this item: the 2022 lawyer before it (MR0091, M T Ullah) is `sells` in claims.csv but is not labelled as a seller in the doc. Same issue as S23.

**S23 MINOR.**
- **Sentence:** "A lawyer said in August 2025 that people under pressure from lenders and relatives end up in fights …"
- **Evidence:** wX61mjXWgy8: "ট্রাভেল এজেন্সিগুলোর সাথে বাক বিতণ্ডায় জড়াচ্ছে, মারামারিতে জড়াচ্ছে, কেউ কেউ … এলাকা ছেড়ে অন্য জায়গায় পালিয়ে বেড়াচ্ছে" (they get into quarrels and fights with travel agencies; some flee the area). That matches, though "relatives" is loose: the source says "মানুষের চাপে" (people's pressure) and bank instalment collectors. He is marked `sells` in claims.csv (LEGAL FIST), so by the brief he must be labelled. The claim is not about a step he sells, so this is a wording issue, not a wrong fact.
- **Fix:** "A lawyer who runs the legal-advice channel LEGAL FIST said in August 2025 that people pressed by lenders and loan collectors fight with the agency or flee their area; he gave no count [MR0092]."

**S24 OK.** MR0086, l0cWeLfyh0I 0:00: "অধিকাংশ মামলার ক্ষেত্রেই আপস হচ্ছে টাকার বিনিময়ে" (in most cases there is a compromise for money). No number backs "most", so "gave no count for that" is right.

**S25 ERROR.**
- **Sentence:** "The Home Ministry figures it gave: 3,320 trafficking cases filed in five years, 528 settled, and in 497 of those the accused were acquitted [VM0008]."
- **Evidence:** l0cWeLfyh0I: "৩,৩২০ টি মামলা হয়েছে। এ সময়ে নিষ্পত্তি হয়েছে মাত্র ৫২৮ টি। এর মধ্যে ৪৯৭ টি মামলাতেই খালাস পেয়েছে আসামিরা". নিষ্পত্তি means disposed of, decided by the court. It is not আপস (a compromise). Put next to "end in a settlement for money" and followed by "In law they can't be settled", "528 settled" reads as 528 compromises. That is a wrong fact for the reader. "Only" (মাত্র) is also lost.
- **Fix:** "The Home Ministry figures it gave: 3,320 trafficking cases filed in five years, only 528 decided by a court, and in 497 of those the accused were acquitted [VM0008]." Fix the facts.csv claim the same way.

### Lost in the rewrite

1. **"No skill, no schooling needed".**
   - Old: "**"No skill, no schooling needed"** [SC0046]. Sellers say it for Australia, Canada and Europe (see Fake Australia and Canada work visas)."
   - New: "the Australia seller told the same man".
   - The Europe part is true and is lost. Channel 24 Searchlight (p53FdpE5fLs 1:28-1:33) gives the Facebook pitch for Australia, Italy, Malta and Portugal: "লাগবে না কোন শিক্ষা বা প্রশিক্ষণ" (no education or training needed). Restore it with a fact from that video. The Canada part had no cited support; drop it unless a source is found.
2. **The passport-collection advice.**
   - Old, in bold: "**The moment you collect a passport with a visa in it, put it in your own bag, and don't let the broker "check" it.**"
   - It was replaced by the VM0012 detail (the broker's age/visa excuse). The new fact is good.
   - The advice was ours, not a fact, but it is the only practical step drawn from that case. The doc's own intro allows our advice ("advice with no number after it, are ours"). Losing it makes the section less useful. Recommend keeping both.
3. **Other cuts are fine.** These were our inferences or loose generalisations:
   - "So the man you know may not know either"
   - "There is no one pattern … He was lucky"
   - "We say: a job that can't wait one day …"
   - "It may be true, and still not worth the price"
   - "So a plan to pay the fees from part-time work can fail in the first term"
   - "Sellers advertise it on YouTube" → VIBE named
   - "Travel agencies advertise it" → "It is advertised"
   - The Malaysia "Tk 1 to 3 lakh in November 2026" was a misreading and is rightly fixed.
   - Nothing else true was dropped from the diff.
4. **Small drop.** "A lawyer who sees many such cases" lost "who sees many such cases". I found no transcript support for it, so the loss is fine.

### Readability

The guide still reads as a guide. The step order, the "Stop here" lines and the cases are intact, and most rewrites made the sources clearer without bloating them. The weak spots are added research-log lines that a worker can't use:
- "That is one student and one programme; neither gives a count."
- "he gave no count"
- "but gave no count for that"
- "that is his view, with no count"
- "these are his rules of thumb from the trade"

Each could be a short attribution, or go to facts.csv. The new "When the money went" paragraph is the hardest to read: bare numerals ("2 paid", "1, the man…") and a mixed count. Rewritten as named cases without a headline total, it would be clearer and correct. The top-of-section line on who is missing (TV news films people after they lose) is useful and short.

---

## Check of the Saudi Arabia video-method rewrite (sample S01 to S25)

13 OK, 5 MINOR, 7 ERROR, 0 can't check. Error rate = 7/25 = 28%.

How I checked: I read METHOD-videos.md, the trail README, creators.csv and the claims.csv rows for every counted person, the full word diff `git diff HEAD~4 HEAD -- countries/saudi-arabia/doc.md`, every cited facts.csv row, and the Bangla transcripts in countries/saudi-arabia/sources/ at the quoted passages (listed per item). Every transcript I needed was there. I also compared the counts with global/jobs/doc.md lines 89, 121, 264 to 294 and 345.

### Per item

**S01 OK.** "From YouTube videos and TV reports, 2018 to 2026." The men's road parts run from 2018 (cleaners) to 2026, and the women are dated 2013 to 2026 in their own section. The old pointer "For loading, house work, cleaning, warehouses and shops, see the Jobs abroad guide" was dropped here, but line 316 still points there.

**S02 OK.** **S03 OK.**

**S04 MINOR.** "two to two and a half years in chains". In yt-CCY5XXqo-fQ [4:17] he says "সৌদি আরবের একটি রেস্টুরেন্টে প্রায় দুই থেকে আড়াই বছর যাবত কাজ করছি" (about two to two and a half years in *a* restaurant in Saudi Arabia). He never says it was a chain. The day-off line [1:43] is right, and it is correctly told as his view.
Corrected: "In the view of the restaurant worker who runs Fardin life story, about two to two and a half years in a Saudi restaurant, owner-run restaurants usually give no day off and chains give one a week; he gave no count [YT0015, YT0017]."

**S05 OK.** RC0034 says this. Dropping "Don't copy him:" is right under METHOD 3, because it was our own advice drawn from one case.

**S06 OK.** In yt-Dpfgafxa1KA he says: [0:34] "একটা এজেন্সির মাধ্যমে" (through an agency); [0:58] Tk 3 lakh 70 thousand; [0:37] SR 1,000 and SR 5.5 an hour; [1:43] 9 basic hours; YT0004 says at most 2 hours of overtime a day at first; YT0008 says SR 300 to 310 for food; YT0009 says almost a year to repay. The start year "2023" is loose: in July 2025 he said "দেড় বছর" (a year and a half), so early 2024, but in September 2025 he said two years.

**S07 OK.** In yt-ZVKomqKhQ9Q he says: [1:25] "আমি আইছি আট মাস হয়ে গেছে" (it's been eight months since I came); [1:30] about two months' work; [1:40] "কি কোম্পানির? আমি তো কইতে পারি না" (which company? I can't say); [1:51] Tk 28,000 to 29,000. YT0106 says 24% is the ceiling, which supports "may charge up to".

**S08 ERROR (recount of the "14 men" paragraph).**
- Kawsar [VM0050] should not be in the group. In yt-PHQ8NBw_BAU he never names his visa, his job or a trade, and never says he paid for his status. The word "ভিসা" doesn't appear in the transcript at all; claims.csv has job "not said". So the paragraph has no basis for placing him among "men with no trade" or among the "Three [who] lost their status after paying for it".
- The three Independent TV men [VM0042 to VM0044] share one person id (-hPJ67g6H3M-fae4) in claims.csv. The transcript cuts between unlabelled speakers at [2:27] to [2:44], so I can't confirm three different people. The facts say "second" and "third" man, so the trail contradicts itself.
- Real Life Ujjal [RA0026] is wrongly described (see S09).
- The other ten persons hold up: the roadside man, the Times of Bangladesh driver, the Pordeshe Ami man, Probash Time, the Rtv man, the Ghatail loader, Musa, Zakir and the AC duct fitter (his "SR 3,000 to 4,000" is in yt-0z4BfjPfbzc [0:45] "মাসে 3000, 3500... 4000", but the cited VM0048 and VM0061 don't carry it).
So "14", "6 of the 14 ... were sent home or caught" and "Three lost their status after paying for it" all rest partly on Kawsar.
Corrected: "We counted 13 men with no trade, or none they went for, who told their own story on video, 2021 to 2026 ... Two lost their status after paying for it ... 5 of the 13 were sent home or caught". Move Kawsar to the deportation or huroob text as a man reported absent, visa not stated. Also give the three Independent TV men separate ids in claims.csv, or count them as "at least one".

**S09 ERROR.** "Only one of the 14 said his visa named load-unload [RA0026]". In yt-reallifeujjal-free-visa-cost-2025.md (bSgK_F7xxm0 around 5:46) he says "বর্তমানে আমেলাদি ভিসায় আমরা এই মুহূর্তে আছি" (we are on the amel adi visa right now). He then talks about other people: "যদি আপনি লোড আনলোড ভিসা আসেন ... ছোট মোয়াসায় থাকেন তাহলে ... 7000" (if *you* come on a load-unload visa and are in a small establishment, it will cost 7,000). He is on an ordinary-labourer visa, and the SR 7,000 is a general estimate, not his own cost. The S08 paragraph repeats this mistake ("a man whose own iqama on a load-unload visa ... costs him at least about SR 7,000"), and so does the iqama-traps paragraph (see Lost in the rewrite).
Corrected: "None of the men said his visa named load-unload (one, on an ordinary-labourer visa, said new free visas now come as load-unload [RA0028]), though 247,653 men were cleared under loading and unloading job names in 2025 and 125,097 in 2026 to 16 December [VM0001]." In S08: "a man on an ordinary-labourer (amel adi) visa who reckons the iqama on a load-unload visa under a small establishment costs at least about SR 7,000 a year (Real Life Ujjal, September 2025) [RA0026]".

**S10 MINOR (recount of the "8 men who cleaned" paragraph).** The 8 holds up: Emon (hM3bFzTBQ9w), Tajmul Islam (HzC8ORj7ZJk), the 2021 street cleaner (jmC1E32Vte8), Rony (hDkmvub37KM, one man though claims.csv gives him two ids), the man who runs Bp Shojib Khan (jcRLUaWzYJ8), Mohammad Amir Hossain (lyWT3edhm2o), Amir's brother, and Samrat (QOMOjUYBQR8). "told their own story or a brother's" is loose: the brother told nothing, Amir told his story, and the street cleaner's pay was told by the presenter. The jobs guide's 6 counts only cleaners who gave their pay, so 8 against 6 is explained by the brother and Samrat. The doc never says so, but the numbers don't clash. The clash is in S11.
Corrected: "We counted 8 men who cleaned or were put to cleaning: 7 who spoke on video and the brother of one of them, 2018 to 2025."

**S11 ERROR.** "Of the 5 who gave their own pay, all were on SR 400 to 650". The sentence lists only 4 people. Two more gave their own pay, both higher than SR 650:
- Mohammad Amir Hossain, lyWT3edhm2o [0:48]: "আমাদের এখানে বেতন হলো 1,000 টাকা বেতন ... খাওয়ার হলো নিজের, আর থাকা হলো মালিকের কোম্পানির" (pay is 1,000, food his own, room from the company; he says taka and means riyal). At [1:22] he says the broker promised SR 1,800 direct with food.
- Bp Shojib Khan, jcRLUaWzYJ8: "2018 সালে মে মাসের 22 তারিখে আসি ... দালালে সাড়ে পাঁচ লক্ষ টাকা নিছিল বেসিক বেতন ছিল 1100" (came 22 May 2018, broker took Tk 5.5 lakh, basic SR 1,100, food his own).

The 2021 street cleaner's "SR 600" is not his own words. In jmC1E32Vte8 the presenter says first "ছয় থেকে সাতশো রিয়াল" (600 to 700) [0:20] and then "পাঁচ থেকে ছয়শো রিয়াল" (500 to 600) [0:35]. The bases also differ (food given, food kept back, food his own), which the item gives per person but then sums up as "all ... SR 400 to 650".

global/jobs/doc.md line 294 has this right: "Six cleaners ... 4 of the 6 got SR 400 to 650 ... The two on SR 1,000 and SR 1,100 bought their own food". So this is a contradiction between the two guides, not a difference in how the group was drawn.

Corrected: "Of the 6 who gave their pay, 4 were on SR 400 to 650 a month: Emon ... SR 400 with food, a camp bed and the bus (October 2025) [VM0034]; Tajmul Islam, new at the Grand Mosque, SR 600 with SR 200 kept back for food (December 2022) [VM0035]; a street cleaner who paid Tk 5 lakh, put by the man filming him at SR 500 to 700 (December 2021) [VM0038]; Rony ... SR 650 with a room and his own food (2023) [VM0031, VM0032]. The other two bought their own food: Mohammad Amir Hossain, SR 1,000 from a labour supplier after a broker promised SR 1,800 direct with food (2022), and the man who runs Bp Shojib Khan, SR 1,100 basic with the municipality, who paid Tk 5.5 lakh in 2018 and moved from road cleaning to driving after six months."

**S12 OK.** In lyWT3edhm2o: [1:44] he slept on the stairs in winter; the fact says a mat under a bed; [5:45] to [5:54] "টেইলরের বিষয় কাজ করাবে, কিন্তু ... রোদের ভিতরে ... মাঠের ক্লিনারে দিছে" (they promised him tailoring work but put him cleaning a field in the sun). The 2022 date fits: five months before February 2023.

**S13 MINOR.** VM0062 (BEUSLyFdEBg, "সাপ্লাই কোম্পানি দিয়া লোকের কাজ করায়") is right. But claims.csv gives the McDonald's driver the same person id as the "man on a municipality visa since 2018" (bp-shojib-khan-presenter), and in jcRLUaWzYJ8 that man says he moved from road cleaning to driving after six months. The doc presents one man as two strangers. That is not a double count, but the reader should know.
Corrected: "The man who runs Bp Shojib Khan, who came as a road cleaner in 2018 and now drives for McDonald's, says its cleaners come only through supply companies (December 2026) [VM0062]."

**S14 OK.** VM0003 and VM0004 match the OEP group totals. Women plus men in 2026 come to 46,700, which matches the jobs guide.

**S15 OK.**

**S16 OK.** The 5 are Kamrul, the Panda worker, the supermarket worker with papers elsewhere, the SR 2,500 worker and the Noon rider. VM0002 matches.

**S17 ERROR.** "Of the 4 who work in shops, 3 work for someone other than the sponsor on their papers or through a supplier: Kamrul Hasan ...". In yt-1Q0kkF3HfYs, Kamrul says he came on a house-driver visa that his uncle got "free te" from a kafil [1:33] to [2:14], that the driving job never happened, and that the shop has a Saudi owner [2:36]. He never says whether the shop owner is his sponsor. global/jobs/doc.md line 345 counts him among those who "work for the owner". So the "3 of 4" rests on an inference, and it contradicts the other guide.
Corrected: "Of the 4 who work in shops, 2 work through a supplier or for someone other than their sponsor [VM0053, VM0055]; Kamrul Hasan of Narayanganj came in 2019 on a house-driver visa his uncle got from a kafil, never drove, and has worked in a small Saudi-owned shop from the start, 12 hours a day with no weekly day off and two months' unpaid leave a year (December 2023) [VM0051, VM0052]."

**S18 OK.** WK0025, WK0011 and WK0009 support it, and "he showed none of these cases" correctly marks it as heard. ("he knew" is a small gloss.)

**S19 MINOR.** SV0118 (on screen in ul0sled2Bbs [4:00]: "your occupation does not allow to self issue exit / re-entry") supports the refusal. But "He advises asking the employer in writing at the same time" is not what he says. He says to tell the employer in writing *first*, wait 10 days ("10 দিনের ভিতরে কফিল ... রেসপন্স যদি না করে, এরপরে ... আবেদন করবেন": if the sponsor doesn't respond within 10 days, then apply yourself), and if refused, take that paper to the labour office.
Corrected: "He advises telling the employer in writing first and applying yourself only if he hasn't answered in 10 days; if Absher still refuses, take that letter to the labour office by appointment [SV0121]."

**S20 MINOR.** The 4 who film themselves (Arzu, Zharna, Shopna, Sanjida, all on their own channels) and the 12 (Probash Khabor, Notun Shomoy, BBC Bangla x2, DW, ITV, Probash Barta x2, Prothom Alo x2, Somoy TV, Deshe-Probashe) are right. But Fatima was also filmed by someone else's channel (Ei probash) and didn't come home after abuse, so "the 12 filmed by TV channels ... and other people's channels came home after abuse" overstates it.
Corrected: "12 of the 13 filmed by TV channels, news sites and other people's channels came home after abuse or unpaid months ...".
On the counts against global/jobs/doc.md line 121 (15 women: 5 stayed or left on good terms, 10 came home): the two guides drew from overlapping but different video sets. The Saudi guide adds the five-houses woman, the BBC 2019 woman and the 2013 Deshe-Probashe woman; the jobs guide has a Labour Asia woman the Saudi guide lacks. Neither doc says this, so a reader sees two different splits of "the women on video". This is not a factual contradiction, but it should be reconciled or one guide should point to the other.

**S21 ERROR.** "None of the 17 said what she paid to go". The Narsingdi woman's report, yt-0gtnDuUrjBA [0:06], says she was promised the trip "বিনা পয়সায়" (free), "১০,০০০ টাকা খরচ করে একটি পাসপোর্ট করে" (spent Tk 10,000 on a passport), and "মানিক তার কাছ থেকে কৌশলে ৬০,০০০ টাকা হাতিয়ে নেয়" (the broker Manik tricked Tk 60,000 out of her). The jobs guide (line 89, VB0007) already uses the Tk 60,000.
Corrected: "Only 1 of the 17 said what it cost her to go: the woman from Narsingdi was promised a free trip by a neighbour broker, spent Tk 10,000 on her passport and was tricked out of Tk 60,000 (ITV, September 2019) [VM0020]. We found no woman who went in 2026 telling her story."

**S22 OK.** VM0005 and SP0551 to SP0553 match. "over a period it didn't give" is faithful.

**S23 OK.** In pyRiJibGsoI (2022) the man filming visits his newly arrived nephew, who lifts the bed to cook. In iTSgP5clTR8 (2024) the man filming, himself a house driver, says at [3:53] to [4:03] "আমাদের রুম কিন্তু একেবারে ছোট ... প্রত্যেকটা ড্রাইভার রুম কিন্তু একেবারে ছোট" (our rooms are tiny, every driver's room is tiny). So these are two different men and the count of 4 holds.

**S24 ERROR (seller label lost).** "say Shahin and the man who runs Bin Mishal Official". The old text said "the travel agency owner who runs Bin Mishal Official". The saved transcript global/jobs/sources/yt-tU9Pk7xEltc.md (same channel) shows who he is: [1:04] "এরা সবাই কিন্তু বিনমিশাল ট্রাভেলসে কাজ করে। এটা রিয়াদ শাখার" (all of these work at Bin Mishal Travels, Riyadh branch), and [1:23] "আমাদের ট্রাভেলস" (our travels). claims.csv's own "who" field (S0139, S0140) says "Owner of the travel agency Bin Mishal Travels ... sells visas". The pass dropped the label because "a visa offer ... has no saved words", but the agency evidence *is* saved with words and seconds. Under METHOD 1, being staff of an agency means `sells`, and under METHOD 7 a true detail must never be dropped. claims.csv is also inconsistent: the gain column says `views` while the note says "Gain set to sells in the merge". The claim itself (the request is free) is right, and Shahin's own case backs it.
Corrected: "Sending the request is free, say Shahin and the man who runs Bin Mishal Official and the travel agency Bin Mishal Travels in Riyadh (November 2025) [SV0045, SV0143]; ...". Set gain to `sells` with the tU9Pk7xEltc [1:04] words in creators.csv.

**S25 ERROR (same label lost).** "the man who runs Bin Mishal Official says a month, a month and a half or longer, with no case shown [SV0124]". The wait figure and "no case shown" are right (JVP6yJ_TcdQ "কখনো এক মাস লাগতে পারে, কখনো দেড় মাস"; Nazmul's 15 days are in SV0053 at HnGc1laJBM4). But the travel-agency label is gone, as in S24.
Corrected: "... the man who runs Bin Mishal Official and the travel agency Bin Mishal Travels says a month, a month and a half or longer, with no case shown [SV0124] ...".

### Lost in the rewrite

1. **Bin Mishal's travel agency** (doc lines ~2518 and ~2542). Old text: "the travel agency owner who runs Bin Mishal Official". The new text drops a true, saved fact about who he is (see S24).
2. **"Two sums" block** (old lines ~496 to 499). Removing the "our guess" scenario is right under METHOD 3, but these cited items left the doc entirely: "sit four months without work [YT0073]" and "helper work at SR 1,500, outside your sponsor [YT0051]". Both were presenters' general lines (heard or opinion), so dropping them is defensible, but nothing else in the doc now gives helpers' pay outside the sponsor. The other cited facts from the block (C0014, SM0008, SM0013, RA0009, D0030) are still cited elsewhere.
3. **New wrong statement, outside the sample** (iqama traps, ~line 800). The new text says "One worker on a free visa says his own iqama on a load-unload visa under a small establishment costs at least about SR 7,000 a year". The old text was "one 2025 account puts the yearly cut ... at SR 10,000-12,000". He is on an amel adi visa and the SR 7,000 is a general estimate (see S09).
Corrected: "One worker on an ordinary-labourer visa reckons the iqama on a load-unload visa under a small establishment costs at least about SR 7,000 a year, and puts the yearly cut ... at SR 10,000-12,000 on average (Real Life Ujjal, September 2025) [RA0026, RA0027]."
4. **Outside the sample** (~line 712). "new ones often carry the job name amel adi or load-unload, say a worker on a free visa (Real Life Ujjal...)". Ujjal says the opposite for amel adi: "এখন কিন্তু নতুন করে কোন ফ্রি ভিসা আমি নামে উঠতেছে না। এখন ভিসা উঠতেছে আপনার লোড আনলোড" (new free visas no longer come under the amel name; now they come as load-unload). The old text had the same flaw, but the rewrite now puts it in his mouth.
5. **Outside the sample** (~line 730). "of 14 men on such visas [load-unload or amel adi] who told their story on video, 6 had no job waiting". None of the 14 said his visa was load-unload, and the group is "free, labourer and load-unload" men with Kawsar's visa unknown. This should follow whatever corrected count S08 gives.
6. Cross-check note: README.md's table ("14 men (1 said his visa named load-unload)", "8 men (5 gave pay: SR 400 to 650)") repeats the S09 and S11 errors.

### Readability

The new "what they found" parts are mostly usable: each case keeps who, where, when and what happened, and the OEP clearance totals beside them help a worker see how small the video sample is. The weak spots are the three count paragraphs (free-visa men, cleaners, shops). Each is one block of 150 to 250 words with nested semicolon lists and running tallies ("So 6 of the 14 ... three of the six ... and the three who ..."), which reads like a research log. Splitting each into two or three short bullets (no job waiting / lost status / steady work) would fix that without losing detail. A few attributions read awkwardly ("two to two and a half years in chains"; "In the view of ... he gave no count"), but they are honest. Overall it is still a guide a worker can use once the count errors above are fixed.
