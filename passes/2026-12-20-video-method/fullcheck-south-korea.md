# Full check: South Korea video-method rewrite

Scope: every changed or new sentence in countries/south-korea/doc.md against doc-before.md (30 sentences, lines 242 to 297, "What people who went say"). Each was read against its cited facts.csv rows, the claims.csv rows and the Bangla transcript in countries/south-korea/sources/yt-*.md at the cited second. The area was diffed against doc-before.md for lost detail. Counts were checked with `python3 tools/video_counts.py --list`.

## Result

30 sentences checked. 27 OK or MINOR, 3 ERROR (10%). All 3 fixed.

| Type | Errors |
|---|---|
| Count | 0 |
| Wrong person | 0 |
| Stronger than source | 1 |
| Seller label | 0 |
| Year or figure | 2 |
| True detail lost | 0 |
| Citation | 0 |

MINOR (fixed, counted apart): 3.

## Errors and fixes

1. **Year/date, L294 (Days in South Korea).** "which they filmed for Days in South Korea in September 2023". They say "আজকে রবিবার" (today is Sunday, 4:34); the video was posted on Friday 1 September 2023, so the Sunday was in August 2023 or earlier. Fix: "which they filmed for Days in South Korea and posted on 1 September 2023" [+WF0004]. YT0044 claim text and claims.csv KR0059/KR0059b changed to match.
2. **Figure, L259 (M A Bashar).** "his eyeball once split and was repaired with eight or nine stitches". At 6:26 he says "আটটা না নয়টা সেলাই" (not eight, nine) in and around the eye, and at 6:33 that the split eyeball was joined by laser. Fix: "his eyeball once split and was joined by laser, and he has nine stitches in and around the eye" [+WF0001]. YT0018 claim and claims.csv KR0065 corrected.
3. **Stronger than source, L259 (Reza).** "experience brings nothing extra". At 3:52 he says "অভিজ্ঞতা থাকলেও আপনার তেমন কোনো ফ্যাসিলিটি পাবেন না" (you won't get much advantage), and at 4:15 that someone who can weld has a small extra advantage. Fix: "experience brings little advantage, though someone who can already weld finds welding work there easy" [+WF0002, WF0003]. WV0001 claim and claims.csv KR0006 corrected.

## MINOR

- L259 M A Bashar "who had welded in Korea for 14 years". He says "গত 14 বছর ধরে আমি কিন্তু ওয়েল্ডিং করি" (I have welded for 14 years) and doesn't say where. Reworded to "said in February 2023 that he had welded for 14 years".
- L276 Arju. He gives the least it costs as Tk 40,000 to 45,000 (1:43). The doc called Tk 45,000 "the least it costs". Reworded to "the top of the Tk 40,000 to 45,000 a month that is the least it costs in the view of Arju".
- L289 Nazmul The Great. "sent them to the travel agency Travel Nest BD" understated his promotion of the agency: he praises it at length and points to its details in his title, pinned comment and description. Changed to "promoted the travel agency Travel Nest BD ..., pointing viewers to its details in his title, pinned comment and description" [+WF0005]. The seller label was already there.

## Checked and OK (notes)

- Counts: kr-workers = 6 (Reza, M A Bashar, the Hello Korea Life man, Rakib, Piyas Hossain, Khairul Islam), and each has an `own` row about his own work. kr-roster-own = 2 (the Inqilab student and the Maasranga protester, KR0046b). kr-ownpay = 2 (Bashar 70,000 won a day; Hello Korea Life). Judgement call: Sufian (MJ_vLcuLQMo) says "amra pai 1700 dollar ... basic" for E-9 manufacturing workers as a group. Like the earlier check, this treats it as a general line, not his own pay, so he is left out of both counts.
- Kinds: Bashar's complaints are told as heard ("hears of"); Sufian on fishing as hearsay ("didn't say how he knew"); Tanvir and Rakib's pay ranges are given as their estimates, and Rakib says he gives no pay of his own (10:00).
- Inqilab student: the 2:30 to 4:04 speech is one unbroken speech, so "the same student" for YT0037 holds. 2022 lottery and test, over Tk 1 lakh in 2022, a two-year university gap all check.
- Maasranga: 23,000 / 6,000 / 13,000 at 0:26 to 0:41 are the protesters' claims as told by the reporter. The "my file" line at 1:18 checks.
- Hello Korea Life: "more than ten years" (5:29), the take-home and spending figures (2:47 to 4:23) check. He says he lives with his wife, so the "visa not stated" caveat is right.
- Somoy TV (0:55 to 1:18): his reasons, not saving enough and despair about home, check. He says "অনেকেই" (many); the doc's "some" is softer, which is acceptable.
- Nothing true was lost compared with doc-before.md. The "What do people bring home" Need to know line is still at the end of the section. The cut lines are advice or meta lines.

## Checks after fixing

- `python3 ../../tools/build.py`: builds (212 official, 84 news or third-party).
- `python3 tools/video_counts.py`: all 290 count phrases match.
- `python3 ../../tools/facts.py cited doc.md`: no MISSING.
- Built PDF deleted.
