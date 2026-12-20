# Measure 2, batch C

**What counts as a changed sentence:** a sentence in a guide's doc.md that is not found word for word in `passes/2026-12-20-video-method/<guide>/doc-before.md`. Sentences were split as in `sample_six.py`, and only those over 25 characters were kept.

**How the sample was drawn:** up to 17 sentences per guide, uniformly and without replacement, with `random.Random(20261222 + i)`. Here i is the guide's 0-based index: italy 0, greece 1, united-kingdom 2, canada 3, united-states 4, jordan 5, faq 6. The draw script is `/tmp/measure2C/draw.py`, and the drawn sentences, C01 to C17, are in `/tmp/measure2C/<guide>.txt`.

**How they were checked:** each guide went to its own reader. The reader checked every drawn sentence against four things:
- the cited facts (`tools/facts.py cited`)
- the transcript at the cited second
- claims.csv
- doc-before.md

Every source needed was found. Where a reader's MINOR matched an error type in check.md, I reclassified it as ERROR; those are marked "reclassified". No guide was edited.

| Guide | Changed | Drawn | OK | MINOR | ERROR |
|---|---|---|---|---|---|
| countries/italy | 71 | 17 | 13 | 2 | 2 |
| countries/greece | 70 | 17 | 16 | 0 | 1 |
| countries/united-kingdom | 50 | 17 | 15 | 2 | 0 |
| countries/canada | 54 | 17 | 14 | 1 | 2 |
| countries/united-states | 54 | 17 | 15 | 2 | 0 |
| countries/jordan | 8 | 8 | 6 | 1 | 1 |
| global/faq | 26 | 17 | 14 | 2 | 1 |
| **Total** | 333 | 110 | 93 | 10 | 7 |

**Error rate:** 7/110 = 6.4%. The 95% Wilson interval is 3.1% to 12.6%. The target of 1% or less is not met.

Three of the seven errors were already in doc-before.md and were kept through the rewrite: Italy C14, Jordan C03 and FAQ C01.

## Errors

**Italy C09 (a true detail lost).** "Four months later room and food took Tk 40,000 to 50,000 a month, and he had not yet been able to send anything home (Voice Bangla, May 2024) [PB0001, WV0016]; the same interview puts room and food for a newcomer at EUR 300 to 400 [PB0002]."
- **Evidence:** the figures check (WVYxVUi0Vp4 at 4:34, 4:48 and 5:10).
- **What was lost:** doc-before.md line 258 opened with "The car washer in Rome (interviewed by Voice Bangla)". Facts YT0031 to YT0034 and the video title also call him a car washer in Rome. "Car wash" no longer appears anywhere in doc.md.
- **Correct:** "Four months later, washing cars in Rome (as Voice Bangla's title puts it), he spent Tk 40,000 to 50,000 a month on room and food and had not yet been able to send anything home (Voice Bangla, May 2024) [YT0031, PB0001, WV0016]; the same interview puts room and food for a newcomer at EUR 300 to 400 [PB0002]."

