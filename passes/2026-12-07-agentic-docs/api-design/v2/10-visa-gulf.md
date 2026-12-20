# Visa and permit checks: Saudi Arabia, Qatar, UAE, Kuwait, Oman, Bahrain

Checked 7 Dec 2026 from a Bangladesh connection (IP geolocates to BD). How each claim was seen:

- **live**: the official page's own HTML or JavaScript was downloaded today and read (form fields, CAPTCHA scripts, result labels in the site's own translation files). No search was submitted: no real or made-up visa numbers were sent, so no result page was seen.
- **KB**: from our country guides' facts (countries/*/facts.csv), checked 6-9 Nov 2026.
- **snippet**: only a search-result summary or a third-party guide was seen.

Claude in Chrome was not connected and Firecrawl was not authenticated, so pages behind a JavaScript challenge, a WAF or a geo-block stayed closed (listed under "Not opened").

## Saudi Arabia

**1. KSA Visa, Track Application (Foreign Ministry)** - https://ksavisa.sa/track-application (live; the MOFA site's "Visa Services Platform" link now points here)
- Checks: any visa or visa application the Foreign Ministry platform holds, work visas included. Result types in the site's list: Work, Temporary Work, Seasonal Work, Visit (several kinds), Residence, Hajj, Umrah, Transit, Escort, Premium Residency, e-Visa Waiver, ETA and others (`ApplicationTrackerPopup.VisaType.*` in https://ksavisa.sa/assets/i18n/en.json).
- Inputs: one field "Application/Visa number" ("This can be a visa number or application number", 3-12 characters) and one field "National Id/Passport Number" ("either an applicant/invitee (passport number), inviter (Saudi national ID, iqama ID, or a commercial registration number)"); image CAPTCHA. There is no "search by" choice.
- Result (labels from en.json; values not seen): status Approved / In Progress / Rejected, with messages "Data has been retrieved!", "Your visa application is in progress", "Your visa application has been rejected"; Name, Application Number, Visa Type, National Id/Passport Number, Creation Date, Visa Number, Application Status; "View Full Details" adds Visa Number, Reference Number, Visa Print Date, Sponsor Name, Sponsor ID, Medical Certificate Status (Passed / Not Passed). A "View Visa" button downloads the visa PDF (`DownloadEVisa?visaNumber=&passportNumber=`). Occupation and validity are not among the on-screen labels; they are on the visa PDF (KB B0075, from ksaexpats, lead only).
- Barriers: own image CAPTCHA (`/api/Verification/GetCaptcha` returns key, nonce, timestamp and a picture; wrong answer = `CaptchaInvalidException`). No login. Page loads from BD.
- Browser Use: plausible. Image CAPTCHA only; an LLM can also read it. The API sits at services.ksavisa.sa, so a script that fetches the CAPTCHA and posts headers would also work, but that is direct API use; not tried.

