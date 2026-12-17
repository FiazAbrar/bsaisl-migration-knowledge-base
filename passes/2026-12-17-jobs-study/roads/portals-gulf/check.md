# Check: portals-gulf (Qatar, Kuwait, Oman, UAE), 18 December 2026

**What was checked.** All 154 GV facts (47 Qatar, 29 Kuwait, 33 Oman, 45 UAE): every GV id in the four guides exists and every one is used. The quotes were matched by script against the saved files: all are there except one that dropped a word (Kuwait GV0016, part C). For the facts people act on (Qatar 14 days, travel ban, absconding, changing employer; Kuwait permit, absconding, wages; Oman absconding, contract, transfer; UAE complaint, cancellation, fines) the saved source was read around the quote. The money apps, the NAS and Metrash login steps and the ROP app were checked only against quote and screen notes.

"**Add fact**" means the source isn't in facts.csv yet: the quote and address are given. Give it an id and put it where **[new-1]** etc. stands.

---

## A. Fix before this goes out

### 1. Qatar, 14 days: the Ministry's own words are an officer at a webinar, and the fine has gone out of the text
`qatar/doc.md`, Leaving at the end of the job, item 5.

**Now:** "On 15 June 2026 MOI announced that people whose residence permit is cancelled must leave within 14 days, down from 30, with immediate effect [GV0042]. The residence law still says 90 days ..."

**What the sources say**
- The one source with the Ministry's words is Gulf Times, 16 June 2026 (H0037, already ours). Captain Ali Ahmed Ali al-Kuwari of MOI's Airport Passports Department, at an MOI webinar on Monday (15 June): "Earlier it was 30 days, but currently it is two weeks ... Those who stay after two weeks will have to pay a fine of QR10 per day." Gulf Times gives the start as "14 days from the date of the residency permit cancellation".
- EY's "announcement" of 15 June carries the same date and the same figures and names no document. Gulf News, KPMG, Vialto, Deloitte and Fragomen repeat it. So this is one statement by one named MOI officer, not a separate notice. I found no MOI decision, law change or MOI news item. (MOI's news page opens, but shows only December. eservices.moi.gov.qa doesn't open from here.) "With immediate effect" is EY's and Deloitte's wording, not the officer's.
- **Which cases:** he spoke only of a *cancelled* permit. Fragomen (17 June 2026) says "expiry or cancellation" and adds: "It is currently unclear whether this is a temporary or permanent policy change."
- **From which day:** the day of cancellation. Wego: "not from when you find out".
- **The fine:** QR 10 a day, said by the officer himself. It was plain in his words, and now stands only inside a Need to know.
- The law (Art. 24) says 90 days for expiry *and* cancellation. Its table sets QR 12,000 for not leaving (L0120).

**Replace item 5 and its Need to know with:**

> 5. **Leave within 14 days of the day your RP is cancelled.** Captain Ali Ahmed Ali al-Kuwari of MOI's Airport Passports Department said so at an MOI webinar on 15 June 2026: "Earlier it was 30 days, but currently it is two weeks." After that the fine is QR 10 a day [H0037, H0006, GV0042]. The days run from the date of cancellation, not from the day you hear of it, so ask the company for that date in writing and check your RP in Metrash every few days once you have resigned or been dismissed [H0037]. The residence law still says 90 days after an RP expires or is cancelled, and sets QR 12,000 for not leaving [L0111, S0034, L0120]. Don't count on the 90 days: the airport works by what its officers are told. One advisory firm, Vialto, says staying past the 14 days may also bring a ban on coming back [H0043].
>
>    The officer spoke of a *cancelled* RP. If yours has only *expired*, the employer can still renew it within 90 days, and you can still ask to change employer in that time (see An expired RP) [L0100, R0002]. But the law firm Fragomen says the 14 days count after expiry too, so don't let it run [new-1].
>
>    > **Need to know**
>    > - Has MOI put the 14 days in writing, and do they also count after an RP expires? Fragomen said in June 2026 that it was unclear whether the change is permanent [new-1].

