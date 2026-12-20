# Pass 2: Lebanon

20 December 2026, no paid API. Every sentence of doc-before.md missing word for word from doc.md was checked for lost facts, and every changed sentence of doc.md was read against its cited facts and the transcript at the cited second. Measure-A items for this guide were checked and fixed first. Kinds: 1 lost detail, 2 claim stronger than the source, 3 seller's or presenter's word as fact, 4 citation that doesn't support its sentence.

Totals: 2 details restored; 8 sentences fixed (kind 1: 3, kind 2: 4, kind 4: 1). New fact JA0001. Not acted on: Ranu's broker is named in the transcript (measure-A S15 side note); naming a private person from one interview is left for Abrar.

Checks: facts.py cited doc.md shows no MISSING; tools/video_counts.py passes (303 phrases); build.py ran; the built PDF was deleted.

## lebanon

- fixed | 2 | GAATW woman "went in about 2011" -> "went some time before June 2012" (transcript: "a year ago", yet 6 months' work + 7 months' jail; claims LN03) | VL0001
- fixed | 2 | GAATW woman "paid a broker Tk 90,000 in about 2011" -> "some time before the June 2012 film" | VL0005
- restored | 1 | "Two men who live there made four of them" (G003): "They made four of the nine videos; the rest are Probash24's interview with Ranu, the GAATW film and three TV news reports." Also fixes "The rest is TV news", wrong since the GAATW film and Probash24 were added | none (describes the source set)
- fixed | 2 | "Food is about US$100, says the first" -> "Food might be about US$100 a month, the first says, as his example" (8:38 "মাসে যদি ১০০ ডলার যায়") | YT0006
- fixed | 1 | cleaning line: date (April 2024) and OEP cut-off "to 16 December" added; scope stated as "on a free visa or a contract" (Miraj: "আপনি ফ্রি ভিসায় আসেন বা কন্টাক্ট ভিসায় আসেন ... এই কাজ গুলোই করবে") | YT0015, JA0001 (new), YT0036
- fixed | 1 | women's newcomer line: "A newcomer" -> "A newcomer on a free visa" (YWyIXj3XV7s is about a woman on a free visa) | YT0012, YT0013
- fixed | 2 | Jamuna 2022: "women's income fell from about US$800" -> "Bangladeshi women's average income there fell from US$800" ("গড়ে ৮০০"); woman's pay "about US$1" -> "US$1" ("এক ডলার করে") | YT0018, VL0014
- fixed | 4 | figures paragraph: "with a free room" rested on RafiKings alone -> "with a free room, as the first says a company gives", YT0005 cited; food marked "his example" | YT0005, YT0006
- restored | 1 | payback (G024-G027), recomputed with no guess of ours (the US$25 "our guess" was removed on purpose, LOG.md): Tk 31,000 a month left; each Tk 1 lakh a little over 3 months without interest; Tk 6 lakh (middle of the Tk 5-7 lakh quoted to RafiKings) borrowed at 24% about 25 months (2% a month on the falling balance). This also gives the 24% a use (measure-A S13) | YT0001, YT0063, YT0004, YT0006, YT0064
- left out | G028-G032 ("pay for your own bed, longer still"; war stops pay three months; Tk 4.8 lakh still owed; "fly home, keep the debt"): our own scenario, not a figure from a source; cut on purpose with the "our guess" sums (LOG.md)
- left out | G035-G036 "What decides it. We think three things": our own view, replaced on purpose by what the three women's stories show (before-after.md item 2; CLAUDE.md: no opinions of our own)
- checked, no change | G001, G002, G004-G021, G033, G034: each fact still in doc.md, reworded (C001-C029). "Ranu phoned on the family's phone" (G034) was not said in the transcript (3:45 says only "at night while they slept"; reporter "গোপনে ফোন করে"), so not restored
- checked, no change | C002-C016, C018, C020-C022, C025-C034 against the transcripts (RafiKings, Miraj x3, GAATW, Somoy, Probash24, Jamuna, News24, Prothom Alo 12 May 2026): right as written
- measure-A S05 | fixed (both places, line 101 and 109)
- measure-A S09 | fixed as "Better" says
- measure-A S10 | fixed in part: date and "to 16 December" added; disagreed on narrowing to "a man on a free visa", because Miraj says the same work comes on a free visa or a contract (new fact JA0001)
- measure-A S13 | fixed: "with a free room, as the first says a company gives"; 24% kept and used in a restored payback line
- measure-A side note S15 (Ranu's broker "Jamsed/Jamsi Akhtar") | not acted on: not one of the four kinds (the doc never named him), and naming a private person from one interview needs a decision
- checks | facts.py cited: no MISSING; video_counts.py: all 303 count phrases match; counts.tsv unchanged
- totals | restored 2, fixed by kind (1: 3, 2: 4, 3: 0, 4: 1)
