# Full check: Jordan (countries/jordan/doc.md)

How I checked: every sentence in /tmp/fullcheck/jordan.txt (all new or changed sentences of doc.md against doc-before.md). For each I read the cited facts.csv rows, the claims.csv rows and the Bangla transcript at the cited second in countries/jordan/sources/yt-*.md, including the on-screen text of the Neel Official video. I also read the gone sentences of doc-before against the new text. This guide has no counts.

Sentences checked: 8. OK 7, MINOR 0, ERROR 1. Error rate 1/8; after the fix, 0 known.

Errors by type: count 0; person 0; kind 0; seller 0; year 0; stronger than source 0; true detail lost 0; other (misread source) 1.

## ERROR

**Line 451, first sentence (misread source).** "If nothing comes up: the presenter of the YouTube channel Ctq360 said in January 2025 that many people tell him they search online for their Jordan visa and don't find it [VJ0001]". gswytV5oIhA 0:05 (captions): "অনেকেই বলেন যে অনলাইন ভিসা চেক অনলাইন ভিসা চেক খুঁজেন অথচ পান না" (many say they look for an online visa check and don't find one). People don't find a way to check online. He doesn't say their visa fails to show. Put under "If nothing comes up", the old wording read as though valid visas often don't appear.
- Fix: "If nothing comes up: ... they search online for their Jordan visa and don't find it [VJ0001]" -> "If the site won't open or nothing comes up: ... they look for a way to check their Jordan visa online and can't find one [VJ0001]". facts.csv VJ0001 and claims.csv VJ10 claim texts changed to match.

## Notes on OK items

- Lines 187, 204: cXQNzoh0Eo4 1:09–1:15 "ওভারটাইম হইলে ২৮, ২৯, ৩০ ... ২৬ হাজার এরকম"; 2:56 "এক রুমে ১০ জন"; 0:23 a year in Jordan. "Garment" is from the host (4:02 "গার্মেন্টস ভিসায়"). The old "sewing" wasn't in the source.
- Line 444: the old label "a visa company" for ITBD.Canada was dropped. No saved words in the video show an offer, so under the method it can't stand. That is not a true detail lost.
- Line 451, second and third sentences: AV0007 matches 0:31 "জর্ডানে যারা আসে আসতে চায় তাদের ভিসা একমাত্র চেক করতে পারে ভয়েসেল". This is closer to the source than the old "visas of the workers it sends". "He gave no source" is right. ITBD.Canada 1:09–1:13 shows the record (number, name, nationality, validity).
- Lines 2118, 2121: the screen text at 8DcrGuhG2cw 0:51 reads "(সর্বোচ্চ-২ জন)", and the speaker says at 1:32 "সর্বোচ্চ দুইজন সন্তান পাবে". The Need to know asks for the official copy, which is right because there's no saved notice.
- Gone sentences: old 451's "If nothing comes up, it isn't proof that the visa is false" and "If anyone else is, ask before you pay or fly" had no citation. They were the writer's advice, so I didn't count them as true details lost.

Checks after the fix: `python3 tools/video_counts.py` ends "All 290 count phrases match."; `python3 ../../tools/facts.py cited doc.md` shows no MISSING.
