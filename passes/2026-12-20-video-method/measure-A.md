# Measure A: error rate after the full check

Batch A: Saudi Arabia, Qatar, United Arab Emirates, Oman, Lebanon, broker scams (global/dalal-scams), Germany. Target: 1% or fewer errors.

**How.** For each guide, every sentence in doc.md that isn't word for word in the pass folder's doc-before.md counted as changed. Germany's before-state is `passes/2026-12-18-germany-videos/doc-before.md`. Sentences were split with the same splitter as `sample_six.py` (more than 25 characters, headings skipped). From each guide, 17 were drawn uniformly with `random.Random(20261221 + i).sample`, where i is the guide's 0-based place in the list above (Saudi 20261221 to Germany 20261227). The script is `bot-sessions/tmp/measureA/draw.py`.

Each guide had its own checker. Each read the cited facts (`facts.py cited`), the claims.csv rows (kind, gain, person ids), counts.tsv or `tools/video_counts.py`, and the transcript at the cited second, and compared with doc-before.md where a detail could have been lost. The error list is the one in check.md. Wording issues are MINOR.

**What it can't show.** That is 17 sentences per guide, 119 in all. Even with 0 errors in 119, the 95% upper bound on the true rate is about 2.5%, so this sample can't confirm 1% or less; it can only show the rate is above it. Each sentence was read by one checker, and several MINOR calls are close to the line (listed below).

## Result

| Guide | Changed | Drawn | Errors | Borderline | Minor |
|---|---|---|---|---|---|
| Saudi Arabia | 88 | 17 | 2 (S06, S13) | 2 (S05, S12) | 4 |
| Qatar | 70 | 17 | 1 (S16) | 1 (S04) | 5 |
| United Arab Emirates | 55 | 17 | 0 | 1 (S16) | 2 |
| Oman | 52 | 17 | 0 | 1 (S12) | 3 |
| Lebanon | 34 | 17 | 0 | 0 | 4 |
| Broker scams | 60 | 17 | 0 | 1 (S06) | 2 |
| Germany | 85 | 17 | 1 (S07) | 2 (S14, S16) | 2 |
| **Total** | 444 | 119 | **4 (3.4%)** | 8 | 22 |

"Borderline" items are graded MINOR by their checker but fit a category on the error list on a strict reading: a wrong citation beside correct ones, a fee from a seller's transcript, two speakers merged into one, a year missing on a figure, a customer tie not stated, an inference stated as fact. Counting them as errors gives 12 of 119 (10%). Either way the rate is above the 1% target.

The errors are of the kinds the full check found before: a count that missed a person (Saudi S06), a Bangla idiom read literally (Saudi S13), a seller label not repeated where his words are used (Qatar S16), and a claim stronger than the source (Germany S07). The count sentences recounted by code all hold except Saudi S06, where the third man had no `counts` tag.

Each guide's section below lists the sentence, the evidence and the correct version. Nothing was edited.

## Saudi Arabia (countries/saudi-arabia): 88 changed, 17 drawn (seed 20261221), 2 errors, 4 minor

11 OK (S01-S04, S07-S11, S15, S16). The count sentences S09 (6 cleaners) and S13 (4 women) match the distinct person ids.