**Add fact new-1:** Fragomen, 17 June 2026, https://www.fragomen.com/insights/qatar-reduced-grace-period-following-residence-permit-cancellation-or-expiry.html, quote "The grace period following the expiry or cancellation of a residence permit has been reduced to 14 days, down from 30 days. Overstaying beyond the 14-day period will result in a fine of QAR 10 per day."

**Correct fact GV0042:** it is EY's account of the officer's statement. Put that in the note and point to H0037.

**Same point, An expired RP (line 288).** After "More than 90 days after expiry you can no longer change employer and must leave Qatar; staying on is settled at QR 12,000" add: "If the RP is *cancelled*, it is 14 days (see Leaving at the end of the job, item 5) [H0037]."

### 2. Qatar: changing employer once the RP is cancelled
If you want to change employer, item 1. A worker with 14 days needs this, and it stands only as a Need to know (line 1379). Vialto (H0043): "a local transfer is not permitted after cancellation". Wego says the opposite: "If you secure a new employer and complete the sponsorship transfer within the 14 days, you don't need to exit the country." The law asks for an RP that is valid or *expired* under 90 days (R0002); a cancelled one is not named.

**Add to item 1:** "Move before the RP is cancelled, not after: the advisory firm Vialto said in June 2026 that once it is cancelled no transfer inside Qatar is allowed and you must be hired again from abroad [H0043]. The travel site Wego says you can still move within the 14 days [new-2]; don't stake your stay on it." Keep the question at 1379.
**Add fact new-2:** https://blog.wego.com/qatar-residence-permit-grace-period-reduced-from-30-to-14-days/

### 3. Qatar: a worker reported absent is sent to the Search and Follow-up Department with no warning
If your employer reports you absent, item 2: "take your papers and the complaint receipt to MOI's Search and Follow-up Department and ask how the report is looked into [GV0034]."

This is the office where the reports are filed (L0143) and where people surrender to be sent home (L0176, our own item 3). The source is the channel Gulf Desk Hindi, a news voice reading advice (34 views), not someone who went. The guide gives its words as fact, with no name and no word of the risk. Our own facts say the challenge has to be made there in person (F0034), so it stays in, with a warning.

**Replace the first two sentences with:**
> 2. **Contest it at once, but don't go alone or unprepared.** The office that looks into a report is also the one where people surrender to be sent home [L0176]. If you have worked for someone else, or your RP has run out, you may not walk out again: leaving the employer is an offence settled at QR 12,000, and people found working for another company have been detained [L0107, L0120, QH0036]. So first call the Embassy's labour wing (item 4) and file the MOL complaint online. Then go with someone who knows where you are, with your passport or QID copy, contract, timesheet, bank statement and the complaint receipt. The channel Gulf Desk Hindi said in December 2026 that you can't cancel a report yourself in Metrash and that a labour complaint alone doesn't remove it: MOI's Search and Follow-up Department has to look into it [GV0033, GV0034]; Migrant-Rights.org found the same in 2023 [F0034].

Then keep "To object formally, go to the Niyabah ...". (YT0079, March 2022, describes the same counter and can be cited there.)

### 4. Oman: the days allowed to appeal an absconding report are missing
If your employer reports you absent, item 2. Nothing in the guide says there is a time limit.

Ministerial Decision 270/2018 (in force 12 September 2018), in the Gulf Labour Markets and Migration summary: "Art. 11 grants the worker the right to object to the employer's report within **sixty days from the date of the report's approval**." Art. 14 lists what an approved report does: gratuity is forfeited, no other work or transfer, no entry to Oman. I could not confirm that the decision still stands after the 2023 Labour Law. MOL's service page and gov.om name no limit, and no source I found says it was repealed.

**Replace the start of item 2 with:**
> 2. **Appeal within 60 days, better the same week.** A 2018 ministry decision gives the worker 60 days from the day the report was approved [new-3]. MOL's page today names no limit, so a late appeal may still be taken, but don't rely on it [GV0008]. A report whose status is "Approved" can be appealed: ... (rest as it is). You can do all of it on the phone.

