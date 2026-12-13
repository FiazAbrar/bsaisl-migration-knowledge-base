# check_visa: official online checks outside the Gulf

Checked 7 Dec 2026 from a Dhaka IP (Unique Internet, AS140934), so "HTTP 200 from Dhaka" is a real Bangladesh reachability test. Gulf countries (Saudi Arabia, Qatar, UAE, Oman, Kuwait, Bahrain) are not covered here.

Evidence labels:
- **live-opened**: the page, its HTML or its JS bundle was fetched on 7 Dec and the fields were read from it. Nothing real was submitted. Only an obviously fake number was sent where there was no CAPTCHA: Italy's Questura check and Romania's sticker check.
- **snippet-only**: fields or results come from official manuals, news, or third-party guides found by search, not from the live page.
- **not opened**: blocked or timed out; the reason is given.

Browser Use verdicts:
- **yes**: one public form, with no CAPTCHA or a CAPTCHA a solver handles (image, slider, invisible reCAPTCHA in a real browser).
- **maybe**: bot walls, a foreign proxy needed, or unknown CAPTCHA.
- **no**: needs the worker's or employer's own login.

No result page was seen with real data for any route. Result labels come from the page code, manuals, or our 6 Dec tests. Each scripted route needs one consented real test before its parser is trusted (as in visa-verification/build-plan.md).

## Summary, by Bangladeshi worker volume

| Country | Best pre-departure route | Inputs | Shows employer? | Barrier | Browser Use |
|---|---|---|---|---|---|
| Malaysia | MyIMMs worker application status | employer company no + application no | no | none | yes (plain HTTP works) |
| Malaysia (after arrival) | ePass check | ePass no + passport + nationality | no | slider CAPTCHA | yes |
| Singapore | MOM work pass enquiry | FIN, or passport + DOB (+ WP application date) | yes, plus occupation and WP salary | invisible reCAPTCHA Enterprise | maybe-yes |
| Maldives | Xpat work permit verify | WP no + first name or passport | yes (per High Commission) | terms forbid copying | yes (plain HTTP) |
| Maldives (after arrival) | Immigration Visa Status Check (new) | nationality + passport + DOB | sponsor | Cloudflare | yes |
| Jordan | MOI Visas Search | application no, or passport + DOB | not confirmed | image CAPTCHA + Bangladesh network block | maybe (non-BD proxy) |
| Italy | none for the nulla osta; VFS tracker for the visa | VFS ref + last name/DOB | no | VFS anti-bot 403 | maybe |
| Romania | MAE visa sticker check | sticker no (ROU + 9 digits) + passport | no (yes/no only) | none, but backend failing 7 Dec | yes |
| South Korea | Korea Visa Portal status (new) | passport/application/receipt no + English name + DOB | yes (inviting company) | none found | yes |
| Japan | none before travel | none | none | none | no |
| Kyrgyzstan | e-Visa check status | 8-character reference | not seen | image CAPTCHA | yes |
| Cambodia | e-Visa Check & Change | reference no + email | no | Nexusguard JS challenge | maybe |
| Serbia | e-visa (DTA) check | passport + visa serial no | not seen | reCAPTCHA v3 | yes |
| Croatia, Brunei, Mauritius | none public | none | none | none | no |
| Fiji | ImmiHub permit letter verification | permit/application no + passport | no (type, validity) | none | yes |
| Congo | e-visa verification | visa no + security code | no | none | yes |

## Malaysia