Errors:
- **S06** "Zakir and the duct fitter, the two who said what they send home, learned their trade there [VM0047, VM0048]." The count is wrong. The cargo loader from Ghatail, in the same "Working when filmed" list, also gives a figure (reMLbiGQeeo 0:00 "চার লাখ টাকা দিয়া আইসা 30000 টাকা বাংলাদেশে পাঠান"; 0:49 "কোনো কাজ শিখি আসি নাই"; 0:37 "চার লাখ টাকা তো এখন পর্যন্ত প্রায় উঠাইতেই পারি নাই"). global/jobs line 36 already reports his Tk 30,000. Zakir (oKcOmKEZyqM 5:25) and the duct fitter (0z4BfjPfbzc 0:29) do check. Correct version: "Three said what they send home: Zakir and the duct fitter, who learned their trade there, Tk 50,000 to 70,000 a month; and the cargo loader, who learned none, about Tk 30,000 a month after three years, and he has not yet earned back the Tk 4 lakh he paid (April 2025) [VM0047, VM0048, ...]". It needs fact rows for the loader (the jobs guide has them as JL0029, JL0027).
- **S13** "...Shopna washes up until midnight when guests come (2024) [VM0018]...". This misreads an idiom. t9igwvTWi4s: "একা মানুষ দুনিয়ার থালাবাসন ডেক হাড়ি পাতিল এই বারোটা বাজবো আমার": "বারোটা বাজা" means "I'm done for", not a clock time (the same idiom is in bgeL-d3FulU 1:48). The times she does give are "দুপুর থেকে কাজ করতেছি" and "মাগরিবের আজানের পর থেকে যে শুরু করছি পাগল হয়ে গেছি". Correct version: "Shopna, alone with the cooking and washing-up when guests come, works from noon and again without stop from the sunset prayer (June 2024) [VM0018]." The rest of the sentence checks: Arzu's pay steps and SR 500 in 2024, Zharna's 15 years and her room, Sanjida's curtains, and the count of 4.

Minor:
- **S05** "a man who got no work on a three-month visa was held 17 days in jail" joins two lines into one man. -hPJ67g6H3M 3:39 "তিন মাসের ভিসা দিয়া কাজ দিতে পারে না" is a general line about "they", and 4:04 "একটানা ১৭ দিন জেলে ছিলাম" comes later with other lines in between, and there are no speaker labels. Better: "in the clips, one man says they gave a three-month visa and no work, one was held 17 days in jail, ...". This is borderline: it could count as wrong person.
- **S12** "Small offices outside it prepare the papers for SR 20-50, he says [SV0036]." FMNZL8zLzmk 5:51-6:44: "উকিলদের অফিস ... কাফালার কাজ করে কোন উকিল ... ২০-৫০ রিয়াল নিবে খরচ". The fee is a seller's estimate (hard line 2), and the sentence drops a true detail: they are lawyers' offices, and you need the one that does transfers. Better: "Small lawyers' offices in front of it, each doing one kind of work, help with the papers; find one that does transfers. He puts their charge at SR 20-50, his estimate, not a price he paid [SV0036]." This is borderline: a fee from a transcript alone.
- **S14** The channel isn't named. Both cases are from Hasan bd official, and the 2022 driver is the presenter's nephew (pyRiJibGsoI 0:40). Better: "A new driver, filmed by his uncle on Hasan bd official, lifted the bed to cook in his room (May 2022) [WK0017]; the uncle, himself a house driver, says nearly every house driver's room is very small, perhaps one in a hundred bigger (February 2024) [VM0060]."
- **S17** "When it shows "COMPLETED", the permit is issued [SV0054]." This rests on one person's screen (HnGc1laJBM4 ~13:35, which also shows "تم إصدار رخصة عمل..."), and his narration at 13:18 says COMPLETED means it was accepted for checking. Better: "In Nazmul's case the status turned "COMPLETED" with a message that the permit had been issued; read that message, not only the status [SV0054]."

## Qatar (countries/qatar): 70 changed, 17 drawn (seed 20261222), 1 error, 5 minor

11 OK. Counts rerun with tools/video_counts.py (qa-told 15, qa-told-bd 10, qa-room 3, qa-pay 3, qa-keep 2, qa-howjob 3, jobs-qa-told 3) all match the doc. No person id is split.

Error:
- **S16** "Two Bangladeshis in Qatar say such requests are now rejected: Johirul (Johirul Network, August 2026) and the maker of Infory (November 2025) [YT0047, YT0051]..." Johirul isn't named as a seller where his words are used. claims.csv Q0089 has gain `sells`, with evidence B0HP0wYs0GI 5:41 "আমার মতো যারা এই দালালি করবে, অথবা আমার মতো যারা আপনাকে ভিসা দিবে", and the label appears only 35 lines up (line 392). The content checks (6dRNspCkC-o 0:30-0:41; k2tNrVL8A4o 1:29). Correct version: "...Johirul, who makes Johirul Network and most likely passes on visas himself (August 2026), and the maker of Infory (November 2025)...". The same label is needed at "Johirul says a first change costs QR 2,250" in the same bullet, which is outside the sample.

