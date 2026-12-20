# Kuwait videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/kuwait/doc.md`, 20 December 2026. No paid API.

- `claims-draft.csv`: the input (97 cited video facts, 66 uncited, 160 second-reading notes).
- `make_claims.py` and `claims.csv`: 240 rows. Every cited video fact was read against its transcript at the second and classified by hand in the script (person, kind, gain, year of the story, counts). Notes are kept where they bear on a sentence or a counted person; notes from videos the guide doesn't use (deportation steps, drivers, house cooks, the Rashid camp, the houseboy and others) were dropped. Person ids reuse the jobs pass's ids for the same people.
- `new-facts.tsv`, `add_facts.py`, `facts-done.tsv`: 40 new facts, VK0001 to VK0040, each quoting the transcript at its second. The transcript of 50VrGstxgeE (Abdul Salam and Raihan) was copied from the jobs study into the guide's `sources/` and registered.
- `counts.tsv`: where each count appears. The Kuwait cleaner counts reuse the Jobs guide's ids (`jobs-kwc-*`), so both guides give the same numbers.
- `doc-before.md`, `before-after.md`: the guide before, and the 5 most telling changes.

## First-hand people counted

Counts come from `tools/video_counts.py`.

| Group | People | Who is missing |
|---|---|---|
| Told their own story of work in Kuwait (`kw-told`) | 17: 11 men and 1 woman who clean, a restaurant helper, a welder, a security guard and a tradesman on house visas, a shop salesman | anyone sent home; anyone on a visa issued under the KD 90 minimum |
| Men who clean (`jobs-kwc-told`) | 11 (cost 8, pay 8, KD 75 for 6, promised KD 120: 3 of the 4 newcomers, through someone they knew: 2) | women (Nipa is told as one case), anyone sent home |
| Newcomers in one video, November 2025 (`kw-newcomers`) | 4 | |
| Said what they send home or have left (`kw-cleaners-sent`) | 4 | |
| Said how long earning back takes (`kw-cleaners-years`) | 3 | |

## Left open

- `jobs-kwc-sent` (Jobs guide, 3) leaves out Riyad, who says at 2:17 of iqerLe4-DSg that he sends about Tk 20,000; the Kuwait guide's own `kw-cleaners-sent` counts him (4). The Jobs guide should add him (VK0002/YT0044) so the two agree.
- The Jobs guide says no woman cleaner in Kuwait told her own story; Nipa (PXZ1twE__8I, 1:18) did, on KD 75.
- Kinds and gains were not checked by a second reader.
