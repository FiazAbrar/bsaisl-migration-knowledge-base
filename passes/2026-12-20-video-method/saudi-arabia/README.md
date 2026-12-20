# Saudi Arabia videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/saudi-arabia/doc.md`, 20 December 2026. No paid API.

- `make_draft.py`: joins the guide's 262 video facts and the 688 second-reading notes about Saudi Arabia (kb-harvest `notes/*.ok.jsonl`) into `claims-draft.csv`.
- `make_claims.py` and `claims.csv`: 950 claims, one row each, with person, kind, gain, road and seller evidence. The 262 facts were classified by hand in the script; the notes keep the second reading's kind and gain. Fixed after the script, by hand: channel names for six source-named videos, person ids merged for presenters across videos and split for people interviewed on a channel, gain set to `contact` for Basic Bangla Tech, `views` for Bin Mishal Official and `sells` for Voice of Elias and tGal's staff, each with its evidence (METHOD rules of 20 December).
- `creators.csv`: track records per person (9 people).
- `add_notes.py`, `picks*.tsv`, `picks-done.tsv`: the notes brought into the guide as facts (VM0008 to VM0062), with their transcripts copied into the guide's `sources/`. VM0001 to VM0007 are clearance counts from the government report (`oep-saudi-job-groups-2026-12-20.txt`, added up from the saved report).
- `doc-before.md`, `before-after.md`: the guide before, and the 8 most telling changes.

## First-hand people counted per road

Counts come from `tools/video_counts.py` (tags in the `counts` column of `claims.csv`, phrases in `counts.tsv`); the jobs guide uses the same counts for the same groups.

| Road | People | Who is missing |
|---|---|---|
| Free, labourer and load-unload visas | 11 men (4 no job waiting, 2 lost status after paying, 5 working; none said his visa named load-unload) | men who paid and never left; a man on a load-unload visa through OEP with a named employer |
| House work | 19 women (4 there now, 2 good houses, 13 home; 7 of the 13 unpaid for some or all months) | women who went in 2026; only one said what she paid |
| Cleaning | 8 men (7 spoke, 1 brother; 6 gave pay: 4 on SR 400 to 650, 2 on SR 1,000 and 1,100 with own food) | women, office cleaners, anyone who came home |
| Shops and warehouses | 5 men (0 inside a warehouse) | anyone on a warehouse or packing visa |
| House drivers | 4 men (0 gave own pay) | anyone who came home; any price paid |

Changed after the 20 December check (`../check.md`): Kawsar left the free-visa count (visa not stated); Independent TV's returnees count as one person (unnamed speakers); Real Life Ujjal left it too (his SR 7,000 is an estimate, not his own case) and the McDonald's supply worker joined it; the second Probash Barta and second Prothom Alo women got their own ids; the two cleaners on SR 1,000 and SR 1,100 were added to the pay count; Bin Mishal Official's owner is labelled as running Bin Mishal Travels (`sells`).

## Left open

- Kinds, verdicts and trust labels were not checked by a second reader; METHOD asks for that before the pass merges.
- 208 cited sentences now rest only on video (158 before): the new counted parts cite one fact per person. Portal how-to steps shown on screen (Absher, Qiwa, HRSD, STC Bank) were left as they were: they show official screens.
- Basic Bangla Tech's "paid promotion" flag in seller-signs.csv has no saved words, so it doesn't count.
- The guide's table in What people who went say was kept (the format rules say no tables; changing it was outside this pass).
- `countries/saudi-arabia/sources.csv` had no row for the BBS/ILO survey behind WK0030, so the build stopped; the row was copied from the UAE guide.

Second read of the fixes (20 December, later): BBC Bangla's 2019 report names three women who went for house work, not one, so Dalia Akter (home disabled) and Sabina (two stints, no trouble) joined the women's count (17 -> 19; home 12 -> 13; good houses 1 -> 2); facts VM0075-VM0081 added (Amir promised electrician work; Kamrul's kafil gives room, food and iqama, his pay, hours and cost; Dalia; Sabina); Real Life Ujjal's RA0026 and RA0028 claim texts corrected (he is on an amel adi visa; new free visas no longer come as amel). Global/jobs line 121 must follow the new women counts.
