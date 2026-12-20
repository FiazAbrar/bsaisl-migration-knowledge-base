Checked 80 sentences: OK 73, MINOR 5, ERROR 2.

Scope: every added (+) sentence in /tmp/odcheck/fix-P5.patch (Romania point 6, Serbia, North Macedonia, Croatia), checked against facts.csv and the transcript at the fact's second. Counts: `python3 tools/video_counts.py --list od-rs` gives 5 (Farhad Mia, Hossain Mumin, Rajshahi rider, Shariful Islam, Taisir), which matches "Five men"; the full run gives "All 301 count phrases match." Cross-references to "How to work it out for yourself" (global/jobs/doc.md:783), "Delivery riders: which countries, and what it costs" (jobs:485) and "Irregular routes, and where an irregular stay ends" (countries/italy/doc.md:218) all exist.

Changes checked against the transcripts and found OK:
- Glovo riders "in Serbia", not "in Belgrade": the transcript (yt-PG10Ojxz9NU) never names Belgrade.
- "a big company in Bitola" (yt-60UNPlreDfY 4:19-4:33 "অনেক বড় কোম্পানি"): no line anywhere supports the old "direct employer".
- Shakib "gives no source": at 2:34 he says only "আপনারা সবাই জানেন".
- KC0016: at 2:04, "আমাদের অফিস ছাড়া কেউ দেয়ও না".
- KC0017: at 0:40, "আসার পর থেকেই".
- KC0018: at 9:18-9:33, the same 925 Door company and "ওর অনেক পরে কাজে জয়েন করি".
- KC0020: at 0:30, "৯৯% সাপ্লাইর ভিসা".
- Saju and the Serbia BD page admin are two different men (uZ6 0:00).
- Shahidul's "or no steady work" (VJHV 1:00 "কাজের কোনো ঠিক ঠিকানা নাই").
- The Croatia rider moved on to Spain after two months (1-cVV9SAf4I 0:38-0:49).
- The Probashi TV interviewer gave the advice to Lutfor (pnUv 3:57-4:04).

Removed lines: dropping the own sums, the "our guess" figures, "What decides it" and the uncited "Going on without a visa is illegal, and people die on the way" loses nothing true that is cited. The Italy section it now points to covers that ground.

## ERROR 1: the EUR 300 is given as fact, but it is a complaint passed on to Saju (Serbia "What goes into the sum", Price)

Evidence: yt-L5z_HnmqAqI 2:43-2:57: "উনি সার্ভিয়াতে আসার পর কাজ দেওয়ার কথা বলে উনার কাছ থেকে 300 ইউরো এজেন্ট নিছে ... এরকম অভিযোগ পাওয়া গেছে". claims.csv C0601 has kind `heard`, doubt "a complaint passed on to him". The new sentence states it as fact with no speaker. The doc's own "What people pay" paragraph tells it correctly ("as a complaint that reached him").
In the same line (MINOR 1), "another video maker" drops who he is. BQ0010 is the man in Cyprus who runs Shakib Everything (C0617 `heard`, lives in Cyprus, not in Serbia).

OLD:
- **Price:** Tk 12 to 13 lakh, says Saju, who works there [BQ0029]; Tk 14 or 15 lakh, says another video maker, for people who then find no work [BQ0010]. An agent there took EUR 300 from one man for giving him work [BQ0030].

NEW:
- **Price:** Tk 12 to 13 lakh, says Saju, who works there [BQ0029]; Tk 14 or 15 lakh, says the man in Cyprus who runs Shakib Everything, for people who then find no work [BQ0010]. A complaint that reached Saju says an agent in Serbia took EUR 300 from a man from his area for giving him work [BQ0030].

## ERROR 2: the warehouse paragraph keeps our own sum and an uncited rate (Serbia pay, warehouse worker)

Evidence: "At 12 paid hours for 26 days that is about EUR 1,070 a month (our sum)" is an estimate of our own, which the fix removed everywhere else. "117 dinars to a euro" has no source in facts.csv (grep finds no dinar rate), and the [BQ0042] next to it now makes it look sourced. The video gives the inputs itself, so the sum isn't needed. yt-4iTCITd54Ro 3:13: "12 ঘন্টা যদি কাজ করে মাসে এখানে 28 দিন কাজ করেন আপনাদের 28 দিন 26 দিন এরকম যতদিনই কাজ করে ঘন্টায় 450 400 টাকা দেওয়া হয়". The transcript has no speaker labels; in context this is the host Saju explaining after Farhad's answer at 3:02. At 2:33 the shift is "12:00 ঘন্টা 12:30 ঘন্টা ডিউটি".
The rate sentence is MINOR 2 (uncited rate); the sum sentence is the ERROR.