**Add to What it can lead to:** "Under the same 2018 decision an approved report also costs you your gratuity, stops any transfer to another employer and bars you from coming back [new-3]."
**Add a Need to know:** "Is the 60-day limit of Ministerial Decision 270/2018 still applied [new-3]?"
**Add fact new-3:** https://gulfmigration.grc.net/oman-ministerial-decision-no-270-2018issuing-the-regulations-for-reporting-absconding-non-omani-workers/ , status possibly-outdated.

**Also there:** "MOL also puts notices of these reports on a page anyone can open ... Your family in Bangladesh can look there too." True: the page opens and searches as described. Add: "If nothing comes up, that doesn't prove there is no report: the sure check is the list in step 4."

**Also there:** "A Sanad office can do it for you." Add: "If your card has expired or you have worked elsewhere, do it online rather than walk into an office: workers who ran from abusive employers have been arrested for absconding [E0236]."

### 5. UAE: "filing by phone is only for UAE citizens" is a misreading
2. Formal labour complaint, items 1 and 2, and `findings.md`.

XD0001's page (u.ae, not MOHRE) says: "3. Phone: **600-590-000** for complaints by the UAE's citizens." That is one number. The same page sends workers to the other: "Workers can seek assistance for any labour-related grievances ... on the toll-free number **80084**." Gulf News, 4 September 2026, on MOHRE: "Complaints can be submitted through the MOHRE UAE app, the ministry's website or by contacting the Labour Claims and Advisory Centre on 80084." So 80084 is an official way in for anyone. The guide now frightens a worker off it.

**Item 1, replace** "; filing by phone is only for UAE citizens [L0162, XD0001]. For help, call 600590000 ... or ... 80084 (toll free)" **with** ", or call the Labour Claims and Advisory Centre on 80084, toll free [L0162, new-4, L0149]. For questions, MOHRE is on 600590000 (24 hours; also WhatsApp) [W0072, L0055]. The government portal keeps 600590000 for complaints by UAE citizens, so file on 80084 [XD0001]."

**Item 2, replace** "MOHRE's page says filing by phone is only for UAE citizens, yet two Indian workers filmed in November and December 2026 that they filed on 80084 [XD0001, GV0043, GV0018]." **with** "Two Indians in the UAE showed it: a worker in Dubai who filed for his passport and final pay (Crazy Vlogs India, November 2026), and a man in Abu Dhabi who films the upload of his proof (Arrange Job, December 2026) [GV0043, GV0018]."

**Add fact new-4:** https://gulfnews.com/uae/uae-workers-can-report-11-types-of-labour-violations-to-mohre-1.500663000

### 6. UAE: the labour-card fine reads as the worker's debt, and it was filmed on a private site
Going home without valid papers, Check your fines: "Fines on an expired labour card are separate and on MOHRE's side ... saw AED 1,400 there".

- **Who pays is left out.** It is the establishment's fine: Cabinet Resolution 21 of 2020, AED 200 a month up to AED 2,000 ("The company faces a fine of Dh200 per month", Gulf News). When MOHRE cancels the permit on your complaint, late fines go to the employer's file (L0155). A worker reading this under "Check your fines" may pay AED 1,400 he doesn't owe.
- **Where it was filmed.** Mr.Robiul Hasan's screen is superdreamuae.com, not inquiry.mohre.gov.ae. The service list is the same, but the guide says "there". MOHRE's site doesn't open from here.

**Replace from "Fines on an expired labour card" with:** "A fine on an expired labour card is another thing, and it is the employer's: AED 200 a month, up to AED 2,000, charged to the company [new-5]. Don't pay it for him. If the company cancels nothing and the fine grows, file a MOHRE complaint: when MOHRE cancels the permit, the late fines go on the employer's file [L0155]. You can see it under 'Fine Calculator' (حساب غرامات البطاقات) in MOHRE's enquiry list [GV0041]: type the number on the labour card, then today's date, and press 'Calculate Fine'; it also shows the company's name and the card's dates [GV0016, GV0017]. Mr.Robiul Hasan, a Bangladeshi in the UAE, saw AED 1,400 in September 2025 for a card that ended in December 2024. He used a private site that copies the list; use only inquiry.mohre.gov.ae [GV0017, GV0041]."
**Add fact new-5:** https://gulfnews.com/living-in-uae/ask-us/uae-labour-law-work-permit-not-renewed-the-company-faces-a-fine-of-dh200-per-month-1.1650033160744

