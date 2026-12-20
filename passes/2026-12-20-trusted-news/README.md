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

## Run 3: news as numbered links (live in the local web chat, about $0.18, `raw3/`)

The model is shown each line as "[NW1] date, paper: what it says", without the address, and ends a sentence that uses one with the id. Code (`src/ai/news-line.ts`) turns ids into "[1]", "[2]" in order of use and writes "📰 খবরের সূত্র:" under the reply: paper, date and link, which WhatsApp and the web page make tappable.

- Malaysia (first try, before the reminder): the news was used with no id, so no link. After adding a closing reminder ("No id, no link"): "[1]" and the TBS link for the agreement extension.
- Saudi Arabia: 4 lines given, 2 linked ([1][2], both TBS) for the skill-test fee, said as reported, with "confirm with BMET before you pay".
- Kuwait: the one line found was about driving licences; nothing linked, rightly.
- Italy: 4 given, 2 linked (BSS and TBS, 3 Nov). The model also wrote a made-up "[গাইড]" tag; code now drops such tags.
- The same article kept twice in the first try is now kept once.

## Named links (one live question, about $0.04, `raw3/server3.log`)

The list is now written "[1] [বাসস, 3 নভেম্বর 2026](address)". The web page shows the name as the link and makes "[1]" in the text open the same page; copy and "send on WhatsApp" write the address out. WhatsApp and Telegram, which can't put a link under a name, get "name: address" (`plainLinks`, in `channels/handler.ts`). Checked on the Italy question: both sources and both "[n]" marks open the right articles in a new tab.

## Citations like Wikipedia's (one live question, about $0.04, `raw3/server4.log`)

"[1]" in the text is a small raised number. Pointing at it shows a card with the paper and date, what the article says (the line's summary, carried as the link's title) and "খবরটি খুলুন ↗"; clicking opens the article. On a phone the first tap shows the card. Before the list has come, while the reply is written, it is the number alone. Checked on the Italy question: both numbers showed their cards with the right paper, date and summary. Vercel's AI Elements has a similar `InlineCitation` component, but it needs React, which the web page doesn't use; its quote under the source is what the card copies.

## Official sources behind the guides: tried and taken out (three live questions, about $0.12, `raw3/server6.log` to `server8.log`)

With each section opened the model was offered up to 6 official facts worth checking (money, bans, laws, deadlines, complaint routes; no counts, surveys or social media) as "[GS1] publisher (date): claim", to cite at most 3 a reply.


- Qatar, "3 months unpaid": 6 official facts offered; linked once, Labour Law Art. 10 (lawsuit time limit) on "an MOL officer said three or four months' pay is hard to recover". Wrong sentence. Since then an official link needs one of the source's numbers in its sentence.
- Saudi, "agency asks Tk 5 lakh": 6 offered, none linked. The reply wrote the cap as "1.65 লাখ", which the number check didn't read as 1,65,000 then; it does now. The ids the model wrote are now logged (`officialTagged`).
- Saudi again, with the ids logged: 6 offered, none tagged. The model cited the section numbers it read ("[2527]", "[2526, 2505]") instead, and they showed in the reply. Mapping them to a matching source found none that fit (the offered facts were 2019 Bangladesh Bank caps and one agency's permission letters).
- The user decided to take the guide citations out for now and keep only news links. Kept: section numbers written inside a sentence are removed.
