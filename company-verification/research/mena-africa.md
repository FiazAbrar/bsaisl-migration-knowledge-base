# Employer-check automation: Middle East and Africa group

Countries: Jordan, Lebanon, Iraq, Iran, Egypt, Algeria, Mauritius, South Africa.
All tests run 4 Dec 2026 from three vantage points:
- **Local**: our dev machine (curl in Git Bash, and the desktop browser pane). Same network as the 1 Dec manual sheet.
- **Firecrawl**: Firecrawl's proxies. Default egress reported timezone America/New_York; with `location: SG` it reported Asia/Singapore. This is the nearest test we have to the bot's Render server in Singapore.
- **WebFetch**: Anthropic's fetcher, US.

Firecrawl credits ran out part way through, so the later checks (Mauritius, South Africa, Lebanon labour) used local curl, the browser pane and web search only.

---

## Jordan

**Tier: B** (plain ASP.NET form post, no CAPTCHA, no login). There is a reachability caveat, covered under Risks.

1. **Best route.** The Companies Control Department (CCD) public inquiry pages on `portal.ccd.gov.jo`. They are ASP.NET WebForms with an UpdatePanel, and no CAPTCHA or login is involved.
2. **Endpoints.** The index of inquiries is `https://portal.ccd.gov.jo/searchcriteria`.
   - **By company name**: `https://portal.ccd.gov.jo/search/bylink12.aspx`. The form posts to `https://portal.ccd.gov.jo/Search/bylink12`.
     - Fields: `ctl00$BreadcrumbPlace$companyName` and the submit `ctl00$BreadcrumbPlace$btnSearch=بحث`.
     - The usual `__VIEWSTATE`, `__EVENTVALIDATION` and `ctl00$ScriptManager1` fields are also needed. Their values were stripped in the Firecrawl copy, so plan to GET then POST with a cookie jar.
     - The page's own tip says to enter the fixed part of the name and not the word «شركة».
   - **By number + type**: `https://portal.ccd.gov.jo/search/by-num.aspx`. It takes the company number plus a company-type dropdown with these options: مساهمة عامة محدودة، ذات مسؤولية محدودة، أجنبية-فرع عامل، أجنبية-فرع غير عامل، تضامن، توصية بسيطة، توصية بالأسهم، عربية مشتركة، معفاه، لا تهدف إلى ربح، مدنيه، استثمار مشترك، مساهمة خاصة محدودة.
   - **By national establishment number**: `https://portal.ccd.gov.jo/search/bylink11.aspx`.
   - **Legal status by national establishment number**: `https://portal.ccd.gov.jo/search/bylink11_Legal.aspx`.
   - **Dissolved or struck-off companies**: `https://portal.ccd.gov.jo/search/Liquid.aspx`.
   - **Insolvency register**: `https://portal.ccd.gov.jo/Search/insol`.
   - **Live test** (Firecrawl browser agent, 4 Dec 2026): a name search for «البنك العربي» returned 3 rows, all on one page. There was no CAPTCHA and no login. The first row:
     - national establishment number 200012583;
     - name البنك العربي;
     - type مساهمة عامة محدودة;
     - registration number 26;
     - registration date 01/01/1930;
     - capital 640800000;
     - status «قائمة»;
     - governorate عمان.
   - **Result columns**: الرقم الوطني للمنشأة، اسم الشركة، النوع، رقم التسجيل، تاريخ التسجيل، رأس المال، الحالة، المحافظة، التلفون، الخلوي.
   - **Format**: an HTML table, `grdResult`, in the UpdatePanel response. Pagination not seen; the sheet notes the result count is capped.
3. **Search by**: name or number. The name must be in Arabic script, because names are registered in Arabic.
   - The national establishment number is 9 digits, for example 200012583. org-id.guide examples look the same (200105534).
   - The registration number is short (26) and is unique only together with the company type.
   - Check digit: unknown.