**Italy C14 (the citation doesn't support the sentence; carried over).** "Don't settle for a screenshot: a broker who cheats can edit the nulla osta before sending it, warns Travels Tech BD (February 2026) [EV0011]."
- **Evidence:** NWZ8v69PA7k 1:18 supports the warning that a broker can edit the notice. But at 1:23 the speaker advises the opposite of the first clause: have the middleman check the notice with the employer's SPID and send a picture of it. So "Don't settle for a screenshot" is the guide's own advice, presented as his.
- **Correct:** "A broker who cheats can edit the nulla osta before sending it, warns Travels Tech BD (February 2026), who says to have it checked in the employer's SPID account and a picture sent [EV0011]." Drop "Don't settle for a screenshot", or give it a source of its own.

**Greece C16 (reclassified: wrong place, detail lost).** "Asia Adventure Pvt Ltd, a travel agency in Bangladesh that sells Indian double-entry visas and help with Greek visa files, says dates there have been hard to get since April 2026, and that there were dates in Bangladesh (May 2026) [PB0001, EV0001, EV0004]."
- **Evidence:** doc-before line 228 described the agency as one "that sends files to New Delhi", so "there" pointed to Delhi. The rewrite dropped that phrase. "There" now follows "any GVCW centre in India", but the agency speaks only of Delhi (iAuO1v9-miY 1:01–1:23).
- **Correct:** "Asia Adventure Pvt Ltd, a travel agency in Bangladesh that sends files to New Delhi and sells Indian double-entry visas and help with Greek visa files, says appointments at the Delhi centre have been hard to get since April 2026, and that there were dates in Bangladesh, which it offered to book (May 2026) [PB0001, EV0001, EV0004]."

**Canada C01 (wrong count).** "What people say here comes from 13 YouTube videos made from 2023 to November 2026."
- **Evidence:** the section "What people who went say" (lines 111–185) cites 11 distinct videos. I mapped the cited ids to their saved_file to get this. 13 is the count for the whole guide; the other two videos are GKbslQQLObQ and f-qJWjowQhI, cited only in other sections. The earliest video in the section is from 26 December 2023.
- **Correct:** "What people say here comes from 11 YouTube videos made from December 2023 to November 2026."

**Canada C16 (reclassified: claim stronger than the source).** "Families of workers: of four applications Sayem has seen to bring a family to an LMIA worker in jobs at his level, three were refused, he says (May 2025) [YT0008]."
- **Evidence:** at 20:24 he says the rules now stop people at his job level from bringing family. At 20:41 he says separately that of four family applications he has seen, three were refused, and he ties that to no job level (CA0038b, kind saw).
- **Correct:** "of four applications Sayem has seen to bring a family to an LMIA worker, three were refused, he says (May 2025) [YT0008]."

**Jordan C03 (reclassified: the citation doesn't support the sentence; carried over).** "**Check your visa yourself, free.** The YouTube channel ITBD.Canada showed how, with a Jordan group visa, in October 2025 [AV0002]:"
- **Evidence:** the video never says the check is free. The only saved source that says "free" is Atlys (atlys-jordan-visa-check-2026-12.md), and it means its own tracker, not the Ministry of Interior site. Hard line 2 also needs an official or independent source for a fee.
- **Correct:** "**Check your visa yourself.** The YouTube channel ITBD.Canada showed how, with a Jordan group visa, in October 2025 [AV0002]:"

**FAQ C01 (the citation doesn't support the sentence; carried over).** "The clearance smart card is downloaded from OEP once BMET clears you [CQ0226], and BMET gives clearance once you have the visa [F0105] [PV0019]"
- **Evidence:** PV0019 (ybA9UX7g3_U 1:01) says only that the registration card and the clearance smart card are not the same thing. It says nothing about the visa or clearance.
- **Correct:** "**This card is not the smart card** [PV0019]. It only puts you in the database. The clearance smart card is downloaded from OEP once BMET clears you [CQ0226], and BMET gives clearance once you have the visa [F0105]."

## Minor issues (not errors)

**Italy**
- **C01:** Naim Khan's "2022" is at jrKnZdvTXkc 6:45, not in the cited WV0039 quote at 6:59. Add a facts row for 6:45 and write "Naim Khan, one of the 11,".
- **C04:** "The police's first findings were that he died by suicide [YT0070]" doesn't say who reported this. It was the Embassy secretary in Rome, speaking to DBC. Write "The Bangladesh Embassy in Rome told DBC News that the police's first findings were...". doc-before had no attribution either.

**United Kingdom**
- **C06:** "Greenwich did in September 2026": he spoke on 1 August 2026, in the present tense, and gave no year. Write "was asking for it for the September 2026 intake, he said in August 2026".
- **C14:** Saim (YT0067, 2:41–2:52) also names agents in Bangladesh and the UK, and some lawyers, among those in on the deals. Add them.

**Canada**
- **C11:** he said "per head" when asked whether he lives alone. Write "paid CAD 500 a month, per head, for where he lived".

**United States**
- **C08:** the USD 300–350 rests on shared rent (four live together, 0:17). Tie the figure to sharing.
- **C14:** "may work off campus only after a full academic year" drops CPT and OPT, which doc-before had. Write "Apart from work tied to the course (CPT, OPT), ...".

**Jordan**
- **C08:** the saved WEWB page says the allowance is advertised in national dailies early each year. The "2026" date of the notice rests on the presenter, while the text of the notice on screen gives 2023 dates.

**FAQ**
- **C04:** "of your own district" rests only on a how-to presenter (PV0020, kind heard). Credit it to him.
- **C14:** the teacher spoke about fake visas. The sentence applies his point to the card's QR code. Say he was speaking about visas.

## Notes outside the sample
- **United States:** the sentence at line 128 is repeated word for word at line 402.
- **Greece:** the YT0001 note in facts.csv says "the report doesn't say which two years". The transcript does say it: "২০২৩ এর পর গেল দুই বছর" (the two years after 2023). The guide is right.
- **Jordan:** line 451 lost the guide's own uncited advice on what an empty search result means. The method allows that cut, but the paragraph now says nothing on it.
