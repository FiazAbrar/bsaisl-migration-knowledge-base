# Employer check automation: South-East Asia and Maldives

Researched and tested live on 4 Dec 2026 (UTC). The tests ran from Dhaka (Cloudflare `CF-RAY ...-DAC`), not from the bot's Render host in Singapore, so geo-blocking verdicts are for Bangladesh. Every endpoint below was called with curl (plain user agent) unless marked "via Firecrawl". Only company names and numbers were sent. Firecrawl credits ran out partway through (daily allowance resets 2026-12-05 11:10 UTC), which stopped further Thailand and Labuan tests.

Raw test files, JS bundles and responses: `C:\Users\User\AppData\Local\Temp\claude\5ee8ef9b8b5d71a1\f69abd3d-6304-4c7d-bdb1-30beaa772a18\scratchpad\research\sea_work\`.

## Malaysia

**Tier: D** (paid API A$ exists, price on enquiry)

1. **Best route.** None automatable for free. SSM (Companies Commission of Malaysia) e-Search at `https://www.ssm.com.my/Pages/e-Search.aspx` is a SharePoint/ASP.NET postback form with a Google reCAPTCHA v2 checkbox (`data-sitekey="6Leaa0QUAAAAANCJadGdmcmp800BbZ_Z9vjZjCiH"`, `data-callback="enableButton"`); the Search button stays disabled until the CAPTCHA is ticked. I did not submit the form without a CAPTCHA token (that would be circumvention). Guided self-check by the person, by number only.
2. **Endpoint / test.** e-Search page loads (HTTP 200, 4 Dec 2026). No JSON endpoint behind it; it is a server postback. Not tested further (CAPTCHA).
3. **Search by.** Number only on the free e-Search (per sheet: new 12-digit format such as `196001000142`, or old `3813-K`). Name search only in paid products. Latin script.
4. **Status values.** Not seen (no result obtained).
5. **Paid routes (A$).** SSM e-Info (`https://www.ssm-einfo.my/`, an SSM-authorised portal) lists, read 4 Dec 2026:
   - "Corporate Integration Data": "real-time SSM data retrieval and auto-population" through API integration. No price shown; "Enquire Now".
   - "Corporate Subscription Data (CSD)": subscription for Company and Business Profiles (Non-CTC). No price shown.
   - "Bulk Purchase": "No integration, no subscription & no commitment." No price shown.
   - Single items: Company Profile (ROC) RM15.40 non-certified / RM30.80 certified; Business Profile (ROB) RM15.40 / RM25.80; Company Listing processing fee RM23.24 plus RM4.08 per company.
   - Who can sign up: the e-Info sign-up form has Account Type "Individual" or "Corporate" and a Country list that includes countries other than Malaysia; no eligibility rule is stated. Whether a foreign NGO can get the API: unknown, ask e-Info (`https://www.ssm-einfo.my/contact`).
   - SSM's own Table of Fees (`https://www.ssm.com.my/Pages/Product/Table-of-Fees.aspx`) lists bulk data (e-CBID) fees: "Overall Data Fee (11 Data Scheme) 10.00 Each Company", "Processing Data/Statistics Fee 20.00 Each Application".
   - MyData SSM (`https://www.mydata-ssm.com.my/`) loads (HTTP 200); pricing not checked.
6. **Terms.** Not reviewed (no automatable route). Verdict for scraping e-Search: forbidden in effect (CAPTCHA).
7. **Labour list.** None public. FWCMS (Foreign Workers Centralized Management System), JTKSM Section 60K applications and ePLKS are employer/agent logins. JTKSM (Labour Department of Peninsular Malaysia) publishes licensing guides for private employment agencies (e.g. `https://jtksm.mohr.gov.my/sites/default/files/2026-02/1.%20Garis%20Panduan%20Prosedur%20Perlesenan%20APS_0.pdf`), but I found no public machine-readable list of employers approved for foreign workers, and no public list of licensed agencies in this session.
8. **Second sources.**
   - Labuan FSA: Labuan companies are checked through REEFS ("Real Time Search of Company Status") on COR@L, `https://coral.labuanfsa.gov.my/reefs`, which needs the exact name or the registration number (per Labuan FSA search results). From Dhaka the host timed out (TCP to 219.93.30.151:443, 20 s, 4 Dec 2026). Not tested.
   - GLEIF: 2,303 LEI records with legal address MY (api.gleif.org, 4 Dec 2026). Large firms only.
   - OpenCorporates: lists "Companies Commission of Malaysia", 1,309,308 companies (opencorporates.com/registers, 4 Dec 2026).
   - No national open-data company list found.
