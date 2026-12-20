# Check of the video-method rewrite: United States (countries/united-states/doc.md)

9 OK, 6 MINOR, 0 ERROR; error rate 0/15

How I checked: for each of the 15 items in `sample.md` I found the sentence in doc.md, read its cited rows in `countries/united-states/facts.csv`, the matching rows of this pass's `claims.csv` (person, kind, gain, when, counts), and the transcript in `countries/united-states/sources/yt-<id>.md` at the cited second, a minute either side (for Zayn and Dipro, whose transcripts have no timestamps, the whole text). I compared each paragraph with `doc-before.md`. I recounted both counts with `python3 tools/video_counts.py --list` and checked each person against the transcript: `us-students` = 4 (dipro-prattoy, nafiz-studyusa, sayem-emon, zayn-in-usa), `us-visitors` = 2 (comilla-visitor-helen, comilla-visitor-shamim). Every one is on his own word, and nobody is missing. All 284 count phrases match. No paid API was used. Every transcript I needed was there.

## Items

**S01 OK.** "We found no woman who tells her own story, nobody who came this year through family, nobody who went on an EB-3 job visa, and nobody who was refused a student visa." I checked all 15 saved videos. The only woman speaker is Nilofa USA (syVeL7UaicQ), and all her rows are `heard`. The one family case is from 2024. Moin Chowdhury talks about EB-3 but nobody went on it. Nafiz (7:36) says only that a US visa is "খুবই tough", with no refusal. Each "nobody" holds for the videos we have.

