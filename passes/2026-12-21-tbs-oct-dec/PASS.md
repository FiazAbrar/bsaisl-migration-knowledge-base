# The Business Standard, 1 Oct to 21 Dec 2026

Why: a 40-article sample of TBS's 2024–2026 migration stories (bot-sessions/tbs-sample, outside the repo) found most repeat the guides, so only the newest stories were read, to keep figures current.

How the list was made: TBS's /bangladesh/migration listing (6 pages, 10-second crawl delay as its robots.txt asks) plus its 2026 sitemaps, filtered for migration words in the slug, minus URLs already in any sources.csv, minus off-topic matches (border smuggling, India-only politics, bank adverts, ceremonies). 95 stories from the period plus the July 2025 Japan SSW story from the sample: `stories-read.tsv`. All were fetched once with tools/fetch.py into a staging folder and copied into each guide that used them (fetch log method `curl-staged`).

Who: five writer subagents by guide (`group-A..E.tsv`, `brief.md`; prefixes TA Malaysia, TB Saudi/Gulf/Japan/other-destinations, TC illegal routes/Cambodia/Greece/Italy/India, TD dalal-scams/how-it-works/agencies, TE money/services/coming-home/faq/skills), then two independent checkers (`check-brief.md`) over the doc.md diff, sentence by sentence against the saved quotes.