### 7. Kuwait: "Invalid Visa Application Number" doesn't show that a number is false
Check the visa is real, sub-step 5: "A number the system doesn't know gives 'Invalid Visa Application Number' [GV0003]. If you get that, pay nothing until the employer explains it."

In the video he says why it came up: "আমার এখানে ভিসা নাম্বার দিই না তো এই কারণে ইনভ্যালিড" (4:00), I gave no visa number, so it says invalid. He never tried a false number or a real one. The paper also has more than one number, and we don't know which one the page wants. A good visa could be thrown away on this.

**Replace with:** "The page answers 'Invalid Visa Application Number' when the number is missing or isn't one it knows; the man who filmed it (KUWAIT INfORMATION, April 2026) had no visa to try [GV0003]. Try each number on the paper. If all give that answer, don't pay the rest yet: ask the employer for the right number and call MOI Residency Affairs (below)."

### 8. Kuwait, unpaid wages: the path given is for *following* a complaint, not filing one
"PAM's website lets a private-sector worker file a labour dispute and follow it: choose the 'Easy' service, then 'Inquire about Labor Complaints', then 'Start Service' [GV0013, GV0014]."

Arab Times (26 August 2024): "individuals can **follow up** on complaints by ... selecting the 'Easy' service, and then choosing 'Inquire about Labor Complaints.'" No path for filing is given. A worker who follows this finds a search box and may think he has complained while his one-year limit runs. The article also says: "These services are also accessible through the 'Sahl' application."

**Replace with:** "PAM said in August 2024 that a private-sector worker can file a labour dispute on its website and in Sahel, but we found no page or film that shows where; if you can't find it, go in person (above) [GV0013]. To *follow* a complaint already filed: the 'Easy' service, then 'Inquire about Labor Complaints', then 'Start Service' [GV0014]." Keep the SMS sentence.

### 9. Kuwait: the notice Sahel sends about short pay is missing, and the guide asks that very question
Need to know (line 1630): "Does a worker see, anywhere in Sahel, the transfers PAM has recorded for him each month?" Arab Times, 14 February 2026: PAM "has begun implementing a new mechanism to notify private-sector employees of the reasons for, and amounts of, any salary deductions through the 'Sahel' application"; "any shortfall in salary deposits is automatically detected ... the affected employee is notified via the 'Sahel' application". It also speaks of "alerts related to absences".

**Add to If you aren't paid, item 1:** "Look at Sahel's notifications too: since February 2026 PAM tells a worker there when less than his wage was paid in, how much was cut and why [new-6]. If the reason is false, that message is your proof." Reword the question: "Besides the notice about a cut, can a worker see each month's transfer in Sahel [new-6]?"
**Add to If your employer reports you absent, item 1:** "PAM said in February 2026 that Sahel also sends alerts about absences [new-6]." The absence alert then no longer rests on a guide site alone.
**Add fact new-6:** https://www.arabtimesonline.com/news/new-sahel-service-notifies-workers-of-salary-deductions

### 10. UAE: "what MOHRE counts as your wage is the basic wage"
Stated as a rule in bold; it is the view of one man (DXB info, June 2026). He is right that the registered contract decides. But basic wage is the measure for gratuity (L0107). Nothing official we have says unpaid wages are counted on basic alone, and a worker could settle for AED 800 when his contract says 800 basic plus allowances.

**Replace with:** "**MOHRE goes by the registered contract, not by what you were promised.** If the paper says AED 800 and you were promised AED 3,000, expect the 800, warns a man in Dubai who runs the channel DXB info (June 2026) [GV0021]. Claim everything the contract lists, allowances too; only the gratuity is counted on the basic wage [L0107]. Read the offer before you sign it (Step 2, item 1)."

