# Full check of the Cambodia video-method rewrite (countries/cambodia/doc.md)

20 December 2026. No paid API. Every one of the 48 changed or new sentences in `/tmp/fc/cambodia.tsv` (computed against `cambodia/doc-before.md`) was read against its cited facts, the claims.csv rows and the Bangla transcript in `countries/cambodia/sources/yt-*.md` (all eight videos were there), and the surrounding text was diffed against doc-before.md. Counts were rechecked with `python3 tools/video_counts.py --list`: each person in kh-people (12), kh-own-story (9), kh-relative (3), kh-scam (5), kh-paid (6), kh-typing (2), kh-price (3) and kh-ordinary-job (1) belongs there. "Eight news videos on six channels" was rechecked against the cited yt- sources (Kaler Kantho, Jamuna TV x3, The Daily Star, Independent TV, Probash24, Eagle TV; Shishir Sikto is in claims.csv but isn't cited). Tofayel's landing on 14 June 2026 was confirmed against The Daily Star (July 2026, "June 14 this year").

## Result

Sentences checked: 48. Errors: 1 (2.1%). After the fix: 0 known.

| Type | Errors |
|---|---|
| Count | 0 |
| Wrong person | 0 |
| Stronger than / different from source | 1 |
| Seller label | 0 |
| Year or figure | 0 |
| True detail lost | 0 |
| Citation | 0 |

## Error

**L243, What they paid (Jamuna TV airport man).** The doc said "for factory work at USD 400 plus overtime that never came". That reads as if he got the factory work and only the overtime failed. What he says is "৪০০ ডলার প্লাস ক্লাস ওয়ার্ক টাইম কিন্তু আসলে বাস্তবে কোন মিল নাই" (BZJTe5o0xww 2:12): USD 400 plus overtime was promised, and nothing matched. It also clashed with "Only 1 got ordinary work". Fixed: "for a promised factory job at USD 400 plus overtime, none of which matched what he found [VY0009, VY0010]". claims.csv K0015 already said this, so it wasn't changed.

## Minor (fixed, not counted as errors)

- **L265.** "Tofayel, sent for construction" left out that he was promised data entry ("ডাটা এন্ট্রি কথা বলে আমাকে নেওয়া হয়েছিল", AcK3R8h_-VY 1:42). Construction was only what his invitation letter said. Now reads "promised data entry and sent on a construction letter", citing [VY0004, YT0026, VY0003].
- **L268.** "offered to sell a demand letter" was a little stronger than the call: Taalash's caller asked the price and the man quoted Tk 30,000 to 40,000 (BGzsYL6SzD4 9:19 to 9:33). Changed to "quoted Tk 30,000 to 40,000 for a demand letter", which matches the same sentence at L80. The seller label is unchanged: the next sentence still calls him "a seller of demand letters", and the evidence is saved in K0042.
- **L271.** Nur Hossain's Tk 6 lakh "borrowed" comes from the narrator, and he says himself that he sold his shop. L243 marks it "the reporter says" but L271 didn't. Added "the reporter says".

## Noted, not changed

- **L266.** The Daily Star line on compound rules (12-hour shifts, USD 300 fine) sits in the "Sold on" bullet, though it isn't about price. It is correct and cited.
- **The Daily Star father's son.** He may be one of The Daily Star's 2022 men, who are counted as one id. The film doesn't let us tell, so a double count can't be ruled out. Both are already counted as floors.
- **The brother on Taalash's call (K0058, `saw`).** He may have gone with the 24 himself ("তারপরে আসছি", 12:54). He counts once either way.
- **The Daily Star article.** It says Tofayel was told he had been bought for USD 2,000 (guide L91). He doesn't say this on video, so "Three were told the price" (people on video) stands.
- **Advice lines cut from doc-before.** These are "never go back to the broker", "call the embassy before you pay anyone", "find his birth certificate, NID and passport copy", "don't sign; if you had to, tell the police and BMET", "a typing test is a warning sign" and "call the company on a number you found yourself" (L80 and L268). They are advice, not facts. The writer's brief dropped them, so they aren't counted as lost detail. Whether they come back with an independent source is the coordinator's call (the first check said the same).

## After fixing

- `python3 ../../tools/build.py` (countries/cambodia): built. Cambodia.pdf was deleted.
- `python3 ../../tools/facts.py cited doc.md`: 0 MISSING.
- `python3 tools/video_counts.py`: every kh- count passes. The tool still exits 1, but only because of `global/skills/doc.md` (sk-saudi-pay-gap), another guide's problem that this pass didn't touch.
- No new facts were needed. claims.csv, counts.tsv, facts.csv and people-aliases.csv are unchanged.
