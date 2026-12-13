# check_company: registers, gaps, normalised output, Bangladesh agencies, code weaknesses

7 Dec 2026. Scope: `check_company(country, name/number)` as a standalone product (00-brief.md). Read: `navigator-bot/src/verify/` (catalog.ts, catalog-types.ts, access.ts, sources.ts, every file in sources/, lookup.ts, service.ts, types.ts, core/), `navigator-bot/src/agencies/registry.ts`, `company-verification/` (captcha-inventory.md, hard-countries.md, browser-use-guide.md, paid-access-plan.md, research/gulf.md, sea.md, europe.md, mena-africa.md, cross-country.md).

How things were checked, so nothing here is overstated:
- "Code" means read in the source file; nothing in section 1 was re-run against the live registers today, except where a line says "live 7 Dec".
- "Live 7 Dec" means a plain curl from a Bangladesh connection on 7 Dec 2026 (status code and page content read), not a full search.
- "Snippet-only" means seen in web-search results or a third-party page, not opened on the official site.

## 1. Per country in the catalog

catalog.ts holds 30 countries. The mode below is the one the API reports today (`effectiveMode`: "automatic" only if a source in `SOURCES` is switched on; a catalog "automatic" with no source becomes "coming_soon").

Field key for "returns": L = legal name (Latin), LS = local-script name, N = number, S = status, A = activity, Ad = address/town, D = incorporation date, O = officers. A field the register has but our code deliberately skips is marked "(skipped)".

### 1.1 Automatic (a source is switched on)

**Singapore (sg)**: ACRA "Entities Registered with ACRA" on data.gov.sg (Collection 1), live datastore API, no key (`sg-acra.ts`).
- Input: UEN (`196800306E`, `53014731M`, `T08LL1234A`) or name (full-text `q`).
- Returns: L, N, S, legal form, uen_issue_date (D), street + postal code (Ad). No A, no O, no LS.
- Status words: `Registered`, `Deregistered`. Coarse: no liquidation or "gazetted to be struck off".
- Barrier: rate limit 4 calls/10 s without a key. Number miss is weak (open list lags weeks; non-ACRA UENs missing).
- Gap inside the same portal: Collection 2, "ACRA Information on Corporate Entities" (27 monthly CSVs by first letter, also on the datastore API). Live 7 Dec: resource `d_acbc938ec77af18f94cecc4a7c9ec720` answered and lists `entity_status_description`, `primary_ssic_description` (A), `former_entity_name1..15`, `annual_return_date`, `account_due_date`, `no_of_officers` (a count, no names). Its status list (research/sea.md, read from the Q file) has about 27 values, including `Live Company`, `Gazetted To Be Struck Off`, `In Liquidation - …`, `Struck Off`, `Amalgamated`. Using it would turn Singapore's coarse status into a full one. Name search needs the right letter file.

**Maldives (mv)**: Maldives Business Registry search, HTML fragment (`mv-mbr.ts`).
- Input: one box, name (3+ characters) or number exactly as printed (`C-0024/1988`; `C0024/1988` finds nothing).
- Returns: L, N, S, kind badge (Company, Business Name…). Address, managing director, board and shareholders are on the details page (skipped, by design).
- Status words: `Registered`, `Issued`, `Winding Up`. Others unseen.
- Barrier: none (Cloudflare in front); search capped at 18 results; no published terms (switched on as a project decision).

**Jordan (jo)**: Companies Control Department (CCD) inquiry pages, ASP.NET form post (`jo-ccd.ts`).
- Input: 9-digit national establishment number, or the Arabic name (Latin names are refused).
- Returns: LS only (names are registered in Arabic), N, legal type, registration number + date (D), S, governorate (Ad). Capital and phones skipped. No A, no O.
- Status words: `قائمة` (active), `تحت التصفية` (under liquidation), `مفسوخة`/`مفسوخه` (dissolved), `مشطوبة` (struck off), `دمجت` (merged); `حولت` (converted) is known from CCD's status-change page but unmapped.
- Barrier: .gov.jo times out from Bangladesh; works from the bot's server and GitHub. No terms. Sole traders are not in CCD (they are with the Ministry of Industry, Trade and Supply), so a number miss is weak.

**Romania (ro)**: ANAF taxpayer web service v9 (`ro-anaf.ts`).
- Input: CUI only (2-10 digits with check digit, optional `RO`). No name search.
- Returns: L, N, legal form, full address + town, registration date, trade-register number (`J…`). CAEN activity is in the reply but not read. No O.
- Status words (built from three fields): `INREGISTRAT`, `TRANSFER(SOSIRE)`, `RELUARE ACTIVITATE`, `INACTIV`, `SUSPENDARE ACTIVITATE`, `INTRERUPERE ACTIVITATE`, `RADIERE`/`RADIAT`.
- Barrier: 1 request/s. Shows tax registration, not winding-up.

**Cambodia (kh)**: Ministry of Commerce Search Entity JSON (`kh-moc.ts`).
- Input: name (starts-with; legal-form words stripped) or Single ID (8 or 10 digits).
- Returns: L, LS (Khmer, kept in `extra` only), N, company type, S, reg_date (D), district/province (Ad). Directors on the per-record endpoint (skipped).
- Status words: only `APPROVED` is ever shown; closed companies disappear, so closure is invisible and every miss is weak.

**Cyprus (cy)**: Registrar of Companies public search, HTML (`cy-drcor.ts`).
- Input: name (starts-with) or number with prefix (`HE 165`; Greek look-alike letters folded).
- Returns: L or Greek name, former names, N, type, S. No address, date, A or O on the result list.
- Status words (15, all mapped): `Εγγεγραμμένη` (registered), `Διαγραμμένη` (struck off), reminder letter sent, three-month strike-off notice, voluntary/creditors'/court liquidation, in liquidation, under administration, provisional liquidator, dissolved after liquidation, dissolved by merger.