**2. Visa Services Platform inquiry (old Enjaz/MOFA form)** - https://visa.mofa.gov.sa/ home page form (live)
- Checks: a visa application filed through the sponsor's MOFA/Enjaz record.
- Inputs: search type (رقم الطلب application number / رقم مستند التأشيرة visa document number / رقم طلب التأشيرة visa request number), "رقم السجل" sponsor record (tooltip: national ID, iqama or a company's computer record number), 6-character image CAPTCHA.
- Result: not seen.
- Barriers: image CAPTCHA; needs the sponsor's ID, which a worker often lacks. Still live, but MOFA now links to ksavisa.sa; treat as secondary.
- Browser Use: plausible.

**3. HRSD expatriate employee inquiry** - https://es.hrsd.gov.sa/services/inquiry/nonsaudiempinquiry.aspx (live)
- Checks: a worker's record at the labour ministry (in Saudi Arabia).
- Inputs: border number (رقم الحدود, 10 digits) OR iqama number (10 digits) OR passport number (12) plus nationality (بنجلادشي in the list); 6-character image CAPTCHA (`LoginCaptchaCode.ashx`). Arabic, English, Urdu.
- Result: not seen. Our guide says it shows employer and status including an absence (huroob) report (KB C0111). HRSD's own services page describes the business version as showing whether the worker is "on the job or not" (snippet, hrsd.gov.sa/en/ministry-services/services/816411).
- Pre-arrival use unknown: a worker gets a border number only on entry; whether passport + nationality returns anything before arrival is untested.
- Browser Use: plausible (image CAPTCHA, no login).

**4. Musaned visa status inquiry (domestic workers)** - https://musaned.gov.sa/ar/visa-status-inquiry (live)
- Checks: a household (domestic worker) visa request.
- Inputs: sponsor's ID or iqama number, sponsor's date of birth or iqama expiry (Hijri, DD/MM/YYYY), request number (رقم الطلب). No CAPTCHA in the served HTML (one may appear on submit).
- Result: "the status of the visa request"; fields not seen.
- Barriers: needs the sponsor's ID and birth date: only a sponsor or a relative who has them can run it.
- Browser Use: plausible if the caller has the sponsor's data.

**Login-only (person's step):** Absher (iqama, visas, "Absent from Work"; Nafath or Absher account; absher.sa did not even resolve from this BD connection), Muqeem (visit-visa validity check added Aug 2026, login required; Ajel News 23 Aug 2026, live), Qiwa (contract; Nafath). Not for a worker in Bangladesh.

**Adjacent, not a visa check:** Wafid medical status (wafid.com/en/medical-status-search/, KB); ksavisa's tracker also returns medical certificate status.

## Qatar

**1. MOI Visa Inquiry** - https://fees2.moi.gov.qa/moipay/visa/inquiry?language=en (live; Arabic form served)
- Checks: work, family and visit visas issued by MOI, and pending applications.
- Inputs: "استعلام بـ" search by: application number (رقم الطلب, default) / visa number (رقم السمة, max 12) / passport number (رقم جواز السفر, max 20); nationality (بنغلاديش, code from list); for application number also either the sponsor's QID (`sponsorId`, exactly 11 digits) or the application date; 5-character image CAPTCHA with an audio alternative (added 5-6 May 2026, `recaptcha.js` is MOI's own image/audio script, not Google).
- Result: rendered server-side into a modal (`visaInquiry.js` posts and inserts HTML), so labels not seen. KB (Doha Guides, unofficial): name, nationality, passport number, date of birth, gender, visa type, stay duration, issue date, validity, visa status, passport validity, sponsor details; statuses Valid To Use, Ready To Print, Used Inside Country, Transferred To Resident, Under Process, Under Outside Process, Rejected, Visa Expired, Cancelled, "Sorry, Requested Visa Not Found" (N0034-N0036). Rejected applications have a Remarks icon with reasons (W0063).
- Barriers: image or audio CAPTCHA. No login. Loads from BD.
- Browser Use: plausible.

**2. Metrash app** (MOI): Visa > visa status inquiry (KB M0055, snippet-grade). Needs a Metrash account tied to a QID: person's step for residents only.

**3. Residence Permit Application Tracking (Hukoomi)** - hukoomi.gov.qa/en/services/residence-permit-application-tracking (KB W0068): visa number + sponsor's ID number + verification code. After arrival; needs sponsor ID.

**4. Qatar Visa Center tracking** - www.qatarvisacenter.com/cnt/trackapp (KB M0034): passport number + visa number + CAPTCHA; shows QVC steps (biometrics, medical, "Results Available with Employer"), not the visa decision. Returned a Cloudflare 403 to a plain request from BD today.

**5. Hayya visa inquiry** - hayya.qa/en/visa-inquiry (KB): visit/event visas only; a Hayya visa never allows work.

## UAE

The u.ae government page "Tips to avoid labour and visa fraud" (updated 10 Nov 2026, live) names the official routes: MOHRE enquiry for the job offer by reference number; GDRFA for an entry permit issued in Dubai; ICP eChannels for one issued in the other six emirates.

**1. GDRFA Dubai status inquiry** - https://smart.gdrfad.gov.ae/Public_Th/StatusInquiry_New.aspx (live; Arabic)
- Checks: Dubai-issued entry permits, visas and residence files.
- Search types and inputs:
  - طلب (application): application number, transaction number (max 20), payment date, first name in English;
  - ملف (file): file number (max 18), nationality, date of birth;
  - استعلام عن منشأة (establishment): establishment number (max 15), expiry date;
  - طلب لإعادة النظر (reconsideration): passport number (max 15), nationality, year of birth;
  - خدمة تقديم طلبات الكاونتر (counter): application number, mobile number;
  - a residence-permit block: application/file number, nationality.
- Result: not seen. Guides: file number, UID, file status, issue and expiry dates (snippet, gulfnews/wego).
- Barriers: Google reCAPTCHA v2, explicit render, site key 6LfD6MQU… (the "hCaptcha" in our catalogue was a false match on "refreshCaptcha"). Loads from BD.
- Browser Use: plausible (reCAPTCHA v2 is the common case for solvers).

**2. ICP File Validity** - https://smartservices.icp.gov.ae/echannels/web/client/default.html#/fileValidity (shell live; form not opened)
- Checks: entry permits, visas, residence and Emirates ID files from the six non-Dubai emirates.
- Inputs (KB MC0006-MC0011, recorded earlier): GCC Citizen unticked; Search By File No. or Passport Information; type Residency / Visa / Emirates ID; file number or unified number; nationality; date of birth dd/MM/yyyy. Passport route: passport number, passport expiry date, nationality (snippet, guides).
- Result (snippet): file number, UID, file status, issue date, expiry date.
- Barriers: Cloudflare Turnstile (`challenges.cloudflare.com/turnstile/v0/api.js` loaded by the page) plus reCAPTCHA references; the app's scripts returned an HTML block page to a plain request today. UAE PASS appears only for logged-in services.
- Browser Use: possible, untested. Turnstile is the hardest of the barriers here.

**3. MOHRE enquiry** - https://inquiry.mohre.gov.ae/ (not opened)
- Checks: "Inquire about job offers" (transaction number + establishment number, date range, permit type; image code) and "Electronic work permit information" (transaction number, person code or work permit number) (KB W0050, MC0001-MC0005, W0082). Guides say the permit result shows active / expired / cancelled (snippet).
- Barriers: **connection timed out** from BD (curl) and from the web fetcher (US) today; www.mohre.gov.ae also timed out from BD. Likely IP- or geo-restricted; may need a UAE exit IP. Also an image CAPTCHA (KB).
- Other channels: MOHRE app (reference field takes transaction number, labour card, company card or person code; snippet, App Store), call centre 600590000.
- Browser Use: only with a UAE proxy; unconfirmed that Browser Use offers `ae` (see 04-architecture.md).

**Other:** DubaiNow and ICP apps (UAE PASS login), Amer centres. Login or in-country.

## Kuwait

No public online check for an Article 18 work visa was found (agrees with our catalogue).

- **MOI visa status inquiry** - https://rnt.moi.gov.kw/esrv/VisaStat.do (linked as "استعلام عن حالة التأشيرة" from https://www.moi.gov.kw/main/eservices/residence, live). The page itself answered with a JavaScript challenge ("Javascript is required"), so fields not seen. Guides: application number + CAPTCHA, or application number + passport number (snippet, atlys/torly). e.gov.kw lists a "Visa Status Inquiry Service" as "Currently Unavailable" (snippet; e.gov.kw returned 403 to BD). Which visa types it covers is unknown; our guide's sources say it serves visit visas (KB W0060, K0071).
- **Kuwait Visa portal** - https://kuwaitvisa.moi.gov.kw/ (live, Angular): tourist, family, business and government visit visas; inquiries need a profile (login). evisa.moi.gov.kw: JS challenge.
- **Residency e-services platform** - https://eres.moi.gov.kw/individual (live): Civil ID + password or Kuwait Mobile ID. Residents only.
- **PACI card inquiry** - https://services.paci.gov.kw/card/inquiry (live shell, Google reCAPTCHA): Civil ID number → card status and collection point (KB K0077). After arrival.
- **MOI QR verification** - https://eservices.moi.gov.kw:45314/verify/qrcode (live): "official website to verify documents and certificates issued by ministry of interior" by QR code; options render by script, so which documents are covered is unknown. Worth testing against a real Kuwaiti visa print: if visas carry an MOI QR, this is the only document-level check.
- **Sahel app** (Kuwait Mobile ID): PAM work permit and residence data for residents (snippet, Arab Times). Login.
- **Bangladesh side:** BMET's charter does not list Kuwait among visas it checks online (KB B0087); route is Embassy attestation (see catalogue fallback).

## Oman

- **ROP eVisa, Track Your Application** - https://evisa.rop.gov.om/en/track-your-application (live): Visa Application Number, Travel Document Number, Document's Nationality (BANGLADESH in list), image CAPTCHA ("Text to Identify", Liferay portlet). Covers applications made in the eVisa system; result not seen. Employment visas are filed and shown in the sponsor's account (KB R0161).
- **ROP legacy Visa Application Status Enquiry** - https://www.rop.gov.om/VisaAppStatus/english/ (live): Web Application Number, Passport Number, Passport Country, BotDetect image CAPTCHA with audio. For applications made through ROP's older online system; may return nothing for eVisa-era visas. Not in our catalogue.
- **ROP app**: guides disagree on whether it checks visa status (snippet).
- **Ministry of Labour**: no public worker-side permit check found; the MoL portal works by civil number for employers (snippet). Not verified.
- Context: new ordinary work visas for Bangladeshis suspended since 31 Oct 2023 (KB C0030), so most "Oman work visas" offered now are false by default.
- Browser Use: plausible for both ROP forms (image CAPTCHAs); neither covers an employment visa unless the worker has the eVisa application number.

## Bahrain (not in our catalogue or country guides)

- **LMRA, View Expatriate Employee Data (Commercial Sector)** - https://www.lmra.gov.bh/EMS_Web/viewExpatExpress.action?methodName=loadPageInEnglish (live)
  - Checks: "the status and validity of their work permit in the Kingdom of Bahrain" (page text).
  - Inputs: Personal Number (CPR, 9 digits) OR nationality + passport number. Invisible Google reCAPTCHA v3 (`api.js?render=6LcgGFcr…`, token in a hidden field).
  - Result: not seen. Guides disagree on whether employer and occupation are shown (snippet).
  - Also in the MyGov app with eKey 2.0 (page text). LMRA call centre +973 17506055.
  - Browser Use: plausible; v3 scores the browser, so a clean residential IP matters more than a solver.
- **LMRA, View Expatriate Employee Data (Domestic Worker)** - https://www.lmra.gov.bh/EMS_Web/viewDomesticExpress.action?methodName=loadPageInEnglish (live): same inputs and reCAPTCHA v3.
- **NPRA eVisa, Check the Status of a Visa or Permit** - https://www.evisa.gov.bh/VISA/visaInput?nav=E01&E01=e (live; opened from the "Check Application Status" button on evisa.gov.bh): Passport Number, Nationality, Date of Birth (day/month/year lists), Application Reference Number (10 characters). No CAPTCHA in the served form. Covers eVisa applications (visit and other eVisas); whether LMRA-sponsored work entry visas appear is unknown. www.npra.gov.bh timed out from BD.
- **Bangladesh side:** BMET's charter lists Bahrain among visas it checks online (KB B0087).
- Browser Use: NPRA form looks scriptable without a solver; LMRA plausible.

## Bangladesh-side routes

- **BMET visa check** (official): BMET checks job visas and demand letters free within 3 working days; Saudi Arabia, Qatar, Bahrain, Singapore and UAE visas "are checked online" by BMET; also "a visa-check app on Google Play" (BMET citizen charter 2026, KB B0014/B0087; text layer garbled). The online check is BMET staff's, not a public form; the Play Store app was not identified. In person at 89/2 Kakrail or a DEMO with the visa and the passport page.
- **BMET emigration clearance (OEP)**: the agency's clearance file carries the visa; clearance implies BMET accepted it. No public lookup by visa number found. The smart-card check at portal.wewb.gov.bd/bmet-wewbm-check (live shell, Vue app) checks the clearance card, not the visa.
- **Ami Probashi IVR, 16768** (private company): paid visa check for Qatar, Oman and Saudi Arabia, answer valid/invalid by SMS (Bangladesh Monitor, 11-12 Jan 2026, KB N0032/U0015; article URL now 404). Unofficial; not a source our API should call.
- **BMET permission letters** (bmet.gov.bd/pages/miscellaneous-infos): an agency's letter for a demand; useful in check_company, not a per-visa check. BMET site blocks automated access (CLAUDE.md).

## Corrections to navigator-bot/src/visa/catalog.ts

1. **sa-ksavisa steps**: there is no "Choose to search by visa number" step. One field takes the visa or application number; the second takes the worker's passport number or the sponsor's national ID, iqama or CR number. Result shows status (Approved / In Progress / Rejected), visa type, visa number, sponsor name and ID, print date, medical certificate status on screen; occupation and validity are on the downloadable visa PDF ("View"), not on the result screen. goodResult should name "Approved" and "Work" as the wording to look for.
2. **sa**: add HRSD's pre-arrival caveat (border number only after entry; passport + nationality untested before arrival), and add Musaned visa-status inquiry for household visas (sponsor ID + DOB or iqama expiry in Hijri + request number). visa.mofa.gov.sa inquiry still works but needs the sponsor record; list as secondary or drop.
3. **qa-moi**: needs nationality in every search; application-number search needs the sponsor's 11-digit QID or the application date; CAPTCHA has an audio option. The modal result was not seen; keep the status list but mark it unofficial (Doha Guides).
4. **ae-gdrfa**: CAPTCHA is reCAPTCHA v2, not "hCaptcha or reCAPTCHA". Add the reconsideration search (passport number + nationality + year of birth) as a passport-only route; whether it returns an entry permit is untested.
5. **ae-icp**: barrier is Cloudflare Turnstile (plus reCAPTCHA); add passport route inputs (passport number, passport expiry, nationality, type Visa).
6. **ae-mohre**: add a `geo_block` barrier: site timed out from BD and from a US fetcher on 7 Dec 2026. Add the "Electronic work permit information" inputs (transaction number, person code or work permit number).
7. **om-rop**: add the legacy https://www.rop.gov.om/VisaAppStatus/english/ form (web application number, passport, country, BotDetect CAPTCHA with audio).
8. **kw**: still `fallback`, but name the MOI visa-status page (rnt.moi.gov.kw/esrv/VisaStat.do, JS challenge, coverage unknown, likely visit visas) and the MOI QR verification site as things to test, so the "no online check" line stays accurate.
9. **Bahrain is missing.** Add `bh`: LMRA expat/domestic employee data (CPR or passport + nationality, reCAPTCHA v3) and NPRA eVisa status (passport, nationality, DOB, application reference; no CAPTCHA seen). Add BMET's online check to its fallback. Needs base("bh") in src/verify/catalog.ts.
10. **COMMON_FALLBACK / per-country fallback**: BMET's charter limits its online visa check to Saudi Arabia, Qatar, Bahrain, Singapore and UAE; the Oman and Kuwait entries must not imply BMET checks them online (they currently don't; keep it so).
11. **automation paths**: with the owner's Browser Use decision, sa-ksavisa, sa-hrsd, qa-moi, ae-gdrfa, om-rop and bh-lmra move from "guided" to a browser mode pending tests; ae-icp (Turnstile) and ae-mohre (geo-block) are the uncertain ones; Kuwait stays `no_public_check`.