9. **Risks.** reCAPTCHA on every search; the free search needs the number, which the person often doesn't have.
10. **Lawful routes.** (a) Price the e-Info "Corporate Integration Data" API by email; ask whether a Bangladeshi NGO / BRAC IT can hold a corporate account. (b) Per-check purchase of a Company Profile (RM15.40) through e-Info for flagged cases. (c) Bangladesh High Commission labour wing in Kuala Lumpur, which attests demand letters, as in-country partner. (d) Guided self-check: the person types the 12-digit SSM number into e-Search and sends a screenshot.

## Singapore

**Tier: A**

1. **Best route.** ACRA (Accounting and Corporate Regulatory Authority) open data on data.gov.sg, free, no key needed (key raises rate limits).
2. **Endpoints and tests (4 Dec 2026).**
   - Collection 1, "Registered Entities with Unique Entity Number" (ad hoc updates). Child dataset `d_3f960c10fed6145404ca7b821f263b87` "Entities Registered with ACRA", one CSV of 234,941,248 bytes, last updated 2026-11-16. Columns: `uen, issuance_agency_desc, uen_status_desc, entity_name, entity_type_desc, uen_issue_date, reg_street_name, reg_postal_code`. Second child `d_b1d2b840ab9e993570c037b706b39bb8` covers other UEN-issuing agencies (3.2 MB).
     - By number: `GET https://data.gov.sg/api/action/datastore_search?resource_id=d_3f960c10fed6145404ca7b821f263b87&filters={"uen":"196800306E"}` returned 1 record: DBS BANK LTD., Registered, Local Company, 1968-07-16, MARINA BOULEVARD 018982.
     - By name: `...&q={"entity_name":"SINGAPORE TELECOMMUNICATIONS"}&limit=5` returned 15 matches including 199201624D SINGAPORE TELECOMMUNICATIONS LIMITED, Registered.
   - Collection 2, "ACRA Information on Corporate Entities", monthly, 27 CSVs split by the entity name's first letter (A to Z plus "Others"), about 690 MB in total (A 57.9 MB, S 76.7 MB, Q 4.1 MB...). Last updated 2026-11-16; coverage to 2026-10-14 (about a one-month lag). 53 columns including `entity_status_description`, `former_entity_name1..15`, SSIC codes, address. Example: letter D is `d_acbc938ec77af18f94cecc4a7c9ec720`; `q={"entity_name":"DBS BANK"}` returned 196800306E DBS BANK LTD. "Live Company" and 49413400C DBS BANK "Terminated". The collection note says "A significant number of columns have been removed in consideration of Section 12(2A) of the Companies Act".
   - Full list of the 27 dataset ids: in `sea_work` test output; fetch live from `https://api-production.data.gov.sg/v2/public/api/collections/2/metadata`.
   - Bulk download: `GET https://api-open.data.gov.sg/v1/public/api/datasets/{id}/initiate-download` returns a signed S3 URL (1-hour expiry); `poll-download` if not ready. Tested: letter Q CSV, 4,112,301 bytes, 12,611 rows.
   - Format JSON (datastore) or CSV. Pagination `limit`/`offset`, `total` given.
