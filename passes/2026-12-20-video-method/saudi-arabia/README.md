# Saudi Arabia videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/saudi-arabia/doc.md`, 20 December 2026. No paid API.

- `make_draft.py`: joins the guide's 262 video facts and the 688 second-reading notes about Saudi Arabia (kb-harvest `notes/*.ok.jsonl`) into `claims-draft.csv`.
- `make_claims.py` and `claims.csv`: 950 claims, one row each, with person, kind, gain, road and seller evidence. The 262 facts were classified by hand in the script; the notes keep the second reading's kind and gain. Fixed after the script, by hand: channel names for six source-named videos, person ids merged for presenters across videos and split for people interviewed on a channel, gain set to `contact` for Basic Bangla Tech, `views` for Bin Mishal Official and `sells` for Voice of Elias and tGal's staff, each with its evidence (METHOD rules of 20 December).
- `creators.csv`: track records per person (9 people).
- `add_notes.py`, `picks*.tsv`, `picks-done.tsv`: the notes brought into the guide as facts (VM0008 to VM0062), with their transcripts copied into the guide's `sources/`. VM0001 to VM0007 are clearance counts from the government report (`oep-saudi-job-groups-2026-12-20.txt`, added up from the saved report).
- `doc-before.md`, `before-after.md`: the guide before, and the 8 most telling changes.

## First-hand people counted per road

| Road | People | Who is missing |
|---|---|---|
| Free, labourer and load-unload visas | 14 men (1 said his visa named load-unload) | men who paid and never left; a man on a load-unload visa with a named employer |
| House work | 17 women (4 there now, 1 good house, 12 home after abuse or unpaid months) | what any woman paid; women who went in 2026 |
| Cleaning | 8 men (5 gave pay: SR 400 to 650) | women, office cleaners, anyone who came home |
| Shops and warehouses | 5 men (0 inside a warehouse) | anyone on a warehouse or packing visa |
| House drivers | 4 men (0 gave own pay) | anyone who came home; any price paid |

## Left open

- Kinds, verdicts and trust labels were not checked by a second reader; METHOD asks for that before the pass merges.
- 208 cited sentences now rest only on video (158 before): the new counted parts cite one fact per person. Portal how-to steps shown on screen (Absher, Qiwa, HRSD, STC Bank) were left as they were: they show official screens.
- Basic Bangla Tech's "paid promotion" flag in seller-signs.csv has no saved words, so it doesn't count.
- The guide's table in What people who went say was kept (the format rules say no tables; changing it was outside this pass).
- `countries/saudi-arabia/sources.csv` had no row for the BBS/ILO survey behind WK0030, so the build stopped; the row was copied from the UAE guide.