---

## B. Next

11. **Oman, How the transfer is done, item 2.** GV0033 is placed as the general way. In the video (2:37-3:36) it is only for leaving *before* the contract ends, with the old employer's online NOC. **Replace** "A man in Oman described it ... to accept [GV0033]" **with** "Before the contract has ended it works like this, says the presenter of Tech With Urdu Vlogs in Oman (November 2026): agree with the new employer, have a Sanad or typing office put in the request, and the old employer must accept it [GV0033, GV0021]. After the two years are over, he says, you can move within two or three days if your passport is in your hand [GV0022]; gov.om still lists the old sponsor's approval as a step [E0134]." Otherwise the two sentences look like one rule.

12. **Qatar travel ban: who lifts it.** Right as far as it goes, but the source has the parts a worker can use. **Replace** "Only the authority that ordered the ban, or a court, can lift it; a ban for debt goes when you pay ..." **with:** "Only the authority that ordered it, or a court, can lift it, writes the Qatari lawyer Faysel Al-Mohannadi (Qatar Tribune, November 2026) [GV0016]. *Debt:* the judge cancels it when you pay, pay the money into court or give enough security; his decision can be appealed within ten working days [GV0017, new-7]. *Police or prosecution case:* ask the prosecution office that issued it; you can also object to the court, which must decide within 15 days, and the ban ends after six months unless it is renewed [new-7]. *Bounced cheque:* once you settle with the holder the case ends, and you can ask for the ban to be lifted [new-7]. Keep every receipt. Trying to leave with a ban is a crime [new-7]." (new-7 = the saved tribune-travel-bans-2026.md: "which must decide within 15 days"; "A criminal travel ban runs for six months unless it is renewed"; "appealed within ten working days"; "Deliberately breaching a departure ban ... is a criminal offence".)

13. **Qatar travel ban, the last Need to know:** "... when every online route needs a login?" The phone needs none. **Replace with:** "With a cancelled QID, or from Bangladesh, the online checks won't open; try the Supreme Judiciary Council's WhatsApp, 44597777 (+974), which the lawyer says answers inquiries [GV0018]. > **Need to know** - Does it answer someone whose QID is cancelled?" The three phone numbers are from March 2022 (H0011): say so.

14. **Qatar, scam line:** "Without your login they can do neither". A lawyer can ask an authority to lift a ban without your password. **Replace with:** "Nobody can look it up without your login, and no login removes a ban: only the authority or the court does [GV0014, GV0016]. Never give anyone your password."

15. **Qatar, where an absconding report shows.** Doha Guides (saved) lists "Absconding: Cases where individuals have absconded" among the causes of a travel ban. **Add to the Need to know:** "A travel ban in Metrash can be a sign of one: Doha Guides names absconding among the causes of a ban [GV0019]." Add that quote to the fact.

16. **UAE, If the employer won't cancel.** (a) Abdul Hakim works for the kind of agency he describes, and says so. (b) He gives a total of AED 300 through an agency or centre (3:00), so about AED 70 for filing the labour complaint, which is free if you do it yourself (L0164); the guide leaves that out. (c) It sends a worker to the immigration office without a warning. **Replace the last sentences with:** "Then the immigration cancellation: yourself with UAE Pass, or at a service centre or the immigration office, one or two working days, AED 230 [GV0027, GV0028]. Agencies like his do both for about AED 300, but the MOHRE complaint is free if you file it yourself [GV0028, L0164]. Before you go to the immigration office, ask MOHRE on 600590000 whether an absence report is on your file, and clear it first (see How to cancel a work abandonment report) [W0072]. Your 30 days' grace starts when the residence is cancelled [G0067]; after it the fine is AED 50 a day [G0066]."

17. **UAE, visa cancelled on leave, item 4.** The video says a number is on the screen but never speaks it. The number printed here comes from u.ae, where it is for questions about contracts and recruitment (W0054). **Replace** "(+971 6 802 7666 or ask@mohre.gov.ae) [GV0024, W0054]" **with** "[GV0024]. He shows a number we couldn't read; MOHRE's number for questions from abroad is +971 6 802 7666, email ask@mohre.gov.ae [W0054]".

