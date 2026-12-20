# Employer check automation: what works in each country

Research of 4 Dec 2026. Seven agents researched the 48 countries in the sheet, in regional groups, plus a group on sources that cover many countries. Each tested its routes live with a real company and quoted the site's terms on automated use. The full notes, with endpoints, example requests, status words, terms quotes and check-digit rules, are in `research/` (one file per region; the brief they followed is `research/BRIEF.md`). This file is the summary and the order of work. It replaces section 2 of `automation-plan.md`.

**Where the tests ran:** most tests ran from Bangladesh or from US servers, not from the bot's host (Render, Singapore). A site marked "blocked from here" must be re-tested from Render before anyone builds on it or gives up on it.

## Tiers

- **A:** an official API or official open-data download, free. "A, after approval" needs a key or account the registry must grant.
- **A$:** an official paid API.
- **B:** the JSON or HTML endpoint behind the official public search, with no CAPTCHA and no login.
- **C:** works only in a real browser (Cloudflare or a JavaScript check), with no CAPTCHA.
- **D:** a CAPTCHA on every search. The person runs the check and sends a screenshot (guided self-check).
- **E:** login, national ID, broken or blocked. The bot gives the fallback steps only.

## The countries

### Free, works now (A)

- **United Kingdom:** Companies House API (free key, 600 requests per 5 minutes) and the Home Office sponsor register CSV (10.9 MB, working days). The CSV has no company number, so the sponsor check matches by name and town. Update 8 Dec: built and switched on; the bot searches by name only and shows the town (`navigator-bot/src/checks/company/sources/gb-sponsors.ts`).
- **France:** built (recherche-entreprises.api.gouv.fr).
- **Singapore:** ACRA data on data.gov.sg, searched live through `datastore_search` by UEN (Unique Entity Number) or name. No key: 4 searches per 10 seconds. DBS 196800306E came back Registered.
- **Ireland:** CRO open data, CKAN `datastore_search`, no key, daily. Ryanair DAC 104547 came back "Normal". Labour list: the DETE employment-permit spreadsheet (about 9,096 employers, by name).
- **Cyprus:** the full register as a weekly CSV on data.gov.cy (93 MB). Registration numbers use Greek letters ("ΗΕ 165"), so matching must treat them as the Latin "HE".
- **Romania:** ANAF API by tax code (CUI) only, 1 request a second. Name search needs the ONRC bulk files (697 MB), which didn't load from here.
- **Japan:** the National Tax Agency's monthly full file (257 MB zipped) and daily change files, no key. It shows closure but not liquidation. Labour list: the Immigration Services Agency's list of 11,909 Specified Skilled Worker support organisations (free to reuse with credit). OTIT's supervising-organisation lists need OTIT's permission.
- **Taiwan:** the government company JSON API, by 8-digit number or Chinese name. It works from abroad, but the rules require us to register our server's IP address with a notification form first.
- **Thailand:** DBD open API by 13-digit number, no key. It returned PTT as "still operating" through a Bangkok proxy, but Imperva blocks it from Bangladesh. Test from Render. Name search is in DataWarehouse+ only (C).
- **Canada:** the federal corporations file on open.canada.ca (daily, about 1.49M rows). British Columbia's OrgBook API (no key). Labour lists: positive LMIA employers (quarterly XLSX) and the IRCC non-compliant employers list (JSON, 1,576 records). Other provinces' registries forbid automated searching (D).
- **Australia:** the ASIC company dataset through the data.gov.au DataStore API (no key; Telstra came back registered). ABN Lookup needs a free GUID (registration ID). Labour list: the 1,850 sanctioned sponsors, each with an ABN. There is no public list of approved sponsors.
- **United States, some states:** New York (active companies only) and Texas open data, both tested live. California's API is for government agencies only (E). Delaware forbids data mining (E). Michigan is behind Cloudflare (C). Labour side: the Labor Department's H-2A and H-2B disclosure files (with the employer's tax number) and its debarment list.
- **South Korea, partly:** the National Pension Service monthly workplace file (no key) gives the Korean name, enrolled or withdrawn, and headcount, but only the first 6 of the 10 registration digits. The tax-office status API needs a key that only Korean nationals or Korean businesses can get.

### Free, after approval (A)

- **Denmark:** CVR system-to-system access, free with an account; approval normally takes three weeks. Labour list: SIRI's fast-track certified companies (about 989, with CVR numbers).
- **Greece:** GEMI open-data API, free key issued on approval.
- **New Zealand:** NZBN API key (approval) or a free monthly bulk CSV under an agreement. The accredited-employer list forbids automation (D).
- **Japan:** the NTA Web-API, an alternative to the bulk file, takes 2–4 weeks to approve (procedures in Japanese).
- **Austria:** the free API needs an Austrian national ID login to apply, so only through an Austrian partner. The public search works in a browser (C).

### Paid official APIs (A$)

- **Saudi Arabia:** Wathq API, by number only, no name search: active companies only by the unified number (700…); an old commercial registration (CR) number finds only struck-off companies (`research/paid-access.md:59-62`). Prepaid plans start at SAR 5,000 plus VAT, with a free trial (30 queries in 30 days on 8 Dec). Sign-up needs a Saudi ID or Iqama, so a partner in Saudi Arabia must hold the account. The developer portal only opens from Saudi IP addresses.
- **South Africa:** CIPC Companies API. Access must be approved by CIPC; from search snippets only, R1,200, R6,000 or R198,000 a year after a free 100-call sandbox. Ask Data@cipc.co.za whether a Bangladeshi organisation can sign up.
- **Malaysia:** SSM e-Info "Corporate Integration Data" API, price on enquiry only. Single profiles cost RM15.40.

### Official search with no CAPTCHA (B)

- **Brunei:** `POST gw.ocp.mofe.gov.bn/public/api/entitySearch/entityRegisterSearch`, by name or RC/P number. No terms page: email the registry first (already planned).
- **Cambodia:** `POST newapi-businessregistration.moc.gov.kh/front/public/search/entity`, by name or Single ID. Only approved companies appear, so a closed company can't be detected and a miss is weak.
- **Maldives:** `POST business.egov.mv/BusinessRegistry/SearchBusinessRegistry` (HTML). The number must be in its exact printed form (C-0024/1988); results stop at 18.
- **Jordan:** CCD search pages (plain form posts), by name or number. Arab Bank came back as 200012583, «قائمة» (active). The sites time out from Bangladesh but answered from Singapore and the US: test from Render. Positive-only list: about 90 QIZ garment factories in Better Work Jordan's 2025 annual report (PDF).
- **Bahrain:** Sijilat's public CR search calls a JSON endpoint (`CRdetails/AdvanceSearchCR_Paging`), by name or number. Its base address still has to be read from a browser's developer tools.
- **Nepal:** the registrar's JSON search, by English or Nepali name or number. The only status is a "hold" flag. No terms: email first.
- **Kyrgyzstan:** `record.minjust.gov.kg/register/api/v1/record`, by tax number or a Russian name word. States: REGISTERED, REREGISTERED, LIQUIDATED.
- **Fiji:** the JSON behind the registry's "Buy Information" search, by name or number. FIJI AIRWAYS SERVICES came back ACTIVE. The terms forbid reproducing content without approval: email the Registrar first.
- **Germany:** individual lookups are allowed, up to 60 an hour; systematic copying is forbidden. No API. It timed out from here: test from Render.
- **Abu Dhabi (UAE):** the TAMM Tahaqaq JSON endpoint, by licence number, no CAPTCHA, but it needs the page's session token. Not tested (see Decisions). Update 8 Dec: by 5 Dec it redirects to a UAE PASS login (`captcha-inventory.md`), so there is no route now.
- **Qatar Financial Centre only:** the QFC register works by form post, but it covers only QFC firms and its terms bar storing results.
- **Iraq, Kurdistan Region only:** public JSON that confirms a trade name exists, nothing more.

### Browser only (C)

- **Bulgaria:** the registry site's own JSON API was found in its scripts but not tested.
- **Sri Lanka:** the JSON name search sends a token embedded in the public script; ask the registrar. It shows name and number only, no status.
- **DIFC (Dubai):** works only in a real browser.

### Guided self-check (D)

The person opens the official page, types the CAPTCHA, and sends a screenshot; the bot reads it.

- **Saudi Arabia** (free Ministry of Commerce search; Wathq is the paid alternative; update 8 Dec: that search now needs a Nafath login, so the screenshot check uses ZATCA's VAT check), **Kuwait** (AWS WAF CAPTCHA; worth one test from a Kuwaiti IP), **Oman**, **Malaysia** (by registration number only), **Dubai** (hCaptcha), **Indonesia**, **Mauritius**, **China**, **Italy**, **Hungary**, **Portugal**, **Spain**.
- **Lebanon:** only the Beirut Chamber's member directory, behind reCAPTCHA, with no number or status.

### Fallback only (E)

- **Qatar** (Ministry of Commerce: Qatari ID login and the company's consent), **UAE federal register** (UAE Pass), **Sharjah, Ajman, MOHRE** (refused connections from Bangladesh and the US), **Lebanon** (Ministry of Justice register broken), **Iraq federal**, **Iran** (unreachable; sanctions), **Egypt** (Egyptian national ID and payment), **Algeria** (paid subscription with login; staff could check by hand), **India** (login; the open-data API timed out even through an Indian proxy).

## Sources that cover many countries

- **BMET permission letters:**
  - **The posts stopped.** BMET stopped posting them: the newest is 10 Dec 2025, and monthly posts fell from 158 (May 2025) to 3 (Dec 2025). The data now sits behind a login in raims.oep.gov.bd, so we must ask BMET or OEP for it.
  - **No registration number.** The letters carry no employer registration number, so matching is by name and city. The Bangla cover memos give the employer's full address, the embassy attestation number and the maximum migration cost.
  - **Readability.** About 93% of entries have a readable English printout. About 60% of files are clean text, 30% are Bangla scans and 10% are image only.
  - **Personal data.** Some letters list workers' names and passport numbers. The extractor must drop those lists.
  - **Saudi visa check.** The Saudi printout's block visa number is the MOFA visa number. With the sponsor ID, the person could check the visa on visa.mofa.gov.sa (CAPTCHA, guided).
- **EU VAT check (VIES):** free, no key, JSON. It confirms the official name and address for most EU countries (not Spain or Germany), but only that the VAT number is active.
- **GLEIF (LEI):** free and open (CC0), but too thin for migrant employers. It found 1 of 16 real employers from the letters, and has 6,178 Saudi and 9,793 UAE records. At most a bonus line.
- **OpenCorporates:** paid (from £2,250 a year) or a free public-benefit licence on application. No Gulf coverage except Bahrain (70,576) and two UAE chamber directories. Malaysia has 1.31 million companies.
- **Commercial services:** Didit charges $2.00 per company for the Gulf, Malaysia and Jordan, but outside 10 Asia-Pacific markets its data comes from unnamed "commercial registry databases", not the national register. The others (Topograph, Kyckr, Creditsafe, D&B, Orbis) either lack the Gulf or give no public price.

## What this means for the main destinations

Of the biggest destinations for Bangladeshi workers, a free automated check works today only for **Singapore**, and probably **Jordan** and **Bahrain** (to confirm from Render). **Saudi Arabia** needs the paid Wathq API and a Saudi partner to hold the account. **Malaysia** needs SSM's paid API. **Kuwait, Oman and Dubai** need the guided self-check. **Qatar** and the **UAE federal register** have no route from outside. For these countries, the BMET letter (or OEP data, if BMET shares it) is the strongest check we can fully automate.

## Order of work

1. **Test from Render.** Add a one-off reachability run on the bot's host: Thailand, Jordan, Germany, data.gov.ro, canada.ca, data.gov.sg, Bahrain, Kuwait. It decides several tiers above.
2. **Build the free live APIs** (no approval, nothing stored in bulk): Singapore, Ireland, Australia, Canada federal and BC, New York and Texas, Romania by CUI, the UK (once the key arrives), then Jordan and Thailand if Render reaches them.
3. **Send the applications and emails now** (they cost nothing and take weeks):
   - Companies House key.
   - Brunei, Fiji and Nepal registrars.
   - Denmark CVR, Greece GEMI, NZBN and the Japan Web-API.
   - Taiwan IP registration.
   - The OpenCorporates public-benefit licence.
   - CIPC (South Africa) and SSM (Malaysia) price enquiries.
   - **BMET/OEP:** a request for permission-letter data.
4. **The BMET letter table:** extract the 3,100 existing letters once (employer, city, agency, visa number, salary, cost cap), dropping worker lists.
5. **The guided self-check** for Saudi Arabia, Malaysia, Kuwait, Oman, Dubai and the other D countries: exact link, what to type, what a good result looks like, then the bot reads the screenshot.
6. **Labour lists** as separate sources, matched by name: UK sponsors, Canada LMIA and non-compliant, US H-2A/H-2B and debarment, Australia sanctioned sponsors, Ireland permits, Denmark fast-track, Japan support organisations.
7. **Bulk files** (Japan, Cyprus, Canada, the full Singapore set) only once storage is sized: they are hundreds of megabytes, and the database plan's limit must be checked first.

## Decisions needed

- **Saudi Arabia:** pay for Wathq (from SAR 5,000) and find a Saudi partner to hold the account, or use the guided self-check only?
- **Malaysia:** ask SSM for the API price?
- **Session tokens:** may the checker reuse the session token a public page hands out (Abu Dhabi TAMM, Sri Lanka, DMCC)? It isn't a CAPTCHA or a login, but it isn't a documented API either. Update 8 Dec: Abu Dhabi TAMM is off the list (it now redirects to UAE PASS); Sri Lanka and DMCC remain.
- **BMET:** who asks BMET or OEP for the permission-letter data, now that the public posts have stopped?
- **Partners:** an in-country partner unlocks Saudi Arabia (Wathq), South Korea (tax API) and Austria. Is that worth pursuing?

## Not tested or open

- Every "blocked from here" verdict, until it is re-tested from Render.
- Austria and Bulgaria's internal endpoints, Sri Lanka's token search, Korea's Hometax, TAMM and DMCC session flows, Mauritius's API (the agents' own permission checks stopped these).
- Firecrawl credits ran out midway on 4 Dec, so Spain's directory page, Thailand's licence, Labuan (Malaysia), Australia's prohibited-employers page and the Dubai Pulse licence dataset are unchecked.
- Terms not yet read: OrgBook BC, Texas open data, dol.gov, abf.gov.au, VIES.
- **Wrong in the sheet:** Nepal does search English names, and Kyrgyzstan doesn't need the full name (it was an encoding problem in the test). Qatar's and Thailand's rows should also change. Update `verification/company.xlsx` from this file.
