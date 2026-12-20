# Full check: United States video-method rewrite (countries/united-states/doc.md)

Checked: all 50 changed or new sentences in /tmp/fc/united-states.tsv (doc lines 114 to 169 and 405 to 407), each against its cited facts.csv rows, the claims.csv rows and the transcript in `countries/united-states/sources/yt-*.md`, with the area diffed against `doc-before.md`. Counts rechecked with `tools/video_counts.py --list`: `us-students` 4 (Dipro, Nafiz, Sayem, Zayn) and `us-visitors` 2 (Helen, Shamim). Every person in both belongs. No paid API.

Before the fixes: 45 sentences OK, 5 sentences with errors (9 errors in all). Error rate 5/50 = 10% by sentence. After the fixes: 0 known errors.

## Errors by type

| Type | Errors |
|---|---|
| Count (wrong number of people) | 1 |
| Wrong person | 0 |
| Stronger than source | 4 |
| Seller label | 0 |
| Year or figure | 2 |
| True detail lost | 0 (the officer count also lost "police officers", see 2) |
| Citation | 2 |

## Each error and its fix

1. **L114, citation.** Zayn was counted as a student telling his own case, but the citation was YT0021, a rule he heard (`heard`). Added FC0001 (76lrW6RmH3A: "আই এম অ্যাকচুয়ালি ওয়ান অফ দেম যারা কিনা রিগ্রেট করতেছে", he is already there as an international student and regrets coming) and cited it in place of YT0021. claims US0096 now points to FC0001.
2. **L114, count.** "a Bangladeshi officer in the New York police". Two officers tell their own case in 5x_VDHa8ipg: one has about five and a half years in the job (1:30), and the presenter's friend from Naogaon got in by following older Bangladeshi officers (5:45 to 6:21). The old text had "police officers". Now "two Bangladeshi officers ... one about five and a half years in the job, the other in by following older Bangladeshi officers [WV0039, FC0002]". claims US0006 now has its own person id (nyc-police-officer-naogaon). Neither officer is in a code count.
3. **L114, stronger than source.** "two businessmen from Comilla". Only Helen says he has a business (Goripur, 0:50). Shamim never says what he does. Now "two men from Comilla". counts.tsv phrase updated, and the WV0008 claim text too.
4. **L132 s1, stronger than source.** Same "Two businessmen". Now "Two men from Comilla, Anisur Rahman Helen, who has a business in Goripur, and Shahidul Rahman Shamim" [FC0005].
5. **L132 s1, year.** "got US visit visas in 2023". The video never says when the visas were issued. It only shows the two men in New York on them in April 2023 (upload 28 April 2023). Now "...; they were in New York on them in April 2023". `when` in claims is now "by April 2023" (US0029 to US0033, US0097, US0098).
6. **L132 s6, citation.** "before the bond began for Bangladeshis in January 2026 [OU0001]". OU0001 gives no start date. Now cited to OU0022 (State Department list: "Bangladesh (January 21, 2026)").
7. **L159 s4, stronger than source (contradicted by its own citation).** "so a student whose family can't cover the fees has no legal way to make up the gap [OU0067]". OU0067 says off-campus work is open after a full academic year for an economic hardship, with the school official's recommendation and a USCIS work permit. So there is a legal way. Now: "A student may work off campus only after a full academic year, for an economic hardship, with the school's recommendation and a USCIS work permit (see Can you work?) [OU0067]."
8. **L166, stronger than source.** "one of the businessmen from Comilla". Now "one of the two men from Comilla".
9. **L166, year.** "who got visit visas with no agent in 2023". The year is dropped. The bracket keeps "(Ruhul Khan USA, April 2023)".

## MINOR (wording or precision, fixed, not counted as errors)

- L137: "can apply" became "can usually apply", which is his "সাধারণত" (7:08) and matches L159.
- L155: Dipro gives the teaching-assistant pay first as USD 2,000 to 3,000 and later as "দুই আড়াই হাজার". Both are now given [FC0004].
- L159 s2: "the police officer" became "one of the police officers", since there are now two. (The 7:08 speaker isn't labelled in the transcript.)
- L159 s3: "as Dipro Prattoy's teaching post did" became "...did for a semester".
- L407: the HR call is in the transcript (2:47) but not in YT0032's quote. Added FC0003 and cited it.

## Checked and left as is

- L130 family case: 2006 petition, 18 years, elder brother a TLC driver who owns his house, 27 March 2024 interview, the counter checks, the officer keeping the passports and asking for a joint sponsor (6:15 to 6:17), and the adviser's "passport request" 15 days after the upload (7:12). All check. The seller label (C M Aminul Bahar, his own channel, "আমাদের মাধ্যমে কিভাবে সার্ভিস নিয়েছে") is there. USD 325 (5:05) follows an "আচ্ছা" from the unlabelled questioner, so "the adviser puts it at" is the likely reading.
- L126 K Danger2: his own sums (2,000-plus dollars left, "2.5 lokkho") and his wish to go himself. Both check.
- L128 and L405 Moin Chowdhury: "অধিকাংশ ক্ষেত্রে আমরা যে অভিযোগগুলা পাই ... 20 লাখ টাকা দেওয়ার পরে ... যোগাযোগ নাই" (1:52). No paid offer is in the video, so there is no seller label.
- L136 Asraful (41 USD, "মিনিমাম আমাদের ৩০ ডলার", 10 of 20 in tips, 15 to 16 hours, waiting lists, accounts a year to a year and a half old), L148 and L151 Sayem, L153 and L169 Nafiz, L155 Dipro (12 USD early 2022, 18 USD January to April 2023, master's from June 2023, offer in November, over 60 USD), L161 Noakhali group (Sonaimuri, four months, Tk 35 lakh to the broker and travel, double at home, can't marry at 35 or 40) and the Bangladesh Bulletin Tk 30 to 80 lakh: all check.

## Runs

`build.py` OK. `video_counts.py`: all 290 count phrases match. `facts.py cited doc.md`: no MISSING. Built PDF deleted. Fact prefix used: FC (FC0001 to FC0005). people-aliases.csv was not touched.
