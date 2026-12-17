# YouTube for every corridor: state (17 Dec 2026, evening)

Method: CORRIDOR.md (writer), CHECK.md (fresh checker, writes roads/<road>/check.md), FINISH.md (writer puts it in the guide).

- **Wave 1: done.** Malaysia is pull request 34 (merge first), the other seven are pull request 35. Both wait for Abrar's yes.
- **Wave 2: branch `corridors-wave2`, in the kb-chains worktree.** First japan, greece, united-kingdom, saudi-other. Then north-america, lebanon-iraq, southeast-asia.
- **Wave 3:** balkans, romania-bulgaria, cyprus-malta, islands, russia-central-asia, spain-france.
- After each wave: rows in roads/roads.csv, `scripts/dashboard_data.py`, the dashboard, the FAQ's country list, LOG.md, one pull request, ask before merging.
- Then Abrar tests the bot.

## After wave 3: the video map (Abrar, 17 Dec 2026)

Abrar wants every useful kind of video, and they should close our Need to knows. `atlas/VIDEO-MAP.md` has sixty kinds in eight groups, each tried on YouTube, with how many open questions each might close (`atlas/questions.csv`, sorted by a cheap model: a guide, not a fact). 1,139 of 2,630 questions could be answered by a person or a screen; 553 of those are serious.

Order: A portals, apps and checking papers (339 questions) with B scams, brokers, agencies, money back (267); then C getting ready and leaving (skills, TTC, tests, medical, airport), D the work and the money, E trouble, F women, G family and coming home, H the bigger picture.

Method differences:
- **Screen recordings need eyes.** `atlas/see_first_try.py` sends the whole small video (480p) to Gemini Flash-Lite through OpenRouter: every screen and button, under one cent for four minutes. Checked by eye on one video (AK9xsrxCjkg, Qiwa transfer): right. Turn it into a proper script with the same spending ledger. Check every step against the official site, and give the date: apps change.
- Each reader gets the open questions of its kinds from atlas/questions.csv and reports which are answered, half answered, or not. Remove or reword the Need to know in the guide when it is answered.
- Adverts for jobs are evidence of what sellers say, never advice.
- Agencies are named only for what a dated source said; never as proven unless a court or the government said so. The guides never teach forging or a fake "contact medical" or "airport contract".
- YouTube has almost nothing on: the wait in the middle of a deal, brokers explaining themselves, money that came back, depression, second-timers. These need interviews (agency manager meeting, returnees).

Spending limit raised to $18 in scripts/transcribe.py: Abrar, 17 Dec 2026: "You can use more than $3".
