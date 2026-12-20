# Check: countries/united-arab-emirates/doc.md (video-method rewrite)

12 OK, 3 MINOR, 0 ERROR. Error rate = 0/15 = 0%. Sample: `_gulf5/sample.py united-arab-emirates` (52 changed/new sentences, 5 with counts).

How I checked: each sentence against its cited facts (`facts.py cited`), the matching claims.csv rows, the transcript at the cited second, and doc-before.md. Counts listed with `tools/video_counts.py --list` (uae-own 12, uae-pay-own 3, uae-refused 4, uae-renewed 2; all match the doc). Every transcript needed was found.

**S01 OK.** uae-pay-own = Dharmendra (vCuKTECYj14 1:5x "800+200 basic salary"), Suman (_rcc89JOwcY 0:52 "बेसिक स्यालरी ... २,००० दिराम"), Jaasbin (5WNlrmuZ4s8, Hindi, "1825 aaya hai mera salary"). No one else in claims.csv gives own pay: the Probash Somadan guard, Morad and Emon give none, the Mashum Billah cleaners are told by Mashum (0:30 "তাদের সাথে কথা বলেছি"), so `heard` is right. N0090: helper 1st, cleaner 3rd, so "two of the three largest" holds.

**S02 MINOR.** vCuKTECYj14 5:3x: "lekin 30 din koi duty bhi nahi kar pata hai ... unki salary kitni aati hai 1350 1300 1400". He never says "most".
- Fix: "Nobody manages all 30, he says, and then the pay is AED 1,300 to 1,400 [WK0022]."

**S03 MINOR.** Pay, food, tests check (eEAf2PSaqY4 10:52, 11:18, 6:38, 8:53). Seller label too soft. At 12:17–12:39 he says that if you know someone who can bring you cheaply, come that way, "বা যদি কেউ ওরকম না থাকে পরিচিত না থাকলে আপনি আমার সাথেও যোগাযোগ করতে পারেন। আমি ডাইরেক্ট বাংলাদেশের নাম্বারটা এখানে শেয়ার করে দিতেছি". He offers himself as the way in, not only as a contact. claims.csv gain `contact` should be `sells`.
- Fix: "says Emon UAE, a YouTuber in Dubai who offers, by a Bangladesh phone number, to bring people who have no one else to bring them (September 2026)".

**S04 OK.** v_kKlGj0ILU 4:05–4:13: "লেবার আইডি কার্ডে ছিল ... মার্কেটিং ম্যানেজার ... ভিসা স্ট্যাটাস এ ছিল ক্লিনার এবং আইডি কার্ডে ছিল ক্লিনার". 4:33: "বাংলাদেশ থেকে আসছে", so he is Bangladeshi.

**S05 OK.** 3:41–3:59 (Arif, with the worker beside him): "মেডিকেল করছে। আইডি টাইপিং করছে। লেবার পেমেন্ট করছে ... স্ট্যাম্পিং এ যাইয়া রিজেক্ট". The cancellation was "দুই তিন দিন আগেই" in an 18 June video, so June 2026 holds. The worker gives the blame himself at 4:15.

**S06 OK.** None of the 12 in uae-own gives a cost to go. I searched the 12 transcripts for amounts. Morad mentions "এত টাকা দিয়া আইসা" with no sum.

**S07 OK.** oep-clearances-2026-12-17.txt, UAE riders: 2026-09 323, 2026-10 58, 2026-11 0, 2026-12 0.

**S08 OK.** B_Tmtijmd7Q 3:36: "আটটি পারমিট বলে" (RTA permit), given by the company after the licence.

**S09 OK.** buBkkQEMC_0 2:32–2:55: visa and licence "চার লাখ সাড়ে চার লাখ", plus about 1 lakh to live, "৫ লাখ সাড়ে ৫ লাখ". The story year is 2023. He is not a seller (no offer in the video).

**S10 OK.** 1:23 "কারো ... দুই মাস ... এক বছর" and 1:45 "বেশিরভাগ ক্ষেত্রে ... পাঁচ ছয় মাসে, চার পাঁচ মাস". "In his view" is right for an `opinion` row.

**S11 OK.** 933V2XDFPys 4:01 "চার বছর ধরে", 4:43 "১০০০ টাকা ৮০০ টাকা ... বর্তমানে ... ১৩০০", 5:13 "আট থেকে নয় ঘন্টা". Told via Mashum, as the doc says. (Not lost by this rewrite, but absent before too: tips take him to about AED 1,700–1,800 (4:50), plus a 3-hour hotel job.)

