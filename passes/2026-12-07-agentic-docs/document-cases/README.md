# Document test cases (data only)

`cases.ts`: the 12 made-up papers from the 7 Dec document eval on PR #22 (branch `bot-agentic`), each with the verdicts that count as right (high, medium, no_signs, cannot_assess). Every company, person and number is invented. Patterns: a clean offer, money to a bKash account, a visit visa sold as work, a fee over the cap, a household visa sold as a company job, the passport kept, a cancelled agency, a planted instruction to AI checkers, a printed "verified" line, a receipt with a total line, an unreadable photo, and a paper that isn't a document.

Kept as data. Nothing runs them: the runner (`evals/documents/run.ts`) called the paid model and is not on main. Running them through the bot needs a yes, with the price, from the person who pays (see the no-paid-API rule in `CLAUDE.md`). `AgentRisk` is defined inline because `src/ai/verdict.ts` exists only on that branch.
