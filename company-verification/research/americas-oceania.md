# Employer check automation: Canada, United States, Australia, New Zealand, Fiji

All live tests on 4 Dec 2026 from a machine in Bangladesh (not from Render Singapore), plain user-agent
`Mozilla/5.0 (compatible; research-check/1.0)` unless stated. Saved test files are in
`...\scratchpad\research\aodl\`. "Not tested" means exactly that.

## Canada

**Tier: A** (federal companies: open-data CSV, daily; free-key API by number). Provincial companies: no allowed automated route except British Columbia (OrgBook BC, tier A) and Quebec (open-data file behind a Cloudflare check, tier C for the download). Labour lists: A (LMIA positives, quarterly XLSX) and A/B (non-compliant employers, JSON).

### 1. Registry: Corporations Canada (federal) open data
- **Dataset:** "Federal Corporations", open.canada.ca id `0032ce54-c5dd-4b66-99a0-320a7b5e99f2`. Metadata: frequency `P1D`, "Files are typically updated daily." Licence: Open Government Licence – Canada.
- **Files** (English; French twins exist):
  - `https://d4bf66bykfyaf.cloudfront.net/corporations-active-cbca-en.csv` (103.9 MB, 646,294 rows, Last-Modified 4 Dec 2026)
  - `https://d4bf66bykfyaf.cloudfront.net/corporations-inactive-or-dissolved-cbca-en.csv` (159.7 MB, 843,386 rows)
  - `https://d4bf66bykfyaf.cloudfront.net/corporations-active-non-cbca-en.csv` (9.3 MB; not-for-profits, co-ops, boards of trade, special acts)
  - `https://d4bf66bykfyaf.cloudfront.net/corporations-inactive-or-dissolved-non-cbca-en.csv`
- **Columns:** Corporation number, Business number (BN), Corporate name - form 1, Corporate name - form 2, Governing legislation, Status, Status Detail, Anniversary date, Year of last annual filing, Date of last annual meeting, Street, Street 2, City/town, Province/territory, Country, Postal code, Min/Max directors. No director names (good for data minimisation).
- **Live test:** found `4261607, 847871746, SHOPIFY INC., Canada Business Corporations Act, Active, OTTAWA ON`. Matches the sheet (426160-7, BN 847871746RC0001).
- **Status values seen (Status / Status Detail, counts):**
  - Active / (blank) 616,485 → active
  - Active / "Active - Dissolution Pending (non-compliance)" 28,782 → distressed
  - Active / "Active - Intent to Dissolve Filed" 817 → distressed
  - Active / "Active - Discontinuance Pending" 210 → distressed (leaving federal jurisdiction)
  - Dissolved / "Dissolved for non-compliance" 509,623; "Dissolved by the corporation" 232,700; "Dissolved by court order" 30; (blank) 3,609 → closed
  - Inactive / "Inactive - Amalgamated" 78,871; "Inactive - Discontinued" 18,550; (blank) 2 → closed (amalgamated = merged into another number; discontinued = moved to another jurisdiction)
  - one row with empty status → unknown
- **Coverage note (quote):** the datasets "do NOT include information about corporations created under financial legislation ... or those created under provincial, territorial or other corporate legislation." Most Canadian businesses are provincial, so a federal miss by name is weak.
- **Approach:** download the two CBCA CSVs daily into Postgres (`pg_trgm`), ~1.49 M rows, ~264 MB raw. Search by number (7-digit corporation number, or 9-digit BN) and by name.

### 2. Federal Corporation API (by number only)
- Spec: `https://api.ised-isde.canada.ca/swagger/spec/corporation-en.json` ("Federal Corporation API", recommended); legacy spec `.../corporations-en.json`.
- Base: `https://apigateway-passerelledapi.ised-isde.canada.ca/cc`; `GET /api/v1/corporations/{id}`; `GET /api/v1/corporations` lists with filters (legislation, status, province, dates, `updatedSince`), **no name filter**; bulk endpoints `/api/v1/bulk/corporations/{dataset}/data`.
- Key: header `user_key`. "sign in to the ISED API Catalog and provide your name, email address, and organization name ... subscribe to a plan ... you will receive a User Key." Cost: not stated in the spec (not checked on the plan page). Rate limit: not stated.
- Live test without key: legacy `GET .../corporations/api/v1/corporations/4261607.json?lang=eng` → `403 Authentication parameters missing`.
- Status enums in the spec: `active`, `dissolved`, `inactive`; detail `voluntary, court_ordered, administrative, administrative_non_compliance, cca_part_ii, pending_discontinuance, pending_dissolution, intent_to_dissolve, amalgamated, discontinued`.
- Not needed for a first build: the daily CSV already gives status by number and name.

