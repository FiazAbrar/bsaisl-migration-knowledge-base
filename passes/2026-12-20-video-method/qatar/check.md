# Check: Qatar video-method rewrite (countries/qatar/doc.md)

10 OK, 5 MINOR, 0 ERROR. Error rate = 0/15 = 0%. Outside the sample: 1 ERROR in the sentence after S12, 1 true detail lost from doc-before, and the Johirul identity question (see the end).

How I checked: sample from `_gulf5/sample.py qatar` (65 changed or new sentences, 8 with counts). For each item I read the cited facts.csv rows, the claims.csv rows (person, kind, gain, seller evidence, counts), the transcript at the cited second, and the same place in doc-before.md. I ran `tools/video_counts.py --list` for qa-room, qa-told, qa-told-bd, qa-pay, qa-keep and jobs-qa-told. All transcripts needed were there (B0HP0wYs0GI is in global/jobs/sources/).

## Items

**S01 MINOR** (line 206, qa-room = 3). The count is right: arun-sah (QN001), russell (Q0151, `saw`), sunil-sharma (Q0241). No other camp-room video turned up in claims.csv. The dates are right (20230114 to 20260920).
- Problem: "all three company camps" is shown only for Arun Sah (title "My company accommodation in Doha"). Russell walks into a stranger's room ("আমি যেহেতু আরেকজনের রুমে আসছি") in a camp he *presents* as where company-visa workers live ("আপনারা যদি কোম্পানির ভিসায় আসেন, আপনাদের এরকম লেবার ক্যাম্পে থাকতে হবে"). He names no company. Sunil Sharma never says whose camp it is (0:51 "ये जो कैंप है वो कतर का इंडस्ट्रियल एरिया में है").
- Fix: "We found 3 men on video who showed rooms in Qatar labour camps between January 2023 and September 2026: Arun Sah's company housing, a camp that Russell presented as housing for company-visa workers, and the camp where Sunil Sharma lives."

**S02 MINOR** (line 209). The figure is right for the three rooms filmed: 4 (Arun), 4 and 6 (Russell), 4 (Sunil).
- Problem: in the same video, outside a camp by the highway where mostly Talabat riders live, Russell says "একটা রুমের মধ্যে দুইজন কি তিনজন থাকে। মোস্টলি দুইজন থাকে" (two or three to a room, mostly two; screen about 2:40 to 3:00). This answers the very question in the Need to know, and the sentence drops it.
- Fix (needs a new fact from yt-PGX0_xiqvFo.md): "The three camps filmed inside had four to six; outside another camp in the Industrial Area, where mostly delivery riders live, Russell said two or three share a room, mostly two (May 2025)."

**S03 OK.** No count includes a `heard` or `opinion` row. The presenters' lines in the section are attributed.

**S04 OK.** I checked every Bangladeshi in qa-told for an own wage. The house driver's "1500, 1800" (B0HP0wYs0GI 4:05–4:10) is a hypothetical ("if I took a fixed job in this house"). Shakil gives guards' pay, not his own. Selim, Jharna, Shipa, Billal, the Channel 24 worker and the maker of Infory give no own monthly wage. The rider's per-order count is C0507 (`own`).

**S05 OK.** ZkLKYrITWlE 0:00: "আপনার কাজের দায়িত্ব কিন্তু আমরা নিচ্ছি না". The description gives Badda Link Road/Gulshan-1 and "Migratory Services (RL-1871)". That licence could be added; nothing is wrong.

**S06 MINOR.** upSiN58nP6g 2:28 and 3:41–3:50 match. Three problems:
- The list of areas is dropped: "দোহা জেদিদ, ফিরোজ আব্দুল আজিজ, নাজমা, সানাইয়া".
- So is the mechanism he gives at 2:11–2:23: he works for a company in a garden, and when it hires, "আমার পরিচিত যারা আছে, আমি তাদেরকে তো এখানে নিয়ে আসমু" (he brings in men he knows).
- The seller label is open: see "Johirul" below. If he is the house driver, this becomes an ERROR (a seller label missing where evidence is saved).
- Fix: "Johirul, a Bangladeshi who works for a company in a garden in Qatar and brings in men he knows when it hires, says jobs go through people you know [YT0042] and thousands of Bangladeshis walk about without work in Doha Jadeed, Fereej Abdel Aziz, Najma and Sanaiya (Johirul Network, July 2026) [YT0043]." Add the seller clause if the alias is accepted.

**S07 OK.** W2O7vfKGFSE 4:14–4:22: "এমনও লোক আমি পাইছি, যাওয়ার পরে তিন চার মাস ... হয়তো ১৫ দিন কাজ করছে কনস্ট্রাকশন সেক্টরে ... চলে আসতে হইছে ফেরত". Rakib Khan's seller label stands earlier in the same section.

**S08 OK.** upSiN58nP6g 2:33–2:53 matches.

**S09 OK.** The going rates (Raihan, K Danger2) are `opinion` and the car washer is `heard` (retold), which is what the lead-in says.

