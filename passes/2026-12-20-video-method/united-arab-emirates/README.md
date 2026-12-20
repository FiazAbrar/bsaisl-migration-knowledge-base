# UAE videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/united-arab-emirates/doc.md`, 20 December 2026. No paid API.

- `claims-draft.csv` (given): the guide's 126 video facts and 181 second-reading notes about the UAE.
- `make_claims.py` and `claims.csv`: 136 rows, one per claim: the 107 video facts the doc cites (each read against its transcript at the second, with person, kind, gain, story year and seller evidence set by hand in the script), the 3 new facts VU0001 to VU0003, and 26 notes that bear on a sentence or a seller label. The 22 uncited facts and the other notes were left out.
- Person ids reuse the jobs guide's where the video is the same (suman-nepali-guard-uae, jaasbin-dubai-guard, emon-uae, shakib-dubai-rider, nextstep-dubai-presenter, rana-carpenter-dubai-2023, dharmendra-labourer-dubai-2026). `people-aliases.csv` got one line: noor-al-sahara-labourer is dharmendra-labourer-dubai-2026 (the jobs guide had him under both; the alias row has no count tags, so no jobs number moves).
- New facts in `countries/united-arab-emirates/facts.csv`: VU0001 (Aktar89 Official sells health insurance, October 2020; transcript copied to `sources/yt-CIGzhx2jkbc.md` and registered), VU0002 (Sumon From Dubai tells men with a trade they can earn well on a free visa), VU0003 (Daily News Dubai's presenter charges 320 to 350 for status papers; `yt-NQ3K6TxJ3UY` was missing from `sources/_fetchlog.csv` and was added).
- `doc-before.md`, `before-after.md`: the guide before, and the 5 most telling changes.

## People counted

Counts come from `tools/video_counts.py` (tags in `claims.csv`, phrases in `counts.tsv`).

| Group | People | Who is missing |
|---|---|---|
| Told their own work, pay or papers in the UAE (uae-own) | 12: Arif Rupnagar's refused worker and renewed worker, Shakil, Morad (rider), the Probash Somadan guard, Mr. Robiul Hasan, the M BD Bangla visa typist, Arshad Khan, the Crazy Vlogs India worker, Dharmendra (Indian labourer), Suman (Nepali guard), Jaasbin (guard) | anyone who said what they paid to go; any woman; any construction helper or cleaner speaking for himself |
| Gave their own monthly pay (uae-pay-own) | 3: Dharmendra, Suman, Jaasbin | any Bangladeshi; cleaners and helpers, the biggest 2026 job names |
| Refused in 2026 (uae-refused) | 4: Arif's worker (own), Zerolife's acquaintance, Sohel Khan Vlogs' shop employee, Shakil's friend (all three seen by the speaker, not filmed) | anyone who shows an official refusal reason |
| Renewed in 2026 (uae-renewed) | 2: Arif's second worker, Shakil | |

No jobs-* count is reused: the jobs guide's groups (rooms, riders, building, keep) mix countries, and the UAE guide speaks of none of them. jobs-room-* has no one in the UAE.

## Left open

- Kinds and seller labels were not checked by a second reader; METHOD asks for that before merging.
- Aktar of AKTAR89 (2019) and of Aktar89 Official (2020) are filed as one person: same name and city, two channel addresses.
- The Daily News Dubai seller label rests on the May 2025 video's presenter; the March 2026 video is the same channel.
- Uncited sentences that still lean on a video's general line without a count, such as "To renew" under What ties you to the employer and the renewal line under How long you can stay, name their two channels and say how many isn't known; they were left as they were.
