# Full check: countries/united-arab-emirates/doc.md (video-method rewrite)

54 changed or new sentences checked (all of /tmp/fc/united-arab-emirates-changed.txt), plus the 54 removed sentences for lost detail. 43 OK, 9 MINOR, 2 ERROR. Error rate before fixes 2/54 = 3.7%; every ERROR and MINOR is fixed.

## How I checked

- Each sentence against its cited facts (`facts.py cited doc.md <line> <line>`), its claims.csv rows, and the transcript in `countries/united-arab-emirates/sources/yt-*.md`, read by me at the cited second (Bangla, Hindi, Nepali, Urdu). All 24 videos were in the guide's own sources. No API was used.
- Counts with `tools/video_counts.py --list`: uae-own 12, uae-pay-own 3, uae-refused 4, uae-renewed 2. I checked every listed person in the transcript and looked through all `own` rows in claims.csv for anyone missing. Arrange Job (jPKuktnpzlU) shows a complaint upload as a tutorial, not his own dispute. The `own` rows of Daily News Dubai, Dubai Sky and Aktar89 Official are their own sales offers, not their own work, pay or papers as migrants, so they stay out. Nobody is missing. I searched the 12 own-case transcripts for any sum paid to go (lakh, taka, rupees, agent) and found none, so "None of the 12 ... said what they paid" holds.
- The earlier sample check's fixes are all in: refused ids split (shakil-friend-masters, zerolife-acquaintance-5x, sohel-khan-shop-employee), Emon's seller label, Dharmendra's "Nobody manages all 30", the Aktar "probably the same man" hedge, and the line 284 "second worker" fix.
- Removed sentences: nothing true was lost. "8 a day, sometimes 10" for the Sumon labourer was wrong before: at 1:31 he gives 8 hours as the company limit and 10 to 12 only for free-visa work. "The guard and the rider speak of their own work" was also wrong before: neither gives his own pay. The "21 videos" count was dropped. It counts videos, not people, so no fact about a person is lost.

## Errors by type

- count: 0
- kind: 0
- seller label: 1 (C17)
- year or figure: 0
- stronger than source: 1 (C47)
- lost detail: 0
- citation: 0

## Fixes

**C17 ERROR, seller label (L229, and the same man at L225).** "The man who handles visa applications (M BD Bangla Vlog ...)". He types visas for paying customers: yY6kDuI0KZA [0:01] "আমাদের আন্ডারে যারা কাস্টমার মানে কাজ করে আমাদের থেকে তাদেরকে অবশ্যই আমরা তো আপডেট দিব" and "যারা দেশ থেকে আসতেছেন যারা প্রতিনিয়ত যোগাযোগ করেন বা কল করেন". claims.csv had his gain as `views` and no seller evidence.
- Fix: L229 "The man who types visa applications for customers (M BD Bangla Vlog, 3 December 2026) ..."; L225 "a Bangladeshi who types visa applications there for customers". claims.csv U0124 to U0126: gain `sells`, quote saved as seller evidence. facts.csv YT0001 claim text changed to match.

**C47 ERROR, stronger than source (L264).** "No count of refusals is published" claims that no count exists anywhere, and nothing cited supports that. doc-before said only that we found none.
- Fix: "We found no count of how many renewals are refused; in October 2026 Bangladesh's law minister said ...".

**C03 MINOR (L124).** "was put to work as a cleaner". Arif says the company changed his ID card to cleaner and sent him to duty (v_kKlGj0ILU 4:44 "আসার পরে কোম্পানি উনাকে আইডিতে চেঞ্জ করে দিছে", 5:04). The worker says his visa and ID said cleaner (4:10). Nobody says what work he did.
- Fix: "had his ID card changed to cleaner".

**C11 MINOR (L167).** "says Emon UAE, a YouTuber": that is the channel name, and he never names himself in the video.
- Fix: "says the man who runs the channel Emon UAE in Dubai, who offers, by a Bangladesh phone number, to bring people ...". The seller label stays (12:17 to 12:39).

