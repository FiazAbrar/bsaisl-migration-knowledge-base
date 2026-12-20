# Full check: Questions people ask (global/faq/doc.md)

How I checked: every sentence in /tmp/fullcheck/faq.txt (all new or changed sentences of doc.md against doc-before.md). For each I read the cited facts.csv rows, the matching claims.csv rows (person, kind, gain, seller evidence) and the Bangla transcript at the cited second in global/faq/sources/yt-*.md. I also read the gone sentences of doc-before against the new text. This guide has no counts. Every transcript needed was there.

Sentences checked: 26. OK 20, MINOR 6, ERROR 0. Error rate 0/26.

Errors by type: count 0; person 0; kind 0; seller 0; year 0; stronger than source 0; true detail lost 0; other 0.

## MINOR

**Line 308 (stronger than source).** "**If someone asks thousands of taka** to register you". ybA9UX7g3_U 4:28: "200 টাকার কাজে কেউ হাজার টাকা চাইলে বুঝবেন প্রতারণা হচ্ছে" (if someone asks a thousand taka for a Tk 200 job). He says a thousand, not thousands.
- Fix: "**If someone asks thousands of taka**" -> "**If someone asks a thousand taka or more**". facts.csv PV0018 claim text changed to match.

**Lines 320, 363, 372, 394, 440 (date; one problem, five sentences).** "a training-centre teacher told his class in November 2026 (TTC Training)" and the same wording elsewhere. LDkTkdBsLAg is a recorded class posted on 1 November 2026, a Sunday. At 15:18 the teacher says "যেহেতু আপনাদের আজকে শেষ, ধরেন বুধবার, বৃহস্পতিবার পাবেন" (since you finish today, you'll get it Wednesday or Thursday), so the class was held before the upload. November 2026 is the upload month, not when he told the class.
- Fix: "told his class in November 2026 (TTC Training)" -> "told his class (TTC Training, posted November 2026)" (lines 320, 363). "(TTC Training, November 2026)" -> "(TTC Training, posted November 2026)" (lines 372, 440, and the same wording on line 374, which was not on the list). "gave his class in November 2026 (TTC Training)" -> "gave his class (TTC Training, posted November 2026)" (line 394).

## Notes on OK items

- Line 323: Rakib Khan says on Rakib On Camera (xGQk87p64Tc 1:01): "থ্রো দিস চ্যানেল আমাদের কাছে কোনো ভিসা নেই". On tGal (Zub0Gp2slG8 3:24) he names himself CEO of "ফায়ার ইন্টারন্যাশনাল, আর এল ২৮২৪". The garbled name is Fayaz International by RL number (the OEP list, see check.md S05). "Some centres" matches "কিছু টিপিসি", and the claim is filed as `heard`. The seller label is kept.
- Line 404: BM Move On (VKOquVKXq_A 2:47–3:15) shows his own application pending and says "আগে কিন্তু BMET নিজে নিজে ... করা যাইতো ... এখন কিন্তু এজেন্সি ছাড়া সেটা সম্ভব না". Wonderland IT's offer is saved (VF0002), so its seller label holds.
- Line 425: With Anik Go 2:30, "Manpower থাকা অবস্থায় যদি ক্যান্সেল হয়ে যায়, তাহলেও এপ্রুভ দেখাবে". It is filed as `heard`, and the doc says "says".
- Line 466: Aslam's "এপ্রিল মাসে আমি দুই লাখ টাকা তুলছিলাম" (loan, April 2026) and "১২ থেকে ১৩ কার্যদিবস" check out. Saiful (Mg-XGlutl_U 0:00, 0:27 "আমি সৌদি আরব ছিলাম", 1:27–1:36 "পনেরো তারিখে ঋণ দিব" / "ভিসার ভ্যালিডিটি হলো দশ তারিখ") also checks out.
- Line 552: Zerolife 1:08 "আমার সাথেই একজনের আর পাঁচবার রিজেক্ট আসছে ... ফাইন আসতেছে". The speaker on sohel khan vlogs names himself Shahidur Islam (0:01), and at 1:55–2:15 the shop employee's documents are "ওকে" and his "ভিসা রিজেক্ট আসছে". The doc says "visa application", not renewal, which is right.
- Gone sentences: every person, date and channel in the old lines is kept or made more exact. Old 323's "who sends workers abroad" is now the stronger, evidenced Fayaz International label.

Checks after the fixes: `python3 tools/video_counts.py` ends "All 290 count phrases match."; `python3 ../../tools/facts.py cited doc.md` shows no MISSING.
