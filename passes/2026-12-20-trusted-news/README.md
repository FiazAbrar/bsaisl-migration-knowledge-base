# News newer than the guides, from trusted sites only (20 Dec 2026)

Aim: like Claude or ChatGPT, look for something newer before answering, but only on government sites and national newspapers, with the guide staying the answer.

How it works: `navigator-bot/src/ai/trusted-news.ts`. When a message asks something and names a destination (or the last reply was about one), code starts one search as the answer starts: the country and fixed words only, through OpenRouter's Exa search limited to the site list. A cheap model writes dated lines; code keeps a line only if its site is on the list, the search really returned that address, and it is dated within 90 days. The lines go to the answering model with the first guide sections it opens, with rules: guide first, use a line only if it changes what they do, say who and when, no fee or visa rule from a newspaper, a contradiction is said plainly with "confirm before paying".

## Run 1 (8 questions, $0.36, `raw/`)

Every search returned 8 results and kept none. OpenRouter adds its own instruction to the search ("cite with markdown links"), which overrode our line form. Replaced with our own (`SEARCH_PROMPT`); 2 diagnostic searches about $0.02.

## Run 2 (4 questions, $0.12, `raw2/`)

- Lines kept: Malaysia 2, Saudi Arabia 3, Kuwait 1, Italy 4. All from trusted sites, dated 24 Sep to 18 Dec 2026. One address the summary mistyped (`thedailystar.news`, seen in a diagnostic) would be dropped by the check.
- Used in replies: Malaysia's labour agreement expiring 18 Dec with the one-year extension not yet signed (TBS, 13 Dec); Italy's 2027 quota of 165,850 with no separate Bangladesh share, said beside the guide's 25,000 as "not confirmed" (bdnews24, 5 Oct), and the Italian embassy's pre-departure course.
- Both checked against the pages by a separate reader: dates exact, facts right (TBS's "agreed" is the headline's word; its body says the protocol is still to be signed, as the reply did).
- Wait: replies took 13 to 22 s, as without the search (12 to 19 s in run 1): the search runs while the model reads.
- Cost: about $0.008 a search.

## Open

- No reply gave the news line's web address, though told to; the log's "newsUsed" (by address) therefore reads 0 even when a line was used.
- Lines are dated by the cheap model from what the page shows; two were checked, not all.
- The model-called `web_search` for rare trades still searches the whole web.
