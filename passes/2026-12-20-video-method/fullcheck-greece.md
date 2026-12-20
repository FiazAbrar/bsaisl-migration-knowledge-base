# Full check of the Greece video-method rewrite (countries/greece/doc.md)

68 changed or new sentences checked: 59 OK, 9 MINOR, 0 ERROR. Error rate 0/68 (0%), under the 1% target. All 9 MINORs are fixed.

## How I checked

- Took every sentence in /tmp/fc4/greece-changed.txt (68 sentences in doc.md that are not word for word in doc-before.md), including the new "What is left: the figures to weigh" list that replaced our own worked sums.
- For each one I read the cited rows in countries/greece/facts.csv and the claims.csv rows for the same video and person. Then I read the saved transcript myself at the cited second, with the passage around it: J2DLfXCbwFo (DBC), ZF5uBjDoBIs (Jamuna), 5Suv_lIbXA0 (Prothom Alo), 0PD4YHayMMI (Hasan Bro, Manolada), xxg3z0CNkE8 and ZmfV6jNjAf0 (Hasan In Europe, olives and farm year), kmxjtvjTmXE (sewing shops), o74SCtVFlxM (MrShifat), TwdvtLF9zGU (We Are Bangladeshi), Z1GYcIT6CTE (Bappy Eu Vlog), XGsnfgFEpqM (ATHENSBD24) and iAuO1v9-miY (Asia Adventure). All of them are in countries/greece/sources/.
- I listed both counts with `python3 tools/video_counts.py --list`. gr-own is 4: dbc-stranded-men, hasan-in-europe, hb-bhanga-strawberry and hb-rajbari-strawberry. gr-farm-pay is 2: hasan-in-europe and hb-crew-speaker. I checked each person against the transcript. The earlier check found Monir doubtful; he is now `opinion` and out of the count, which is right. Sheikh Habib (`own`, crossing from Turkey) is rightly left out: his year isn't given, and his video is held back from the guide. The unclear garment speaker (GR0099) is rightly left out too, because the voices can't be told apart. Both counts in the doc match.
- I went through every line of /tmp/fc4/greece-removed.txt for lost details.
- I checked the 15 fixes from the earlier sample check (greece/check.md). All are applied, including S05: the July to October farm months are back, from WV0019 and WV0020.
- No paid API, no web.

## Errors by type

- Count: 0
- Kind: 0
- Seller label: 0. Asia Adventure is still labelled as a seller, with saved words: 0:21 "যারা আমাদের মাধ্যমে ডাবল এন্ট্রি ভিসা করেছেন" (those who got the double-entry visa through us) and 2:51 "আমাদের সাথে যোগাযোগ করতে পারবেন" (you can contact us).
- Year or figure: 0
- Stronger than source: 0 ERROR (3 MINOR, below)
- Lost detail: 0
- Citation: 0

## MINOR fixes