**Belarus (by)**: Ministry of Taxes State Register of Payers REST API (`by-grp.ts`).
- Input: UNP (9 digits) only. The name search is behind an image CAPTCHA and is not used.
- Returns: LS (Russian full + short name), N, full address, registration date (D), S. Liquidation date `dlikv` not read.
- Status words: `Действующий`, `В процессе ликвидации`, `Ликвидирован`. Others (e.g. "inactive payer over 12 months", shown on the public page) unmapped.
- Barrier: none technical; sanctions decision taken by BRAC 5 Dec.

**France (fr)**: API Recherche d'entreprises (`fr-rne.ts`).
- Input: SIREN (9 digits, Luhn) or SIRET (14 → SIREN), or name.
- Returns: L, N, nature_juridique, head-office address + commune, creation date, acronym. NAF activity and `dirigeants` are in the reply but not read.
- Status: `A` (active), `C` (ceased). Non-published companies come back with no name and status unknown.

**Serbia (rs)**: APR open-data JSON, loaded monthly into Postgres (`rs-apr.ts`, snapshot).
- Input: matični broj (8 digits) or name (folded words).
- Returns: L, N, legal form, municipality, founding date. No A, no O.
- Status words: `Активан`, `У ликвидацији`, `У принудној ликвидацији`, `У стечају`. Closed and struck-off companies and sole traders are absent from the file, so a miss is weak and "closed" can never be shown.
- Data age: the file's own cut-off (`DatumPreseka`, 2026-11-30 on 6 Dec) is about a month behind.

**Mongolia (mn)**: GASR open data `entities.csv`, loaded every 14 days (`mn-gasr.ts`, snapshot).
- Input: 7-digit register number (or 10-digit state registration number), or name (Cyrillic, or Latin matched against a fixed transliteration).
- Returns: LS (Cyrillic), transliterated L, both numbers, legal form, registry unit (Ad), address, founding date.
- Status words: `Хэвийн`, `Хориг тавьсан`, `Хэсэгчилсэн хориг тавьсан`, `Татан бууж байна`, `Улсын бүртгэлээс хасагдсан`, `Татан буугдсан`, `Нэгдсэн`, `Нийлүүлсэн`, `Хуваасан`, and empty (about 6,000 rows).

**Brunei (bn)**: One Common Portal entity search JSON (`bn-ocp.ts`).
- Input: name (contains) or `RC`/`P` + 8 digits.
- Returns: L, N, entity type, registration date, status, mukim + district. Street address skipped (business names are often a home).
- Status words (portal enum 1-15): `Registered`, `Active`, `Ceased`, `Removed`, `Undergoing Striking Off`, `Struck Off`, `Undergoing Winding Up` (+ Creditor, Court), `Dissolved`, `Undergoing Dissolution` (Voluntary, Creditors, Court), `Non-Compliance`.

### 1.2 Source written but off

**Fiji (fj)**: digitalFIJI ROC search (`fj-roc.ts`, `enabled: false`). Input name or number (`2022RC000786`); returns L, N, type, S (`ACTIVE`, `CEASED`, `DE-REGISTERED`). Off because the terms forbid reproduction without written approval. Mode today: coming_soon.

### 1.3 Catalog says "automatic" but no source exists

**United Kingdom (gb), Japan (jp), South Korea (kr)**: no file in `sources/`, not in `SOURCES`. The API reports them "coming_soon". hard-countries.md lists Japan among countries "the bot searches itself", which the code does not do. Japan's catalog entry points to OTIT and ISA lists (supervising and support organisations, not employers).

### 1.4 Guided (a person can search; a program is stopped)

Browser Use column: "yes" = only a CAPTCHA or bot check stands in the way, so the owner's Browser Use decision (cloud browser, CAPTCHA solving, proxies) can make it automatic; "person" = a national-ID login blocks everyone else, so it stays a person's step.

