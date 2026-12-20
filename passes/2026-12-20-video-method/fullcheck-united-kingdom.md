# Full check: United Kingdom (countries/united-kingdom/doc.md)

Before-state: `united-kingdom/doc-before.md` (same as `git show 37272f20:countries/united-kingdom/doc.md`). Every sentence of the current doc.md not word for word in doc-before was checked: 59 changed or new, and 63 removed. One checker took the 59 changed sentences and another the removed ones. Each read facts.csv, `united-kingdom/claims.csv` and the transcript, whole for the short videos, re-did the sums and ran `tools/video_counts.py --list` on the four counts. No paid API.

## Result

| | Checked | OK | MINOR | ERROR |
|---|---|---|---|---|
| Changed or new sentences | 59 | 51 | 3 | 5 |
| Removed sentences | 63 | 62 (kept, fixed or fair cuts of our sums and views) | 0 | 1 lost |

Error rate on changed sentences before the fixes: 5/59 (8%). All 5 errors, the 3 MINOR items and the lost detail are fixed.

Errors by type:
- Wrong person counted: 1 (N002: Nazmul never says he came as a student)
- Count off: 1 (N028, "two of the four", follows from N002)
- Year wrong: 1 (N001: videos run July 2023 to August 2026, not 2022 to September 2026)
- Stronger than the source: 2 (N030: "her family paid the first year", she says she paid it from Bangladesh with her family behind her; N031: Onti's pay "covered" costs, she says they tried to cover them)
- True detail lost (removed sentences): 1 (R033, Sajal's own £580 list)

## Errors and fixes

- **N001 (L112).** "YouTube videos of July 2023 to August 2026" (earliest Saim, zSzic4hkLes, 10 July 2023; latest Sajal, HHCmNjIiuX4, 8 August 2026).
- **N002 (L112).** jOD-qd-zI7s never says Nazmul is a student; he mentions students only to knock down others' promises (0:48). Now "Three people who came as students ...: Sajal, Onti and Eka", and "Nazmul, new in London in 2025, films himself looking for work but doesn't say on which visa". claims.csv: the `uk-students` tag dropped from UK0090, his `who` and `road` changed (UK0090 to UK0093, UK0118). uk-students is now 3; `united-kingdom/README.md` updated.
- **N028 (L134).** "two of the three said they did".
- **N030 (L134).** "She paid the first year from Bangladesh before she came, with her family behind her" (OZbSwS6YC70 2:15 to 2:27). facts.csv YT0107 and its claims row changed to match.
- **N031 (L134).** "Onti's part-time pay went on rent, food and transport, she says." facts.csv WV0008 and claims UK0004 changed to match.
- **R033 (L132).** Sajal's own total is back: "His list for a student who also buys the £53 four-week bus pass and spends £40 to £50 on extras comes to about £580 a month [YT0061]" (0:46 bus pass; £580 in YouTube's captions at 2:22, noted on YT0061).

## MINOR fixed

- **N008 (L124).** "in Dhaka" had no saved words behind it; now "Tripploy Study Abroad, an agency paid a commission by universities".
- **N017 (L132).** The £450 includes the £300 room (2:37); now "lives on about £450, £300 of it for his room".
- **N019 (L133).** "for the 3 who said how long they looked" (Nazmul never found work); counts.tsv phrase changed to match.

After the fixes: `tools/video_counts.py` shows every UK count matching (uk-students 3, uk-students-findwork 3, uk-students-fees-work 2, uk-callers 2; the run still fails on other guides' counts, which other agents are editing), `facts.py cited doc.md` shows no MISSING, build.py ran, and the PDF was deleted.
