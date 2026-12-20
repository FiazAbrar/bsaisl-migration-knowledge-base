# Employer check automation: Gulf (Saudi Arabia, UAE, Qatar, Kuwait, Oman, Bahrain)

Researched 4 Dec 2026. Started from sheet1/sheet4 rows (hand-tested 1 Dec 2026).

**Where the tests ran from (matters for every "blocked" verdict):**
- curl: a Bangladesh residential IP (ipinfo.io said `BD`), plain user-agent `Mozilla/5.0 (compatible; research-check/1.0)`.
- WebFetch: US-based.
- Firecrawl: US by default; Saudi IP when `location: SA` was set. Firecrawl credits ran out part-way (after the DIFC tests), so later JS-only pages could not be rendered.
- The bot's real host (Render, Singapore) was **not** tested. A site that refused BD and US may or may not refuse Singapore.
- Two tests were refused by our own tool-permission policy and were **not run**: (a) re-fetching Invest in Dubai with a browser user-agent after a 403; (b) replaying the TAMM page's CSRF token to call its JSON endpoint. Both need a human decision before anyone builds on them.

---

## Saudi Arabia

**Tier: A$ (Wathq paid API, only via a holder of a Saudi ID/Iqama); otherwise D (free MoC search has an image CAPTCHA)**

