# Who sells the job

**Paused, 17 Dec 2026.** Folded into the jobs study (`passes/2026-12-17-jobs-study/DESIGN.md`): who sold the visa and every payment are recorded for each person there. The folders and merge check here are reused; the six questions are withdrawn.

How a job abroad reaches a worker in Bangladesh: who holds it, who sells it on, for how much, and who answers when there is no job. First Saudi Arabia, where most go on single visas, and Singapore, where a few companies control the way in.

The findings go into each country guide's existing section, "How a job reaches you, and who takes a cut". This folder holds the work, not a new guide.

## Where we are

| Gate | What has to be true to pass it | Saudi Arabia | Singapore |
|---|---|---|---|
| 1. Scaffold | Abrar agrees to the questions and the briefs | waiting | waiting |
| 2. Research | Both researchers done; every link has a row in `links.csv`, filled or marked as a gap | | |
| 3. Check | The checker finds nothing wrong in a full round | | |
| 4. Read | Abrar has read `findings/<country>.md` and says it's worth keeping | | |
| 5. People | Questions answered by recruiters, sellers or returnees, or marked unanswered | | |
| 6. Guide | Section rewritten, built, LOG entry, pull request | | |

A researcher's work is merged into the country folder only after gate 3. Until then `countries/` doesn't change, so bad work can be thrown away whole.

No gate is skipped, and the other countries don't start until both of these pass gate 4. Only the lead edits this table.

## Who does what

| Prefix | Country | Covers | Works only in |
|---|---|---|---|
| VA | Saudi Arabia | The Saudi side: sponsor, visa seller, recruitment office, Bangladeshi buyers there, Saudi law and prosecutions | `work/VA/` |
| VB | Saudi Arabia | The Bangladesh side: agency, licence renting, sub-agent, village broker, BMET; single against group visas; complaints and what came of them | `work/VB/` |
| VC | Singapore | The Singapore side: employer, quota, receiving agents, kickbacks, MOM enforcement and court cases | `work/VC/` |
| VE | Singapore | The Bangladesh side: test centres, partner agencies, who controls them, brokers, prices, complaints | `work/VE/` |
| none | both | Checker: has not seen the research, adds no facts | `checks/` |

The lead merges, writes `findings/`, and is the only one who edits `countries/` or commits.

## Folder

- `briefs/`: what researchers and the checker are told.
- `work/<prefix>/`: one researcher's sources, facts and links.
- `checks/`: the checker's verdicts, one file per round.
- `findings/<country>.md`: at most two pages for Abrar: the chain, what's new, what's still unknown.
- `interviews/`: notes from everyone we talk to, one file each, so every agent has the same context.
- `people-questions.md`: what only a person can answer.
- `scripts/merge.py`: checks a researcher's work and adds it to the country folder.

## Decisions

- 17 Dec 2026: only these two countries first; findings go into the existing guides, no new guide (Abrar: no custom documents for each question).
- 17 Dec 2026: interviews stay in the repository with everything else, because the agents and the guides need the full context (Abrar).

## Limits

To be written as they are found.