4. **Status values.** Seen in the live result: «قائمة» (existing or active). The status-change inquiry `bylink14.aspx` lists these:

   | Raw value | Meaning | Shared status |
   | --- | --- | --- |
   | مفسوخة / مفسوخه | dissolved | closed |
   | تحت التصفية | under liquidation | distressed |
   | حولت | converted | unknown; needs a follow-up |
   | مشطوبة | struck off | closed |
   | دمجت | merged | closed; show it |

5. **Access.** No key or registration, no cost. Rate limit not published.
   - The open-data portal shows CCD datasets on search-engine snippets only (not loaded): "Registared Companies" and "Registared Companies and still active", XLS, "Open Jordonian License", dated 16 July 2025.
   - Those datasets would make Jordan tier A, but `opendata.gov.jo` refused every connection: local timeout, Firecrawl tunnel failure, and WebFetch `ECONNREFUSED 193.188.84.207:443`. They remain unverified.
6. **Terms.** No terms-of-use page was found on ccd.gov.jo or the portal. The footer says only "©2026 Companies Control Department Jordan. All rights reserved." Verdict: **unclear**. Ask CCD (+962 6 500 8080) before going live.
7. **Labour list.**
   - **Ministry of Labour**: no public list of employers allowed to hire foreign workers was found. mol.gov.jo timed out locally. The Ministry does publish a QIZ recruitment procedure PDF (a service description, not a list).
   - **Better Work Jordan, Transparency Portal**: `https://portal.betterwork.org/Transparency/Jordan`. It has a JSON endpoint, `POST https://portal.betterwork.org/Transparency/GetSuppliersByCountry` with `countryId=359`, but it returns `{"Total":0}` for Jordan. The page shows "No items to display", so Jordan factories are not publicly listed there. The same endpoint returns 244 rows for Vietnam, Indonesia and Haiti.
   - **Better Work Jordan Annual Report 2025, Annex B**: "Garment factories covered in this report", about 90 factories by name, including Classic Fashion, Jerash Garments, MAS Al Safi and Tusker. Source: https://betterwork.org/wp-content/uploads/2025_-BWJ-Annual-Report_-FINAL.pdf (downloaded; parsed with pdftotext).
     - It is a static yearly PDF list. It can be hand-loaded as a "known QIZ garment employer" list.
     - The same report says "Over half of all migrant workers are from Bangladesh".
     - Treat it as a positive signal only. It is not a licence list.
   - **Recruitment suspension (unverified)**: search results surfaced a Ministry of Labour decision, reposted by Tamkeen on Facebook, «إيقاف استقدام العمالة غير الأردنية في جميع القطاعات», with exceptions that include garments. It was undated in the snippet. Check before wording any answer.
8. **Second sources.**
   - GLEIF: 182 LEI records with a Jordan legal address. Useful for banks and large firms only.
   - Open data portal: possibly, as above.
   - OpenCorporates: not checked.
9. **Risks.**
   - All .gov.jo hosts (ccd, portal.ccd, mit, mol, opendata, portal.jordan) time out from our local network. They do answer Firecrawl from a US egress and from a Singapore egress (both HTTP 200). This looks like IP-range filtering that hits our local network, not a blanket foreign block.
   - Render Singapore itself was not tested. Run one curl from the Render box before building.
   - Arabic-only names. ASP.NET postback is fragile.
10. **If it breaks.** Fallback to the guided self-check: the person opens bylink12 in a browser. A CCD data-sharing request for the open-data XLS is the clean route to tier A.

---

## Lebanon

**Tier: E** (search broken). The only live alternative, the Chamber directory, sits behind reCAPTCHA, so it is a guided self-check (D) at best.