18. **UAE, work abandonment, item 1.** "The list ... also has an entry for an absence from work complaint [GV0040]" reads as a way to look oneself up. Nobody has seen what it asks for. **Add:** "We couldn't open it, so we don't know whether a worker can look himself up there; call first."

19. **Kuwait, work permit in Sahel, step 2.** The video names only Services and Public Authority of Manpower, then says "go for the marked option" twice and "choose this one". "Then the work permit service" is our guess. **Replace with:** "... then Public Authority of Manpower (القوى العاملة); the video then only points with arrows, so look for إذن عمل (work permit) in the list. Choose the version with salary details, the first of the two, and press submit". GV0007's claim needs the same limit. The fee and steps are from March 2025; the guide says so.

20. **Kuwait, absconding check.** The steps in kuwaitexpat.com are right as quoted. A second site (blog.kuwaitmart.com, seen only in a search result, refused here) gives the same menu names; that may be copying. The Need to know is honest: keep it. The same page says a report stays active 60 days and that it is best to object in the first 30; the guide already asks this (L0292).

21. **Kuwait traffic fines.** Add what makes the check useful: under "companies" every fine of the company is listed with the plate number, so look for your own car's plate (4:34) [GV0029].

22. **Merging.** origin/main has moved (commit c419de5e): Qatar there has RX0001 in four places ("or later, if it expired for reasons beyond your control") and a new paragraph, "If it was your employer who didn't renew it". This working copy doesn't have them. Merge the text; don't copy this file over main. Point 1 above fits with it.

---

## C. Who is speaking: fuller words

Use once, then "the same man". The places and jobs are only what the channel or the speaker gives.