OLD:
He is paid 400 dinars an hour, about EUR 3.40 at our own rate of 117 dinars to a euro [BQ0042]. The shift is from 8 am to 8.30 pm [BQ0041]. At 12 paid hours for 26 days that is about EUR 1,070 a month (our sum).

NEW:
He is paid 400 dinars an hour [BQ0042]. The shift is from 8 am to 8.30 pm [BQ0041]. Saju, who films there, says people there work 12 hours a day, 26 to 28 days a month, at 400 to 450 dinars an hour [new fact].

Facts change: add a fact, for example "Saju (Saju in Europe), April 2025: at the Chinese sofa factory in Serbia people work 12 hours a day, 26 to 28 days a month, paid 400 to 450 dinars an hour". Quote "মাসে এখানে 28 দিন কাজ করেন আপনাদের 28 দিন 26 দিন এরকম যতদিনই কাজ করে ঘন্টায় 450 400 টাকা দেওয়া হয়", yt-4iTCITd54Ro.md, t=193s, page_date 2025-04-27. Add a claims.csv row: person saju-serbia-factory (speaker unlabelled, most likely the host), kind `saw`, gain none. If a euro figure is wanted, cite an official RSD rate (National Bank of Serbia) as a fact first.

## MINOR 3: the two-to-three-month wait has no speaker (Serbia "What goes into the sum", Wait)

Evidence: BQ0028 is Saju's opinion (C0598 `opinion`, "no case named"), L5z 0:50. Without a speaker it reads as a fact.

OLD:
- **Wait:** Taisir got work one month after he came [BQ0039]; some wait two or three months [BQ0028].

NEW:
- **Wait:** Taisir got work one month after he came [BQ0039]; some wait two or three months, says Saju, without naming a case [BQ0028].

## MINOR 4: the food figure has no speaker (North Macedonia "What goes into the sum", Food)

Evidence: BQ0092 is an estimate by the Dream Europe lifestyle presenter (C0467 `opinion`, "not clear he lives there", "as far as I know"). The "Food and room" line in the doc says so; the list line dropped it.

OLD:
- **Food, if you pay it:** EUR 100 to 150 a month in Skopje [BQ0092].

NEW:
- **Food, if you pay it:** EUR 100 to 150 a month in Skopje, says a video maker who doesn't say he lives there [BQ0092].

## MINOR 5: hand counts in "When work starts" are not in counts.tsv

Evidence: "four started within about a month" and "That is five accounts, counting each group as one, on three channels" are counts of people on video built from own and saw rows. METHOD-videos.md says such counts come from code. counts.tsv has no phrase for them; only od-rs covers this section. The numbers are right by hand: Taisir, the Glovo group, Hossain Mumin and the welders group, plus Shariful, on Guru Europe Diary, Mr.serbian vlogs and AM Official Boys. But the Glovo group (C0572) and the welders (VD0031, no claim row) would need `counts` tags. The text is fine as it stands.

OLD (unchanged text; needs tagging only):
That is five accounts, counting each group as one, on three channels.

NEW: same text. Tag C0554 (Taisir), C0572 (Glovo group), C1251 (Hossain Mumin) and a new row for VD0031 (welders, `saw`, person shariful-guru-serbia-2025's group) as od-rs-start, and C1250 (Shariful) too. Add `od-rs-start	global/other-destinations/doc.md	That is {w} accounts, counting each group as one` to counts.tsv. If you want "four" counted as well, use a second id for the four who gave a wait.

## Claims changes (process only, no doc text)

- KC0016 and KC0020 are cited in doc.md but have no row in claims.csv (`grep "fact KC0016\|fact KC0020"` finds nothing). Add rows:
  - KC0016: rtv-report, kind `saw`. It reports the BMET officer; C0588 already covers this in substance.
  - KC0020: saju-serbia-factory, kind `opinion`, gain none, doubt "no count".
- The Serbia BD page admin has two person ids: serbiabd-page-admin (C0604, C0605) and saju-serbia-page-admin (C0988). Neither is in people-aliases.csv. Add an alias. It doesn't affect any count, since all their rows are `opinion`.
