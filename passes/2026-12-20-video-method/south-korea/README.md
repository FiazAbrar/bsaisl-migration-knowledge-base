# South Korea videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/south-korea/doc.md`, 20 December 2026. No paid API; every transcript was read at the cited second by hand.

- `claims.csv`: 85 claims (the 83 draft rows; KR0046 split into the protester's claim about others and his own case, KR0059b added for the second man in the Sunday farm video). Built by a one-off script (session scratch) from `claims-draft.csv`; kinds and gains checked against the transcripts.
- People: 23 ids. Reused: M A Bashar as `Q41C4Qbhbo4-32b0` (Saudi claims.csv), the Channel 24 student and narration as `korea-student` and `channel24-korea` (dalal-scams).
- Kinds: own 21, saw 1, heard 23, opinion 39, official 1. Gains: views 51, contact 14, none 19, sells 1 (Nazmul The Great, promoting Travel Nest BD; evidence words in `seller_evidence`).
- Draft kinds changed: KR0027 saw -> opinion (sweeping), KR0082 saw -> heard (no source), KR0016 official -> heard (figure with no source shown).
- `counts.tsv`, `changed.txt` (line numbers of changed or added lines), `before-after.md`, `doc-before.md`.
- New facts WV0001 to WV0018 (all from transcripts already in the guide's `sources/`).

## Counts (from `tools/video_counts.py`)

- kr-workers, 6: Rakib (plastics factory, 2026), Reza (machine operator, 2022), M A Bashar (14 years, 2023), the man on Hello Korea Life (10+ years, 2026), Mohammad Piyas Hossain and Mohammad Khairul Islam (E-9 factory, 2023). Missing: anyone on a fishing, farm or shipbuilding EPS job (said in the guide under Fishing), any woman, anyone who came home after EPS.
- kr-ownpay, 2: M A Bashar (70,000 won a day), the Hello Korea Life man (visa not stated). Missing: a new E-9 worker's own payslip.
- kr-roster-own, 2: the Daily Inqilab student (passed 2022, still waiting April 2025), the Maasranga protester (dropped, file never sent). Missing: anyone who paid a broker for a "pick" and anyone on the roster who was later called.

## Sentences

All changes are in "What people who went say" (lines 242 to 297). About 17 sentences changed, 13 added, 2 removed: "What you can do is keep earning while you wait" (the same advice stays as Rakib's, line 253) and the bold advice "Save for going home" (now the Somoy TV speaker's view). Nothing true was removed: the "one who came home" in the old intro was not cited in this part; the returnee facts (YT0045, YT0049, YT0050) are untouched.

Left alone: LearnOne Tech and PKKR lines in Step 7 and How long you can stay (screens of official portals, already attributed); the "Farm visa" paragraph (official); our two pay sums were kept here, but were dropped later (see before-after.md): they rested on a guessed 6% for tax and insurance, and the doc now asks that as a Need to know.

## Left open

- No second reader yet.
- Nazmul The Great's transcript is garbled; quotes come from YouTube's captions, which have no timestamps.
- Bashar's 70,000 won a day may be below the 2023 hourly minimum for an 8-hour day; he gives no hours, so the guide doesn't compare.

Fixed after the check (`check.md`, 9 OK, 6 MINOR, 0 ERROR): Bashar's 14 years now rest on his own words (WV0019); Sufian's fishermen "left the work"; the Hello Korea Life couple's spend is Tk 1.2 to 1.3 lakh before shopping and about Tk 2 lakh with it (WV0020; pass 2 gives all three of his figures: about Tk 2 lakh, then Tk 1.5 to 1.8 lakh with shopping and weekend outings); Nazmul's pitch is told as he said it (90-day tourist visa, sponsor switch) with his offer to find a job or sponsor through his followers, named as a seller's offer (WV0021, added to KR0042 seller_evidence); the Sunday farm job was "offered", not "sent"; "Don't take a Sunday job elsewhere" cites E0129 and E0170; KR0059b quotes Khairul's own words (1:52). Settled: YT0037/KR0071 is the same student (one id, doc says "the same student"); Sufian's "we get about $1,700 basic" is the E-9 basic for the group, not his own pay, so kr-ownpay stays 2 and kr-workers 6.