**C26 MINOR, basis (L239).** "Room and food are yours, about AED 1,000". The 1,000 also covers pocket money (2hj-j5qTX3Q 6:44 "আপনার রুম ভাড়া, আপনার খাবার খরচ, আপনার হাত খরচ, সব মিলে ১০০০ দেরহাম").
- Fix: "Room, food and pocket money are yours, about AED 1,000 a month".

**C27 MINOR, precision (L239).** The AED 800 per failed test applies only on the normal route. A package of AED 5,000 to 7,000 has no fee for retries (B_Tmtijmd7Q 2:02 "কন্টাক্টে গেলে আপনার 7,000, 5,000 প্লাস", 2:39 "10 বার ফিল ... 20 বার ফিল ... তাহলে আর কোনো পে করতে হবে না"). Fact WK0019 already records this.
- Fix: "A licence starts at AED 3,200, and each failed test then costs about AED 800 more; a package of AED 5,000 to 7,000 covers any number of tries, says Shakib ...".

**C37 MINOR, who (L248).** "told this to Mashum Billah": the name comes only from the channel. The small business is in his own words (s6RBwgCK-KU "আমাদের মত যারা ছোট ছোট ব্যবসা করি").
- Fix: "he told this to a Bangladeshi with a small business in Dubai, who repeats it on his channel Mashum Billah Dubai (September 2024)".

**C41 and C44 MINOR, who (L251, L254).** "Morad": he never names himself in bcb7xAWDSl8, so the name comes from the channel. He is Bangladeshi (3:00 "যারা আমরা বাঙালি আছি"; 2:41, four months at home).
- Fix: C41 "says a Bangladeshi rider in Dubai who runs the channel MD Morad Vlogs (September 2025) and didn't give his own pay"; C44 "The same rider broke his leg ...". claims.csv U0127, U0128 and U0130: who now says the name is from the channel only.

**C42 and C43 MINOR, kind (L253).** "the presenter of the channel Bhromonpoth ... he says". The video is a script read over pictures (u9yCwGAGr_s 0:01 "নামটা শুনলেই চোখের সামনে ভেসে ওঠে বুর্জ খলিফা ..."). The jobs study already filed it as "a script. Only room and food prices used." Nobody is shown.
- Fix: "says a scripted video read over pictures on the channel Bhromonpoth (April 2026)" and "it says". facts.csv YT0048, YT0049 and YT0068 claim texts now say "scripted video". claims.csv U0301 to U0303 who updated. Under METHOD a script is weak for numbers. The three prices stay only as living costs, as the jobs study decided, and are marked as script.

## OK, with notes

- C07 "Nobody manages all 30, he says": vCuKTECYj14 5:3x "lekin 30 din koi duty bhi nahi kar pata hai". This could also be read as "when someone doesn't manage 30 days", but "koi ... bhi nahi" most naturally means nobody. Kept, attributed to him.
- C50 Sohel Khan Vlogs: the presenter calls himself Shahidur Islam (xFX-Rmz42fA 0:01). The shop employee is "আমার মিতা সোহেল ভাই", who is absent (1:56 to 2:15). The row is filed `saw`, since he knows the man and shows the shop. It could also be read as `heard`. If it is recoded, uae-refused becomes 3 and the doc's "4" and "three told by someone who knows them" must change.
- C34 "sold health insurance": CIGzhx2jkbc 4:13 "শুধুমাত্র হেলথ ইন্সুরেন্স নিয়ে কিছু হালকা পাতলা কাজ করতেছি", 4:26 WhatsApp offer. "probably the same man" rests on the channel name only, as the doc says.

## Checks after fixes

- `tools/build.py`: success.
- `tools/video_counts.py`: UAE counts pass (12, 3, 4, 2). The run fails only on countries/singapore/doc.md lines (jobs-sg-*), another guide's, left untouched.
- `facts.py cited doc.md | grep MISSING`: nothing.
- Built PDF in countries/united-arab-emirates deleted.
