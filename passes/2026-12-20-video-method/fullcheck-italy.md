# Full check: Italy (countries/italy/doc.md)

Before-state: `italy/doc-before.md` (same as `git show 37272f20:countries/italy/doc.md`). Every sentence of the current doc.md not word for word in doc-before was checked: 76 changed or new, and 64 removed. Two checkers took 38 changed sentences each and a third took the removed ones. Each read facts.csv, `italy/claims.csv` and the transcript at the cited second, and ran `tools/video_counts.py --list` on it-own (11), it-irregular (3), it-workvisa (1) and it-sums (2). Every person in those counts belongs. No paid API.

## Result

| | Checked | OK | MINOR | ERROR |
|---|---|---|---|---|
| Changed or new sentences | 76 | 60 | 6 | 10 |
| Removed sentences | 64 | 63 (kept, fixed or fair cuts of our sums and views) | 0 | 1 lost (same as N002) |

Error rate on changed sentences before the fixes: 10/76 (13%). All 10 errors and all 6 MINOR items are fixed.

Errors by type:
- Wrong name: 3 (N003, N022, N025; one mistake, "Red Islam" is Riyad Islam)
- Stronger than the source: 4 (N006, N060: "came" or "handed in" in 2022, he says he applied in 2022; N067: "brokers edit papers" for "a broker who cheats can edit"; N071: lawyer, labour consultant and employers' organisation put in two channels' mouths, they name only the lawyer)
- General line told as his own case: 1 (N010)
- Citation doesn't say it: 1 (N013)
- True detail lost: 1 (N002, Swapan the car washer)

## Errors and fixes

- **N003, N022, N025 (L232, L244, L249, L260).** The Online World History man says "আমি রিয়াদ ইসলাম" (yt-ILZKfY7_TWA, sign-off); "রেদ/রিদ ইসলাম" in yt-JjiYfyMN7D8 is a mishearing. "Red Islam" became "Riyad Islam" in doc.md, facts.csv (WV0001 to WV0005), claims.csv and `italy/README.md`. Not changed: `global/people.csv` (built from the root by build_people.py; left to whoever rebuilds it).
- **N002 (L161).** Swapan's job, lost in the rewrite, is back: "a newcomer in Rome in 2024 who washes cars, as the video's title says" (new FX0001, the Voice Bangla title). The restaurant worker is named as Shoeb. facts.csv YT0018 said "the same worker"; it is Shoeb in another video, now said so.
- **N006 (L232).** "came on a work visa, in 2022" became "came on a work visa, which he applied for in 2022" (jrKnZdvTXkc 6:45). The it-workvisa phrase still matches.
- **N060 (L272).** Now: applied in 2022; handed in at VFS on a Wednesday, message the next afternoon, visa collected on the Monday (6:45 to 7:04).
- **N010 (L236).** The 9:00 receipt is how brokers work, in his words, not a scene with him (kNDSKPawZPI 2:43 to 3:02); his own part is the edited paper (3:18). Now "Brokers, he says, show ...; the paper he was given turned out to be ...".
- **N013 (L236).** "He praises some agencies under his video" cited YT0001, a price claim. The praise is in the video description, which wasn't saved. Saved it (`sources/yt-kndskpawzpi-description.md`, yt-dlp, logged and registered), new fact FX0002; the sentence now quotes it: agencies that "give the visa first and take the money after".
- **N067 (L558).** "a broker who cheats can edit the nulla osta before sending it, warns Travels Tech BD" (NWZ8v69PA7k 1:18).
- **N071 (L565).** Now: if a lawyer filed, it is in the lawyer's account, and both channels tell people to ask the employer or the lawyer to check with their SPID (UMlZCZKAj5I 3:44, wzKWqfpScbk 0:45); that a labour consultant or employers' organisation can also file rests on the law, W0034.

## MINOR fixed

- **N019 (L242).** Added the year he went (2023, as local people tell DBC) and that Tk 12 lakh came from savings and selling land (new FX0003).
- **N028 (L249).** Shoeb had no papers when he did his CV round (new FX0004, 7:25).
- **N029 (L250).** Simu started in a restaurant a month or two after arriving and worked there two years; now that her son is eight or nine she works two shifts again (new FX0005, FX0006).
- **N035 (L252).** The EUR 50 a day at a stall comes from a stretch where the host also speaks (he says "শুয়েব ভাইয়ের যদি কোনো আইডিয়া থাকে" at 7:20). Now said so; the EUR 5 to 6 an hour, a direct answer, stays Shoeb's. Doubt notes on IT0129 and IT0251.
- **N043 (L260).** "his brothers and sisters" became "other relatives": YouTube's captions have আত্মীয়-স্বজন. Note on WV0015.
- **N063 (L418).** Stranieri d'Italia's list also has the tax codes (codici fiscali); added.

## Other changes

- claims.csv: IT0290 to IT0295 for the new facts; shariful-zone's `who` no longer says he books appointments for others (no offer in the transcript); Naim Khan's `who` says he applied in 2022.
- Checked and left: Amir's farm-visa figure rests on YouTube's captions (the sound model broke at 10:00), which read "12 লাখ থেকে 15 লাখ 16 লাখ"; Nazmul Rana's EUR 8.90 "under the 2023 law" is not repeated as a legal rule.

After the fixes: `tools/video_counts.py` shows every Italy count matching (the run still fails on other guides' counts, which other agents are editing), `facts.py cited doc.md` shows no MISSING, build.py ran, and the PDF was deleted.