1. **Best route.** None automatable today.
2. **Ministry of Justice Commercial Register, `http://cr.justice.gov.lb/`** (HTTP only). One box, `FindBox`, takes any part of a register number or trade name. It cross-page posts to `search/res_list.aspx`.
   - **Plain curl POST** (4 Dec 2026, query «عوده») returns a bot-protection page instead of results. It holds an obfuscated script that sets cookies `x-bni-fpc=<FingerprintJS visitorId>` and `x-bni-rncf=...`, loaded from `/bnith__...`.
   - **Real browser** (desktop pane, cookies set), «عوده» and «1000» both returned HTTP 200 with an empty frameset body (`<body style="margin: 0px"></body>`). So the search is **broken server-side** as well, not only bot-guarded.
   - `/search/` returns 403.
3. **Search by**: either number or name, Arabic. Examples from org-id.guide: 77621, 1500001. Check digit unknown.
4. **Status values**: unknown (never saw a record).
5. **Access.** Free, no key, nothing to download.
6. **Terms.** `http://cr.justice.gov.lb/disclosure.aspx`, «إتفاقية رفع المسؤولية», item 4. It forbids copying, reproducing, publishing or using the information «لأغراض تجارية أو لأغراض أخرى», and allows small parts only «لغاية الإستشهاد أو البحث العلمي الشخصي أو لغايات تعليمية». Verdict: **restrictive / unclear** for automated reuse.
7. **Labour list.** labor.gov.lb returns a Cloudflare "Sorry, you have been blocked" (403) to plain HTTP. No public list of licensed recruitment offices or employers was found.
8. **Alternatives tested.**
   - **Beirut Chamber (CCIB-BML) "Chamber Connect" directory**, `https://directory.ccib.org.lb/`. A public limited search by name returns members with English and Arabic name, sector, activity, area and phone.
     - Live: `results?name=Audi` in the browser listed "Bank Audi sal / بنك عوده ش م ل", Financial services, Bab Idriss.
     - The data comes from `https://directoryapi.weavewider.com/api/companies/public?...` (a third-party host), and the app loads reCAPTCHA v3 (site key in the bundle). **Not automatable** without a CAPTCHA token.
     - Coverage: Chamber members only. No register number, no status.
     - Reliability: low to medium. It proves the firm is a Chamber member, nothing about whether it is registered or active.
     - www.ccib.org.lb also sits behind a Vercel bot checkpoint (429 to curl).
   - **GLEIF**: 288 LEI records with a Lebanon address. Banks and big firms only.
   - **OpenCorporates**: lists the register (opencorporates.com/registers/138); data freshness not checked.
9. **Risks.** A 2012-era site, an anti-bot layer, results that don't render, and Arabic only.
10. **Lawful routes.**
    - A guided self-check on the CCIB directory, with the person sending a screenshot.
    - Ask the Bangladesh embassy labour wing to obtain the employer's «إفادة» or commercial circular from the register office at the court in the company's region.
    - Ask the Ministry of Justice (justice.gov.lb, Commercial Registry Beirut) whether a data feed exists.

---

## Iraq

**Tier: E** for federal Iraq (the public search returns nothing). **B (partial)** for the Kurdistan Region: trade-name existence only.

1. **Federal Iraq.** The Ministry of Trade's new platform at `https://business.mot.gov.iq/`, launched April 2026 per press reports.
2. **Public table**: `https://business.mot.gov.iq/dataTable/public`, a Yii GridView updated over ajax.
   - Params: `company_name` (at least 3 characters) and `service` (`1` = Iraqi company, `3` = foreign company), with a `CSRFToken` header.
   - Columns: اسم الشركة، الأنشطة المسجلة، مقدار رأس المال، رقم م٠ش٠أ٠، تاريخ م٠ش٠أ٠، الخدمة.
   - **Live**, 4 Dec 2026: «زين», «شركة» and «asia» all returned «لم يتم العثور على أية نتيجة» (no results). This matches the sheet's 1 Dec result.
   - It appears to cover only companies registered through the new platform, and none are returned. The public dashboard at `/dashboards/public` loads its charts by JS; the numbers were not extracted.
   - The old site `tasjeel.mot.gov.iq/newtasjeel/` has registration bulletins (`nashra--2026all.htm`), as HTML pages, and no search.
