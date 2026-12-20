# Full check: Brunei video-method rewrite (countries/brunei/doc.md)

Sentences checked: 49 (every changed or new sentence against doc-before.md, from /tmp/fc/brunei.tsv: doc lines 244, 250, 252, 256-263, 265, 267-272, 319, 426, 521).

Each was read against the cited facts.csv rows, the claims.csv rows and the Bangla transcript in sources/yt-*.md (all eight transcripts were there), and the area was compared with doc-before.md. Counts were checked with `python3 tools/video_counts.py --list`.

## Result

Errors: 1 of 49 (2%) before the fix; 0 known after it.

| Type | Errors |
|---|---|
| Count | 1 |
| Wrong person | 0 |
| Stronger than source | 0 |
| Seller label | 0 |
| Year or figure | 0 |
| True detail lost | 0 |
| Citation | 0 |

MINOR (counted apart): 2.

## Error

**Count (line 252).** "We found 2 people on video who applied to BOESL for Brunei and said what happened next: Sumon Khan in 2024, and in 2026 an applicant cheated through a fake BOESL link." The second "person" is the group id boesl-victims. The Jamuna TV video (P1ODSobLxFs) has more than one victim speaking: one says the fraudsters took nine payments by auto debit (1:12), another that seven transactions took about Tk 11,050 (1:50); the dalal-scams claims also have "one says" and "another". So the count of 2 was wrong, and the victims never reached an interview anyway.
- Fix: "We found 1 person on video who applied to BOESL for Brunei and went to the interview: Sumon Khan, in 2024 [YT0023, YT0024]. Applicants cheated through a fake BOESL link in 2026, before any interview, spoke to Jamuna TV (Done to workers) [VY0011, FB0003]."
- claims.csv: bn-boesl tag taken off B0009, with a note why. counts.tsv phrase changed to "We found {n} person on video who applied to BOESL for Brunei and went to the interview". bn-boesl is now 1 (sumon-khan-brunei).
- New fact FB0003 (nine payments, 1:12).

## Minor

1. **Line 250, figure.** The Sherpur man says people say even BOESL migrants pay "৫ লাখ, ৬ লাখ" (4:58), then 5 lakh (5:14). The doc gave only "about Tk 5 lakh". Now "about Tk 5 or 6 lakh" [FB0001, YT0015]; claims.csv B0014 updated.
2. **Line 256, what the contact offer is.** Hasibur doesn't only ask viewers to contact him: he speaks to those who want to come and find no other way, says "ইনশাল্লাহ আমি চেষ্টা করব" (I will try) and gives his WhatsApp number (2:28-2:38). No price or paid offer, so claims.csv keeps gain `contact`, not `sells`. Now "He also tells viewers who want to come and find no other way to contact him on WhatsApp, and says he will try to help; he names no price [YT0031, FB0002]." claims.csv B0038 updated.

## Checked and OK (notes)

- The 3 workers (Arif, Hasibur, Sumon Khan) each have an `own` claim; none of the three gives what he paid to go, and only Hasibur gives his own pay (BND 20 on the pay slip, 6Wf_G4HzUE0 1:33). The two Man From Bangladesh men give no own pay or cost; the "আমি নিজে নিজেই ভিসা করছি ... ১৪০০ ... ১৫০০" at 5:59 is the visiting presenter's visit visa.
- "12 years" for Ratan is said by the presenter (8:29); Ratan is labelled by what he sells (car hire for visitors, seller_evidence saved).
- Line 426: the rewrite dropped "the Bangladeshi worker in Brunei who runs NoyanRoshni". The video never says he is a worker or Bangladeshi in Brunei, so the cut is right, not a loss.
- Line 319: doc-before said Hasibur "paid the medical and insurance himself"; he says the worker must pay (7Nc1h_zmpsk 0:45). The rewrite is right.
- Sumon Khan "from about 2015": he places his early struggle in 2015 to 2017 and says seven or eight years in all; a fair reading.
- Cut from doc-before: "Be ready to name the tools and steps of the trade you apply for" (advice) and "One presenter doesn't live there" (the Probashi Shahin presenter; none of his claims is used). No true, sourced detail lost.

## Checks run

- `python3 ../../tools/build.py` (countries/brunei): builds; Brunei.pdf deleted after.
- `python3 ../../tools/facts.py cited doc.md`: no MISSING.
- `python3 tools/video_counts.py`: passes (bn-boesl 1, bn-workers 3, bn-workers-pay 1).

Files changed: countries/brunei/doc.md, countries/brunei/facts.csv (FB0001 to FB0003), passes/2026-12-20-video-method/brunei/claims.csv, passes/2026-12-20-video-method/brunei/counts.tsv, and countries/brunei/README.md and Brunei.docx (rebuilt). people-aliases.csv not touched.
