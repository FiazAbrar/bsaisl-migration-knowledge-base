# Check: Lebanon video-method rewrite (countries/lebanon/doc.md)

10 OK, 4 MINOR, 1 ERROR. Error rate = 1/15 = 7%.

The sample was drawn with `_gulf5/sample.py lebanon`: 33 changed or new sentences, 4 of them with counts, 15 drawn. For each sentence I read the cited facts (`facts.py cited`), the matching claims.csv rows and the Bangla transcript at the cited second, and compared it with doc-before.md. I also ran `video_counts.py --list` for lb-house-women (3), lb-house-women-beaten (3) and lb-house-women-phone (2). The PROBLEMS lines it prints are about other guides' tags (ch-, gr-, kh-, my-), not Lebanon. Every transcript I needed was there.

Counts: the three women are Ranu (bKxpyOicYOo), the GAATW woman (lOgYcTJI6qo) and Fatema Begum (30Ohuddcexw). All three tell their own story of live-in house work, and all three say they were beaten (Ranu 0:05, GAATW 1:42, Fatema 0:16 and 1:16). No one is missing. The Rupganj woman in the GAATW montage (jUOa4H_e33k) is left out for a stated reason: her lines can't be tied to her. Ruby Akter (Jamuna 2022) and the News24 worker do hourly work, not live-in work. Denominator 3 is right.

## Items

**S01 MINOR.** Who-speaks line about the two video makers. The facts check: RafiKings 1:22 says "আমি কাউরে ভিসা দেই না", and Miraj says "আমি ফ্রি বিষয় আসছিলাম লেবানন". Neither shows a saved offer, so neither gets a seller label.
- Problem: "speak about men's pay and visas" is too narrow. One of Miraj's videos, YWyIXj3XV7s, is about women ("লেবানন মহিলা ফ্রি ভিসা"), and the doc cites it for women's pay (YT0011 to YT0014).
- Fix: "speak about pay, work and visas on their own channels".

**S02 MINOR.** The count of 3 is right (see above). Ranu says at 1:17 "আমি ২০০৭ এ ... গেছি, আটে চইলা আসছি". For the GAATW woman, "আমি গিয়েছি এক বছর আগে" in a June 2012 film gives about 2011.
- Problem: "2007 to 2017" uses 2017, the year Fatema told her story, as the end of the range. The video never says when her own story happened (claims.csv: "before 2017").
- Fix: "We counted 3 women who told their own story of live-in house work in Lebanon, between 2007 and some time before October 2017: ..."

**S03 OK.** None of the saved transcripts has a woman who went after 2017 telling her own live-in story. None has a company-visa man giving his own pay. The News24 2023 worker speaks of hourly-type earnings and comes right after the line on women's pay.

**S04 OK.** suhg8_aG6jM 4:59: "আমি অনেক দেখছি নতুনরা ৬ লাখ ৫ লাখ টাকা দিয়ে গিয়া, তারপরে যুদ্ধ লাগছে ... তারা দেশে চলে যান"; 5:11: "ওই টাকাটা পুরাটাই লস". The kind is saw, the people are unnamed, and they are rightly not counted.

**S05 OK.** At 2:35 he says "অনেকে বলে যে দালালাররা ফেক ভিসা দেয়। এটা কিন্তু লেবাননে ... চলে স্বাভাবিক". At 6:45 he says it again in his own voice. "he says" is accurate. The Embassy line keeps the doc-before wording (YT0042, via Probash Mela).

**S06 OK.** 8:38: "খাওয়ার খরচ যদি যায় ১০,০০০। মাসে যদি ১০০ ডলার যায়". This is his example figure, and "about" covers it. "The first" is RafiKings, who is named first in the sentence before.