**1. MyIMMs foreign worker / domestic helper application status (Immigration Department, JIM).** Pre-departure.
- URL: https://imigresen-online.imi.gov.my/eservices/main?pra (redirects to /eservices/myPra with a session cookie). The imi.gov.my "Online Inquiry" list also links a second address for the domestic-helper version: https://eservices.imi.gov.my/myimms/PRAStatus?type=36&lang=ms&module=pra (listed, not opened).
- Checks: the employer's VDR (visa with reference) application for a foreign worker or domestic helper, i.e. whether Immigration approved the visa before travel.
- Inputs (HTML, live): `madIdNo` "No Kad Pengenalan Majikan" (employer's MyKad, 14 chars, digits only) OR `madRocNo` "No Pendaftaran Syarikat" (company registration number, 20 chars), AND `madApplNo` "Nombor Permohonan" (application number, 45 chars). Button "Carian". No worker passport field.
- Result: a row per application with status; the page's own legend: PERMOHONAN DITERIMA, BARU (received, being processed), LULUS (approved, ready for payment and sticker), BAYAR (paid, ready for sticker printing), CETAK (sticker printed, ready to collect), TOLAK (rejected), BATAL (cancelled), TANGGUH (deferred). Not found: "Tiada Rekod Dijumpai" (our source file, tested 6 Dec).
- Barriers: none (no CAPTCHA, no login). Reachable from Dhaka (HTTP 200, 7 Dec). Terms: privacy/security policy don't forbid automation (our 6 Dec reading).
- Browser Use: not needed; plain HTTP already works (src/visa/sources/my-imms.ts).
- Evidence: live-opened 7 Dec 2026 (form HTML and legend).
- Limit: needs two numbers only the employer holds; shows no worker name, occupation or salary.

**2. ePass check, "Semakan Maklumat ePass" (JIM).** After the pass is issued (in Malaysia; the ePass replaces the PLKS sticker for the worker's pass).
- URL: https://imigresen-online.imi.gov.my/eservices/checkEpassValid?semakan
- Checks: a foreign worker's pass (PLKS, temporary employment visit pass) and other ePasses.
- Inputs (HTML, live): `epassNo` "No ePass*" (20 chars, e.g. EP141011C23105313148 per countries/malaysia W0066), `docNo` "No Dokumen*" (passport number, 15 chars), `natCd` "Warganegara*" (ISO3 dropdown, Bangladesh = BGD).
- Result labels (HTML): Nama, Warganegara, Jenis Pas (pass type), Tarikh Tamat Pas (pass expiry); invalid: "Pas Tidak Sah". No employer or occupation shown.
- Barriers: slider CAPTCHA (`sliderCaptcha(...)` in page script). HTTP 200 from Dhaka.
- Browser Use: yes (slider CAPTCHAs are routinely solved; one page, three fields).
- Evidence: live-opened 7 Dec 2026.

**3. eVISA check, "Verify Your eVISA" (JIM, MyVISA portal).** Pre-departure, but only for eVISAs (tourist, student, business visit, etc.), not worker VDR/PLKS.
- URL: https://malaysiavisa.imi.gov.my/evisa/check-evisa (Angular app).
- Inputs (from the page's JS chunk, live): "Passport/Document Number" (`appDocNum`), "Sticker Number" (`stickerNum`), captcha ("Please fill in the captcha").
- Result labels (JS): Name, Nationality, Date of Birth, Reference Number, Visa Validity, eVISA Place of Issue, a status badge (VALID / approved / rejected); not found: "Record Not Found".
- Barriers: CAPTCHA, the bundle references reCAPTCHA (type not confirmed by rendering). HTTP 200 from Dhaka.
- Browser Use: yes.
- Evidence: live-opened 7 Dec 2026 (JS bundle strings, not rendered).

**Not worker routes (checked, excluded):** ESD Online (esd.imi.gov.my, Employment Pass) and FWCMS (Bestinet, fwcms.com.my) are employer-login systems; no worker lookup found (snippet-only: search results 7 Dec). The imi.gov.my Online Inquiry page lists eight inquiry services; none besides the two above covers a worker's visa or pass (https://www.imi.gov.my/index.php/en/online-inquiry/, fetched 7 Dec). The blacklist check (SSPI) is for Malaysians only.

**Catalog corrections (my):** add the ePass check (after arrival, slider CAPTCHA) as a check; record the eVISA captcha as probably reCAPTCHA; note the second PRA address on eservices.imi.gov.my.

## Singapore

**1. MOM "Check a Work Pass" / "Check work pass and application status" (Ministry of Manpower).** Pre-departure (IPA) and in Singapore (pass).
- URL: https://service2.mom.gov.sg/workpass/enquiry (Vue app; JS bundle /workpass/enquiry/assets/index-*.js).
- Checks: Work Permit, S Pass, Employment Pass and other work pass applications (IPA stage) and issued passes; also Dependant's Pass and Long-Term Visit Pass.
- Inputs (JS strings, live): "Foreign Identification Number (FIN)" OR "Passport number" + "Date of birth" (dd mmm yyyy); optional "Work Permit application date" ("Provide the Work Permit application date found in the IPA letter") to see salary. Also in Malay and (per guide) Bengali.
- Result labels (JS): Pass type, Pass status, Employer name, Occupation, Expiry date, Cancellation date, Basic monthly salary / Monthly salary (Work Permit only, with application date), "Information is valid as of …". Status messages: "Your application is being processed.", "Your application has been approved. Check your In-Principle Approval (IPA) letter for the next steps.", "Your application has not been approved. Please talk to your employer or agent.", "Your In-Principle Approval (IPA) to work in Singapore has been cancelled…", "…has expired…", "Your pass has been cancelled.", "Your pass has expired."; codes seen: VALID, PENDING. Not found: "No record found. Records older than 6 months are not shown."
- Barriers: Google reCAPTCHA Enterprise, invisible (`grecaptcha.enterprise.render`, size "invisible"). No login. HTTP 200 from Dhaka.
- Browser Use: maybe-to-yes: invisible reCAPTCHA Enterprise scores the browser; a residential proxy and a real browser usually pass, but a low score blocks silently. Test.
- Evidence: live-opened 7 Dec 2026 (JS bundle strings; not submitted).
- Note: richest public worker record in this file (employer, occupation, salary).

**2. ICA "Enquire Application Status" (Immigration & Checkpoints Authority), visit e-Visa.**
- URL: https://eservices.ica.gov.sg/esvclandingpage/save (JS app, title "ICA - Visa Application"; HTTP 200 from Dhaka).
- Inputs: visa reference number + applicant's travel document number (ICA FAQ, https://ask.gov.sg/ica/questions/clos83fvy01mr5k0wzdmsdazc). Extension of stay uses travel document number + Disembarkation/Embarkation number.
- Result: the e-Visa (printable) if approved.
- Barriers: CAPTCHA per our catalog; not confirmed (no captcha string in the landing HTML; app is JS).
- Browser Use: yes, probably.
- Evidence: page opened (shell only); fields snippet-only.
- Covers visit visas only; a work offer on a visit visa is itself the red flag.

**3. SGWorkPass app** (MOM): holder's own digital pass and salary; Singpass login (the pass holder gets Singpass only in Singapore). Not usable by a caller. Snippet-only (named in the MOM bundle: "To view your salary details (Singpass login required), use the SGWorkPass app").

**Catalog corrections (sg):** CAPTCHA is invisible reCAPTCHA Enterprise (not a tick box); the result does show employer name and occupation for all passes and salary only for Work Permits; records older than 6 months aren't shown (an old IPA that never became a pass disappears).

## Maldives

**1. Xpat "Work Permit Verification" (Ministry of Homeland Security and Technology, Xpat system).** Pre-departure.
- URL: https://xpat.egov.mv/Home/WorkPermitVerify (posts to /EmploymentApproval/EmploymentApproval/WorkPermitVerify).
- Inputs (HTML, live): `WorkPermitNumber` "Work Permit Number" (placeholder "e.g. WP00000000"), `FirstName` labelled "Name or Passport Number" (placeholder "Employee name or passport number").
- Result: permit details with photo, employer, occupation, status, expiry (per High Commission, W0055; exact layout not yet seen); not found "Employee not found. Please Enter correct details" (tested 6 Dec).
- Barriers: none technical; terms forbid republishing/copying (our 6 Dec reading). HTTP 200 from Dhaka.
- Browser Use: not needed (plain HTTP works); the blocker is the terms, not the tech.
- Evidence: live-opened 7 Dec 2026.

**2. Xpat "Regularization Verification".** For workers regularised in an amnesty, in the Maldives.
- URL: https://xpat.egov.mv/Home/RegularizationVerify
- Inputs (HTML, live): `RegistrationNumber` (placeholder "e.g. RRGZ/2020/00"), `FirstName`.
- Result: not seen. Barriers: none seen. Browser Use: not needed. Evidence: live-opened (form only).
- Use: narrow (an undocumented worker who registered for regularisation); low priority.

**3. Maldives Immigration "Visa Status Check".** After arrival for a work visa (the work e-visa is issued within 15 days of arrival, guide W0003); also tourist and other visas.
- URL: https://www.immigration.gov.mv/visa/status (Next.js; the search is a server action; behind Cloudflare).
- Inputs (HTML, live): "Country" (nationality dropdown), "Passport Number", "Date of Birth".
- Result labels (JS bundle, live): Visa Information: Visa Type, Purpose, Entries, Issue Date, Expiry Date, Days Until Expiry, Status, Duration, Reference Number, Sponsor, Issued At, plus a download link.
- Barriers: no CAPTCHA in the page code; Cloudflare in front (may challenge bots). HTTP 200 from Dhaka.
- Browser Use: yes.
- Evidence: live-opened 7 Dec 2026 (HTML + JS); not submitted. Terms not yet read.
- Our catalog and the Maldives guide don't have this route. It is the only Maldives check by passport number, and it shows the sponsor.

**4. Xpat "Work Permit Border Status".** Needs an eFaas login (Maldives national digital ID; redirect to efaas.egov.mv seen live). Not usable by a caller; a person-step candidate at most.

**Catalog corrections (mv):** add Immigration's Visa Status Check (passport + DOB + nationality; shows type, sponsor, dates, status; after arrival for work). Xpat's second box takes a name OR passport number (catalog says first name only; that is our choice, not the page's limit).

## Jordan

**Reachability decides everything here.** From the Dhaka test machine on 7 Dec, every host on Jordan's government network (193.188.x.x) timed out after 45 s: eservices.moi.gov.jo (http and https), moi.gov.jo, mol.gov.jo and portal.jordan.gov.jo. The same day, check-host.net showed eservices.moi.gov.jo/MOI_EVISA/ answering 200 from 18 countries, among them Singapore, Hong Kong, India-adjacent nodes and the US, and mol.gov.jo answering from 24 nodes including India and Singapore. So Bangladesh is network-blocked; it is not a site outage. Any automated run needs a proxy outside Bangladesh. Jordan sites on Cloudflare (petra.gov.jo, jordanpass.jo) do load from Dhaka.

**1. MOI e-services "Visas Search" (البحث عن التأشيرات), Ministry of Interior.** Pre-departure.
- URL: https://eservices.moi.gov.jo/MOI_EVISA/ (Oracle ADF app). The "Visas Search" tile is on the public landing page, beside the login box.
- What it checks: applications in MOI's e-visa system, which covers 16 services, among them Work Visa, Visit, Transit, Study, Work Residency and Transfer Residency (https://moi.gov.jo/En/Pages/E_Applications_for_Visa_and_Residence_Permits, Wayback 24 Oct 2026).
- Inputs come from the official user manual, section 2.8, figures 12 and 13 (moi.gov.jo/EBV4.0/Root_Storage/AR/EB_Info_Page/user_manual_AR.pdf, Feb 2023 edition, Wayback). A radio button picks one of two modes:
  - "البحث عن طريق رقم الطلب": by application number, e.g. VVIT2300143659 for a visit visa; the work-visa format is unknown.
  - "البحث عن طريق البيانات الشخصية": by personal data. Atlys says this asks for passport number and date of birth (https://www.atlys.com/blog/jordan-visa-status-check, third-party).
- Result: application number, service type, status and submission date. Status strings from the manual: "مقبول" (accepted), "بانتظار بدل الخدمة" (awaiting service fee), "بانتظار دفع رسوم التأشيرة" (awaiting visa fee payment), "بانتظار احتساب رسوم التأشيرة" (awaiting fee calculation). Atlys says an accepted visa gives a printable e-visa PDF. Whether employer or occupation shows is not confirmed.
- Barriers:
  - an image CAPTCHA, "رمز التأكيد / Confirmation Code" from captchaservlet, seen on the login form in a Wayback capture and very likely on the search too;
  - the Bangladesh network block.
- Browser Use: maybe. It needs a non-Bangladesh proxy plus image-CAPTCHA solving.
- Evidence: not opened live (blocked); landing page read via Wayback (11 Jul 2026 capture); fields from the official manual.
- Gap: nothing shows that the "block visa number" on a BMET permission letter works as the application number.

**2. MOI e-services account and the Sanad app.** Login with an email account. Employers file work visas from their company account. Employer-only. Browser Use: no.

**3. Ministry of Labour work-permit inquiry.**
- The Jordan Times (Nov 2020) reported e-services that "enable inquiries on foreign labourers' data using their personal numbers, their passports or the employers' national number", returning name, date of birth, sector and permit start and end dates (https://jordantimes.com/news/local/5-new-e-services-launched-facilitate-paperwork-—-labour-ministry).
- Portal: eservice.mol.gov.jo/eservices/faces/index (Oracle ADF), alive in Wayback up to Dec 2025. mol.gov.jo is now behind an F5 JavaScript challenge.
- Not confirmed whether the inquiry is public or employer-login. A Petra report (30 Aug 2026) says upgraded worker e-services are moving to Sanad (https://petra.gov.jo/en/news/labor-ministry-to-launch-first-package-of-upgraded-e-services-within-two-months).
- Browser Use: maybe at best.
- Evidence: snippet-only, plus Wayback.

**4. QR codes.** Snippets say the MOI tourist e-visa carries a QR code. No public QR verifier or work-permit QR check was found (searched in Arabic and English).

**Catalog corrections (jo):**
- "No worker check" is too strong. MOI has a public Visas Search behind an image CAPTCHA, by application number or personal data.
- It is unusable from Bangladesh without a foreign proxy, and the worker rarely has the application number.
- Keep the mode at fallback for now, and record the route with its path as "proxy + captcha".

## Italy

There is no public nulla osta lookup. Searches on 7 Dec found none: "verifica stato nulla osta codice pratica", "nullaostalavoro SPID", the Embassy's site search. Law Decree 145/2024 suspended every nulla osta issued to Bangladeshis up to 21 Oct 2024. Only the provincial immigration office (Sportello Unico per l'Immigrazione, SUI) in Italy re-checks them, and the Embassy then contacts holders through VFS (Embassy communiqué, Mar 2025: https://ambdhaka.esteri.it/en/news/dall_ambasciata/2025/03/communique-work-visa-applications-continue-to-be-suspended-and-can-only-be-submitted-if-the-applicant-is-contacted-by-the-embassy-through-vfs-global/). DL 146/2025 adds pre-checks of employer declarations by the labour inspectorate, but nothing a worker can look up (snippet-only).

**1. Questura "stato del permesso di soggiorno" (Polizia di Stato).** After arrival only.
- URL: https://questure.poliziadistato.it/stranieri/ (plain GET: `?lang=italian&mime=&pratica=<n>&invia=Invia`).
- Checks: whether the residence permit card is ready. It doesn't cover the nulla osta or the visa.
- Input: `pratica`, "Numero pratica o assicurata", max 12. That is the 10-character pratica number (Questura) or the 12-character assicurata number (Poste receipt).
- Result: not found = "Il documento di soggiorno non è presente in archivio." (one fake number tested on 7 Dec). Pending = "documento di soggiorno in trattazione". Ready = the office to collect from. Both of those come from guides (snippet-only). It shows no employer, occupation or dates.
- Barriers: none (no CAPTCHA, no login); HTTP 200 from Dhaka.
- Browser Use: yes; plain HTTP is enough.
- Evidence: live-opened 7 Dec.

**2. Portale Immigrazione, Area Riservata Stranieri (Poste Italiane for the Ministry of Interior).** After arrival.
- URL: https://www.portaleimmigrazione.it/
- Shows: permit kit status and the fingerprint appointment.
- Barrier: login with the user ID and password printed on the Poste receipt.
- Browser Use: maybe, if the worker gives those credentials.
- Evidence: home page opened; fields snippet-only (https://www.thelocal.it/20240911/how-to-check-the-status-of-your-italian-residency-permit-application).

**3. ALI / Sportello Unico portal (Ministry of Interior).** Nulla osta; employer-only.
- URL: https://portaleservizi.dlci.interno.it/AliSportello/
- Barrier: SPID or CIE login (Italian digital ID). Browser Use: no.
- Evidence: snippet-only (Prefettura user manual: https://prefettura.interno.gov.it/sites/default/files/74/2024-03/manuale_utente_sportello.pdf). The host we had assumed, nullaostalavoro.dlci.interno.it, doesn't resolve.

**4. VFS Italy Dhaka "Track application" (private operator).**
- URL: https://visa.vfsglobal.com/bgd/en/ita/track-application
- Checks: the stage of the visa application and passport at VFS. The Embassy tells applicants to watch it for requests for additional documents (Embassy notice, Apr 2026).
- Input: the reference number, plus last name or date of birth (guides disagree).
- Barrier: VFS anti-bot. Plain curl gets HTTP 403 (`403201`), which is bot protection, not a geo-block.
- Browser Use: maybe.
- Evidence: not opened (403); fields snippet-only.

**5. VFS work-visa webform (private operator).** Registration for a nulla osta issued after 22 Oct 2024. Not a status check.
- URL: https://vfseu.mioot.com/forms/ITABDE/
- Barriers: email, then an emailed OTP, then an image CAPTCHA (fields `txtEmail`, `txtValidateOTP`, `txtCaptcha`).
- Browser Use: no without the worker's email.
- Evidence: live-opened 7 Dec.

**6. Confirmed nulla osta code lists (one-off).** On 9 Sep 2025 the Embassy announced 944 confirmed nulla osta and posted the first 472 codes on the VFS site, sorted by SUI. It is a static list, not a lookup. Embassy notice read: https://ambdhaka.esteri.it/en/news/dall_ambasciata/2025/09/communique-on-suspended-nulla-osta-for-work-visa-advice-to-holders-of-confirmed-nulla-osta-who-have-not-yet-applied-for-visa/. The list itself was not opened (VFS 403).

**Catalog corrections (it):**
- "No nulla osta lookup" stands.
- Add the Questura permit check (after arrival, no barrier) and the VFS tracker (VFS-run, anti-bot).
- "VFS form needs an emailed code" is right, and it also has an image CAPTCHA.
- The ALI host is portaleservizi.dlci.interno.it.

## Romania

There is no Romanian embassy or visa centre in Dhaka. Applications go to New Delhi, with extra submission points reported in Hanoi, Bangkok and Kuala Lumpur (snippet-only: https://bangladeshmonitor.com.bd/en/romania-expands-visa-application-submission-points). Our visa catalogue has no Romania entry; the employer catalogue has "ro".

**1. MAE "Check visa sticker" (Ministry of Foreign Affairs).**
- URL: https://eviza.mae.ro/CheckVisaSticker. Backend: `GET https://eviza.mae.ro/Services/DocumenteNecesareVizaService.svc/VizaExistenta?numarColant=ROU<9 digits>&numarPasaport=<passport>`.
- Checks: whether a Romanian visa sticker exists for that passport. Any visa type, including the D/AM work visa.
- Inputs: "Sticker number *" (fixed ROU prefix plus 9 digits) and "Passport number *" (up to 9 Latin letters or digits).
- Result: yes/no only. A match gives a green tick plus "Please note: you must fulfill the entry conditions…". No match gives "There are no results for your query." It shows no name, type or dates.
- Barriers: none (no CAPTCHA, no login); HTTP 200 from Dhaka.
- Status 7 Dec: broken. One fake query returned `"The HTTP request is unauthorized with client authentication scheme 'Negotiate'…"`, which the page shows as "The service is currently unavailable!".
- Browser Use: yes, once the backend works; even a direct GET.
- Evidence: live-opened and tested 7 Dec.

**2. Work permit ("aviz de muncă").** No public status lookup.
- IGI portal: https://portaligi.mai.gov.ro/portaligi/ (General Inspectorate for Immigration). The JS bundle shows account login with MFA; the request search sits behind authentication.
- WorkinRomania: https://workinromania.gov.ro/ (Ministry of Internal Affairs, new in 2026, "in testing"). It handles the single work-visa procedure (D/AM1 via the employer, D/AM2 via an authorised placement agency). Login is through hub.mai.gov.ro, so it is for the employer or agency.
- Browser Use: no without the account.
- Evidence: live-opened 7 Dec.

**3. WorkinRomania public registers.** These check the employer or agency, not the permit.
- URLs: `https://workinromania.gov.ro/workinro/default/registre?registru=raa|raps|ras&cauta=<name or CUI>`. RAA lists authorised employers, RAPS placement agencies (with contact emails), RAS employers.
- Barriers: none. Browser Use: yes.
- Evidence: live-opened 7 Dec.
- These belong to check_company, not check_visa.

The eViza status page (https://eviza.mae.ro/CheckResult) is not a status check: it served a visa-requirement result, and no dossier-status form was found. eViza (https://evisa.mae.ro/) is a filing system with an email account.

**Catalog corrections (ro, new):**
- Add the sticker check (yes/no, currently erroring).
- No public aviz lookup.
- Add the WorkinRomania registers to the company check.

## Serbia

News reports that Serbia suspended work permits for Bangladeshis from late Oct 2025, with the length unclear (snippet-only: https://www.visaverge.com/news/fake-bangladeshi-work-permits-threaten-migrant-futures-in-europe/). The host evisa.mfa.gov.rs doesn't resolve.

**1. Digital travel authorization check (e-visa validity; Office for IT and eGovernment / MFA).**
- URL: https://evisa.welcometoserbia.gov.rs/check-digital-travel-authorization. The QR code on the e-visa PDF points here.
- Checks: e-visas issued from 23 Apr 2025, including the D visa used for work (snippet).
- Inputs: "Passport number:" (`PassportNumber`, max 15) and "Visa serial number:" (`VisaSerialNumber`, max 20).
- Result wording: not seen.
- Barriers: reCAPTCHA v3, invisible (`grecaptcha.execute`, action "homepage"); no login; HTTP 200 from Dhaka.
- Browser Use: yes.
- Evidence: live-opened 7 Dec; not submitted.

**2. "My requests" (the applicant's own e-visa status).**
- URL: https://evisa.welcometoserbia.gov.rs/myrequests/index
- Barrier: eID.gov.rs login. Browser Use: no.
- Evidence: live-opened.

**3. Single permit (residence and work).** Filed by the employer through eUprava; status is in the employer's e-inbox (eSanduče). No public lookup found at the Ministry of Interior (MUP) or the National Employment Service (NSZ). Snippet-only: https://welcometoserbia.gov.rs/informacije-o-jedinstvenoj-dozvoli.

**Catalog corrections (rs, new):** add the e-visa check (reCAPTCHA v3).

## Croatia

There is no online permit check.
- Employers file the residence-and-work permit ("dozvola za boravak i rad") by emailing a PDF to the police administration. The worker is told by email or phone when to collect it.
- The MUP employer guide has no portal or status check (read in full: https://mup.gov.hr/UserDocsImages/2025/stranci%20izmjene%20na%20webu%20novo/Uputa%20za%20poslodavce.pdf).
- e-Građani needs a Croatian eID. The amended Aliens Act (NN 55/2026) brings in the EU single permit, but no lookup was found.
- Visa: filed at VFS Dhaka (one-pager https://visa.vfsglobal.com/one-pager/croatia/bangladesh/english/, 403 to curl). The tracker is presumably the standard VFS reference-number tracker (snippet-only).
- mup.gov.hr returns 200 from Dhaka.

**Catalog (hr, new):** fallback; only the VFS tracker.

## Portugal (brief)

**Consular visa (MNE).**
- vistos.mne.gov.pt opens with a modern TLS client. The application portal https://pedidodevistos.mne.gov.pt/VistosOnline/ serves a JS bot challenge.
- Status stages: "pedido registado", "pedido em análise", "pedido deferido ou indeferido", "visto emitido". They show inside the applicant's Vistos Online file, by application number (snippet-only, 2020: https://eco.sapo.pt/2020/03/06/estrangeiros-ja-podem-pedir-vistos-para-portugal-na-internet/).
- Browser Use: maybe.

**AIMA (residence, after arrival).**
- https://services.aima.gov.pt/ timed out twice from Dhaka, while aima.gov.pt opened (200). That suggests IP or geo filtering; not confirmed.
- Status shows behind a login (snippet).
- The renewals portal needs registration and an emailed password.

## Greece (brief)

**Residence-permit file progress, "Πορεία Φακέλου Πολίτη Τρίτης Χώρας" (Ministry of Migration).** After arrival in practice.
- URL: https://pf.emigrants.ypes.gr/pf/?lang=en
- Inputs: `surname` and `passport` (Latin characters), plus an image CAPTCHA ("Δεν είμαι μηχανή").
- Barriers: image CAPTCHA only; no login; HTTP 200 from Dhaka.
- Browser Use: yes.
- Evidence: live-opened 7 Dec.

The filing site applications.migration.gov.gr timed out from Dhaka, and the gov.gr service page returns 403 (Akamai).

## Cyprus (brief)

No online status check. The Civil Registry and Migration Department notifies by letter (snippet: https://moi.gov.cy/moi/crmd/crmd.nsf/all/2B35F48FA68ADC94C22587AE002F25AA). The employer files entry and work permits in Cyprus. A news headline reports work-permit applications for Bangladeshis suspended (https://www.kibrispostasi.com/c140-DAILY_NEWS/n569550-work-permit-applications-for-bangladeshi-nationals-suspended; date not given).

## France (brief)

- france-visas.gouv.fr returns 403 from Dhaka with a JS challenge page that shows the visitor's country code (BD).
- Application status is only in the applicant's account (https://application-form.france-visas.gouv.fr/, Keycloak email login).
- No public visa check. Browser Use: only with the worker's login.

## United Kingdom

**1. Right-to-work check (Home Office).**
- URL: https://right-to-work.service.gov.uk/rtw-view (from https://www.gov.uk/view-right-to-work).
- Inputs: "Share code" (e.g. A12 345 67G), then date of birth. The checker's name and company are asked too (gov.uk text).
- Result: photo, work conditions, expiry (gov.uk; not seen).
- Barriers: no CAPTCHA seen; HTTP 200 from Dhaka. The worker must first make a share code in their UKVI account.
- Browser Use: yes, if the worker supplies the share code and DOB.
- Evidence: live-opened 7 Dec.

**2. Check immigration status.**
- URL: https://view-immigration-status.service.gov.uk/view/checker-details (from https://www.gov.uk/check-immigration-status).
- Inputs: share code and DOB. Browser Use: yes.
- Evidence: live-opened.

**3. View and prove your own eVisa.**
- URL: https://view-immigration-status.service.gov.uk/status
- Barrier: UKVI account with a one-time code. Browser Use: no.

**4. Register of licensed sponsors.** Today's CSV is linked from https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers. It checks whether the employer on a Certificate of Sponsorship holds a sponsor licence, which is a check_company source.

**What doesn't exist:** no public lookup of a Certificate of Sponsorship or of a pending visa application. VFS UK Bangladesh only tracks the passport.

## South Korea

**1. Korea Visa Portal, "Check Application Status & Print" (진행현황 조회 및 출력).** Run by the Ministry of Justice and MOFA. Pre-departure. This is the main route and is missing from our catalog.
- URL: https://www.visa.go.kr/openPage.do?MENU_ID=10301 (HTTP 200 from Dhaka).
- What it checks (radio `RADIOSEARCH`):
  - visa issued at a diplomatic office (재외공관): the E-9 visa issued in Dhaka;
  - CCVI (비자발급인정서, the confirmation of visa issuance that the Korean employer gets for E-9 and E-7 workers);
  - e-visa, individual or group;
  - visa application centre;
  - visa-free (Jeju).
- Inputs (HTML and JS, live):
  - Diplomatic office: `BUSI_GB` = 여권번호 (passport no) / (전자서식)신청번호 (e-form application no) / 접수번호 (receipt no); then the number `sBUSI_GBNO`, English full name `sEK_NM` (uppercase), and date of birth `sFROMDATE` (YYYYMMDD).
  - CCVI: application no or receipt no, plus passport no, English name and date of birth.
  - E-visa: application no, passport no, name and date of birth.
  - Visa centre: `VR_RECPT_NO`, `VR_PASS_NO`, `VR_ENG_NM`, `VR_BIRTH_YMD`.
- Result labels (HTML): 전자비자번호 (e-visa no), 유효기간 (validity), 비자발급인정서 번호 (CCVI no), 신청번호 (application no), 신청일자 (application date), 체류자격 (status of stay, e.g. E-9), 진행상태 (progress status), 초청자/초청회사 (inviter / inviting company, i.e. the employer), 피초청자 (invitee), 비자종류 (visa kind), 심사일자 (review date). The page also prints the visa grant notice and the CCVI.
- Status values: "Received", "Under Review", "Approved", "Denied" (snippet-only, from a MOFA mission page: https://www.mofa.go.kr/us-seattle-en/brd/m_23042/view.do?seq=42). The JS uses status codes 03/14/17/60/A/C/N/V/Y. The not-found wording hasn't been seen.
- Barriers: none found (no CAPTCHA strings for captcha / 자동입력 / 보안문자, no login).
- Browser Use: yes.
- Evidence: live-opened 7 Dec (HTML and JS). One fake POST went to the wrong endpoint, so the result page isn't seen yet.

**2. KVAC Dhaka tracker** (Korea Visa Application Centre, run by VFS, a private operator). Pre-departure.
- URL: https://www.visaforkorea-bd.com/track-application.html. It links out to the VFS tracker at visatracking.vfsglobal.com (Global-Passporttracking).
- What it checks: the passport and decision stage at the centre only.
- Inputs: "Application Reference Number" (`AppRefNo`, 2 to 25 characters, from the VFS invoice-cum-receipt) and "Last Name" (2 to 50 characters).
- Barriers: image CAPTCHA (`/Captcha/Generate`, field `CaptchaInputText`). Google reCAPTCHA is present but switched off (`IsGoogleCaptchaEnabled=False`).
- Browser Use: yes.
- Evidence: live-opened 7 Dec.

**3. HiKorea public lookups** (Ministry of Justice). After arrival, no login, HTTP 200 from Dhaka. All live-opened 7 Dec.
- Whether a foreigner may work or be hired (외국인 취업 및 고용가능여부 조회): https://www.hikorea.go.kr/info/InfoFrnJobIdentityPageR.pt
  - Inputs: registration number `fgnRegNo` (13 digits), card issue date `issYmd`, and a 4-digit check `confNum` drawn as digit GIFs whose alt text is the digit, so it is weak.
  - Result: whether the person is a legal resident, what work they may do, and the employment procedure. The page warns that "not found" doesn't prove illegal stay.
  - Browser Use: yes.
- Stay expiry date (체류만료일조회): https://www.hikorea.go.kr/info/CheckExprYmdByPassNoR.pt
  - Inputs: passport no `passNo`, nationality (Bangladesh, 방글라데시, is listed), date of birth (8 digits), and the 4-digit check.
  - Browser Use: yes.
- Genuineness of an online-issued stay permission (전자민원 허가서 발급 확인): https://www.hikorea.go.kr/info/PermFormIssCnfrmR.pt
  - Inputs: permission no `sojPermNo` (13 characters) and date of permission. No CAPTCHA seen.
  - Browser Use: yes.
- Residence card validity (등록증·거소증 유효확인): the person checking must first pass Korean identity verification (NICE CheckPlus). Browser Use: no.
- Results of stay applications filed in Korea are login-only (My Page).

**4. EPS** (eps.go.kr, Ministry of Employment and Labor / HRD Korea). Login only.
- The Bengali job-seeker pages (https://www.eps.go.kr/eo/langMain.eo?langCD=bn) answer `alert("Please Login!")` without login:
  - Entry Progress Check (입국진행상황조회, `/eo/EntProgCk.eo`, menuID 10008);
  - Korean test score;
  - returned worker status.
- Login uses the worker's own ID and password (`sKorTestNo`, `sFnrwRecvNo`), set up through a registration step with a birth-date check.
- Browser Use: only with the worker's credentials, so a person step.
- Evidence: live-opened 7 Dec.

**Catalog corrections (kr):**
- Add visa.go.kr as the primary automatic route for the CCVI and the E-9 visa: passport no, name and date of birth; shows status of stay, employer and status; no CAPTCHA. The mode could move from guided to automatic, subject to terms.
- The KVAC tracker sits on VFS's visatracking.vfsglobal.com with an image CAPTCHA (catalog says "terms").
- EPS stays login-only.
- Add the HiKorea after-arrival checks.

## Japan

- **Residence card number lapse check (在留カード等番号失効情報照会, Immigration Services Agency).** After arrival.
  - URL: https://lapse-immi.moj.go.jp/
  - Inputs: residence card number and the expiry date of the period of stay (MOJ PDFs https://www.moj.go.jp/isa/content/001458102.pdf, https://www.moj.go.jp/isa/content/001443353.pdf).
  - Result: whether the card number is still valid; new cards appear the day after issue.
  - Barriers: **geo-blocked from Dhaka**, HTTP 403 "The Amazon CloudFront distribution is configured to block access from your country"; MOJ says overseas IPs are blocked.
  - Browser Use: maybe, with a Japan-exit proxy.
  - Evidence: not opened (blocked); fields snippet-only.
- **COE / e-COE.** No public lookup.
  - Application status is only inside the online residence application system (在留申請オンラインシステム), under 申請情報一覧 > 申請状態. States: 申請完了 (submitted), 審査中 (under review), 発行待ち (awaiting issue), 完了 (done), 追完待ち (awaiting more documents).
  - Login only: the employer, a lawyer or administrative scrivener, a registered support organisation, or the foreigner (https://www.moj.go.jp/isa/applications/online/onlineshinsei.html).
  - Snippet-only.
- **VFS Japan Bangladesh tracker** (private operator): https://visa.vfsglobal.com/bgd/en/jpn/track-application
  - Barrier: HTTP 403 `{"code":"403201"}` from Dhaka and from outside Bangladesh, so a bot block, not a geo-block.
  - Fields unknown (third-party guides: reference number plus date of birth or last name).
  - Browser Use: maybe.
  - Evidence: not opened.
- **JAPAN eVISA:** Bangladesh isn't on the direct-apply list (https://www.mofa.go.jp/j_info/visit/visa/visaonline.html, snippet).

**Catalog (jp):** "no COE or visa lookup" stands. Add the lapse check (after arrival, geo-blocked) and the VFS tracker (bot-blocked).

## Brunei

No public visa or work-pass status check and no e-visa.
- https://www.immigration.gov.bn: the Pas Kerja (work pass) and Visa pages have no check link (live-opened 7 Dec).
- labour.gov.bn timed out from Dhaka.
- The Foreign Worker Licence (LPA, Lesen Pekerja Asing) and work-visa submissions go through an employer- and agent-only Labour Department portal (since Oct 2023; https://www.fragomen.com/insights/brunei-significant-processing-delays-for-businesswork-visa-applications.html) and JobCentre Brunei (https://www.aiti.gov.bn/permits/expat-permit-for-ict-industry). Snippet-only.

**Catalog (bn):** stands.

## Mauritius

No public permit or visa status check.
- **e-Work Permit Portal** (Work Permit Unit, Ministry of Labour): https://www.workpermit.mu/ (redirects to /eworkpermit_wkp/web/, HTTP 200). Username and password only; registration is approved by the Ministry after in-person document checks; decisions go to the account. Employer-only. Live-opened 7 Dec.
- **Passport and Immigration Office**: https://passport.govmu.org/passport/ has no check link on its residence-permit page (`?page_id=557`) or visa page (`?page_id=620`). Live-opened.
- **EDB occupation permit**: through NELS (National Electronic Licensing System), login only. Snippet-only; edbmauritius.org and nels.govmu.org timed out from Dhaka.

**Catalog (mu, new):** fallback.

## Kyrgyzstan

- **e-Visa Check status** (official e-visa portal): https://www.evisa.e-gov.kg/check_status.php?lng=en
  - Input: `reference_numb`, "It is an 8-symbol alphanumeric code".
  - Barrier: image CAPTCHA (`vasplusCaptcha.php`, field `vpb_captcha_code`). HTTP 200 from Dhaka.
  - Result wording not seen.
  - Browser Use: yes.
  - Evidence: live-opened 7 Dec.
- **Uniform Permit** (Единое разрешение, the combined residence and work permit): employer login at https://www.evisa.e-gov.kg/login.php?lng=en. Live-opened.
  - The permit carries a QR code that "provides access to the data of the Uniform Permit" (Temporary Regulation: https://www.icnl.org/wp-content/uploads/2.2.1.-Временное-положение_разрешение-на-работу.pdf). The verification URL wasn't found.
  - A 28 Sep 2026 decree moved issuance to the Ministry of Labour, Social Security and Migration (https://economist.kg/society/2026/09/28/minsotstruda-vnzh-registratsiya-inostrantsev.md), so URLs may change.

**Catalog (kg):** confirmed; the check page is check_status.php. Add the permit's QR code as a lead.

## Cambodia

- **e-Visa "Check & Change"**: https://www.evisa.gov.kh
  - Barrier: from Dhaka the site serves a Nexusguard JavaScript challenge; WebFetch looped on redirects.
  - Inputs: reference number plus the email used to apply. "Lost your reference no?" uses passport number plus email.
  - Browser Use: maybe (a real browser should pass the JS challenge).
  - Evidence: not opened; inputs snippet-only.
  - Some third-party sites say Bangladeshis can't use the Cambodian e-visa (https://visaguide.world/asia/cambodia-visa), but our guide cites official facts that work visas are type E e-visas (countries/cambodia W0013 to W0016), so the route stays.
- **FWCMS** (Foreign Workers Centralized Management System, Ministry of Labour and Vocational Training): https://fwcms.mlvt.gov.kh
  - Barrier: 403 with an empty body from Dhaka and from outside (F5 bot block).
  - Work permit and employment card applications are login-only (https://kpmg.com/kh/en/insights/2026/09/mlvt-notification-no--025-26-dated-31-august-2026-on-the-applica.html).
  - No public card or QR verification found.
  - verify.gov.kh (the government document checker) is documented for company documents only; it returned 429 from Dhaka.

**Catalog (kh):** the check needs the reference number AND the email; the barrier is a JS bot challenge (the CAPTCHA isn't confirmed).

## Laos

- **Status Enquiry** (official Lao eVisa): https://laoevisa.gov.la/checkstatus
  - Inputs: `application_id`, `passport_number`, image `verify_code`; the Cloudflare Turnstile script is also loaded.
  - HTTP 200 from Dhaka.
  - Browser Use: yes.
  - Evidence: live-opened 7 Dec.
  - It covers the tourist e-visa only; Bangladeshi eligibility not checked.

## Mongolia

- **EVISA APPLICATION STATUS CHECK** (Immigration Agency of Mongolia): https://evisa.mn/en/check
  - Inputs: `applicantId` (Application ID), image CAPTCHA `security_code`.
  - HTTP 200 from Dhaka.
  - Browser Use: yes.
  - Evidence: live-opened 7 Dec.

## Fiji

- **Permit Letter Verification** (Ministry of Immigration, ImmiHub): https://immihub.immigration.gov.fj/FIDPortal/view-permit-letter
  - What it checks: permits, exemptions, applications, and uplift of prohibited-immigrant status. The QR code on the permit letter links here.
  - Inputs: "Permit / Exemption / Application No" and "Passport No".
  - Result: Applicant Name, Permit No, Permit Type, Passport No, valid from–to, dependants.
  - Status values (JS): valid / approved shown as valid; expired; invalid / rejected / cancelled / permanently banned shown as invalid.
  - Backend calls: `ExternalPortal/Common/getPermitNumber`, `getViewPermitDetail`.
  - Barriers: reCAPTCHA loads site-wide but this component doesn't call it. HTTP 200 from Dhaka.
  - Browser Use: yes.
  - Evidence: live-opened 7 Dec (Angular chunk read).
  - It is the best-shaped permit check outside Asia's big corridors.

## Russia

- **GUVM checks site** (Interior Ministry migration directorate): https://проверки.гувм.мвд.рф
  - Loads from Dhaka (200), but the service list is JS-rendered and the old service paths return 404. мвд.рф timed out.
  - Per guides, it checks a work patent: series and number, passport, type of activity, form series and number. Results: "есть в базе" (in the database), "Аннулирован" (cancelled), "Не найден" (not found) (https://els24.com/article/1211-proverka-patenta-na-deystvitelnost/).
  - It also checks an invitation (snippet).
  - Barrier: image CAPTCHA likely.
  - Browser Use: maybe.
  - Evidence: snippet-only.

## Belarus

No public check of the special work permit (специальное разрешение) or of a visa. Applications go through the unified e-services portal (ЕПЭУ) with results in a personal account (https://www.mvd.gov.by/uploads/dgim/225.pdf). mvd.gov.by timed out from Dhaka. Snippet-only.

## Other destinations in the employer catalogue (brief)

**Iraq.**
- Federal e-visa "Track Application" (Ministry of Interior, Residency Affairs): https://eservice.evisa.iq/ (Mendix app, 200 from Dhaka).
  - Since a Cabinet decision in Oct 2025 it is the single portal for entry visas, Kurdistan included (https://www.rudaw.net/english/middleeast/iraq/011020251).
  - Inputs: Application Number, Passport Number, CAPTCHA (type unknown). Snippet-only, via Atlys.
  - Work-visa coverage is unclear.
  - Browser Use: maybe.
- Kurdistan (visit.gov.krd): Cloudflare 403 "you have been blocked" from Dhaka.
- No work-permit or residence lookup found.

**Lebanon.**
- No public visa, residence or pre-approval check. The General Security app shows transaction dates and sponsor-side expiry alerts (https://www.general-security.gov.lb/ar/posts/180).
- The Ministry of Labour site gives Cloudflare 403 from Dhaka.
- General Security pages were live-opened.

**Republic of the Congo** (new portal, late 2026; travel sites still call it planned, so recheck).
- e-Visa verification (Ministère de l'Intérieur): https://interieur.gouv.cg/verification/evisa
  - Inputs: "Numéro du visa" (EV-2026-XXXXXX) and "Code de sécurité" printed on the visa; the QR code prefills both.
  - Result: "Document authentique et valide" or "Document non valide", with Titulaire, Type, Nationalité, Entrées, Valide du / au, Statut.
  - No CAPTCHA, no login, 200 from Dhaka.
  - Browser Use: yes.
  - Evidence: live-opened (JS bundle; not submitted).
- An ETA check at /verification/eta and dossier tracking at /suivi/{code} also exist.

**United States.** Blocked to automated clients from Dhaka on 7 Dec (403 bot walls, also from WebFetch abroad, so probably not a geo-block).
- CEAC visa status, https://ceac.state.gov/CEACStatTracker/Status.aspx (Cloudflare):
  - Inputs: application type, location, Application ID or Case Number, Passport Number, Surname, plus an image CAPTCHA (snippet).
  - Browser Use: maybe.
- I-94 arrival record (Akamai), after arrival.
- USCIS case status (Cloudflare): the receipt number, which an H-2 employer holds.

**Canada.**
- Visitor visa and work permit status sit behind an IRCC login (GCKey with two-step authentication). The status tracker needs the UCI plus an account; it was back online Oct 2026 (https://www.canada.ca/en/immigration-refugees-citizenship/services/application/check-status.html).
- No public lookup. Browser Use: no.

**India.**
- High Commission of India in Bangladesh, regular visa: https://indianvisa-bangladesh.nic.in/visa/StatusEnquiry
  - Inputs: `filerfno` "Application Id" (12 characters), `passport_number`, and `captcha` "Access Code" (6-character image).
  - 200 from Dhaka. Browser Use: yes. Live-opened.
- e-Visa: https://indianvisaonline.gov.in/evisa/StatusEnquiry, same fields.
- India is mostly a visit destination, not a labour one.

**Bahrain, Oman, Kuwait, Qatar, Saudi Arabia, UAE:** Gulf countries, not covered in this file.

## Corrections to navigator-bot/src/visa/catalog.ts

Pages that weren't opened live are marked; per the catalog's own rule, don't add an unopened page as a check without opening it first.

1. **kr: add the Korea Visa Portal** (https://www.visa.go.kr/openPage.do?MENU_ID=10301) as the first check.
   - It covers the CCVI and the E-9 visa issued in Dhaka.
   - Inputs: passport, application or receipt number, plus English name and DOB.
   - It shows status of stay, inviting company and progress status.
   - No CAPTCHA was found. Candidate for "automatic" once the terms are read.
   - Fix KVAC: the tracker is visatracking.vfsglobal.com with an image CAPTCHA (barrier "captcha", not only "terms").
   - EPS stays login-only.
2. **mv: add Maldives Immigration's Visa Status Check** (https://www.immigration.gov.mv/visa/status), after arrival.
   - Inputs: nationality, passport and DOB. It shows visa type, sponsor, issue and expiry dates, and status.
   - It is the only Maldives check by passport number.
   - Xpat's second box accepts a name OR a passport number; we choose first name.
3. **sg:**
   - The CAPTCHA is invisible reCAPTCHA Enterprise, not a tick box; the step "Tick the robot check" is wrong.
   - The result shows employer name and occupation for every pass, and salary only for Work Permits with the application date.
   - "No record found. Records older than 6 months are not shown."
4. **my:**
   - Add the ePass check (https://imigresen-online.imi.gov.my/eservices/checkEpassValid?semakan), after arrival.
   - Its inputs are ePass no, passport and nationality; it has a slider CAPTCHA.
   - It shows pass type and expiry; "Pas Tidak Sah" means not valid.
   - The eVISA CAPTCHA is probably reCAPTCHA, per the JS bundle.
5. **jo:**
   - Not "no worker check". MOI's public Visas Search exists (application number or personal data, image CAPTCHA).
   - Bangladesh can't reach it: the whole Jordan government network times out from Dhaka.
   - Keep mode "fallback". Set automation path to "blocked" with a note "needs non-BD proxy + captcha; worker rarely has the application number".
6. **it:**
   - "No nulla osta lookup" stands.
   - Add the VFS tracker as a guided check (VFS-run, anti-bot).
   - Add the Questura permit check (after arrival, no barrier).
   - The VFS webform also has an image CAPTCHA.
   - Update the fallback text: from 22 Oct 2024 nulla osta are re-checked by the SUI in Italy, and the Embassy contacts holders through VFS.
7. **kh:**
   - Check & Change needs the reference number AND the application email; the needs line says only the reference number.
   - The barrier seen from Dhaka is a Nexusguard JS challenge; the CAPTCHA is unconfirmed.
8. **kg:**
   - The page is https://www.evisa.e-gov.kg/check_status.php?lng=en, with an image CAPTCHA (confirmed).
   - The Uniform Permit carries a QR code, verification URL unknown.
   - Issuance moved to the labour ministry by a 28 Sep 2026 decree; watch for URL changes.
9. **jp:**
   - Stands, no pre-travel lookup.
   - Add a note that the residence card lapse check (https://lapse-immi.moj.go.jp/) exists after arrival and is geo-blocked from Bangladesh (CloudFront 403).
10. **bn:** stands. The Labour Department portal is employer-only.
11. **New entries** (countries in the employer catalogue but not the visa catalogue):
    - ro: sticker check, yes/no, backend failing 7 Dec.
    - rs: DTA e-visa check, reCAPTCHA v3.
    - mu: fallback, employer-only e-Work Permit portal.
    - fj: ImmiHub permit verification, no CAPTCHA.
    - cg: e-visa verification, no CAPTCHA.
    - iq: e-visa Track Application.
    - lb: fallback, none public.
    - Croatia isn't in either catalogue; fallback, no permit check.
12. **Visa vs company check:** some routes are company checks, not visa checks.
    - Romania's WorkinRomania registers (authorised employers, placement agencies) and the UK sponsor register CSV are check_company sources.
    - Bangladesh-side: BMET's online visa check (Saudi, Qatar, Bahrain, Singapore, UAE) is a staff-side check at its counters, not a public page (B0013, G0188). BMET's permission-letter list (https://bmet.gov.bd/pages/miscellaneous-infos, 200 from Dhaka on 7 Dec) gives the block visa number, employer and attestation per approval. It is the only "is this group visa real" check for Jordan, Malaysia and the Maldives without a destination login, and belongs to check_company("bd").

## Input fields check_visa needs, per country

Normalised field ids, with the country label in brackets. "One of" means alternative inputs.

- **my**
  - Before travel (VDR, worker): `employer_reg_no` (No Pendaftaran Syarikat, SSM 12-digit or old 1234567-A) + `application_no` (Nombor Permohonan). The worker can't supply these without the employer.
  - After arrival (ePass): `pass_no` (No ePass, e.g. EP141011C23105313148) + `passport_no` + `nationality` (BGD).
  - eVISA (non-work): `passport_no` + `sticker_no`.
- **sg**
  - One of `fin` (FIN on the IPA), or `passport_no` + `date_of_birth`.
  - Optional `application_date` (Work Permit application date on the IPA), needed to see salary.
  - ICA e-Visa: `visa_reference_no` + `passport_no`.
- **mv**
  - Xpat: `permit_no` (WP + 8 digits) + one of `first_name` / `passport_no`.
  - Immigration visa: `nationality` + `passport_no` + `date_of_birth`.
- **jo**
  - One of `application_no` (MOI e-visa application number), or `passport_no` + `date_of_birth`.
- **it**
  - Before travel: none for the nulla osta. VFS tracker: `vfs_reference_no` + `last_name` (or `date_of_birth`; unconfirmed which).
  - After arrival: `permit_file_no` (pratica, 10 characters, or assicurata, 12 characters).
- **ro**: `visa_sticker_no` (ROU + 9 digits) + `passport_no`.
- **rs**: `passport_no` + `visa_serial_no`.
- **kr**
  - Visa Portal: `lookup_type` (embassy visa | CCVI | e-visa | visa centre), `document_no` (one of passport no / application no / receipt no), `full_name_en` + `date_of_birth`.
  - KVAC: `vfs_reference_no` (ICR) + `last_name`.
  - After arrival (HiKorea): `alien_reg_no` + `card_issue_date`, or `passport_no` + `nationality` + `date_of_birth`.
- **jp**: before travel, none. After arrival: `residence_card_no` + `period_of_stay_expiry` (needs a Japan proxy).
- **kg**: `reference_no` (8 characters).
- **kh**: `reference_no` + `email` (the application email).
- **bn, hr, mu, lb**: none online; the tool returns "no official online check" plus the fallback.
- **fj**: `permit_no` (or application or exemption no) + `passport_no`.
- **cg**: `visa_no` (EV-YYYY-XXXXXX) + `security_code` (both printed on the visa; or the QR URL).
- **iq**: `application_no` + `passport_no`.
- **in**: `application_id` + `passport_no`.

Design notes:
- Always accept a photo of the document as the input: most numbers are printed on the IPA, permit, visa or receipt, and the caller's AI can read them.
- Ask for DOB and name only where the page needs them (sg, mv immigration, kr, jo).
- Never ask for an individual employer's identity card number (Malaysia `madIdNo`): it is a third person's ID.

## Normalised output

Fields every result carries (null when the page doesn't show it, never guessed):

- `country`, `source_id`, `source_url`, `authority`, `checked_at` (ISO time), `data_age_note` (e.g. "Singapore hides records older than 6 months").
- `document_kind`: `pre_approval` (IPA, CCVI, VDR, nulla osta), `visa`, `work_permit`, `residence_permit`, `e_visa`, `visa_sticker`.
- `found`: true / false / null. null means the page failed, was blocked, or showed a CAPTCHA wall; this is not "not found".
- `status` (normalised, see below) plus `status_raw` (exact page wording, e.g. "LULUS", "Pas Tidak Sah", "مقبول", "Your pass has been cancelled.").
- `visa_type` / `permit_type` (raw: "E-9", "Work Permit", "PLKS", "D/AM").
- `holder_name_match`: true / false / null. Compare it; don't return the name.
- `employer_name` (sg, mv Xpat, mv immigration "Sponsor", kr "inviting company"); `occupation` (sg, mv Xpat); `salary` (sg Work Permit only).
- `issue_date`, `valid_from`, `expiry_date`, `application_date`, `decision_date`.
- `shows` and `does_not_show`: lists of what this source can and can't prove. Example: "Malaysia VDR status proves Immigration approved the employer's application; it doesn't show the worker's name, job or salary". Romania's sticker check proves only that a sticker exists for that passport.
- `fields_not_returned`: what the page has but the tool won't pass on (photo, passport no, full name).

Normalised `status` values, with the raw values that map to each:

| status | Raw examples |
|---|---|
| `submitted` | MY PERMOHONAN DITERIMA; KR Received; JP 申請完了 |
| `in_process` | MY BARU; SG "Your application is being processed."; KR Under Review; JP 審査中; JO بانتظار احتساب رسوم التأشيرة |
| `approved_pending_issue` | MY LULUS, BAYAR; SG "approved. Check your IPA"; JO بانتظار دفع رسوم التأشيرة / بانتظار بدل الخدمة; JP 発行待ち |
| `issued_valid` | MY CETAK, ePass valid; SG VALID / pass valid; MV valid permit; KR Approved / visa issued; JO مقبول; FJ valid / approved; CG "Document authentique et valide"; RO sticker exists |
| `deferred` | MY TANGGUH; JP 追完待ち (more documents asked) |
| `rejected` | MY TOLAK; SG "has not been approved"; KR Denied; FJ rejected |
| `cancelled` | MY BATAL; SG "Your pass has been cancelled", "IPA … cancelled"; FJ cancelled; RU Аннулирован |
| `expired` | SG "Your pass has expired", "IPA … expired"; FJ expired; MV past expiry |
| `invalid` | MY "Pas Tidak Sah"; CG "Document non valide"; FJ invalid / permanently banned |
| `not_found` | MY "Tiada Rekod Dijumpai"; SG "No record found…"; MV "Employee not found…"; IT "non è presente in archivio"; RO "There are no results for your query."; MY eVISA "Record Not Found" |
| `unknown` | source down (RO "The service is currently unavailable!"), blocked (JO from Bangladesh), CAPTCHA failed, or a layout not recognised |

Rules for callers, written into every result:
- `not_found` from a source with known gaps isn't proof of fraud. Examples: SG records older than 6 months; HiKorea's own warning; a typo.
- `unknown` is never "valid".
- A visit or tourist type returned for a promised job is reported as a type mismatch. The judgement belongs to the caller.