| Guide, id | Now | Write |
|---|---|---|
| Qatar GV0003, GV0004 | "A Bangladeshi in Qatar said in January 2025" | "The presenter of the channel Infory, a Bangladeshi in Qatar, said in January 2025". And for "This is one man's sign": "It is only his sign" |
| Qatar GV0006-GV0009 | "a video of February 2025" | "a video of February 2025 by the channel Qatar Probash কথা" |
| Qatar GV0010, GV0012, GV0020 | "filmed ..." / "A recording" | Faisal Ahmad, October 2025; MEXCREATIONTV, July 2026; Tech Solution By TYEUB, January 2026 |
| Qatar GV0019 | "Another guide" | "The website Doha Guides (March 2025)" |
| Qatar GV0027-GV0029 | "A Bangladeshi who went tells ... One man's day can't show" | "A Bangladeshi worker whose company wouldn't release him (Information billal, March 2026) ... It was one visit, so yours may go differently" |
| Qatar GV0036, GV0037 | "two men in Qatar said so" | "the channels MEXCREATIONTV (March 2026) and Stories by Belal (April 2026), both in Qatar, say so" |
| Qatar GV0038-GV0040 | "A man in Qatar who makes advice videos" | "The presenter of MEXCREATIONTV in Qatar" |
| Qatar GV0041 | "A Bangladeshi in Qatar" | "Belal, a Bangladeshi in Qatar (Stories by Belal)" |
| Qatar YT0048 (older) | "One man says QR 2,250" | "The channel Johirul Network says QR 2,250 for a first change (August 2026)" |
| Qatar GV0043-GV0047 | "filmed April 2026" | Sulaiman Insights, April 2026; Qatar BD Tips, September 2026 |
| Kuwait GV0004, GV0028 | "A Bangladeshi in Kuwait" / "A Bangladeshi driver" | "The Bangladeshi who runs the channel KUWAIT INfORMATION" (April 2026); "the same man, who drives for a company" (June 2026) |
| Kuwait GV0005 | "men on YouTube and Facebook ask you" | We have one: "the YouTube channel BijoyLifeKuwait asks people to send their visa copy on Messenger so he can 'check' it (September 2026)". Others do it for Oman too (Zero Chinta Life) |
| Kuwait GV0007 | "a video of March 2025" | add "by the channel Giva talks" |
| Kuwait GV0020, GV0021 | "a man in Kuwait told ... of a worker" | "Rajeev Oommen, who makes videos for Malayalis in Kuwait, told in May 2026 of a friend's friend" |
| Kuwait GV0023-GV0025 | no name | add "says the channel AimGulf (December 2026)" |
| Oman GV0012 | "A Bangladeshi in Oman filmed it" | "Mohammad Rony Miah, a Bangladeshi in Oman, filmed it" |
| Oman GV0023 | "A man in Oman still counted Bangladeshis" | "The presenter of Tech With Urdu Vlogs, in Oman, still counted Bangladeshis" |
| Oman GV0024 | "a Bangladeshi channel" | "the channel Zero Chinta Life" (it also offers to check visas on WhatsApp: you don't need it) |
| Oman GV0029 | "A man in Oman said" | "Kashif Ahmed Zaeem, who makes videos about work in Oman, said" |
| UAE GV0003 | "A Bangladeshi who filmed this" | "The Bangladeshi of the channel Absar By Edit" |
| UAE GV0007-GV0010 | "An Indian helper" | "Arshad Khan (Full time help), an Indian who applies for visas for others". Say also that the company asked *him* for money after the MOL paper and he refused (1:43): "He refused to pay until the visa came" |
| UAE GV0013, GV0015 | "another helper says" | "says the channel Daily News Dubai (March 2026)"; he speaks of the labour-fee number |
| UAE GV0023, GV0024 | "a man in Dubai" | "the man who runs DXB info in Dubai" |
| UAE GV0025 | "a Bangladeshi at a Dubai typing agency" | "Abdul Hakim, who works at a typing agency in Dubai" |
| UAE GV0033 | "One helper's way" | "Mohammad Zaheer Akhtar of Daily News Dubai advises" |

Kuwait GV0016's quote drops the first "A": the file has "A new electronics service has been introduced in the sahel application". Fix the quote.

---

## D. Web addresses opened on 18 December 2026

**Open, and say what the guide says:** portal.moi.gov.qa visa services; fees2.moi.gov.qa visa inquiry; nas.gov.qa; hayya.qa; moi.gov.kw residence and fines-enquiry (إقامة / تأشيرة, الرقم المدني, إستعلم all there; it still links rnt.moi.gov.kw VisaStat.do); kuwaitvisa.moi.gov.kw; evisa.rop.gov.om track page (number, travel document, nationality); mol.gov.om home page with both quick enquiries; MOL's contract and grievance pages (one to two weeks, no fee, Sanad); DesertionsAdvertisement; gov.om grievance and complaint; ICP; GDRFA fines and smart.gdrfad.gov.ae; ADJD Estafser; dubaipolice.gov.ae/app/services (the page loads; the service itself needs a login).

**Couldn't be confirmed from here, not shown to be wrong:** mol.gov.qa item 7 and 47 (time out), eservices.moi.gov.qa (time out), inquiry.mohre.gov.ae and mohre.gov.ae (time out), manpower.gov.kw (time out), hukoomi.gov.qa contract page (refuses automated visits), rnt.moi.gov.kw (redirects to a browser check). Public Prosecution of Qatar: the screen shows qpp.gov.qa, which doesn't resolve from here; the guide rightly prints no address.

**None is a look-alike.**

## E. True things that have gone
- Qatar: the QR 10 a day after 14 days (point 1).
- Reading every removed line of the four doc.md diffs, I found no other true detail gone. The old questions that went are answered or reworded; "does the Kuwait Embassy in Dhaka or ours in Kuwait confirm a visa by its number?" is no longer asked: put it back as a Need to know under Check the visa is real.

## F. What findings.md says
Oman visa status, Oman absconding check and the Kuwait visa enquiry: right. "MOI announced 14 on 15 June 2026 (EY)": see point 1. "UAE, MOHRE's page says citizens only": wrong, see point 5.