### 3. Numbers
- Corporation number: up to 7 digits (e.g. 4261607, shown on the site as 426160-7). Not a Luhn number (4261607 fails Luhn).
- Business Number (BN9): 9 digits, plus program account like `RC0001`. Luhn check digit verified on 4 live BNs (847871746, 801423500, 828785139, 119912509 all pass). The masking fix in build-plan section 2 must keep 9-digit BNs and 7-digit corporation numbers when the country is Canada.

### 4. Provincial registries
- **Canada's Business Registries (CBR)** `https://ised-isde.canada.ca/cbr-rec/en/search`: covers BC, AB, SK, MB, ON, QC, NS and federal; business corporations and limited partnerships only. It has a JSON backend (`https://ised-isde.canada.ca/cbr/srch/api/v1/search?page=1&q=...`, found in its JS; the app is built for a Cloudflare Turnstile token, site key currently blank in `config.js`). **Not called.** FAQ (quote): "You are not allowed to use automated tools to copy, search or scrape data from Canada's Business Registries." and "Anyone using these automated tools will be denied access to this service without notice." → **forbidden**; use only as a guided self-check link.
- **British Columbia – OrgBook BC** (`https://orgbook.gov.bc.ca/api/v4/search/topic?q=<name>&inactive=false&revoked=false`): no key. Live test "London Drugs" → 336 results, first `BC0205200 LONDON DRUGS LIMITED`, BN `103378972`, `entity_status: ACT`, registered 1980-02-24. Tier A. Terms not reviewed (do before enabling). Statuses seen: `ACT` only (others not checked).
- **Quebec – Registraire des entreprises open data:** Données Québec dataset `registre-des-entreprises`, licence CC-BY-NC-SA 4.0 (non-commercial: fits an NGO), frequency "bimonthly". Download URL `https://www.registreentreprises.gouv.qc.ca/RQAnonymeGR/GR/GR03/GR03A2_22A_PIU_RecupDonnPub_PC/FichierDonneesOuvertes.aspx` returned **403 Cloudflare "Just a moment..." challenge** to curl → tier C for the file (a person downloads it in a browser every two months and uploads it). Size not known.
- Ontario, Alberta, Saskatchewan, Manitoba, Nova Scotia, others: not researched individually; Ontario and Alberta are paid/login in practice (not tested).

### 5. Labour list 1: Positive LMIA employers (ESDC)
- Dataset `90fed587-1364-4f33-a9ee-208181dc0b97` "Temporary Foreign Worker Program (TFWP): Positive Labour Market Impact Assessment (LMIA) Employers List", frequency `P3M`, OGL-Canada. 80 resources since 2014; now one XLSX per quarter.
- Latest: 2026Q2 (April–June 2026), published 30 Oct 2026: `https://open.canada.ca/data/dataset/90fed587-1364-4f33-a9ee-208181dc0b97/resource/2b94f80d-fa27-4d2e-9b90-6f67fe69bf50/download/tfwp_2026q2_pos_en.xlsx` (302 redirect to a signed Azure blob; follow redirects). 449,792 bytes, 7,353 rows.
- Columns: Province/Territory, Program Stream, Employer, Address (city, prov, postcode), Occupation (NOC 2021), Incorporate Status, Approved LMIAs, Approved Positions. **No business number**, so match by name + city/province only.
- Live test: "Tim Hortons" → 8 rows (e.g. Alma QC, Low Wage, 62020 Food service supervisors).
- Caveats (quotes from the file/metadata): "This list excludes all personal names, such as employers of caregivers or business names that use or include personal names." and "The employer name is manually entered in the system ... subject to potential data entry error and inconsistent spelling." Publication lag ~4 months after the quarter. Being listed shows an LMIA, not a real job offer to this person.
- Approach: load the last 4–8 quarters into Postgres; show "listed in quarter X" as a soft positive; absence is "couldn't confirm".

