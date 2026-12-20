# Applied: other-destinations recheck fixes (P1 to P6), 20 Dec 2026

New facts (prefix KD): KD0001 Sohel Hasan left Cyprus (yt-KBsFq5cbAM0 8:36; the "KC0023" of P2-4); KD0002 Hanoi man's three-month visa ran out (yt-95c4d3bb2Mo 5:26; the "KC0023" of P3-6); KD0003 Saju's 12 h, 26-28 days, 400-450 dinars (yt-4iTCITd54Ro 3:13; P5 E2 "[new fact]"); KD0004 the 59 landed 17 July 2026 (bdnews24; P6 "KC0024"); KD0005 Jaminul no job yet (yt-kRroqUdL5Qc 0:58); KD0006 Simanto: room and food promised (bdnews24; P6 "KC0023").
New claim rows: C1254 (KD0002, avt-hanoi-man-70k, own), C1255 (KC0016, rtv-report, saw), C1256 (KC0020, saju-serbia-factory, opinion), C1257 (VD0031, welders-serbia-shariful-2025, saw, od-rs-start;od-rs-start-month).
Changed claim rows: C0931 -> fact KD0005 (t 58); C0361 -> fact KD0001; C0593 -> fact KD0003 (t 193); C0136 speaker; C0326 time_s 544; C0554, C0572, C1251 tagged od-rs-start;od-rs-start-month; C1250 tagged od-rs-start.
counts.tsv: added od-rs-start ("That is {w} accounts, counting each group as one") = 5 and od-rs-start-month ("{w} started within about a month") = 4.
people-aliases.csv: one line added, serbiabd-page-admin,saju-serbia-page-admin.
Facts.csv edits (csv module): KC0009 claim "someone told him"; VE0003 claim adds the month or month and a half of travel; RQ0153 claim "Each first permit and each renewal also carries a consular fee of EUR 120"; IQ0142 claim "answered Tk 60,000 and Tk 65,000 (October 2025)"; KC0012 note "untimed"; VB0031 url t=544s.
Checks: build.py OK; video_counts.py "All 303 count phrases match"; facts.py cited MISSING = 0; PDF deleted.

## recheck-P1
- 1: applied with change: the fact was added (KD0005) and cited, so "and with no job yet" stays.
- 2, 3, 4, 7, 8, 9: applied.
- 5: applied, citing the existing fact VD0020 (Croatia visa Tk 13 lakh, 12:15) instead of a new fact.
- 6: applied, plus the other Spain lines that said "the rider from Habiganj" (delivery account, "said himself", address cancelled): all are Shayestaganj in claims (habiganj-rider-madrid-2025). The Spain sum's "saves EUR 300 at most" was also corrected to EUR 200 to 300, as FQ0114 says.
- Note (Iraq "Tk 43,400 (our sum)"): applied strictly: now "US$1 is Tk 124 [LQ0001]". Pointer to "How to work it out for yourself" added to the Australia and Iraq figure lists.

## recheck-P2
- 1 (ERROR): applied (Living bullet and Loan bullet with the EUR rate).
- 2, 5, 6, 7, 8, 9: applied.
- 3: applied, plus the optional "What goes into the sum" lead-in before both the student list and the Republic worker list.
- 4: applied with change: cites [CQ0088, KD0001, VC0004] (KD instead of KC0023).

## recheck-P3
- 1: applied; C0136 speaker changed. od-pt-women phrase still matches.
- 2, 3, 5, 7, 8, 9, 10, 11: applied. KC0009 claim fixed (item 3).
- 4 (ERROR): applied.
- 6: applied with change: KD0002 instead of KC0023; claim row C1254.

## recheck-P4
- E1, E2 (ERRORs): applied.
- 1, 2, 3, 6, 7: applied.
- 4: applied; VE0003 claim updated.
- 5: applied; RQ0153 claim updated.
- Facts notes: IQ0142 applied; KC0012 marked untimed in the note (no time can be set from the saved transcript).

## recheck-P5
- E1 (ERROR, with MINOR 1): applied.
- E2 (ERROR, with MINOR 2): applied with KD0003; the existing claim row C0593 (Saju, saw) now cites it instead of a duplicate new row.
- 3, 4: applied.
- 5: applied: tags and counts.tsv as above; od-rs-start = 5, od-rs-start-month = 4, both match the doc.
- Claims: KC0016 and KC0020 rows added; page-admin alias added.

## recheck-P6
- E1 (ERROR): applied.
- 1-2, 3, 4, 5, 8, 9, 10: applied. Optional forced-signing fact not added.
- 6: applied.
- 7: applied (VB0031 url, C0326 time).
- 11: applied with change: KD0006 instead of KC0023.
- 12: applied with change: KD0004 instead of KC0024, also cited on "They landed on 17 July 2026."
- Noted item ("gives no amount"): applied as "gives no monthly amount".

## Rule 4 sweep (beyond the findings)
- Removed remaining own sums: Australia "In one minute" (AUD 33,000 a year, our sum) now gives the 48-hour cap and the minimum wage as inputs; North Macedonia "about EUR 424 (our sum)" dropped twice (no cited denar rate).
- Replaced "above" cross-references: Australia academic (now "the Bangladeshi academic at Charles Darwin University"), Iraq deaths (now names Mehedi Hasan and Md Srabon, 2026), Portugal "the apple picker above", Serbia "the workers above", Belarus "under "Russia" above" (now "Help and contacts" in the Russia section).
- Left: Australia fingerprints line "about Tk 3.6 lakh a month at Tk 82 a dollar (our sum) [FQ0135]", a currency conversion with a cited rate outside any sum list.

## Vietnam numbers (python3 tools/video_counts.py --list)
- od-vn 8: avt-hanoi-man-2months, avt-hanoi-man-70k, avt-hanoi-man-passports, rtr-hcmc-kishoreganj, rtr-hcmc-man-4lakh, rtr-hcmc-man-escaped, rtr-hcmc-manikganj, tanvir-hossain-vietnam-2025.
- od-vn-hanoi 3; od-vn-hcmc 4; od-vn-held 3; od-vn-paid 4; od-vn-promised 4 (C1247 either/or, C1248, C1119, C1110); od-vn-promised-any 5.
- The changed Hanoi wait line: one man nearly three months in (SQ0060, avt-hanoi-man-2months, 0:38-2:03), another (avt-hanoi-man-70k) whose three-month visa ran out with no card (KD0002, 5:26). No count changed.
