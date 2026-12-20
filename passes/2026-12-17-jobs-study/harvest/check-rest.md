# Check of the rest notes (rest01 to rest19)

## How the sample was drawn

The notes are 2,551 lines in `harvest/notes/rest01.ok.jsonl` to `rest19.ok.jsonl`. They were copied at 15:41 on 20 Dec 2026, while another agent was editing rest01 to rest04, so line numbers in those four files may have moved since. Each line below also gives the video id. The `.jsonl` files were not touched.

The draw used Python `random.seed(20261220)`. Eight notes from each of 19 files would make 152, more than 150, so the sample is 7 random notes from each file (133) plus 17 more drawn at random from the remaining use-3 notes. It came out at 55 use-3, 83 use-2 and 12 use-1 notes.

For each note the checker read the transcript from 120 seconds before the note's second (`s`) to 120 seconds after it. The checker also read the video's first 40 seconds, its description, every line in the transcript that mentions WhatsApp, a phone number or contact, and the seller signs in `roads/seller-signs.csv`. Some transcripts put their timestamps mid-line, and in 17 sampled notes the first extraction left the window empty. Those windows were rebuilt by splitting at every timestamp and checked again. In two of the 17 (rest12 line 41, quote at 3:25 against s=366; rest09 line 53, quote at 6:05) the quote sits far from the `s` the script gave it, so for some of these transcripts `s` can't be trusted.

## Error rates (150 notes)