3. **Kurdistan Region (KRG)**: `https://business.digital.gov.krd/`, a Next.js app. Two public JSON endpoints, both tested by curl and needing no auth:
   - `GET https://business.digital.gov.krd/api/legacy-names/v1/names/public?search=korek`
     - Returns JSON:API with 14 hits, for example "KOREK", "korek mountain telecom" and "korek towers ltd". The fields are `name` and an internal id only. There is no number, no status and no date.
     - Pages are 20 hits; the `meta.page` object gives the counts.
   - `GET https://business.digital.gov.krd/api/processes/v1/public/trade_names/similar?chosenTradeName=korek`
     - Returns new-system trade names, for example id `UN23574637`, "Koresa".
     - Fields: names in Kurdish, English and Arabic; `protectionLevel` (district_level / kri_level); `establishedOn` (2026-10-14); district id.
     - It answers a similar-name check, not an exact lookup.
   - Endpoints that exist in the bundle but returned 404 to anonymous calls: `/v1/public/businesses/by-uen/{uen}` and `/v1/public/businesses/by-trade-name-id/{id}` (the latter tested with `UN23574637`).
   - Terms page: none found (`/en/terms` returns 404).
4. **Status values**: federal unknown. KRG trade names show workflow states in the bundle (granted, rejected, trade_name_reserved), not company status.
5. **Access.** No keys, no cost. Rate limits unknown. No bulk download.
6. **Terms.** None found for either portal. Verdict: **unclear**.
7. **Labour list.** None found. The Ministry of Labour and Social Affairs issues work permits.
8. **Second sources.** GLEIF: 60 LEI records. OpenCorporates: not checked.
9. **Risks.**
   - The federal search is empty and may cover only post-2026 registrations.
   - KRG data proves a name exists, not that the company is active.
   - Two separate registries, federal and KRG.
10. **Lawful routes.**
    - Federal: the registration bulletins (nashra) could be parsed as a weak "was registered" list.
    - Ask the Companies Registration Department (Br@mot.gov.iq, listed on the platform) for a data feed.
    - Embassy labour wing confirmation.
    - KRG: use the legacy-names endpoint as a soft "name exists" signal only.

---

## Iran

**Tier: E** (unreachable; stop here, as briefed).

- **Reachability.** From our network, `rrk.ir` (Official Gazette) timed out after 20 s, and `ilenc.ir` failed DNS resolution (curl exit 6). The 1 Dec sheet records the same for ilenc.ssaa.ir and irsherkat.ssaa.ir. Persian-only sites. Iranian government sites are widely reported to geo-block foreign traffic. **Not practical.**
- **Lawfulness.**
  - Bangladesh has no Iran sanctions affecting this.
  - The bot runs on Render, a US company. US Iran sanctions (31 CFR 560) contain an exemption, 560.210(c). Quote: "The prohibitions contained in this part do not apply to the importation from any country and the exportation to any country of information or informational materials ... whether commercial or otherwise, regardless of format or medium of transmission." (eCFR, via search result.)
  - Reading a free public registry page is therefore probably within the exemption.
  - Paying any Iranian service (for example a paid extract) or contracting an Iranian data provider would not be, and should not be done.
  - Not legal advice; confirm with counsel if ever pursued.
- **Recommendation.** Fallback only: documents plus embassy labour-wing confirmation.

---

## Egypt

**Tier: E** (Egyptian national ID login plus payment).

1. **Route.** Digital Egypt (digital.gov.eg), commercial-register services run by the Internal Trade Development Authority (ITDA). The ITDA `registry.aspx` page links to them.
   - «استعلام عن سجل تجاري»: search a business by name or tax number.
   - «استدلال عن سجل تجاري»: find out a business's status.