**S12 MINOR.** The numbers 4 and 2 are right, but uae-refused is tagged on the speakers' ids: shakil-parents-ltd (U0185), zerolife-presenter (U0269), sohel-khan-vlogs-presenter (U0298). So the code files Shakil as both refused and renewed. The refused men are his friend, Zerolife's acquaintance and the shop employee.
- Fix (claims.csv): give U0185, U0269 and U0298 their own person ids (shakil-friend-masters, zerolife-acquaintance-5x, sohel-khan-shop-employee). Doc text unchanged.

**S13 OK.** Shakil's friend: uBlleaRYTaI 7:33–7:49, refusal shown on screen, "দুই-তিন দিন আগের ঘটনা" in a July video. Zerolife: _vpNvyI8O70 1:08 "আমার সাথেই একজনের আর পাঁচবার রিজেক্ট আসছে". Sohel: xFX-Rmz42fA 1:56–2:15. The doc says correctly that both men know the people they speak of. Note: Sohel's row is `saw` but he says the employee is absent and shows nothing, so it is nearer `heard`. If it is recoded, refused becomes 3.

**S14 OK.** 65iRemT_gYk: "لیبر کی فیس پے ہوتی ہے تو اس کا بھی ایک ایم بی نمبر ... جنہوں نے دو نمبری کرنی ہے نا وہ کبھی بھی نہیں دیں گے". Seller label is backed by saved words (NQ3K6TxJ3UY 2:50–3:21). GV0013 (Mark Explains) is about the complaint number; the MB-for-labour-fee point rests on GV0015's own video, which is fine.

**S15 OK.** qKyvuJxKcGw 0:00 "मैं मोहम्मद ज़हीर अख्तर", 0:41–1:14: PCC advice, "फीस पे करनी पड़ती है". The label is hedged correctly as "a channel whose presenter", since the May 2025 seller video does not name its presenter.

## Seller labels and the Aktar89 question

- **Daily News Dubai:** the label is sound. NQ3K6TxJ3UY 2:50 "Yeh main ne apne staff ka number share kar diya hai ... Free mein nahi hoga, paise lagte hain", 3:21 "Uski fees hum charge karte hain 320 se 350". It is for people already deported or outside ("aapko all ready deport kiya gaya hai", 2:41). The link from the 2025 presenter to Zaheer Akhtar (2026) is the channel only. The doc's wording respects that.
- **Aktar89 Official seller label:** sound. CIGzhx2jkbc 4:13 "আসলে আমি ভিজিট ভিসা বিক্রি করি না, শুধুমাত্র হেলথ ইন্সুরেন্স নিয়ে কিছু হালকা পাতলা কাজ করতেছি", 4:26 WhatsApp "হেলথ ইন্সুরেন্স". Add the 4:13 line to seller_evidence.
- **AKTAR89 (2019) = Aktar89 Official (2020)?** Not shown. The 2019 video gives no personal name and no city, only "আক্তার 18 [89] চ্যানেলে স্বাগতম" (0:01). The 2020 video says "আমি আক্তার হোসেন" and calls the channel "Aktar 89 News". The channel ids differ (UCYCdvvVVWH9GK4i3VwlRfsA, UCY7R6yTPv9b1rl7YMc1og8A), and the channel page showed no link between them. The README's "same name and city" overstates this. Likely the same man, but it rests on the channel name only.
  - Fix (doc line 245): "In July 2019 the channel AKTAR89 said people who became illegal this way were threatened with being reported when they asked for wages [YT0057]. Aktar Hossain, who runs Aktar89 Official, probably the same man, sold health insurance for visit-visa travellers in October 2020 [VU0001]." Note the hedge in claims.csv.

## Outside the sample

- doc.md line 284 (YT0017) is an ERROR: "the worker filmed by Arif Rupnagar said colleagues who tried to change the job ... were being refused". It was the second, renewed worker (v_kKlGj0ILU 5:47 "আমাদের কোম্পানিতে আরো কিছু লোক আছে ... তাদের ভিসা লাগতাছে না").
  - Fix: "the second worker in Arif Rupnagar's video, whose own visa was renewed, said colleagues who tried to change the job on their visa were being refused [YT0017]". Also fix the facts.csv claim ("The same worker" becomes "The renewed worker").