| Error | Notes | Rate |
|---|---|---|
| Wrong fact (a number, a step, who pays, or something the speaker didn't say) | 5 | 3.3% |
| Drops a "but" or condition that follows | 6 | 4.0% |
| Turns one case into a general claim | 1 | 0.7% |
| `kind` wrong | 6 | 4.0% |
| `gain` wrong | 3 | 2.0% |
| At least one of the above | 19 | 12.7% |
| Claim itself wrong or misleading (fact, "but" or generalises) | 12 | 8.0% |

- No currency, lakh/thousand or month/year mix-ups were found.
- The fact errors are added detail: a reason the speaker didn't give, "the employer pays" when he didn't say who pays, "on top of" the basic when he said the opposite, a step put in the wrong order, and an interviewer's half-question kept as fact.
- `kind` errors lean one way: a news report or narrator's line marked `official` (2), and directions or market descriptions marked `own` (2).
- **rest04 has no `kind` or `gain` on any of its 144 notes.** The 7 rest04 notes in the sample are not counted as errors above. Suggested values for them: line 122 opinion/none, 141 own/none, 66 opinion/none, 59 opinion/none, 44 heard/sells (he owns a Japan student agency), 125 own/none, 19 opinion/none.
- Not counted as wrong, but unverified: in a few notes part of the claim lies outside the four-minute window (rest04 line 122 "only a few countries", parts of rest12 line 91, and several more marked in the checkers' notes).

## Wrong notes

**rest01 line 138** (pN3XU4lwuVM, use 2, sample S2): generalises.
- Note says: Scammers use popular YouTubers' photos and videos with an IMO number to take money for visas; the YouTuber himself does no visa work.
- Transcript: [5:19] We do no visa-related work. [5:22] They are using OUR photos and videos and giving an IMO number; people call that IMO number and are cheated. Don't make this mistake.
- Corrected: *Scammers use this channel's (Nazmul The Great's) photos and videos with an IMO number and cheat people who call it; the channel itself does no visa work.*

**rest01 line 100** (4fGxJm7xiqk, use 2, sample S5): fact.
- Note says: While you are still in Bangladesh you hold the power, because the broker earns only if you go; once in Cyprus the broker holds it.
- Transcript: [10:00] While in Bangladesh the power is in your hands; once in Cyprus it is his: he can keep your passport and you can do nothing, and in the first year you won't understand the country. So settle everything before going, never pay 100% in Bangladesh, hold back at least 3-4 lakh taka (his profit) until you get the visa papers. He never says the broker 'earns only if you go'.
- Corrected: *While you are still in Bangladesh you hold the power; once in Cyprus the broker can keep your passport and you can do nothing. Settle everything before you go and hold back at least Tk 3-4 lakh (the broker's profit) until you have the visa papers.*

**rest03 line 95** (GIfAbozT_eE, use 2, sample S21): kind should be opinion.
- Note says: Seychelles speaks English and the local Creole; everyone can speak English, so foreigners should work on their English.
- Transcript: Language is English and local Creole; everyone can speak English; foreigners must give English top priority. A general statement about the country, not something he saw happen to others.

**rest04 line 122** (vQX4vFwGR34, use 3, sample S22): drops a "but".
- Note says: BOESL has no brokers or branches: you apply online, then sit a practical test of the trade; it works with only a few countries (he names Jordan and South Korea), costs little, and the appointment letter states pay and benefits in writing.
- Transcript: [0:39-0:46] BOESL has no brokers or branches; fully online, then a viva. [0:53] Practical test of the trade. [1:52] BOESL sends you at nominal cost, [1:57-2:07] BUT competition is very high: of 1,000-2,000 people maybe 10-20 are taken. [2:11] Appointment letter states pay and benefits in writing. 'Only a few countries / Jordan and South Korea' not found in window. He says he represents neither BOESL nor brokers; desc 'agency' flag is the topic, not a sale.
- Corrected: *BOESL has no brokers or branches: you apply online and sit a practical test of the trade; it costs little and the appointment letter states pay and benefits in writing, but competition is very high (he says perhaps 10-20 taken out of 1,000-2,000).*

**rest05 line 59** (iqerLe4-DSg, use 2, sample S33): fact.
- Note says: On a hospital cleaner visa his actual work is caring for patients on the ward and carrying patients' files with the doctor, eight hours, with no overtime because the hospital has many staff (June 2024).
- Transcript: [0:49] B: 'we care for patients on the ward'; [0:51] carrying patients' files with the doctor is the interviewer's half-question, B never confirms it; [0:57] eight-hour duty; [1:03] no overtime, hospital has many staff.
- Corrected: *On a hospital cleaner visa he says his actual work is caring for patients on the ward, eight hours, with no overtime because the hospital has many staff (June 2024).*

**rest06 line 7** (meMJ8dwVcXo, use 2, sample S41): fact.
- Note says: He says some companies pay food money on top of the RM1,700 basic and many don't.
- Transcript: [4:16] 'from this 1,700 basic, many companies give food money, many don't'; he never says 'on top of'; [4:40-5:00] he then deducts RM300 for food and personal costs from the RM1,700, leaving RM1,400 (Tk 42,700).
- Corrected: *He says many companies give food money and many don't; he budgets at least RM300 a month for food and personal costs out of the RM1,700 basic, leaving about RM1,400 (Tk 42,700) to send home.*

**rest09 line 114** (65iRemT_gYk, use 2, sample S61): fact; gain should be sells.
- Note says: When a UAE work permit is approved the employer pays two things: insurance of 185 dirhams and the labour fee, about 1,450 dirhams for a category-2 company or 3,450 for category 3; each payment has an MB number an honest intermediary will give you.
- Transcript: [0:00] Urdu: at that time two things are paid, your insurance 185 dirham and your labour fee, about 1450 in 'two', about 3450 in 'three'; the labour fee has an MB number that crooks never give and straight dealers do. He never says who pays (not 'the employer'). His website zbapexuae.ae (Global Visa, Business Setup, PRO Services) is shown at 1:21-1:54.
- Corrected: *When the UAE labour contract is approved two payments are made: insurance of 185 dirhams and the labour fee, about 1,450 dirhams in category 2 or 3,450 in category 3; the labour fee has an MB number that an honest intermediary will give you. (Who pays is not said.)*

**rest12 line 91** (leCzyEregVU, use 2, sample S78): kind should be heard.
- Note says: BBC found the ring first takes people to the Middle East and then on to Russia, with a Kolkata man acting as go-between and a man in Russia, known as Prasad, arranging their stay and their joining the army; the agency's chief admitted dealing with both.
- Transcript: [~9:50] BBC's investigation found the ring takes victims first to the Middle East, then to Russia. Kolkata go-between, Prasad's role and the agency chief's admission not found in window (contact lines: Prasad declined comment, Dipak Debnath did not respond). It is a news investigation, not an official rule or paper.

**rest12 line 41** (xjC98pXHVgU, use 3, sample S80): gain should be none.
- Note says: He says many Bangladeshis can't tell a seasonal from a non-seasonal Bulgarian visa; check the work permit's category before paying. A non-seasonal (long-term) permit leads to a residence card you can renew; a seasonal one doesn't.
- Transcript: Quote is at [3:25-3:47], not 6:06 (outside window, found in full transcript). Bangladeshis can't tell seasonal from non-seasonal; agencies take Tk 12-14 lakh for a 6-9 month seasonal visa; check the work permit's category before getting the visa; long-term leads to a TRC you can renew, seasonal doesn't. At [5:48-5:53] he says: we don't talk on phone, give no contact, do no visa work; scammers put imo numbers on his videos.

**rest13 line 44** (QBC2NRRRVC8, use 3, sample S86): drops a "but".
- Note says: After the iqama number, register a bank account, an Absher account and the Qiwa platform, then tell the current sponsor you have found someone to transfer to.
- Transcript: [1:57-3:37] After iqama number register bank account, Absher, Qiwa; tell current kafeel you found someone; the current kafeel must send the transfer request on Qiwa, new kafeel and you accept; you cannot transfer without the kafeel's consent; if under two years and he won't make the iqama or terminates you, you cannot transfer and must go home.
- Corrected: *After the iqama number, register a bank account, Absher and Qiwa, then tell the current sponsor you have found a new one; for household workers the current sponsor must send the transfer request on Qiwa, and the new sponsor and you accept it. No transfer is possible without the current sponsor's consent.*

**rest14 line 25** (yITFiDVLyAE, use 2, sample S94): kind should be own.
- Note says: Drivers are sent destinations as WhatsApp location pins and must drive by them across large areas; he says newcomers who can't read map locations struggle at first.
- Transcript: [4:42] 'The locations they send us on WhatsApp, we have to drive by them'; [4:47] if you don't understand locations it is very hard when new. He is describing his own driving work ('us').

**rest15 line 37** (cNcwjBo8SRQ, use 2, sample S105): drops a "but".
- Note says: He says the normal Takamol route is to book an appointment on the Takamol website, sit the test at the centre named on your ticket, and get pass or fail by email; done normally it costs about 7,000 to 8,000 taka.
- Transcript: [0:59] book appointment on Takamol website; [1:06] centre named on ticket; [1:17] pass/fail by email; [1:34] normal costs 7-8 thousand, by contract 20-22 thousand; [1:56] but 7-8 thousand is if you can't get a token yourself and take the ticket through us.
- Corrected: *He says the normal Takamol route is to book an appointment on the Takamol website, sit the test at the centre named on your ticket, and get pass or fail by email; he puts the normal route at 7,000 to 8,000 taka when the ticket is booked through his agency because you couldn't get a token yourself.*

**rest16 line 90** (Z8J_0Mkygac, use 2, sample S107): kind should be opinion.
- Note says: People who escape or are rescued usually have no passport, are often held in detention as illegal migrants, and are sometimes charged as cyber-criminals themselves.
- Transcript: [7:40] Rescued people have no passport or valid papers; [7:45] often held in detention as illegal migrants; [7:50] police often can't prove coercion/debt bondage legally; [7:59] so the victim is put in the dock as a cyber-criminal. This is a Jamuna TV narrator's general line, not an official rule or paper (opinion, or heard as a news report).

**rest16 line 61** (YBvttiqcMOY, use 2, sample S108): drops a "but".
- Note says: Protesters say the 13,000 dropped never had their file sent to a single Korean company even once; one says he would have no complaint if he had been sent and rejected.
- Transcript: [1:16] Protester: the 13,000's files never went to any company even once; [1:18] if my file had gone and I'd been rejected I'd have no claim. Right after, [1:31] ministry: under Korean rules a roster entry lasts two years and [1:40] the Korean EPS authority deletes it automatically; they are trying to send those dropped on priority and asking that no new test be held until the backlog goes.
- Corrected: *Protesters say the 13,000 dropped never had their file sent to a single Korean company even once; one says he would have no complaint if he had been sent and rejected. The ministry replied that under Korean EPS rules a roster place lasts two years and is deleted automatically by the Korean side, and said it is trying to send those dropped on priority.*

**rest16 line 85** (V2yNrb-al9Q, use 2, sample S111): kind should be opinion; drops a "but".
- Note says: Chinese companies in Brunei pay a monthly salary, while Bangladeshi-run companies pay by the day; the company gives a room in a camp where Bangladeshis live together.
- Transcript: [3:12-4:06] Pay is good only at Chinese companies (labour 35-40 a day) vs Bangladeshi-run companies 30-35 daily; monthly salary at Chinese companies, daily attendance at Bangladeshi ones: when it rains work stops and so does my pay, but food costs still run (even at the lowest about Tk 20,000 a month). Housing: company camp. He describes the market in general, not his own job.
- Corrected: *He says Chinese companies in Brunei pay better (35-40 a day for labour) and monthly; Bangladeshi-run companies pay 30-35 a day by attendance, so rain days earn nothing while food (at least about Tk 20,000 a month) is still your cost; the company gives a room in a camp.*

**rest19 line 94** (eEAf2PSaqY4, use 2, sample S130): fact.
- Note says: The test at the agency in Bangladesh has three parts: grammar multiple-choice, a short written piece in English, and a spoken interview; then a medical, an offer letter, and about three months of visa processing, during which you do the TTC training and give fingerprints.
- Transcript: [2:26-3:51] EPT test at the agency: grammar MCQ, written English, viva; then medical, offer letter, ~3 months visa processing during which you do TTC training; fingerprints at the TTC are given after the visa arrives, when you submit the certificate. Seller confirmed: at [12:28-12:39] he gives his Bangladesh number for people to come through him.
- Corrected: *The test at the agency has three parts: grammar multiple-choice, a written English piece, and a spoken interview; then a medical, an offer letter, and about three months of visa processing, during which you do the TTC training; when the visa arrives you submit the certificate and give fingerprints at the TTC.*

**rest19 line 95** (eEAf2PSaqY4, use 2, sample S131): drops a "but".
- Note says: On landing, Transguard staff wait at Dubai airport with a banner; show your visa copy and they take you to the Jebel Ali 6 camp, where room and food are free until you start; next day photos, visa medical and fingerprints.
- Transcript: [4:18-5:43] Transguard staff wait with a banner; show visa copy; taken to Jebel Ali 6 camp; room and food paid by Transguard until you join; next day photos, visa medical, fingerprints. Right after: if a minor problem they treat and retest, but if a major problem shows on the medical they send you straight home.
- Corrected: *Add: if the Dubai medical finds a serious problem, Transguard sends you straight back to Bangladesh (minor problems are treated and retested).*

**rest19 line 25** (iMb6Lztwm3E, use 2, sample S133): kind should be opinion.
- Note says: The Brahmanbaria TTC is in Sinair village; from Dhaka or Sylhet go by road to Brahmanbaria town then by CNG auto-rickshaw; by train from Chittagong, Sylhet or Dhaka get off at Akhaura station, the nearest.
- Transcript: [~0:45-1:30] TTC is in Sinair village, Brahmanbaria; by road from Dhaka/Sylhet come to Brahmanbaria then CNG to the TTC; by train from Chittagong, Sylhet or Dhaka come to Akhaura station, the nearest. These are directions he gives, not something that happened to him.

**rest13 line 53** (42sk40zIFkQ, use 3, sample S146): gain should be unclear.
- Note says: He says when women run from a job, the sponsor or company often files a case, and because of it many women sit jobless in Saudi Arabia for years and cannot go home.
- Transcript: [3:22-3:43] Women often flee and become illegal; in many cases the kafil or company files a case; because of it many women sit jobless in Saudi for years and can't go to Bangladesh. Description lists his WhatsApp and a mobile number 'for talking directly', so a service can't be ruled out.

## Flags (`flags-rest.csv`)

All 2,551 notes were read and 306 were flagged, one flag per note:

- **irregular (110):** free-visa and outside-sponsor work in Saudi Arabia, Qatar, Kuwait and the UAE; bought NOC or "partner" visa slots; working without papers or before a residence card (Greece, Spain, Serbia, New York); hundi and informal money swaps; using a friend's or rented delivery account; students working beyond their hour limit; border routes (Turkey to Greece with smuggler prices, Iraq through Iran or by speedboat, Canada to the US); paying police "tea money", airport "contacts", or to skip fingerprints and the medical; a raised age on a birth registration; hiding a job at a course interview; an invented asylum story; a bought VFS "VIP" slot.
- **private (68):** named or recognisable private people in trouble, for example Tajul Islam Mona, Sheikh Habib, Mosharaf Hossain, Sumon Mia, Rakib Hasan, Mohammad Amir Hossain, and someone accused of a crime (Abdullah Al Mamun Opu, Jasim Fakir). Unnamed victims are flagged only when place and family details make them recognisable.
- **names-agency (69):** claims against named agencies or firms, from news reports and raids as well as workers' stories. Examples: SRM Overseas, Runway International, Creative International, Dhanshiri Overseas, Platinum Overseas, Dream International, Marafie, Shan Travel Agency, Fab Cos.
- **seller (59):** recruiting channels' adverts, prices and success claims, and paid checking or booking offers. A seller's neutral fact about a rule is not flagged.

These calls were close:
- Not flagged as irregular: legal ways out for people without papers (Kuwait out pass, UAE fine waiver), notes that only warn, and the Greek crossing notes that read as deterrents (rest02 lines 163 to 168).
- I flagged two notes myself:
  - rest02 line 128 (a junior paid the German deposit in euros against taka at home): an informal money swap, flagged the same way as the hundi notes.
  - rest01 line 4 (stay on the Serbian 180-day visa after the company drops you, and find other work through local Bangladeshis): flagged as irregular.
- rest15 line 37 is flagged seller after the check: the Tk 7,000 to 8,000 is his agency's booking price.
- rest05 line 119 is flagged seller although the advice itself (go straight to a licensed agency) is sound.
- rest04 line 133 ("do the work you're given", for a Kuwait driver without a licence) is a judgement call.

## Corrections made (20 Dec 2026)

All edits are in `harvest/notes/rest01.jsonl` to `rest19.jsonl`. Each note was matched by video id and quote, and the line numbers above still held. After the edits, `scripts/harvest_check.py` passes all 2,551 notes and has rewritten the `.ok.jsonl` copies.

**The 19 wrong notes above:** all corrected as the check says. The six rest04 notes with suggested values were set to them too (lines 122, 66, 59 and 19 changed; 44, 141 and 125 already matched).

**rest04 `kind` and `gain`:** by the time of these edits every rest04 note had all six fields. Another agent had filled them in after the copy the check used. Those values were rushed: 59 notes were `heard`. So all 144 rest04 notes were rechecked for `kind` and `gain` against their transcripts:
- 48 `kind` values changed. 43 of them became `opinion` (rules, pay ranges and advice stated with no named source). The 4 `official` notes became `heard`. `heard` is now 24.
- No `gain` changed.

**Second pass over every use-3 note in rest01 to rest19 (795 notes), plus every rest04 note for `kind`/`gain`:** each note was read against its transcript, from about 30 seconds before the quote to about 90 seconds after, and against the full transcript where that window was too short. 221 notes were corrected:

| Error | Notes |
|---|---|
| `kind` wrong | 158 |
| Added detail | 54 |
| Dropped "but" | 42 |
| `gain` wrong | 3 |

Some notes had more than one error. Most `kind` fixes are TV news, narrators and explainer channels marked `official` or `saw`; they are now `heard`. The rest are directions, market descriptions or advice marked `own`; they are now `opinion`.

The patches, with the reason and timestamp for each, are in the scratchpad (`patches/A.jsonl` to `K.jsonl`) and were not kept in the repo.

**Close calls:**
- A presenter who reads out a rule stays `official`.
- A presenter who only summarises a rule in his own words is now `heard`.
- A portal shown on screen stays `official`.

**Still open:** 304 notes put a date in brackets in `c`, such as "(June 2024)". In some of them it is the video's publication date, not a date the speaker gave. The brief says `when` must not be the video's date. These dates were removed only where a checker confirmed they weren't said (8 notes in rest04). The rest were not checked.
