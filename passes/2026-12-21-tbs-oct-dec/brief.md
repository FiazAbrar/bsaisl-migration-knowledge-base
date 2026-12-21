# Brief: TBS Oct–Dec 2026 stories into the migration guides

HARD RULE: no paid API. Never call OpenRouter or any other paid service (no Firecrawl, no paid search). Reading, checking and writing are done by you only. Do not fetch from tbsnews.net yourself (its robots.txt sets a 10-second crawl delay; every article is already saved for you). Any other site you need: plain curl via tools/fetch.py, one request at a time, and don't bypass blocks.

Repo worktree: /Users/rarba/Programming/brac/bits-migration/kb-tbs (branch tbs-oct-dec-2026). Read its CLAUDE.md first and follow it exactly. Don't commit, don't edit LOG.md, don't run build.py (the coordinator does those). Edit ONLY the guide folders you own (listed below). If an article has a fact for a guide you don't own, put it in your report as a spillover (guide, section, proposed sentence, exact quote, source name) instead of editing.

## Task
The Business Standard (TBS) migration stories from 1 Oct to 21 Dec 2026, assigned to you in the list file named below (columns: date, source name, URL). Each article is saved in /tmp/tbs/stage/sources/<name>.html and <name>.md (read the .md; ignore menu/related-links junk at the top).

For each article: read it in full. Keep only facts a migrant or the guides would use that are NEW or NEWER than what your guides already say: status of a corridor, a ban or reopening, a new fee or rule, a scam, an agency action, a changed number that matters. Grep your guides' doc.md and facts.csv first. Drop ceremonies, pledges, op-eds, speeches with no decision, and statistics that don't change what someone would do or understand.

For each fact you use, in the guide folder that gets it (cd countries/<x> or global/<x>):
1. Copy the article in (once per folder): `cp /tmp/tbs/stage/sources/<name>.* sources/` then `python3 ../../tools/fetch.py --log <url> <name> curl-staged`
2. `python3 ../../tools/facts.py source --name <name> --publisher "The Business Standard" --title "<headline>" --official news --page-date <date>`
3. `python3 ../../tools/facts.py add --prefix <YOUR PREFIX> --name <name> --claim "..." --quote "<exact words from the .md>" --page-date <date> --status unofficial` (official figures reported by news are still status unofficial and cited [N]).
4. Edit doc.md: put the fact where it belongs, cite the printed id. REPLACE older figures and outdated statements rather than adding beside them (remove the old citation if its fact no longer appears; keep the old fact row in facts.csv). Update a dated status line ("As of <date>") when the corridor status changes. Write as a guide: actionable, say how, no research narration ("TBS reported..."), no "according to", English only, explain every term and acronym at first use, no statistics unless they change a decision, no opinions. Never write "beneficiary". Keep sentences short and dense. Never invent; every sentence must be backed by its cited quote. Respect existing format (CLAUDE.md "Format" and "Quality rules").

Before finishing, run `python3 ../../tools/facts.py cited doc.md <start> <end>` over each stretch you changed and re-read each new sentence against its quote.

## Report (your final message, under 400 words)
- Per guide: facts added (ids), facts replaced (old id -> new id), sections touched, status line changed or not.
- Articles read with nothing new (just count, plus 1-line reason groups).
- Spillovers for other guides (with exact quote and source name).
- Anything unsure.
