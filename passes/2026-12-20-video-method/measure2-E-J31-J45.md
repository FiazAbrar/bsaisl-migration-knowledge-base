# Measure 2, batch E, global/jobs: J31 to J45

Each item was checked against its cited facts (`facts.py cited doc.md` and the quote and timestamp in global/jobs/facts.csv) and the transcript at the cited second (global/jobs/sources/yt-*.md; the Maldives road transcripts were searched for J42). Nothing was edited.

Result: 15 checked, 1 error, 2 minor, 12 OK.

| Item | Mark | Note |
|---|---|---|
| J31 | OK | PXZ1twE__8I 0:09 to 1:27: Nipa, Dinajpur Sadar, a year and a half, cleaning company, KD 75, "গত দেড় বছরে কিছুই করতে পারিনি". |
| J32 | OK | Bmce8ZrqHg0 1:04 to 1:20: Nepali, basic 1200, two hours' overtime, food, transport, laundry; works on the metro (Qatar Rail). |
| J33 | OK | The Qatar cleaning videos in the road transcripts (qatar-other, portals-gulf) are general talk; none is a Bangladeshi cleaner giving his own pay. |
| J34 | OK | _rcc89JOwcY 6:04 to 6:15: 12-hour duty, and going and coming takes at least 2 hours for most (70 to 80%). |
| J35 | MINOR | Facts and transcripts match: k9VDTmPK1Xs 0:29 (no work until the licence, you sit); L0GRdR_fIUU 0:56 to 0:59 (was in a cleaning company) and 6:36 (licence after six years). But "who came on a driver visa" rests on QC0008 (k9VDTmPK1Xs 0:22), which this sentence doesn't cite. |
| J36 | OK | DllMVUHSKPg 3:26 (who bears it if you fail) and 4:15 to 4:22 (after three months food and room are yours, Tk 20,000 to 25,000 a month). |
| J37 | OK | y_ESnMsGKwI 10:11 (not on the road yet), 10:33 (AED 7.5 a delivery), 12:19 (the rider: come through Farid) and 12:43 (the host: contact Farid). |
| J38 | OK | X5Ui-MisJAg 4:01 to 4:09: to log 10 hours on your ID you work 11 or 12. |
| J39 | OK | X5Ui-MisJAg 4:38 to 4:47: several crashes, no hospital so far. |
| J40 | OK | hRWksVf91do captions: Faridpur, seven years there, broker took Tk 7 lakh for an "open resort" job, host says 50-plus. "Seven years ago" follows from seven years there. The Gemini transcript is mostly [unclear]; the captions carry it. |
| J41 | OK | NTpWTay-HT8 2:14 to 2:31: at a five-star resort the service charge is 500 to 1,000 a season, "total around USD 1,000". |
| J42 | OK | Searched all 20 Maldives road transcripts. The others give pay in general ("company visa pays 250 to 400", Didarul alam ds), a promised wage (8LugPJQc8Eg) or other people's pay (GgvQSkKkR0E). Only the tiler gives his own monthly pay. |
| J43 | OK | LeesMO3Yy0c 0:24 and 1:23 to 1:50 (came mid-2024, KD 98 when new, about Tk 30,000 left after food); XBUkvOCcaHY 1:37 (S$400 to 500 left); c4HC9qys2GI 5:15 (SR 1,400 left). The taka conversions are plausible. Of the 6 who gave their own pay, the 3 Bangladeshis are Sabbir, Ismail and Ripon. |
| J44 | MINOR | The guide's own inference from Sabbir's SR 350 to 400 drop [WK0025], with no citation. Not wrong, but it is advice rather than a sourced statement. |
| J45 | ERROR | See below. |

## Error

**J45** (line 674): "At Transguard in Dubai a guard pays for the company's food even if he doesn't eat it, says Emon, who runs Emon UAE, is not a guard himself and gives his phone number to people who want the job (September 2026) [WK0112]."

- **Type:** claim stronger than the source.
- **Evidence:** in eEAf2PSaqY4, Emon never says he is not a guard. He speaks in the second person throughout ("আপনি") and in the first person only as narrator: "আমি একে একে পুরো রোডম্যাপটা আপনাদের সাথে শেয়ার করছি" (1:09); "আপনি আমার সাথেও যোগাযোগ করতে পারেন। আমি ডাইরেক্ট বাংলাদেশের নাম্বারটা এখানে শেয়ার করে দিতেছি" (12:28 to 12:33). The food line is right: "তাদের ক্যাটারিং থেকে খেতে হবে, আপনি না খাইলেও তারা পয়সা কাটবে" (11:18).
- **Note:** fullcheck-jobs.md (item 264) already ruled this same wording stronger than the source and fixed it at line 397 to "doesn't say he is a guard himself". Its item 461 then added "not a guard himself" here, at line 674, from the claims label in jobs/claims.csv C0733. The phone-number part also lacks its fact (QC0011).
- **Correct version:** "At Transguard in Dubai a guard pays for the company's food even if he doesn't eat it, says Emon, who runs Emon UAE, doesn't say he is a guard himself, and gives a Bangladesh phone number to anyone with nobody they know to bring them (September 2026) [WK0112, QC0011]."
