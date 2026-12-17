# Check of money-back (17 December 2026)

**Checked:** every sentence with an MR id, and the uncited advice, in "I paid and did not go…" and "Where to complain and get help" of `global/dalal-scams/doc.md`; the FAQ, Services and Saudi pointers; the old lines that were cut. The deadlines were read against the laws on bdlaws.minlaw.gov.bd, fetched today, including the schedules, which are separate PDFs there. I read the law, not court practice: a lawyer at the legal aid office should still read the cheque, village court and three-year parts.

**New facts needed.** The batch's last id is MR0102. The replacements below use these free ids; add each to `facts.csv` first. `B` = https://bdlaws.minlaw.gov.bd

| id | claim | where |
|---|---|---|
| MR0103 | Village Courts Act, schedule part 1, item 5: Penal Code 403, 406, 417 and 420 when the sum is not over Tk 3 lakh | B/upload/act/2024-06-05-13-36-04-938___schedule.pdf |
| MR0104 | Village Courts Act s.6A(a): a criminal matter must reach the chairman within 30 days of the offence | B/act-details-938.html (already saved) |
| MR0105 | Village Courts Act s.17: police don't stop a cognisable case because of this Act; a criminal court may send such a case to the village court | same |
| MR0106 | Village Courts Act s.8(2): a 3-2 decision can be appealed within 30 days (money claim: Assistant Judge; criminal: first-class magistrate) | same |
| MR0107 | Village Courts Act s.6(1)-(2) and 3(2): both sides live in that union, or one there and one in another union; a money claim isn't heard if a child's interest is involved, if the contract has an arbitration clause, or if the government is a party | same |
| MR0108 | Limitation Act, First Schedule, art. 97: money paid for something that then fails, three years from the date of the failure; art. 62: money received for the plaintiff's use, three years from when it was received | B/upload/act/2023-02-14-13-52-42-88___Schedule.pdf |
| MR0109 | Legal Aid Act s.21B(2)-(3): court only after mediation fails, and the office's report must be filed with the case | already saved, bdlaws-legal-aid-amendment-2026.md |
| MR0110 | CrPC Schedule II: 406 not bailable; 420 bailable; police may arrest without a warrant for both | B/upload/act/2026-05-05-11-47-47-Schedule-II.pdf |
| MR0111 | CrPC s.345(6) and (8): a settlement acquits the accused; the court can send a case that may be settled to the Legal Aid Officer, keep the agreement on record and order it carried out | B/act-details-75.html |
| MR0112 | Trafficking Act 2026 s.27: offences can't be settled, no bail as of right; s.24: pressing a victim to settle, 2 to 5 years; s.25: a false case to harm someone, 2 to 5 years | already saved, bdlaws-hmspsa-2026-full.txt |
| MR0113 | Tax-free income limit Tk 4 lakh a year from the Finance Bill passed 29 June 2026 | Dhaka Tribune, UNB, Observer (seen in search results only; open and save one before using) |

## Problems, worst first

### 1. Cheque: a reader can think mediation stops the 30-day notice clock
**Sentence:** "The days spent there don't count against your time limit [MR0053]. Go in the same week that it bounces."
**Law:** s.21B(4) leaves mediation time out of "তামাদির মেয়াদ" when the *case is filed*. It says nothing of the 30-day notice in s.138(b), which is a condition of the offence. Someone in Cumilla or Sylhet who goes to mediation and sends no notice may lose the cheque case. The guide also leaves out that he needs the office's report to file.
**Replace with:** "Send the written notice of step 2 within the 30 days all the same. The law leaves the days of mediation out of the time limit for filing the case [MR0053]. It doesn't say that they stop the 30 days for the notice. If mediation fails, get the office's report: the court needs it with your case [MR0109]. Go in the same week that it bounces, and ask the office to write down your last day for court."

### 2. Cheque: it comes too late in the plan
**Sentence (This month):** "He gave you a cheque: put it in the bank. If it bounces, you have 30 days to send a notice".
**Law:** six months from the date on the cheque, or its own validity if shorter (s.138(a)), then 30 days from the bank's news. "This month" can be past both.
**Add to Today, after 4:** "**Did he give you a cheque?** Look at the date on it now. It must reach the bank within 6 months of that date [MR0043]. If it has already bounced, count 30 days from the day the bank told you: the written notice must go out by then [MR0044]. See If his cheque bounces." Keep the line under This month, starting "If you haven't yet,".
**Also:** the general letter under This week is not a cheque notice. Add to step 2 of the cheque part: "Name the cheque: its number, date, bank and amount, and ask for that amount. A general letter asking for your money may not be enough." (Our reading of s.138(b), "the said amount of money"; mark it as ours.)