### 6. Labour list 2: Employers found non-compliant (IRCC/ESDC)
- Page: `https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/employers-non-compliant.html` (modified 2026-12-03).
- The table is loaded from **`https://www.canada.ca/content/dam/ircc/documents/json/non_compliant.json`** (`{"classes":..., "list":[...]}`). Fetched via Firecrawl: 1,576 records. Fields: `bn_operating, bn_legal, bn_address_en, reason, date, penalty_en, status_en` (+ FR). Despite the `bn_` prefix there is no business number, only names.
- `status_en` values: `Eligible` 808, `Ineligible - unpaid monetary penalty` 667, `Ineligible` (with "until <date>", e.g. "Ineligible until November 20, 2036") 101. Red flag: any "Ineligible"; caution: listed but "Eligible" (was penalised).
- **Network note:** direct curl to www.canada.ca from Bangladesh hung (no response in 120 s) for this page; Firecrawl (US) got it. The open.canada.ca and CloudFront files loaded fine. Must re-test from Render Singapore before relying on canada.ca.
- Terms (canada.ca, modified 2025-09-05, quote): "Unless otherwise specified you may reproduce the materials in whole or in part for non-commercial purposes, and in any format, without charge or further permission" (with attribution). Verdict: **allowed** (non-commercial, attribute, link).

### 7. Terms
- Open Government Licence – Canada (quote): "You are free to: Copy, modify, publish, translate, adapt, distribute or otherwise use the Information in any medium, mode or format for any lawful purpose." Attribution required. Verdict: **allowed** for the federal CSVs, LMIA files.
- CBR: **forbidden** (see 4).

### 8. Second sources
- GLEIF: 59,749 LEI records with legal address in CA (api.gleif.org, live). Useful only for larger firms.
- OpenCorporates: not tested this session.

### 9. Risks
- Federal-only coverage; most small employers that recruit (restaurants, farms, trucking) are provincial. A federal miss must say so.
- canada.ca may be unreachable from some networks (seen here); open.canada.ca/CloudFront worked.
- LMIA list has no BN and inconsistent spelling; numbered companies ("1295350 BC Ltd.") are common, so ask for the number.

### 10. Fallback for provinces
Guided self-check via CBR (person searches, sends a screenshot); OrgBook BC automated; Quebec file by manual bi-monthly download; ask Corporations Canada/ISED (ic.corporationscanada.ic@ised-isde.gc.ca is the API contact) whether CBR offers data access to NGOs.

## United States

**Tier: mixed, no national register.** NY and TX: A (state open data, SODA API, no key needed for a small volume). Florida: A via official bulk files (SFTP with a published public login; not tested by policy) but the search site is behind a Cloudflare challenge (C). California: D (Imperva/hCaptcha; its API is "available to government agencies only"). Delaware: E for automation (explicitly forbidden). Michigan: C (Cloudflare check). New Jersey: free name search form, B candidate (not tested beyond loading). Labour side: A (DOL OFLC disclosure XLSX + debarment list PDF).