**S02 MINOR.** The adviser's part checks: 7:00 "উনি ইউএস এর থেকেই আসে নাই, যে কারণে ইন্টারভিউর আগে ফাইন্যান্সিয়াল ডকুমেন্ট গুলা আপলোড দেওয়া সম্ভব হয় নাই" and 7:12 "আমরা ফাইন্যান্সিয়াল ডকুমেন্ট গুলা আপলোড করার পরে ১৫ দিন পরে এই পাসপোর্ট রিকোয়েস্টটা এসেছে".
- Problem: Shahabuddin quotes the officer at 6:15–6:17: "আচ্ছা এটা ঠিক আছে পাসপোর্ট রেখে দিচ্ছি। আপনার জয়েন্ট স্পন্সর যা এড করেন" (fine, I'm keeping the passports; add your joint sponsor). The adviser says the same at 2:02: "পাসপোর্টটা কিছুদিন আটক ছিল". So the Embassy already held the passports. "The passports were called for 15 days later" is a literal reading of the adviser's jargon "passport request", and it contradicts the officer keeping them. The sentence also loses that the missing papers were the joint sponsor's, which Shahabuddin says in his own words.
- Fix: "The officer kept the passports and told him to add a joint sponsor, because the money papers from the family in the US hadn't come in time; the adviser says his office uploaded them after the interview, and the Embassy's "passport request" came 15 days later [WVxxxx, YT0028, WV0007, YT0029]."
- facts.csv: add a row for 2jForcKYxuc t=375s, quote "পাসপোর্ট রেখে দিচ্ছি", claim "At the interview the officer kept the passports and told him to add his joint sponsor (March 2024)". claims.csv: a matching `own` row for shahabuddin-f4-2024, gain `sells (customer)`.

**S03 MINOR.** WV0001, 0:31: "আমি আপনার কাছে আসলাম আমি সার্ভিসটা ঠিকমতো পাবো". The seller evidence is saved: 1:08 "কিভাবে আমার সার্ভিস নিয়েছে" and 1:22 "আমাদের মাধ্যমে কিভাবে সার্ভিস নিয়েছে".
- Problem: the old text said "the adviser who sold them the service". The new text says "an adviser he had come to for the service" and no longer says that the video is on C M Aminul Bahar's own channel, filmed as a client testimonial. Before, the name in brackets was the channel. Under the method he is a seller and Shahabuddin is "one customer's case". The label is weaker, not gone, so this is MINOR.
- Fix: "He told it on the YouTube channel of C M Aminul Bahar, the immigration adviser who sold him the service, filmed in that adviser's office (May 2024) [WV0001]." Line 114 should match: "...told on the channel of the adviser who sold him the service [WV0001]."

**S04 OK.** B4VZOusUulo 9:00–9:11: "আমাকে একবারও জিজ্ঞাসা করে নাই যে আমার ব্যাংকে কত টাকা আছে। আমার ব্যাংকে মাত্র 73,000 টাকা ছিল ... আমি স্টেটমেন্ট নিছিলাম বাট আমারটা দেখে নাই". claims.csv files this under `comilla-visitors-either`, because the speaker is unclear, and "One says" respects that. The case is from 2023, and the paragraph says it was before the bond.

**S05 OK.** bo_-DNMq5kc 2:45–2:54: "বিগত এক সপ্তাহ ... কাজে অনেক বেশি বিজি ছিলাম। কারণ এক দিন আমার ১৫-১৬ ঘণ্টা করে কাজ করতে হইছে". The "করে" means per day, so "on some days that week" is fair. The kind is `own`.

**S06 OK.** yWG6fN3RoSw 1:21: "মোস্ট অফ দা টাইম আমি দেখলাম যে, আপনার টিউশন ফিসটা হচ্ছে 10 থেকে 12000 এর মধ্যে মাস্টার্স এবং ব্যাচেলর". 1:47–1:55: "আলাবামা স্টেটের ওয়েজেসটা হচ্ছে নাইন ... সপ্তাহে 20 ঘণ্টা ... অলমোস্ট হচ্ছে $720". Both claims are `heard`, both are told as his words, and "there" (not "pays him") is right. Small note: he also says "10 থেকে 13000".

**S07 OK.** 76lrW6RmH3A, near the end: "ধরেন ইন্টারন্যাশনাল স্টুডেন্টদের টিউশন ফিস হচ্ছে 60000 ডলার স্কলারশিপে ওটার হইছে 40000 ডলার". "ধরেন" (say) makes it a made-up example, and the doc now calls it "an example given by Zayn", which is correct. USD 40,000 + 12 × 1,000 = 52,000, which is about Tk 65 lakh at Tk 125 to the dollar.

**S08 OK.** yQB4paRuEp8 7:06: "flight এর part টুকু আমার আমার লেগেছিল 1 লাখ 70,000 টাকার মতো". 8:58: "আমার ইতিমধ্যে around 2.5 to 3 lakh টাকার মতো শেষ হয়ে গেছে shopping এ". Both are `own`. These are amounts he paid, not fees, so hard line 2 doesn't apply.

**S09 OK.** 0:20: "আমি যদিও পৌঁছাই নাই ... I have booked my air tickets". 1:22–1:30: "আমি হচ্ছে Duolingo English test দিয়েছিলাম ... 8,000 টাকার মতো, মানে $75". At 1:02 he says he didn't take IELTS, and he applied to 20 universities, so "the universities he applied to accepted it" is a fair reading of his own case. The transcript shows no paid offer, so his own channel isn't a seller.

**S10 OK.** 9eOArzXylLk: "মাস্টার্সের সেকেন্ড সেমিস্টারে ... প্রতি মাসে এপ্রোক্সিমেটলি দুই থেকে তিন হাজার ডলার ... আমার পুরা টিউশনটাও ওরা কাটিয়ে ফেলেছিল ... প্রায় 30-35 হাজার ডলারের টিউশন". Two small notes. A few lines later he says "দুই আড়াই হাজার ডলার" (2,000 to 2,500) for the same post, and the doc uses his first figure. The story's own date isn't given in the sentence: his master's began in June 2023 (claims: 2023 to 2024). "(…, 2023 to 2024)" could be added next to the channel month.

**S11 MINOR.** XU0183 (Prothom Alo) supports the green card line. 5x_VDHa8ipg 7:08: "সাধারণত যাদের গ্রিন কার্ড থাকে, তারা প্রথমেই এপ্লাই করতে পারে এবং তারা ওখান থেকে জবটা স্টার্ট করতে পারে".
- Problem: he says they "can apply" first, and adds "usually" (সাধারণত). "Can go straight into city traffic jobs" makes it sound like the job is theirs. Line 137 words it correctly ("can apply for them as soon as they arrive").
- Fix: "...and the police officer says newcomers with one can usually apply for city traffic jobs as soon as they arrive [YT0041]."

**S12 MINOR.** BRIwFvKik6U 2:34–2:47: "যেই কোম্পানি আপনাকে স্পন্সর করে তার নাম, ঠিকানা, ফোন নাম্বার জানতে হবে এবং ভেরিফাইড করতে হবে তারা আসলেও এক্সিস্টেন্স করে কিনা? তাদের হিউম্যান রিসোর্সে আপনারা কল দিয়ে জানতে হবে". The kind is `opinion`, and the doc gives it as his advice.
- Problem: he never says to find the phone number "yourself". The old text gave that line without attribution. Now "as the lawyer Moin Chowdhury advises" puts our own addition in his mouth.
- Fix: "Get the company's name, address and phone number, check that it really exists, and call its staff office (HR) to ask if the job is real, as the lawyer Moin Chowdhury advises [YT0032]." If the "find the number yourself" step should stay, it needs a source of its own.

**S13 OK.** yQB4paRuEp8 2:37–2:46: "আমি 20 টা university apply করেছিলাম ... 20 টাতেই কিন্তু আমার কোনো cost দিতে হয়নি। প্লাস হচ্ছে যেগুলোতে cost লাগতো ... admission যে councillor ছিলেন, আমি ওনাদেরকে mail করতাম, to wave my university application fee". The old "Some let you apply free if you ask" is now his own case with its number.

**S14 MINOR.** BRIwFvKik6U 3:04–3:23: "আমেরিকা আসার পরে তাদের সেখানে কাজ করতে হবে। অনেকেই বলে কাজ করার প্রয়োজন নাই ... তার মানে সম্পূর্ণটা ছিল মিথ্যা, প্রতারণা". The words check.
- Problem: "You must really do that job after you arrive" opens the sentence in our own voice, and the "he says" after the semicolon may read as covering only the second clause. That is a legal requirement resting on a transcript alone (hard line 2), and no official source in the EB-3 section backs it.
- Fix: "Moin Chowdhury says you must really do that job after you arrive, and that anyone who says you needn't is lying [YT0067]." Better still, cite a USCIS or Department of Labor page saying EB-3 is for a permanent, full-time job the worker intends to take, and keep the lawyer's "lying" line as his.

**S15 MINOR.** The problem is the same as in S12. He says to know the name, address and phone number and to verify that the company exists. "Find the number again yourself" is not his.
- Fix: "**Before you sign anything:** get the company's name, address and phone number, check that it really exists, and call its staff office (HR) to ask if the job is real, as Moin Chowdhury, the lawyer, advises [YT0032]."

## Outside the sample

- Line 114 cites YT0041 for the police officer as one of "those who tell their own case". YT0041 is his general line (`heard`, US0008), not his own case. His own words (about 5.5 years in the job, and following older Bangladeshi officers in, US0006 at 6:03) aren't cited. Two Bangladeshi officers appear in that video. The old text said "police officers".
- The EB-3 check is written out twice: line 165, item 1, and line 407. The repo's rule is one full procedure that the other places link to. Item 1 could read "(see Work visa: EB-3 green card)".
- WV0004, USD 325 newborn visa fee (2jForcKYxuc 5:05): the figure "আচ্ছা 325 ডলার" seems to be said by the adviser (the seller), not by Shahabuddin. It is a fee from a transcript, and the seller says it.
