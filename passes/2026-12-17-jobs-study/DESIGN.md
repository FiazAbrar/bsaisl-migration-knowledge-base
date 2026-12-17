# The jobs study

17 Dec 2026. Replaces `jobs-study-plan.md` and the six questions of the visa-chains scaffold. Based on five evidence files in `evidence/`; claims marked * were rechecked at the source by the lead, the rest only by the agent who found them.

## The question

Not "which jobs are in demand". Shortages, quotas, job orders, visas and real jobs come far apart, and forecasts by occupation have mostly missed. The question is the one the person has:

**If someone like me takes this road, what really happens?**

For each road (a kind of visa, to a country, through a kind of seller): does it exist today, what stops me, what will I have paid, do I get there, what work do I really do, what do I keep, and after how long am I better off than if I had stayed?

## What we know now

1. **Which visas Bangladeshis get is counted, officially, by country, job and date.*** The government's OEP site has it since June 2022. Three slices we requested ourselves matched our saved copy exactly. 707,397 clearances in 2026 to 16 December.
2. **The job on the visa may not be the job, and nobody checks.** About 62,000 people in 2026 still had a name that says nothing about the work. *Corrected 17 Dec 2026:* we first took the fall of "Worker" and the rise of "Loading Unloading Labour" in Saudi Arabia in July 2025 as sellers renaming jobs to get round the skill test. That was wrong. On 1 July 2025 "Worker" almost vanished in every country at once*, so the government most likely changed how it records jobs. Never compare a label before and after that day.
3. **What people really do and earn, by job and country, has not been measured for anyone leaving now.** We found no source. The big official survey asks about pay and never asks the job.
4. **The price decides much of whether it pays.*** In the government's Malaysia lottery, at about a sixth of the private cost, migrants' earnings tripled. At private prices the same authors calculate that two years abroad leaves people about where staying would (that calculation not rechecked).
5. **Expectations are too high.*** More than three quarters of returnees in a 2018/19 survey had expected to earn more than they did.
6. **Those who pay and never leave are mostly missing from the figures.** An older study puts failure at around three in ten attempts.
7. **Papers are written to pass.*** In BMET's job letters (our own quick count, not yet checked by hand), 98% of Malaysia places carry exactly the legal minimum wage.

So the real hole is the step from the visa to the life: what the label turns into.

## The study

### Part 1. The map of real roads (desk, can start now)

- Save the clearance data monthly, by country, job, sex and month.
- Sort about 1,780 job labels into plain groups by hand, keep the original label, and have a second person sort a sample blind. Report how often the two agree.
- Flag every sudden jump between labels: it usually means a rule changed, not the work.
- For each large road, and for each trade people ask us about, list what stands in the way: nationality, licence, test, language, age, sex. Each with its rule, its date and where to check it.

Result: the bot can say "about 4,300 people were cleared as welders this year, mostly for Singapore, and this is the test", and can say honestly when a door is nearly shut.

### Part 2. The sums (desk)

For the roads in Part 3: what people pay, what they are paid, what they spend, what is left, months to clear the debt, and what they would have earned at home. Always a range, with the good case and the bad case, and a line saying which number matters most. Never an average of unlike sources.

### Part 3. What the label turns into (from what people say in public)

Six roads, chosen because they are large, differ from each other, and have a label we doubt:

| Road | Cleared in 2026 | What we doubt |
|---|---|---|
| Saudi Arabia, loading and unloading | about 106,000 | Whether anyone loads |
| Saudi Arabia, house worker and housekeeper | about 91,000 | Men and women, real household or free visa |
| Kuwait, driver | about 19,600 | Whether they drive |
| Qatar, driver | about 14,400 | Whether they drive |
| Singapore, construction | about 53,000 | What is left after the price |
| Jordan, garment factory | about 13,400 | Our one cheap road: is it as good as it looks? |

We can't interview people, so we read what they have already said in public. Tested on 17 Dec 2026 with four Bangla videos about Saudi loaders and Kuwait drivers: workers describe the job, the hours and the price in detail, and one man in Kuwait explains how someone there who gets a visa from an owner sets the price himself. Below the videos, people about to leave ask what they are afraid of.

**Where we look.** At least three kinds for every road, chosen because they lean in different directions:

| Source | Leans towards |
|---|---|
| Videos by and with workers abroad | Those doing well enough to film. Some sell visas, or live from views |
| Comments under them | People with a question or a grievance. Short, unverifiable |
| News cases, NGO interviews, court judgments | What went wrong |
| Interviews quoted in theses and field studies | Careful, but few and older |
| Job adverts and agency videos | What is promised |

**One person, one record:** who is speaking and what they gain by it, when, country, visa name, what they were promised, what they do, hours, pay, what they paid and to whom, how it turned out, and their words with the time in the video. Visa, promise and reality stay apart. A blank stays blank. General talk ("people get 120 dinar") is recorded as a claim, not as a case.

**How we keep it honest**

1. Judge the channel as well as the video (`channels.csv`): does the speaker live there, do they sell visas, what do viewers say about them, and are they right about things we know officially (fees, legal minimums, rules)? Subscribers and views are noted but prove nothing: many large channels belong to agencies.
2. Mark everyone who sells. A seller is good evidence of how selling works and poor evidence of how good the job is.
3. Search for the bad and the good outcome in equal measure, with the search words written down. Otherwise the search decides the answer.
4. No agent can listen, so the words come from machines. YouTube's own Bangla captions are used to find useful videos. Every video we use is then transcribed again from its sound by a speech model (tested 17 Dec: $0.007 for five minutes, with times and speakers; seven models compared on one clip). Whole videos, not extracts: the useful things are often said in passing. When the two differ on a number, it is marked and not used unless the rest of what the person says settles it. A person who speaks Bangla listens to a random 20 of those numbers, and we report how many were wrong.
   Workers say "taka" for the local money: "80 taka" from a driver in Kuwait is 80 dinar. YouTube's captions even write it as ৳80. Every amount is recorded with the currency it must be, and marked when that is our reading.
5. The same story on several channels is one story.
6. Be quick. List about 20 videos from titles and channels alone, read the free captions of the best 8 to 10, and stop (`videos.csv`). About half an hour a road. Then transcribe in full only those clearly worth it, best first, never more than five, and stop when another would add nothing the captions don't already give. Good outcomes, bad outcomes and the selling side must all be covered, by transcript or by captions. Captions and comments widen the net. Say how many were read and whether the last ones still added anything new.

**What it can show:** the different things that happen to people on a road, and what decides which. **What it can't:** how often each happens, or anything about people who never speak online: women in private homes, the worst trapped, those who died, and most who paid and never left. For those, news, courts and NGOs are all we have, and the answer must say so.

Start with one road, Saudi loaders. If the records don't give a clearer answer than our guide does now, change the method before doing the other five.

The comments are useful in their own right: they are the real questions people ask, in their own words, and the bot can be tried on them.

### Part 4. Does it help

Give the answers to people who are deciding, in the bot. Ask what they understood and what they will do, then months later what they did. A finding nobody can use is cut.

## Standards

1. Start from the first payment, not from arrival.
2. Visa, promise and reality are three facts. Never fill one from another.
3. Every figure says who was counted, when, and who is missing.
4. Two reports of one number are one source.
5. Before reading accounts on a road, write down what we expect and what would prove us wrong.
6. Someone who hasn't done the research checks every claim at its source.
7. What we publish has a date it must be rechecked by.

## What we refuse to say

- "The most in-demand jobs", or what will be wanted in three years.
- A percentage from people's accounts.
- What someone will earn. Only what people on that road have reported, good case and bad.
- That a trade or a certificate raises pay abroad. Nobody has shown it for Bangladeshis; construction abroad was mostly done by people who had never done it at home.

## Where this could be wrong

- People who answer may differ from those who don't: the worst off are hard to reach, and so are those doing well.
- The six roads are today's. A war or a visa stop can empty one in a month.
- The clearance data miss everyone who left without clearance and count some people twice.
- We may be wrong that the label is the main hole. If the first ten accounts on a road show label and work match, move on to another.

## Who is needed

All four parts are desk work for agents, with an independent checker. Two requests would still help: the World Bank's 2018/19 returnee survey, and the statistics bureau's 2020 cost survey. If someone can ever talk to workers, they should start with the people this method can't reach.
