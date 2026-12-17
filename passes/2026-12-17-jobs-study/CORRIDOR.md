# How to do one corridor from what people say, start to finish

**Hard rule: no paid API** (OpenRouter or any other) unless the job can't be done without it and Abrar has said yes to that run and its price. Read, sort, check and write yourself.

For the person or agent given one corridor. The question: **what really happens to people who go, and what decides whether it goes well?** Assume every claim is false until you have a reason to believe it. Videos are where you get ideas and see what the official pages never say. The conclusion is yours. Read `ROAD.md` (step 7, the mistakes checkers keep finding) and `SOURCING.md` first. This file wins where they differ. Work from this folder. Don't commit. Never put a project or personal name in a web request.

1. **Read our guide on the country first,** all of "Background" and the main work visa, so you know what we already say. Write down for yourself what it can't answer.
2. **Choose 12 to 15 videos** from `roads/<road>/listed.txt` (id, length, views, channel, title). People telling their own story first: good and bad outcomes, different jobs, different years, newest first. Leave out adverts, shock titles and reruns. If the list is thin, add up to 3 searches with the same tool (`python3 scripts/list_videos.py` shows how).
3. **Transcribe them:** `python3 scripts/transcribe.py <road> <ids>` in one go (an id that starts with `-` can't be used). Other people use YouTube at the same time, so it can be slow. If YouTube refuses a video twice, leave it. Read every transcript in full.
4. **See who is missing** (people who came home with nothing, who weren't paid, women, newcomers of this year, sellers) and do one more round: at most 4 searches and 6 videos.
5. **Doubt everything.** For each claim that could change what someone does, ask:
   - Who says it, and what do they gain? `python3 scripts/seller_check.py <road>` looks for signs of selling in this road's videos.
   - Is it their own life, or something they heard?
   - Does an official source, our guide or a survey say otherwise? Official rules win. Look it up (at most 10 web calls) when the guide is silent and it matters.
   - Do people who don't know each other say the same? One channel is one voice.
   - Is it old? Say the year.
   - What would have to be true for this person to say this and be wrong?
6. **Collect real questions:** `python3 scripts/comments.py <road> <5 or 6 of your busiest video ids>`. From `comments.csv` (not kept) choose 10 to 15 where someone asks about their own case. Write `roads/<road>/questions.csv`: `video,date,question,what they want to know`. No names, phone numbers or home addresses. Keep their own spelling.
7. **Log facts in the country's own guide.** From `countries/<country>/`: run `python3 ../../tools/register_videos.py <road>`, then `python3 ../../tools/facts.py add --prefix <yours> --name yt-<id> --status unofficial --at <m:ss> --page-date <published> --claim "<who says what, when>" --quote "<exact words>"`.
8. **Write for the guide:** `roads/<road>/draft.md`, 500 to 900 words, starting `### What people who went say`. It goes at the end of the guide's "Background". Order it by what someone deciding needs:
   - what it costs in real life this year, and to whom the money goes;
   - what people find when they arrive, against what they were promised;
   - pay with the hours, what is left each month, and a worked sum: goes well, goes badly, with every input cited (or marked as our guess);
   - what decides whether it goes well: your own conclusion, in two or three sentences, with what it rests on;
   - what to ask or check before paying, and what a person already there or already paid can still do (point to the guide's own part by its exact heading);
   - **Need to know**: real gaps only.

   Say in the first lines how many people speak and that it can't show how often things happen. Plain words, short sentences, "you", for a second-language reader. Dashes only for ranges. No drama and no lecture. Don't repeat what the guide says well already: point to it.
9. **Also write** `findings.md` (up to 900 words: one line per video on who speaks and what it is worth; where they disagree; what you doubted and why; what in our guide looks wrong or old), and `videos.csv` as `SOURCING.md` describes.

Final message, under 300 words: what surprised you, the conclusion you reached and how sure you are, what in our guide is wrong or out of date (quote the line), who is missing.

## What checkers sent back in wave 1 (don't repeat it)

- **Late advice.** "Complain after two months" when the person is illegal after two months. Give the deadline, and what to do before it and after it.
- **No word that something is illegal.** "Free visa", side jobs, buying a visa, changing a visit visa. Say it is illegal and what the buyer risks, and never let a sum make the illegal way look better.
- **One person counted as several.** Four men in one video are one source. Say so.
- **"Goes badly" that isn't bad.** It must include the bad things the draft itself tells: months without work or pay, renewal you pay yourself, interest (24% a year is the most a microcredit NGO may charge). "Goes well" must not use the lowest price.
- **No line on when to pay.** Say what to see before any money changes hands, and the official maximum.
- **Counts that say too much.** A clearance is permission to leave Bangladesh. It doesn't show who flew, what work they did, or what the other country allows.
- **A chance with no total.** "13,000 were dropped" means nothing without "of 23,000".
- **Missing helplines and no word on danger.** If someone isn't safe: get to safety first, then who to call. Tell a death or a suicide without town, method or a single cause, and give a helpline you have checked.
- **A story cut before its end.** Listen to what happened to them afterwards.
- **Keep every transcript whole** and in the repository (Abrar, 17 Dec 2026: "Everything should go to the public repository"). There is no held-back folder any more. What a guide tells people is a separate matter: it warns, and it never teaches an irregular route or how to fake a paper.
- **Take no detail out of a guide.** Update a fact when you found a better or newer one, and say since when. What is still true stays.
- The transcript's clock can run slow in long videos. Check a time against YouTube's captions before you log it.
- If the country has no guide of its own, facts go in `global/other-destinations/`, and your draft must fit its headings there. Several people may log facts in that folder at once: use the prefix you are given.

## The rule on sources (Abrar, 17 December 2026; it applies to everything)

- **A source we can link is enough.** A video, a news report, a study or an official page: if it says it and we cite it (a video with its minute), it can go in. Don't wait for a court, a government or a second source, and don't drop something because only one person says it.
- **Say it plainly, and say who says it.** "Jamuna TV showed in March 2026 that X Overseas took Tk 4 lakh each and gave false visas. Don't pay them." No "alleged", no padding. **Never just "one man says" or "a presenter says".** Say who he is, where, and in which video: "A welder in Dammam says ... (Probashi Bangla Vlog, September 2026) [YT0012]". Who: the job and the place, or the name if it is his own channel or he is a public person; a worker filmed by others is told by job and place, not by name. In a part where the same person speaks again, introduce him once, then "the same welder".
- **Name agencies, companies and employers** for what the source shows they did. Make sure it is the right one (RL number, exact name).
- **Take no true detail out of a guide.** Update what is old and say since when. Every transcript stays whole.
- What doesn't change: the quote must really be in the source; a newer or official source wins over an older one where they differ, and we say so; a private victim's name, phone or address isn't needed; a guide never teaches an irregular route or how to forge.