## What check_visa needs per country

| Country | Route | Required input | Optional / alternative |
|---|---|---|---|
| sa | ksavisa track | visa number (10 digits) or application number; worker's passport number | instead of passport: sponsor's national ID, iqama or CR number |
| sa | HRSD inquiry (in Saudi) | iqama number or border number | or passport number + nationality |
| sa | Musaned (household) | sponsor ID/iqama, sponsor DOB or iqama expiry (Hijri), request number | |
| qa | MOI Visa Inquiry | visa number or passport number; nationality | application number + (sponsor QID or application date) |
| ae (Dubai) | GDRFA | file number + nationality + DOB | application no. + transaction no. + payment date + first name; passport + nationality + year of birth |
| ae (other emirates) | ICP | file/unified number + nationality + DOB | passport number + passport expiry + nationality; type Visa/Residency |
| ae | MOHRE | job-offer transaction number + establishment number | work permit number or person code |
| kw | none confirmed | | MOI VisaStat: application number (+ passport?) untested |
| om | ROP eVisa | eVisa application number + passport number + nationality | legacy: web application number + passport + country |
| bh | LMRA | CPR, or passport number + nationality | |
| bh | NPRA eVisa | passport number + nationality + DOB + application reference | |

So the tool's input object needs: `country`, `emirate` (UAE only, or try GDRFA then ICP), `visa_number`, `application_number`, `passport_number`, `nationality` (default BD), `date_of_birth`, `file_number`, `transaction_number`, `establishment_number`, `sponsor_id` (QID / Saudi ID / iqama / CR / CPR), `application_date`, `iqama_number`. Each route declares which combination it accepts; the tool picks the first route whose inputs are all present.

