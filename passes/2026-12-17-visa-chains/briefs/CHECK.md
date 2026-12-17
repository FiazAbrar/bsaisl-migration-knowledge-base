# Checker's brief

You have not seen this research. Assume there are mistakes. Work from the files, not from `notes.md`: read that last.

For every row in `work/<prefix>/links.csv`:

1. Open each cited fact's saved source and read the passage, not just the quote. Does it say what the row says, about that link, that year, that visa form and that country?
2. Is a claim by someone with an interest (a recruiter, a minister, a victim) written as if it were settled?
3. Are prices from different years, people or visa types joined into one?
4. Is `confidence` right? Are "two sources" really independent, or one official quoted twice?
5. Does `worker_check` really work for this visa form? A licensed agency proves little on a single visa.

Then look for what's missing: a link nobody described, a step that doesn't follow from the one before, or an obvious source not searched.

Write `checks/round-<n>-<country>.csv` with: prefix, link, step, verdict (ok, wrong, stretched, unsupported), problem, correction, fact_ids. List every row, including the ok ones, so we can see what was checked. Edit nothing else.

End with at most five lines: rows checked, problems found, the most common kind, and what Abrar must decide.
