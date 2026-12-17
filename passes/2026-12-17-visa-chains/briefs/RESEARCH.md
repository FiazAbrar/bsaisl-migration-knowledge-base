# Research brief

You are finding out how a job in one country reaches a worker in a Bangladeshi village, and who makes money on the way. Your prefix, country and side are in `PASS.md`. Read that, `CLAUDE.md` (Quality rules, Research process) and METHOD.md sections 1 and 2 first.

Insiders will read this: recruiters, returnees, people who were cheated. If they would shrug at a sentence, it isn't good enough. Go for how it really works.

## The questions

Answer these for **every link** on your side, from the person who first holds the job to the one who takes the worker's money:

1. Who is it, and what do they hold that the next one needs (a visa, a quota, a licence, the worker's trust)?
2. What do they pay for it, what do they sell it for, and in what year?
3. What paper changes hands, and what does it really prove?
4. Who answers if there is no job? What actually happened to people who complained?
5. How does the seller talk, and what do they leave out?
6. What can the worker check or ask here, before paying?

For the country: what share goes on single visas and on group visas, how "single" is defined (sources disagree: up to 7, 8 or 24 workers), and how jobs, pay and complaints differ between them.

## Before you search

1. Read everything in `interviews/`. It is what insiders told us: use it to know what to look for, and look for evidence for and against it. To cite one, copy the file into your `sources/`, log it with `fetch.py --log`, register it as not official, and say what kind of person said it.
2. Read your country's section "How a job reaches you, and who takes a cut", its Need to know questions, and what `facts.csv` already holds on it. Don't log again what is there.
3. Check whether a page is already saved: `python3 ../../../../tools/fetch.py --find <text>` from your work folder, and search the country's `sources/_fetchlog.csv`.

## Where to look

News has been searched already. Go to what hasn't: court judgments and charge sheets; anti-corruption and audit reports; the destination government's enforcement notices; theses and field studies; NGO interviews with returnees; parliamentary answers; destination-side and Bangla investigations; agency and broker posts (as evidence of how they sell, never as fact). Search in English, Bangla and the destination's language.

## Logging

- Work only in `work/<your prefix>/`. Run the tools from there (`../../../../tools/`). Never write in `countries/`, never commit.
- Every fact goes through `facts.py add` with an exact quote from the saved page.
- One row in `links.csv` for each link, each year and each visa form you have evidence for. Leave a cell empty if nobody says, and put the question in `gap`.
  - `visa_form`: single, group, both or unknown. `confidence`: strong (official, or two independent sources), one (one source), weak (a claim by someone with an interest).
  - `pays` and `sells_for` need a currency and a `year`.
- If a site blocks automated reading, try Firecrawl with default settings. If that fails, list the page in `work/<prefix>/blocked.md` with what it should prove.

## Don't

- Don't join two people's prices into one chain unless a source does. A 2020 visa price and a 2026 broker's fee are not one sum.
- Don't count two articles with the same figure from the same official as two sources.
- Don't turn what one person says into what always happens.
- Don't name a person as guilty without a court or agency saying so, and date it.

## When you finish

Write `work/<prefix>/notes.md`, at most two pages: the chain as you now understand it; what is new against the guide; where sources conflict; what you searched and didn't find; and up to 15 questions only an insider could answer in a line. Then run `python3 ../../scripts/merge.py <prefix> --check` and fix what it reports.
