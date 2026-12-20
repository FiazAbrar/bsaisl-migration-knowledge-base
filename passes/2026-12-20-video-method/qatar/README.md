# Qatar videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/qatar/doc.md`, 20 December 2026. No paid API.

- `claims-draft.csv`: the guide's video facts and the second-reading notes about Qatar (input).
- `make_claims.py` and `claims.csv`: 128 rows, every video fact the guide cites plus the notes used for counts, each with person, kind, gain, the year the story happened where said, and seller evidence. Kinds and gains are set by hand in the script; the transcripts were read at the cited second for every sentence that changed, and portal how-to rows (screen recordings) were classed from the fact text.
- `counts.tsv`: where each count appears; numbers come from `tools/video_counts.py`.
- New facts VQ0001 to VQ0013 in `countries/qatar/facts.csv`; three transcripts copied into the guide's `sources/` (Arun Sah, Jharna, Probash Khabor's Shipa Ahmed).
- `doc-before.md`, `before-after.md`: the guide before, and the 5 most telling changes. About 60 sentences changed or new.

## People counted

| Group | People | Who is missing |
|---|---|---|
| In Qatar, told their own case (`qa-told`) | 15: 10 Bangladeshi (8 men, 2 women), 5 Nepali, Indian or Hindi-speaking | anyone on a free visa; anyone who paid and found no job; anyone sent home |
| Gave their own monthly wage (`qa-pay`) | 3, none Bangladeshi (Madan, the metro cleaner, Sahabuddin) | any Bangladeshi labourer, cleaner, guard or driver |
| Said what they keep or send (`qa-keep`) | 2 (Madan, Sahabuddin) | any Bangladeshi; anyone repaying a debt |
| Showed a camp room (`qa-room`) | 3 (Arun Sah, Russell visiting, Sunil Sharma) | a free-visa man's rented room |
| Driving and delivery (`jobs-qa-told`, the Jobs guide's count, reused) | 3 (two house drivers, a rider) | see the Jobs guide |

## Left open

- The maker of Infory's residence-card figure: the transcript body says QR 2,500 to 3,000 (2:02), YouTube's captions 2,500 to 3,500; fact YT0033 quotes the captions. The doc gives both. Someone should listen at 2:02.
- Johirul (Johirul Network, 2026, works in a garden for a company) is aliased to the unnamed house driver on the same channel in August 2025 (`johirul-house-driver-qatar`, who passes on visas, a seller): most likely one man, not proven (check.md). His 2026 rows are marked `sells`, and the doc says "most likely". `qa-told` stays 15 (the driver is already counted). Shakil of I'm Shakil (compound, 2025) and Shakil the rider (2026) are on different channels and kept as two people; they may be one.
- The Jobs guide counts Russell among "men who filmed their own room" (`jobs-room-told`, `jobs-room-4to6`), but his video shows a camp he walked into, not his room (kind `saw`). Not changed here (outside this guide).
- Gulf2Europe Consultantcy's name suggests a consultancy; no offer was found in the saved words, so no seller label.
- Aliases appended to `people-aliases.csv`: `nepali-guard-qatar-samar` and `travelling-vlog-qatar-driver` (two ids for one person in jobs/claims.csv); no count changed.
- Fetch log rows added for five transcripts that were cited but missing from `sources/_fetchlog.csv` (NZpApMiENxY, Bmce8ZrqHg0, 7Tn27XZhGlM, PGX0_xiqvFo, 7m5aNjEiH_0).
- Kinds and labels were not checked by a second reader; METHOD asks for that before merging.
