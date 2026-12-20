# Pass 2: global/departure

Worked through all 35 gone sentences and all 44 changed sentences. For each one I read the cited facts and the saved transcript or article at the cited second. No paid API.

## Details restored

- Farabi Bhai's general line that people applying in Dhaka can choose a date. The rewrite had narrowed it to his own application only. Restored in step 4 of "Applying for the passport yourself" [PV0020, PV0021]. Kind 1. Also added his "even the same day" (HGAfXQKP4t4 11:22).

## Sentences fixed

- "In that recording the page refused a file over 200 KB, so make the picture smaller" -> "In that recording Bokhtiar Tech says the page doesn't take a file over 200 KB and shrinks the challan before uploading it, so make the picture smaller". Kind 2 (measure-D D-departure-02). Evidence: yt-kUIauw46ulA 4:05. No refusal is shown on screen.
- "Jahangir (a pseudonym), who works in Dubai, says his wife and daughter were stopped at Chattogram airport" -> "...who went to Dubai through Chattogram's Shah Amanat airport two years earlier, says immigration police at Chattogram airport first stopped his wife and daughter when they flew to Dubai". Kind 2 (measure-D D-departure-12). Evidence: news-dhakapost-offload-seal-airport-contract.md line 74. The article doesn't say he works there.
- Borhan bullet: the lead "Dated 1 January 2020 in the article" put the date on his first try, but the article dates his second try. New lead: "Reported February 2021". "dated 1 January 2020 in the article" now sits on the second try [VX0020]. Kind 4. Evidence: Dhaka Post article, line 70.
- Jalal: "The agency that sold him his ticket" -> "The people who sold him his ticket". Kind 2. Evidence: article line 58, "যার কাছ থেকে টিকিট নিয়েছি ... তারা বলে", and yt-1RHj06yySvA 2:53. Neither names an agency.
- Ziaul Haque: "paid for one, Tk 1.5 lakh in all" -> "made one, paid Tk 1.5 lakh". Kind 2. Evidence: article line 64, "এবার কন্ট্রাক্ট করে দেড়লাখ টাকা দিয়ে দুবাই আসি". He doesn't say whether that sum was his total.
- "What the whole medical should cost, as the Daily Star reported in July 2025, is under The rule and the fee." The sentence had no citation; [D0160] added. Kind 4. Evidence: facts.csv D0160 (Daily Star, 10 July 2025).

## Checked, left as they are

- Agargaon raid: the date (2 November) and the numbers (12 held, 7 jailed) come only from a scripted voice-over (yt-k-qQ5MhuRKQ 0:00). They were cut on purpose (before-after.md, fullcheck-departure.md), so I didn't restore them. The voice-over's "স্বাগতম বুস্টিং এজেন্সি টিএনএ" looks like the channel greeting itself, not a news source. The sentence's "the source it names can't be made out" may therefore be generous, but it isn't wrong.
- Some old lines had no citation and were the writer's own advice: "You get no receipt", "the country you fly to can still turn you back", "If an agency says you need a contract, ask why", and "So some people who paid did travel...". I didn't restore them. "Over Tk 2 lakh" was wrong and stays out.
- "Before you pay an agency" in the TTC Training line was our own addition. The teacher said "don't waste money on the medical" (LDkTkdBsLAg 5:07), so it stays out.
- Every other airport-contract bullet (Akter Hossain with the seller label, Sayeed, the Chattogram video man, Jamuna TV, Pinoy Bangla Vlog, Trust and Network/Sakib, the count paragraph) and the Rtv/Abhijit Ghosh bullet match their sources at the cited seconds.

## Totals

Restored: 1 (kind 1). Fixed: 6 (kind 2: 4; kind 4: 2; kinds 1 and 3: 0).

Checks: build.py ran; `facts.py cited doc.md | grep -c MISSING` = 0; `tools/video_counts.py`: "All 303 count phrases match." The PDF the build made was deleted.

Open: none.