1. **"...some who give their pay have no papers..." (line 116).** The two men who gave their own pay (Hasan, and the crew speaker) don't say they have no papers. The no-papers pay is the sewing-shop pay for new people (kmxjtvjTmXE 2:03: "ওই লোকটা গ্রীসে আইসা কোনো পেপার থাকে না", that man has no papers in Greece). Fixed to: "the sewing-shop pay below is for people without papers".
2. **"Jamuna TV and Prothom Alo reported that 500 or fewer went in the two years after 2023" (line 121).** Only Jamuna names the years (ZF5uBjDoBIs 0:54: "২০২৩ এর পর গেল দুই বছর", the last two years after 2023). Prothom Alo (5Suv_lIbXA0 1:53) says "দুই বছরে 500 জনেরও কম" (fewer than 500 in two years) and doesn't say which two. Split into two sentences, with the 802 clearances set beside Jamuna's figure only.
3. **"...under one owner who has enough work, even for a little less pay" (line 137).** ZmfV6jNjAf0: "হোক দুই টাকা পাঁচ টাকা কম বেশি" means "be it two or five more or less", not "less". Fixed in doc.md, in WV0019 and WV0020, and in claims GR0074.
4. **"The man who films Bappy Eu Vlog says many who come on loans for that work get badly hurt" (line 137).** At Z1GYcIT6CTE 2:22–2:31 the host says "তাহলে বাকি পাঁচ মাস কি বসে থাকবেন? ... লোন করে আসেন ... অনেক ক্ষতিগ্রস্ত হয়ে যাবেন" (will you sit the other five months? ... you come on loans ... you will be badly hurt). That is a warning, not a report of what happened to people. Fixed to "warns that people who come on loans for that work will be badly hurt if they sit idle the rest of the year", also in WV0015 and claims GR0065.
5. **"a Sylheti foreman takes Sylhetis" (line 138).** kmxjtvjTmXE 2:42: "যার বাড়ি সিলেট, সিলেটের লোক হইতে হইব, তারে হে কাজে নেবে" (whoever is from Sylhet takes a Sylhet man). He doesn't say "foreman". Fixed to "a Sylheti takes on Sylhetis", also in WV0010.
6. **"Another man on the crew, from Bhanga in Faridpur, said his foreman, Sabbaz, pays them money at once..." (line 140).** The no-pay-for-missed-days answer (0PD4YHayMMI 5:52–6:04) is clearly the Bhanga man's. The transcript has no speaker labels from 8:51, though, so the Sabbaz line at 9:54 ("আমাদের মাস্তুরের নাম হইছে সাব্বাজ ভাই") is probably his but not certain. Split into two sentences: the Sabbaz line now reads "A man on the crew, probably the same one". WV0003 and the GR0005 note are updated to match.
7. **"They believe brokers pay real landowners to sign [YT0006], so an owner can show papers and answer a video call and still have no work for you" (line 160).** The video-call clause is our own inference and is not in the source (J2DLfXCbwFo 0:00: "জমির মালিকদের সামান্য টাকার লোভ দেখিয়ে ভুয়া ওয়ার্ক পারমিট তৈরি করেন", they lure landowners with a little money to make fake permits). Cut to the sourced belief.
8. **"Under 1% of Bangladeshis' claims decided at the first stage in January to September 2026 won protection" (line 181).** 5Suv_lIbXA0 2:22 gives the under-1% rate with no period. The nine months belong to the 7,000 claims (2:16). Fixed to "... won protection, Prothom Alo reported in November 2026".
9. **"...and under 1% of those decided at the first stage got protection" (line 365).** The same problem: "those" ties the rate to the nine months' claims. Fixed to "and that under 1% of Bangladeshis' claims decided at the first stage got protection".

Other claim text fixed: WV0017 (facts.csv) and GR0017 (claims.csv) said food is "often" not fit to eat. The report says "কারো কারো অভিযোগ ... দিনে একবার খাবার ... সেই খাবারও খাওয়ার উপযোগী থাকে না" (some complain food comes once a day and isn't fit to eat), with no "often". The doc sentence (line 333) was already right.

## Notes on items judged OK

- "More than 20 of the stranded men did by March 2026" (YT0009): the transcript has "অন্তত ৩০ জন" (at least 30), and YouTube's captions have "অন্তত 23 জন" (at least 23). "More than 20" is true under both.
- The Rajbari man (0PD4YHayMMI 3:00–3:55): two years in Greece, two years with this foreman, foreman from Sylhet, pays "যে সময় দেয়, সেই সময় দেয়" (pays when it is due). He is filmed among the crew from 2:32.
- The Bhanga man's seven years in Saudi Arabia: 8:17–8:22, tied to Bhanga by the intro clip at 0:19–0:22.
- Golpatwari names himself at TwdvtLF9zGU 0:05. People "commented that they paid Tk 15, 16 or 18 lakh" (0:44). Neither he nor MrShifat films anyone who paid.
- MrShifat (o74SCtVFlxM 7:25–8:35): Tk 12–14 lakh rising to 15–20 lakh, EUR 750 to 850 after deductions, and most employers give no room. His gain is `views`, with no offer seen.
- Asia Adventure: "under table" 15,000 to 20,000 rupees (1:56), the VIP lounge offer (2:51), and appointments available in Bangladesh (3:26).

## Removed sentences

Every true, sourced detail in doc-before.md is still in the doc, reworded: the boat price up to Tk 26 lakh, the Tk 15 to 20 lakh and the 15/16/18 lakh figures, the stranded men's figures, the hotel season, the sewing-shop pay, the container and the huts, the foreman's cuts, the Rajbari man filmed with his crew, the 20-plus complaints and the ambassador's meeting, the Embassy's duty line, the going-home help, the asylum rate, and the agency's New Delhi offer. What went is our own sums ("Goes well / Goes badly", Tk 8 lakh after nine months, 2 years 9 months to repay), our views ("We think it is a real farm owner..."), and our advice lines ("Compare land and workers", "When to pay"). The method allows those cuts.

## Checks

- `python3 ../../tools/build.py` (countries/greece): passes.
- `python3 tools/video_counts.py`: all 290 count phrases match.
- `python3 ../../tools/facts.py cited doc.md | grep MISSING`: prints nothing.
- The built Greece.pdf is deleted.
