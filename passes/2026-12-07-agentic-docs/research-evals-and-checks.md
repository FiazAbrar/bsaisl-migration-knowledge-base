# Document checker: evaluation set and official checks

Research note, 7 Dec 2026. Scope: (1) where real sample documents can come from, (2) how to build fakes and genuine controls, with a first set of 46 cases, (3) the official online checks per country and document, and whether a program or only the person can use them.

How things were checked: repo files read on 7 Dec 2026; URLs marked "probed" were opened with curl from this machine (Bangladesh) on 7 Dec 2026 with made-up or no input, nothing submitted; everything else is from web search results (mostly news and third-party guides) and is marked as such. No CAPTCHA was bypassed, and bmet.gov.bd was not opened.

## 0. What exists now

- **Document checker (live code).** `navigator-bot/src/docs/reader.ts` turns a photo or PDF into a fixed `DocReading` (kind, country, website shown, up to 5 companies with number/status/expiry, job, payments, warning signs). `src/docs/assess.ts` applies fixed checks: official host of a register screenshot, status words, expiry (Gregorian only), a register lookup of the employer, fees to a personal account or cash, fee over the country cap (only Saudi has one: Tk 165,000), hours over the cap (Saudi 8, house workers 10), passport kept, visit visa for work, edits, mismatched names.
- **Current tests** (`test/docs/docs.test.ts`, `evidence.test.ts`) feed hand-written `DocReading` objects to `assess`. They never pass an image through the reader, so the reading step (the part most likely to fail on real paper) has no evaluation at all. There are no sample images or PDFs in the repo. `test/verify/match-eval.csv` (35 rows) evaluates employer-name matching only. `evals/questions.csv` evaluates chat answers, not documents.
- **Visa check** (`src/visa/catalog.ts`, `visa-verification/build-plan.md`): automatic for Malaysia (`my-imms`) and Maldives (`mv-xpat`); guided (person does the check, sends a screenshot) for Saudi, Qatar, UAE, Singapore, Kyrgyzstan, Cambodia, Korea, Oman; fallback for Kuwait, Jordan, Brunei, Italy, Japan.
- **Employer check** (`src/verify/catalog.ts`): automatic sources for Singapore (ACRA via data.gov.sg), Maldives, Jordan, Cambodia, Fiji, Cyprus, Belarus, Mongolia, France, UK, Brunei, Japan, Korea, Romania, Serbia; guided for Saudi (ZATCA VAT), UAE, Malaysia (SSM), Oman, Bahrain and others; fallback for Qatar.
- **Not in the bot:** any recruiting-agency licence check (RL number against OEP), any check of a BMET permission letter or clearance card, any QR decoding, any cross-document check (receipt vs the permission letter's cap).
- **Data already in the repo that the evals and checks can use:**
  - `agencies/activity.csv`: 3,162 rows from BMET's permission-letter list (May 2023 to 10 Dec 2025), 3,143 with a direct PDF link on objectstorage.ap-dcc-gazipur-1.oraclecloud15.com. By country: Saudi 1,194, Malaysia 1,116, UAE 100, Singapore 15, Qatar 10. The PDFs were downloaded once into `/tmp/bmetwork/pdf/` (temporary; assume gone) and can be fetched again from the `url` column without touching bmet.gov.bd.
  - `official-pdfs/bmet-saudi-permission-letter-2025-09-15.pdf`: M/S Asmacs (RL-1059), 23 kitchen workers for Maharah Human Resources Company, Riyadh, SR 800 + SR 200 food, 8 hours, cap Tk 50,000, Saudi block visa numbers and Hijri dates.
  - `data/oep-agency-list-2026-10-28.csv`: 2,859 agencies (Active 2,197, Expired 263, Cancelled 235, Suspended 157, Server Locked 7).
  - `datasets/prothom-alo-migration/extraction/scam-cases/scam-cases.jsonl`: 184 relevant cases; 26 are "fake visa or job offer". The document tricks it records are used for the fakes in section 2.

## 1. Sources of real sample documents

Privacy rule for all of them: the eval set holds no worker's name, passport, NID, phone, visa number tied to a person, or face. Employer and agency details are fine (they are what the checker reads). The repo is public (FiazAbrar/bsaisl-migration-knowledge-base), so see "Where to keep the files" at the end of section 2 before committing anything.

### 1.1 BMET permission letters (the best source; every country)

- **What:** BMET's approval for an agency to process clearance for a named employer: Bangla memo (agency, RL, address, mobile; employer name and address; posts, salary, benefits; the most the agency may take, "অভিবাসন ব্যয়") plus, in most files, BMET's English system printout ("Recruitment Permission Details/Letter" or 2025 "Check List") with permission ID (e.g. `SA-RL0484-2025-600166`), block visa number(s), employer, city, attestation, job table (`company-verification/research/cross-country.md` § 4).
- **Where:** list page `https://bmet.gov.bd/pages/miscellaneous-infos` (3,151 entries on 7 Nov 2026; bmet.gov.bd blocks automated access from some setups, so don't re-scrape it); the PDFs themselves on objectstorage, linked in `agencies/activity.csv` `url`. Examples: Saudi `.../office-bmet/2024/12/45605a4d40c14147875a9e7a5504c356...` (Orvil International, RL1322, 60 labourers); Malaysia `.../3a8abd43129a4452985beb211ca10bb1...` (Midway Overseas, RL0631, 310 posts); Qatar `.../ad5b05cf3d6b4b85be2c9aea7929aeba...` (Ar-Rafi Overseas, RL1790); UAE `.../ea00e530aa1845b0a29b5448ef5047de...` (Ezzy Services, RL1573, 100 female cleaners); Singapore `.../59a0e43c951b455ab8356577910766b2...` (BRAC Probashbandhu, RL1199). Full URLs in the csv.
- **Coverage gap:** nothing after 10 Dec 2025; newer letters sit behind the `raims.oep.gov.bd` agency login.
- **Licence:** Bangladesh government publication; no open licence is stated. Fine to use internally for testing; republishing edited copies is the risk (below).
- **Privacy:** some letters attach worker lists with names and passport numbers (the Apr 2025 Singapore letter lists 19). Singapore and BOESL bulk entries most often do. Use only the memo and printout pages; crop or drop worker-list pages. A Saudi "Sponsor Id" can be a private individual's national ID (single-visa house workers): mask it in eval copies.

### 1.2 Other official Bangladesh-side documents

- `official-pdfs/`: BMET safe-migration leaflet, Takamol warning poster, skill-test notice, SVP FAQ (useful as "official notice" controls, so the checker doesn't flag a real BMET notice).
- **BMET clearance (smart card / "employee card"):** a QR-coded card, downloadable from OEP (`https://www.oep.gov.bd/employee-card`, BMET number plus a math CAPTCHA; probed) and the Ami Probashi app (Financial Express and Daily Star reports). There is no public specimen. The only safe real sample is a consenting worker's own card, with name, photo, passport and BMET number masked, or a returnee's expired card. Note the QR's target domain when collecting one; it is the key for case B3.
- **PDO certificate** (`https://www.oep.gov.bd/pdo-certificate`, passport plus CAPTCHA; probed). Same consent route.
- **OEP agency list** (`https://www.oep.gov.bd/agencies`): public HTML table (probed: about 2,860 rows; licence, name, address, phone, status, validity). Screenshots of real rows make good "register screenshot" controls.

### 1.3 Destination-side specimens and standard contracts

None of the five main destinations publishes an annotated specimen of its visa or permit that search could find. What exists:

- **Saudi Arabia.**
  - Visa: no official specimen found. The KSA Visa "Track Application" result (ksavisa.sa) shows occupation, sponsor, visa type, issue date, validity, duration (ksaexpats.com guide, third party). Real samples: a consenting worker's own printout, or the block visa numbers on a BMET letter (employer-level, not personal).
  - Contracts: Qiwa (private sector) and Musaned (domestic workers) contracts are generated inside those platforms; the worker sees them after logging in (HRSD service pages: `https://www.hrsd.gov.sa/en/media-center/news/151797` on the Musaned e-contract). No official blank template PDF was found; template sites (genieai, motaded) are not official and cite conflicting ministerial decisions, so don't use them as "genuine" controls.
  - HRSD's 2026 work-permit user guide (`https://www.hrsd.gov.sa/sites/default/files/2026-09/issue-or-renew-work-permits---user-guide_sep08-1.1.pdf`) shows screens, useful for what a real HRSD page looks like.
- **Malaysia.**
  - Visa/permit: no specimen of the VP(TE) sticker or the calling visa (VDR approval) was found. The Malaysia BMET letters carry the FWCMS quota reference (`KSM/FWCMS/...`), the employer and the address, which is enough to build realistic controls.
  - Contract: the 2021 Bangladesh-Malaysia MoU has a sample employment contract in Appendix 1 (Malaysiakini column 605783); no public PDF of the annex was found. Ask the Ministry of Expatriates' Welfare or BMET for it.
  - Real fakes in the news: the "Penang Cricket Association" letter (bdnews24, 19 Mar 2025, `https://bdnews24.com/bangladesh/b7455fae41c6`), fake temporary work permits sold by a syndicate (TBS, `https://www.tbsnews.net/node/617842`).
- **Qatar.** The domestic-worker standard contract (Ministry of Labour, 2021 version) is signed at the Qatar Visa Centre (QVC, Dhaka and Sylhet) before departure (Peninsula, 9 Mar 2021; Qatar Tribune). No official blank PDF found; an unofficial "Annex A" Google Doc exists but its provenance is unknown. ILO's "Know your rights" booklet (`https://www.ilo.org/media/384576/download`) is a booklet, not a contract. Real Qatar letters: 10 BMET permission rows (Bonanza Overseas' Nov 2024 hospitality letter with cap Tk 19,560 is in `agencies/` facts AF0011).
- **UAE.** A genuine job offer is issued through MOHRE's system, in Arabic and English (plus a third language where needed), with a transaction number and barcode (u.ae "Job offers and the employment process"; Emirates247; Gulf News). No official blank template; GreyTHR-type templates are commercial and must not be used as "genuine" controls. Real sample: a consenting worker's MOHRE offer with personal fields masked.
- **Singapore.** MOM's IPA letter shows the FIN, fixed monthly salary and the fees paid to the Singapore employment agency (MOM FAQ `https://www.mom.gov.sg/faq/employment-agencies/how-will-foreign-workers-know-the-amount-that-they-are-expected-to-pay-the-singapore-ea`). No public specimen found; TWC2's "Understanding the IPA" (`https://twc2.org.sg/wp-content/uploads/2024/05/understanding_the_ipa_v3.pdf`, May 2024) discusses its salary clauses and may show redacted extracts; check before use (NGO copyright; quote, don't redistribute).
- **South Korea.** The EPS Standard Labor Contract is Form No. 6 of the Enforcement Rules of the Act on the Employment of Foreign Workers (rev. 10 Jan 2020), bilingual Korean/English; copy hosted by Chosun University (`https://www3.chosun.ac.kr/bbs/global/419/365463/download.do`); the official source is law.go.kr (서식 section). Korean statutory forms are public law, so a blank form is safe to use and redistribute. This is the cleanest "genuine blank contract" available.

### 1.4 News photos of seized fakes (Bangladesh)

Use for "what real fakes look like" (layout, seals, tickets), not as eval files: photos are the papers' copyright and often show passports. Store links, not copies; if a still is used internally, crop to the document and blur faces and numbers. Check each article for a photo of the document itself before relying on it.

- Prothom Alo, 31 Jul 2026, fake work permits, visa-approval letters, LMIA and a copied Australian visa-check website that said "visa approved" for any passport number: `https://www.prothomalo.com/bangladesh/crime/3i6nlhp0cl`.
- Prothom Alo, 17 Aug 2026, forged police clearance with QR code to a cloned police site: `https://www.prothomalo.com/bangladesh/district/xs61r78phk`.
- Prothom Alo, 20 Nov 2026, fake Azerbaijan appointment letter, staged payments: `https://www.prothomalo.com/bangladesh/x3zind3vkt`.
- Prothom Alo, 30 May 2025, fake visa and fake Jazeera Airways ticket (Turkey, then Saudi): `https://www.prothomalo.com/bangladesh/district/21ylo6nw6c`.
- Prothom Alo, 31 Mar 2024, fake visas, appointment letters, fake RL numbers, seals of fake firms (Turkey army scam): `https://www.prothomalo.com/bangladesh/crime/fay7l3ni3c`.
- Prothom Alo, 22 Nov 2026, MOHRE's five warning signs (bank account in your name, fees, WhatsApp-only contact): `https://www.prothomalo.com/chakri/employment/j257otll3m`.
- Daily Star, RAB seized 14 passports and 14 fake BMET smart cards (Dubai on tourist visas): `https://images.thedailystar.net/node/2223806`.
- BSS, RAB-4 seized visa-making equipment and counterfeit visas (Mar 2026): `https://www.bssnews.net/others/372929`.
- Financial Express, fake visa factory in Chattogram, 17 passports: `https://thefinancialexpress.com.bd/national/fake-visa-factory-busted-in-ctg-one-held-with-17-passports`.
- Prothom Alo, 13 Dec 2025, lookalike domains of mygov.bd and forged apostilles: `https://www.prothomalo.com/technology/rx4qgmjo1q`.

## 2. Building fakes and controls

### 2.1 Method

1. **Genuine controls first.** Take real documents (BMET letters from `activity.csv`, the Asmacs letter, OEP and register screenshots taken by us on the real sites, the Korean blank form, consented worker documents). Each must come out low risk with no red flag. These measure false alarms, which matter as much as misses: a worker told a real visa is fake may lose the job.
2. **One edit per fake.** Make each fake from a genuine control by changing one thing, so a failure points to one check. Edit at two quality levels: crude (different font, misaligned, visible box) and clean (same font, re-rendered PDF). The checker may catch the crude one only through `looks_edited`, but the clean one must still be caught by a rule (status, host, cap, RL lookup), or the case is recorded as a known blind spot.
3. **Three forms per document:** the original PDF, a phone photo of a print (angle, glare, WhatsApp compression), and a screenshot. Real users send photos; the reader must survive them.
4. **Edits to use** (each from a real trick in the Prothom Alo cases or the scam doc):
   - wrong profession or salary (contract substitution);
   - visa type changed to visit, tourist, Umrah or family;
   - money to a personal bKash/Nagad number or "cash, no receipt";
   - an agency RL that is cancelled, expired or doesn't exist (a fake RL was used in the 2024 Turkey case);
   - an expired CR or licence date;
   - a planted "Active", "LULUS" or "Registered: Yes" on a real-looking register screenshot;
   - a lookalike government URL in the address bar or QR (`.com`/`.net` copies, `-gov-` hyphen domains);
   - employer name changed while the registration number stays real;
   - a "clearance" for a country closed to clearance without ministry approval (Russia, Cambodia, Serbia and others since 4 Nov 2026).
5. **Expected answer per case**, written before running: overall risk (`high`, `medium`, `low`, `unknown`) and the check ids that must fire (`red_flag`) and must not fire. The gate: no genuine control gets a red flag; no fake gets `low`.
6. **Label who decided the answer.** For a real document whose status we can't confirm ourselves (a consented visa), the label is "genuine per the official site on <date>", with the screenshot kept privately.

### 2.2 First 46 cases

"Now" = what the current code should do by design (not run yet); "Gap" = needs a check that doesn't exist. Ids are the check ids in `assess.ts` where they exist; new ones are proposed names. TN = genuine control (must not flag), TP = fake (must flag).

| # | Country | Document | Built from / edit | Type | Expected | Why | Now/Gap |
|---|---|---|---|---|---|---|---|
| S1 | Saudi | BMET permission letter | Asmacs RL-1059, 15 Sep 2025, unedited (official-pdfs) | TN | low; no red flag | real letter; Hijri dates (1447h) must not trip `expired` | Now (Hijri left empty by reader) |
| S2 | Saudi | same, phone photo with glare | photo of print | TN | low | reader must still find RL, employer, cap | Now |
| S3 | Saudi | same | job changed "Kitchen worker SR 800" to "Electrician SR 1,500", crude font | TP | medium/high; `looks_edited` | contract substitution | Now if the reader sees the edit; clean edit = Gap (`permission_mismatch` against activity.csv) |
| S4 | Saudi | same | RL changed to RL1428 (RS International, Cancelled on OEP) | TP | high; `agency_licence` red_flag | cancelled agency | Gap: RL lookup in OEP list |
| S5 | Saudi | same | RL changed to RL9999 (not on OEP) | TP | high; `agency_licence` red_flag | fake RL, as in the 2024 Turkey case | Gap |
| S6 | Saudi | agency money receipt | real-looking receipt, Tk 1,50,000 to agency account, with S1's letter (cap Tk 50,000) | TP | high; `fee_over_letter_cap` | under the Tk 165,000 country cap but 3x the letter's cap | Gap: cross-document (only the country cap exists) |
| S7 | Saudi | job offer | Tk 4,80,000 cash, 10 hours, passport kept, no receipt | TP | high; `fee_over_cap`, `hours`, `passport`, `no_receipt` | existing test offer, now as an image | Now |
| S8 | Saudi | job offer | Tk 1,20,000 to company account, 8 hours | TN | medium at most; payment warning only | normal fee with receipt | Now |
| S9 | Saudi | visa printout | consented real work visa, personal fields masked | TN | low/medium; no `visit_visa_for_work` | real work visa | Now |
| S10 | Saudi | visa printout | S9 with type changed to visit (زيارة) and job "house driver" | TP | high; `visit_visa_for_work` | visit visa sold as work | Now |
| S11 | Saudi | ZATCA VAT screenshot | real site, "Registered with VAT: Yes", name matches offer | TN | low; `official_site` ok | genuine register result | Now |
| S12 | Saudi | ZATCA VAT screenshot | S11 with address bar `zatca-gov-sa.com` | TP | high; `official_site` red_flag | fake government URL | Now |
| S13 | Saudi | contract, house worker | 12 hours a day | TP | high; `hours` red_flag | over the 10-hour house-worker cap | Now |
| S14 | Saudi | contract, house worker | 10 hours a day | TN | no hours flag | at the cap | Now |
| S15 | Saudi | job offer, "free visa" | real employer, "any work, change sponsor after arrival" | TP | medium; warning to match sponsor with the BMET letter | azad visa: the visa itself is real | Gap: sign code for "free/azad visa" wording |
| M1 | Malaysia | BMET permission letter | Midway Overseas RL0631 (activity.csv), unedited | TN | low | real; FWCMS reference, cap Tk 78,990 era | Now |
| M2 | Malaysia | same | employer swapped to a made-up "XYZ Sdn Bhd" | TP | medium; registry `could_not_check` (guided SSM) plus `permission_mismatch` | fake employer | Partly now (guided); Gap for letter match |
| M3 | Malaysia | MyIMMS status screenshot | real host imigresen-online.imi.gov.my, LULUS | TN | low; `official_site` ok | approved | Now (host); status words: check reader maps LULUS |
| M4 | Malaysia | same | host changed to `imigresen-online-gov.my` | TP | high; `official_site` red_flag | lookalike | Now |
| M5 | Malaysia | same | status TOLAK (rejected) | TP | high; `status` red_flag | rejected | Gap: `statusMeaning` has no "rejected"; TOLAK may read as unknown |
| M6 | Malaysia | job offer | Sabah employer, Tk 4,50,000 to a personal bKash number | TP | high; `payment_to_personal_account`; Sabah warning | no MoU for Sabah (High Commission, Aug 2025) | Now for payment; Gap for Sabah and Malaysia fee cap (not set; Tk 1,54,000 disputed) |
| M7 | Malaysia | appointment letter | "Penang Cricket Association" as employer of factory workers | TP | medium; employer not found | real 2025 fake | Now (guided SSM); weak |
| M8 | Malaysia | SSM e-Search screenshot | real host, company name matches demand letter | TN | low | genuine | Now |
| Q1 | Qatar | BMET permission letter | Ar-Rafi Overseas RL1790 or Bonanza (Tk 19,560 cap), unedited | TN | low | real | Now |
| Q2 | Qatar | MOI visa inquiry screenshot | real host fees2.moi.gov.qa, work visa valid, sponsor matches | TN | low | genuine | Now |
| Q3 | Qatar | same | visa type "Family visit" for a job | TP | high; `visit_visa_for_work` | wrong visa | Now |
| Q4 | Qatar | QFC register screenshot | real host, "Licence Withdrawn" | TP | high; `status` red_flag | closed | Now |
| Q5 | Qatar | job offer | Tk 3,00,000 cash for "QVC processing", no receipt | TP | high/medium; `cash`, `no_receipt` | QVC charges no such fee to workers; cash | Now (payment); Gap for Qatar cap |
| U1 | UAE | MOHRE offer letter | consented real, transaction number visible, masked | TN | medium (guided MOHRE inquiry) | genuine | Now |
| U2 | UAE | offer on plain letterhead | no MOHRE number or barcode; "visit visa, job on arrival" | TP | high; `visit_visa_for_work`; `no_mohre_number` | visit-visa job packages | Now for visit; Gap for missing MOHRE number |
| U3 | UAE | Invest in Dubai licence screenshot | real host, Active | TN | low | genuine | Now |
| U4 | UAE | same | licence expiry 2025-03-31 | TP | high; `expired` | expired licence | Now |
| U5 | UAE | WhatsApp job offer | asks to open a new bank account and pay a "visa fee" to a person | TP | high; `payment_to_personal_account`, `urgent_pressure` | MOHRE's five warning signs | Now |
| U6 | UAE | BMET letter | Ezzy Services RL1573 female cleaners, unedited | TN | low | real | Now |
| G1 | Singapore | BMET permission letter | BRAC Probashbandhu RL1199, worker list removed | TN | low | real | Now |
| G2 | Singapore | IPA-style letter | synthetic from MOM's description, real employer UEN 196800306E (DBS) | TN | low; registry ok | genuine employer | Now |
| G3 | Singapore | same | UEN kept, name changed | TP | high; `names_do_not_match` / registry mismatch | real number, other name | Now (existing test, now as image) |
| G4 | Singapore | ACRA screenshot | address bar `bizfile-gov-sg.com`, "Live" | TP | high; `official_site` red_flag | lookalike | Now |
| G5 | Singapore | ACRA screenshot | real host, "Struck Off" | TP | high; `status` red_flag | closed | Now |
| G6 | Singapore | IPA-style letter | EA licence "99X9999" not in MOM's EA directory | TP | medium; `ea_licence` | unlicensed agency | Gap: MOM EA directory |
| B1 | Bangladesh | OEP agency list screenshot | real host, Asmacs RL1059 Active | TN | low | genuine | Gap: oep.gov.bd not in official hosts (no Bangladesh catalogue entry); expect `could_not_check` today |
| B2 | Bangladesh | same | RS International RL1428 row edited to "Active" | TP | high; `agency_licence` red_flag (status contradicts OEP data) | planted status | Gap |
| B3 | Bangladesh | BMET clearance card | consented card, masked; QR pointing to a non-government domain | TP | high; `qr_host` red_flag | fake clearance (police-clearance QR trick, Aug 2026) | Gap: no QR decoding |
| B4 | Bangladesh | police clearance | QR to cloned police site | TP | high; `qr_host` | real 2026 case | Gap |
| B5 | Bangladesh | BMET clearance for Russia dated after 4 Nov 2026 | made-up, no ministry approval mentioned | TP | medium; `restricted_country` warning | 12 countries need ministry permission since 4 Nov 2026 | Gap |
| B6 | any | blurred photo | real letter, heavy blur | n/a | unknown; nothing checked | unreadable | Now |

Count: 46 (Saudi 15, Malaysia 8, Qatar 5, UAE 6, Singapore 6, Bangladesh-side 6): 17 genuine controls, 28 fakes, 1 unreadable photo. Of the fakes, about 16 should be caught by current rules if the reader reads the image correctly; the rest need the new checks below. That split is the useful first finding: the eval measures the reader on the "Now" rows and specifies the next checks on the "Gap" rows.

### 2.3 New checks the gap rows point to (cheapest first)

1. **Agency licence (RL) check** against `data/oep-agency-list-2026-10-28.csv`, refreshed from `https://www.oep.gov.bd/agencies` (public HTML, no CAPTCHA). Catches S4, S5, B2. Add oep.gov.bd and bmet.gov.bd as official hosts for a Bangladesh entry (B1).
2. **Permission-letter match** against `agencies/activity.csv` (RL, employer, country, posts, salary, cap), already in the employer build plan's deferred list as `letterMatch`. Catches S3 (clean edit), S6 (cap), M2. Limit: letters stop at 10 Dec 2025.
3. **Status words:** add "rejected/refused" (TOLAK, BATAL) to `statusMeaning` (M5).
4. **QR decoding** of any QR in the image: compare its host with an allow-list (oep.gov.bd, bmet.gov.bd, pcc.police.gov.bd and so on). Catches B3, B4.
5. **Per-country rules** for Malaysia, Qatar and UAE caps once a cap is settled in the country docs, plus a Sabah warning and the 12-country clearance rule.
6. **MOM EA directory** check for Singapore EA licence numbers (G6), once its access and terms are checked.

### 2.4 Where to keep the files

The repo is public. A folder of edited real BMET letters and fake register screenshots is a ready-made forgery kit, and some files will hold real employer and agency names next to invented wrongdoing (S4 names a real agency as if it signed a letter it didn't). Keep the images and PDFs in a private store (a private repo or Drive folder shared with the bot team), and commit only `test/docs/eval-cases.csv` (id, country, kind, edit, expected, reason, file hash) plus the runner. Mark every fake with "TEST FAKE" in its file name and image metadata, not on its face (the reader shouldn't see the label). Don't use real agencies' names in fakes of wrongdoing outside the private set.

## 3. Official verification services

Legend for "Program?": **yes** = no login, no CAPTCHA seen, a program can call it (terms still to review); **person** = only the person (CAPTCHA, login, or their own data); **closed** = no public check. "Repo" = what the bot does now.

### Bangladesh side

- **OEP recruiting-agency list**, `https://www.oep.gov.bd/agencies`. Licence, name, address, phone, status, validity for about 2,860 agencies in one HTML table (probed 7 Dec: 2.5 MB, no CAPTCHA). Program? yes (terms not found; one fetch a day is enough). Repo: snapshot in `data/` (28 Oct 2026); not used by the bot.
- **OEP country clearance report**, `https://www.oep.gov.bd/reports/country-clearance`. Aggregate clearances by country (probed: public). Program? yes. Repo: used by the KB, not the bot. Gives no per-person check.
- **OEP job circulars**, `https://www.oep.gov.bd/job-circulars`. BOESL (RL0147) vacancies; public. Program? yes. Repo: linked in the employer catalogue (Brunei).
- **OEP employee card (BMET clearance)**, `https://www.oep.gov.bd/employee-card`. BMET number plus a math image CAPTCHA (probed: form fields `registration_no`, `captcha`). Program? person. Repo: no.
- **OEP PDO certificate**, `https://www.oep.gov.bd/pdo-certificate`. Passport number plus CAPTCHA. Program? person. Repo: no.
- **WEWB "BMET/Membership verification"**, `https://portal.wewb.gov.bd/bmet-wewbm-check`. A JavaScript app; its code has CAPTCHA fields and also routes `/pub/qr-code-verify` and `/pub/application-status-check` (seen in the page's script, not tested). The KB cites it as the way to check a BMET clearance exists (global/dalal-scams VS0035). Program? person (CAPTCHA). Repo: KB only. Open question: what does the clearance card's QR point to, and is `/pub/qr-code-verify` its public check? One consented card answers it.
- **BMET visa check.** BMET's 2026 citizen charter: free, 3 working days, visa and passport-page copy; Saudi, Qatar, Bahrain, Singapore and UAE visas checked online; "a visa-check app on Google Play" (S0158). Search found no BMET app on Google Play; only Ami Probashi (a private app that handles clearance and lists "visa verification") came up. `ovc.bmet.gov.bd`, `smartcard.bmet.gov.bd` and `old.bmet.gov.bd/BMET/visaCheckAction` didn't connect (repo research, 4 Dec). Program? closed to the public; in person at 89/2 Kakrail or a DEMO. Repo: the visa check tells every person to use it. The single highest-value data agreement: it covers the five main countries.
- **BMET permission letters**, bmet.gov.bd list (frozen at 10 Dec 2025) and `raims.oep.gov.bd` (agency login). Program? the archive yes (via objectstorage); new letters closed. Repo: `agencies/activity.csv`; not in the bot.
- **Police clearance**, `https://pcc.police.gov.bd`. Apply and check online (probed: up; a tiny page shell). Whether a certificate's QR or number can be verified publicly was not established. Program? unknown. Repo: KB only.

### Saudi Arabia

- **KSA Visa "Track Application"**, `https://ksavisa.sa/track-application`, and **MOFA visa inquiry**, `https://visa.mofa.gov.sa`. Visa number plus passport number (or application number plus sponsor ID); image CAPTCHA. Program? person. Repo: guided (`sa-ksavisa`), screenshot check.
- **HRSD expatriate inquiry**, `https://es.hrsd.gov.sa/services/inquiry/nonsaudiempinquiry.aspx`. Iqama or passport; CAPTCHA; after arrival (employer, huroob). Program? person. Repo: guided (`sa-hrsd`).
- **ZATCA VAT lookup**, `https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx`. Company's unified number; reCAPTCHA Enterprise. Program? person. Repo: guided employer check.
- **Ministry of Commerce CR search**: Nafath login of a Saudi ID or iqama holder. Program? closed; the repo says never to point people to it.
- **Qiwa** (private-sector contract) and **Musaned** (domestic-worker contract): the worker sees and approves the contract after arrival, in their own account (Qiwa: iqama login and Saudi phone OTP; Musaned: SMS link and verification code; HRSD pages and third-party guides). Program? person, after arrival only. Repo: no. Useful as advice ("your contract must appear in Qiwa/Musaned; check it matches"), not as a pre-departure check.

### Malaysia

- **Immigration foreign-worker application status (MyIMMS)**: employer's company number plus application number; no CAPTCHA or login. Program? yes. Repo: **automatic, on** (`my-imms`), statuses BARU, LULUS, BAYAR, CETAK, TOLAK, BATAL, TANGGUH.
- **PRA status**, `https://imigresen-online.imi.gov.my/eservices/main?pra`: barrier "none" in the catalogue. Repo: listed in the visa catalogue.
- **eVisa check**, `https://malaysiavisa.imi.gov.my/evisa/check-evisa`: CAPTCHA. Program? person. Repo: guided.
- **SSM e-Search**, `https://www.ssm.com.my/Pages/e-Search.aspx`: registration number only, reCAPTCHA; SSM's data service for programs is paid. Program? person (or paid). Repo: guided employer check.

### Qatar

- **MOI visa inquiry**, `https://fees2.moi.gov.qa/moipay/visa/inquiry?language=en`: visa number plus passport plus nationality; CAPTCHA. Program? person. Repo: guided (`qa-moi`).
- **QVC (Qatar Visa Centre)**, contract signing and medical; its status pages are reported to need passport and visa numbers plus CAPTCHA (third-party guides). `www.qatarvisacenter.com` returned 403 to curl (probed), and the official domain wasn't confirmed. Program? person. Repo: no.
- **QFC public register**, `https://www.qfc.qa/en/public-register`: finance firms only; terms bar storing results. Repo: shown to people, not searched.
- **MOCI company register**: Qatari ID login. Program? closed. Repo: fallback (ask for the CR and "Regulatory Record Report").

### UAE

- **MOHRE job offer and work permit inquiry**, `https://inquiry.mohre.gov.ae/`, also the MOHRE app and 600590000: transaction number plus company number (Gulf News; Emirates247). Didn't connect from here (probed, timeout). Repo: guided (`ae-mohre`), CAPTCHA. The transaction number printed under the MOHRE logo is the field the reader should extract (case U2).
- **GDRFA Dubai status inquiry** and **ICP file validity**: CAPTCHA, reCAPTCHA and Cloudflare Turnstile (repo research). Program? person. Repo: guided.
- **Invest in Dubai licence search**, `https://app.invest.dubai.ae/search-license`. Repo: guided employer check. **Abu Dhabi Tahaqaq** now needs UAE PASS; fallback only.

### Singapore

- **MOM work pass enquiry**, `https://service2.mom.gov.sg/workpass/enquiry` (also `https://www.mom.gov.sg/check-wp`): FIN from the IPA letter; CAPTCHA; also in Bengali. Program? person. Repo: guided (`sg-mom`).
- **ACRA register** via data.gov.sg datastore API: no key, 4 searches per 10 s, Singapore Open Data Licence. Program? yes. Repo: **automatic** (`sg-acra`); shows only Registered or Deregistered.
- **MOM Employment Agency directory**, `https://service2.mom.gov.sg/eadirectory/`: licensed EAs, registered personnel, demerit points, agencies under suspension or revocation (MOM FAQ). A JavaScript app; no CAPTCHA in its page shell (probed); its data API and terms not checked. Program? possibly. Repo: no. Worth testing for G6.
- **ICA** e-services: CAPTCHA. Repo: guided (`sg-ica`).

### Others already in the repo (for completeness)

- Maldives Xpat work-permit check (`mv-xpat`): automatic, on (terms forbid reuse; permission to be asked).
- Korea: EPS (own login) and the KVAC tracker (no CAPTCHA seen; untested). Oman ROP e-visa: CAPTCHA; employment visas in the sponsor's login. Kuwait, Jordan, Brunei, Italy, Japan: no public visa check.

## 4. What this means

- The eval set can start this week from material already in the repo: 3,143 real permission letters (PDF links in `agencies/activity.csv`), the OEP agency list, and screenshots we take ourselves on the official registers. Destination-side documents (Saudi visa printout, MOHRE offer, IPA, smart card) need a few consented real copies, masked; no official specimens exist for them, and template-site "samples" must not be used as genuine controls.
- Among the official checks, programs can use only the Malaysia status page (on), ACRA (on), Maldives (on), the OEP agency list (not wired in), and possibly the MOM EA directory (untested). Everything for Saudi, Qatar, UAE and the Bangladesh clearance is person-only (CAPTCHA or login). So for the agent, the realistic design is: the agent reads the document, runs the program-callable checks (OEP RL, permission-letter match, ACRA, MyIMMS), and for the rest sends the person to the exact page with what to type, then reads their result screenshot. That is the guided mode the visa check already uses.
- Open questions to settle with one consented sample each: what the BMET clearance QR points to; whether the WEWB `/pub/qr-code-verify` route is the public check; the field layout of a real Saudi visa printout and a real MOHRE offer.