2. **Service terms** (browser, 4 Dec 2026), «استدلال عن سجل تجاري»:
   - «الخدمة متاحة لجميع المواطنين المصريين ممن لديهم بطاقة رقم قومي سارية».
   - Search by national ID, by person's name and birth date, or by business name and activity.
   - «يجب اتمام الدفع قبل عرض النتائج».
   - Login required.
3. **Search by**: number (CR number plus registry office, or tax number) or name and activity, Arabic.
4. **Status values**: not seen.
5. **Other sources.**
   - **Tax Authority registered-taxpayer page**, `eta.gov.eg/ar/registered`: HTTP 403 "You are not authorized to access this page" (a Drupal access-denied page). Same from local and from Firecrawl stealth US egress, so it is a permissions block, not geo-blocking.
   - **GAFI**: no public search found (the www host redirects to gafi.gov.eg).
6. **Terms.** The national-ID requirement itself rules out our use (hard rule: no national-ID logins).
7. **Labour list.** None found; the Ministry of Labour issues foreigners' work permits.
8. **Second sources.** GLEIF: 352 LEI records. OpenCorporates: not checked.
9. **Risks.** Arabic only, login, payment.
10. **Lawful routes.** An Egyptian in-country partner (law firm or chamber), who pulls a paid «مستخرج سجل تجاري» on request. Or ask the employer or agency for the extract and have the embassy labour wing attest it. No automated route.

---

## Algeria

**Tier: E** (login plus paid subscription; a foreign subscription exists).

1. **Route.** The CNRC Sidjilcom portal, `https://sidjilcom.cnrc.dz/`, reachable locally (HTTP 200).
   - Public pages: `/web/sidjilcom/...`, for example `rechercheambulant` (street traders) and `drone`.
   - Every company search is under `/group/sidjilcom/...` and returns 302 to `/c/portal/login`. This covers:
     - `repertoire-des-commercants` ("Trouver une entreprise");
     - `recherche-denomination`;
     - `recherche-comptes-sociaux`;
     - `recherche-boal` (the legal-notices bulletin).
2. **Price** (from `/web/sidjilcom/s-abonner`, live):
   - **Unitaire, 3000 DZA / AN**: 1 user, one search type (Commerçants, NAE, Dénominations or BOAL), "Nombre de recherches illimité".
   - **De base, 5000 DZA / Semestre**: 4 search types.
   - **INTEGRAL, 20000 DZA / Semestre**: 5 users, all 5 types including Comptes Sociaux.
   - Activation is free. The page links "Vous vous abonnez à partir de l'étranger ? cliquez ici" to `/group/sidjilcom/abonnementetranger` (behind login), so **foreign subscribers are provided for**. What account creation requires was not seen: `/web/sidjilcom/inscription_en_ligne` redirected.
3. **Search by**: name and register number, French or Arabic. Format not seen.
4. **Status values**: not seen.
5. **API or bulk**: none found. The tax authority (mfdgi.gov.dz, nif.mfdgi.gov.dz) timed out locally. `boal.cnrc.dz` and `cnrc.dz` did not resolve.
6. **Terms.** Not found publicly. A paid login used by a script would need CNRC's written OK. Verdict: **unclear**; treat as not allowed.
7. **Labour list.** None found (Ministry of Labour / ANEM).
8. **Second sources.** GLEIF: 23 LEI records. OpenCorporates: not checked.
9. **Risks.** Login, payment from abroad (method unknown), French/Arabic.
10. **Lawful route.** BRAC IT buys a 3000 DZA/year "Unitaire" foreign subscription, about USD 22 (my own approximate conversion, not from the page). Staff then run manual lookups for cases the bot flags. That is a staff-assisted check, not bot automation. Separately, ask CNRC whether an API or data agreement exists.

---

## Mauritius

**Tier: D** (Cloudflare Turnstile on every search).

