# Using YouTube videos in a guide

A video by someone who went is good evidence of what happened to that person. It is weak evidence of what happens to everyone. These rules keep the first and stop the second. Tried first on Germany (December 2026); the worked example is `passes/2026-12-18-germany-videos/`.

## 1. Sort every claim before using it

For each claim note who says it, as the video shows him (not the channel's name), and what kind of claim it is:

- `own`: it happened to him ("I paid Tk 21 lakh").
- `saw`: he saw it happen to someone else at first hand.
- `heard`: someone told him, or "many people say".
- `opinion`: a judgement, advice, a forecast or a sweeping line ("nobody gets IT jobs"). A sweeping line resting on his own case is still opinion; only his case is usable.
- `official`: he reads out or shows a rule, an official page or paper. Use the official source itself, not him.

And what he gains if believed: `sells` (visas, courses, agency work, a paid service), `views` (earns from views only), `none`. Count as a seller: a WhatsApp number or "contact me" in the video or description, a sponsored video, an interview with the seller's own customer, a staff member of a school or agency. Treat as unusable for numbers: AI-voiced, staged or scripted videos and reuploads of someone else's video.

## 2. What a video may carry on its own

- **One person's case, told as one person's case:** who (role, city, the year he went), the channel and month, what happened. "Rokon, a master's student who landed in March 2026, found no work for two or three months (Rokon on the Road, September 2026)."
- **That something can happen** ("a trainee may have to serve alcohol").
- **A how-to,** once the steps are confirmed on the official site. Cite the official source for the rule, the video only for the practical detail the site lacks.
- **A question for Need to know**, when a video raises something no official source settles.

## 3. What a video may not carry on its own

- A general claim, a bold headline, a "normal" price, wait or chance, an "expect", "most", "many" or "nobody".
- Advice or a conclusion of ours drawn from one case ("so don't count on…").

These are allowed only when **several independent first-hand accounts agree** (at least three people, from at least two channels with no shared seller) **or an official number backs it**, and then the sentence gives the count: "2 of the 5 students on video who said how long they looked found work within a month".

## 4. Counting people

- **The person counts, not the video.** One person in five videos or on two channels is one account. Give each speaker a stable id in `claims.csv`.
- **Only `own` and `saw` count** towards a pattern. `heard` and `opinion` never do.
- **A repeated claim has one source.** Someone who repeats a broker's pitch, an advert, a rumour or another YouTuber is not a second witness; trace it to whoever said it first.
- **The story's own date decides** whether it still holds, not the upload date. A 2022 refund in a 2026 video is a 2022 refund. Rules that changed since (an amount, a portal, a law) make the account out of date, not wrong.
- **Disagreement stays visible.** Two people who disagree are given as two, with who each is. Never average them into a range that neither said.
- **Compare like with like.** Amounts only on the same basis: per month or per year, before or after deductions, with or without overtime or tips, the same currency and the same exchange rate, blocked money in or out.
- **Always give the denominator,** and say who it is: "of the 4 trainees who said how they found their place", not "most trainees".

## 5. Who is missing

YouTube is not a sample. People who did fine rarely film it, people who failed quietly don't film at all, and sellers film success. Say once per road, in its "What people who went found" part, which kinds of people we found no first-hand video from (people refused a visa, people who went home, women, people who came straight to a job). Never write "few fail" from the absence of failure videos.

## 6. Creator trust changes the wording

Each channel with at least three claims that an official source can check gets a track record (`creators.csv`): right, wrong, out of date, what it sells, how often it speaks from its own case and how often it generalises.

- **High** (checked claims right, speaks from his own case, sells nothing or says what he sells): his own case is told plainly, with his name.
- **Medium** (mostly right but out of date or loose, or sells a related service): his case is told with what he sells ("the man who runs X and sells application help") and only where the official source doesn't already say it.
- **Low** (wrong on checked facts, or sells the thing he talks about, or never speaks from his own case): never the only source for a sentence. Use only as an example of what is being claimed ("a video titled … says agencies take Tk 5 to 10 lakh"), set against the rule.
- A channel with fewer than three checkable claims has no score; its claims are judged one by one.

## 7. In the doc

- Each road may have a short **What people who went found**: the counts, what separated those who did well, set against the official numbers, and who is missing. Every sentence cites the facts of each person counted.
- A case keeps its who, where and when. Never drop a true detail; reword it.
- Keep the guide's usual rules: every sentence cited, news and video as `[Nn]`.
