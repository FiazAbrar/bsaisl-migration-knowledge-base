# Cross-country sources and the Bangladesh-side check

Researched and tested live on 4 Dec 2026 (Fri), from a Windows machine in Bangladesh, plain curl with a generic user agent, a handful of requests per site. Downloads are in the scratchpad (`research/dl/`), not the repo. Tools installed here: `pdftotext` (poppler, /mingw64/bin), Python `pypdf` 7.0.0, PyMuPDF (MuPDF 1.28.6). No tesseract was used in this pass.

## 1. GLEIF LEI API
**Tier: A (free, no key, CC0), but coverage of small Gulf/Malaysian employers is near zero**

- Endpoint: `https://api.gleif.org/api/v1/lei-records` (JSON:API, `application/vnd.api+json`). No key.
- Name search, live tests:
  - Full-text: `GET /lei-records?filter[fulltext]=Saudi Binladin&page[size]=4` → 1 hit, `558600R6XWPZ394SBK66 Saudi Binladin Group Limited | registeredAs 4030068284 | RA000513 | entity ACTIVE | registration LAPSED`.
  - Name filter: `GET /lei-records?filter[entity.legalName]=Saudi Telecom Company` → `21380028ATJ79OTA9W17 SAUDI TELECOM COMPANY, registeredAs 1010150269, RA000513, ACTIVE, RIYADH, ISSUED, next renewal 2027-09-04` (the filter is fuzzy: it also returned "Saudi Invigo Telecom...").
  - Autocomplete: `GET /fuzzycompletions?field=entity.legalName&q=al rajhi` → "Al Rajhi Bank", "Alrajhi Capital", ... each with its LEI link.
  - Country + name: `filter[fulltext]=...&filter[entity.legalAddress.country]=MY` works.
- Fields: `entity.registeredAs` (the local registry number, e.g. Saudi CR 1010150269; Malaysia `201901033302 (1342632-K)`; Labuan `LL14177`), `entity.registeredAt.id` (registration authority code; `RA000513` = "Kingdom of Saudi Arabia Commercial Register", Ministry of Commerce, checked via `/registration-authorities/RA000513`; `RA999999` = none given), `entity.status` (ACTIVE/INACTIVE), `registration.status` (ISSUED, LAPSED, RETIRED, ...), legal and HQ address, legal form, jurisdiction. `registeredAs` is null for some records (e.g. TOP GLOVE SDN. BHD.).
- LEI records per country (filter `entity.legalAddress.country`, `page[size]=1`, `meta.pagination.total`, 4 Dec 2026): SA 6,178 (ISSUED 3,967); AE 9,793 (ISSUED 5,470); QA 381 (237); KW 234 (136); OM 268 (123); BH 322; MY 2,303 (1,358); JO 182; SG 14,587; IT 265,264. Compare with hundreds of thousands to millions of registered companies in each country.
- Hit test on 16 real employers from the BMET letters I downloaded (country filter + full-text name): 1 found (DRYDOCKS WORLD - DUBAI FZCO, registration LAPSED). Not found: Spark Arabia Contracting, Rumana Al Mizan General Contracting, ESAD Services, Support Solution Company (SA); Asyad Dry Dock (OM); Blackfox Engineering, Sinohydro Corporation (Malaysia), Safetyking Industrial Footwear, Restoran Faaz Maju, Sonjoy Construction (MY); Urban Hospitality Services (QA); Jerash Garments (JO); Prosh International (KW); First Ray Construction, Integrate Engineers (SG). Hit rate 1/16.
- Rate limit: none published on the GLEIF API page I read (gleif.org/en/lei-data/gleif-api); the API docs link (Postman documenter) rendered empty; responses carry no rate-limit headers. Unknown. Keep it to a few requests per search.
- Bulk: daily "Golden Copy", `https://goldencopy.gleif.org/api/v2/golden-copies/publishes/latest` → publish 2026-12-04 08:00, LEI2 full CSV 489.74 MB zipped, 3,517,020 records. Publication frequency not checked.
- Terms: https://www.gleif.org/en/meta/lei-data-terms-of-use : "The data available through the Access Service are provided under the CC0 licence". Verdict: allowed.
- Use: a bonus "also has a global LEI" line for big firms, and a source of the official registry number for those firms. Never treat "no LEI" as a red flag: almost no recruiting employer has one.

## 2. OpenCorporates
**Tier: A$ (paid key) or free public-benefit licence on application; no Gulf data**