3. **Search by.** Both. UEN formats seen: `196800306E` (company, year + 5 digits + letter), `53014731M` (business, 8 digits + letter), `49413400C`. UEN ends in a check letter; algorithm not tested. Latin script.
4. **Status values.**
   - Collection 1 `uen_status_desc`: `Registered`, `Deregistered`.
   - Collection 2 `entity_status_description`, all values in the Q file: Live Company, Live, Struck Off, Terminated, Cancelled, Cancelled (Non-Renewal), Ceased Registration, Dissolved - Members Voluntary Winding Up, Dissolved - Compulsory Winding Up (Insolvency), Dissolved - Creditors Voluntary Winding Up, Dissolved - Compulsory Winding Up, Dissolved - Pursuant to Section 212(1)(D) Of The Companies Act, Gazetted To Be Struck Off, Converted To LLP, Registration expired and has not been renewed, In Liquidation, In Liquidation - Compulsory Winding Up (Insolvency), In Liquidation - Members voluntary winding up, In Liquidation - Creditors voluntary winding up, In Liquidation - Simplified Winding Up, In Liquidation - Compulsory Winding Up, Amalgamated, Cancellation In Progress, Struck Off (Early Dissolution), Removed (Applied To Be Revoked), Removed (Dissolved). Other letters may have more; the test must enforce mapping.
   - Active: Live Company, Live. Distressed: Gazetted To Be Struck Off, In Liquidation*, Cancellation In Progress. Closed: everything else.
5. **Key, limits, size.** No key needed. Rate limits per 10 seconds (guide.data.gov.sg "API Rate Limits", read 4 Dec 2026): Datastore Search 4 without key, 8 dev key, 20 prod key; Dataset Downloads 2 / 4 / 10. Exceeding gives HTTP 429. "For production use, we highly recommend signing up". Sign-up method not checked.
6. **Terms.** Singapore Open Data Licence, `https://data.gov.sg/open-data-licence`: "The Agency grants you a worldwide, perpetual, royalty-free, non-exclusive licence to Use the datasets"; "You can use, access, download, copy, distribute, transmit, modify and adapt the datasets ... whether commercially or non-commercially". Verdict: allowed (with attribution per licence).
7. **Labour list.** No public list of employers allowed to hire foreign workers. MOM "Check a Work Pass" needs the worker's pass/FIN or passport details, so the bot must not call it (personal data); it can only be a guided self-check. MOM's EA (employment agency) directory `https://service2.mom.gov.sg/eadirectory` returned HTTP 403 to curl; it covers agencies only. No MOM dataset found on data.gov.sg.
8. **Second sources.** Official open data is itself the source. GLEIF: 14,587 LEIs (SG). OpenCorporates: "Directory of Registered Entities", 1,965,375 companies.
9. **Risks.** Low. Name split by first letter in collection 2 (use collection 1 for number lookups, or load all CSVs monthly into Postgres with `pg_trgm`, as planned for the UK sponsor list). One-month data lag. Low anonymous rate limit. Gazetted companies have columns removed.
10. n/a.

## Brunei

**Tier: B**

1. **Best route.** The JSON service behind the OCP (One Common Portal, Ministry of Finance and Economy) public search page `https://eservices.ocp.mofe.gov.bn/public/search`.
2. **Endpoint and test (4 Dec 2026).**
   - Found in the page's Nuxt bundle: the store action posts to `/public/api/entitySearch/entityRegisterSearch` on the API gateway `https://gw.ocp.mofe.gov.bn` (from `window.__NUXT__.config.axios.browserBaseURL`).
   - `POST https://gw.ocp.mofe.gov.bn/public/api/entitySearch/entityRegisterSearch`, `Content-Type: application/json`, body:
     `{"searchType":1,"basicSearchValue":"BAIDURI BANK","searchOperator":2,"registerType":0,"entityTypeId":0,"entityStatus":0,"dateSelectionOption":0,"startDate":null,"endDate":null,"businessActivityId":0,"pagination":{"page":1,"pageSize":50}}`
     returned HTTP 200, no login, no CAPTCHA: `BAIDURI BANK SENDIRIAN BERHAD`, `registrationNo` RC00003275, `entityTypeId` 2, `registrationDate` 1992-06-04, `entityStatus` 1, address Jalan Gadong BA1511, Brunei Muara.
   - Same body with `"basicSearchValue":"RC00003275"` returned the same record (number search works in the same field).
   - `"SALISHAH"` returned 5 records: RC20002711 (status 7), P00011600 (2), RC00002988 (1), RC00004620 (5), P20019395 (2).
   - The sister endpoint `POST /public/api/entitySearch` returns HTTP 401 (`WWW-Authenticate: Bearer`); do not use it.
   - Response JSON: `page, pageSize, totalItems, numberOfPages, lists[]` with `id, name, registrationNo, entityTypeId, registrationDate, entityStatus, address{...}`. No officer or shareholder fields in the list response.
   - Reference data: `GET https://gw.ocp.mofe.gov.bn/public/api/masterdata` (HTTP 200) gives entity types: 1 Business Name, 2 Private Company, 3 Public Company, 4 Foreign Branch, 6 Statutory Body, 7 Cooperatives, 8 Non-ROCBN Registered Entity, 9 Individual, 10 Government Entity.