1. **Best route.**
   - **Wathq** (Thiqah Business Services, the Ministry of Commerce's data API platform): official paid REST API, searched by CR number or unified number. Status lookup is priced at SAR 0.00 per positive inquiry on the prepaid plan, but the prepaid plan starts at SAR 5,000. A free trial gives 100 inquiries.
   - **Free route:** MoC "Inquire about commercial register data" (https://mc.gov.sa/en/eservices/Pages/Commercial-data.aspx). Re-fetched 4 Dec: an ASP.NET page with a **BotDetect** image CAPTCHA (`LBD_CaptchaImage`, `CaptchaCodeTextBox2`) and an "Identity Number" field ("Last modified: 09/04/2026"). Server-side postback; there is no JSON endpoint behind it. → guided self-check (D).
2. **Endpoint and live test.**
   - **Pricing page** (https://developer.wathq.sa/en/Pricing), loaded from a Saudi IP via Firecrawl, 4 Dec. Commercial Registration paths:
     - `GET /status/{id}`: "Get Commercial Registration Status", 0.00 SAR.
     - `GET /info/{id}`: "Get Basic Commercial Registration Data", 5.00 SAR.
     - `GET /fullinfo/{id}`: 12.00 SAR.
     - `GET /crNationalNumber/{id}`: 2.00 SAR.
     - `GET /lookup/status`: "Lookup Commercial Registration Status", 5.00 SAR. This lookup gives the list of status values.
     - `GET /branches/{id}`, `/managers/{id}`, `/owners/{id}`: 5.00 SAR each. Don't use them: they hold people's data.
     - "Get Employees Data" `/info/{id}`: 7.00 SAR.
   - **Base URL:** the Wathq landing-page JS sample shows `https://api.wathq.sa/v1/commercial-registration/1010...` with header `api-key: YOUR_API_KEY`. A third-party tutorial (noqta.tn) says `https://api.wathq.sa/v5/commercialregistration`. The real versioned path is only visible after login. `https://api.wathq.sa/` answered 404 JSON from BD, so the API host itself is not geo-blocked.
   - **No live API call made:** no key.
   - **Price conflict:** the new Wathq portal's JS (`KNOWN_SERVICES`) lists "Get Commercial Registration Status" at cost 2 and "Failure fee: 0.25 SAR". Those numbers look like the Wathq Plus / AI-assistant per-query prices. The developer pricing page says 0.00. Confirm with sales@wathq.sa.
3. **Search by:** number only (CR number, or the "Unified Number (700)" in the portal's wording: "CR Number or Unified Number (700)").
   - The pricing page has no name-search endpoint.
   - The MoC free form also asks for the number only, although my.gov.sa says name search is possible (sheet note).
   - The sample path starts `1010…` (Riyadh-style 10-digit CR).
   - Check digit: not documented.
4. **Status values:** unknown. They are only available from `GET /lookup/status` (5 SAR, needs a key).
5. **Key, cost, limits.**
   - Account plus API key.
   - **Trial package:** "100 free inquiries for 30 days", "5 inquiries per second".
   - **PrePaid:** "Starts from 5000 Riyals". Options are 5,000 SAR for 30 days, 10,000 SAR (+5%) for 90 days, 50,000 SAR (+8%) for 180 days, and 100,000 or 150,000 SAR for a year. Also "Prices do not include VAT".
   - **Enterprise:** "Based on request", 50–100 inquiries per second.
   - **Who can sign up:** the new portal's onboarding (wathq.sa `main.js`) posts `nationalId` plus `birthDate` to `/v1/onboarding/identity/initiate`. It validates the ID with `validateSAID` (a Saudi national ID or Iqama check) and then sends an OTP. Account types are "Register as an individual" or institution (an institution picks from the CRs linked to that ID).
   - **So a foreign NGO with no Saudi ID or Iqama holder cannot self-register.**
6. **Terms** (https://wathq.sa/terms-and-conditions, v1.2, 25 Jan 2026, read from a Saudi IP):
   - "Service Applicant: Business entities and individuals wishing to query data"
   - The applicant undertakes to "restrict use to legitimate business purposes"
   - "The account assigned to the Service Applicant is personal"
   - The terms have no clause on redistributing results to third parties.
   - **Verdict: allowed** for our own queries through the API. **Unclear** whether results may be shown to the public through our bot: ask Wathq.
   - **MoC site terms:** not found (`/en/Pages/TermsOfUse.aspx` gave 404).
7. **Labour list:**
   - Qiwa and Mudad establishment data need a login (sheet).
   - qiwa.sa returned an F5 "Request Rejected" page to BD on 4 Dec.
   - No public, no-login list of employers allowed to hire foreign workers was found.
8. **Second sources.**
   - **National open data:** open.data.gov.sa did not connect from BD, and its page errored from a Saudi IP. MoC's Open Data page lists only "Commercial Registrations Issued" (annually). MoC's "MC CR restapi.pdf" documents a SharePoint list `/_api/web/lists/GetByTitle('GIS')/items?$filter=(Title eq Riyadh)` that returns counts by region, city and business type. That is aggregates only, no companies.
   - **GLEIF:** 6,178 LEIs with legal address SA. That covers big firms only.
   - **OpenCorporates:** lists "Ministry of Commerce and Industry - Commercial Register" for Saudi Arabia but shows no company count. Weak.
9. **Risks.**
   - developer.wathq.sa is **geo-blocked**. From BD (curl), US (WebFetch) and Firecrawl-US it returned an "Access Restricted … Your support ID is" WAF page. From a Saudi IP it loaded normally.
   - The MoC form is number-only, with a CAPTCHA.
   - Wathq costs money and needs a Saudi ID or Iqama holder.
10. **Lawful routes.**
    - **(a) Wathq account held by a partner with a Saudi ID or Iqama.** Candidates: a BRAC partner organisation in KSA, an ILO or IOM office, or the Bangladesh Embassy labour wing in Riyadh if it will hold the account. Use the free trial for the pilot, then prepaid. The status call is 0 SAR, but the prepaid minimum is SAR 5,000.
    - **(b) Guided self-check.** The person types the number from the BMET permission letter into the MoC form and solves the CAPTCHA.
    - **(c) QR code on the employer's CR certificate.** MoC news and Saudi Gazette say it opens the full CR data. The destination URL was not verified.
    - **(d) Data request** to `mcopendata@mc.gov.sa`, the address given in the MoC open-data PDF.
    - **Would a Saudi-hosted server help?** It would reach the Wathq developer portal (signup and docs), but it does not remove the CAPTCHA or the ID requirement.

---

## United Arab Emirates

**Tier: D overall. Per source: Abu Dhabi TAMM Tahaqaq is B (by licence number, not live-tested); QFC-style free-zone registers vary (DIFC C, DMCC C/B, ADGM forbidden by terms); Dubai mainland D; federal NER E; Sharjah, Ajman and MOHRE unreachable from outside the UAE (E for us)**

1. **Best route:** the **Abu Dhabi TAMM "Tahaqaq"** licence check (https://www.tamm.abudhabi/wb/ded/tahaqaq/reference-number).
   - The page loads from BD with no login wall.
   - Its JS bundle sets `includeCaptcha:!1` (no CAPTCHA) and calls `POST /api/proxy/ms-call/gateway/TammJourneyDed/2.0/dedBusiness/businessLicense/tahaqaq?applicationNo=<licence no>&inquiryType=<""|Ecommerce|MOA>` with body `{}`.
   - The page also accepts `?licenseNumber=` and auto-searches.
   - Every other emirate either needs a login, has a CAPTCHA, or refuses foreign connections.
2. **Endpoints and tests.**
   - **TAMM Tahaqaq.** A bare POST from BD returned `403 {"success":false,"error":{"message":"invalid csrf token"}}`. The page carries `<meta name="csrf-token" …>`, so a normal browser session works. Replaying that token from a script was **not run** (our permission policy refused it). Test company: ADCB, whose own licence PDF shows "Unified Registration No. CN-1002016" and says "To verify the economic licence kindly visit the TAHAQAQ service on www.tamm.abudhabi". Response format: JSON (`result` / `error.detail.message`).
   - **Federal NER** (growth.gov.ae/g2c, formerly ner.economy.ae; OutSystems app). The `InquiryAboutEconomicLicenses` screen calls `OS.RolesInfo.checkRegistered()` (login required: UAE Pass) and embeds a Google CAPTCHA component (`FireGoogleCaptchaValidation`). The data action is `screenservices/NER_Inquiry_CW/MainFlow/WB_InquiryAboutEconomicLicenses_List/DataActionGetEconomicLicences2`. Calling it would get around the login, so it is off limits. → **E.** The public `OpenData` screen has only laws and lists of licensing authorities, no company data. No public NER API was found; MoET describes integration only with licensing authorities and partners such as ADNOC.
   - **Dubai mainland.** The Invest in Dubai "Search License Information" page (app.invest.dubai.ae/search-license, rendered via Firecrawl) searches by "License Number, Dubai Unified License (DUL) Number, English Business Name, or Arabic Business Name". Its config has `hcaptcha:{…enabled:true}` and an Akamai bot-manager script (`/akam/13/`). From BD the page returns 403. The sheet's 1 Dec test got empty results for big names. → **D.** The u.ae-listed DED pages (`eservices.dubaided.gov.ae/Pages/Anon/GstHme.aspx?...`) returned 403 to BD.
   - **Dubai Pulse open data.** Search snippets show a "ded_license_master-open" dataset: "All business licenses within the main land of Dubai not the Free Zones", CSV, last updated 22 Apr 2024. The API versions "require a permission request". On 4 Dec dubaipulse.gov.ae timed out from BD and failed through Firecrawl (tunnel error). **Not tested.** The Wayback Machine was offline.
   - **DIFC public register** (https://www.difc.com/business/public-register). Works through Firecrawl; from BD it returns a Vercel Security Checkpoint (429). The list shows "Registered #2368, One Foods Holdings Limited, Active". Detail pages (`public-register-details?companyId=<Salesforce id>`) show licence type, legal structure, "Date of registration: 11.01.2017" and "License validity: 10.01.2027", plus directors and shareholders (personal data, don't fetch). The search is "Entity name or registered number". The page config holds a `googleRecaptchaV3SiteKey` and an Algolia app id and key; the search's data call was not identified (bundle too large, credits ran out). → **C** (real browser; reCAPTCHA v3 may gate the search).
   - **ADGM public register** (https://newreg.adgm.com/s/search-results, Salesforce Experience Cloud). Firecrawl showed the "Search Public Register" form ("Entity Name or Identifier or Trade Name", status filter "Active") with no login and no CAPTCHA seen. From BD, Akamai returned "Access Denied" even for robots.txt (IP or region block). But **ADGM terms forbid automation** (see 6).
   - **DMCC business directory** (dmcc.ae/business-directory). An iframe of `dmccsf.my.salesforce-sites.com/Business_directory_Page`, which loads from BD with no CAPTCHA. Its data comes from Visualforce remoting `Business_directory_Controller.fetchBySearchValue` (and `fetchAllCompanies`, `fetchByAlphabets`) with per-page CSRF tokens. Fields: company name, email, website, phone, opening hours. **No licence number or status**, so presence is a weak signal only. Not machine-tested.
   - **Sharjah SEDD and Ajman DED** trade-name searches: `ECONNREFUSED` from the US (WebFetch) and no connection from BD. Fujairah portal, MoET (moec.gov.ae → moet.gov.ae) and MOHRE: no connection from BD; MOHRE also `ECONNREFUSED` from the US. These look like UAE-only.
   - **JAFZA, DAFZA, RAKEZ:** no public register link found on their home pages. Not tested.
3. **Search by.**
   - Abu Dhabi: licence number only (format `CN-1002016`; also e-commerce or MOA numbers).
   - Dubai: number or name, in English or Arabic.
   - DIFC: name or registered number (`#2368`).
   - ADGM: name, identifier or trade name.
4. **Status values.**
   - **DIFC facet list:** "Active", "Dissolved", "Pending Dissolution", "Not Renewed", "Inactive (Struck Off / Suspended)", "Struck Off (Continued)". Closed: Dissolved, Struck Off. Distressed: Pending Dissolution, Not Renewed.
   - **Abu Dhabi and Dubai:** not seen.
5. **Keys, cost, limits.**
   - TAMM: none for search (CSRF session only); rate limit unknown.
   - Dubai Pulse API: permission request; per a search snippet, "confirmation will be received within 14days".
   - Free-zone sites: unknown.
6. **Terms.**
   - **ADGM** (https://www.adgm.com/information/terms-and-conditions): users must not "conduct or facilitate any text mining, data mining, web scraping, screen scraping, data harvesting, data extraction, automated querying, crawling, spidering…". → **forbidden.**
   - **DMCC** (dmcc.ae/terms-and-conditions): "you agree that you will not, reproduce, transmit, modify or use any Website Content … for any public or commercial purpose without the prior written approval". → **unclear, leaning forbidden** without approval.
   - **TAMM, DIFC, NER:** terms not read (TAMM's terms page is JS-only; Firecrawl credits ran out). **Unclear.**
7. **Labour list:**
   - MOHRE "Inquiry Services" (establishment data, job offer inquiry) are unreachable from BD and the US (`ECONNREFUSED`). Not tested.
   - No public list of employers allowed to hire foreign workers was found.
8. **Second sources.**
   - **GLEIF:** 9,793 LEIs with legal address AE.
   - **OpenCorporates:** "Dubai Chamber of Commerce … Commercial Directory" 1,552 companies; "Abu Dhabi Chamber … Online Commercial Directory" 1,297; Ajman 0; RAK 0; Sharjah no count. Chamber directories, not registers. Poor.
   - **National open data:** bayanat.ae / opendata.fcsc.gov.ae gave a 502 or no connection. Nothing company-level was found.
9. **Risks.**
   - The UAE has around 50 registers (seven emirates plus free zones). A miss in one says nothing.
   - Many sites geo-block foreign IPs. Dubai uses hCaptcha and Akamai. TAMM needs a session token. Dubai Pulse may be retired.
10. **Lawful routes.**
    - **(a) Abu Dhabi Tahaqaq** by licence number: ask TAMM/ADDED for permission, then use a normal session. The person can also open `…/tahaqaq/reference-number?licenseNumber=<no>` themselves.
    - **(b) Dubai Pulse permission request** for the DED licence dataset, if it is still alive.
    - **(c) A UAE-hosted server** (UAE regions of Azure, AWS or GCP exist). It would likely reach Sharjah, Ajman, Fujairah, MoET and MOHRE, which refuse BD and the US. Not proven: their forms may still need UAE Pass or a CAPTCHA.
    - **(d) Guided self-check** for Dubai (hCaptcha) and DIFC.
    - **(e) Labour wing** confirmation of the mission's demand-letter attestation, per sheet4.

---

## Qatar

**Tier: E for the main (MOCI) register; B for the QFC register only (tested, works; covers only QFC-licensed firms)**

1. **Best route.**
   - **MOCI company inquiry:** needs a Tawtheeq/NAS login and the company's consent (sheet, QNA 29 Jul 2026). ucs.moci.gov.qa gave no connection from BD (4 Dec; the sheet also saw refusals from browser and WebFetch). → E.
   - **Only open route:** the **QFC Public Register** (https://www.qfc.qa/en/public-register → https://eservices.qfc.qa/qfcpublicregister/publicregister.aspx). It covers firms licensed in the Qatar Financial Centre (finance and professional services), so it rarely holds a migrant's employer.
2. **Endpoint and live test (QFC).**
   - The register is an ASP.NET WebForms page: GET it, then POST back the hidden fields (`__VIEWSTATE`, `__EVENTVALIDATION`) with `__EVENTTARGET=lnkBtnSearchPublicRegister` and `txtCompanyName=<name>` (or `txtQfcNumber`). The reply is HTML.
   - The page loads Google's reCAPTCHA script, but the search form has no reCAPTCHA widget, and the postback worked.
   - **Test, 4 Dec, from BD:** "Deloitte" returned 1 result: "QFC Number 01324 | Deloitte ME LLC | ديلويت ام اي ذ.م.م | Lusail … Burj Alfardan … | Licensed". "Qatar Airways" returned 0 (not a QFC firm).
   - Pagination: not seen.
   - The initial page also embeds an HTML table of firms with their senior executives (people's names). Don't store it.
3. **Search by:** QFC name or 5-digit QFC number (e.g. `01324`); Arabic name shown too. MOCI CR: not testable.
4. **QFC status values** (from the status filter):
   - Licensed: "Licensed", "Licensed - not yet commenced regulated activities", "Not yet licensed to conduct permitted activities".
   - Distressed: "Licensed - In Liquidation", "Licensed - Inactive", "Licensed – Regulated Activities Suspended", "Under Deregistration", "Frozen Under Court Order", "Suspended by Court Order".
   - Closed: "Licence Withdrawn by QFCA", "License Voluntarily Withdrawn", "Not Licensed".
5. **Key, cost, limits:** none, free. Rate limit unknown. No bulk file.
6. **Terms** (https://www.qfc.qa/en/terms-of-use): "You must not reproduce or store any part of this site on any other website or include it in any public or private electronic retrieval system or service, without the QFCA's prior written permission". **Unclear:** live display is probably fine, but caching results is storing. Ask the QFCA for written permission.
7. **Labour list:**
   - mol.gov.qa gave no connection from BD. Not tested.
   - No public list of employers allowed to hire foreign workers was found.
8. **Second sources.**
   - **National open data:** data.gov.qa (Opendatasoft; its API works from the US). The MOCI datasets are aggregates, e.g. "MOCI Canceled Certificates by Municipality and Business Activity" (40,472 rows of counts). Nothing company-level.
   - **GLEIF:** 381 LEIs.
   - **OpenCorporates:** "Qatar Chamber … Business Directory", no company count. Poor.
   - **MOCI Trade Names Search** (moci.gov.qa/en/trade-search?q=Ooredoo): "No results found." again on 4 Dec. It lists reserved trade names only and is unreliable.
9. **Risks:** the main register needs a login, needs company consent, and refuses foreign connections. QFC coverage is tiny.
10. **Lawful routes.**
    - **(a) Company-consent model.** MOCI's design has the company produce a "Regulatory Record Report", so the person or agency can ask the employer for it and the bot checks that document (guided check).
    - **(b) Labour wing in Doha** confirms the attestation (sheet4).
    - **(c) Would a Qatar-hosted server help?** It might reach ucs.moci.gov.qa, but the Tawtheeq login and company consent remain, so no.

---

## Kuwait

**Tier: D (registry search behind an AWS WAF CAPTCHA); labour E**

1. **Best route:** MOCI eReg "COMPANY_SEARCH" (https://info.ereg.moci.gov.kw/COMPANY_SEARCH.aspx). On 4 Dec from BD it returned `HTTP 405` with header `x-amzn-waf-action: captcha` and the AWS WAF "Human Verification" page: "you need to verify that you're not a robot by solving a CAPTCHA puzzle". → guided self-check.
   - **7 Dec 2026:** the old address now gives 404 behind the puzzle. The page moved to https://info.ereg.moci.gov.kw/WebPages/COMPANY_SEARCH.aspx. Seen in a person's browser in Bangladesh: "Inquiry about partnerships, joint-stock companies, and sole proprietorships", with four fields (Civil entity number, Central number, Registry number, Company Name) and an "inquiry" button. MOCI's other e-services moved to the ONE MOCI portal (login) in November 2026.
2. **Endpoint and test:** the form behind the WAF was not seen until 7 Dec (see above). No JSON endpoint was found. moci.gov.kw home loads (200) and links to this page.
3. **Search by:** unknown. The form wasn't visible.
4. **Status values:** unknown.
5. **Key, cost, limits:** unknown. AWS WAF CAPTCHA is risk-based: it can be triggered by IP reputation or region, so a Kuwait IP might not see it. Not tested.
6. **Terms:** not found or not read. Unclear.
7. **Labour list (PAM, Public Authority of Manpower).**
   - pam.gov.kw gave no connection from BD, and DNS `ENOTFOUND` from the US (WebFetch).
   - Per news (Arab Times, Zawya), employer services run through the "Ashal" portal and the newer "Easier Manpower Portal" with login via "My Kuwait Identity".
   - No public employer list. → E.
8. **Second sources.**
   - **National open data:** opendata.gov.kw unresolvable or unreachable (BD and US).
   - **e.gov.kw** (MOCI licence-issue status, MOI company sponsorship inquiry): 403 from BD and from the US.
   - **GLEIF:** 234 LEIs.
   - **OpenCorporates:** "Kuwait Chamber of Commerce & Industry", no count. Poor.
9. **Risks:** AWS WAF CAPTCHA; several government hosts refuse BD and the US (e.gov.kw 403; PAM and PACI no connection).
10. **Lawful routes.**
    - **(a) Guided self-check:** the person solves the WAF puzzle and searches.
    - **(b) Retest from a Kuwait-hosted server** (AWS has no Kuwait region; a local VPS or partner would be needed). The WAF CAPTCHA might not fire there, and e.gov.kw might open. Unproven.
    - **(c) Labour wing in Kuwait** confirms the attestation (sheet4).
    - **(d) KCCI (Kuwait Chamber) membership** directory as a secondary signal. Not tested.

---

## Oman

**Tier: D (CR search and labour quick-inquiries both behind BotDetect image CAPTCHAs)**

1. **Best route:** Oman Business Platform (formerly Invest Easy), MOCIIP. "Search Commercial Registration" is at https://www.business.gov.om/portal/searchEstablishments. On 4 Dec from BD it loaded with no login, but with a BotDetect CAPTCHA (`Captcha_CaptchaImage`, `captchaCode`). → guided self-check.
2. **Other pages on the same portal.**
   - `/portal/searchCommercialName` (name availability): also BotDetect.
   - `/portal/searchObligation`: **no CAPTCHA**, but it searches obligations (liens or pledges) by `criteria.crNumber` / `criteria.obligationNumber` etc. It is not an existence or status check. Not tested.
   - The portal root redirects through a CAS SSO "gateway" check, but search pages don't force login.
3. **Search by:** name or number (sheet: "both"). Number format: not seen.
4. **Status values:** not seen (behind the CAPTCHA).
5. **Key, cost, limits:** free per the sheet; no API found.
6. **Terms:** the terms URL redirected (302); not read. Unclear.
7. **Labour list:** Ministry of Labour (mol.gov.om) "quick inquiries" (work-permit application, permit card data) take an application number plus a "CR number or civil number" and use a BotDetect CAPTCHA ("BotDetect CAPTCHA ASP.NET Form Validation"). The eservices.mol.gov.om links need SSO. opendata.mol.gov.om exists (200) but its content was not inspected.
8. **Second sources.**
   - **National open data:** opendata.gov.om API works from BD (`/api/v1/datasets/<id>?lang=en`). The MOCIIP datasets are aggregates: "Active registered commercial records … categorized by governorate, legal form, and state" (xlsx; file download returned `{"error":"Failed to get object"}`). Nothing company-level.
   - **GLEIF:** 268 LEIs.
   - **OpenCorporates:** "Ministry of Commerce and Industry", no count. Poor.
9. **Risks:** CAPTCHA on every useful search; investeasy.gov.om and moci.gov.om DNS failures from BD (old domains).
10. **Lawful routes.**
    - **(a) Guided self-check** with the CR number from the BMET letter.
    - **(b) Data-sharing request** to MOCIIP (`info@tejarah.gov.om`, from the open-data metadata) for a CR status feed.
    - **(c) Labour wing in Muscat** confirms the attestation (sheet4).
    - **Would an Oman-hosted server help?** No: the site isn't geo-blocked; the CAPTCHA is the barrier.

---

## Bahrain

**Tier: B likely (JSON endpoint behind a no-CAPTCHA, no-login public search; base URL not yet pinned down). C is confirmed: it works in a normal browser (sheet, 1 Dec)**

1. **Best route:** Sijilat (Ministry of Industry and Commerce) public CR search at https://www.sijilat.bh/public-search-cr/search-cr-2.aspx. It loads from BD (200) with no login and no CAPTCHA widget; the only "reCAPTCHA" is a translation string for the contact form.
2. **Endpoint.**
   - The page script `search-cr-script.js?3` runs a DataTables server-side call: `POST {endPoint}CRdetails/AdvanceSearchCR_Paging`, `Content-Type: application/json`.
   - **Body:** DataTables paging fields plus `CR_NO`, `CR_LNM` (English name), `CR_ANM` (Arabic name), `STATUS`, `CM_TYP_CD`, …, `CULT_LANG:"EN"`, and `PaginationParams:{Page,ItemPerPage}`. The `Authorization: Bearer` header is added only if the user is logged in.
   - **Response:** `jsonData.CR_list` rows with a `STATUS` field, plus `jsonData.Total_Records`.
   - **Related calls:** status and type lookups from `Common/AdvanceSrch_lookup` (`CR_Status_lst {STATUS_CD, STATUS_NM}`), and activities from `CRdetails/ActivityFetch {CR_NO, BRANCH_NO}`.
   - The global `endPoint` (API base URL) is set outside the 47 scripts I downloaded, so **no machine test was run**.
   - The page also accepts `?cr_no=&cr_name_en=&cr_name_ar=` to pre-fill and auto-search (a usable deep link for a guided check).
   - **Sheet test, 1 Dec, by hand:** "Batelco" returned CR 11700-xx rows for BATELCO B.S.C., ACTIVE / DELETED WITH PAYMENT.
3. **Search by:** number or name (English or Arabic). CR numbers are `<CR>-<branch>` (e.g. `11700-15`; each branch is a separate row).
4. **Status values seen:** "ACTIVE", "DELETED WITH PAYMENT" (closed). The full list comes from `Common/AdvanceSrch_lookup`, which wasn't fetched.
5. **Key, cost, limits:** none for public search. Rate limit unknown. No bulk file.
6. **Terms** (`/disclaimer.aspx`, text inside the translation bundle): no clause on automated access; it says MOIC "does not represent or endorse the accuracy or reliability of any of the information or content". **Unclear.** Ask MOIC before going live.
7. **Labour list:**
   - LMRA (lmra.gov.bh loads from BD) has work-permit status checks (person-based, avoid). No employer eligibility list was found. Not tested.
   - lmra.bh gave no connection.
8. **Second sources.**
   - **National open data:** data.gov.bh (Opendatasoft API works from BD). Searches return only statistics, e.g. "shareholding-companies-in-the-stock-market" and GCC-licence counts. No CR list.
   - **GLEIF:** 322 LEIs.
   - **OpenCorporates:** "Ministry of Industry & Commerce", **70,576 companies**. This is the best Gulf coverage there, and a usable second source if we take an OpenCorporates key.
9. **Risks:** the API base URL and any server-side checks are unknown; the endpoint is undocumented; branches multiply rows.
10. **Next step:** open the page in a browser once with dev tools to read the real `endPoint` and test one POST. Then email MOIC/Sijilat for permission. No Gulf hosting is needed: Sijilat answered from BD.

---

## Would Gulf hosting change the outcome? (one line each)
- **Saudi:** yes for the Wathq developer portal (geo-blocked outside KSA; loaded from a Saudi IP). No for the MoC CAPTCHA.
- **UAE:** probably yes for reaching Sharjah, Ajman, Fujairah, MoET and MOHRE (refused BD and US). No for NER (UAE Pass) or Dubai (hCaptcha).
- **Qatar:** no. ucs.moci refuses outsiders, but a login and company consent are needed anyway.
- **Kuwait:** maybe. The AWS WAF CAPTCHA is risk-based, and e.gov.kw returned 403 to BD and US. Worth one test from a Kuwait IP.
- **Oman:** no (CAPTCHA, not geo).
- **Bahrain:** not needed.

## GLEIF and OpenCorporates as a second source
GLEIF LEI counts by legal-address country, 4 Dec 2026, via api.gleif.org:
- SA: 6,178
- AE: 9,793
- QA: 381
- KW: 234
- OM: 268
- BH: 322

That is big or financial firms only, useless for typical labour-supply employers.

OpenCorporates: Bahrain 70,576 companies (good). Dubai and Abu Dhabi have small chamber directories; Saudi, Qatar, Kuwait and Oman are listed with no company counts. The API needs a token (401 without one).

## Summary
- Saudi Arabia → A$ (else D) → Wathq API by CR/unified number. Status call 0 SAR, but prepaid from SAR 5,000; signup needs a Saudi ID or Iqama; portal geo-blocked outside KSA. Free MoC form has a BotDetect CAPTCHA → guided check.
- UAE → D overall → Abu Dhabi TAMM Tahaqaq JSON by licence number (no CAPTCHA, CSRF session, B-candidate, not live-tested). Dubai hCaptcha (D); NER UAE Pass (E); DIFC browser-only (C); ADGM terms forbid automation; Sharjah, Ajman and MOHRE refuse foreign IPs.
- Qatar → E (QFC only: B) → MOCI needs Tawtheeq plus company consent. QFC register postback works ("Deloitte" → 01324 Licensed) but covers only QFC firms.
- Kuwait → D → MOCI eReg behind AWS WAF CAPTCHA; PAM login-only; e.gov.kw 403 from BD and US → guided check; test from a Kuwait IP.
- Oman → D → business.gov.om CR search and MoL inquiries both use BotDetect CAPTCHA; open data is aggregate only → guided check.
- Bahrain → B likely (C confirmed) → Sijilat JSON `CRdetails/AdvanceSearchCR_Paging` (name or number, no CAPTCHA, no login); base URL to confirm in a browser; OpenCorporates 70,576 as a second source.
