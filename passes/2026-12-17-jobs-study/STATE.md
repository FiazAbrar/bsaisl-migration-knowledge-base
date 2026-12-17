# Where the video work stopped (17 Dec 2026, about 21:35, usage limit)

All of it is UNCOMMITTED in the worktree `kb-videos` (branch video-portals). Rules: end of CORRIDOR.md. Merged already: waves 1 to 3 and the Bangladesh and Saudi portals (#34 to #40). Readers use scripts/transcribe.py and watch_screen.py; limit $18, about $12.5 used.

| Batch (facts) | Written | Checked | Next |
|---|---|---|---|
| scams (SC) | yes | roads/scams/check.md | writer a0ca41c was applying it: look if done, then send WITH money-back |
| money-back (MR) | yes | fixed, ready | send with scams; headings that are its own are in its last report: the three "I paid...", "If his cheque bounces", "The village court" |
| portals-asia (AV) | yes | checker running: roads/portals-asia/check.md | FIRST: HiKorea break-in of 14 December |
| portals-gulf (GV) | yes | checker running | Qatar: 14 or 90 days to leave |
| skills (TR in global/skills) | yes | checker running | new guide |
| trouble (global/services "When it goes badly wrong") | yes | no checker yet | start one; roads/trouble/for-others.md has portal corrections |
| women | being written | no | new guide global/women |
| work-money, portals-europe, home | videos being read | no | continue the writers |

How to send one batch alone: take origin/main in a clean worktree, bring over only lines and rows whose facts are that batch's (see /Users/rarba/.claude/jobs/c9419178/tmp/addsa.py for how Saudi was done), build, kb:check, LOG entry, pull request, merge when checks pass. GitHub refuses saved pages with a site's own map key (pk.eyJ...): blank it.

Other branches: `who-said-it` in kb-chains (agent a003d00 rewrites "one man says" into who, where, which video; uncommitted). `bot-who-said-it` in kb-bot-who (agent a89a3c7: who said it in the sentence, at most one video link; Abrar must see samples before it goes live). `readme`: pull request 41, waits for Abrar's yes.
After each batch: dashboard (artifact f7aa8388) and the one-file copy.