1. **Route.** The CBRD Online Search, run by Mauritius Network Services (MNS): `https://onlinesearch.mns.mu/` redirects (301) to `https://onlinesearch.mns.global/`, an Angular app.
2. **Endpoints**, read from `main.7f2aa5c9d020e177.js` and `assets/conf/appConfig.json`:
   - `baseUrl` = `https://onlinesearch.mns.global/`.
   - Company search: `POST onlinesearch/company`.
   - Business search: `POST onlinesearch/business`.
   - Details: `onlinesearch/company/viewCompanyDetails?...` and `onlinesearch/company/printCompanyDetails`.
   - The app loads `challenges.cloudflare.com/turnstile/v0/api.js` and runs a Turnstile widget (`turnstileSiteKey` in the config) before each search.
   - The 1 Dec browser test saw the search never sent, with Turnstile error 600010.
   - I did not call the search API without a token, so it is not tested and treated as gated.
   - `GET onlinesearch/policy` returns JSON with the cookie and privacy notice links only.
3. **Search by**: company or partnership name, file number, business name, or Business Registration Number (BRN). Format not seen.
4. **Status values**: a status column exists per the sheet. Raw values were not seen.
5. **Open data.** `data.govmu.org` sits behind an "Anubis" proof-of-work bot page ("Making sure you're not a bot!"), including the CKAN API paths. No company dataset was confirmed.
6. **Terms.** No automation clause found. Turnstile is itself a clear "no bots" signal. Verdict: **forbidden** in effect.
7. **Labour list.** None found. Work and occupation permits go through the EDB and the Ministry of Labour; not checked.
8. **Second sources.** GLEIF: 4,743 LEI records with a Mauritius address, mostly offshore funds and holding companies. Some use, but rarely the employer of a migrant worker. OpenCorporates: not checked.
9. **Risks.** Turnstile; the app could change.
10. **Lawful routes.**
    - A guided self-check: the person searches onlinesearch.mns.mu and sends a screenshot.
    - Paid API: a web search says MNS runs an "APIMall" (mns.mu/apimall) that lists company-data APIs. The page was not loaded and pricing is unknown. Email MNS to ask for CBRD search API access for a non-profit.

---

## South Africa

**Tier: A$** (official API, free sandbox and small paid tiers, approval needed for production). Until an account is approved, it stays E.

1. **Route.** The CIPC "APIVerse Hub", `https://developer.cipc.co.za/` (reachable locally, HTTP 200).
   - It lists a "Companies API": "An API suite providing read only access to search and retrieve company data. Subscribe". Also an "Authorisation API" ("All CIPC APIs on the developer portal use OAuth 2.0 ... You must subscribe to this API") and a BO (beneficial-ownership) API.
   - The home page links a sandbox operation: `apim.cipc.co.za/api-details#api=cipc-public-data-sandbox&operation=post-information`.
   - Docs at `guide.cipc.co.za`, seen in search results only:
     - `POST .../enterprise/v1/information` with an `Ocp-Apim-Subscription-Key` header;
     - example host `cipc-apm-rs-dev.azure-api.net`;
     - other references: companyprofile and directors.
   - **guide.cipc.co.za refused TLS** from our network: schannel `SEC_E_ILLEGAL_MESSAGE`, Python `SSLV3_ALERT_HANDSHAKE_FAILURE`, and WebFetch failed the same way. So the docs and prices below are **from search-engine snippets, not loaded pages**.
2. **Price (snippet)**, from guide.cipc.co.za/pricing/subscription:
   - Free: up to 100 calls, 5 calls a minute, 30 days sandbox access.
   - Starter: up to 29,750 calls, R1,200 a year.
   - Mid-tier: up to 149,750 calls, R6,000 a year.
   - Corporate: up to 4,950,000 calls, R198,000 a year.
   - Subscription year: 1 April to 31 March.
