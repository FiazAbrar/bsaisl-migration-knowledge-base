# Check of portals-bangladesh (PV facts), 17 December 2026

**Checked:** the diff against this branch's base (HEAD). origin/main has moved on, so a diff against it also shows other people's work. About 130 new or changed sentences in the four global guides and the pointers in 16 country guides. All PV quotes were matched by script to their saved files: all are there, except faq PV0065, which its note says was copied from a picture. I read in full or in the relevant part the transcripts behind the riskiest claims, not all 26. I opened the official pages and read OEP's public script (employee.oep.gov.bd/js/app.js). Nothing was logged in to and no number was entered.

New ids are proposals: the next free one in each guide. Add the fact first.

## Must fix

### 1. FAQ, "How do I get BMET clearance?": the OEP own-application page is told as if it works for everyone

Guide: "OEP has a page for it too: 1. Log in ... then "নতুন আবেদন" (New Application) [PV0046, PV0047]."

What the portal's own script shows, and the guide leaves out:
- The New Application button appears only if the account is marked `is_available_for_job`. Otherwise the page says "You are currently unavailable for Job".
- The portal has separate on/off labels, "Agency EC" (`is_ec_enable`) and "Self EC" (`is_self_ec_enable`). They are in the saved file oep-portal-words-2026-12.md. So applying by yourself can probably be switched on or off; where it is on, nobody outside can see.
- In Bangla the list is headed "বন্ধু ও আত্মীয়ের বহির্গমন ছাড়পত্র আবেদনের তালিকা" (clearance applications for friends' and relatives' visas). The English heading is "Individual EC Application List".
- The saved file itself says the words "don't show whether every page is switched on for every worker". The guide doesn't pass that on.

The conflict is also told unevenly. The July speaker says it used to be possible and no longer is, "because an agency's RL number is needed" (VKOquVKXq_A, 2:56). The October firm says only that clearance "must be done under a recruiting licence" (5Xjgj6ZdiqM, one block, transcript), about Italy. It doesn't say "no longer" or "every application". The Saudi guide says not to plan on applying alone; the FAQ doesn't. "Ask BMET" gives no number.

**Replace everything from "OEP has a page for it too:" to "... "lend" its licence." with:**

> OEP also has a page for it. We read its words on 17 December 2026 without logging in, so we can't say it is open to every worker or every country.
> 1. Log in at employee.oep.gov.bd and open "বহির্গমন ছাড়পত্রের আবেদন" (Apply for Emigration Clearance). If you see "নতুন আবেদন" (New Application), press it [PV0046, PV0047]. The site shows that button only to some accounts; others see "You are currently unavailable for Job" [PV0066].
> 2. The form asks whether you used a recruiting agent. Tick that you used none only if that is true; if you used one, give its licence number [PV0048].
> 3. It then asks for the job and your papers, and an appointment. Bring the passport and printed copies of everything you uploaded [PV0049].
>
> **It may not work in practice.** BMET's charter (September 2026) and the International Labour Organization, which helped build OEP (December 2025), say a worker can apply directly [F0106, PV0045]. But a worker said in July 2026 that it is no longer possible, because an agency's licence (RL) number is needed [PV0050], and a firm that sells Italy visa services said in October 2026 that clearance must go through a licensed agency [PV0051]. We found nobody who got clearance alone in 2026.
>
> **What to do:** before you pay any agency and before you buy a ticket, ask BMET whether it will take your own application for your country and visa: Director (Emigration), 01711-135901, diremi@bmet.gov.bd [F0110]. If BMET says you need an agency, use one whose licence is Active on www.oep.gov.bd/agencies, pay into its bank account and get a receipt that says what the money is for. For a Saudi visa, don't plan on applying alone: an agency approved by the Saudi embassy has to carry the visa (see the Saudi Arabia doc, Work visa: company worker, Step 8).

New fact PV0066 (faq): quote `You are currently unavailable for Job`, url https://employee.oep.gov.bd/js/app.js, 17 December 2026. Save that piece of the script in oep-portal-words-2026-12.md.

