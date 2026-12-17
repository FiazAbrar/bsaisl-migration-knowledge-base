# Brief: check the map

You have not seen this work being done. Assume there are mistakes. Write only in `checks/`.

1. **Labels, blind.** From `map/labels.csv`, copy only the label column to a scratch file and take 150 at random, weighted towards labels with many people in 2026 (`map/clearances.csv`). Sort them yourself into plain groups before looking at the map's groups (you may see the list of group names, not who went where). Then compare. Save `checks/labels-blind.csv` (label, yours, theirs, agree, people in 2026) and say how often you agree, by label and by people. For each disagreement that moves more than 300 people, say who is right.
2. **Counts.** Recalculate every number in `map/MAP.md` from `map/clearances.csv` and `map/labels.csv` with your own script.
3. **Barriers.** Check every barrier named in `map/MAP.md`, and 40 more rows of `map/barriers.csv` chosen at random: open the source. Does it say that, for that country, that job and now? Mark ok, stretched, wrong, outdated or could not open. Save `checks/barriers.csv`.
4. **What a reader would take away.** Read `map/MAP.md` as a person deciding where to go. Where could it lead them wrong?

Don't edit the map, don't commit, don't start other agents, don't put this project's name or anyone's email in web requests. If a site refuses automated reading, try another source. End with `checks/map.md`, at most 600 words: corrections, worst first, each with the exact text to change. Your final message: at most 12 lines.
