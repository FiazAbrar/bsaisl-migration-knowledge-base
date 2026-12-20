# Full check: Sending money home (global/money/doc.md)

## How I checked

Every sentence in `/tmp/fullcheck/money.txt`: the 62 new or changed sentences of doc.md, with the 47 gone sentences of doc-before.md for comparison. For each sentence I looked up the cited facts in global/money/facts.csv and the matching rows in money/claims.csv (person, kind, gain, seller evidence, counts). Then I read the transcript passage at the cited second in global/money/sources/yt-*.md (and YouTube's captions where a name or number was in doubt). I listed the three counts with `python3 tools/video_counts.py --list` (mn-lost-at-home 4, mn-lost-bank 2, mn-comments-well 2) and checked each person against the quotes. I also checked each passage against the gone sentences for any lost who, where, when or seller label. No paid API. No subagents. Every transcript I needed was there.

## Result

- Sentences checked: 62
- OK: 53
- MINOR: 9
- ERROR: 0

MINORs by type: stronger than source 4 (lines 17, 171, 453, 457 reporters), person 2 (the name Hafiz/Abir, lines 73 and 458, counted once; Sohel's manager, 459), other wording 3 (162 village, 473 "runs the channel", 476 "relative"). No count, kind, seller, year or lost-detail errors.

Counts: all three hold. mn-lost-at-home = Mosharraf (mn014), Abir/Hafiz (mn018), Sohel (mn062), Alim (mn022), all `own`. mn-lost-bank = Mosharraf (MV0020, 2:20 "সব কোনো টাকা ব্যাংকের মাধ্যমে চ্যানেল পাঠাইছি") and Alim (14:31 "তার একাউন্টে পাঠাইছি", 14:42 bank statements for Tk 95 lakh). mn-comments-well = the two `own` comments in yt-comments-house-money.md (about 2026-11 and 2026-10).

Sellers: Abdullah Al Noman (sells quail chicks, MV0030 at 3:54) is named as seller where his story is used (line 56). The lawyer (`contact`) is said to ask viewers to contact him. Rifatul Islam is named as PKB staff. No other seller.

Years: every story year fits. The electrician went in 2002 (10:18), came home first after four years (16:02), stayed about 20 years (21:13 "প্রায় 20 বছর"). Abir/Hafiz: 2009 to 2013 (5:26), father's stroke 2011 (1:12). Sohel: Korea 2008 (1:29), farm 2019 (2:33), loss to December 2025 (3:06), land 2010-11 (25:29). Mosharraf: "গত ৩১ জুলাই" in an October 2026 report, so 2026.

## MINOR items and fixes

**Line 17, the electrician's loan (MINOR, stronger than source).** At 10:18 he says "বিভিন্ন জায়গায় কিছু লাভের পর টাকা নিল। তারপরে কিস্তির টাকা নিল" (borrowed at interest from several places, then an instalment loan). He doesn't name an NGO.
- Current: "borrowed the rest at interest and from an NGO [HM0013]"
- New: "borrowed the rest at interest and as an instalment loan [HM0013]". HM0013's claim text has the same change.

**Lines 73 and 458, the name Hafiz (MINOR, person).** Our transcript has the host say "হাফিজ ভাই" at 0:55. YouTube's captions hear "আবিজ ভাই", and the channel's own title says "আবিরের কষ্টের গল্প" (Abir's story). The name is uncertain, and the doc gave only one form.
- Current (73): "Hafiz lost what he had sent home..." New: "Hafiz (Abir in the video's title) lost what he had sent home..."
- Current (458): "**The shop manager.** Hafiz, who worked..." New: "**The shop manager.** Hafiz (Abir in the video's title), who worked..."
- MV0031's claim text now records all three readings. The coming-home pass uses "Hafiz" for the same man (hafiz-korea). It is not my guide, so I left it.

**Line 162, where the man is from (MINOR).** At 0:07 the presenter says "আমার পাশের এলাকার এক ভাই", and at 2:30 "আমার যেই পাশের গ্রামের যে ভাই": the next area or village, not his own. The old text had "the next village".
- Current: "from what the man, who comes from his own area, told him"
- New: "from what the man, who comes from the next village, told him"

**Line 171, why he put in more (MINOR, stronger than source).** At 3:04 to 3:45 the first SR 50 and SR 200 arrive. Then they tell him to grow his business, and "যেহেতু এইরকম করতেছে টাকার রেট ভালো দিতেছে ... লোভে পড়ে 6000 রিয়াল ইন করছে" (since it was working like this and giving a good rate ... out of greed he put in SR 6,000). The doc gave only the first reason.
- Current: "**The first small sums arrived.** That is what made him put in more [HM0035, HM0037]."
- New: "**The first small sums arrived.** That, and a better rate than the banks', made him put in more, the presenter says [HM0035, HM0036, HM0037]."

**Line 453, two of four through a bank (MINOR, stronger than source).** Mosharraf and Alim say they sent through banks. Abir/Hafiz and Sohel never say how they sent. "Had sent" suggested the other two didn't use a bank.
- Current: "Two of the four had sent it through a bank, and neither has it back"
- New: "Two of the four say they sent it through a bank, and neither has it back". Both phrases in money/counts.tsv were changed to match. video_counts.py passes.

**Line 457, reporters set upon (MINOR, stronger than source).** At 7:22: "স্থানীয় সাংবাদিকদের ওপর পরিবারের সদস্যরা চড়াও হন বলে অভিযোগ পাওয়া গেছে" (it is alleged that family members set on local reporters). The report gives it as a complaint it received, not as something it saw.
- Current: "family members set on them, Prothom News reports [MV0023]"
- New: "family members set on them, Prothom News says it was told [MV0023]"

**Line 459, Sohel's manager (MINOR, person).** At 5:21 he says "এইটা ম্যানেজারের দায়িত্ব ছিল খুলনা বাড়ি আশরাফুল নাম ... চরম মাপের একটা চোর", and at 5:30 "তার আগে আরো ছিল" (there were others before him). The current staff are good (5:38). So Ashraful was one manager, not the only one.
- Current: "and men he hired ran it; the manager was Ashraful, from Khulna [MV0012, MV0017]"
- New: "and men he hired ran it; one of its managers was Ashraful, from Khulna, whom he calls a thief [MV0012, MV0017]"

**Line 473, the lawyer's role (MINOR).** At 0:00 he says "বাংলাদেশ লিগ্যাল সাপোর্ট প্রোগ্রাম চ্যানেলের পক্ষ থেকে সবাইকে স্বাগতম। আমি আছি আপনাদের সাথে অ্যাডভোকেট মোহাম্মদ জাকির হোসেন". He presents the channel. Nothing shows that he runs it.
- Current: "who runs the channel Bangladesh Legal Support Program"
- New: "who presents the channel Bangladesh Legal Support Program"

**Line 476, "not through a relative" (MINOR).** He says don't pay "অন্য কোনো মাধ্যমে" (through any other channel), and "আপনারা যাকে টাকা দিবেন স্পেসিফিকলি তার ব্যাংক একাউন্টে". He doesn't name relatives.
- Current: "not through a relative, and keep every slip"
- New: "not through someone else, and keep every slip"

## Notes, not counted as errors

- Line 27: he says the Tk 12,000 is taken before the loan ("চাওয়ার আগেই তো নিয়া যাচ্ছে ১২ হাজার", 1:53). "Was asked" is the weaker reading, so it is fine.
- Line 31: "not the agency" is our gloss. It is true as far as the video goes: the bank took the borrower's signed acknowledgement (3:44).
- Line 457: the gold. The report's narration (5:00) says "নিজের কেনা ১৫ ভরি", and the man speaking for him (6:24) says "স্বর্ণের পরে স্বর্ণ পাঠাইছি". "Had sent home" is true to both.
- Line 175: the police officer's advice is not to give your phone's password to strangers. The PIN/OTP trick is the report's description of the fraud. "Never read out a code that comes by SMS" is a fair short form.
- Line 523: the description "a Bangladeshi in Saudi Arabia" rests on his other videos, used in the Saudi guide (SV0022, SV0027). This transcript doesn't say it.

## Runs

- `python3 tools/video_counts.py`: "All 290 count phrases match."
- `python3 ../../tools/facts.py cited doc.md` (from global/money): no MISSING.
