# Services guide videos: weighing what people say

The method in `METHOD-videos.md` applied to `global/services/doc.md`, 20 December 2026. No paid API, no subagents.

- `doc-before.md`: the guide before (equal to `git show HEAD:global/services/doc.md`).
- `make_claims.py` and `claims.csv`: every video fact in the guide's facts.csv (122 before this pass, plus SW0001 to SW0010 added from the same transcripts), one row each, with person, kind, gain, seller evidence, the story's own date, quote and second. Kinds and people were set by hand after reading each transcript.
- `counts.tsv`: the one count of people in the guide that rests on video.
- `before-after.md`: the 5 most telling changes.

## Claims

132 claims, 41 videos, 54 people.

- By kind: 57 own, 25 saw, 16 heard, 18 opinion, 16 official (the Welfare Board's own channel, its airport-desk officer, a channel reading out a Board notice, HealthServe, a DEMO response).
- By gain: 74 none, 44 views, 11 sells, 1 sells (customer), 2 contact.
- Sellers, each with saved evidence: Elias (Voice of Elias, Elias Travels); the Jeddah man who sends bodies home for pay (same id as the Saudi pass); Healing Heart's counsellors ([1:54], their own sessions); Shakti Foundation's channel and the couple who used its loan (customer, [2:27]).
- Seller label dropped: Raju Akon ("he sells counselling online" had no saved words or description behind it).

## People counted

| Count id | People | Who |
|---|---|---|
| sv-pkb-borrowers-2026 | 3 | Aslam (Aslam pro 0.2), Mohammad Saiful Islam of Chandpur and a second borrower (Visa Information); all `own` |

Everywhere else the guide tells single cases by name, place and year rather than counting.

## Sentences changed

106 sentences in doc.md are not word for word in doc-before.md (script: sentences split on end punctuation, compared as strings; 1,407 sentences in all).

## Also fixed

- The two sections "Living apart: what it does, and what helps" and "If he is losing his pay to betting" had been written into doc.md in reverse block order on 18 December (commit 8572622d: headings below their text, numbered list upside down, no blank lines). The blocks are back in reading order; no heading text changed. The two betting questions in the merged "Need to know" moved under the betting section.
- Eight transcripts already in `sources/` but missing from `sources/_fetchlog.csv` were registered there (manual rows), so `facts.py add` could cite them.
- Appended alias `pabna-electrician` -> `Q53bPeOJlB0-e044` (dalal-scams and Saudi passes filed the same man under two ids).

## Left open

- The disability allowance's two-child cap, the 2026 application dates and "no need to reapply" come only from Neel Official reading out the Board's notice of 8 March 2026; the notice itself isn't saved. A "Need to know" asks for it. Fetching it was outside this pass.
- The SR 5,000 health-ministry deposit for sending a body home from Saudi Arabia rests on one seller's word; a "Need to know" asks for an official source.
- The ambulance rate (Tk 40 a km plus Tk 1,000) is the Board's airport officer speaking on video in April 2024; the Board's page now says "according to the policy". Kept as his dated statement.
- Kinds and gains were not checked by a second reader.
- `python3 tools/video_counts.py` passes for sv-*, but the run as a whole fails on other passes still in progress (ca-*, jp-* tagged with no counts.tsv).
