# Second reader's check: countries/singapore

No paid API was used. Sample: the 15 sentences in `check-sample.tsv` (34 changed or new sentences, drawn by script, seed 20261220, weighted to counts and people-say parts). Each was read against its cited facts in `countries/singapore/facts.csv`, the rows in this folder's `claims.csv` (and the jobs pass's tagged rows for `jobs-sg-*`), the Bangla transcript at the cited second, and the same place in `doc-before.md`. Counts were rerun with `python3 tools/video_counts.py --list <id>`.

| Item | Line | Verdict |
|---|---|---|
| S01 | 199 | OK |
| S02 | 199 | MINOR |
| S03 | 200 | OK |
| S04 | 202 | OK |
| S05 | 202 | OK |
| S06 | 202 | OK |
| S07 | 203 | OK |
| S08 | 204 | MINOR |
| S09 | 204 | MINOR |
| S10 | 206 | OK |
| S11 | 222 | OK |
| S12 | 1099 | OK |
| S13 | 2448 | OK |
| S14 | 2716 | ERROR |
| S15 | 2718 | MINOR |

10 OK, 4 MINOR, 1 ERROR. Error rate 1/15 (7%).

## Items

**S01 OK.** "From YouTube, 2014 to 2026." The stories run from the 2014 test (GPbBsBzL8I0 1:39 "২০১৪ সালে তখন আমরা পরীক্ষা দিছিলাম") and Misir Ali's stay of about five years ending before June 2019, to the April 2026 IPA of Tauhid's brother. These are story years, not upload years.

**S02 MINOR.** The 9 check against `video_counts.py --list jobs-sg-told`, one id each. Problem: "Nine people's own Singapore stories were told" includes Tauhid's brother, who had not yet gone; his case is the IPA Tauhid showed (OgNM8r-_ugU 0:00 "এটি হচ্ছে আমার ভাইয়ের আইপিএ", claims kind `saw`). He told no story of his own. Fix: "Nine people's Singapore cases were told, eight of them by the man himself". Count phrase in `counts.tsv` changed to match.
Fixed: line 199 and counts.tsv; `video_counts.py` passes (jobs-sg-told 9).

**S03 OK.** GPbBsBzL8I0 2:39 "আমার খরচ পড়ছিল ১০ লাখ টাকা"; ecuHzweXghY 4:51 "সাড়ে নয় লক্ষ টাকা", arrived "দেড় বছর" before May 2025 (0:00, 2:03), so about 2023; LfY1fJv-yag 0:07-0:08 "কত টাকা লাগছে? 10 লাখ", upload August 2024 and 21 days in. The `jobs-sg-cost` list is these 3.

**S04 OK.** sg-supply = Tuhin (PuGjn3t-8ho 2:05 "আমাকে এরকম একটি সাপ্লাই কোম্পানিতে পাঠাইছিল") and the steel fixer (ecuHzweXghY 2:57 "আমার কোম্পানিটা সাপ্লাই কোম্পানি"). The definition is Tuhin's (1:07 "যেসব কোম্পানিগুলোর ... নিজস্ব কোন কাজ নেই ... অন্য কোম্পানির কাজগুলো করে থাকে ... তাদের ওয়ার্কার দিয়ে"). Leaving out the Rajbari man is right: at 0:52-0:56 it isn't clear who says "সাপ্লাই".

**S05 OK.** ecuHzweXghY 3:01 "১১০০, সাড়ে ১১০০, ১২০০"; 3:35 "২৮ দিন কাজ করি, তাহলে আমার কোম্পানি ৭০ ডলার বোনাস দেয়"; 3:40-3:42 Sunday and public holiday "ডবল". "Praises" fits 3:25 "অনেক ফেসিলিটি আছে".

**S06 OK.** PuGjn3t-8ho 2:05 "ফাস্ট টাইম সিঙ্গাপুরে আসি ট্রেনিং সেন্টারের মাধ্যমে ... সাপ্লাই কোম্পানিতে পাঠাইছিল"; upload 19 October 2022.

