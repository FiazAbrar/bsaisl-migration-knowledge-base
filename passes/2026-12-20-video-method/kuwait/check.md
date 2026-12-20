# Check: Kuwait video-method rewrite (countries/kuwait/doc.md)

11 OK, 3 MINOR, 1 ERROR. Error rate = 1/15 = 7%. True details lost from doc-before.md (counted separately): 3.

Sample: `python3 passes/2026-12-20-video-method/_gulf5/sample.py kuwait` (82 changed or new sentences, 12 with counts; 15 drawn). Each item was read against the cited facts.csv rows, the claims.csv rows and the Bangla transcript at the cited second, and compared with doc-before.md. Counts were listed with `tools/video_counts.py --list`. Every transcript needed was there. No paid API.

## Items

**S01 MINOR** (line 163). Ismail, LeesMO3Yy0c 0:24 "2024 saler majamajhi", 0:33 "pray 10-15 din ... kaj pai nai". Right, but the reason he gives is gone, and it changes what the sentence tells a newcomer: 0:45 "mashike majamajhi ami esechilam, sejonno amake kompaniye kal de nai", 0:50 "ek tarikhe amake duty diye thake" (he came mid-month, and the company starts duty on the 1st).
Fix: "He sat 10 to 15 days without work when he arrived in mid-2024, because he came mid-month and his company starts new men on the 1st [WK0027]." (Add the 0:45 quote to WK0027 or as a new fact.)

**S02 OK** (line 222, `kw-told` 17). I checked the 17 ids against the transcripts. 11 + 1 + 5 = 17. People with `own` rows left out: the 2019 Marafie and 2022 school-cleaner strikers (outside 2023 to 2026), the KUWAIT INfORMATION driver (a how-to on fines, not a story of his work; driving goes to the Jobs guide), the man found medically unfit (never went), and Monzur Hossain Bhuiyan (a businessman). Leaving them out is right.

**S03 OK** (line 228, `jobs-kwc-told` 11). Four channels (Probashi Bangla Vlog, BD Jahangir Vlog, Monir Mirza Eid, NK Ismail Vlogs), filmed June 2024 to November 2026. Rahmat Ali is a doctor's messenger on a cleaning-company visa, and the list says so.

**S04 ERROR** (line 238, `jobs-kwc-pay` 8). Riyad also gave his own pay. iqerLe4-DSg 2:06–2:08: "B: সেম। A: সেম বেতন। B: ... বেতন বেতন সেম সেম", the same as Alamin's KD 75 at 0:30. It is the same video and the same company (Abdul Hamid), and they came together (2:01). claims.csv has no pay row for him (KV001 to KV003 are cost, sent home and earning back).
Fix: add a Riyad pay row (iqerLe4-DSg, 128 s, own, `jobs-kwc-pay`) to both claims tables, since the id is shared with the Jobs guide. Line 238: "**Pay:** 9 of the 11 gave their own pay. It was KD 75 for 7 of them: Alamin, Riyad (the same as Alamin, he says), Rahmat Ali, Abdul Hakim, Sohel Rana and two of the newcomers [VK0004, <new Riyad fact>, YT0045, VK0005, WK0002, YT0107, YT0024]."

**S05 OK** (line 239). OjvF0RLPM9s 0:31 "৭৫ টাকা", 1:26 "৩ মাস হইছে, ৩৯ টাকা বেতন দিছিল"; Gafargaon 2:06 "৭৫ টাকা আর তিন মাসের মধ্যে ৩৬ টাকা". (On the sentence before it, see Lost, item 3.)

**S06 OK** (line 241). 4:57 "আমার আব্বু আছিল এই দেশে, বড় ভাই আছে অলরেডি"; 5:05 "ভাইয়া বলছিল যে ভাই দেখ আমাদের কোম্পানিটা ভালো না"; 5:10, a broker in Dhaka.

**S07 OK** (line 242, `kw-cleaners-sent` 4). Hakim 12kDui-a7Ms 1:30 "20,000 ... কষ্ট হয়ে যায়"; Riyad 2:17 "২০০০০", 2:20 "আড়াই লাখ"; Sarail vyXp_jRGQqQ 2:56 "৩০ হাজার টাকা টাকা পাঠাই"; Ismail 1:45–1:50. Nobody else among the 11 says what he sends.

**S08 OK** (line 243, `kw-cleaners-years` 3). Hakim 1:57 "কমসে কম দুই বছর", tips at 1:47; Riyad 2:25–2:26 "আরো দুই বছর বা তিন বছর". Sohel Rana, FPuqqwT2Td0 5:07 "তিন বছরে মনে হয় না উঠবে", 5:10 "না। চার বছর লাগবে।" The line has no speaker label and runs into the host's next words, but "না। চার বছর লাগবে" answers the host's question, so "he said" holds.

**S09 OK** (line 247). PXZ1twE__8I 0:09 Nipa, Dinajpur Sadar; 0:17 a year and a half; 1:18 "আমার বেতনও ৭৫ দিনার"; 1:27 "গত দেড় বছরে কিছুই করতে পারিনি".

**S10 OK** (line 251). vA41y4jfM0k 2:03 "মিস্টার মনজুর হোসেন ভুইয়া"; 2:23, 34 years; 7:05–7:16, the chain. He is told as saying it, not as having seen it, which fits the `opinion` kind.

