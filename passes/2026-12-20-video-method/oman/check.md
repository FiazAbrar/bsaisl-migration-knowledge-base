# Check: countries/oman/doc.md (video-method rewrite)

12 OK, 2 MINOR, 1 ERROR. Error rate = ERROR/15 = 1/15 = 7%.

Sample: `_gulf5/sample.py oman` (52 changed/new sentences, 7 with counts; 15 drawn). Each item read against the cited facts.csv rows, the claims.csv rows (person, kind, gain, when, counts) and the transcript at the cited second, and compared with doc-before.md. Counts run with `tools/video_counts.py --list`: om-told 8, om-steady 4, om-left 4, om-pay 4, om-cost 1, all matching the doc. Every listed person belongs, from the transcripts. No one in claims.csv is missing: the other `own` rows are the three Jamuna TV men who never left (the doc keeps them out and says so), Batagashi official (travel channel), Probash Time's flat advert and Zero Chinta Life's WhatsApp offer. The Indian worker gives no pay of his own (the RO 60 basic and under RO 100 is about men at his company, `saw`), so 4 of 8 for pay is right. The Gafargaon man's Tk 8 or 8.5 lakh was for Kuwait, not Oman, so "only 1 said what it cost" is right.

**S01 OK.** Line 204, om-left 4. RK News24 ikPGmF7oBh4 3:14 "২০২০ সাল জানুয়ারি মাসের ২৬ তারিখে"; 8:16 "সাত দিন পরে আমার ছেলে ফিরে চইলে আইছে". Voicetak RGVricO5WWI: hearings 1, 10 and 15 August 2023 (2:39 to 3:21); order in his favour and dues paid at the airport on going home (10:00). DBC lE3Ep5eSx3k: "২০১৭ সালে জানুয়ারি মাসে ... ওমানে", "গত জুলাই মাসে আমি দেশে আসি ছুটি নিয়ে". Monir Mirza Eid OjvF0RLPM9s 1:44 "ময়মনসিংহ। গফরগাঁও থানা"; 4:25 "পাঁচ মাস ছিলাম"; 4:42 university job. Small note: he says he was in Oman five months, not that the university job lasted five months; close enough.

**S02 OK.** The general "a count describes the people we found" line, said once in this guide.

**S03 OK.** om-cost 1. ikPGmF7oBh4 5:44 "টোটালে ... ৩ লাখ ৬৫ হাজার টাকা আমার খরচ হয়েছে"; 4:52 "আমি সুদে করে নিতে আসছি". Story year 2020 given, not the upload year.

**S04 OK.** ikPGmF7oBh4 9:44 "আমার ছেলেরে ওখানে পুলিশ ধরায়া দিছে"; 8:16 home seven days after the attack. Told as "she says" (`heard` for the police part); doc-before's detail kept and the return added.

**S05 OK.** om-pay 4 of 8: Mahfuz, the gardener, Habiba, the Gafargaon man. Checked above.

**S06 OK.** IqWpQox4VuU 14:23 "প্রথম মাসে ... ১০০ রিয়াল বেতন দিছে"; 14:30 four years with this sponsor, ten in Oman; 14:43 rises to "১৩০ রিয়াল"; 15:56 the sponsor gives food. Story years right ("about four years earlier").

**S07 OK.** 14:06 to 14:12 "১০০ রিয়াল ... মালিক যারা ভালো ... ১২০ রিয়াল দেয়" (`opinion`, told as "he says"). 16:46 "কোনো ডিউটি নির্ধারণ নাই, আপনাকে অন্তত ৩ ঘন্টা বেশি ... অথবা ৪ ঘন্টা বেশি" (Mahfuz summing up). Side note: claims.csv gives second 1006 for O0052; the quote is at 16:46 (1006 s), fine.

**S08 MINOR.** Habiba, HzMYObTfFdY 0:00 (one-block transcript): "আগে দিত 80 রিয়াল ... আর এখন 130 রিয়াল দেয় ... এখন পাকিস্তানি ঘরে 120 রিয়াল বেতন দেয়". She gives both RO 130 and RO 120 for the second house; the doc keeps only 120.
- Fix: "RO 120 in a Pakistani family's house (she also says RO 130 in the same breath) [YT0044, VO0015, YT0045]."

**S09 OK.** OjvF0RLPM9s 4:50 "৩০ হাজার টাকা ধরা বেতন ছিল যে কাজ শিখলে তারপরে ... বেতন টেন বাড়াইবো". No year said; "told in November 2025" is right.

**S10 MINOR.** A_CpU_HkPcY 0:13 "যারা মাজেরাবিশা ওমানে আসে তাদেরকে ১ শত থেকে ১২০ রিয়াল বেতন দেয় ... খাবার থেকে শুরু করে যাবতিয় যত খরচ ... এই ১২০ রিয়াল থেকে যাবে ... ১০ থেকে ১২ হাজার"; 0:48 "ভালোভাবে চলতে চান ... যথেষ্ট না". Travel channel label is right (1:47). The problem: he says workers who come on a farm visa, not "new" workers.
- Fix: "says farm-visa workers get RO 100 to 120 and pay all their food and costs from it".

**S11 OK.** om-steady 4: mall (ofja8Uj8py4), date garden, a Pakistani family (Habiba), a Bangladeshi-owned farm (b5QugIzNYDo 14:17 to 14:27, Cumilla, came 2015, went 2021, back 2022).

**S12 ERROR.** "Under MOL's rules, during the contract your sponsor must agree, and once it has ended you need no permission [E0223, KC0080]."
- Problem 1, wrong fact: both cited sources say permission is still needed after the contract ends, only not the employer's. E0223 (US TIP 2025): "without employer approval but MOL must approve". KC0080 (ROP Decision 157/2020): transfer needs "موافقة الجهة الحكومية المختصة على تعاقد صاحب العمل الثاني" (the competent government body's approval of the second employer's contract).
- Problem 2: KC0080 is a Royal Oman Police decision, not an MOL rule.
- The presenter's line (l7vYDJQocFQ 6:37 to 6:51, "এই দেশে আইনে আছে, আপনি পরিবর্তন করতে পারবেন") is told right, as his.
- Fix: "Under the rules in force since 2021, during the contract your sponsor must agree; once it has ended or been terminated you don't need his agreement, but the government must still approve the new contract [E0223, KC0080]."

**S13 OK.** uvRZNEpHaro 0:26 to 0:31 "আপনাদের বাজারে যেতে হবে না। টাকার মাধ্যমে ওমানের ভিসা চেক দিতে হবে না". The channel's own WhatsApp offer (2:19, seller evidence saved) is now named in item 1 of the same step, so doc-before's "nor anyone who offers to check it on WhatsApp" is not lost.

**S14 OK.** Step 8, item 5 exists ("Approve your contract yourself, free"; sub-item 2: read the wage). Doc-before's "The wage MOL goes by is the one in the contract" rested on Kashif Ahmed Zaeem (`heard`); the sentence before now gives it as his, with "he named no case". Nothing lost.

**S15 OK.** lE3Ep5eSx3k: "২০১৭ সালে ধার দেনা করে ওমানে যান ... ক্লিনার", "ওমানের চিকিৎসকের কাছে গেলে ব্যয়বহুল পরীক্ষার পরামর্শ ... অর্থের অভাবে ... সম্ভব হয়নি", "গত জুলাই মাসে ... ছুটি নিয়ে", "দুটি কিডনি প্রায় ৯০ শতাংশ নষ্ট". The story year (July 2025) is right for a February 2026 video.