**S07 OK.** 89PI7egaCpM 3:55-4:06 "প্রথম বছর তাদের কোঠা ছিল না, তাদের নতুন টেন্ডার ছিল না, তো আমাকে দেশে চলে যেতে হইছে ... পরবর্তীতে আবার ব্যাক করতে পারছি ওই কোম্পানিতেই". The words don't settle whether he left during or at the end of the first year; "after his first year" is a fair reading.

**S08 MINOR.** The 2014 man is solid (1:39, 9 of 30 passed). Problem: Tuhin never says he took the test. He says only that he came "ট্রেনিং সেন্টারের মাধ্যমে" (2:05). That is the usual road to the test, but it isn't his words. The jobs count `jobs-sg-tested` (row ZJ0002) rests on the same inference. I did not change it: it is a jobs pass file. The Singapore doc must not state more than he said. Fix: "2 of the 9 were tested in Bangladesh: the man tested in 2014, who says 9 of the 30 in his group passed, and Tuhin, who says only that he first came through a training centre [VY0010, VY0019]."
Fixed: line 204.

**S09 MINOR.** ecuHzweXghY 2:33 "১৬ মাস রানিং থাকতে আমার কোম্পানি এপ্লাই করছে"; 5:11-5:20 "প্রতি মাসে ৩০০ ডলার করে কাটছে পাঁচ মাস ... ১৫০০ ডলার". Problem: "an employer may not take that from pay" is a legal rule with no citation (hard line 2). The deductions section it points to doesn't name a test fee. Fix: back it with MOM's rules that employment costs may not be deducted (R0181) and that an employer may not take money from anyone in connection with a worker's employment (C0148).
Fixed: "an employer may not take employment costs from pay or take money in connection with a worker's job [R0181, C0148] (see What may and may not be deducted)".

**S10 OK.** No `own` row in either claims table is a woman, a failed tester or an IPA refusal. Failures appear only second-hand: the 2014 man's classmate (G0034, `saw`) and three of the steel fixer's company who failed in Singapore (ecuHzweXghY 6:27).

**S11 OK.** XBUkvOCcaHY 0:24-0:28 "less than 1,000"; 0:51 "nearly 200"; 1:37 "Around 500 or 400"; 1:42 "is there is more OT, I get more paid", which supports "more with overtime". Ripon is introduced as Bangladeshi at line 104, so nothing is lost from doc-before.

**S12 OK.** gBEZ3lNP3r4 2:42 "দুই মাস আগে বা দেড় মাস আগে"; 3:09 "বেশিরভাগ কোম্পানিগুলো ফোর্স করে ... বন্ড অফার ওটাতে সাইন নিয়ে নেয়".

**S13 OK.** Sb1ScC_ewuk 9:51 "এজেন্ট নাম্বার দিলে কিন্তু হবে না ... পার্সোনাল নাম্বার দিতে হবে".

**S14 ERROR.** Problem: wrong kind. 8DcrGuhG2cw 1:32 "সর্বোচ্চ দুইজন সন্তান পাবে". At 0:51 the video shows the Welfare Board's own notice on screen: "একজন প্রবাসী কর্মীর একাধিক সন্তানের ক্ষেত্রে পৃথকভাবে আবেদন করতে হবে (সর্বোচ্চ-২ জন)". The presenter is reading out an official notice, not giving a channel's say-so. claims.csv had G0079 as `heard` with "no WEWB page says it". The doc credited the rule to the channel and dropped the notice. Our saved WEWB page (PV0002) doesn't carry the cap. Fix: claims.csv G0079 kind changed to `official`, with a note. New fact VZ0001 (the screen text at 0:51). Sentence now reads: "at most 2 children per worker, by the Board's notice as read out and shown on screen in a March 2026 video by Neel Official, a YouTube channel on migrants' benefits [PV0003, VZ0001]".
Fixed: line 2716, claims.csv, facts.csv (VZ0001).