**S11 MINOR** (line 267). 4a7BsFO2j3M 3:13: "150 থেকে 200 প্লাস হতে পারে" (150 to 200-plus for 12 hours, and 250 to 300 for someone who knows the work).
Fix: "- electrician, new: up to KD 150; KD 150 to 200 or more, and KD 250 to 300 for one who knows the work [YT0116];"

**S12 OK** (line 290). zTeMfThCSWw 2:30 "দুই বছরে প্রায় ... 900 দিনার, 1000 দিনার"; 3:29–3:33 "60,000 ... 15 থেকে 18 হাজার টাকা রাইখা"; 0:45 "আমি নিজে না তুলিয়া আবার আকামা বানাইছি".

**S13 MINOR** (line 301). Two problems. Only two of the four newcomers gave KD 39 and KD 36; "the newcomers" reads as all four. And the reason for Ismail's wait is missing (see S01).
Fix: "Ismail sat 10 to 15 days without work when he arrived mid-month [WK0027], and two of the newcomers of November 2025 had been paid KD 39 and KD 36 in three months [YT0021, YT0024]."
Side note, outside the sample: the sentence before it (VK0008) gives both halves to the presenter. At 12kDui-a7Ms 4:36 the presenter says "আমি সবসময় আমার ভিডিওতে ... বলি ... এক দেড় মাসের জন্য হাতে খরচ". The 4:43 reply ("তবে ... কেউ নাই, দালালের মাধ্যমে আসতেছেন, তাহলে বাধ্যতামূলক") follows the same pattern as 7:47→7:55, where Abdul Hakim answers the presenter's tip. So the "must" is most likely Abdul Hakim's. The lines have no speaker labels. Suggested: "The presenter of BD Jahangir Vlog tells people to bring spending money for a month or a month and a half; answering him, Abdul Hakim says it is a must for someone coming through a broker with nobody close in Kuwait (August 2025) [VK0008]."

**S14 OK** (line 922). 1XXayvycewo 1:09 "The government charges zero Kuwaiti Dinar", 1:12 "Never pay any agent". L0317 quote: "sponsors have demanded around KD 50". Moving "free" into a Need to know follows hard line 2. AimGulf's seller label is in item 5 just above.

**S15 OK** (line 1783). WK0018 "তাদের বকেয়া বেতন পরিশোধ তারা করে দেন", WK0020 the strike, WK0021 "একবারই সব বেতন দিতে হবে" and then the deportation centre. The sentence replaces our own advice ("PAM and the Embassy the same day...") with the case. The advice still stands, sourced, in "If you might be deported" just below.

## Details lost from doc-before.md

I compared doc-before's "What people who went say" and the cleaner list under "What the job pays" with the new doc. All four cleaner cases under "What the job pays" survive, expanded. Most of the roughly 70 removed sentences were reworded into the person-by-person lists. The losses:

1. **The term akud hukuma (আকুদ হুকুমা) and who is on it.** Old: "**Cleaner on a government contract (akud hukuma, আকুদ হুকুমা):** a hospital cleaner and a doctor's messenger told Probashi Bangla Vlog in June 2024 they paid Tk 7 lakh". Now "Before you pay", item 1 (line 296), asks "Is it akud hukuma or ahli?" while the term is first explained only at line 887. Rahmat Ali says it himself (53jrTI-Q9i4 3:01 "আমরা তো আসছি আক্কো ধুকুমি"), and Sohel Rana does too (FPuqqwT2Td0 1:16 "আকুদ হুমা"). The hospital cleaners never say it, so the old label was too broad for them.
   Fix (line 232): "Rahmat Ali, a doctor's messenger on a government-contract (akud hukuma, আকুদ হুকুমা) cleaning-company visa"; on line 234: "Sohel Rana on a government contract (akud hukuma)". This needs a fact for Rahmat Ali at 3:01.
2. **The whole group had no residence card.** Old: "the group still had none after three months [YT0026]". New: "Sohan still had none". The presenter asks all four (6:21 "তিন মাসের উপরে হয়ে গেছে না আপনারা আসছেন?") and tells them all (6:31 "আকামাও পান নাই এখনও বের হয়েয়েন না").
   Fix (line 240): "**Residence card:** Sohan still had none more than three months after arriving, and Monir Mirza Eid spoke to all four as still without one [YT0026, VK0039]."
3. **The Gafargaon man was told KD 90.** Old: "one was promised KD 120 for eight hours, another KD 90". When asked if he was told the same as the first man, he says no: OjvF0RLPM9s 2:00–2:03 "না আমারে বলছে ... বলছিল ৯০ টাকা". Only later (5:10–5:21) does he say the broker said about KD 120 and that he then heard KD 90. The new text keeps only the second version and counts him among the 3 promised KD 120. His two accounts disagree and shouldn't be merged.
   Fix (line 239): "The one from Gafargaon first says he was told KD 90; later he says the broker in Dhaka spoke of about KD 120 and he then heard KD 90 [YT0024, VK0014, VK0015]." Keep `jobs-kwc-promised` at 3, but say "3 of the 4 newcomers say brokers spoke of about KD 120".

Removed for a reason, not counted: the earn-back table and "What decides it" (our own sums and conclusion), "Carry food money for three months, about KD 90" (our own advice, replaced by the presenter's month to a month and a half), "So if you aren't paid: PAM and the Embassy the same day..." (still stands, sourced, in the deportation steps), and "The permit is free" (now a Need to know, per hard line 2). Old "who may be selling" for Tushar Mia 16 became a description of what he says ("asks people who want to come to contact him", KV037 0:47). That shows the seller sign plainly and loses nothing.
