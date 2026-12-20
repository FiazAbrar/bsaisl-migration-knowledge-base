# Full check: Qatar (countries/qatar)

Every sentence of doc.md that differs from qatar/doc-before.md: 70, including the uncommitted ZR line on Infory's QID renewal figure. Two checkers took 35 each. Each read the cited facts.csv and claims.csv rows and the transcript at the cited second (Bangla, Hindi and Nepali), compared the passage with doc-before.md, and took counts from tools/video_counts.py. I re-read Russell's camp passage (PGX0_xiqvFo) and Shakil's guard passage (7Tn27XZhGlM) myself.

Result: 70 checked. 56 OK, 9 MINOR, 5 ERROR. Every ERROR and MINOR is fixed.

## Errors by type

- Seller label missing (2): both are the SRP A2Z owner, who invites workers to change to his company (VQ0011). Selim, whose court cheque he reports, had moved to his company and now holds its ID: "সেলিম ভাই আমার কোম্পানিরই লোক এখন" ("Selim is my company's man now"). Both the case sentence and the "Who told their own case" list now say so.
- Stronger than the source (2):
  - Madan was not "told" the extra hours would be paid. He expects it and doesn't know how much: "कंपनी देगा … मालूम नहीं कितना" ("the company will give it … don't know how much").
  - Sunil Sharma showed a four-man room, not "his own".
- Wrong place (1): Russell's "two or three a room, mostly two" was said of the Industrial Area labour camp he then walked into, which had rooms of four and six. It was not said of a separate riders' building. The Need-to-know line and VQ0017 were corrected.

## MINOR (9)

- Shakil's "easy work" now also says the shift is long, the guard can't sleep, and he answers for strangers (VQ0025, VQ0026).
- The free-visa part names Rakib Khan as a source, in two places.
- Johirul's 2026 lines carry "most likely passes on visas himself", and the 2025 driver is "most likely Johirul". The alias was already in people-aliases.csv, and check.md says the identity is likely but not proven.
- The car washer is Bangladeshi and buys his own food (VQ0023, VQ0024).
- The law adds at least QR 300 food money when none is given (L0074).
- The metro cleaner's QR 1,200 comes with food, room, transport and laundry (WK0013), so it is not on the same basis as the others.
- "Three said how they got their job" was a hand count. It is now qa-howjob in claims.csv and counts.tsv (3).

## Fixes outside doc.md

- facts.csv:
  - New: VQ0022 to VQ0026.
  - VQ0017 claim reworded.
- claims.csv:
  - New row QN012 (metro cleaner, how he got the job).
  - qa-howjob added to QN011 and Q0218.
  - Johirul's 2026 rows (Q0089, Q0090, Q0101, Q0107 to Q0109, Q0111): gain set to `sells`, with the B0HP0wYs0GI 5:41 evidence.
- counts.tsv: qa-howjob added. The qa-room phrase changed to "filmed in the {w} camps".
- qatar/README.md: the Johirul note updated.
- tools/video_counts.py: all 294 phrases match. build.py ran. facts.py cited shows no MISSING. PDF deleted.

## Left open

VQ0001 and VQ0017 have no second, because their transcripts are untimed.
