# Full check: Germany (countries/germany/doc.md)

Germany's before-state is `passes/2026-12-18-germany-videos/doc-before.md`, the doc as it was before the first video-method commit (45cb70ac). It is the same as `git show 237eadbb:countries/germany/doc.md`.

Every sentence that differs was checked: 90 changed or new, and 45 removed. Two checkers took 45 changed sentences each and a third took the removed ones. Each read facts.csv, `passes/2026-12-18-germany-videos/claims.csv` and the transcript at the cited second.

Germany's claims table isn't read by `tools/video_counts.py`, so every count was recounted by hand from distinct person ids. All of them hold:
- 2 students added up their bill
- 3 told their student road
- 2 gave how long they looked for a job, and 2 gave their application count
- 3 trainees gave how long it took
- six trainees in all
- three of the six said how long finding a place took
- three of the six locked no money
- four said where they live, two of them with a company room
- one woman
- three in nursing and care
- two in skilled work
- one rider
- one first-hand asylum story

## Result

| | Checked | OK | MINOR | ERROR |
|---|---|---|---|---|
| Changed or new sentences | 90 | 67 | 12 | 11 |
| Removed sentences | 45 | 44 (37 kept reworded, 8 fair cuts of our own advice, estimates or framing) | 1 (fixed) | 0 lost |

Error rate on changed sentences before the fixes: 11/90 (12%). All 11 errors and 11 of the 12 MINOR items are fixed. Two removals had corrected unsupported range ends (Tk 19 lakh, Tk 2 lakh).

Errors by type:
- Stronger than the source: 4 (61, 77, 87, 89)
- Wrong figure or date: 3 (2, 7, 90)
- Seller tie understated: 1 (49)
- Search time understated: 1 (52)
- Heard or general told as seen: 1 (60)
- Citation doesn't say it: 1 (44)

## Errors and fixes

- **2 (L41).** Tk 16.9 lakh is the official minimum, not the blocked money in their bills (Tk 17.3 lakh and Tk 17.8 lakh). Now gives both bills [GV0010, GV0002] and the minimum [GC0024].
- **7 (L61).** Tanjil took close to three years, not about two: full-time German from 2023, landing about November 2025 ("ছয় মাস এখানে" in a May 2026 video, 0:14). GV0079 was only his plan. Now cites [GW0008, FC0006]. New fact FC0006, and a note on GW0009.
- **44 (L632).** "Found a place in building work" cited GV0079 (his plan). Now cites new fact FC0005 (D3bz9s_LCiI 0:34).
- **49 (L720).** Khadija is not just filmed by Aim Genius. She learned German to B1 there, worked for it as an assistant teacher, and says it stood by her through the visa process (_HOlnYah1mw 1:22, 1:35, 2:13). The sentence now says so. New facts FC0001 to FC0003.
- **52 (L723).** Tanjil's search ran past the four to five months: more refusals came after he passed B2 parts in December 2024 (16:21). New fact FC0004.
- **60 (L797).** Dementia and hitting out are Sajjadur's general lines, not something he saw. Now: "he says many patients have dementia and some hit out".
- **61 (L797).** "Women wash men" is not said. Now: "men also wash women patients, which he calls normal in the job".
- **77 (L1052).** "German master's" is not in the source. Now: "who studied for a master's ..., because a master's no longer brings a job". facts.csv GW0003 changed to match.
- **87 (L1786).** "Doesn't do the job" became "doesn't say he does the job himself".
- **89 (L2282).** "The brokers' talk ... false for him" is not in the source. It is a general opinion: "talk of earning Tk 1 to 1.5 lakh a month in Europe is completely false". Fixed in facts.csv GV0124 and claims.csv C122.
- **90 (L2282).** 2021 is the film date, not the end of the story. Now: "it began in 2013 and was filmed in January 2021". New fact FC0007 (0:17).

## MINOR fixed

- **11 (L242).** "In that one workplace" moved to the hiring claim; the graduates are people he knows, some with job-search permits running out.
- **19 (L445).** "Has heard" became "says, without giving a source".
- **20 (L497).** The earn-back figure is now marked "By our sum".
- **42 (L632).** Tanjil's applications dated 2024.
- **43 (L632).** "B2, as care employers then asked".
- **45 (L682).** The hotel trainee "presents Aim Genius, a channel that sells German courses".
- **50 and 51 (L722).** The heading "German took longest" became "German took more than a year". Tanjil "began full-time German in 2023", landing "late 2025".
- **66 (L803).** "Married in Germany" became "married and living in Germany".
- **67 (L803).** Citation order fixed to [GF0033, GF0034].
- **88 (L1786).** "From what he has heard" became "naming no one".
- **Removed 45.** Same fix as 89.

## Left open

- **82 (L1413).** Not added: before he flew, a company contact had told the Opportunity Card engineer by WhatsApp it would take him if he came (5CWpMNaOqek 12:19). It bears on "a job three days after landing".

The fixed sentences were not read again by a second checker.

Checks after the fixes: build.py ran, `tools/video_counts.py` passes (Germany has no counts.tsv there), `facts.py cited doc.md` shows no MISSING, and the built PDF was deleted.