### 2. The same warning is missing in the country guides that say "apply yourself"

Only Qatar's "PDO and BMET clearance" item (line 624) has it. These still say flatly that BMET clears you alone in 3 working days: Cambodia 519; Germany 1518; Italy 576; Japan 578; Kuwait 377, 520 and 1001; Kyrgyzstan 464; Malaysia 1365 and 2675; Maldives 274 and 519; Oman 413 and 454; Qatar 839; Singapore 538; South Korea 963; UAE 551; also global/departure 197. Italy matters most: the October 2026 firm was speaking about Italy.

**Add after each:** "Ask BMET first whether it will take your own application: two people said in 2026 that it now wants an agency's licence number (see "How do I get BMET clearance?" in the Frequently asked questions about going abroad doc)."

In Departure, "if you found the visa yourself, you apply at BMET's emigration branch" needs "BMET's charter says" in front of it.

### 3. Departure, "Correcting a passport", step 3: sends people to a Google search for a government form

Guide: "Search for "passport correction form" and print the passport department's undertaking ... [PV0023, PV0024]."

That is how a person lands on a false site or a paid "helper". The passport department's home page (dip.gov.bd, opened 17 December 2026) has a notice on exactly this: "পাসপোর্ট আবেদনের তথ্য সংশোধনের জন্য পাসপোর্ট অফিস থেকে কোন ধরণের অর্থ লেনদেন বিষয়ক ম্যাসেজ/লিঙ্ক প্রদান করা হয়না" (the office sends no message or link about money for correcting application details). I found no working official address for this undertaking: UNB links to a form on forms.mygov.bd, which did not open, and dip.gov.bd's reissue form is for the old MRP.

**Replace step 3 with:**

> 3. You also need a signed undertaking (পাসপোর্টের তথ্য সংশোধনী অঙ্গীকারনামা): the wrong details on the left, the right ones on the right, and your signature [PV0023, PV0024]. Ask for the form at your passport office's information desk. If you look for it online, use only an address ending in .gov.bd, and don't pay for the form or type your passport number to get it.

**Add to "Fake messages and helpers":** "The passport department says it never sends a message or link about paying to correct an application [PV0053]." New departure fact PV0053: the notice above, https://dip.gov.bd.

### 4. Departure, "Correcting a passport": leaves out what cannot be corrected

The same video opens by saying that details can be corrected but not changed: Jamiul Hasan can become Jamiul Islam, but not Shuvo Rahman; for a new date of birth the NID must be corrected first (HGAfXQKP4t4, 0:00). The guide leaves this out, so someone can pay the full fee for a correction that is refused.

**Add before step 1:** "A mistake can be corrected, but you can't take a wholly different name, says the man who made the recording. For a wrong date of birth, correct the NID first [PV0054]." New departure fact PV0054: quote "পরিবর্তন করা যায় না, কিন্তু সংশোধন করা যায়।", at 0:00. Keep the Need to know.

### 5. Dalal scams, "Filing the complaint on OEP": a smooth road the sources don't show

a) Guide: "The complaint then moves from received, to inquiry officer appointed, to inquiry report, to arbitration, to settled or sent to the ministry [PV0012]." The portal's list also has "Complaint Not Established" and "Complaint Not Resolved". **Replace step 8 with:**
> 8. If the page gives you a reference number, write it down. The stages the portal can show are: received, inquiry officer assigned, inquiry report submitted, established or not established, arbitration, resolved or not resolved, and sent to the ministry [PV0012]. Go to every hearing you are called to.

(The guide's own Need to know asks whether a number is given at once, so "Keep the reference number" promised too much.)

b) The form has a box the guide leaves out, "অভিযোগপত্রে স্বাক্ষর (ফাইল)" (signature file). Receipts and the power of attorney may be up to 5 MB each. **Add to "Have ready":** "a photo of your signature, because the form has a box for it [PV0018]; receipts and a power of attorney up to 5 MB each [PV0007, PV0011]". New fact PV0018: `complaint_signature_attachment: অভিযোগপত্রে স্বাক্ষর (ফাইল)`.

