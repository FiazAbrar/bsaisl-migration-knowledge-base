# Full check: Dalal scams (global/dalal-scams/doc.md)

Every sentence of doc.md that is not word for word in `dalal-scams/doc-before.md` (60), and every sentence of doc-before.md that is no longer word for word in doc.md (41), was checked. Two checkers took 30 changed sentences each and a third took the removed ones. Each read the cited facts.csv and claims.csv rows and the transcript at the cited second (sources/yt-*.md). Counts were checked with `tools/video_counts.py --list`.

## Result

| | Checked | OK | MINOR | ERROR |
|---|---|---|---|---|
| Changed or new sentences | 60 | 42 | 7 | 11 |
| Removed sentences | 41 | 40 (32 kept reworded, 8 fair cuts of our own advice or inference) | 1 (no fix needed) | 0 lost |

Error rate on changed sentences before the fixes: 11/60 (18%). All 11 errors and 6 of the 7 MINOR items are fixed. Three removals had corrected wrong facts (the 2021 Malaysia story, the MR0080 deposit, the second Tk 16 lakh payer).

Errors by type:
- Stronger than the source: 4 (37, 52, 58, 59)
- Wrong person or group: 3 (26 place, 34 speaker, 53 group)
- Year or date not in the source: 2 (39, 40)
- True detail lost: 1 (28)
- Fee from a transcript alone (hard line 2): 1 (30)

## Errors and fixes

- **26 (Nilphamari adverts).** The source doesn't say the people drawn in were in Nilphamari. The ring works from Nilphamari and targets migrants in the Middle East. Now: "Channel 24's report on a fake-visa ring in Nilphamari (June 2025) says its Facebook adverts promised..." [ZD0001].
- **28 (Toufik Elahi).** Dropped from doc-before: the migrants who came on these promises are the ones in trouble (1YEvdLChW2c 6:58, "এই চার ধরনের কথা শুনে যে সকল প্রবাসীরা আসছে, তারাই কিন্তু বিপদে পড়েছে"). Restored as what they told him, naming none. New fact FC0001 and a claims row (`heard`, `sells`).
- **30 (seized passport, "There is no fee").** This was a fee from a transcript alone. Now: "A travel agent who sells visas explains these steps on his channel [MR0082]." Added the Need to know line "Does BMET or the ministry charge anything to return a seized passport?".
- **34 (Takamol advert).** The speaker is Habibur Rahman of Makka Madina Travels on the VIBE International Travels channel (cNcwjBo8SRQ 0:30). The sentence now names both. New fact FC0003 and a claims row.
- **37 ("unfit" to make him pay).** It stated as fact what the next sentence says we can't tell, and "him" is wrong because the Taalash team made the deal. Now: "a spoken "unfit" that never reached the website became "fit" once a broker was promised money" [SC0097, SC0099, SC0100].
- **39 (Serbia, "in 2026 a student paid").** The payment year isn't given. Now: "(RTV, September 2026)".
- **40 (Bagerhat man).** "About a year and a half before July 2026" was our inference. Now: "and by July 2026 had spent a year and a half trying to get his passport back".
- **52 (Musafir BD 24).** "The broker says he has done his part" put words in the broker's mouth. The source (5:39, "দালালরে কিছু কয় না। দালালে তো আপনার কাজে ঢুকাইয়া দিছে") says you can't blame the broker because he did put you in a job. Fixed in doc.md, facts.csv and claims.csv SC0130. New fact FC0004.
- **53 (on the street).** The source says many migrants ("অনেক প্রবাসীরাই"), not newcomers. Fixed in doc.md, facts.csv and claims.csv VM0002.
- **58 (LEGAL FIST).** The source says some ("কেউ কেউ"), twice. Now: "some ... quarrel and fight ..., and some flee".
- **59 (trafficking cases).** "The only figures it gave were the Home Ministry's" is false: the report also cites BRAC research (more than 7,000 cases since 2012). Now: "It gave no count for the settlements. The Home Ministry figures it gave: ...".

## MINOR fixed

- **3.** Deleted an uncited repeat of the line before it ("In that case the man they knew had passed their money on...").
- **4.** ATN presenter: now "from asking at the ministry, some action had been taken ..., but most of these cheats have no papers or permission" [SC0024].
- **7.** SC0126: "uploaded in November 2026 but speaking of 2021". claims.csv SC0126 and VM0009 story_date set to 2021.
- **27.** New Paltan: added "some SR 400 to 500" (9BTHl60TZh4 0:50). New fact FC0002 and a claims row.
- **36.** VM0007: the broker spoke of centres in general. Fixed in doc.md, facts.csv and claims.csv.
- **45.** Vloggers: "without the vloggers' knowledge" became "he found no sign the vloggers were involved", which is VM0003's wording.
- **56.** Deleted a repeat of the 22 written complaints in the raid paragraph.

Also fixed: facts.csv and claims.csv SC0017 "Another handed over" became "He handed over" (the same garment worker, 3:22 to 4:17).

## Left open

- **Removed 37.** "Often get nothing back" is softer than the lawyer's flat words. It is his opinion; no fix.
- **australia-man (SC0045/46/47/53).** gain is `none` but the channel owner runs a visa business, like kamal-hossain's `sells (customer)`. Not changed: no saved words show the offer.
- **people-aliases.csv.** nazmul-desi and the nazmul ids are the same person. No count depends on it. Not changed, because other agents are editing the file.
- **Unused true details.** Platinum Overseas' licence was not renewed. The authorities said everyone would be repaid in phases (yPUXLhxP7mI 0:17).

The fixed sentences were not read again by a second checker.

Checks after the fixes: build.py ran, `tools/video_counts.py` reports all 290 count phrases match, `facts.py cited doc.md` shows no MISSING, and the built PDF was deleted.