3. **Who can sign up.** The portal's terms define "Basic Access" as "access to a live production environment that must be requested, reviewed, and approved by us". Whether a foreign NGO, or someone without an SA ID, can register is **unknown, not tested**.
   - CIPC eServices allows foreigners a customer code, per the sheet.
   - Contacts: Data@cipc.co.za; issues via github.com/cipcAdmin/developerportal.
4. **Search by**: number or name. Enterprise number format `YYYY/NNNNNN/NN` is from general knowledge, not verified this session. Status values: **not seen**.
5. **Old route.** `https://eservices.cipc.co.za/Search.aspx` (HTTP 200) says search moved to BizPortal and needs a login. `https://www.bizportal.gov.za/bizprofile.aspx` returns 302 to `login.aspx`. The login needs an SA ID or a CIPC customer code (sheet).
6. **Terms.** `https://developer.cipc.co.za/terms_conditions` grants "a royalty-free, limited, non-exclusive, non-transferable, non-sublicensable, revocable license to access, copy and use the API(s) to develop, test, connect with, and support your Application". Access is only "through unique licensed access credentials ('Token')". Tokens may not be shared, and CIPC may limit usage. The SLA says throttling levels are per API. Verdict: **allowed with an approved API key**. Screen-scraping BizPortal with a login: not allowed under our rules.
7. **Labour list.** No public list found of employers approved to hire foreign workers (Home Affairs or Department of Employment and Labour); not deeply checked.
8. **Second sources.** GLEIF: 3,535 LEI records. OpenCorporates: covers South Africa historically; freshness not checked.
9. **Risks.**
   - Approval process, and production access not yet tested.
   - The docs host fails TLS from our network. Test from Render; it may be a cipher or WAF issue.
   - POPIA means director data must not be fetched; data minimisation already covers this.
10. **Next step.** Register on developer.cipc.co.za, subscribe to the Authorisation and Companies APIs (free sandbox), and email Data@cipc.co.za to confirm that a Bangladeshi NGO can get production "Basic Access" and which tier to buy (Starter, R1,200 a year, is likely enough).

---

## Summary

- **Jordan → B** → POST to CCD `portal.ccd.gov.jo/Search/bylink12` (name) or `by-num`/`bylink11` (number). No CAPTCHA; tested with Arab Bank 200012583 «قائمة». Open-data XLS possible (tier A) but the portal is unreachable. Better Work Annex B gives a static list of about 90 QIZ garment factories.
- **Lebanon → E** → the Ministry of Justice register search returns empty pages even in a real browser, behind a fingerprint bot layer, and its terms forbid reuse. The CCIB Chamber directory works but sits behind reCAPTCHA v3, so it can only serve as a guided self-check.
- **Iraq → E (federal) / B-partial (KRG)** → the federal `business.mot.gov.iq/dataTable/public` returns no results. KRG JSON `api/legacy-names/v1/names/public?search=` and `api/processes/v1/public/trade_names/similar?chosenTradeName=` confirm that a name exists only.
- **Iran → E** → sites unreachable. Reading public info is probably covered by the US informational-materials exemption (31 CFR 560.210(c)), but there is no practical route.
- **Egypt → E** → Digital Egypt commercial-register inquiry is Egyptian national ID plus payment only. The Tax Authority page returns 403. Use an in-country partner or the embassy.
- **Algeria → E** → Sidjilcom search needs a login and a paid subscription (3000 DZA/yr and up; a foreign subscription option exists). Suitable for staff-run checks, not automation.
- **Mauritius → D** → MNS `onlinesearch/company` is gated by Cloudflare Turnstile. Use a guided self-check, and ask MNS about API access.
- **South Africa → A$** → the official CIPC Companies API (developer.cipc.co.za, OAuth 2.0). Free sandbox of 100 calls; paid tiers from R1,200/yr (snippet). Production access needs CIPC approval. BizPortal needs a login.