**S07 MINOR.** 8:46: "সরকারি ৩৫০ ডলার হওয়া সত্ত্বেও ... ৫০০ থেকে ৫৫০ ডলার". Free visa at 9:11: "৫০০ ডলার কি ৫৫০ ডলার". Miraj, kJ-O5aqqqAI 1:55: "এটা সর্বনিম্ন". Both check.
- Problem: at 8:25 he calls US$350 "লেবাননের সর্বোচ্চ বেতন ... দূতাবাস থেকে সরকারি নিয়মে" (the highest pay under the Embassy's official rule). Both the doc and claims L0051 note this, and the doc smooths it to "official rate". The free-visa US$500 to 550 also comes with paying your own room (9:27 "আপনার থাকার খরচও আপনার তখন"; VL0017). The sentence drops that.
- Fix: "The man who runs RafiKings calls US$350 the highest pay under the Embassy's official rule, yet says some jobs pay US$500 to 550, as does work on a "free visa", where you pay your own room (August 2026); Miraj of Miras official calls US$350 the lowest a newcomer gets (January 2024) [YT0004, VL0017, YT0010]."

**S08 OK.** qT426v-gCsY: he speaks of people who don't know hand work ("যারা কোনো কাজ জানেন না"), then says "বাট আপনার হচ্ছে ক্লিনার এর কাজ ... ফ্লোর থেকে শুরু করে টয়লেট পর্যন্ত". OEP sheet: "2026, male ... cleaner 2,974", men 3,518 (to 16 December).

**S09 OK.** No saved transcript gives a live-in wage. Ranu and the GAATW woman give no figure, and Fatema says "আমি তো ওই দেশের টাকা কিছু চিনি না". The old wording was "nobody gives this year's pay". The new one is wider, and the transcripts support it.

**S10 OK.** YWyIXj3XV7s: "পুরান যারা মহিলা আছে ... বেশিরভাগ মানুষ কিন্তু ঘন্টা হিসাবে বাসা বাড়িতে কাজ করে ... তিন ঘন্টা যদি চার ডলার করে হয়". It is told as his view, with US$4 as his example (April 2024).

**S11 OK.** It is a label for the sum. Both men give US$350. The free room is the sum's stated assumption.

**S12 ERROR.** Ranu checks. At 3:28 she says "দুই মিনিট কথা বলতেছে, বেশি কথা বলতে দেয় না", and at 3:39 "এই ফোন দিয়া কখন বাংলাদেশে কল দিবা না".
- Problem: "the woman in the GAATW film, who could not phone from Lebanon" is wrong as stated. At 1:24 she says she did phone from Lebanon, to the Bangladeshi who had placed her: "ওকে বলছি ফোনের মাধ্যমে আমি বলছিলাম আমার বেতন দেয় না". That call led to the beating (1:42). Her "না" at 4:16 answers whether she could have called the helpline, since she had no number until the OKUP session at home (4:08). She still fits "could not phone for help freely", so the count of 2 holds, but the description is wrong.
- Fix: "... and the woman in the GAATW film, who had no helpline number until she came home, and whose one call, to the Bangladeshi who had placed her, brought a beating [VL0013, VL0004, VL0001, VL0002]."

**S13 OK.** At 1:16 Fatema herself says "যদি আমি বেতনের কথা কইতাম ... তাইলে আমার মারতো". The reporter says at 0:30: "চুরির মিথ্যে অভিযোগ আর যৌন হয়রানির প্রতিবাদ করায় তিন তলা থেকে ফেলে দেওয়া হয়". The sentence attributes it right. An optional addition from VL0010 would be the months in bed with a broken arm, legs and spine.

**S14 MINOR.** lOgYcTJI6qo 2:47: "সবকিছু বিক্রি কইরা ছোট ছোট চারটা বাচ্চা থিয়া গেছি"; 3:21: "১৬ বছর". The facts check.
- Problem: the cited fact VL0006 also says she left four small children to go, and the sentence drops it. It is a true detail, and it bears on the decision.
- Fix: "She had sold everything and left four small children to go, and back home her husband and 16-year-old son were working off the debt [VL0006]."

**S15 OK.** 1:24: she told him "আমার বেতন দেয় না ছয় মাস হইছে". 1:42: "হাত বাইন্ধা ... পিটাইছে". 1:56 and 2:19: handed to the police, seven months in jail. 2:24: "এক পয়সাও দেয় নাই". The transcript's timeline (went "a year ago", yet 6 + 7 months) is noted in claims.csv.
