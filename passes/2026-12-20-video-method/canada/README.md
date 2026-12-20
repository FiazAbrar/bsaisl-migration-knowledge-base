# Canada videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/canada/doc.md`, 20 December 2026. No paid API.

## What was done

- `claims.csv`: 179 rows from the 151 draft rows (28 split or added). Each was read against its transcript, about a minute either side of the second, by three reading agents working to one brief; every quote was checked by script against the transcript. 37 people. Kinds: 73 own, 9 saw, 47 heard, 49 opinion, 1 official. Gains: 104 views, 51 none, 19 sells (C M Aminul Bahar, Nazmul of Guideline Immigration Services, the seller on Kamal Hossain's call, a BSB Global Network officer), 5 sells (customer) (Kamal Hossain).
- Two rows added (CA0152, CA0153) for Deepto News newcomers the draft missed.
- 19 new facts, WV0001 to WV0019. One transcript copied in and registered: `sources/yt-f-qJWjowQhI.md` (Taalash, December 2024).
- Draft rows corrected (details in each row's `note`): YT0052's "newcomer" line is the reporter's; YT0025's "shared room" was never said; the Tk 22 lakh (YT0009) is the host repeating a figure from Sayem's own video; YT0036 ("nobody hires without a reference") is opinion; the Winnipeg student is Zuhayr, not the channel's host; upload years were removed from `when`.

## Counts (from `tools/video_counts.py`)

- `ca-workers`: 2 men on work permits who told their own story (Sayem, Edmonton; Masud, Vancouver builder). Missing: anyone who got a work permit from Bangladesh and told it himself (the one we heard of, a chef, is Sayem's account); anyone on a work permit outside Alberta and British Columbia; any woman worker.
- `ca-students`: 3 students (Zuhayr, Winnipeg; Raisa Rezwana, Toronto; the Bonjour Bangla student, Montreal). Missing: a student at a college outside the big cities; anyone who came in 2026 under the new money rule.
- `ca-toronto-newcomers`: 6 newcomers filmed by Deepto News in March 2024; `ca-toronto-nowork`: 4 of them said they had no steady work. Missing: what visa any of them had.

## Changed sentences

47 sentences changed or added, 43 old sentences replaced (lines in `changed.txt`). Changed: the people-on-video intro (now says once that they are not a sample), the Tk 22 lakh, Kamal Hossain's case and the sellers' labels, Sayem's pay and costs, the students' pay, the year sums (each input now names whose figure it is), the visit-visa builder, the Toronto newcomers, "What decides it" (our view) became "Who is missing", the loan advice (now Sayem's), the brokers' offer. Added: Sayem's family refusals (3 of 4 he has seen) under Bringing a spouse; BSB Global Network under Done to students. Removed: "so don't count on 40" and "With his own hours it would be far less" (our advice and inference), "who also promised Australia" (not in the cited passage), "in a shared room" (not said). Nothing true was dropped.

## Left open

- Kamal Hossain is `kamal-hossain-driver` here and in other-destinations, but `kamal-hossain` in dalal-scams: add `kamal-hossain,kamal-hossain-driver` to `people-aliases.csv`.
- Deepto News marks no speaker cuts: the six newcomers are split by what each says of himself; the rent mark-up line may belong to newcomer 3 or the man seven years in Toronto.
- The year sums ("These sums are ours") were kept as worked examples; the 250 and two months are still our guesses.
- No second reader has checked this pass.
- `video_counts.py` reports problems for other guides (jp-own, jp-students, jp-students-pay tagged but not in any counts.tsv); none for Canada.

Fixed after the check (`check.md`, 20 December): the intro says "their own story in Canada" (not "of working or studying"); XC0159 now reads "can help a little with daily costs"; the Montreal student's CAD 1,300 is marked as not said to be before or after tax; BSB took students' tuition and never paid the colleges (WV0020), with St Clair College's confirmation (WV0021) and the bounced cheque (WV0022); the Toronto rent is CAD 500, not USD (doc, WV0007, CA0080); the Barishal man's odd jobs (CA0154, WV0023) put him in `ca-toronto-nowork`, now 4; an asylum hint from newcomer 3 (WV0024); Kamal's Tk 65,000 (WV0025); the bandaged hand and five hours worked (WV0026); the YT0022 claim text was corrected in facts.csv.
