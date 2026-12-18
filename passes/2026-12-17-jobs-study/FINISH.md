# How to finish one corridor after the check

**Hard rule: no paid API** (OpenRouter or any other) unless the job can't be done without it and Abrar has said yes to that run and its price. Read, sort, check and write yourself.

1. **Fix every point** in `roads/<road>/check.md`, in `roads/<road>/draft.md`, logging new facts first (prefix YT, or the guide's own facts where they exist). If you think a point is wrong, check the source again; if you still do, leave it and say why.
2. **Put the draft into the guide:** in the guide's `doc.md`, as the last `###` of "## Background", just before the next `##`. Use the guide's own way of pointing to its parts.
3. **Fix what is wrong or old in the guide,** as the checker worded it, wherever the same thing is said (In one minute, Is it open now, Status, the visa's own part, Size). Log a fact for each new number. Counts from the government's clearance report are in `map/clearances.csv`: register the report as a source if the guide doesn't have it, and say the dates.
4. The survey figure "43% found no work" IS traced (an earlier version of this file said otherwise): OKUP, reported by Prothom Alo on 19 October 2025, saved as countries/saudi-arabia/sources/palo-free-visa-72pc-loan.md. Say it exactly: OKUP asked the families of 1,084 people from eight districts who went to five Gulf countries in 2022; 43% found no work when they arrived: 25% paid again and got papers, 4% came home at their own cost, 14% stayed on without papers. It covers everyone surveyed, not only "free visa" buyers, and it is about people who went in 2022. Use it only where it helps someone decide, with the year.
5. **Build** from the guide's folder: `python3 ../../tools/build.py`, then delete the PDF it makes. `python3 ../../tools/facts.py cited doc.md` must show no MISSING.
6. From `navigator-bot/`: `npm run kb:check` must say OK.
7. Run `python3 scripts/mask_phones.py` from this folder.
8. Update `findings.md` if the check changed a conclusion. Don't commit and don't edit LOG.md.

Final message, under 200 words: what you changed in the guide outside the new part, any point you didn't apply and why, and the conclusion in one sentence as it now stands.
