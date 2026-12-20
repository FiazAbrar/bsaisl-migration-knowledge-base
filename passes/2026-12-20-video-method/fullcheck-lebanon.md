# Full check: Lebanon video-method rewrite (countries/lebanon/doc.md)

34 changed or new sentences checked (all of /tmp/fc4/lebanon-changed.txt). 28 OK, 6 MINOR, 0 ERROR. Error rate 0/34 = 0%.

## How I checked

For every sentence I read the cited facts (`facts.py cited doc.md 99 126`), the matching claims.csv rows, and the transcript at the cited second myself: yt-suhg8_aG6jM (RafiKings), yt-kJ-O5aqqqAI, yt-qT426v-gCsY and yt-YWyIXj3XV7s (Miraj, Miras official), yt-bKxpyOicYOo (Ranu, Probash24), yt-lOgYcTJI6qo (GAATW), yt-30Ohuddcexw (Somoy TV), yt-KHdn7XO6W28 (News24), yt-X0p7C7CvPFg (Jamuna TV), plus the Prothom Alo article behind XL0084 and the OEP clearance sheet behind YT0036. I compared each against the 35 removed sentences in /tmp/fc4/lebanon-removed.txt for lost detail. The fixes from the earlier sample check (passes/2026-12-20-video-method/lebanon/check.md: S01, S02, S07, S12, S14) were already in the doc; I confirmed each against the transcript.

Counts: `video_counts.py --list` for lb-house-women (3), lb-house-women-beaten (3), lb-house-women-phone (2). Ranu (bKxpyOicYOo 1:17 "২০০৭ এ ... গেছি, আটে চইলা আসছি"; beaten 0:05), the GAATW woman (lOgYcTJI6qo 1:11 "আমি গিয়েছি এক বছর আগে"; beaten 1:42; no helpline 4:16 "না"), Fatema Begum (30Ohuddcexw 0:09, 1:16 "আমার মারতো"). The Rupganj woman in jUOa4H_e33k (L0004) stays out: her lines can't be tied to the one who names Lebanon. The Jamuna and News24 workers do hourly work, not live-in. All three counts are right.

Seller labels: neither video maker offers visas, jobs or paid help in the saved transcripts (RafiKings 1:22 "আমি কাউরে ভিসা দেই না"; Miraj asks only for likes and subscriptions). No seller label needed.

## Errors by type

- count: 0
- kind: 0
- seller: 0
- year/figure: 0
- stronger than source: 0 (2 MINOR precision fixes below)
- lost detail: 0 (1 MINOR: a month lost)
- citation: 0 (1 MINOR: uncited sentence)

## Fixes (all MINOR)

1. C05, "women filmed by TV after coming home". Of the three women only Fatema was filmed by TV (Somoy); Ranu by Probash24, an online outlet, and the GAATW woman in an NGO film. Fix: "women filmed after coming home".
2. C08, visa prices. The old text had "(RafiKings, August 2026)"; the new one said only "in 2026", losing the month. suhg8_aG6jM 3:49 "আমি কথা বলে দেখলাম", 3:58 "৬০০০ ডলার, ৫০০০ ডলার, ৪০০০ ডলার". Fix: "... quoted US$4,000 to 6,000, or Tk 5, 6 or 7 lakh (August 2026)".
3. C16, free-visa room. suhg8_aG6jM 9:27 "আপনার থাকার খরচও আপনার তখন", but 9:45 "কিছু কিছু কোম্পানি তাদেরকে থাকার জায়গাও দিয়ে থাকে". "where you pay your own room" was stronger than he says. Fix: "where you pay your own room unless the company gives one"; same wording added to VL0017 in facts.csv and LN09 in claims.csv.
4. C26, "US$350 less US$100 for food leaves US$250, about Tk 31,000 a month" had no citation. Fix: added [YT0004, YT0006, YT0064]. (250 x 124.42 = Tk 31,105.)
5. C29, "she phoned them on the family's phone". Ranu never says which phone she used at night (3:45 "যখন অনেক রাত্রে ঘুমায়া থাকত ... কথা বলছিলাম"); the reporter says only "গোপনে ফোন করে" (3:12). Fix: "At night, while the family slept, she phoned them".
6. C30, "whose one call". She says she told him by phone (1:24 "ফোনের মাধ্যমে আমি বলছিলাম"), not that it was her only call. Fix: "whose call".

## Checks

- build.py: passes.
- video_counts.py: "All 290 count phrases match."
- facts.py cited doc.md | grep MISSING: nothing.
- Built PDF in countries/lebanon deleted.