### 3. Three years: the guide never says from which day
**Sentences:** "A suit for money must be filed within three years, unless he has admitted the debt in writing [MR0087]"; "The time limit is three years…"; Saudi guide, "Do it within three years, unless he has admitted the debt in writing [MR0004]".
**Law:** the High Court used article 97, "the date of the failure". Article 62 runs from the day the money was received. In the 2024 case the first refusal counted, not the later broken promise. The admission must be in writing, signed, and made *before* the three years end (s.19).
**Replace "Before three years pass", first sentence, with:** "A suit for money must be filed within three years. The High Court counted from the day the deal failed, not from his last promise [MR0087, MR0088]. Another line of the law counts from the day he got the money [MR0108]. To be safe, count from the day of your first payment: this is our advice. Only a paper he signs before the three years end, saying that he owes you, starts the count again [MR0063]."
**Replace in Sue for compensation:** "**The time limit is three years.** To be safe, count from your first payment. It starts again only if he admits the debt in writing and signs it before the three years end [MR0087, MR0063, MR0108]."
**Saudi guide:** "Do it within three years, counted to be safe from your first payment, unless he has admitted the debt in a paper he signed before they ended [MR0004]."

### 4. Village court: it also takes cheating up to Tk 3 lakh, with 30 days, and the guide doesn't know
**Where:** "What it can do" names only money owed on a paper; "Section 31 or sections 406 and 420?" is silent. findings.md lists this as unchecked. It is now settled: 406, 417 and 420 up to Tk 3 lakh are in the first part of the schedule.
**Why it matters:** (a) someone with no receipt is told he has no village court, but a cheating complaint isn't limited to money owed on a document; (b) its deadline is 30 days, not 60; (c) a magistrate can send a small 406/420 case back to the village court. Section 31 isn't in the schedule.
**Replace "What it can do" with:** "**What it can do:** order someone to pay money owed under an agreement, a receipt or another paper, up to Tk 3 lakh [MR0036]. It can also hear a complaint of cheating or breach of trust (Penal Code 406, 417 and 420) of up to Tk 3 lakh and order compensation [MR0103]."
**Replace "The deadline is short" with:** "**The deadlines are short.** For money owed on a paper: 60 days from the day the right to claim arose [MR0037]. For cheating: 30 days from the day it happened [MR0104]. The law doesn't say which day counts when a broker keeps promising. Count from the earliest: the day he should have sent you or paid you back. A new promise may not give you new days. This is our advice."
**Add to "Section 31 or sections 406 and 420?":** "For Tk 3 lakh or less, a magistrate can send a 406 or 420 case to the village court [MR0103, MR0105]. Section 31 isn't on the village court's list."
**This month, first road:** "He lives in your area, and the sum is Tk 3 lakh or less: the village court. Apply within 30 days if you complain of cheating, 60 days if you have a paper [MR0036, MR0037, MR0103, MR0104]." Move it to This week.
**Saudi guide:** "within 60 days of the day he refused to pay or missed the date he promised [MR0003]" is stated as law; the law says only "the cause of action". Write: "Apply within 60 days of the day the right to claim arose; to be safe, count from the day he should have sent you or paid you back [MR0003]." The Malaysia guide (item 4, "A village court can order money owed…") has no deadline: add the same.

### 5. "If a village court can hear your claim, an ordinary court can't" can make a man give up
**Sentence (Sue for compensation):** "Small debts: if a village court can hear your claim, an ordinary court can't [MR0095]."
**Problem:** s.3(1) does say this. But the reader who paid Tk 2 lakh a year ago has missed the 60 days and now reads that no court is left. The Act doesn't say what happens then.
**Replace with:** "**Tk 3 lakh or less:** the law sends these claims to the village court, not an ordinary court [MR0095]. If its days have passed, don't give up: ask the legal aid office, 16699, which court takes it now. Mediation there has no such limit that we found [MR0054]."
**Need to know:** "If the village court's 60 days have passed, does a civil court take a claim of Tk 3 lakh or less?"

### 6. Trafficking: "most end in a settlement for money", with no warning that the law forbids it
**Sentence:** "Independent TV reported in 2024 that most of these cases end in a settlement for money [MR0086]."
**Law:** 2026 Act s.27, not compoundable; s.24, pressing the victim's side to settle is a crime; s.25, a false case to harm someone, 2 to 5 years. People are often told to file "trafficking" to frighten a broker.
**Add after it:** "In law these cases can't be settled, and anyone who presses you or your family to settle can get 2 to 5 years [MR0112]. Don't file one only to frighten a man who took your money: a false case made to harm someone also carries 2 to 5 years [MR0112]."

