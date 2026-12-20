# United States videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/united-states/doc.md`, 20 December 2026. No paid API.

- `claims.csv`: 98 rows. The 95 draft rows (`claims-draft.csv`: 37 guide facts, 58 second-reading notes), each read in the transcript, plus 3 rows added to tag counts (US0096 Zayn, US0097 Helen, US0098 Shamim). `doc-before.md` is the guide before; `before-after.md` the five most telling changes; `changed.txt` the new doc.md line of every changed or added sentence.
- People: 22 ids. Kinds: own 47, saw 5, heard 27, opinion 19. Gains: views 85, none 8, sells 2 (C M Aminul Bahar, with saved words), sells (customer) 3 (Shahabuddin).
- Facts added: WV0001 to WV0036, from notes and transcripts already in the guide's `sources/` (no new sources).

## Counts (`counts.tsv`, from `tools/video_counts.py`)

- `us-students`: 4 (Zayn, Dipro Prattoy, Nafiz, Sayem Emon). Missing: anyone refused a student visa; a woman student; anyone who dropped out or fell out of status.
- `us-visitors`: 2 (Helen and Shamim, Comilla, 2023). Missing: anyone refused a visit visa, and anyone since the bond began in January 2026.
- Not counted (one person each, or speakers not told apart): the food delivery rider, the police officer, Shahabuddin's family, the Noakhali group. Missing overall: women who went, anyone on an EB-3 job visa, H-1B holders, people sent home, families in their first year in New York.

## Changed sentences

19 lines changed or added (`changed.txt`), one paragraph new (visit visas without an agent). Nothing true was removed: "who earns from such cases" for the lawyer Moin Chowdhury became "immigration lawyer" (no saved words show a paid offer); "has a man inside the Embassy" became "inside US immigration", as he said; "pays him" for Sayem's campus wage became "pays there", as he said; the Zayn fee figure is now told as his example, not his fees.

## Left open

- The Noakhali video (damNjRoRSDE) has a man who came in January 2017, got papers in 2020 and a green card (US0070). The road study kept it out so as not to sell the route; it is still out. Someone should decide whether it belongs beside the men still without papers.
- Which Comilla man said which line rests partly on the second reading (see `note` on US0029 to US0033). US0029 and US0030 are filed under `comilla-visitors-either`; they are in no count.
- Zayn's and Dipro's transcripts have no timestamps; their times in `claims.csv` and in WV0032 to WV0036 are estimated from the place in the text.
- Yusuf Raju's case (JTjqJyNttDU, person id reused from the Saudi table) is not in the US guide.
- Kinds and gains not yet checked by a second reader.

## Fixed after the check (`check.md`, 20 December)

S02: the officer kept the passports and asked for a joint sponsor (WV0037), and "passport request" is given in the adviser's words. S03: the seller label is restored, with the case told on C M Aminul Bahar's own channel by the adviser who sold the service (WV0038), on line 114 too. S10: the master's years were added. S11: "can usually apply". S12 and S15: "find the number yourself" was dropped, and the steps are as the lawyer gave them; item 1 now links to the EB-3 section. S14: the "must do the job" line is now given as Moin Chowdhury's words; no official source was found. Line 114 cites the officer's own five and a half years (WV0039). The USD 325 fee is given as the adviser's figure. Claims US0099 and US0100 were added.
