# Pass 2: global/skills

No paid API; no subagents. Worked through all 72 sentences in skills-gone.md and all 67 in skills-changed.md, reading each cited fact against the transcript at its cited second. Line numbers are doc.md's after this pass.

## Details restored

1. Two plumbing trainees, not one, praised their teachers. The old text said "trainees" (plural). The rewrite made it one, but a second trainee (Masum Billah, 2:59) also praises his teacher. Line 150, [TR0094, ZP0001]. Kind 1. New fact ZP0001: yt-6GcXpifBa3c at 2:59.
2. The visa price is "far bigger" than the course costs. The rewrite dropped this. Line 55, cross-reference to the Jobs abroad guide, which the old text used too. Kind 1.
3. "At least" Tk 20,000 to 25,000 for private caregiver courses. Line 316, [TR0122, TR0193]. Kind 1, and kind 2 (see below). Source: yt-Nm7LmShmOLE 0:32 "কমপক্ষে ২০ থেকে ২৫ হাজার".

## Sentences fixed

1. Measure D, D-skills-17 (line 317): "The head of Bhorosha Institute in Dhaka..." -> "Someone from the management of Bhorosha Institute in Dhaka...". Kind 3: no saved words give him the title "head". Evidence: yt-QdBBr91b1cg 4:19 and 4:35 ("প্রতিষ্ঠানের যারা মাথা আছেন যারা ম্যানেজমেন্টে আছেন").
2. Line 15: "was a helper for 10 of his first 15 months" -> "for about 10". Kind 2. Evidence: yt-oKcOmKEZyqM 0:59 "15 মাসের প্রায় ... 10 মাস হেল্পার".
3. Line 264: the same "10" -> "about 10". This sentence predates the pass, but it is the same fact. Kind 2. Same evidence.
4. Line 53: "semi-skilled workers SR 1,200 to 1,300" -> "about SR 1,200 to 1,300". Kind 2. Evidence: sources/tbs-svp-no-gain.md: "semi-skilled workers get around 1,200-1,300 riyals". The table on line 26 got the same fix; it predates the pass.
5. Line 316: "Private courses cost Tk 20,000 to 25,000" -> "cost at least Tk 20,000 to 25,000". Kind 2. Evidence: yt-Nm7LmShmOLE 0:32.
6. Line 52: "says a welder abroad (March 2026) [TR0080, TR0081]" -> "says a welder abroad who plans to open a centre of his own (Global Welder Bangladesh, March 2026) [TR0080, TR0081, TR0086]". Kind 3: he puts down rival centres and plans his own, and this list gave his figures with no label. Evidence: yt-sxo0VaG7zMM 4:50 (TR0086).
7. Line 150: "a plumbing trainee praised his teachers as good and patient [TR0094]" -> "two plumbing trainees praised their teachers on video, one as good and patient, the other for giving them all they need to become a tradesman [TR0094, ZP0001]". Kind 1. Evidence: yt-6GcXpifBa3c 2:28 and 2:59.

Checked and left as they are (the source supports them):
- "28 videos": counted by script, 28 distinct videos cited.
- The four-man pay gap (count sk-saudi-pay-gap = 4) and each man's figures: 0z4BfjPfbzc 2:09–2:26; oKcOmKEZyqM 1:27; aQ6aU-FiHdQ 12:49; BDK9JGBMTJo 7:18, 8:52; 130ps9g2X3I.
- K Danger2's "works at the site", "a driver told him", and the "guarantee": tsamQLMNbY0 2:07, 2:34, 3:06.
- Dinajpur's "about 400": RDVgKRq8O2U 0:57 ("400 জনের মতো").
- Bus Terminal BD's own channel: jJDI9ytJr00 5:18.
- As-Sunnah's staff: 3oS0h8wfO0k 3:18.
- Zakir's "many come for Tk 5 lakh", told as his impression: oKcOmKEZyqM 4:54–4:57.
- Hasan's figures, his advice and the centres line: J1JRrwbMUdY 1:07–1:32, 3:20–3:51, 4:30, 8:30–9:03.
- The Safe Scan staff member: nJJy1e95uUQ 2:06.
- bd.jobs, first person: THXpsAxl-OE 5:06, 7:05.
- Keraniganj: 7P32MqK-v-8 0:34–1:03.
- Ariful Islam's helper line, his rates and the beginner he trained: 130ps9g2X3I.

Not restored, on purpose:
- The worked sums ("Is it worth it? Two examples"). They used our own guesses for lost earnings, rent and an exchange rate of SR 1 to about Tk 32, and gave an uncited legal rule: 24% a year, the most a microcredit NGO may charge. They were our own conclusions, not source details, so the rewrite was right to replace them with the cited figures.
- Point 3 of "What we think decides it" ("You paid little..."), and "Either way, do both. A course gives you the names and the rules. Work gives you the hands." Both are our own advice, with no source.
- "It is what men with experience advise": it rested on one man.

## Totals

- Kind 1: 3 (restored items 1 to 3; fix 7 is the same change as item 1)
- Kind 2: 4 (fixes 2, 3, 4, 5)
- Kind 3: 2 (fixes 1, 6)
- Kind 4: 0 (every cited id in the changed sentences says what its sentence says)

## Checks

- build.py ran. `facts.py cited doc.md | grep -c MISSING` gave 0.
- video_counts.py: all 303 count phrases match, exit 0.
- The PDF the build made was deleted.

## Left open

- The 24% microcredit interest cap could go back in only with an official source (MRA). It was never cited.
- claims.csv still labels TR0120's speaker "Head of Bhorosha Care institute". The doc now says "someone from the management"; claims.csv was not edited in this pass.
- The bd.jobs presenter reads a circular dated September 2023 in a video uploaded in September 2026. The doc gives the upload month, so his own selection may date from 2023.