**S10 MINOR.** 3:12–3:45 matches: 8 hours when work is slow, two hours' overtime, "২৫০ ২৯০".
- Problem: at 3:26 he also says "তারা ১০ ঘন্টা ১২ ঘন্টার ডিউটি করায়" (they make you do 10- or 12-hour duties).
- Fix: "10 a day when there is work, sometimes 12, two of them overtime [YT0064] ..."

**S11 OK.** Bmce8ZrqHg0: "basic 1200 ... do ghanta over time". The worker gives his name ("Samju Nepali"; the title says "Raju Nepale"), so he could be named.

**S12 OK.** The sentence itself is right. The next sentence is wrong (see "Outside the sample").

**S13 OK.** 6dRNspCkC-o 0:22–0:36 and k2tNrVL8A4o 1:19–1:33 and 0:34/0:46 match. Infory adds "অলরেডি এরকম অনেকেই আবেদন করছে, তাদের রিজেক্ট আসছে" (1:33), which could be added.

**S14 OK.** 0uPpreS0aUo 1:52 for the seller evidence, and 8:01: "কপিলকে না জানিয়ে করার কারণে এখন ব্লাক হুরুপের নিচে আছে".

**S15 MINOR.** wyjRX2JWkNg 0:05 "আমি হানিফ"; 1:57–2:03 "সিআইডিতে গিয়ে সিআইডির মধ্যেই ... রেসিডেন্সের পাবলিক প্রসিডিউশন".
- Problem: the speaker's name and the building are dropped.
- Fix: "Hanif, who makes the channel Probashi media Bangla in Qatar, said in March 2022 that the residence prosecution has a counter inside the CID (CEID) building: go there at once and explain [YT0079]."

## Outside the sample

**ERROR, line 415.** "Both who said how they got their job came without an agent or broker" is wrong.
- The Nepali metro cleaner (Bmce8ZrqHg0, after 1:04, before 2:38) says "agent to paisa deta hi hai ... agent thoda zyaada leta hai" (the agent takes money, and a bit more).
- Shipa Ahmed (7HXeZhF-HiY 1:21–1:42) went through a man in Purana Paltan who "আরও দুই তিনবার আমাকে পাঠাইছে" (had sent her abroad two or three times before).
- Fix: "Three said how they got their job. Madan heard of the vacancy from his wife, who worked at a manpower office in Nepal [VQ0013], and Sahabuddin's uncle, who supplied the shop's owner, asked for him; the owner paid for the visa and Sahabuddin paid only his ticket [YT0088, YT0075]. The Nepali metro cleaner came through an agent in Nepal who, he says, takes a bit more than he should (May 2023) [new fact]."

Not lost, but missing. Shipa's agent promised her Qatar again and sent her to Riyadh instead (2:43–4:55). That is a Qatar bait-and-switch case. The Qatar doc doesn't use it.

## True details lost from doc-before (counted apart from the 15)

I compared the whole of doc-before's "What people who went say", the Background guard and cleaner pay lines and the camp-room lines with the new doc. Almost all of the roughly 53 removed sentences reappear reworded, usually with more detail.
- Dropped on purpose and correctly: our own guesses (the payback table, the free-visa QR 750 and QR 250 sums, "We think").
- Dropped as meta: "20 videos by 12 makers".

One true detail is lost:
1. Old: "The law allows 10 hours at most, overtime included [L0027], so the car washer works too long for the lowest legal wage." The new text keeps the 12-hour point but drops the fact that his QR 1,000 is the legal minimum. Fix: "The car washer's 12-hour shift is more than the 10 hours the law allows, overtime included [L0027], and his QR 1,000 is only the minimum basic wage [L0074]."

## Johirul (2026) and the house driver on his channel (2025): one person?

Most likely yes, but the transcripts don't prove it. The 2025 video never gives a name, and there is no screen description.

For:
- Same channel.
- Both are the channel's own first-person maker, making videos because viewers asked: 2025 "আমাকে অনেকেই এই প্রশ্ন করেন একটা ভিডিও দেওয়ার জন্য"; 2026 "একটা ভিডিও চাইছিলেন কয়েকজন ভাই".
- Same opening: "আসসালামু আলাইকুম কেমন আছেন সবাই? আশা করি প্রত্যেকে ভালো আছেন".
- In 2025 he says he is a house driver "for now" ("আপাতত জন্য আমিও হাউস ড্রাইভিং করতেছি", 1:31). In 2026 he works for a company in a garden.
- Both videos explain a visa passing through several "hands", each taking a cut (2025 6:23; 2026 GZ8X8jrimrI 0:53–1:22).
- In 2026 he still brings acquaintances into his company (2:20).

Recommendation:
- Alias johirul-network-presenter-2026 to johirul-house-driver-qatar. qa-told stays 15, because the driver is already counted.
- Name him once in "Who told their own case".
- Label his free-visa lines: "who said in August 2025 that he passes on house-driver visas himself, 'those like me who do this dalali', and may take no money (B0HP0wYs0GI 5:41)".
