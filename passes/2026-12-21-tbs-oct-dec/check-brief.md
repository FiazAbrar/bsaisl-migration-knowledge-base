# Checker brief

HARD RULE: no paid API (no OpenRouter, no Firecrawl, no other paid service). Reading and checking are done by you only. Fetch nothing from the web.

Repo: /Users/rarba/Programming/brac/bits-migration/kb-tbs. Read its CLAUDE.md sections "Format" and "Quality rules". You are an independent checker: you haven't seen the research.

Input: a diff of doc.md files (path given below). Every ADDED or CHANGED line (+) is new work from news stories by The Business Standard, mostly with fact ids starting TA, TB, TC, TD or TE, but any id cited on a changed line is in scope.

For each changed sentence:
1. Look up each cited id in that folder's facts.csv (columns: id, claim, quote, saved_file, ...). Open the saved file in that folder's sources/ and confirm the quote is there and that the SENTENCE (not just the claim) is fully supported: numbers, dates, names, who said it, tense (a plan or announcement must not read as a rule in force; an allegation must read as an allegation).
2. Check every number (fees, counts, percentages, dates) character by character against the source.
3. Check the removed (-) lines: if an older figure was replaced, the new text must not drop true still-current substance that wasn't superseded, and must not leave two contradictory figures in the doc (grep the doc for the old figure).
4. Style: no research narration ("TBS reported", "according to"), English only, terms/acronyms explained at first use in that doc, no "beneficiary".

Fix each failure directly in doc.md (or the quote/claim in facts.csv only if the quote is wrong and the right words are in the saved file; use `python3 ../../tools/facts.py add` for any new fact, prefix given below). Don't commit, don't run build.py, don't touch LOG.md. Edit only the folders in your diff.

Report (under 300 words): sentences checked, failures found and how each was fixed (file, short description), anything you couldn't settle.
