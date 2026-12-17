# Brief: one road, from what people say in public

Road: "Loading Unloading Labour" visa, Saudi Arabia. Read `DESIGN.md` (Part 3, Standards, What we refuse to say) first, then the Saudi guide's sections on free visas, relatives' visas and the skill test in `countries/saudi-arabia/doc.md`. Read `roads/saudi-loaders/EXPECT.md` last, and try to prove it wrong.

The question: if someone takes this visa, what really happens to them, and what decides whether it goes well or badly?

**One person, one row** in your `records-*.csv`, with these columns: id, source_kind (video, comment, news, ngo, court, study, advert), url, time (m:ss in a video), date, speaker (worker, seller, both, agent, reporter, unknown), gains (what the speaker gets from saying it), district, left_when, sponsor_kind (company, supplier, small firm, household, unknown), route (relative, dalal, agency, unknown), paid, promised_job, promised_pay, real_job, real_pay, hours, food_housing, iqama (yes, late, no, unknown), time_without_work, outcome, what_decided_it, quote (their own words in Bangla), doubt.

- Blank means nobody said. Never fill a cell from another, or from what is usual.
- General talk ("people get 1,200") is not a person. Put it in `claims-*.csv`: id, url, time, speaker, gains, claim, quote, checkable (yes or no), true (after checking an official source, else blank).
- Write amounts with the currency they must be. Workers call riyals "taka". Add (read as SR) when that is your reading.
- The same person in two places is one row. The same story on several channels is one story.
- Look equally hard for good and bad outcomes. Log every search in `searches-*.md`: the words, where, how many results, how many opened, how many used.
- Say how many people you read, and whether the last few still added anything new.

Work only in `roads/saudi-loaders/`, only in files with your own letter. Don't edit anything else, don't commit, don't start other agents. Never print, copy or open the API key. If a site refuses automated reading, use another source; don't work around it. Don't put this project's name or anyone's email in web requests.

Finish with `findings-<letter>.md`, at most 900 words: the different things that happen, what decides which, who is missing from what you read, what surprised you, and what you are not sure of. No percentages. Say how many people each point rests on and how many of them sell visas. Your final message: at most 12 lines and the file paths.
