# Group H (Spain, France): what changed

Files: `classified-H.csv` (113 rows, one per input row), `creators-H.csv` (one row per person, 19 people, per the updated METHOD-videos.md), `sections-H.md` (Spain and France, complete, headings unchanged). New facts VH0001 to VH0019 in `global/other-destinations/facts.csv`, all added with `facts.py add` (quotes checked against the transcripts). Every id cited in `sections-H.md` exists in facts.csv (checked by script).

## Counts

- Sentences changed: about 30 (Spain 19, France 11). Added: about 18, from 19 new video facts (Spain 10, France 9 facts). Removed: 9, all our own conclusions or guesses, none a true detail:
  - Spain: the "If it goes badly" scenario (5 sentences: "six months without work (our guess)" and the debt and payback sums built on it), "He would never pay it back", and "We think it is whether you hold Spain's own permit… This rests on the law and on the stories of three men".
  - France: "We think it is one thing… Without it, the work that is left can't pay back a loan" and "This rests on one large study and three men".
  - The figures those sentences used (EUR 600 room and food, EUR 700 to 800 for an address, EUR 400 to 800 shop pay, Tk 10 to 20 lakh to come) all stay in the text, each as one person's account.
- Claims by kind: own 39, opinion 29, heard 21, saw 16, official 8. By gain: none 56, views 50, sells 6 (all Moon Raj Chowdhury), contact 1 (Hasan Bro, the host). Verdicts: right 9, out of date 1, can't settle 17, none needed 86.

## Countries that rest on one or two people

- **Spain:** all first-hand accounts of work come from three men, all interviewed by one YouTuber, Hasan Bro: a rider from Shayestaganj, Habiganj (Croatia permit, 2025, Tk 23 lakh), a rider from Chunarughat, Habiganj (Malta visa, Tk 17 lakh), and a shop worker from Madaripur in Barcelona, seven years in Spain. The doc now says so, and that we found no first-hand video from women, people on Spain's own permit, people refused or sent home, or anyone who got papers by the two-year road.
- **France:** three men, all asylum seekers: Sayem Hossain (Thai restaurant, January 2022), a street seller in France since 2017 (SR Selim reja, August 2022), Rakib Hasan (restaurant worker in Paris, January 2026). Missing: women, anyone on a French work permit, students, anyone who went home.

## Three telling pairs

**1. A headline built on two riders**

Before: **What is sold as a "Spain work visa" is often a permit for another country.** Two Bangladeshi delivery riders in Madrid told their stories to Hasan Bro in March 2026. One, from Habiganj, had a permit for Croatia, where the company was closed.

After: **Two riders whose "Europe visa" was for another country.** Two Bangladeshi delivery riders in Madrid told their stories to the YouTuber Hasan Bro, who lives in Greece (March 2026). One, from Shayestaganj in Habiganj, came on a work permit for Croatia in January 2025; the supply company named on it was closed and told the workers to go wherever they could [FQ0035]. He went on by Flixbus to Hungary with help from an older Bangladeshi, reached Spain on 1 March 2025 and joined Uber delivery in April [VH0001].

**2. A rule and a rate resting on one refused man**

Before: A Bangladeshi in France who was refused says almost nobody from Bangladesh gets it, as far as he knows (interviewed by Mahmudul Hassan, January 2026) [FQ0075, FQ0167]. … Asylum seekers may not work without a permit [FQ0128].

After: Of the three Bangladeshi men on video who asked for asylum in France, the two who were refused gave a view on how many get it, and both think few Bangladeshis do. Rakib Hasan, a restaurant worker in Paris, said "very, very few", as far as he knew from two to two and a half years there (interviewed by Mahmudul Hassan, January 2026) [FQ0075, FQ0167]. A street seller who came in 2017 guessed 5 in 100 (interviewed by SR Selim reja, August 2022) [VH0018]. These are their guesses, not counts. … Rakib says an asylum seeker may not work without a work permit from the government, and that not everyone gets one [FQ0128].

**3. A general rule in Help resting on one presenter**

Before: A hospital treats an emergency even if you have no papers [FQ0087].

After: The woman who runs Maghfira In France says a hospital emergency department treats a person in a serious state even without papers, but less urgent cases can wait five to seven hours; about two years before, she saw an elderly French couple wait seven hours and leave untreated (June 2024) [FQ0087, VH0012]. The street seller without papers had been treated free for hepatitis B from 2017 to 2022 [VH0016].

## Noticed

- **Speakers not labelled in Hasan Bro's Madrid video (1-cVV9SAf4I).** The doc gave "room and food EUR 600, saves EUR 200 to 300" to the Habiganj rider; the transcript doesn't say who speaks, and "seven months in Spain" fits the Malta rider better (the Habiganj rider came 1 March 2025 and says his Europe life will soon be a year). Now "one of the two riders".
- **Same quote, two ids:** FQ0039 and FQ0138 are the same shop-worker sentence (contracts EUR 4,000 to 5,000). Both still cited together; one could be retired.
- **The shop worker corrects himself:** "some bosses give the contract free" (FQ0184) is followed by "in practice they don't, only one or two" (now VH0010).
- **The shop worker has a card and still works 14 to 15 hours a day** in a Bangladeshi-owned shop (VH0006): added, since it bears on what papers change.
- **Voice of Madrid** says Spain "gives no work permits"; the official count is 1 cleared in 2026 and 4 in 2025 (FQ0001), so close but not literally true. Rated right on the narrower point (no businessman he knows can bring workers).
- **TRAVEL TALES** gives EUR 1,134 "after tax" as the legal minimum in 2024; that looks like the 2024 gross figure. Not used.
- **MrShifat** says the two-year road also needs language skills; no official fact in facts.csv says so. Not used; he also tells viewers to come without papers.
- **Rakib Hasan** says work as an asylum seeker is illegal without a permit, then says he now works on a contract with tax paid. Both kept only as his words.
- **The Habiganj rider** says he paid a broker in Croatia EUR 700 for a residence card he never got (1:53 in 1-cVV9SAf4I). Not in a note; not added. Worth a fact if the coordinator wants it.
- **Channel field "None"** for VY4NecmbqC0 is Maghfira In France (videos.csv); classified under that person.
- **Asylum how-to not added:** Rakib's notes describe how the claim is put together (a made-up story, interview with a Bangla interpreter). Left out, as the earlier pass chose, since the doc's asylum part is written to discourage. Recorded in classified-H.csv.
- **Not split:** C1168 mixes Sayem's own EUR 210 allowance with others' amounts (heard). Kept as one row to keep the claim_id; noted in `doubt`.