| Country | Register (URL) | Input | Returns | Status words | Barrier | Browser Use |
|---|---|---|---|---|---|---|
| Saudi Arabia (sa) | MoC company search (mc.gov.sa … Commercial-data.aspx) | CR / unified number | not seen | not seen | Nafath login (Saudi ID or Iqama), seen 5 Dec | person |
| | ZATCA VAT taxpayer lookup https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx | unified number (700…) | Arabic name, "Registered with VAT: Yes/No" | "Validated successfully" | reCAPTCHA Enterprise | yes; proves VAT registration only (businesses under SAR 375,000 a year need not register) |
| | CR certificate QR code (paper) | the QR | activities, registration date, annual confirmation date, managers | not recorded | none (person scans) | person (needs the paper) |
| | Wathq API (paid) | CR / unified number | status, basic data (SAR 5), managers/owners (people, don't call) | from `/lookup/status` (unread) | Saudi ID/Iqama account holder, SAR 5,000 prepaid | n/a (contract route) |
| Kuwait (kw) | MOCI eReg https://info.ereg.moci.gov.kw/COMPANY_SEARCH.aspx | name or number (form unseen) | unseen | unseen | AWS WAF CAPTCHA (risk-based) | yes; first run must also confirm no login behind it |
| UAE (ae) | Invest in Dubai licence search https://app.invest.dubai.ae/search-license | licence no., DUL no., English or Arabic name | unseen | unseen | hCaptcha + Akamai; 403 from Bangladesh | yes, with a UAE/residential proxy; mainland Dubai only |
| | Abu Dhabi Tahaqaq (tamm.abudhabi) | licence number (`CN-1002016`) | JSON licence data | unseen | UAE PASS login since Dec 2026 | person |
| | Federal NER (growth.gov.ae) | | | | UAE PASS login + Google CAPTCHA | person |
| Italy (it) | Registro Imprese free search https://registroimprese.it | name or partita IVA / codice fiscale (11 digits) | name, town, activity, status | `Registrata` (only one seen) | invisible reCAPTCHA Enterprise | yes |
| Malaysia (my) | SSM e-Search https://www.ssm.com.my/Pages/e-Search.aspx | number only (12-digit `196001000142` or old `3813-K`) | name for the number | unseen | reCAPTCHA v2 checkbox | yes; name search exists only in paid products |
| Oman (om) | Oman Business Platform https://www.business.gov.om/portal/searchEstablishments | name or CR number | unseen | unseen | BotDetect image CAPTCHA | yes |
| Bahrain (bh) | Sijilat https://www.sijilat.bh/public-search-cr/search-cr-2.aspx | CR number (`11700-15`, one row per branch) or English/Arabic name | CR-branch, name, dates, status; activities via `CRdetails/ActivityFetch` | `ACTIVE`, `DELETED WITH PAYMENT`; full list from `Common/AdvanceSrch_lookup` (unfetched) | none technical; JSON endpoint base URL not pinned; terms unclear | yes, but not needed: one browser session to read the endpoint, then plain HTTP |
| Laos (la) | NED http://ned.moic.gov.la/Search.asp ; eBRS https://ebrs.moic.gov.la/#/publicSearch | English/Lao name, enterprise no. (10), TIN (12), `R`+8 | name, province, status | `Active`, `Suspended Enterprise Registration Certificate`, `Cancelled`; eBRS adds `Under Liquidation`, `Dissolved`, `Merged`, `Divided` | terms (data service is state-only); NED is plain http | yes technically; recruitment suspended to end 2026 |
| Mauritius (mu) | CBRD search https://onlinesearch.mns.global/ | name, file no., BRN | status column | unseen | Cloudflare Turnstile | yes (paid MNS API from about USD 85/yr is the cleaner route) |
| Russia (ru) | EGRUL https://egrul.nalog.ru ; pb.nalog.ru | INN (10), OGRN (13), Cyrillic name | name, INN, end-of-activity date | `Действующая организация`, `Деятельность прекращена`; EGRUL shows dates instead | image CAPTCHA at times; sanctions question | yes, after a sanctions decision |

### 1.5 Fallback (no usable public register)

- **Qatar (qa)**: MOCI register needs a Tawtheeq/NAS login and the company's consent → person (the company produces a "Regulatory Record Report"). Catalog points only to the QFC public register (QFC firms only; statuses `Licensed`, `Licensed - In Liquidation`, `Licensed - Inactive`, `… Suspended`, `Under Deregistration`, `Frozen/Suspended by Court Order`, `Licence Withdrawn by QFCA`, `License Voluntarily Withdrawn`, `Not Licensed`). See 2.3 for a new MOCI page that may change this.
- **Portugal (pt)**: register and EU e-Justice refuse Bangladesh (geo-block) plus reCAPTCHA; VIES terms forbid our use. With Browser Use's proxies the geo-block is no longer a barrier, so the certidão permanente search could move to "yes" (reCAPTCHA only); terms still to read.
- **Iraq (iq)**: Ministry of Trade search returns nothing; Kurdistan trade-name search shows names only.
- **Lebanon (lb)**: Ministry of Justice register search returns empty pages; CCIB member directory only (no number, no status).
- **Congo (cg)**: no public search; ACPCE by email; DRC has rccm.cd (`En activité`).

### 1.6 Summary of what Browser Use changes

- Can become automatic (CAPTCHA or bot check only): Kuwait, Oman, Malaysia (number only), Italy, Dubai mainland (with proxy), Saudi ZATCA VAT check (VAT status only, not CR status), Mauritius, Laos, Russia (policy), Portugal (with proxy), Belarus name search. Bahrain needs no CAPTCHA work at all.
- Stays a person's step (login): Saudi MoC company search (Nafath), Qatar MOCI (Tawtheeq + company consent), Abu Dhabi Tahaqaq and the federal NER (UAE PASS).
- Before switching any of these on, run one Browser Use search per site and record the full status vocabulary, because for Kuwait, Oman, Malaysia, Dubai and Mauritius we have never seen a result page.
- access.ts still says "the bot never solves, skips or hands off these checks to a solving service"; captcha-inventory.md and browser-use-guide.md say the same. That policy text now contradicts the owner's decision and has to be rewritten with the product.

## 2. Gaps for the top destinations

Twelve destinations from the brief. "Live 7 Dec" = opened by curl from Bangladesh today; "snippet-only" = search results or third-party pages only.

### 2.1 Saudi Arabia
- **Musaned licensed recruitment offices** (Ministry of Human Resources and Social Development, HRSD). HRSD news says Musaned lets people "review a list of local recruitment offices and companies that are licensed" (https://www.hrsd.gov.sa/en/media-center/news/141646). Covers Saudi recruitment offices (the Bangladeshi agency's Saudi counterpart), mainly for domestic workers. https://www.musaned.gov.sa answered 307 (redirect) 7 Dec; the list itself not opened. Snippet-only for the list.
- **Chamber subscription certificates**: Jeddah Chamber has a document-verification service by reference number (https://www.jcci.org.sa/en/faqs); MoC says the new CR QR also covers chamber subscription (mc.gov.sa news). Verifies a document a person holds, not a search. Snippet-only.
- **Nitaqat inquiry** (HRSD service "الاستعلام عن نطاق المنشأة", https://www.hrsd.gov.sa/en/ministry-services/services/الاستعلام-عن-نطاق-المنشأة): would show an establishment's Saudisation band, which decides whether it can get visas. Whether it works without a Qiwa login is unknown. Snippet-only; worth one Browser Use look.
- No new public CR register found. Wathq (paid, Saudi ID holder) remains the only machine route to CR status.

### 2.2 Malaysia
- No public company search beyond SSM e-Search. SSM paid routes (e-Info API, SSM Search by Infomina) are in paid-access-plan.md.
- **JTKSM licensed private employment agencies (APS)**: JTKSM guidance tells employers to confirm an agency is licensed "on the JTKSM website" (https://jtksm.mohr.gov.my/sites/default/files/2023-06/Panduan%20Mengenai%20Peranan%20Agensi%20Pekerjaan%20Swasta.pdf per search snippet), but no public searchable list was found. Snippet-only, not found.
- **CIDB contractor registration** (construction employers): CIMS has a personnel directory; a public contractor lookup was not confirmed (https://www.cidb.gov.my/eng/contractor-registration/). Snippet-only.
- **Labuan FSA REEFS** (https://coral.labuanfsa.gov.my/reefs): Labuan companies only; timed out from Bangladesh 4 Dec (research/sea.md).

### 2.3 Qatar
- **Qatar Business Map (MOCI, BETA)**, https://businessmap.moci.gov.qa/reports. Live 7 Dec: the page loads (200) with no login wall. Its JavaScript bundle (3.4 MB) carries per-establishment fields `licenseNumber`, `businessRegistrationNumber` (CR), `registrationStatus` / `registrationEnglishStatus`, `licenseEnglishStatus`, `registrationIssueDate`, `registrationExpiryDate`, `licenseIssueDate`, `legalForm`, `capitalAmount`, `classification` (activity), `branchCount`, street and building; no CAPTCHA strings were found in it. A third-party guide (lookuptax.com, 12 Nov 2026) says it is searched by the commercial licence (CP) number, not the CR number, and shows registration status and expiry. The data endpoint was not found in the bundle and no search was run. If it holds, Qatar moves from "fallback" to automatic or Browser Use, without a Qatari ID. Highest-value lead in this section.
- **Public register of firms under liquidation or closed** (MOCI Single Window), https://investor.sw.gov.qa/wps/portal/investors/services/closed-firms: by CR number, no login per the same guide; shows closure only, never "active". Live 7 Dec: 302 redirect, content not seen.
- **MOI "Inquiry on Company's ID Particulars"** (portal.moi.gov.qa): needs the company's establishment ID and the signatory's QID, image CAPTCHA. Personal ID needed → not usable.
- **Qatar Chamber directory** (qatarcid.com): self-reported member listings searchable by CR; not a register. Snippet-only.

### 2.4 UAE
- **Dubai Pulse `ded_license_master-open`** (DED licences, mainland Dubai), https://www.dubaipulse.gov.ae/data/ded-licenses/ded_license_master-open, plus `ded_commerce_registry-open` and `ded_license_partners-open` (partners are people: don't load). Download after accepting terms; "confirmation within 14 days". Catalogue dates conflict (last updated 22 Apr 2024 on the dataset page; 20 Nov 2025 in a listing). Timed out from Bangladesh 7 Dec. Snippet-only. If current, mainland Dubai becomes a free snapshot source.
- **MOHRE licensed domestic-worker recruitment offices**: MOHRE news tells people to check the list of approved offices on mohre.gov.ae (https://mohre.gov.ae/en/media-center/news/5/9/2023/…). Agencies only. Snippet-only.
- DIFC public register (browser-only, statuses known), DMCC directory (no status), ADGM (terms forbid automation): research/gulf.md.

### 2.5 Kuwait
- **PAM licensed domestic-labour offices**: third-party guides say PAM publishes the list on manpower.gov.kw; PAM figures in news (448 offices, Aug 2024, Arab Times). No official page opened. Snippet-only.
- e.gov.kw lists a MOCI "Inquire about License issuing status" service (https://www.e.gov.kw/sites/kgoenglish/Pages/eServices/MOCI/LincenseIssue.aspx); scope unknown; e.gov.kw returned 403 to Bangladesh and the US on 4 Dec. Snippet-only.

### 2.6 Oman
- No new register found. opendata.gov.om has aggregates only (research/gulf.md). Ministry of Labour quick inquiries need an application number plus CR or civil number and a CAPTCHA (person-level data). OCCI has no public membership check.

### 2.7 Singapore
- **ACRA Collection 2** (see 1.1): live 7 Dec, full statuses, activities, former names. Use it.
- **MOM Employment Agencies & Personnel Search**, https://service2.mom.gov.sg/eadirectory. Live 7 Dec: loads (200), a PrimeFaces form; no CAPTCHA string in the page. MOM's FAQ says it shows licence status and an "Under revocation / suspension / surveillance" tab. Agencies only (licence numbers like `14C7069`). Terms not read.

### 2.8 Maldives
- Nothing new. The Xpat online system (employer registration and quota) is employer-login only; Xpat work-permit verification needs the worker's details.

### 2.9 Jordan
- **CCD's own extra pages** (research/mena-africa.md): dissolved/struck-off list `Liquid.aspx`, insolvency register `Search/insol`, legal status by national number `bylink11_Legal.aspx`. Same site and barrier as the live source; not yet used.
- **opendata.gov.jo CCD datasets** "Registared Companies" / "…and still active" (XLS, 16 Jul 2025): refused every connection 4 Dec. Snippet-only.
- **Ministry of Industry, Trade and Supply sole-trader register**: 12,449 new sole proprietorships in H1 2026 (Petra), but no public online search found. Snippet-only. This is why a CCD number miss stays weak.

### 2.10 Bahrain
- **LMRA lists**, live 7 Dec:
  - Approved employment offices: https://lmra.gov.bh/en/page/show/318, "The list is updated on 03/12/2026", PDF https://lmra.gov.bh/files/cms/shared/approved-employment-offices3-dec-2026en.pdf (2 pages, read): CR number, CR name, phone, licence expiry date, address, by governorate.
  - Supply agencies (domestic): https://lmra.gov.bh/en/page/show/338; cancelled offices: https://lmra.gov.bh/en/page/show/571 (not opened).
  - Agencies only, keyed by CR number, so they join to Sijilat. A snapshot source, weekly.
- OpenCorporates holds 70,576 Bahraini companies (paid key): research/gulf.md.

### 2.11 Italy
- **Agenzia delle Entrate "Verifica partita IVA"**, https://telematici.agenziaentrate.gov.it/VerificaPIVA/Scegli.do. Live 7 Dec: redirects to `telemanagrafici.agenziaentrate.gov.it/VerificaPIVA/Scegli.do` (200); the form has an image CAPTCHA (`inCaptchaChars`, audio option). Per guides (fiscomania.com, money.it), it returns the holder's name and `attiva` / `sospesa` / `cessata` with start and cessation dates. Official, free, by partita IVA: Browser Use "yes". Covers every VAT-registered business, including sole traders that Registro Imprese may list differently.
- OpenAPI (private reseller of InfoCamere data, about €0.05 a check): paid-access-plan.md.

### 2.12 Romania
- **ONRC open data on data.gov.ro** ("Firme înregistrate la Registrul Comerțului până la …", OD_FIRME.CSV about 697 MB, OD_STARE_FIRMA.CSV about 92 MB, status nomenclature in a companion dataset): research/europe.md saw the dataset page through Firecrawl; data.gov.ro timed out from Bangladesh 4 Dec and 7 Dec. Would add name search and the trade register's own statuses (including insolvency) on top of ANAF's tax status. Not verified beyond the dataset page.
- ONRC portal search (RECOM/InfoCert) needs an account and payment.

## 3. Normalised output

The brief takes judgement out of the product, so the existing `Verdict` (`found_active`, `red_flag`, `cannot_confirm`, `cannot_check`) has to go: `red_flag` is a judgement, and "found_active" mixes a lookup outcome with a status. The product returns facts in four separate parts: what happened, what the register says, how well the name fits, and how old and from where.

### 3.1 Shape

```
{
  "version": "2",
  "country": "jo",
  "query": { "number": "200012583", "name": "Arab Bank", "nameLocal": null },
  "outcome": "found" | "not_found" | "ambiguous" | "needs_person_step" | "unavailable" | "unsupported" | "invalid_input",
  "outcomeDetail": "number_matched" | "unique_exact_name" | "several_candidates" | "results_cut_off" | "number_format_invalid" | "name_script_not_searchable" | "register_down" | "snapshot_too_old" | "login_required" | …,
  "record": {                                  // when outcome = found
    "legalName": "…",                          // as registered, any script
    "legalNameLatin": "…" | null,              // the register's own Latin name, or our transliteration (flagged)
    "legalNameLatinIsTransliteration": true,
    "formerNames": [],
    "number": { "value": "200012583", "scheme": "jo_national_establishment_no", "asPrinted": "…" },
    "otherNumbers": [{ "scheme": "jo_ccd_registration_no", "value": "26" }],
    "legalForm": { "register": "مساهمة عامة محدودة", "en": "public shareholding company" },
    "status": {
      "class": "active" | "restricted" | "winding_up" | "closed" | "unknown",
      "registerWord": "قائمة",
      "registerWordEn": "active",
      "statusDate": null,                      // when the register gives one
      "granularity": "full" | "coarse"         // coarse: the register can't show winding-up (sg Collection 1, kh, ro, rs)
    },
    "registeredOn": "1930-01-01",
    "address": { "text": "…", "town": "Amman" },
    "activity": null,
    "officers": "not_returned",                // never returned by this product
    "registerUrl": "https://portal.ccd.gov.jo/search/bylink11.aspx"
  },
  "candidates": [ { …record, "nameMatch": … } ],   // when outcome = ambiguous (max 5), with total and whether cut off
  "nameMatch": {
    "result": "exact" | "close" | "different" | "not_comparable" | "not_given",
    "reasons": ["spelling_slip" | "words_missing" | "extra_words" | "legal_form_differs" | "former_name" | "transliterated" | "different_script"],
    "score": 0.92,
    "typed": "Arab Bank", "comparedWith": "البنك العربي"
  },
  "coverage": {
    "covers": "every Jordanian company, including closed ones; not sole traders",
    "missMeans": "absent" | "weak",            // weak: a miss is not evidence the company doesn't exist
    "missReason": "sole traders are registered with another ministry"
  },
  "proves": ["…"], "doesNotProve": ["…"],      // fixed sentences per source and outcome, see 3.4
  "data": {
    "mode": "live" | "cache" | "snapshot" | "person_screenshot",
    "checkedAt": "2026-12-07T10:00:00Z",       // when our request hit the register (or the cache entry was made)
    "registerCutOff": "2026-11-30" | null,     // snapshot's own date (APR DatumPreseka), never our load time
    "loadedAt": "…" | null,
    "cacheAgeSeconds": 0
  },
  "source": {
    "id": "jo-ccd", "version": "1", "authority": "Companies Control Department (CCD), Jordan",
    "kind": "company_register" | "tax_register" | "licence_list" | "permission_letters",
    "access": "api" | "http" | "bulk" | "browser" | "person",
    "licence": "none published", "attribution": null
  },
  "personStep": { "url": "…", "steps": ["…"], "evidenceToken": "…", "expiresAt": "…" }   // when needs_person_step
}
```

Rules:
- `outcome` is about the lookup, `status.class` about the company. "Found, closed" is `found` + `closed`, not a red flag.
- A name search counts as `found` only with exactly one exact match among all the register's results, as now. A close match, several exact matches or cut-off results → `ambiguous` with candidates.
- By number with a name given: `found`, and the name is reported in `nameMatch`. The caller decides what a different name means (the old "number_name_mismatch" judgement moves to the caller).
- A register that fails → `unavailable`, never `not_found`. A snapshot past its age limit → `unavailable` (`snapshot_too_old`).
- `not_found` always carries `coverage.missMeans`; for registers that drop closed companies (kh, rs) or lag (sg, mn), it is `weak`.
- Several sources for one country (e.g. sg ACRA + MOM EA list, bh Sijilat + LMRA): return one block per source; no merged verdict.

### 3.2 Status classes

- `active`: on the register, nothing adverse shown.
- `restricted`: on the register but flagged: suspended, inactive taxpayer, barred, non-compliance, strike-off reminder, licence lapsed or locked. Can often return to active.
- `winding_up`: liquidation, administration, insolvency, striking-off or dissolution in progress.
- `closed`: struck off, dissolved, deregistered, cancelled, merged away.
- `unknown`: no status, hidden details, or a word not yet mapped (logged).

The old shared list (`active`, `distressed`, `closed`, `unknown`) put suspension and liquidation together and turned both into `red_flag`. Splitting `distressed` into `restricted` and `winding_up` keeps the difference for the caller.

### 3.3 Mapping table, main registers

| Register | active | restricted | winding_up | closed | unknown |
|---|---|---|---|---|---|
| Singapore ACRA Collection 1 (now) | Registered | | | Deregistered | (coarse) |
| Singapore ACRA Collection 2 (proposed) | Live Company, Live | Registration expired and has not been renewed, Cancellation In Progress | Gazetted To Be Struck Off, In Liquidation (all 6 kinds) | Struck Off, Struck Off (Early Dissolution), Terminated, Cancelled, Cancelled (Non-Renewal), Ceased Registration, Dissolved (all kinds), Amalgamated, Converted To LLP, Removed (both kinds) | anything else |
| Maldives MBR | Registered, Issued | | Winding Up | | others unseen |
| Jordan CCD | قائمة | | تحت التصفية | مفسوخة/مفسوخه, مشطوبة, دمجت | حولت (converted) |
| Romania ANAF | INREGISTRAT, TRANSFER(SOSIRE), RELUARE ACTIVITATE | INACTIV, SUSPENDARE ACTIVITATE, INTRERUPERE ACTIVITATE | (not shown by ANAF) | RADIERE, RADIAT | |
| Cambodia MOC | APPROVED | | | (closed companies vanish) | |
| Cyprus DRCIP | Εγγεγραμμένη | Στάληκε επιστολή Υπενθύμισης (strike-off reminder) | Δημοσιεύτηκε η Τρίμηνη (3-month strike-off notice), Εκούσια Εκκαθάριση από Μετόχους/Πιστωτές, Εκκαθάριση με Διάταγμα Δικαστηρίου, Υπό/Υπο Εκκαθάριση, Υπό/Υπο Διαχείριση, Διορισμός Προσωρινού Εκκαθαριστή | Διαγραμμένη, Διάλυση λόγω Ολοκλήρωσης (Εκούσιας) Εκκαθάρισης, Διαλύθηκε λόγω συγχώνευσης | |
| Belarus GRP | Действующий | Неактивный плательщик более 12-и месяцев (seen on the public page, unmapped in code) | В процессе ликвидации | Ликвидирован | |
| France RNE | A | | | C | hidden (non-diffusible) |
| Serbia APR | Активан | | У ликвидацији, У принудној ликвидацији, У стечају | (absent from file) | |
| Mongolia GASR | Хэвийн | Хориг тавьсан, Хэсэгчилсэн хориг тавьсан | Татан бууж байна | Улсын бүртгэлээс хасагдсан, Татан буугдсан, Нэгдсэн, Нийлүүлсэн, Хуваасан | empty |
| Brunei OCP | Registered, Active | Non-Compliance | Undergoing Striking Off, Undergoing Winding Up (3), Undergoing Dissolution (3) | Ceased, Removed, Struck Off, Dissolved | |
| Qatar QFC | Licensed, Licensed - not yet commenced…, Not yet licensed to conduct permitted activities | Licensed - Inactive, Licensed – Regulated Activities Suspended, Frozen Under Court Order, Suspended by Court Order | Licensed - In Liquidation, Under Deregistration | Licence Withdrawn by QFCA, License Voluntarily Withdrawn, Not Licensed | |
| Bahrain Sijilat | ACTIVE | | | DELETED WITH PAYMENT | rest of lookup list unfetched |
| Laos eBRS/NED | Active | Suspended, Suspended Enterprise Registration Certificate | Under Liquidation | Dissolved, Merged, Divided, Cancelled | |
| Fiji ROC | ACTIVE | | | CEASED, DE-REGISTERED | |
| Italy AdE VerificaPIVA (proposed) | attiva | sospesa | | cessata | |
| Bangladesh OEP licence (bd) | Active | Suspended, Server Locked (OEP doesn't define it), Expired (34 Expired→Active renewals seen in 40 days; see 4) | | Cancelled | |

### 3.4 What a found + active result proves, and what it doesn't

Proves:
- On `checkedAt` (or the snapshot's `registerCutOff`), the named register held an entry with this number and this name, and the status word shown.
- For a number search: the number exists and belongs to the entity named in `record.legalName`.

Does not prove (sent with every found result; per-source lines added where they apply):
- That the company in the caller's document is this entity: a real company's number can be copied onto a fake letter. Only the name match, address and town can be compared, and only the caller can judge them.
- That it is the employer or sponsor named on a visa or permit, that it is hiring, or that it holds a visa quota or work-permit approval.
- That it may employ foreign workers or recruit (a recruitment licence is a separate list: Musaned, MOHRE, LMRA, MOM, BMET).
- That it pays wages, is solvent, or is honest; that the person who signed is authorised.
- Coarse registers: Singapore Collection 1 and Romania ANAF cannot show winding-up; Cambodia cannot show closure; Serbia's file lacks closed companies and lags a month; Saudi ZATCA shows VAT registration, not CR status.

### 3.5 Name match

Keep `core/match.ts` (tested thresholds, legal-form families, Jaro-Winkler per word) and map its bands:
- `exact`: same words after removing legal form and small words (band exact).
- `close`: spelling slips (band strong, score ≥ 0.85), or every typed word found but the register has more (band possible, `all_words_found`) → reason `words_missing` / `spelling_slip`; also when legal-form families differ (`legal_form_differs`).
- `different`: band none, or possible from `some_words_found` below the threshold.
- `not_comparable`: the typed name and the register's name are in different scripts and no register-provided Latin name exists (Jordan, Belarus, Mongolia without transliteration). Today this case silently skips the name check and returns found_active (see 5).
- `ambiguous` is an outcome, not a name result: several candidates, each with its own `nameMatch`.
- When the match used a former name or our transliteration, say so in `reasons`; a transliterated match should never count as `exact` for a name-only `found`.

### 3.6 Data age and source

- `live`: fetched from the register for this request.
- `cache`: a live result reused; give `cacheAgeSeconds`. Current TTLs: 24 h for a hit, 1 h for a clean miss, never a failure (service.ts).
- `snapshot`: bulk copy (Serbia monthly, Mongolia fortnightly, OEP list, BMET letters, LMRA PDF). Give the register's own cut-off date and our load date separately.
- `person_screenshot`: read from a person's screenshot; the result page's date is unknown and the image can be edited. Where the product can also search the register itself, it should search again and report both.

## 4. Bangladesh agencies (country "bd")

### 4.1 What the data can answer

Licence list (`data/oep-agency-list-2026-10-28.csv`, 2,859 rows, from OEP https://www.oep.gov.bd/agencies):
- By RL number or name: licence number, agency name, address, office phone, licence status, licence valid-until date.
- Statuses on 28 Oct: Active 2,197, Expired 263, Cancelled 235, Suspended 157, Server Locked 7.

Permission letters (`agencies/activity.csv`, from bmet.gov.bd/pages/miscellaneous-infos):
- 3,162 rows: 3,138 permissions and 24 notices, posted 22 May 2023 to 10 Dec 2025.
- Per row: agency (RL), country, workers, jobs (post and number), the PDF link, permission IDs, `new_workers` (reposts excluded).
- So it can answer: "did BMET post any job order for this agency to country X between May 2023 and Dec 2025, how many, for how many workers, which posts".
- It cannot answer: anything after 10 Dec 2025; which employer the order was for (the CSV has no employer name, city, block visa number or salary, although about 93% of letter entries have an English printout that carries them: research/cross-country.md § 4); whether the agency charges legal fees or treats workers well. The posted letters are what BMET chose to post, not every permission it issued.

Re-extracting employer, city, block visa number and salary from the 4,367 PDFs would let the product answer a second, more useful question for every destination: "does this employer appear in a BMET permission letter, with which agency, when". Worker lists attached to some letters (names, passport numbers) must be dropped at extraction.

### 4.2 Staleness, measured

- Licence list: on 7 Dec 2026 the live OEP page listed 2,866 agencies ("Total Agent: 2866"; Active 2,208, Expired 261, Cancelled 235, Suspended 147, Server Locked 15). Against the 28 Oct file: 7 new RLs, 0 gone, **92 status changes** (36 Active→Expired, 34 Expired→Active, 10 Suspended→Active, 6 Active→Server Locked, 4 Expired→Server Locked, 2 Server Locked→Active) and 71 changed validity dates. In 40 days about 3% of licences changed status, so a weeks-old snapshot is wrong for some agencies, in both directions. Measured by a full-page GET and a row-by-row comparison of RL, status and validity; it shows changes between the two dates, not how often each agency changes.
- Permission letters: the newest posted letter is dated 10 Dec 2025 (God Gift International RL0484, Saudi, 19 workers); the list held nothing newer on 4 Dec 2026 (research/cross-country.md). Every answer from letters must say "BMET posted letters up to 10 Dec 2025 only".

### 4.3 Refreshing from oep.gov.bd

- One GET of https://www.oep.gov.bd/agencies returns every agency in one HTML table (2.6 MB, about 9 s from Bangladesh). Columns: `#SL`, `License No`, `Agent Name`, `Address`, `Office Phone`, `License Status`, `License Validity Date`.
- Guard: a first try with a 25 s client timeout got a truncated page (1,970 of 2,866 rows) with no error. The loader must compare the row count with the page's own "Total Agent: N" and keep the old copy if they differ.
- Run daily (the page is one request); store as a snapshot with `registerCutOff` = fetch date; keep the previous copy for diffing so status changes can be dated.
- BMET letters: one GET of `https://bmet.gov.bd/pages/miscellaneous-infos?page=1&page_size=20&filters={"miscellaneous_info_type":"6922d90c81fc96cef9eb0b8f"}`, diff on the 24-hex entry id, download new PDFs from objectstorage. Today it would find nothing. The same data sits in OEP's agency system (raims.oep.gov.bd) behind a login; access needs BMET (email 8 in company-verification/email-drafts.md).
- Other OEP public pages: `/job-circulars` (BOESL employers, mostly Brunei; live 7 Dec, 200) and `/reports/country-clearance` (by country, no per-agency data).

## 5. Bugs and weaknesses in the existing code

Correctness:
- **Transliterated or other-script names skip the name check** (service.ts `runSource`): by number with a typed name, if the register's name is in another script (Jordan Arabic, Belarus Cyrillic, Mongolia Cyrillic), `nameCheck` is undefined and the verdict is `found_active` with no signal that the name was never compared. Should be `nameMatch: not_comparable`.
- **Snapshot age reported as load time** (sources/local.ts): records get `fetchedAt = loadedAt`; the register's own cut-off (`dataDate`, e.g. APR's `DatumPreseka`) is stored by bulk.ts but never returned. A caller sees "checked today" for data a month old.
- **France number miss is a red flag** although `coverage` says some companies are left out (non-diffusible, refused by RCS): `fr-rne.ts` has no `weakNumberMiss`. A number search also uses the full-text `q` with 20 results and no cut-off check.
- **Brunei number search has no cut-off check** (bn-ocp.ts): a contains-search on the number that returns more than 50 rows without the exact one becomes `none_by_number` → red flag. Cambodia, Cyprus, Maldives and Fiji throw in that case; Brunei doesn't.
- **Jordan name search reads page 1 only and returns no total** (jo-ccd.ts): if CCD pages its grid, `truncated` is never set, so one exact match on page 1 counts as a unique match.
- **Belarus: any HTTP 400 counts as "no such UNP"** (by-grp.ts), so a changed or malformed request becomes `number_not_found` (red flag) instead of `unavailable`.
- **Input problems reported as outages**: a Latin name for Jordan throws "names can only be searched in Arabic" → `cannot_check / source_unavailable`; a number in the wrong format with a name given silently falls back to a name search; a wrong-format number with no name and a single-format country is caught only in lookup.ts. The product needs `invalid_input` with the reason.
- **`distressed` → red_flag** lumps suspension, inactivity, strike-off reminders, Brunei "Non-Compliance" and Mongolian bans with liquidation, and the verdict is a judgement the brief removes.
- **Multi-source countries**: `verdict` takes the first source with a match and ignores any other source's result; with one source per country today this is latent, but sg (ACRA + MOM list) or bh (Sijilat + LMRA) would hit it.
- **Several records with the same number** (branches in Bahrain, duplicates): `hits[0]` decides the status; the others are dropped.

Catalog and policy drift:
- gb, jp, kr are `mode: "automatic"` in catalog.ts with no source; the API calls them `coming_soon`. hard-countries.md says Japan is live.
- hard-countries.md still says the Saudi MoC search "has an image CAPTCHA"; catalog.ts and captcha-inventory.md (5 Dec) say it is behind a Nafath login.
- access.ts, captcha-inventory.md and browser-use-guide.md forbid CAPTCHA solving; the owner has now decided to use Browser Use for CAPTCHA sites.
- All user-facing text (lookup.ts `T`, catalog `fallback`, `BMET_LETTER`, fee caps in `rules`) is migration advice in English and Bangla. The brief puts that in the caller; the product should return data and fixed "does not prove" lines, not advice.

Privacy:
- Saudi `companyNumbers` (`/\b[1-57]\d{9}\b/`) also matches a Bangladeshi mobile number typed without its leading 0 (`1712345678`): while a person is answering a Saudi company question, such a number is exempt from personal-number masking. `numberSpans` only skips 13+ digits.
- Romania's number finder `\b(?:RO\s?)?\d{4,10}\b` accepts any 4-10 digit run that passes a mod-11 check (about 1 in 11), so a phone or passport fragment can be sent to ANAF as a CUI when numbers are pulled from free text.

Bangladesh agencies (registry.ts):
- Worker totals use `workers`, not `new_workers`, so the 64 full reposts are double-counted (agencies/notes.md says to use `new_workers`).
- 79 permission rows with no country are dropped without notice, so an agency's letter count is understated; notices are skipped (correct).
- Name search needs every typed word to appear exactly in the OEP name: no spelling tolerance (notes list pairs like Akister/Okistar, Karnaphuli/Karnafully), so an agency people know by a variant spelling is "not found". `core/match.ts` should be reused.
- `listDate` comes from the file name and the list is never refreshed; with 92 status changes in 40 days, every answer should carry the snapshot date and the refresh in 4.3 should replace the manual pull.
- The letters carry no employer, so the agency answer cannot link an agency to an employer (4.1).

Operational:
- The cache is per process and in memory, keyed without the source version: a source fix doesn't invalidate cached results for up to 24 h.
- Rate limits and `dailyBudget` are declared per manifest; whether core/http.ts enforces `dailyBudget` across callers was not checked here.

## Sources used in section 2 (beyond the repo)

- https://www.hrsd.gov.sa/en/media-center/news/141646 (Musaned list of licensed offices)
- https://www.jcci.org.sa/en/faqs (Jeddah Chamber document verification)
- https://lookuptax.com/docs/how-to-verify/cr-qatar (third party; names businessmap.moci.gov.qa and the closed-firms register)
- https://businessmap.moci.gov.qa/reports (live 7 Dec, page and bundle read)
- https://www.dubaipulse.gov.ae/data/ded-licenses/ded_license_master-open (snippet-only; timed out 7 Dec)
- https://mohre.gov.ae/en/media-center/news/5/9/2023/mohre-calls-business-owners-and-families-to-exclusively-deal-with-officially-licensed-domestic-worke (snippet-only)
- https://www.arabtimesonline.com/news/448-domestic-labor-recruitment-offices-active/ (snippet-only)
- https://www.e.gov.kw/sites/kgoenglish/Pages/eServices/MOCI/LincenseIssue.aspx (snippet-only)
- https://service2.mom.gov.sg/eadirectory and https://www.mom.gov.sg/faq/employment-agencies/why-should-i-work-with-a-licensed-ea-and-how-can-i-check-if-they-are-licensed (live 7 Dec / snippet)
- https://lmra.gov.bh/en/page/show/318 and https://lmra.gov.bh/files/cms/shared/approved-employment-offices3-dec-2026en.pdf (live 7 Dec, read)
- https://telematici.agenziaentrate.gov.it/VerificaPIVA/Scegli.do (live 7 Dec, form read); https://fiscomania.com/verifica-partita-iva/ (third party)
- https://jtksm.mohr.gov.my/sites/default/files/2023-06/Panduan%20Mengenai%20Peranan%20Agensi%20Pekerjaan%20Swasta.pdf, https://www.cidb.gov.my/eng/contractor-registration/ (snippet-only)
- https://petra.gov.jo/ar/index.php/en/news/ministry-registers-12449-sole-proprietorships-in-1st-half-2026 (snippet-only)
- https://www.oep.gov.bd/agencies (live 7 Dec, full table read and compared)