- API: `https://api.opencorporates.com/v0.4/...`. Without a token, both `/jurisdictions` and `/companies/search?q=saudi+telecom` return HTTP 401 `{"error":{"message":"Invalid Api Token. Please check your OpenCorporates account"}}` (tested 4 Dec 2026). The country pages `opencorporates.com/companies/sa`, `/my`, `/ae_du` return 403 to curl.
- Prices (https://opencorporates.com/pricing/, read 4 Dec 2026; currency is £ in the HTML):
  - Essentials: £2,250/year (£225/month), "Up to 500 API calls/mth", "Up to 200 API calls/day".
  - Starter: £6,600/year, 2,500 calls/month, 500/day.
  - Basic: £12,000/year, 5,000 calls/month, 1,000/day.
  - Enterprise: bulk delivery, quote only.
  - Public benefit: "We support investigative journalists, NGOs, universities and anti-crime-and-corruption research groups around the world by providing free at-scale access to our data" ("please contact us").
- Who qualifies (https://opencorporates.com/terms-of-use-2/): free data products go to "journalists, NGOs and academics who are conducting public benefit research (each a 'Permitted User')"; "financial institutions, corporations, government departments and regulatory authorities are not Permitted Users"; "Determination as to whether you or your organisation is deemed a Permitted User is in our sole discretion." BRAC is an NGO, so BRAC IT may qualify, but our use is a public service, not "research": unclear; must apply. Free website access for the general public is "for personal use only".
- Licence: database under ODbL; "if you combine the information with your own data, the resultant information must be published under the Attribution Share-Alike ODbL"; attribution "must in all cases be no smaller than 70% of the largest font relating to the information or 7px". A non-share-alike licence is available on request.
- Coverage for our countries (https://opencorporates.com/registers, read 4 Dec 2026; "companies" column; "-" = no companies held):
  - Saudi Arabia (MCI Commercial Register): - (openness 10)
  - UAE: Abu Dhabi Chamber directory 1,297; Dubai Chamber directory 1,552; Ajman, Fujairah, Ras Al-Khaimah, Sharjah, Umm Al-Quwain: -
  - Qatar (Chamber directory), Kuwait (Chamber), Oman (MCI), Jordan (CCD), Lebanon, Iraq, Egypt, Algeria, Maldives, Nepal, Sri Lanka, Brunei, Indonesia, Italy, Austria, Hungary, Portugal, Korea, Taiwan, Fiji, Kyrgyzstan, China: -
  - Bahrain 70,576; Malaysia (SSM) 1,309,308; Singapore 1,965,375; Cambodia 49,259; Thailand 1,500,018; Japan 5,599,112; India 2,715,214; Iran 2,138,626; Mauritius 168,707; Cyprus 483,228; Bulgaria 972,362; Denmark 2,154,103; Germany 5,791,104; Greece 1,446,146; Ireland 780,250; Romania 3,092,423; Spain 2,643,019; France 12,095,523; UK 16,275,534; Australia 6,667,239; New Zealand 1,886,263; South Africa 1,559,842; Canada (federal) 1,428,256 plus provinces; US 51 state registers, 106.9 million in total.
- Verdict: no help for SA, UAE (apart from two tiny chamber directories), QA, KW, OM, JO. Possibly useful for Malaysia and Bahrain if the public-benefit licence is granted; freshness of those two not tested.

## 3. Commercial KYB aggregators
**Tier: A$ at best; only one publishes Gulf prices, and its Gulf data is not the official register**

- **Didit** (docs.didit.me/getting-started/kyb-registry-pricing, price feed "as of September 12, 2026"). Per-company list prices (Lite / Shareholders / UBO): SA, AE, QA, KW, OM, BH, JO: $2.00 / $5.00 / $9.00; MY: $2.00 / $10.00 / $70.00; SG: $3.00 / $10.00 / $70.00. "Standalone API searches can incur a $0.50 fee per successful request." Key caveat: only in ten APAC markets (Australia, China, Hong Kong, Japan, New Zealand, Singapore, South Korea, Taiwan, Thailand, Vietnam) does "a Lite check search the national company register itself alongside the commercial registry databases"; everywhere else, including all GCC and Malaysia, Lite comes from "commercial registry databases" (unnamed). Its UAE guide (didit.me/blog/uae-business-verification-kyb, 26 Nov 2026) names no UAE registry connector. Sign-up conditions not tested.
- **Topograph** (topograph.co/countries/*, llms-full.txt): no Saudi, UAE, Qatar, Kuwait or Oman page (404). Bahrain: beta, reads "Sijilat Commercial Register", profile + register extract. Malaysia: beta, reads "SSM e-Search", "Search by name is not available", lookup by 12-digit or old number only, returns name, both numbers, entity type and status. Jordan: beta. Singapore: covered. Prices: `/pricing` redirects to sign-up (not published publicly); API is key-based (`x-api-key`), `GET /v2/pricing` gives per-datapoint prices to customers.
- **Kyckr** (developer.kyckr.com country-coverage page): "300 registers in 100 countries"; Malaysia and Singapore listed under APAC; "Coverage across the Middle East and Africa is currently limited. Many registers in this region still require in-person or manual retrieval". No prices published.
- **Creditsafe**: an international capabilities booklet (tnc.creditsafe.com, v2.6, refers to 2017 figures, so dated) lists company reports for UAE 408,967, Oman 214,000, Jordan 161,997, Kuwait 103,215, Saudi Arabia 54,396, Bahrain 37,338, Qatar 18,159, some "freshly investigated" on request. That is a credit-report database, not a live registry. The July 2026 product guide PDF returned 403. No prices published.
- **Moody's (Kompany), Dun & Bradstreet, Bureau van Dijk Orbis, Zawya/LSEG, Infobel**: my searches found no published country list for the Gulf and no published per-lookup price. Sales quote only. Not tested.
- Third-party claim, not verified here: companydata.com lists Saudi Wathq (official MCI API) prices of SAR 2 per status check and SAR 12 per full record. Leave to the Saudi researcher to confirm on wathq.sa.
- Verdict: for the Gulf there is no aggregator that resells the official registers with a published price. Didit is the only cheap, published, all-GCC option, and its data source is undisclosed commercial databases.

## 4. Bangladesh side: BMET permission letters
**Tier: A (official PDFs, plain HTTP, no blocking), but BMET stopped posting new letters in December 2025**

### What the repo already has
- `agencies/activity.csv`: 3,162 rows (3,138 permissions, 24 notices), dates 22 May 2023 to 10 Dec 2025; countries: Saudi 1,194, Malaysia 1,116, Japan 314, UAE 100, Russia 87, Kuwait 48, Cambodia 39, Jordan 30, Brunei 28, Korea 24, Libya 20, Singapore 15, Qatar 10, Oman 4, others. 3,139 URLs are PDFs on `objectstorage.ap-dcc-gazipur-1.oraclecloud15.com`; 2,501 rows have one file, the rest 2 to 16 (4,367 files in total, per `agencies/notes.md`).
- It stores agency, country, workers, jobs and permission IDs, but **no employer name, city, block visa number or salary**. The earlier PDF cache (`/tmp/bmetwork`) is gone. The employer table has to be re-extracted.
- The earlier full pass (agencies/notes.md) got structured data from PDF text for 2,927 rows plus 35 fallback rows; 335 image-only files were OCR'd in English with tesseract.

### Sample downloaded (28 files: 8 chosen by country, 20 random)
All 28 downloaded with plain curl (HTTP 200, application/pdf, 3 KB to 2.4 MB), no blocking. Per file:
- **Clean English BMET printout** ("Recruitment Permission Letter" 2023-25, or "Recruitment Permission Check List" late 2025): 16/28 overall, 12/20 random (60%). pdftotext and PyMuPDF both extract it cleanly.
- **Born-digital Bangla Ministry memo (2025)** with a Unicode text layer: 3/28 (Malaysia, UAE, Kuwait, Sep 2025). Bangla conjuncts come out partly garbled, but the English parts (employer name and full address) extract cleanly.
- **Scanned Bangla memo with a junk OCR layer** (scanner ran English OCR on Bangla): 6/28, all 6 in the random 20 (30%). Text "extracts" but is garbage; needs Bangla OCR. In 4 of these 6, a sibling file in the same entry holds the English printout (that is how the earlier pass got their data).
- **Image only, no text**: 3/28 (Qatar Sep 2025 memo; 2 random = 10%). Qatar's letter (`rand03`, May 2025) had two image pages then a text printout page.
- Estimate for all ~4,367 files: about 60% clean printout text, about 30% Bangla scans with useless text, about 10% image only. Per entry it is better: about 93% of entries have at least one machine-readable English printout (matches the earlier pass).

### Fields
English printout (all countries, same template):
- Permission ID (`SA-RL0484-2025-600166`, `MY-RL1472-2024-0012540`: country code, RL, year, serial), permission date, status (Check List only: "Approved").
- **Block visa number**, per country: Saudi a 10-digit MOFA/Musaned visa number (`1304325294`, `1304434407`); Malaysia the FWCMS quota reference (`KSM/FWCMS/BW870000006/QA0...`); Qatar `LW-QAT-305`; Oman `BEM/04/010/2023-165`; Jordan `JO_1315`; Singapore `SG00014`; Japan `JP25026`. Also total visas, visa issue date, current balance.
- **Employer name**, **country**, **city** (e.g. "Spark Arabia Contracting Company, Riyadh"; "ASYAD DRY DOCK COMPANY LLC, RUWI"; "JERASH GARMENTS & FASHION MANUFACTURING CO. LTD., AMMAN"; "FIRST RAY CONSTRUCTION & DEVELOPMENT PTE. LTD., SINGAPORE CITY").
- Attested (Yes/No), Ministry or BMET reference memo number and date.
- Agent ID (RL) and agent name.
- Job table: category, post, number, salary (local currency, no unit), food/housing/medical/airfare/overtime Y/N, contract months. Tables wrap across columns, so job names need cleanup.
- **No employer registration number (CR/SSM/UEN) and no address in the printout.** None of the 28 files had a CR, SSM, UEN or licence number pattern.

Bangla Ministry memo (cover letter, 2025 born-digital and older scans): agency name, address and mobile; **employer name and full address in English** (e.g. "Blackfox Engineering Sdn. Bhd, Lot 2040, Tingkat 1, Bangunan SBJ, 16250 Pasir Pekan, Wakaf Bharu, Kelantan"; "Sinohydro Corporation (Malaysia) Sdn. Bhd., 26-1, Menara 1MK, ... 50480 Kuala Lumpur"; "Drydocks World-Dubai FZCO, P.O. Box 8988, Dubai"; "Prosh International, Farwaniya Block 3, ... Kuwait"; Oman scan: "Asyad Dry Dock Company LLC, P.O. Box-3972, P.C-112 Ruwi"); post and salary; embassy attestation number and date (Malaysia: "দূতাবাস সত্যায়ন পত্র নং-১৫৮, তারিখ ২৯/০৮/২০২৫"); maximum migration cost per worker (Malaysia: Tk 78,990).

**Privacy risk:** some letters attach worker lists with names and passport numbers (the Singapore letter, Apr 2025, has 19 names with passport numbers). The extractor must keep only employer, agency, visa and job fields and must not store or index anything from worker lists.

### Layout differences by country
Same English printout template for every country; differences are only the block-visa number format above and the salary currency. Malaysia letters bundle many employers per entry (up to 16 permission IDs in one file). Singapore entries attach pre-departure worker lists. The cover memo is Bangla in all countries; 2025 memos are born-digital, 2023-24 memos are scans.

### How the list is published, and freshness
- List page: `https://bmet.gov.bd/pages/miscellaneous-infos` (HTML, no feed; the only "atom" string is unrelated). Accepts `?page=N&page_size=500` (tested: 500 rows, 771 KB, 1.2 s). The page-size selector offers 10/20/50/100.
- Filter to permissions only: `?filters={"miscellaneous_info_type": "6922d90c81fc96cef9eb0b8f"}` (category "এজেন্সী-অনুমতি" / "রিক্রুটিং এজেন্সির নিয়োগানুমতি"). Newest first. Each row: number, title (agency, RL, country, workers), publish date (M/D/YYYY), file links to the objectstorage PDFs, and a detail page `/pages/miscellaneous-infos/<slug>-<24-hex id>`.
- **Newest permission letter: 10 Dec 2025** (God Gift International RL0484, Saudi, 19 workers). Monthly counts in the top 500 rows: May 2025 158, Jul 96, Aug 78, Sep 37, Oct 14, Nov 4, Dec 3, then none. The only 2026 entries are training notices (Jan-Feb 2026). As of 4 Dec 2026, nothing new has been posted for about a year.
- A daily job is easy (one GET of the filtered page with `page_size=20`, diff on the 24-hex id, download new PDFs), but today it would find nothing. The table will cover May 2023 to Dec 2025 only unless BMET resumes posting or shares the data (OEP's agency system `raims.oep.gov.bd` holds it behind login).

## 5. Visa, demand-letter and employer checks
**Tier: D or E everywhere tested; no public BMET/OEP employer or demand-letter check exists**

Bangladesh side:
- **OEP job circulars** `https://www.oep.gov.bd/job-circulars` (and `?page=2`): public HTML, no CAPTCHA, no login. 20 circulars (4 Dec 2026): 19 Brunei employers (e.g. NIHAL SDN BHD, DAMUDA CONSTRUCTION, HDR Sdn Bhd) and 1 Malaysia (DHL Express (Malaysia) Sdn. Bhd, MYR 1,700), all agency RL0147 (BOESL, the state agency), with vacancies, salary and last date. Small, but an official, current list of real employers. Tier B.
- OEP `/agencies` is public (agency list). OEP `/employee-card`: "BMET Number" plus a math image CAPTCHA (`/captcha/math`) → D, and it is the worker's own data. `/pdo-certificate`: passport number plus CAPTCHA → D.
- No public page to verify a visa, demand letter or employer found. `ovc.bmet.gov.bd`, `smartcard.bmet.gov.bd`, `emiapp.bmet.gov.bd` and `old.bmet.gov.bd/BMET/visaCheckAction` did not connect from here (curl 000); `bmet.gov.bd/pages/visa-check` is 404. Employers have their own OEP portal (`employer.oep.gov.bd`, login only).

Destination side (for the later visa feature; classification only, nothing submitted):
- **Saudi, visa.mofa.gov.sa**: public inquiry by application number plus sponsor ID (form fields `ApplicationNumber`, `SponserID`), or passport number plus visa number, or document number; 6-character image CAPTCHA (`/Base/GetRandomCaptchaImage`); no login → D. `enjazit.com.sa` did not connect.
- **UAE, ICP smartservices.icp.gov.ae** ("file validity"): Angular app that loads reCAPTCHA and Cloudflare Turnstile → D at best (input fields not confirmed). GDRFA Dubai's visa-status URL redirected to its services list; not tested further.
- **Qatar, fees2.moi.gov.qa/moipay/visa/inquiry** (linked from MOI "Visa Inquiry"): by visa number plus passport number plus nationality, or by application number plus sponsor/personal ID plus application date; has a `captchaInput` field → D.
- **Kuwait, kuwaitvisa.moi.gov.kw**: Angular app; curl got only the shell and Firecrawl failed. `e.gov.kw/.../PersonalInquiry.aspx` returned 403 to us. Not tested.
- **Oman, evisa.rop.gov.om**: "To view your Visa Application Status, please login and proceed to the 'Find Visa Application' link" → E (login).
- **Malaysia, malaysiavisa.imi.gov.my/evisa/check-evisa**: exists but is JS-rendered; fields and CAPTCHA not confirmed. Old `eservices.imi.gov.my/myimms/...` status URLs return 404. Not tested.
- The BMET printout's Saudi block visa number plus the employer's sponsor ID would be exactly what the MOFA inquiry needs, so a guided self-check (the person types the CAPTCHA) could confirm a Saudi visa against the letter.

## Ranked recommendation

1. **BMET permission-letter table: build it.** Official, free, no blocking, every country, and it is the only source that ties an employer to a Bangladeshi agency, a visa number and a salary. Parse the English printout (about 93% of entries); take employer addresses from the 2025 born-digital memos; Bangla OCR only for the rest. Drop worker names and passport numbers. Limits: no registration numbers (match by name and city); frozen at 10 Dec 2025, so also ask BMET/OEP for the data or an API.
2. **OEP job circulars: add, cheap.** Public HTML, current, official, no CAPTCHA, but only 20 circulars, all BOESL (mostly Brunei).
3. **GLEIF: add only as a bonus line.** Free, CC0, no key, gives the registry number and status for big firms, but found 1 of 16 real letter employers. Never use absence as a warning.
4. **OpenCorporates: apply for the public-benefit licence, don't pay.** No Gulf data at all; Malaysia (1.3 million) and Bahrain (70,576) only. Paid plans start at £2,250/year for 500 calls/month. ODbL share-alike and attribution rules apply.
5. **Didit: test only if the Gulf has no official route.** The only published all-GCC price ($2.00 per company, $0.50 per standalone search), but its Gulf and Malaysian data come from unnamed commercial databases, not the registers.
6. **Topograph, Kyckr: not now.** No Saudi, UAE, Qatar, Kuwait or Oman coverage; Malaysia (beta, number only at Topograph), Bahrain and Jordan in beta; prices not public.
7. **Creditsafe, D&B, Moody's/Kompany, Orbis, Zawya: skip.** Enterprise sales, no published prices, credit-report data rather than live registry checks.