Minor:
- **S02** "...where a bed alone costs QR 300 to 350 a month, says ... Infory (January 2025) [YT0035]". 9R39qXIfmAA 3:03-3:13 also gives upper or lower bunk, QR 250 to 280 when seven or eight men share, and that the renter buys his own bed and air conditioner. Add these details.
- **S04** "a worker whose company closed after the World Cup (Channel 24, August 2023) [VQ0002]". In SHt33BjE_20 the worker says only "কোম্পানি বন্ধ হয়ে যাওয়ার কারণে"; the World Cup link is the reporter's general frame. Better: "a worker whose company had closed, in a Channel 24 report on men left jobless after the World Cup (August 2023)". This is borderline (the reporter's frame is told as the worker's case).
- **S07** "Rakib Khan also says a person sending a visa may use an approval in another job's name because he has none for the real one". zhScBAcYaWc 2:16-2:34 is about a brother or close relative who can change the title after arrival, and from an agent he calls it a risk. The wording was the same in doc-before. Better: "...says a brother or close relative sending a visa may use an approval in another job's name ..., and change the title after arrival; from an agent he calls it a risk (tGal, September 2023)".
- **S08** The residence card and the government fee are one item (9R39qXIfmAA 1:17-2:08 "১২২০ রিয়াল ... আইডির জন্য" plus the company's profit), and the date is missing on a price. Better: "The maker of Infory says some free-visa companies take QR 2,500 to 3,000 a year, the government's ID fee and their own profit together (January 2025; YouTube's captions have QR 3,500 for the top)".
- **S12** "His day was 12 hours at first and is now 9 [YT0073]". His words are contradictory (qkZ5I5EcFjc 4:32 "pehle toh 12 ghanta tha, abhi 12 ghanta hai, ... abhi 9 ghanta hai, isliye do shift"). Better: "His day was 12 hours at first; now, he says, it is 9 hours in two shifts (his words are unclear on whether he still spends 12 at the shop) [YT0073]".

## United Arab Emirates (countries/united-arab-emirates): 55 changed, 17 drawn (seed 20261223), 0 errors, 2 minor

15 OK. The count sentences S01 and S14 check against distinct person ids: 4 refused (1 own, 3 saw) and 2 renewed, matching counts.tsv.

Minor:
- **S02** (line 159) "None is a Bangladeshi, a construction helper or a cleaner, two of the three largest job names Bangladeshis were cleared under in 2026 [N0090]". N0090 is right (helper 5,935 is first, public area cleaner 1,960 is third). But the Indian labourer (vCuKTECYj14, Dharmendra Maurya) never names his trade, so "not a construction helper" says more than the source. Better: "None is a Bangladeshi, and none says he works as a construction helper or a cleaner, ...".
- **S16** (line 436) "Ask for the application's number, which begins with MB: ... says the channel Daily News Dubai (March 2026), whose presenter sells status checks ... [GV0013, GV0015, VU0003]." The content and the seller label check (65iRemT_gYk 0:00 "ایم بی نمبر ... جنہوں نے دو نمبری کرنی ہے نا وہ کبھی بھی نہیں دیں گے"; NQ3K6TxJ3UY 2:50 fees "320 se 350"). But GV0013 is another channel (Mark Explains, a_rdq-eNmag) about a MOHRE complaint number, not this number. It was already like this in doc-before.md. Better: cite [GV0014, GV0015, VU0003]. This is a wrong citation inside a sentence that is otherwise supported by its other citations. The checker graded it minor; by the strict list it is "a citation that doesn't support the sentence", so this file counts it as a borderline error (see the total).

Small note on S14: of the 4 refused, only two are clearly renewal refusals (the Arif Rupnagar worker and the Zerolife man). The bullets under the sentence say so.

## Oman (countries/oman): 52 changed, 17 drawn (seed 20261224), 0 errors, 3 minor

14 OK. Counts from `python3 tools/video_counts.py` (om-told 8, om-steady 4, om-left 4, om-pay 4, om-cost 1) all match the doc, and every tagged row is `own` or `saw`.

Minor:
- **S06** "We found no one on video telling his own story of a "free visa" in Oman, so the three points above rest on two presenters and OKUP's survey." Four bullets sit above it, and the first rests on HRW (C0101) and the Labour Law (KA0005). The substance is right: claims.csv has no `own` free-visa row. Better: "...so the last three points rest on two presenters (Talk ik and Mahfuz) and OKUP's survey."
- **S07** "...many sponsors were asking workers for RO 421 or 450 to renew, about Tk 1.36 to 1.45 lakh; he named no one [VO0018, YT0047]." XJmjc6IdkHQ: "৪২১ রিয়াল চাচ্ছে, ৪৫০ রিয়াল চাচ্ছে, আরও বেশি কম বেশি এরকম চাচ্ছে". "more or less" was dropped (the old text had "or more"). Better: "RO 421, RO 450 or thereabouts".
- **S12** "Easy life vlog, filming beside a supermarket and going by Bangladeshi friends who work there, says newcomers get RO 80 to 120..." _Gr-GEA4TFk 0:00-0:18 films the aisles inside, not beside. Pay (1:18 "৮০, ৯০, ১০০ বা ১২০") and 12-13 hours (1:37) are his own general lines (`heard`). Friends are his source only for 15-16 hours (1:45-1:49). Better: "Easy life vlog, filming inside a supermarket, says newcomers get RO 80 to 120 for 12 to 13 hours a day, with food and room given, and that many of his Bangladeshi friends in that market work 15 to 16 (February 2026)." This is borderline: the source of the pay is misattributed.

## Lebanon (countries/lebanon): 34 changed, 17 drawn (seed 20261225), 0 errors, 4 minor

13 OK (S01-S04, S06-S08, S11, S12, S14-S17). The checker read every sentence against the Bangla transcripts in sources/, the saved news and official files, claims.csv, counts.tsv and doc-before.md.

Minor:
- **S05** "Ranu paid about Tk 1.2 lakh in 2007, the reporter says, and the woman in the GAATW film paid a broker Tk 90,000 in about 2011 [YT0022, VL0005]." Ranu's figure checks (bKxpyOicYOo 1:42 "প্রায় ১ লাখ ২০ হাজার টাকা"). "about 2011" comes from "আমি গিয়েছি এক বছর আগে" (lOgYcTJI6qo 1:11) in a film from June 2012, but she also says she worked 6 months and was then jailed 7 months (1:24), which doesn't fit one year. claims.csv LN03 says the timeline is unclear. Better: "...paid a broker Tk 90,000, some time before the June 2012 film". The same "about 2011" is also on line 101.
- **S09** "Food is about US$100, says the first [YT0006]." RafiKings 8:38 says "খাওয়ার খরচ যদি যায় ১০,০০০। মাসে যদি ১০০ ডলার যায়", which is a hypothetical in his sum, not a stated cost. Better: "Food might be about US$100 a month, the first says, as his example."
- **S10** "Without a trade the work is cleaning, from floor to toilet, Miraj says [YT0015]; 2,974 of the 3,518 men cleared for Lebanon in 2026 were cleared as cleaners [YT0036]." The video (qT426v-gCsY) is about the free visa, and the scope was dropped. The OEP count runs only to 16 December 2026. Better: "Without a trade, a man on a free visa gets cleaning work, from floor to toilet, Miraj says (April 2024) [YT0015]; 2,974 of the 3,518 men cleared for Lebanon in 2026, to 16 December, were cleared as cleaners [YT0036]."
- **S13** "The figures for a man on the US$350 ... with a free room: food about US$100 a month [YT0006], US$1 is Tk 124 [YT0064], and a microcredit NGO may charge up to 24% a year on a loan [YT0063]." Every figure checks, but the 24% is now used in no sum because the payback sums were cut. Miraj (kJ-O5aqqqAI 2:41-2:52) counts the room inside the US$350, so "with a free room" rests on RafiKings alone. Better: drop the 24% clause or restore the sum, and write "with a free room, as the first says a company gives".

Side note, not an error (S15): the transcript names Ranu's local broker, "জামসেদ আক্তার" / "জামসি আক্তার" (bKxpyOicYOo 1:35, 2:07). The doc has never named him.

## Broker scams (global/dalal-scams): 60 changed, 17 drawn (seed 20261226), 0 errors, 2 minor

15 OK. The earlier full check's errors that fall in this sample are fixed: S14 (heard told as saw, now "says") and S17 ("528 settled", now "only 528 decided by a court"). S16 needs no seller label: claims.csv now has gain `views`, and the jobs-study seller-signs.csv shows no offer for SEEUvGiPAX0. No sentence in the sample has a count of people.

Minor:
- **S06** "The man with the Australia visa had it checked when he had paid Tk 50,000 of Tk 5 lakh, and lost only that [SC0045, SC0047, SC0053]." ZOVGOKaJNIQ 2:12 "৫০ হাজার টাকা পাঠাইছি", 2:38 "৫ লক্ষ টাকার মধ্যে". At 3:23 the seller had promised a refund if there was no visa, and the video ends without saying what happened to the money. "Lost" is an inference, and doc-before.md made the same one. Better: "...had it checked when he had paid Tk 50,000 of Tk 5 lakh, so only that much was at risk." This is borderline (claim stronger than the source).
- **S13** "The programme says that the ring's first target is Bangladeshis who already work in the Middle East [SC0079]." p53FdpE5fLs 6:46: "মধ্যপ্রাচ্যে থাকা প্রবাসী বাংলাদেশীরাই এই চক্রের প্রাইম টার্গেট". Better: "main target".

## Germany (countries/germany, before-state passes/2026-12-18-germany-videos/doc-before.md): 85 changed, 17 drawn (seed 20261227), 1 error, 2 minor

14 OK. The counts in the sample (2 who said how long they looked, 2 who gave application counts, three who locked no money, three trainees, the only first-hand asylum story) hold when recounted by distinct person ids in claims.csv.

Error:
- **S07** "All three filmed after they had arrived and found their feet [GV0001, GV0009, GV0039]." GV0001 and GV0009 are cost figures and say nothing about being settled. Bindu (e1Ch3IQDa6U 10:00-10:26) filmed soon after arriving, while the Tk 1.5 lakh cash was meant to last the two or three months until the blocked account opens, and he shows no work or settling in. This is a claim stronger than the source, and the citations don't support it. Correct version: "All three filmed after they had arrived in Germany [GV0001, GV0009, GV0039]."

Minor:
- **S14** "...and in company trades 38.2% of foreign trainees' contracts end early, against 28.3% for Germans [GB0261]." bbb-2026-b.txt line 6084 ("...38,2 Prozent vorzeitig gelöst") is the 2024 reporting year, and the present tense next to a March 2026 figure reads as current. Better: "...in company trades in 2024, 38.2% of foreign trainees' contracts ended early, against 28.3% for Germans." This is borderline (year missing).
- **S16** "A Bangladeshi electrical engineer who came in October 2025 waited nine months in all (interviewed by Life360 Germany, December 2025) [GV0095], though the title of that video says 45 days [GW0006]." The figures check (5CWpMNaOqek 8:28 "আমি ভিসা হইছে নয় মাসে"). At 3:09 he says he bought the host's course ("এরপরে আপনার থেকে কোর্স কিনলাম"), and claims.csv marks him `sells (customer)`. The sentence doesn't say so, though line 1413 of the guide does. Better: "...(interviewed in December 2025 by Life360 Germany, whose German course he bought) ...". This is borderline (seller tie not named in the sentence).