## Common output (normalised)

Fields any route can fill (null when the source doesn't show it):
`status`, `status_text_raw`, `record_type` (visa, entry permit, work permit, job offer, residence, application), `visa_type_raw` and `visa_type` (work / domestic / visit / family / other), `occupation`, `sponsor_name`, `sponsor_id`, `holder_name`, `passport_number_match` (boolean, never echo the number), `issue_date`, `valid_until`, `stay_duration`, `extra` (e.g. medical certificate status, huroob flag), `source_url`, `authority`, `checked_at`, `method` (browser script / browser agent / person's screenshot), `evidence` (screenshot reference).

Status values:

| status | Means | Raw wording seen or recorded |
|---|---|---|
| `issued_valid` | the record exists and the source calls it issued and usable | ksavisa "Approved"; Qatar "Valid To Use"; LMRA/GDRFA/ICP "valid"/active |
| `approved_not_issued` | approved but not yet printed or paid | Qatar "Ready To Print" |
| `in_progress` | application exists, no decision | ksavisa "In Progress"; Qatar "Under Process", "Under Outside Process" |
| `used` | already used to enter or converted to residence | Qatar "Used Inside Country", "Transferred To Resident" |
| `rejected` | application refused | ksavisa "Rejected"; Qatar "Rejected" |
| `cancelled` | was issued, then cancelled | Qatar "Cancelled"; UAE "cancelled" |
| `expired` | validity date passed | Qatar "Visa Expired"; UAE "expired" |
| `not_found` | no record for these details (wrong details, not filed yet, wrong emirate, or fake) | Qatar "Sorry, Requested Visa Not Found"; ksavisa 404 |
| `unavailable` | the site could not be reached or the check could not complete (CAPTCHA failed, geo-block, outage) | |
| `needs_person` | only a login route exists; ask the person for a screenshot | Absher, Qiwa, Metrash, UAE PASS |

What a confirmed result does NOT prove, to state with every `issued_valid`:
- that a real job exists: a bought "free visa" shows as genuine on every official check (Saudi, Qatar; KB);
- that the employer, wage or job matches what the worker was promised, unless occupation and sponsor are returned and compared;
- that the visa belongs to this person unless the search used their own passport number (a visa PDF can be someone else's);
- that the visa type allows work (a visit visa shows as valid too);
- that the agency or broker is licensed, or that the fee charged is legal (check_company and the caller's knowledge);
- that the record will stay valid: cancellations happen, and some sources (Kuwait, Oman employment visas) show nothing at all, so `not_found` there does not prove a fake.
- `not_found` alone does not prove a fake either: wrong details, a file not yet filed (Saudi before the agency attaches the passport, KB RB0023), or the wrong emirate give the same answer.

## Not opened today

inquiry.mohre.gov.ae and www.mohre.gov.ae (timeout from BD and US), ICP's form scripts (block page), rnt.moi.gov.kw and evisa.moi.gov.kw (JS challenge), e.gov.kw (403), www.npra.gov.bh (timeout), absher.sa (no DNS from this connection), qatarvisacenter.com (Cloudflare 403), Bangladesh Monitor article (404). Result pages of every route (no searches submitted).