c) **Change the opening line to:** "The names below are the portal's own, read on 17 December 2026 without logging in. Nobody we found has shown a complaint being filed, so the order of the boxes may differ."

d) "How it usually ends": OKUP's 85 complaints were made between November 2024 and June 2026. The online form opened on 30 July 2026. The reader is led to think this is what the online form brings. **Replace the paragraph's start and the compensation sentence with:** "**How complaints ended before the online form.** OKUP, a migrant workers' organisation, studied 85 complaints made to BMET between November 2024 and June 2026, before the form opened on 30 July 2026. 52 were still waiting, 28 were settled and 5 had stopped [PV0013]. Compensation covered 15% of what men had spent and 12% of what women had spent [PV0014]. Half of the settled cases brought Tk 30,000 to 50,000 [PV0019]." Keep the rest. New fact PV0019: "Half of the settled cases brought Tk 30,000 to Tk 50,000 in compensation." (same saved article).

### 6. Visa-check app "on Google Play": can send someone to a foreign firm's app

answered.csv says no BMET visa-check app was found on Google Play on 17 December 2026, and that apps there called BMET and BMET Check belong to foreign firms. Only Saudi was looked at. Still telling readers to use one: FAQ "How do I check my visa is real?" [F0101]; Dalal scams 103 [S0067]; Qatar 814 [B0014]; Singapore 508 [B0045, B0047].

**In each, cut the words about the app and put:** "BMET says it has a visa-check app, but we found none by BMET on Google Play on 17 December 2026. Apps there with BMET in the name belong to other firms: don't type your passport number into them." Keep the old ids on the first half and register the search as a fact in each guide.

### 7. Disabled child's allowance: figures right, sources wrong in three guides

The official page is right as cited: Tk 2,000 a month, paid as Tk 24,000 once a year, for 7 years, changed 7 October 2026 (opened again today). But Jordan 2109 [R0114, R0115], Qatar 3007 [GE0001, B0110] and Singapore 2661 [B0165, B0166] give the new amount and cite a 2023-24 report that says Tk 1,000 for 5 years.

**Copy services PV0021 and PV0013 into each guide's facts.csv and write:** "... reserves 0.5% of HSC admission seats for them [old ids]. It also pays Tk 2,000 a month for 7 years for a migrant's disabled child [copy of PV0021], at most 2 children per worker [copy of PV0013] (how to apply: see ...)." Drop "until 2025 it was ...": nobody needs it to act.

In Services, "Until 2025 it was Tk 1,000 a month for five years [GV0037, GV0038]": the source is the 2024 round. **Write:** "In the 2024 round it was Tk 1,000 a month for five years [GV0038]." Add to the Need to know: "Do children chosen before 2026 now get Tk 2,000 too?"

### 8. FAQ, "How do I see whether my agency has applied": one promise without a source

"An empty list means no agency has applied in your name." has no id, and the video says only what appears if they have applied (Lerb-KN6gdA, 2:11). A worker could accuse an honest agency, or an agency could have used another registration. **Replace with:** "If the list is empty, ask the agency for the reference number of its application and look again. Don't pay the rest on its word alone."

**Add after "Look in your own OEP account. You don't have to ask the agency.":** "The steps are as two people showed them in July and August 2026 [PV0050, PV0053]."

## Should fix

9. **South Korea lost the police clearance fee.** The removed question was the only place in the guide with an amount (PF0001 and R0248 are no longer cited). In Step 7, after "pay by treasury challan or online [R0247, R0244]", **add:** "The fee is Tk 1,500 until 20 December 2026 and Tk 1,725 from 21 December [R0247, PF0001]."