### 7. The order of This week: advice comes last, after the letter and the complaint
**Now:** 1 letter, 2 his answer, 3 BMET, 4 licence, 5 call 16699 "before you go to the police".
**Problem:** the letter warns him before anyone has told the reader whether his own papers are safe. Section 33 can reach a buyer of a visa (the guide says so), and the letter and BMET form are his own signed account of the deal. A man about to run is also warned first.
**Change:** make the call step 1, reworded "**Call 16699 before you write to him, complain or go to the police.**" Then BMET, licence, letter, his answer. Add to the letter: "If he is packing up, or has taken money from many people, don't write first. Go to the police or the ministry with the others, and send the letter after. This is our advice." Don't wait for the line to answer if a deadline above is close.
Nothing else in the order destroys evidence. "Save the proof twice" and "keep the originals" are right.

### 8. Settling: nothing on what signing does
**Sentences:** "The two sides can settle a case under 406 or 420 [MR0030]"; "don't sign "received" until the money is in your hand".
**Law:** a settlement acquits the accused (s.345(6)). The court can also record the agreement and order it carried out (s.345(8)), which the guide misses: it is the safest way to settle.
**Replace the first with:** "The two sides can settle a case under 406 or 420 [MR0030]. Once settled, he is acquitted [MR0111], so don't settle on a promise. Ask the court to send it to the Legal Aid Officer and to keep the agreement on its record: then it can order him to keep it [MR0111]."
**Bail, add:** "Section 406 and section 31 are not bailable, so bail is up to the court. Section 420 is bailable: he has a right to it [MR0110, S0165]. So arrest alone may not press him for long."

### 9. Section 21C: the guide is too hopeful
**Sentence:** "a court can enforce it, in the districts where this part of the 2026 law has started [MR0055]".
**Today's bdlaws text** notes a start date for 21B (the 30 districts) and none for 21C, only that the government will name one. Section 35(2) keeps older notices alive, so some districts may have it.
**Replace with:** "**The settlement may be as strong as a court order.** The 2026 law says so once both sides have signed and the Chief Legal Aid Officer has certified it [MR0055]. But the law's own page shows no district where this part has started (17 December 2026). Ask: "Is section 21C in force here?" If not, get dates, amounts and his signature in the paper: then you can sue on it [MR0063]."

### 10. The free lawyer: the limit has no number
"Below the tax-free limit" tells a villager nothing. After checking MR0113, add in Dalal scams and the Saudi guide: "(Tk 4 lakh a year for most people since the budget of June 2026)". Sources disagree on the figure for women and people over 65: don't give one.

### 11. BMET counts from the official cost: a 2019 finding in the present tense
**Sentence:** "BMET counts from the government's official cost for the job, whatever you really paid [MR0021]." Source: RMMRU, October 2019.
**Replace with:** "A 2019 study by RMMRU, a migration research group, found that BMET counts from the government's official cost for the job, whatever you really paid [MR0021]."

### 12. Advice that is ours but isn't marked
Uncited and unmarked: the sample letter; "You may refuse a small offer. Before you sign…"; "Go or call every week"; "bring every original and two sets"; the three things to put in a salish paper; "What makes it fail" (cheque). All are safe except as said above. Add one line under the heading: "Where a step has no source number, it is our own advice." Whether a small sum at BMET ends the claim is rightly left as a Need to know; move that warning up, next to "Before you sign": "We don't know whether taking a small sum ends your claim. Ask 16699 before you sign."

### 13. Smaller
- **Cheque, "a cheque from an account that isn't his":** the case lies against the person whose account it is and who signed. Write: "If the cheque is from someone else's account, the notice and the case go to the person who signed it, not the broker. Ask 16699."
- **Village court, missing:** "If the vote is 3 to 2, the side that loses has 30 days to appeal [MR0106]." And: "It also works if he lives in another union, as long as it happened in yours. It can't hear a money claim if your contract says disputes go to arbitration [MR0107]."
- **"You can be ordered to pay him up to Tk 50,000" [MR0031]:** add "and jailed up to 30 days if you don't pay" (CrPC 250(2A), same saved page).

## Right as it stands
- Cheque: 6 months, 30 days, 30 days, one month; notice by hand or registered post; Tk 5 lakh split between courts (Act 65 of 2026); Tk 3 lakh for mediation; all 30 districts match the gazette and bdlaws.
- Village court: Tk 3 lakh, 90 + 30 days, then 60 days to go to court; no lawyers.
- OEM Act as amended in 2023 and 2026 (Act 42): s.31 penalty, first-class magistrate, 4 + 2 months, s.31 can't be settled or bailed as of right, s.28, 37, 41, 43. The Act sets no deadline for a section 31 case.
- 406 and 420: penalties, and that they can be settled.
- Legal aid: advice and mediation free for anyone; who gets a lawyer; 16699 and +8809612316699.
- The sums for BMET (about Tk 48,000 and Tk 36,000 for each one settled).
- Lost text: I found nothing true that was cut and not moved. The BMET, WARBE and RMMRU lines are still there.
- findings.md is right that the Tk 1 lakh income limit is old.

## Not checked
The videos behind the lawyers' quotes; court fees; whether courts in practice take small claims after the 60 days; the 2025 notice that findings.md says covered 21C.
