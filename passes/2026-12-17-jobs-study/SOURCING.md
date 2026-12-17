# How every claim in the jobs guide gets its source

The guide is `global/jobs/doc.md`. Work from `global/jobs/`. Don't commit. Don't put a project or personal name in a web request.

1. **One fact, one row.** For each thing the guide says, run (from `global/jobs/`):
   `python3 ../../tools/facts.py add --prefix <yours> --name yt-<video id> --claim "<plain English, who says it and when>" --quote "<exact words from sources/yt-<video id>.md>" --page-date <published, YYYY-MM-DD> --status unofficial --at <m:ss>`
   It refuses a quote that isn't in the saved transcript. Never use `--no-quote-check` for a video. It prints an id, such as `JS0004`. An id starting with `-` in a video's name is fine after `yt-`.
2. **Cite the id** at the end of the sentence, before the full stop: `S$18 a day [JS0004].` Two facts: `[JS0004, JS0009]`. Every sentence that states a fact has one, except a sentence that only sums up cited ones beside it and the worked sums, which say what they are built from.
3. **The claim says who speaks:** a worker's own experience, a seller, a presenter. One person is "one man says". "Taka" read as riyal, dollars or dinar: say so in `--note`.
4. **A fact already in a country guide:** don't log it again. Point to the part by its exact heading, as in `(Singapore guide, What people really pay)`.
5. **Can't find the source? Take the sentence out** and list it in your report. Never bend a quote to fit a claim.
6. **No names of private people, agencies or centres** in the claim or the guide.

How the guide is written: plain words, short sentences, "you", second-language readers. Straight to what someone deciding needs: what it costs, what happens, what decides whether it goes well, what to ask first. Dashes are for ranges only. No "X, not Y" flourishes, no drama, no lecture. Numbers as `Tk 4 lakh`, `SR 1,200`, `S$18`, `JD 130`. Old figures show their year. Gaps go in a `> **Need to know**` block.

`roads/<road>/videos.csv`, one row per video: `id,title,channel,date,minutes,views,who_speaks,own_story,outcome,what_it_holds,worth,why`. `who_speaks`: worker, returned, seller, presenter, news. `own_story`: yes or no. `outcome`: good, mixed, bad, none. `worth`: 1 to 5. `what_it_holds` and `why`: one short line each in plain English, no private names. Copy the pattern in `roads/saudi-loaders/videos.csv`.