10. **Police clearance fee from 21 December is right** (the portal's notice: Tk 1,500 + 15% VAT Tk 225 = Tk 1,725). The notice adds that the bank's, card's or mobile wallet's charge comes on top. Departure step 4, **write:** "From 21 December 2026 the fee is Tk 1,725, plus the payment company's charge [PF0001]."

11. **Police clearance, missing from the portal's own rules** (same saved page): an old MRP with no address in it needs an attested copy of the NID, birth certificate or ward councillor's certificate as proof (rule 3); someone else may collect only with a signed authorisation letter (rule 7). **Add to the how-to**, citing a new fact from pcc-fee-notice-2026-12. Also step 6: the union parishad certificate is one channel's word; **write** "one channel also says a character certificate from the union parishad [PV0006]".

12. **Tk 250 smart card fee:** fairly told where it is explained (abolished 1 December 2024, reported free 22 September 2026, still in the charter). But the cost lists still charge it with no note: Cambodia 124, 353; Italy 123, 364; Kyrgyzstan 115, 292; Malaysia 508, 776; Saudi 556 (the other batch). Germany's sum "about Tk 7,150" includes it. **Add in each:** "(abolished in December 2024, still in BMET's charter)"; Germany: "about Tk 6,900, or Tk 7,150 if the Tk 250 is taken".

13. **OEP live photo:** the portal warns that the photo can't be changed elsewhere in the system for a set number of days (365 unless the site sets another number), until you enrol in training. The guide says only to use good light. **Add to step 5:** "You may not be able to change it for up to a year [PV0067]." New faq fact: "দ্রষ্টব্য: লাইভ ছবি আপডেট করার পর" with the rest of that line from app.js.

14. **FAQ, "How do I check that my smart card is real?":** [PV0061] is a teacher talking about fake visas for Malaysia (8:44 to 9:05), not clearance cards. **Write:** "because forgers build their own websites; a training-centre teacher says they do it with visas [PV0061]".

15. **Gulf medical:** the advice to take a blood test and chest X-ray first is from a class about Malaysia [PV0052]. **Write** "as a training-centre teacher tells a class of mostly Malaysia-bound workers". The steps also don't say when to book. **Add to the top:** "Don't book before the job and visa are settled with your agency: the certificate is good for two months for the visa [D0096]."

16. **Real passport SMS:** the same video says they come from the name "ePassport BD" (k-qQ5MhuRKQ, 10:19). Useful next to "never contains a link"; add it with a new fact.

17. **Dalal scams lost MB0070 and one true point:** the OEP module is to bring the DEMOs' and BMET's complaints into one system. It tells a person that a paper complaint at the DEMO should reach the same place. **Put back after item 1:** "BMET says the district offices' complaints are to go into the same system [MB0068]."

18. **LOG.md** says "two people" and "18 questions answered". After items 1, 5 and 6, change "OEP's inner pages ... may be switched off for some workers" to say that the script shows the New Application button is hidden for some.

## Checked and right

- Ids lost: FAQ F0078 (police.gov.bd still shows the old Tk 500) and F0216 (Ami Probashi's PDO fee): both rightly dropped. No ids lost in the other country guides. No cited PV id is undefined.
- Addresses opened on 17 December 2026: employee.oep.gov.bd, www.oep.gov.bd (agencies, employee-card, Download menu with PDO Certificate, PDO Enrollment Card, Employee Card), training.oep.gov.bd (both PDO pages), raims.oep.gov.bd, epassport.gov.bd, pcc.police.gov.bd, wafid.com (Book an Appointment, Appointment Slips, Medical Examination Result), portal.wewb.gov.bd and its check page, wewb.gov.bd. www.epassport.gov.bd refused my tool, so keep the form without www. oc.bmet.gov.bd (Qatar 624) did not answer: say "the old address" there. The agency list writes licences as RL0579, as the guide says.
- Wafid: USD 10 and 25, free correction through the centre, 26 days, the unfit list. Passport: papers by age, 5 years and 48 pages under 18, call centre, one month for a printing mistake.
- PDO: Tk 202, the order of the buttons, one year by two people with the gap named. Corrections at the DEMO since 16 October 2026. PKB borrowers: told as single voices.