**S15 MINOR.** The question stays open, because we haven't saved the notice. But "as Neel Official says" puts the source wrong. Fix: "Does the Board's current notice on wewb.gov.bd still limit the disabled-child allowance to 2 children of one worker, as the notice shown in Neel Official's March 2026 video does?"
Fixed: line 2718.

## Points asked about

- **Starting pay (jobs-sg-start).** The Singapore doc words the bases correctly. It gives S$18 a day basic for the Rajbari man, S$16 plus a S$2 allowance for Tuhin (PuGjn3t-8ho 2:47-2:55 "$16 স্যালারি ধরা হয়, আর দুইটাকে এলাউন্স দিয়ে $18"), S$22 a day basic for Shakil, and S$650 a month as the basic printed on the IPA of Tauhid's brother, shown by Tauhid before he went. It also says "not all on the same basis". The count of 4 counts an IPA figure (kind `saw`, not pay received) as a "starting pay". That is a weakness in the jobs count itself, for the jobs guide to settle.
- **jobs-sg-tested** counts Tuhin from "came through a training centre" (see S08). The count may stand as an inference, but the jobs guide should word it as the Singapore doc now does.
- **Duplicate ids in the jobs claims** (Tauhid's brother, Misir Ali) don't affect these counts: the tool lists each once.
- **Reads as research log, not sampled:** line 409, "We could not confirm this officially". Line 534, "on 17 December 2026 we found none by BMET there", is useful to a worker, but the "we" is log voice. A worker-facing form would be: "BMET's own app could not be found on Google Play in December 2026".

## Untouched video-only sentences (extra task)

Checked against hard line 2: a rule about what MOM, TADM or the law does can't rest on a transcript alone.

- **Line 537 (rejection advisory, appeal).** AV0009 (`heard`: the channel paraphrases MOM, no page shown) was written in guide voice. No official fact covers the rejection advisory or repeat appeals. Fixed: both points are now credited to the YouTube channel Amader Khobor 24 TV (September 2026). The channel gains views; it sells nothing. Need to know added, because it changes whether a worker asks for the paper: "Does MOM give the employer the reason for a Work Permit rejection in a 'rejection advisory', and can the worker get a copy?"
- **Lines 1008-1011 (TWC2's 2018 Bangla advice video; TWC2 is an NGO, no seller).**
  - "Renewal money" is backed by E0017: the cost of renewing a work pass may never be deducted.
  - The agent-fee point is now credited to TWC2. Added the official agency-fee cap and the official right to contact MOM in confidence when overcharged [C0195, D0262].
  - "TADM and the ECT have Bangla interpreters" now splits into the official part (free Bengali interpretation at the ECT [E0275, KC0019]) and TWC2's 2018 word for TADM [AV0026].
  - "Works out what you're owed" is TWC2 describing its own service, attributed by the lead-in. Left as is.
- **Lines 1096-1105 (Siraj, Siraj vlog, June 2026, no seller; Amader Khobor 24 TV, October 2026).**
  - "If you sign it, you can't move" was in guide voice. It is now "he says", with the official rule that a move without consent waits for the 40-to-21-day window before the renewed permit ends [E0351].
  - "Your company gets a message" is now "he says". No official fact covers it.
  - "Once the new IPA is approved, the old company can no longer stop you, he says" stays his words. Added what MOM's rules back: no consent is needed in that window, and the new permit is issued when the old one is cancelled or ends [E0351, E0352].
  - "Ask for the pay you are owed" is backed by E0354: the old employer stays responsible for pay owed.
  - "You need pay no broker anything" stays the channel's. Added C0148: an employer may not take money from anyone in connection with hiring or a change of employer.
  - "Don't stop work before you hold the new IPA" is advice, attributed; no official fact. No Need to know added, because the advice is safe either way.

After all fixes: `facts.py cited doc.md | grep -c MISSING` = 0, and `video_counts.py` gives jobs-sg-told 9, -cost 3, -start 4, -senthome 1, -tested 2, sg-supply 2, with no Singapore problem listed.
