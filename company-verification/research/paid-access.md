# Employer check: paid and permission-based access, research of 6 Dec 2026

For the costed plan and proposal to BRAC management. This builds on `company-verification/hard-countries.md`, `automation-research.md`, `email-drafts.md`, `captcha-inventory.md` and `research/*.md` (4–5 Dec), and doesn't repeat what they settle. Nothing was signed up for, submitted or emailed. No CAPTCHA was touched.

**How pages were read:** Firecrawl (Saudi pages from a Saudi IP, `location: SA`), WebFetch/WebSearch (US), and curl from Bangladesh. Firecrawl's daily credits ran out partway, around 14:20 Dhaka time. Pages read after that point used WebFetch. "Read" means read on 6 Dec 2026 unless another date is given. **Unconfirmed** means the fact isn't on an official page I could load.

**Currency:** conversions are mine, approximate, not from any page. SAR 3.75 = USD 1 (pegged). Assumed: MYR 4.3, MUR 46 and EUR 0.91 per USD; GBP 1 = USD 1.27.

---

## 1. Saudi Arabia

### Wathq (Thiqah Business Services, the Ministry of Commerce's data API)

**Plans**, read 6 Dec from a Saudi IP:

- **Trial:** free.
  - The old developer portal says "100 free inquiries for 30 days", 5 per second ([developer.wathq.sa/en/Pricing](https://developer.wathq.sa/en/Pricing)).
  - The new portal says "30 free queries for 30 days" ([wathq.sa/pricing](https://wathq.sa/pricing); [wathq.sa/en](https://wathq.sa/en)). **Change from our notes, which say 100.** Expect 30.
  - The trial can't be repeated: "The subscriber will not be able to subscribe again to the trail package" ([wathq.sa/faq](https://wathq.sa/faq)).
- **Prepaid:** the 3 tiers below the 100,000 SAR plan buy coverage for at most 180 days, so a full year costs at least SAR 40,000 (4 × 10,000). Prices exclude VAT ([developer.wathq.sa/en/Pricing](https://developer.wathq.sa/en/Pricing); same table on [wathq.sa/pricing](https://wathq.sa/pricing)).
  - SAR 5,000 for 30 days.
  - SAR 10,000 (+5%) for 90 days.
  - SAR 50,000 (+8%) for 180 days.
  - SAR 100,000 (+10%) for a year.
  - SAR 150,000 (+12%) for a year.
  - FAQ: "the negative inquiries are not deducted from the available query balance", and the balance expires at the end of its validity ([developer.wathq.sa/en/faq](https://developer.wathq.sa/en/faq)).
- **Basic package (postpaid). New, and possibly the cheapest route.**
  - The old portal's FAQ lists four packages: "the trail package, the basic package, the prepaid package, and the enterprise package".
  - Basic is billed monthly in arrears: "Invoices are issued on a monthly basis, and the value of the invoice us calculated based on the number of the inquiries related to the previous month."
  - No minimum is stated: "when the package is not used and there is no inquiries through it, no invoices will be charged."
  - Payment: Mada, Visa, Mastercard, Apple Pay or SADAD ([developer.wathq.sa/en/faq](https://developer.wathq.sa/en/faq)).
  - The Basic price page gives tiered prices per successful call ([developer.wathq.sa/en/Pricing/page/prices/basic](https://developer.wathq.sa/en/Pricing/page/prices/basic)). The page lists names and prices separately; I matched them by position (64 names, 64 prices per tier). **Confirm with sales@wathq.sa.**
    - "Commercial Registration Status": SAR 0 at every tier.
    - "CR Status – (CR Dates)": SAR 0.
    - "Commercial Registration Basic Info": SAR 5 (up to 1,000 a month), 4 (1,001–5,000), 3 (5,001–7,000), 2 (above 7,000).
    - "Retrieves commercial registration national number": SAR 2 / 1.5 / 1 / 1.
    - "Commercial Registration Full Info": SAR 12 / 11 / 10 / 9.
    - "Tahaqaq Service": SAR 0.85.
  - **Caveat:** the new portal's pricing page shows only Trial, Prepaid and Enterprise ([wathq.sa/pricing](https://wathq.sa/pricing)). Whether a new account can still choose Basic is **unconfirmed**. Ask sales@wathq.sa.
- **Enterprise:** "Based on request", 50–100 queries a second, through sales@wathq.sa.
- **Wathq Plus** (no-code portal searches by staff): its prices appear only in the new portal's JavaScript (`main.js`, `KNOWN_SERVICES`), read 6 Dec. **Unconfirmed**: not on a published price page.
  - "Get Commercial Registration Status" cost 2.
  - "Get Basic Commercial Registration Data" 5.
  - "Get Full …" 12.
  - "Failure fee: 0.25 SAR".

**Prepaid prices per positive inquiry** ([developer.wathq.sa/en/Pricing](https://developer.wathq.sa/en/Pricing)):

- `GET /status/{id}`: 0.00.
- `GET /info/{id}` (basic data): 5.00.
- `GET /fullinfo/{id}`: 12.00.
- `GET /crNationalNumber/{id}`: 2.00.
- `GET /lookup/status`: 5.00.
- `/owners`, `/managers`, `/branches`: 5.00 each. They hold personal data; don't use them.

**Endpoints and what comes back.** Source: the new portal's API page, "Commercial Registration (New Legislation)", API version 6.14.0, base `https://api.wathq.sa/commercial-registration`, header `apiKey` ([wathq.sa/apis/commercial-registration-new-legislation](https://wathq.sa/apis/commercial-registration-new-legislation); OpenAPI file at `wathq.sa/api/v1/products/commercial-registration-new-legislation/spec?download=true`).

- **Search key:** the path id is the "Commercial Registration National Number - الرقم الوطني الموحد للسجل التجاري" (the 700… unified number).
  - Error 400.1.5: "Active and pending records can be retrieved using the commercial registration national number (700) only".
  - The Arabic note says the old CR number works only for struck-off records.
  - **So the old 10-digit CR number (1010…) can't check an active company.** Turn it into the 700 number first with `GET /crNationalNumber/{crNumber}` (SAR 2 prepaid; SAR 2–1 on Basic), or ask for the 700 number.
- **`/status/{id}`** (free): its schema is "Basic status only", `{"id": 1, "name": "نشط"}`. The optional `includeDates=true` adds status dates.
  - **It returns no company name.** On its own it can't confirm that the number belongs to the employer named on the papers.
- **`/info/{id}`** (SAR 5): returns name, crNumber, crNationalNumber, status, issue date, headquarters city and activities. Example schema on the same page.
- **No name search.** None of the 9 commercial-registration operations searches by name.
- **Throttling:** status codes include 429 "Quota Violation".

**Who can sign up**

- The registration page offers "Register as an individual" or "Register as a business" ([wathq.sa/register](https://wathq.sa/register)).
- The page script (wathq.sa `main.js`, fetched 6 Dec) builds the identity form: `nationalId:["",[T.required,T.pattern("^[0-9]{10}$"),qt.nationalId()]]` plus `birthDate`, checked by `validateSAID`. Result "1" means a Saudi citizen (Hijri date of birth); "2" means a resident (Iqama). **Only a Saudi ID or Iqama holder can open an account.** This confirms our 4 Dec note.
- The developer portal (developer.wathq.sa) is geo-blocked outside Saudi Arabia (repo note of 4 Dec). The new portal wathq.sa answered from Bangladesh by curl.
- Approval time: the account is self-service after email verification ([wathq.sa/faq](https://wathq.sa/faq)). Enterprise is by sales contract, time unknown.

**Terms on reuse**

- Terms v1.2, 25 Jan 2026 ([wathq.sa/terms-and-conditions](https://wathq.sa/terms-and-conditions)):
  - "Service Applicant: Business entities and individuals wishing to query data".
  - The applicant undertakes to "restrict use to legitimate business purposes".
  - "The account assigned to the Service Applicant is personal and may only be used by the Service Applicant or its authorized representatives".
  - The terms have no explicit clause on showing results to third parties.
- **FAQ, stricter:** "The data shall not be used for political and commercial purposes and the customer undertakes to limit the use of the service to him personally and for purposes related to the use of the Service, and not to seek any commercial or personal benefit from the use without the express consent of the service provider" ([developer.wathq.sa/en/faq](https://developer.wathq.sa/en/faq); same on [wathq.sa/faq](https://wathq.sa/faq)).
- **Verdict:** a partner holding the account for BRAC and showing results to workers needs Wathq's express written consent. Put this in email 2.

**Contacts:** sales@wathq.sa (sales and notices under the terms); technical support hd@elm.sa ([developer.wathq.sa/en/faq](https://developer.wathq.sa/en/faq)).

### Resellers of Wathq data (no Saudi ID needed by us; **unconfirmed** prices)

- **The KYB** (thekyb.com): "Verify Saudi Businesses with Data Powered by Wathq … Search by CR National Number to review company status, activities, owners and managers" ([thekyb.com/our-data/saudi-arabia](https://thekyb.com/our-data/saudi-arabia/)). No price published; the pricing link points to a "pricing-old" page.
  - Ask: price per lookup, and whether Wathq allows showing the result to the public.
- **Lean Technologies KSA** (SAMA-regulated): "Submit the business's Unified National Number … receive a complete company profile pulled live from MoC". Basic verification returns "CR number, UNN, name, status, issue date, business activities, and headquarters location" ([leantech.me/ksa/en/products/verify/business-verification](https://leantech.me/ksa/en/products/verify/business-verification)). Price by demo or sales only.
  - It is built for Saudi fintechs; whether it signs a foreign NGO is **unconfirmed**.
- **Didit:** USD 2.00 per company "Lite" for Saudi Arabia. Its Gulf data comes from unnamed "commercial registry databases", not the register (see the Didit entry in section 8).

### Other official Saudi routes

- **Ministry of Commerce "Query about commercial registration data":** "Search by establishment name or establishment's unified national number, enter a verification code" (CAPTCHA). Search snippet of [mc.gov.sa ServiceDetails sID=91](https://mc.gov.sa/en/eservices/Pages/ServiceDetails.aspx?sID=91) and [my.gov.sa/en/services/18443](https://my.gov.sa/en/services/18443).
  - The repo noted on 5 Dec that it now needs a Nafath login.
  - It searches **by name**, which Wathq doesn't. Guided self-check only.
- **CR annual confirmation:** CRs no longer have a fixed expiry date. Companies must confirm their data every 12 months through the Saudi Business Center ([mc.gov.sa sID=2](https://mc.gov.sa/en/eservices/Pages/ServiceDetails.aspx?sID=2), snippet). So "expired" is no longer a status to look for. Look for suspended or struck off.
- **Qiwa, Mudad, Musaned:** no public or partner API for employer data found (search 6 Dec). Employer login only.

### Cost (my arithmetic from the prices above)

- **Status only with the 700 number, Basic package:** SAR 0 for status. Add SAR 2 per check if only the old CR number is known.
- **Name confirmation (`/info`, Basic package), my estimate (100 or 500 checks a month is my assumption, not a sourced figure):**
  - 100 a month: SAR 6,000 a year, plus 15% VAT, about USD 1,840.
  - 500 a month: SAR 30,000 plus VAT, about USD 9,200.
- **If Basic isn't available**, continuous prepaid cover costs at least SAR 40,000 a year (4 × SAR 10,000 per 90 days), about USD 12,300 with VAT. The yearly plan is SAR 100,000 plus VAT, about USD 30,700.

---

## 2. Malaysia

### SSM channels and published prices

- **SSM e-Info** (SSM's "official and authorised online service portal"):
  - "Corporate Integration Data: Simplify your real-time SSM data retrieval and auto-population through API integration. Enquire Now". No price ([ssm-einfo.my](https://www.ssm-einfo.my/)).
  - The home page has a free search "by Company/Business/LLP/Audit Firm name or registration number"; "Please sign in to see full results."
  - Total registered: 1,575,451 companies and 9,381,086 businesses (same page).
  - Contact form: [ssm-einfo.my/contact](https://www.ssm-einfo.my/contact).
- **MyData SSM** (MYDATA Analytics Sdn Bhd, formerly Big Dataworks), read 6 Dec:
  - Prices ([mydata-ssm.com.my/pricing](https://www.mydata-ssm.com.my/pricing)):
    - Company Profile RM15.40 (RM30.80 certified).
    - Business Profile RM15.40.
    - CBID bulk: processing fee RM23.24 plus RM4.08 per record (Packages A–D).
  - **API:** "MYDATA API … Company Profile, Business Profile …". Price through sales: support@mydata-ssm.com.my, +603 2775 9339 ([mydata-ssm.com.my/contactUs-api](https://www.mydata-ssm.com.my/contactUs-api)).
- **SSM Search** (Infomina Berhad, "Certified by … Suruhanjaya Syarikat Malaysia (SSM)" under SSM's BizTrust mark). **The only Malaysian API with a published price.**
  - Plans ([ssmsearch.com/corporate](https://ssmsearch.com/corporate)):
    - PRO PLUS: "RM 1,088/365 days", 1,088 S-Points plus 77 bonus, "Access to API", "Up to 5 API keys".
    - The other plans have no API (pay per use; PRO LITE RM300 for 180 days; PRO RM1,088).
    - "1 S-Points = RM 1.00".
  - Per call ([ssmsearch.com/catalog](https://ssmsearch.com/catalog)):
    - `/get-company-profile-document`: 15.40 S-Points. Returns "Company name and registration number", "Date of establishment, type and status", "Registered company address", but also officers and shareholders (drop them).
    - `/get-bizprofile-document`: 15.40, including "Status (active, inactive, etc.)".
    - `/get-llp-current-profile`: 25.40.
    - **No name-search endpoint** in the catalogue: lookups are by registration number.
  - **Terms** ([ssmsearch.com/docs/terms_of_service.pdf](https://ssmsearch.com/docs/terms_of_service.pdf)):
    - API access needs "the PLUS or PREMIUM corporate plan and … the prior approval of Infomina and CCM", where CCM is SSM.
    - The licence is "personal, non-exclusive, … non-sublicensable".
    - You must not "provide access to the Service, Products or Content on another website or server … without the prior written permission of Infomina".
    - No training AI models on the data.
    - **So:** showing the result in our bot needs written permission. Approval time is unknown.
  - Contact: customercare@ssmsearch.com, 03 4813 8388.
- **MyGDX** (the Malaysian Government Central Data Exchange) lists SSM APIs "SSM:find – To retrieve information regarding status of entity" and "SSM:findLlp" ([mygdx.gov.my API catalogue](https://www.mygdx.gov.my/en/landing-page/listCatalog/53ebed56-e067-40e2-8ddd-f9316f5bdf4b?theme=second-theme)).
  - It is a platform for government agencies. A route only government-to-government, for example through the Bangladesh High Commission. **Unconfirmed** whether a foreign body can subscribe.
- **SSM's own e-Search** stays reCAPTCHA (repo, 4 Dec).
- **Third parties:**
  - **Topograph** reads "SSM e-Search", beta, number only. It returns "Name, both registration numbers, entity type, and status"; no price ([topograph.co/countries/my.md](https://www.topograph.co/countries/my.md)).
    - Odd, because e-Search has reCAPTCHA: ask them how they access it before relying on it.
  - **Didit:** USD 2.00 Lite, from unnamed commercial databases.

### Cost (my arithmetic)

- **SSM Search API at full volume:** RM1,088 plan plus RM15.40 per profile.
  - 100 a month: RM 18,480 a year, about USD 4,300.
  - 500 a month: RM 92,400, about USD 21,500.
- **Flagged cases only** (guided self-check for most; 25 profiles a month): RM1,088 plus about RM3,600 = about RM4,700, about USD 1,100.
- **SSM's own Corporate Integration Data:** price unknown. Email 7 still needed.

---

## 3. Qatar

- **No paid API found.**
- **MOCI "Regulatory Record Report"**, launched Aug 2026 ([qatarlaw.com, 25 Aug 2026](https://qatarlaw.com/news/qatar-ministry-of-commerce-and-industry-launches-regulatory-record-report-service); not an official page):
  - **What it shows:** company name, commercial licence number, activity, licence status, complaint and violation counts, and administrative closures.
  - **Access:** through the MOCI site, "Log in through the Tawtheeq system … Inquiries … Compliance Record Report".
  - **Consent:** "where no prior consent exists, the MoCI will notify the company at the time a Report is requested. The Report is only released to the requesting party once the company's approval has been obtained."
  - **Fee:** not stated.
  - **So:** a Qatari login holder is needed, and the employer can refuse.
- **QFC register:** free but covers only QFC firms (repo).
- **Didit:** USD 2.00, not from the register.
- **Cheapest credible route:** a data-access agreement with MOCI (email 1 to Daem@moci.gov.qa). Meanwhile, ask the employer, through the agency, for the Regulatory Record Report, and check the labour wing's attestation. Cost: USD 0 plus staff time.

---

## 4. Kuwait

- **No official API, paid plan or data-sharing programme found** (searches 6 Dec).
  - MOCI e-services list companies and licences ([moci.gov.kw e-services](https://www.moci.gov.kw/MociSite/en/e-services/index.html)).
  - The "Sahel Business" app lets licence holders "Verify document status and expiry dates" ([e.gov.kw](https://e.gov.kw/sites/kgoenglish/Pages/ApplicationPages/Application-Sahel-Business.aspx), snippet). It is a login app.
  - News reports plans for QR-code smart licences that regulators can scan ([timeskuwait.com](https://timeskuwait.com/kuwait-pushes-qr-code-licenses-to-replace-paperwork-for-businesses/)). If the QR code opens a public MOCI page, it could become a guided check. **Unconfirmed.**
- **Fill Easy** (Hong Kong) says it orders "official Kuwait registry extracts directly by email or API — pay per search with no subscription" ([fill-easy.com Kuwait guide](https://www.fill-easy.com/guides/kuwait-company-search-guide), snippet).
  - Price: "Each search is priced individually … confirmed when you order" ([fill-easy.com/catalogue](https://www.fill-easy.com/catalogue)).
  - Its comparison page claims a rate card "from HK$100" ([fill-easy.com/products/corpverify](https://www.fill-easy.com/products/corpverify)), probably for Hong Kong searches.
  - Manual retrieval means hours or days. Staff use only.
- **Didit:** USD 2.00, not from the register.
- **Cheapest credible route:** guided self-check (AWS WAF CAPTCHA, solved by the person) plus the labour wing, USD 0. Ask MOCI through the Bangladesh embassy labour wing for data access. No contact address found yet.

---

## 5. UAE

- **Dubai Pulse DED licence master** ("ded_license_master-open"). Status **unconfirmed** on 6 Dec:
  - www.dubaipulse.gov.ae resolves but didn't connect from Bangladesh (curl) or Firecrawl (tunnel error, standard and stealth). data.dubai answered "Request Rejected".
  - A third party plans to use it nightly, as "Licence number, business name in English and Arabic, legal type, licence status, activity, issue and expiry dates", and says datasets "classified Open can be reused, including commercially, with attribution". It adds "Terms to be confirmed" ([stackbyte.app/sources/dubai-pulse-ded](https://stackbyte.app/sources/dubai-pulse-ded)).
  - A bayanat.ae snippet shows Dubai Pulse licence datasets last updated 27 Jul 2024.
  - **If the dataset is live and Open, it is the cheapest UAE route (free, Dubai mainland only).** Test from Render or a UAE IP.
- **Dubai Digital Authority iPaaS developer portal:** 36 APIs ([developer.dubai.gov.ae/portal/apis](https://developer.dubai.gov.ae/portal/apis)).
  - The DED one found is "SDG-DED-Activities", which lists activities, not licences. Its endpoint is `https://apis.dubai.gov.ae/secure/ded/activities/1.0.0`, maturity "Development".
  - The portal home mentions "track and renew a DED-registered trade license", a service for licence holders.
  - Access is through "Request application", aimed at government entities and service providers. No public licence-lookup API was found.
- **Federal NER** (National Economic Register): UAE Pass login. No public API found.
- **Abu Dhabi Tahaqaq:** now redirects to UAE PASS (repo, 5 Dec). No open data found.
- **Didit:** USD 2.00, not from the register.
- **Cheapest credible route:** the Dubai Pulse open dataset (free, if confirmed), plus a guided self-check for Dubai (hCaptcha) and free zones, plus the labour wing.

---

## 6. Oman

- **No API or paid plan found.** The Oman Business Platform "Search Commercial Registrations" shows "commercial registration name and date, legal form and company status" ([business.gov.om/ieasy](https://www.business.gov.om/ieasy/wp/en/)), behind an image CAPTCHA (repo).
- Open data is aggregates only (repo).
- **Data-sharing request:** info@tejarah.gov.om (repo, from open-data metadata).
- **Didit:** USD 2.00, not from the register.
- **Cheapest credible route:** guided self-check with the CR number from the BMET letter, USD 0.

## 7. Bahrain

- **No official API or paid plan found** ([moic.gov.bh Sijilat page](https://www.moic.gov.bh/en/node/2724), [sijilat.bh](https://www.sijilat.bh/)).
- sijilat.io is a private company ("integrate via API"), not the ministry.
- The public CR search has no CAPTCHA (repo). Permission from MOIC (ir@moic.gov.bh, shown on the search page snippet) is still the step.
- OpenCorporates holds 70,576 Bahrain companies (repo).

---

## 8. Italy, Portugal, Mauritius, Mongolia

### Italy

- **InfoCamere:** bulk or automated access needs a "Contratto di Accesso alle banche dati" or a chamber "convenzione". No published price found (WebSearch 6 Dec; [InfoCamere brochure](https://intranet.infocamere.it/documents/92943824/102819103/Accesso+alle+banche+dati+brochure/94773f5e-e7c5-4892-a452-630d41ccd315)).
- **Official per-document fee:** visura ordinaria (società di capitali) about €5 online, per a chamber price sheet ([vg.camcom.gov.it PDF](https://vg.camcom.gov.it/sites/default/files/page/allegati/Visure%20camerali%20-%20tipologie%20e%20costi.pdf)). Its 2026 validity is **unconfirmed**.
- **OpenAPI** (openapi.com, a private reseller), "Start data Italian company":
  - Price: "€0.05 + VAT" per call, from €0.015 on subscription.
  - Free calls: "30 requests/month" (another FAQ on the page says 10).
  - Returns tax code, VAT number, name, "Active, Registered, Inactive, Suspended, In Registration, Ceased" and registered office.
  - Search by VAT number or tax code only, no name ([openapi.com/products/start-data-italian-company](https://openapi.com/products/start-data-italian-company)).
  - Source named only as "Business Register / Chamber of Commerce".
- **Cost:** about €0–60 a year at our volume.

### Portugal

- **Official:** anyone can buy a certidão permanente online: €25 for 1 year (€40/2, €60/3, €70/4) ([registo.justica.gov.pt](https://registo.justica.gov.pt/en/Companies/Request-permanent-certificate); [eportugal.gov.pt](https://eportugal.gov.pt/en/servicos/pedir-a-certidao-permanente-do-registo-comercial)).
  - Staff could buy one per flagged employer. Our notes say the conservatoria site blocks Bangladesh, so it needs a non-Bangladesh connection.
  - **Not re-read on the official page by me (WebSearch summary).**
- **OpenAPI "Company Start Portugal":** from €0.055 + VAT per request, by VAT number or NIPC ([openapi.com/products/company-start-portugal](https://openapi.com/products/company-start-portugal), snippet). Reseller.
- North Data: €500 a month data API (snippet). Not worth it.

### Mauritius (MNS APIMall). Prices now published.

- "CBRIS Basic" packages (calls per year, VAT included, non-refundable). USD by bank transfer; card payment for MUR only; access "after successful registration and payment" ([mns.mu/pricing-for-apimall](https://mns.mu/pricing-for-apimall/)):
  - Mini 25: 25,000 calls, MUR 3,800 (about USD 83).
  - Mini 50: 50,000 calls, MUR 6,500.
  - Mini 100: 100,000 calls, MUR 11,000.
  - Mini 200: 200,000 calls, MUR 18,000.
  - Basic: 500,000 calls, MUR 40,000 / USD 2,500.
- The MUR and USD columns don't match (MUR 40,000 ≈ USD 870). Pay in MUR if possible.
- That "CBRIS Basic" is the company-name and status search is my reading of the WebFetch summary. **Confirm with MNS.**
- A 2023 MNS PDF says the per-call fee was "nil until further notice" with Rs 50,000 annual support (snippet of [CBRIS-Pricing.pdf](https://mns.mu/wp-content/uploads/2023/08/CBRIS-Pricing.pdf)). Superseded.
- **Cost:** about USD 85 a year.

### Mongolia (GASR, the state registration authority)

- The CSV is free (CC BY 4.0).
- The keyed API price is not published. Keys come from "admin" only, and plans are invoiced in MNT (repo, 4 Dec). A search on 6 Dec found nothing more.
- **Cost:** USD 0 with the CSV.

---

## 9. Providers covering many countries

- **OpenCorporates** ([opencorporates.com/pricing](https://opencorporates.com/pricing/), read 6 Dec, unchanged since 4 Dec):
  - Essentials £2,250 a year (500 calls a month, 200 a day).
  - Starter £6,600 (2,500 a month).
  - Basic £12,000 (5,000 a month).
  - Free "at-scale access" for "investigative journalists, NGOs, universities and anti-crime-and-corruption research groups" (contact form).
  - Coverage: no Saudi, Qatar, Kuwait, Oman or Jordan data. Two small UAE chamber directories. Malaysia 1.31 million. Bahrain 70,576 (repo).
- **Didit** ([docs.didit.me/getting-started/kyb-registry-pricing](https://docs.didit.me/getting-started/kyb-registry-pricing), price feed "as of September 12, 2026"):
  - Lite USD 2.00 for SA, AE, QA, KW, OM, BH, JO, MY, IT, PT, MU and BD. Malaysia Shareholders USD 10.00.
  - The docs advertise "$10 free credit/month".
  - Register-sourced only in 10 Asia-Pacific markets ("a Lite check searches the national company register itself" in Australia, China, Hong Kong, Japan, New Zealand, Singapore, South Korea, Taiwan, Thailand and Vietnam). Elsewhere it uses unnamed "commercial registry databases".
- **The KYB:** Saudi via Wathq (see section 1). No price.
- **Lean Technologies:** Saudi via the Ministry of Commerce. Sales only.
- **Fill Easy (CorpVerify):** manual official extracts in "60+ jurisdictions", including SSM (Malaysia) and Kuwait MOCI. Price per order.
- **Topograph:**
  - Malaysia (SSM e-Search, beta), Mauritius (CBRD; page exists) and Bahrain/Jordan (beta, repo).
  - No Saudi page (404, 6 Dec) and no UAE page (404).
  - No public prices.
- **Kyckr:** no pricing page (404, 6 Dec). Its own coverage note says "Coverage across the Middle East and Africa is currently limited" (repo).
- **Creditsafe, Dun & Bradstreet, Moody's Orbis/kompany:** credit databases, sales quote only, not live register checks (repo). Not re-checked.
- **Which actually source from the national register:**
  - Saudi Arabia: Wathq resellers (The KYB, Lean).
  - Malaysia: SSM Search, MyData SSM, SSM e-Info, and Topograph (via e-Search).
  - Mauritius: MNS.
  - UAE, Qatar, Kuwait, Oman: no reseller found that names the official register. Fill Easy claims manual official extracts for Kuwait.
  - Jordan: Topograph beta (repo).

---

## 10. Free, but needs approval (the cost is time)

| Route | Fee | Approval | Source |
|---|---|---|---|
| UK Companies House key | Free | Register an "API Key" application on the Developer Hub; the guide doesn't state the wait (normally same day: **unconfirmed**) | [developer-specs…/guides/authorisation](https://developer-specs.company-information.service.gov.uk/guides/authorisation); 600 calls/5 min (repo) |
| Denmark CVR system-to-system | Free ("Det er gratis") | "normalt … tre ugers behandlingstid"; cvrselvbetjening@erst.dk | repo, 4 Dec (page 403 to curl on 6 Dec) |
| Greece GEMI open-data API | Free, ODC-BY | Register form, key after KEEE accepts; foreign eligibility unknown | repo; [opendata.businessportal.gr](https://opendata.businessportal.gr/) up 6 Dec |
| New Zealand NZBN API | "There is no fee for using this API" | "support team may request further information before the subscription can be approved"; no time stated | [portal.api.business.govt.nz/api/nzbn](https://portal.api.business.govt.nz/api/nzbn), read 6 Dec |
| Japan NTA Web-API | Free | "２週間から１か月程度" (2 weeks to 1 month); procedures in Japanese | repo (houjin-bangou.nta.go.jp) |
| Taiwan GCIS API | Free | Notification form (apply.odt) by email, plus Render's outbound IP | repo (data.gcis.nat.gov.tw/od/rule) |
| Fiji Registrar | Free | Written approval of the Government (terms); address not yet found | repo; email 5 |
| Brunei OCP registry | Free | Email ROCBN (no terms page) | repo |
| Jordan CCD | Free | No terms; ask CCD, +962 6 500 8080 | repo |
| BMET/OEP permission-letter data | Free | raims.oep.gov.bd redirects to `/agency/login` (curl, 6 Dec): agency login only; needs a BMET/OEP data agreement (email 8) | curl 6 Dec |

---

## 11. Yearly cost range (my estimate)

- **Low, about USD 1,500–3,000 a year:**
  - Wathq Basic held by a Saudi partner (status free; `/info` SAR 5 for about 100 checks a month): about USD 1,840.
  - Malaysia flagged-case profiles via SSM Search PRO PLUS: about USD 1,100.
  - Mauritius Mini 25: USD 85.
  - Italy and Portugal pay per call: under USD 100.
  - OpenCorporates free public-benefit licence.
  - Qatar, Kuwait, UAE and Oman: USD 0 (guided self-check, data agreements, Dubai Pulse if open).
- **High, about USD 45,000–65,000 a year:**
  - Wathq prepaid yearly plan: SAR 100,000 + VAT, about USD 30,700.
  - SSM Search at 500 profiles a month: about USD 21,500.
  - OpenCorporates Essentials: about USD 2,860.
  - Didit for 2,000–4,000 Gulf checks a year: USD 4,000–8,000.
- **Not included:** a Saudi partner's fee (if any), staff time, and SSM's own CID price (unknown).

## 12. Corrections to the repo notes

1. Wathq's trial is now 30 queries on the new portal (100 on the old one).
2. Wathq has a postpaid **Basic** package with no minimum and status at SAR 0. Not on the new pricing page; ask whether it is still sold.
3. Wathq status lookups for **active** companies need the 700 unified number; the old CR number works only for struck-off records. `/status` returns no name.
4. Wathq's FAQ forbids commercial use and limits use to the account holder without "express consent": add this to email 2.
5. Malaysia has a published API route (SSM Search, RM1,088 a year plus RM15.40 a profile), but it needs SSM's and Infomina's approval, and written permission to show results.
6. Mauritius MNS API prices are published (from MUR 3,800 a year). Email 6 can ask to confirm, rather than ask for a price.
7. Qatar's Regulatory Record Report (Aug 2026) is consent-based and needs a Tawtheeq login.
8. Dubai Pulse didn't load on 6 Dec from Bangladesh or Firecrawl; test from Render or a UAE IP.
9. Saudi CRs no longer expire (annual confirmation instead): status mapping should not expect "expired".
