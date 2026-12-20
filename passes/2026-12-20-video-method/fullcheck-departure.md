# Full check: Before you leave (global/departure/doc.md)

How I checked: every sentence in /tmp/fullcheck/departure.txt (all new or changed sentences of doc.md against doc-before.md). For each I read the cited facts.csv rows, the matching claims.csv rows (person, kind, gain, seller evidence, counts) and the saved source at the cited second: the Bangla transcripts in global/departure/sources/yt-*.md and the Dhaka Post article (news-dhakapost-offload-seal-airport-contract.md). I also read the gone sentences of doc-before against the new text. The one count (dep-contract-paid, 3) was checked person by person against the video. Every source needed was there.

Sentences checked: 44. OK 39, MINOR 4, ERROR 1. Error rate 1/44 (2%); after the fixes, 0 known.

Errors by type: count 1; person 0; kind 0; seller 0; year 0; stronger than source 0; true detail lost 0; other 0.

## ERROR

**Line 340, first sentence (count).** "Two people wrote to the Pinoy Bangla Vlog man that the officer they had paid for wasn't on duty that day". ol-LvZTehQ8 8:35: "আমি দুই একজনের মেসেজ পাইলাম এইরকম" (I got messages like this from one or two people). He doesn't say two.
- Fix: "Two people wrote to the Pinoy Bangla Vlog man" -> "One or two people wrote to the Pinoy Bangla Vlog man". facts.csv SC0006 and VX0016 claim texts and claims.csv dep041 (claim and note) changed to match.

## MINOR

**Line 69 (source).** "it names no source [PV0018]". k-qQ5MhuRKQ 0:50: "স্বাগতম বুস্টিং এজেন্সি টিএনএ। 2 নভেম্বর 2026। আগারগাঁও ..." The voice-over seems to name a source (possibly a news agency) that the transcript garbles; there are no captions to check it. "Names no source" can't be confirmed.
- Fix: "it names no source" -> "the source it names can't be made out in the transcript". facts.csv PV0018 and claims.csv dep011 note changed to match. The numbers (12 held, 7 jailed) stay out: the video is a scripted voice-over.

**Line 73 (basis).** "he quotes no rule for it [PV0058]". HGAfXQKP4t4 0:00: "পাসপোর্ট কিন্তু তথ্য পরিবর্তন করা যায় না, এটা উনাদের রুলসে নাই" (it isn't in their rules). He does say it is the department's rule; he just cites none.
- Fix: "he quotes no rule for it" -> "he says this is the passport department's rule but cites none".

**Line 140 (date).** "(TTC Training, November 2026)". LDkTkdBsLAg is a recorded class posted 1 November 2026 (a Sunday); at 15:18 the teacher says the class ends today and the certificates come "বুধবার, বৃহস্পতিবার", so the class was held before the upload. November is the upload month, not the class month.
- Fix: "(TTC Training, November 2026)" -> "(TTC Training, posted November 2026)".

**Line 215, first sentence (date label).** "September 2026: Abhijit Ghosh ..." nv1JAQczmEE (published 5 September 2026) gives no date for his trip; September 2026 is the report date.
- Fix: "- September 2026:" -> "- Reported September 2026:", as the Dhaka Post bullets do.

## Notes on OK items

- Line 182: the tGal speaker is the presenter Rakib Khan, whose description gives Fayaz International's office (header of yt-tgal-saudi-work-visa-steps-2025.md); "staff of the Dhaka recruiting agency Fayaz International" is accurate and carries the seller label. The quote ("ভিসা পেতে ক্ষেত্রবিশেষে এক সপ্তাহ থেকে দুই মাস লাগতে পারে") comes right after the Tasheer fingerprint step.
- Line 332, the Borhan reconciliation: the video man (1RHj06yySvA 3:32–4:18) was asked about his father and brother on the Tk 80,000 try, as Borhan was on his first try in the article, so "almost certainly Borhan" holds. "May be his total" is put as a possibility.
- Line 338: VX0014's "মাসখানেক" is garbled as "মাঝখানিক" in the transcript, but the YouTube captions have "মাসখানেক আগে". So "about a month before" holds.
- Line 342, count of 3 (dep-contract-paid): the Chattogram man (paid twice), the offloaded man (high-level contact, 1:30–2:07) and the 30k man (papers in order, 2:47–3:20). Each is `own` and each says he paid. "All three told of trips made before February 2021": the 30k man says "এই গত মাসে" in a video posted 27 February 2021.
- Gone sentences: these old lines had no citation and are not in the new text: "You get no receipt, and the country you fly to can still turn you back", "If an agency says you need a contract, ask why. Often it means that your visa doesn't fit what you are going to do", and "So some people who paid did travel, some paid twice, and some lost it all". They were the writer's own advice and summary, not source facts, so I didn't count them as true details lost. The old "over Tk 2 lakh" (330) was wrong, since the man paid Tk 80,000 and then Tk 1.2 lakh, and it is gone. Old 69's exact date and numbers came from a scripted voice-over and were dropped on purpose.

Checks after the fixes: `python3 tools/video_counts.py` ends "All 290 count phrases match."; `python3 ../../tools/facts.py cited doc.md` shows no MISSING.
