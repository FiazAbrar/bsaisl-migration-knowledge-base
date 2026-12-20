# Full check: Kyrgyzstan video-method rewrite

## How I checked

Every sentence in countries/kyrgyzstan/doc.md that is not word for word in doc-before.md (39 sentences, lines 218 to 251, list in /tmp/fc4/kyrgyzstan-changed.txt) was read against its cited facts (`facts.py cited doc.md 218 251`), its rows in claims.csv, and the transcript at the cited second: yt-LsVvPdd0ZCc, yt-ZPXQf3-9ets (Ami Bangladeshi), yt-qezeO-4KTHA, yt-Tz0BPBGxU9s (Kg Safu 07), yt-LLq-URvF3Hc (ATN News), all in countries/kyrgyzstan/sources/. Price and fee lines were read against the Kalbela article (N0113, N0117, N0118) and the Kaktus article (U0103); conversions were recomputed from G0002 (Tk 124.42 per USD) and G0003 (Tk 1.423 per som). Both counts were listed with `video_counts.py --list` (kg-workers: Alamin, the April worker, the ATN men as one = 3; kg-workers-unpaid: the April worker, the ATN men = 2); all belong and nobody is missing. The 42 removed sentences were read for lost facts: the cut lines are our own sums ("worked sum", goes well/badly, 24% interest, our Tk 5,000 guess), advice ("weigh his good words with care") and research narration ("No other source we found says so"); every sourced fact about what happened survives in the new text. No paid API was used; all transcripts were read directly.

## Result

39 sentences checked: 32 OK, 4 MINOR, 3 ERROR (7.7% before fixes; 0 after).

Errors by type:
- Count of people: 0
- Kind (heard told as saw, opinion as fact): 0
- Seller label: 0 (Alamin's offer to help is stated with his refusal to give a number; Ami Bangladeshi offers no visa, job or paid help in the transcripts)
- Year/figure: 2 (number of videos; number of Ami Bangladeshi videos)
- Stronger than source / unsupported place: 1 (April worker placed in Bishkek), plus the same in C01
- Lost detail: 0
- Citation: 0 errors; 2 MINOR (uncited sentences)

## Fixes

**C01 ERROR (L218).** "This guide uses seven YouTube videos ... two interviewed by the presenter of the channel Kg Safu 07 in Bishkek in 2026".
- The doc cites six videos: LsVvPdd0ZCc, ZPXQf3-9ets, qezeO-4KTHA, Tz0BPBGxU9s, LLq-URvF3Hc, MX1boY5fAXk. The seventh in claims.csv (dcyni4ElGFg, YT0008/YT0009) is marked "Not cited in the doc" and is not cited anywhere in doc.md.
- The April video never names Bishkek ("সবাইকে কির্কিস্তান থেকে স্বাগতম", qezeO-4KTHA 0:00, "welcome from Kyrgyzstan"). Only the October video does ("কিরগিজস্তান বিশ্বটেক থেকে স্বাগতম", Tz0BPBGxU9s 0:20).
- Fix: "six YouTube videos"; "two interviewed by the presenter of the channel Kg Safu 07 in 2026, one of them in Bishkek".

**C02 ERROR (L218).** "A Bangladeshi in Kyrgyzstan who runs the channel Ami Bangladeshi makes three of the videos." Only two of his videos are cited in the doc (LsVvPdd0ZCc, ZPXQf3-9ets). Fix: "makes two of the videos".

**C08 ERROR (L226).** "A Bangladeshi worker interviewed by Kg Safu 07 in Bishkek in April 2026". Same as C01: qezeO-4KTHA gives only Kyrgyzstan. Fix: "in Kyrgyzstan in April 2026".

**C10 MINOR (L226).** "He puts it at 80 in 100 people, and later at 80 or 85; that is his guess, not a count." No citation, and the two figures are on different bases: at 0:46 "100% ভিতরে 80% এই সমস্যা" (80 in 100 have this pay problem), at 2:51 "ম্যাক্সিমাম 80 85 এদের অবস্থা খুব খারাপ" (80 or 85 are badly off). Fix: "He puts this trouble at 80 in 100, and later says 80 or 85 in 100 are badly off; those are his guesses, not counts [YT0012, QK0001]." New fact QK0001 (quote at 2:51) added to facts.csv and claims row VK-C047 to claims.csv (kind opinion).

**C25 MINOR (L235).** "Price: Tk 5 lakh, what Jannat Trade took for a visa, papers and a ticket in 2024 [N0113]." Under "for people who went", the price reads as a normal fee, but Kalbela says Jannat Trade had no legal papers to send workers ("জনবল বিদেশে পাঠানোর বৈধ কোনো কাগজ নেই জান্নাত ট্রেডের", N0117) and the CID put its take at Tk 5 to 7 lakh a person (N0118). Fix: "Tk 5 lakh, what Jannat Trade, an office with no legal papers to send workers abroad, took for a visa, papers and a ticket in 2024; the CID said it took Tk 5 to 7 lakh a person [N0113, N0117, N0118]."

**C28 MINOR (L237).** Label "Unpaid months" but the ATN man gives no number of months ("কাজ করার পরও টাকা পাই না, টাকা চাইলে মাইরধুর করে", LLq-URvF3Hc 2:31). Fix: label "Unpaid".

**C38 MINOR (L251).** "So in October 2026 at least one worker already there was getting a new visa." Uncited. Fix: cite [YT0023] (Tz0BPBGxU9s 0:49 "আমার ভিসার ম্যাচ শেষ হয়ে গেছে তাই আমি নতুন ভিসা করব").

## Notes on items passed as OK

- C05: "people who pose as agencies" matches "নামধারী এজেন্সির মত দিয়া রাখছে অথচ তাদের এজেন্সি না" (LsVvPdd0ZCc 4:24); "many have already paid" matches 5:02.
- C06: the consulate checking the company and contract paper is at 2:31-2:44; he names no source.
- C22: 60,000 to 70,000 som (Tz0BPBGxU9s 5:52-6:00) is about Tk 85,000 to 100,000 at G0003; the Tk 1 lakh line (6:13-6:23) is split between host and Alamin with no speaker labels, as the sentence says.
- C29: 120,000 to 130,000 som x 1.423 = Tk 1.71 to 1.85 lakh.
- C31: the case and police return are Alamin's (Tz0BPBGxU9s 1:55-2:18); C32's "this is why many became undocumented" is the presenter at 2:39.
- C34: the visa-office message (ZPXQf3-9ets 1:30) and the visa centre on two or three numbers (1:59) check.

## Checks after fixes

- `build.py`: passes (README.md, Kyrgyzstan.docx built; PDF deleted).
- `video_counts.py`: all 290 count phrases match.
- `facts.py cited doc.md | grep MISSING`: prints nothing.