### 1. Best routes by state
- **New York – data.ny.gov "Active Corporations: Beginning 1800"**, dataset `n9v6-gdp6`, SODA API, rows updated 2026-12-04.
  - Request: `https://data.ny.gov/resource/n9v6-gdp6.json?$where=current_entity_name like 'CONSOLIDATED EDISON%'&$limit=3`
  - Live result: `dos_id 28021, CONSOLIDATED EDISON COMPANY OF NEW YORK, INC., DOMESTIC BUSINESS CORPORATION, filed 1884-11-10, county New York`.
  - Fields include `dos_id, current_entity_name, initial_dos_filing_date, county, jurisdiction, entity_type` plus process/registered-agent/**chairman name and address** → use `$select` to fetch only entity fields (data minimisation).
  - Description (quote): "This dataset contains information on all active corporations as of the last business day of the specified month and year." So **active only**: a miss is not "closed". No status field.
  - Key: none needed for the test; Socrata app token optional (rate limits not tested).
  - Terms: OPEN-NY Terms of Use (PDF, last modified 8 March 2013): "You are welcome to freely download and use this Content as long as you abide by these Terms", and "So long as you are not doing anything malicious with NYS data, you may use it as you wish"; but also "You must not ... access the site through unauthorized means, including but not limited to, by using an automated device, script, bot, spider, crawler or scraper." The site publishes the API for programmatic use, so API use reads as authorised. Verdict: **allowed via the API (unclear wording; prefer a nightly bulk export + local search)**.
- **Texas – data.texas.gov "Active Franchise Taxpayers"**, dataset `9cir-efmm` (Comptroller), SODA API.
  - Request: `https://data.texas.gov/resource/9cir-efmm.json?$where=upper(taxpayer_name) like 'DELL TECHNOLOGIES%'&$limit=2`
  - Live result: `taxpayer_number 32106582219, DELL TECHNOLOGIES INC., ROUND ROCK TX, SOS file number 0806671479, sos_status_code A, right_to_transact_business_code A`.
  - Active taxpayers only. Status codes seen: `A` (meaning of other codes not checked). Terms not reviewed.
- **Florida – Division of Corporations (Sunbiz).**
  - Search `search.sunbiz.org/Inquiry/CorporationSearch/SearchResults?...` → **403 Cloudflare managed challenge** to curl.
  - Bulk: "The Division of Corporations offers free data downloads for informational purposes." Daily files (filings added that day) and quarterly files ("all active data"), via `https://sftp.floridados.gov` with a username and password **published on the official page** for the public. Not logged in or tested (policy: no password entry). Tier A in principle; someone on the team should confirm the file layout (Data Usage Guide page) and size.
- **California – bizfile Online:** Imperva/Incapsula (`_Incapsula_Resource` returned to curl); sheet says hCaptcha. Official API portal `calicodev.sos.ca.gov` (Azure API Management) lists "CBC API Production – California Business Entity Search APIs", but its API card says (quote): "This API provides business entity details and is available to government agencies only at this time." → **D** (guided self-check).
- **Delaware – ICIS entity search** `https://icis.corp.delaware.gov/Ecorp/EntitySearch/NameSearch.aspx`. Page text (quote): "The Division of Corporations strictly prohibits mining data. Excessive and repeated searches that may have a negative impact on our systems and customer experience are also prohibited. Use of automated tools in any form may result in the suspension of your access to utilize this service." Page also contains a captcha panel (`pnlCaptcha`). Status costs a fee (sheet). → **E** for automation; guided self-check only.
- **Michigan – MiBusiness Registry** `mibusinessregistry.lara.state.mi.us/search/business` → 403 "Verifying you are a human" (Cloudflare) → **C**.
- **New Jersey – DOR business name search** `https://www.njportal.com/DOR/BusinessNameSearch/Search/BusinessName`: plain ASP.NET POST form (`BusinessName`, antiforgery token), no captcha in the page. Not run; terms not reviewed. B candidate.
- **SEC EDGAR** (public companies only): `https://www.sec.gov/cgi-bin/browse-edgar?company=walmart&action=getcompany&output=atom` returned `WALMART STORES (0000217476)`; `https://data.sec.gov/submissions/CIK0000104169.json` → `Walmart Inc., state of incorporation DE, EIN 710415188, Bentonville`. Policy (quote): "Current max request rate: 10 requests/second" and "Please declare your user agent in request headers" (company name + admin email). Allowed, but irrelevant for most recruiting employers.

### 2. Labour side: DOL OFLC
- **Disclosure data** (page `https://www.dol.gov/agencies/eta/foreign-labor/performance`, read via Firecrawl; curl with our custom UA got 403, plain curl default UA got 200).
  - H-2B: `https://www.dol.gov/media/H-2B_Disclosure_Data_FY2026_Q4.xlsx` (77.0 MB, Last-Modified 12 Nov 2026), downloaded and parsed: 20,741 cases (sheet padded to 1,048,251 rows). Columns include `CASE_NUMBER, CASE_STATUS, DECISION_DATE, JOB_TITLE, EMPLOYER_NAME, TRADE_NAME_DBA, EMPLOYER_CITY, EMPLOYER_STATE, EMPLOYER_FEIN, NAICS_CODE, TOTAL_WORKERS_CERTIFIED, EMPLOYMENT_BEGIN_DATE/END_DATE` plus point-of-contact and attorney personal fields (drop them on import).
  - Example row: `H-400-26246-215336, Determination Issued - Certification, Dakota Pro Landscape Services, LLC, Williston ND, FEIN 46-5516614, Winter Crew Member, 2026-11-17 to 2027-04-30`.
  - `CASE_STATUS` values: Determination Issued - Certification (14,035); - Certification (Returned) (1,343); - Partial Certification (287); - Partial Certification (Returned) (21); - Denied (1,232); - Rejected (74); Withdrawn (3,749).
  - H-2A FY2026 Q4: 83.8 MB; LCA (H-1B) FY2026 Q4: 80.2 MB; PERM and Prevailing Wage files also exist. Quarterly, cumulative for the fiscal year.
  - The FEIN (EIN, format `NN-NNNNNNN`) lets us match a letter's EIN exactly.
- **Debarment list:** `https://www.dol.gov/agencies/eta/foreign-labor/program-debarments` serves `https://www.dol.gov/sites/dolgov/files/ETA/oflc/pdfs/Debarment_List.pdf` (7 pages; PERM, H-2A, H-2B tables: entity, type, location, start, end, violation). PDF only → parse monthly, red flag if the employer is listed and the end date is in the future. H-1B debarments: `https://www.dol.gov/agencies/whd/immigration/h1b/debarment` (not tested).
- Terms: dol.gov terms not reviewed in this session.

### 3–4. Numbers and statuses
- No national company number. EIN (`12-3456789`) appears in DOL files and on some letters; state file numbers differ by state (NY DOS ID numeric; TX SOS file number 10 digits; Delaware file number numeric). No check digits verified.
- Status: NY dataset active-only (no field); TX `sos_status_code` `A` seen.

### 8. Second sources
- GLEIF: 366,917 LEIs with US legal address. OpenCorporates: not tested.
- SAM.gov entity API (federal contractors, free key): not tested.

### 9. Risks
- The person rarely knows the state of incorporation; a NY/TX miss proves nothing. Many US job offers to Bangladeshis are scams with no real employer; the DOL disclosure match (employer + EIN + job + dates) is the strongest automated signal, and absence from H-2A/H-2B files for a claimed seasonal job is a meaningful "couldn't confirm".
- Several state sites block non-browser traffic (Cloudflare/Imperva) or forbid automation.

### 10. Lawful routes for D/E states
Florida official bulk files (team member logs into the public SFTP by hand); California: ask SOS whether NGO access to the CBC API is possible; Delaware: none automated (guided self-check, status costs a fee); OpenCorporates public-benefit API application (deferred in build plan) would cover many states.

## Australia

**Tier: A** (ASIC company dataset via the data.gov.au DataStore API, no key; ABN Lookup web services with a free GUID). Labour list: A/B (ABF register of sanctioned sponsors, JSON behind the official page).

### 1. ASIC company register (data.gov.au)
- Dataset "ASIC - Company Dataset" (`7b8656f9-606d-4337-af29-66b89b2eeefb`), CC BY 3.0 AU. Help file: "uploaded to Data.gov.au by ASIC every Tuesday"; contains "All currently registered companies", "Deregistered companies for the past year" and historical names; over 3 million records.
- Current resource: `company_202612.csv` (401.7 MB, tab-separated despite .csv; ZIP 79.5 MB), resource id `5c3914e6-413e-4a2c-b890-bf8efe3eabf2`. The resource id/name changes over time: read it from `package_show?id=asic-companies` before each refresh.
- **DataStore query works without a key** (live): `https://data.gov.au/data/api/3/action/datastore_search?resource_id=5c3914e6-413e-4a2c-b890-bf8efe3eabf2&q=TELSTRA%20GROUP&limit=3` → JSON incl. `TELSTRA GROUP LIMITED, ACN 650620303, APUB, LIST, REGD, ABN 56650620303`. Full-text `q`, pagination `limit/offset`; `filters={"ACN":"..."}` should work for exact number (not tested).
- Columns: Company Name, ACN, Type, Class, Sub Class, Status, Date of Registration, Date of Deregistration, Previous State of Registration, State Registration number, Modified since last report, Current Name Indicator, ABN, Current Name, Current Name Start Date. No officers.
- **Status codes (help file):** `REGD` Registered → active; `EXAD` "External administration (in receivership/liquidation)" → distressed; `SOFF` "Strike-off action in progress" → distressed; `DRGD` De-registered, `DISS` Dissolved by Special Act, `CNCL` Cancelled → closed; `NOAC` Not active, `NRGD` Not registered → closed/unknown; `PROV`, `DIV3`, `PEND` → unknown.

### 2. ABN Lookup (Australian Business Register)
- Covers companies **and** sole traders, partnerships, trusts, plus business names; status Active/Cancelled; state + postcode; GST.
- Web services: SOAP `https://abr.business.gov.au/abrxmlsearch/abrxmlsearch.asmx`; JSON `https://abr.business.gov.au/json/` (`AbnDetails.aspx`, `MatchingNames.aspx`). Needs a GUID. Live test without GUID: `MatchingNames.aspx?name=Telstra&guid=` → `{"Message":"The GUID entered is not recognised as a Registered Party","Names":[]}`.
- Registration (quote): "Access to the ABN Lookup web services is free of charge." You accept the web services agreement and "We will process your application and e-mail you an authentication GUID". Eligibility for foreign organisations: not stated.
- Agreement (version 9.9.7): "a non-exclusive non-transferable licence to access and use the ABN Lookup Web Services"; "you may, at your own risk, provide relevant extracts of the ABN Lookup Web Services to third parties." No rate limit stated. Verdict: **allowed**.
- HTML view without GUID also works: `https://abr.business.gov.au/ABN/View?abn=33051775556` → "Entity name: TELSTRA CORPORATION LIMITED ABN status: Active from 01 Nov 1999 ... Main business location: VIC 3000". Use the GUID route instead.
- Bulk: "ABN Bulk Extract" on data.gov.au (CC BY 3.0 AU), two ZIPs ~502 MB each (`public_split_1_10.zip`, `public_split_11_20.zip`, XML), refreshed 1 Dec 2026. Too big for the free Render plan; not needed if the GUID is obtained.

### 3. Numbers
- ACN: 9 digits (e.g. 051775556), weighted mod-10 check digit, verified on 3 live ACNs.
- ABN: 11 digits (e.g. 33 051 775 556), mod-89 check verified on 2 live ABNs (and a one-digit change fails). ABN of a company = 2 check digits + ACN.

### 4. Statuses: see 1 (ASIC) and ABN `Active`/`Cancelled` (ABN wording seen: "Active from 01 Nov 1999"; Cancelled not seen live).

### 5–6. Keys, terms: ASIC dataset no key, CC BY 3.0 AU (allowed with attribution). ABN GUID free (team registers with an email). Rate limits: none published.

### 7. Labour list: ABF register of sanctioned sponsors
- Page `https://www.abf.gov.au/about-us/what-we-do/sponsor-sanctions/register-of-sanctioned-sponsors` ("lists details of sponsors who have breached their sponsorship obligations since 18 March 2015", last updated 29/10/2026).
- The page loads its data from **`POST https://www.abf.gov.au/_layouts/15/api/Data.aspx/GetSanctionsData`** (Content-Type `application/json`, body `{}`), endpoint identified via OpenSanctions' source listing. Live: 200, 2.8 MB JSON, **1,850 records**, latest sanction date 2026-09-30. Fields: `tradingname, sponsorname, state, postcode, abn, sanctionimposed, obligationbreached, sanctionimposeddate, sanctionenddate, sanctioninfribreachnotice, sanctioninfrinoticedate, sanctioninfrinoticeamount, amountstatus`. Every record has an ABN → exact match by ABN.
- `sanctionimposed` values (top): "Sanction bar" 649, "Sponsorship cancelled and sanction bar" 384, "Sponsorship cancelled" 329 (+104 "Sponsorship Cancelled"), "Unsatisfactory - Sponsorship Cancelled" 94, "Sanction Bar" 85, "Sanction bar and infringement notice" 55, "Infringement notice" 47. Red flag if a bar is current (end date in future).
- There is **no public list of approved sponsors** (sheet: old immi URL 404); being absent from the sanctions list proves nothing.
- A "prohibited employers" page exists (`https://www.abf.gov.au/about-us/what-we-do/prohibited`, last updated 1/10/2026) but its content loads by script; not tested (Firecrawl credits ran out).
- Terms for abf.gov.au data: not reviewed (copyright page fetch returned nothing useful). OpenSanctions re-publishes it under CC BY-NC 4.0. Fetch once a day.

### 8. Second sources: GLEIF 54,112 AU LEIs. OpenCorporates: not tested.
### 9. Risks: weekly ASIC refresh (help file says use ASIC Connect for real time); DataStore resource id changes; ABN GUID approval time unknown.

## New Zealand

**Tier: A** (NZBN API, free with an approved subscription key; or free monthly bulk CSV under an agreement). Labour list (accredited employers): **D** (search exists but INZ terms forbid automation; no bulk list).

### 1. Registry
- **NZBN API** (MBIE): portal `https://portal.api.business.govt.nz/api/nzbn`. Quote: "There is no fee for using this API." Key via subscription; "Our API support team may request further information before the subscription can be approved." Sandbox keys exist. Rate limits/overseas eligibility: not stated.
  - Live test without key: `GET https://api.business.govt.nz/gateway/nzbn/v5/entities?search-term=Fonterra` → `401 "Access denied due to missing subscription key"` (gateway accepts the path; search parameter name not confirmed from docs). Documented example: `GET {host}/gateway/nzbn/v5/entities/9429000106078`.
  - Also a separate "Companies API" and "Companies Entity Role Search API" on the same portal (not tested).
- **Bulk data:** "a monthly snapshot of most of the publicly available information" on the Companies Register as CSV; download "free of charge, anytime" after access is granted under the Bulk Data Access Agreement (royalty-free licence "for research and business purposes"). Size not known.
- **Companies Register website** `https://app.companiesoffice.govt.nz/companies/app/ui/pages/companies/search?q=<name>` loads; results come by script (sheet: Fonterra → company numbers, NZBNs, Registered/Removed). Not used: the Companies Office points volume users to the API ("Anyone who searches for large volumes of data on the Companies Register ... could benefit from connecting directly").
- Terms (companies-register terms, last updated 18 Dec 2019): no automation clause; clause "Unlawful access or use of our services". Verdict: API **allowed**; website scraping unclear, not needed.

### 3. Numbers
- NZBN: 13 digits starting 94290..., GS1 (GTIN-13) check digit, verified on 9429000106078. Company number: numeric (e.g. Fonterra entries in sheet), no check digit known. INZ search needs "all 13 digits" of the NZBN.

### 4. Statuses
- Sheet saw "Registered" and "Removed". Full NZBN status list is in "NZBN reference data - March 2023.xlsx" on the portal (not downloaded). Map Removed → closed; liquidation/receivership values must be confirmed from that file.

### 7. Labour list: INZ accredited employer list
- Page `https://www.immigration.govt.nz/work/requirements-for-work-visas/approved-employers/accredited-employer-list/`: search by full 13-digit NZBN or ≥3 characters of name; "The list of employers is updated daily."; "Some employers have chosen not to be published in the search results".
- The page's own XHR is `POST /list-api/getAPIResults/` (multipart: `query`, `collection=2`, `page`), found in its JS. **Not called**, because INZ terms of use (quote): "use any scraping, deep-linking, harvesting, or data mining robot or spider, automation, or any similar data gathering, extraction or monitoring method with respect to Immigration New Zealand's websites or systems. You must access the Immigration New Zealand website via standard web browsers only, and not by any other method, unless we agree otherwise." → **forbidden** without INZ's agreement.
- No bulk list: past lists were released only under Official Information Act requests (fyi.org.nz, e.g. list as at 15 Feb 2024).
- Route: guided self-check (person searches and sends a screenshot), or write to INZ/MBIE asking for agreement ("unless we agree otherwise") or a periodic list via OIA (OIA@mbie.govt.nz per data.govt.nz request page).

### 8. Second sources: GLEIF 4,160 NZ LEIs. OpenCorporates: not tested.
### 9. Risks: subscription approval may ask questions about a foreign NGO; employers who opt out of the INZ list.

## Fiji

**Tier: B** (plain-HTTP JSON behind the official digitalFIJI "Buy Information" entity search; no login, no CAPTCHA; terms unclear). Labour list: none public that is machine-readable.

### 1–2. Registry endpoint (Registrar of Companies, digitalFIJI)
- Page: `https://roc.digital.gov.fj/BuyInformation/Search` ("To use this service, no login is required but a valid email address is needed" - only for buying documents; the search itself needs no email).
- Flow (ASP.NET + Kendo grid; session cookie + antiforgery token):
  1. `GET /BuyInformation/Search` → cookie + `__RequestVerificationToken`.
  2. `POST /BuyInformation/Search` form `SearchNumber=<no>&SearchName=<name>&__RequestVerificationToken=...` (header `X-Requested-With: XMLHttpRequest`) → returns the result count.
  3. `GET /BuyInformation/GetSearchResults?take=5&skip=0&page=1&pageSize=5` → JSON `{"Data":[...],"TotalRecords":n}`.
- Live tests:
  - Name "FIJI AIRWAYS" → `TotalRecords 12574` (fuzzy), top rows: `FIJI AIRWAYS, I2258, BUSINESS NAME, CEASED`; `FIJI AIRWAYS AVIATION ACADEMY, 2019RB003823, BUSINESS NAME, ACTIVE`; `FIJI AIRWAYS CORPORATION LIMITED, 12929, COMPANY, DE-REGISTERED`; `FIJI AIRWAYS HOLIDAYS, RCBS2019F2877, BUSINESS NAME, ACTIVE`; `FIJI AIRWAYS SERVICES PTE LTD, 2022RC000786, COMPANY, ACTIVE`.
  - Number "2022RC000786" → exactly 1 record (FIJI AIRWAYS SERVICES, COMPANY, ACTIVE).
- Fields: `EntityName, EntityNumber, Type (COMPANY / BUSINESS NAME), Status, LegalElement (LIMITED / PTE LTD ...), Url`. No address.
- The name-reservation search (`/NameSearch/GetNameSearchList`) gives only "Unavailable" names, no number/status: not useful.

### 3. Search by: both. Number formats seen: `12929` (old company), `2022RC000786` (company, year+RC+6 digits), `2019RB003823` and `RCBS2019F2877` (business names), `I2258` (old business name). No check digit known. Name input is cleaned to `[A-Z0-9 .,()&-[]{}']` and upper-cased by the page.

### 4. Statuses seen: `ACTIVE` → active; `CEASED`, `DE-REGISTERED` → closed. Others (e.g. struck off, in liquidation) not seen.

### 5. No key, free search; documents cost money (sheet). Rate limit unknown. Requests used: 6 in total.

### 6. Terms: `https://mobile.digital.gov.fj/TermsOfUse` (digitalFIJI): no clause on automation; "We reserve all rights to deny or restrict access ... or to block access from any Internet address"; "No part of the Contents may be reproduced, transmitted, distributed ... or used in any way without the prior written approval of the Government." Verdict: **unclear** → like Brunei, email the Registrar / Ministry of Communications before going live (address on the terms page was obfuscated; not captured).

### 7. Labour list
- Fiji Immigration publishes a "Qualified Employers List" (ministerial direction 1 May 2024; ~150 frequent sponsors, per Fiji Times) for priority processing; the list itself was not found on the site in this session.
- **Permit Letter Verification**: `https://immihub.immigration.gov.fj/FIDPortal/view-permit-letter` (linked from immigration.gov.fj). Single-page app with **reCAPTCHA** → D: worth adding to the guided self-check and the document-fraud part (person verifies the work permit letter themselves).

### 8. Second sources: GLEIF 44 FJ LEIs (negligible). OpenCorporates: not tested.
### 9. Risks: session/antiforgery flow can break when the site changes; fuzzy search returns thousands of rows (take top 5 and match locally); old site version strings (`_t=2.1.04.1`).

## Summary
- Canada → A → federal CSVs (open.canada.ca, daily, OGL) in Postgres + LMIA positive XLSX (quarterly) + non-compliant JSON; BC via OrgBook API; other provinces only guided self-check (CBR forbids automation).
- United States → A per state where open data exists (NY data.ny.gov n9v6-gdp6, TX data.texas.gov 9cir-efmm, FL bulk SFTP) + DOL OFLC H-2A/H-2B/LCA XLSX and debarment PDF; CA D, DE E (forbidden), MI C.
- Australia → A → ASIC company dataset via data.gov.au DataStore API (no key) + ABN Lookup JSON (free GUID) + ABF sanctioned-sponsors JSON (1,850 records with ABN).
- New Zealand → A → NZBN API (free, approved key) or monthly bulk CSV; accredited-employer list D (INZ terms forbid automation).
- Fiji → B → roc.digital.gov.fj BuyInformation JSON (name or number, Active/Ceased/De-registered); terms unclear, ask first; work-permit letter check is reCAPTCHA (guided).