3. **Search by.** Both, in one field. `searchOperator` 1 StartsWith, 2 Contains. `registerType` 0 Any, 1 Business Name, 2 Companies, 3 Limited Liability Partnership. Numbers: `RC` + 8 digits (companies, e.g. RC00003275), `P` + 8 digits (business names, e.g. P00011600). Check digit unknown. English/Latin.
4. **Status values** (front-end enum in the OCP bundle; the API returns the number): 1 Registered, 2 Ceased, 3 Removed, 4 Undergoing Striking Off, 5 Struck Off, 6 Undergoing Winding Up, 7 Dissolved, 8 Undergoing Dissolution (Voluntary), 9 Undergoing Dissolution (Creditors Winding Up), 10 Undergoing Dissolution (Court Winding Up), 11 Non-Compliance. A second enum in the bundle also has 12 ACTIVE, 13 InActive, 14 Undergoing Winding Up (Creditor), 15 Undergoing Winding Up (Court). Active: 1 (and 12). Distressed: 4, 6, 8, 9, 10, 11, 14, 15. Closed: 2, 3, 5, 7 (13 unclear).
5. **Key, limits.** No key, free. Rate limit unknown (none documented, no rate headers seen). Server: IIS behind ARR; no Cloudflare. No bulk file.
6. **Terms.** No terms page found for OCP. The OCP FAQ says registered users are required to access OCP services (per search result); the search itself works without login. Verdict: unclear. The build plan's step (email the Registry of Companies and Business Names before going live) stands.
7. **Labour list.** None public found (sheet: no public check of the Labour Department's foreign worker licence). Not found in this session either.
8. **Second sources.** GLEIF: 42 LEIs (BN). OpenCorporates lists Brunei ("Attorney General's Chambers - Registries' Division") with no company count. No national open-data company list found.
9. **Risks.** Undocumented service; Nuxt front end could change the path or start requiring a token, as the sister endpoint does. Reachable from Bangladesh, so likely from Singapore. Letters write "NEGARA" in the city field.
10. n/a.

## Cambodia

**Tier: B**

1. **Best route.** The JSON API behind the MOC (Ministry of Commerce) public "Search Entity" page `https://www.businessregistration.moc.gov.kh/en/view-instance`.
2. **Endpoint and test (4 Dec 2026).**
   - Found in the Next.js chunk `751-9a6f37aba29b2244.js`: `POST https://newapi-businessregistration.moc.gov.kh/front/public/search/entity`.
   - Body (the page's default state): `{"txt_search":"ACLEDA","company_type":"","single_id":"","status":"","role_type":"","role_status":"","nationality":"","province":"","marjor_share_nationality":"","date_operator":"","business_objective":"","main_business_activity":"","date_type":"registered_date","start_date":"","company_sub_type":"","page":1,"limit":10}`. A minimal body `{"txt_search":"...","page":1,"limit":10}` also works.
   - Result: HTTP 200, no login, no CAPTCHA, behind Cloudflare. 3 hits: 00003077 ACLEDA BANK PLC. (Khmer name ធនាគារ អេស៊ីលីដា ភីអិលស៊ី), Public Limited Company, status APPROVED, registered 2000-06-05; 00003836 ACLEDA UNIVERSITY OF BUSINESS CO., LTD.; 00002713 ACLEDA SECURITIES PLC.
   - `"txt_search":"00003077"` returned ACLEDA BANK PLC. only. `"SMART AXIATA"` returned 00016061 SMART AXIATA CO., LTD.
   - Response: `data.companies[]` with `_id, single_id, name_en, name_kh, company_type, type, address, status, reg_date, submitted_date`; `data.pagination{page,limit,total}`. `limit` 100 accepted.
   - Record: `GET https://newapi-businessregistration.moc.gov.kh/front/public/search/{_id}` (HTTP 200) adds `is_reregister, type_code (e.g. PULC), origin, directors, business_activities, contact, address, employee`. Directors are personal data: the bot should not call it, or must drop those fields.
   - Lookup lists: `GET /front/provinces`, `GET /front/business-objectives`.
3. **Search by.** Name or Single ID in `txt_search`. Name matching is starts-with: "AXIATA" returned 0, "SMART AXIATA" returned 1, "TRADING" returned 1. Khmer or English names. Single ID: 8 digits (00003077) or 10 digits (1000465853). Check digit unknown.
4. **Status values.** Only `APPROVED` seen (UI label "Registered"); the UI's status filter offers only Any and APPROVED. Empty-text search total 112,816 entities. Filtering `"status":"DISSOLVED"` returned the same total as APPROVED, so other values are ignored or not exposed. Closed or struck-off companies may simply be absent, so a miss is weak and "closed" cannot be detected.
5. **Key, limits.** No key, free. Rate limit unknown. No bulk file.
6. **Terms.** No terms of use found on the site. Verdict: unclear.
7. **Labour list.** None public (sheet: Ministry of Labour foreign worker system is login-based). Not found in this session.
8. **Second sources.** GLEIF: 38 LEIs (KH). OpenCorporates: "Ministry of Commerce", 49,259 companies. Open Development Cambodia archives some MOC pages (not checked).
9. **Risks.** Starts-with name matching (search several variants: full legal name, without "CO., LTD."). Coverage: 112,816 entities and only APPROVED shown; the 2026 migration to a new platform with CamDigiKey (per KPMG and Andersen notes found by search) may mean not every older company is on the new system. Cloudflare in front. The old `service/create.html` search is gone (sheet).
10. n/a.

## Thailand

**Tier: A** (official open API, no key), but **blocked from Bangladesh**; untested from Singapore. If blocked there too, it needs an in-region proxy or partner, and name search is tier C at best.

1. **Best route.** DBD (Department of Business Development) Open API, by 13-digit juristic person number.
2. **Endpoint and test (4 Dec 2026).**
   - `GET https://openapi.dbd.go.th/api/v1/juristic_person/0107544000108` (endpoint from a developer blog dated 27 Oct 2026, phattarachai.dev).
   - From Dhaka: HTTP 403 with an Imperva Incapsula block page (`X-Iinfo` header).
   - Via Firecrawl (its proxy reported timezone Asia/Bangkok): HTTP 200 JSON: `status.code` "1000" "Success"; `cd:OrganizationJuristicID` 0107544000108, `cd:OrganizationJuristicNameTH` บริษัท ปตท. จำกัด (มหาชน), `cd:OrganizationJuristicNameEN` PTT PUBLIC COMPANY LIMITED, type บริษัทมหาชนจำกัด, register date 20011001, `cd:OrganizationJuristicStatus` ยังดำเนินกิจการอยู่ ("still operating"), objective code 71209, registered and paid-up capital, branch สำนักงานใหญ่ (head office), address in Thai (Vibhavadi Rangsit road, Chatuchak, Bangkok). No directors in the response.
   - Monthly CSVs of new registrations and dissolutions also exist (opendata.dbd.go.th datasets `dataset_11_01` and `dataset_11_02`, files under `openapi.dbd.go.th/juristic_person/...`, per search results). opendata.dbd.go.th returned HTTP 403 to curl and WebFetch. Not tested.
3. **Search by.** Number only on the open API. 13-digit juristic ID (e.g. 0107544000108). Check digit not verified. Name search exists only in DBD DataWarehouse+ (`https://datawarehouse.dbd.go.th/`), a Nuxt app that issues an anonymous JWT (`ROLE_ANONYMOUS`) and a per-session `masterKey` with an `encKey`, behind Incapsula. Its home page loaded via Firecrawl (search box "ค้นหาด้วยชื่อหรือเลขทะเบียนนิติบุคคล...", Thai and English input); from Dhaka it returns 403. I did not try to reproduce its token or encryption.
4. **Status values.** Only `ยังดำเนินกิจการอยู่` (active) seen. Others not observed; map anything else to unknown until seen.
5. **Key, limits.** No key for the open API (blog, and confirmed by the Firecrawl call without key). Rate limit unknown. BDEX (`https://bdex.dbd.go.th/`) is DBD's formal data-exchange service; private-sector sign-up asks the applicant juristic person to verify with a Thai ID card laser code (per search snippet), so it is likely closed to a foreign NGO.
6. **Terms.** Search snippets give the DBD open-data licence as "Open Data Common"; I could not open the page to confirm (403). data.go.th has "Conditions for Use of Open Government Data Portal" (PDF, not read). Verdict: unclear, probably allowed for the open API.
7. **Labour list.** None found (sheet: no public foreign-worker employer check). Not researched further.
8. **Second sources.** GLEIF: 2,427 LEIs (TH). OpenCorporates: "Thailand Department of Business Development", 1,500,018 companies.
9. **Risks.** Incapsula blocks Bangladesh IPs on openapi, opendata and datawarehouse; www.dbd.go.th loaded (HTTP 200). Firecrawl's Bangkok-timezone proxy got through, so it may be geo-based. Test once from Render Singapore before building. Thai-script names and statuses. Number required.
10. **If blocked from Singapore.** Use an in-region (Thai) egress proxy for this one host, or ask the Bangladesh Embassy labour wing in Bangkok / a Thai partner; ask DBD (bdex@dbd.go.th) about access for a foreign non-profit.

## Indonesia

**Tier: D** (OSS NIB check behind Cloudflare Turnstile); AHU is **E** (unreachable)

1. **Best route.** Guided self-check of the 13-digit NIB on OSS (`https://oss.go.id/id`, box at the page bottom).
2. **Endpoint / test (4 Dec 2026).**
   - AHU (`https://ahu.go.id/`, company profile search): TCP to 103.200.129.129:443 timed out from Dhaka; sheet saw connection refused. Not tested.
   - OSS page loads (HTTP 200). Its Next.js bundle posts the NIB check to `POST https://api-prd.oss.go.id/v1/reg/public/nib` with a `user_key` header and a `cf-turnstile-response` header (Turnstile site key `0x4AAAAAAB6dVZCgIaP5qKs3`; a reCAPTCHA variant is also coded). Each check needs a Turnstile token, i.e. a CAPTCHA. I did not call it.
   - `https://oss.go.id/id/pencarian?q=` is site content search, not a company search.
3. **Search by.** OSS: NIB only (13 digits; sheet example 9120304490415 for Telkom). AHU: name (per sheet, reCAPTCHA). Indonesian.
4. **Status values.** Not seen.
5. **Key, limits.** n/a. Paid AHU extracts about IDR 100,000 per document (sheet, third-party guides; not verified).
6. **Terms.** Not reviewed. Verdict: automation forbidden in effect (Turnstile).
7. **Labour list.** Foreign hiring needs an RPTKA through Kemnaker's TKA Online; `https://tkaonline.kemnaker.go.id/` returned HTTP 403 to curl. No public employer list found.
8. **Second sources.** data.go.id (reachable, HTTP 200) has only aggregate NIB counts (e.g. "jumlah nomor induk berusaha (NIB) yang diterbitkan di Kota Cirebon"), no company list. GLEIF: 1,618 LEIs (ID). OpenCorporates lists Indonesia ("Ministry of Law and Human Rights - Company Information") with no count.
9. **Risks.** AHU unreachable from abroad; Turnstile on OSS.
10. **Lawful routes.** (a) Guided self-check: the person enters the NIB on oss.go.id and sends a screenshot. (b) Ask the Bangladesh Embassy in Jakarta labour wing to confirm employers. (c) Ask the Ministry of Investment/BKPM (OSS) whether a data-sharing arrangement exists for NGOs (OSS's API is built for ministries and regions; unconfirmed). (d) GLEIF for large firms only.

## Maldives

**Tier: B**

1. **Best route.** The HTML fragment endpoint behind the Maldives Business Registry search (`https://business.egov.mv/BusinessRegistry`, Ministry of Economic Development, Transport & Trade per the footer).
2. **Endpoint and test (4 Dec 2026).**
   - Page jQuery code: `$.ajax({type:'POST', url:'/BusinessRegistry/SearchBusinessRegistry', data:{query, page}})`.
   - `POST https://business.egov.mv/BusinessRegistry/SearchBusinessRegistry` with form body `query=Dhivehi Raajjeyge&page=1`: HTTP 200, no cookie or token needed (also worked with no cookie and a `curl/8` user agent), behind Cloudflare. Returns an HTML fragment: "Showing 2 Results"; Company DHIVEHI RAAJJEYGE GULHUN Plc, Registration Number C-0024/1988, Status Registered, link `/BusinessRegistry/ViewDetails/43460?key=-1632679193`; DHIVEHI RAAJJEYGE ADU, CN/2010/566, Status Issued.
   - `query=C-0024/1988` returned Dhiraagu. `C0024/1988` and `C00241988` returned no results, so number search needs the exact printed format for this old-style number (the sheet saw `C19262023` work for a newer number; not retested).
   - Details page `GET /BusinessRegistry/ViewDetails/{id}?key={key}` (HTML): name, type, address, number, status, SME class, Managing Director, Board, Shareholders and owned Business Names. Personal data: do not fetch, or parse only the header.
   - Response: HTML; parse "Registration Number:" and "Status:" lines. Pagination by `page`; about 8 per page.
3. **Search by.** Both, in one field, minimum 3 characters. Formats seen: `C-0024/1988` (company), `BN-0234/2015` (business name), `CN/2010/566`. English.
4. **Status values seen.** `Registered`, `Winding Up`, `Issued` (business name). Others not seen. Winding Up = distressed.
5. **Key, limits.** No key, free. Rate limit unknown (Cloudflare). Every query tried ("resort", "trading", "construction") reported exactly "Showing 18 Results", so the search appears capped at 18 results: use specific names. `robots.txt` is 404.
6. **Terms.** No terms, privacy or API links on the portal (checked 4 Dec 2026). Verdict: unclear; email business@1500help.mv (address shown on the page) before going live.
7. **Labour list.** No public employer quota list. Xpat Work Permit Verification (Ministry of Homeland Security) checks one permit using the work permit number plus name or passport: personal data, so guided self-check only.
8. **Second sources.** GLEIF: 44 LEIs (MV). OpenCorporates lists Maldives ("Ministry of Economic Development") with no count. No national open-data company list found.
9. **Risks.** HTML scraping (markup may change); 18-result cap; exact number format; Cloudflare could add a challenge.
10. n/a.

## Summary

- Singapore → A → data.gov.sg ACRA datasets: `datastore_search` filter by UEN or name on `d_3f960c10fed6145404ca7b821f263b87`, or monthly bulk CSVs into Postgres; Singapore Open Data Licence.
- Brunei → B → `POST gw.ocp.mofe.gov.bn/public/api/entitySearch/entityRegisterSearch` (JSON, name or RC/P number, numeric status codes); terms unclear, email ROCBN.
- Cambodia → B → `POST newapi-businessregistration.moc.gov.kh/front/public/search/entity` (JSON, starts-with name or Single ID); only "APPROVED" entities visible.
- Maldives → B → `POST business.egov.mv/BusinessRegistry/SearchBusinessRegistry` (HTML fragment, name or exact number, 18-result cap).
- Thailand → A (by number), blocked from Bangladesh by Incapsula → `GET openapi.dbd.go.th/api/v1/juristic_person/{13 digits}`; test from Render Singapore first; name search only in DataWarehouse+ (tier C, token and encryption).
- Malaysia → D → SSM e-Search has reCAPTCHA, number only; paid SSM e-Info API (price on enquiry) is the only automated route; Labuan REEFS timed out.
- Indonesia → D/E → OSS NIB check needs a Cloudflare Turnstile token; AHU unreachable from abroad; guided self-check plus the embassy labour wing.
