# Europe group: how far can the employer check be automated?

Check-digit rules given for number formats (mod-11 and similar) are from general knowledge and were not verified this session; confirm them before coding validation.

Tested 4 Dec 2026 from the research machine (Bangladesh IP), with curl (plain user agent), WebFetch and Firecrawl. Firecrawl credits ran out partway through, so some pages after that could not be re-read. Only company names and numbers were sent anywhere.

Two things apply to all EU countries below:

**EU-wide: BRIS / e-Justice "Find a company".** BRIS (Business Registers Interconnection System) searches the national registers through the e-Justice portal by name or number. No public machine API or developer terms were found (web search, 4 Dec). e-justice.europa.eu returned HTTP 403 to scripted requests (curl and WebFetch) on 4 Dec. It is a person-facing fallback only. The only contact found is just-bris-helpdesk@ec.europa.eu, where you could ask whether machine access exists.

**EU-wide: VIES VAT check (useful second source, tier A).** `GET https://ec.europa.eu/taxation_customs/vies/rest-api/ms/{CC}/vat/{number}` needs no key and returns JSON `{isValid, name, address, ...}`. It confirms only that a VAT number is active, not that the company is in good standing. Whether a name comes back depends on the member state. Live tests on 4 Dec:
- IT 00488410010 → valid, "TIM S.P.A.", Milano.
- EL 094019245 → valid, "ΟΡΓΑΝΙΣΜΟΣ ΤΗΛΕΠΙΚΟΙΝΩΝΙΩΝ ΤΗΣ ΕΛΛΑΔΟΣ…||ΟΤΕ".
- PT 500697256 → valid, "EDP, S.A.".
- AT U62895905 → valid, "A1 Telekom Austria Aktiengesellschaft".
- RO 5022670 → valid, "BANCA TRANSILVANIA SA".
- BG 121830616 → valid, "Банка ДСК - АД".
- DK 24256790 → valid, "NOVO NORDISK A/S".
- IE 4749148U → valid, "RYANAIR DAC".
- ES A82018474 and DE 123475223 → valid, but name and address come back as "---" (these states do not share them).
- HU 10537914 and 10625790 → invalid. These may be wrong numbers or group VAT numbers, so Hungary was not verified.

I did not read VIES's terms or rate limit in this session.

**EU High-Value Datasets (Implementing Regulation (EU) 2023/138, companies category).** I checked what each country actually published using data.europa.eu's HVD facet (`hvdCategory=c_a9135398`) and each national portal. Real company-register HVD offerings found: Ireland (CRO open data, open), Cyprus (data.gov.cy CSV, open), Romania (ONRC CSV on data.gov.ro, open), Greece (GEMI open-data API, free key on approval), Denmark (CVR system-to-system, free account on approval) and Austria (Firmenbuch HVD web service, free but needs an ID Austria login to apply). None found for Italy, Germany, Portugal, Spain, Hungary or Bulgaria.

**GLEIF** (api.gleif.org, free, no key) covers every country here, but only entities that hold an LEI, which in practice means banks, large firms and listed companies. Tested 4 Dec: "A1 Telekom Austria" → LEI 529900OTSLB4O3YEOA18, registeredAs 280571f, ACTIVE; "Banca Transilvania" → RO 5022670, ACTIVE. It is a weak second source for small employers. OpenCorporates was not tested.

---

## United Kingdom
**Tier: A** (planned route confirmed)

**Companies House API (`gb-ch`)**
- Endpoint: `https://api.company-information.service.gov.uk/search/companies?q=<name>` (also `/company/<number>`).
- A call without a key returned 401 `{"error":"Empty Authorization header"}` (4 Dec), which shows a key is required. The key is free.
- Rate limit, quoted from developer-specs.company-information.service.gov.uk/guides/rateLimiting: "You can make up to 600 requests within a five-minute period." Going over gives HTTP 429 for the rest of the window.
- Status values (`company_status`, from the official api-enumerations constants.yml):
  - active
  - dissolved
  - liquidation
  - receivership
  - converted-closed
  - voluntary-arrangement
  - insolvency-proceedings
  - administration
  - open
  - closed
  - registered
  - removed
- `company_status_detail` includes "active-proposal-to-strike-off", which should map to distressed.
- Free monthly bulk: `BasicCompanyData-2026-12-04-part1_7.zip` (69 MB per part, 7 parts), listed at download.companieshouse.gov.uk/en_output.html.
- The 1 Dec hand test (sheet) found BARCLAYS BANK PLC 01026167.

**Sponsor register (`gb-sponsors`)**
- GOV.UK content API: `https://www.gov.uk/api/content/government/publications/register-of-licensed-sponsors-workers` → `details.attachments[0].url`.
- On 4 Dec it pointed to `https://assets.publishing.service.gov.uk/media/6b127d53aff8a57535c6979b/SP_-_Worker_and_Temporary_Worker_Web_Register_-_2026-12-04.csv`: 10,908,810 bytes, text/csv, public_updated_at 2026-12-04T09:24:07Z.
- The file is updated on working days (dated files on 1 Dec and 4 Dec).
- Columns: `Organisation Name, Town/City, County, Type & Rating, Route`.
- There is no company number column, so matching is by name and town only. Values carry stray spaces (" ALT", "London ").

**Second sources:** GLEIF yes; OpenCorporates yes (not tested).

**Risks:** none found. It fits the planned build.

## Italy
**Tier: D** for the registry (free search is behind invisible reCAPTCHA Enterprise). A$ for InfoCamere's paid API. VIES gives an A-level partial check by partita IVA.

**Free search (registroimprese.it)**
- The free search is a Liferay form (`RiRicercaImpreseGratuitaPortlet`, action `cerca`) carrying a session `p_auth` token and a hidden `captchaResp` field.
- The page loads `recaptcha/enterprise.js?render=6LfzooUqAAAAAOuUJWKN_XmVsgxhsFc-YYjfjrej` and calls `grecaptcha.enterprise.execute(..., {action:'submit'})` before submitting (page fetched 4 Dec).
- A person sees no challenge (the 1 Dec sheet test found "TELECOM ITALIA", 115 results, status "Registrata"), but a server would need a reCAPTCHA token. That rules out automation under our rules.
- The terms page was not found on the home page. Automation terms: unknown.

**Official paid API:** InfoCamere "Accesso alle banche dati" (accessoallebanchedati.registroimprese.it/abdo). It offers web services for "Company details, Insolvency Reports, … Company registration reports". It is sold by contract ("Contact an expert"). Prices are not published on the pages read. Whether a foreign NGO can sign up is unknown and needs an email to InfoCamere.

**HVD:** no company-register HVD dataset or API found. The data.europa.eu HVD companies facet shows 0 datasets for Italy. One Chamber of Commerce page says bulk access needs a "convenzione" (agreement).

**Search by:** name or partita IVA / codice fiscale (11 digits, Luhn-type check digit). Example: TIM 00488410010.

**Status words:** "Registrata" seen. The full list is unknown.

**Labour list:** none public.
- The decreto flussi nulla osta is applied for per worker by the employer on the Ministry of Interior's ALI portal (Sportello Unico per l'Immigrazione).
- Access needs SPID or CIE and a PEC (informazionefiscale.it guide, Feb 2026). Applications are seen only by the applicant under "Ricerca domande".
- No public register of employers that applied or were approved was found.

**Fallback (VIES):** VIES by partita IVA returns the official name and address. For example, TIM S.P.A., Via Gaetano Negri 1, Milano (live, 4 Dec).

**Second sources:** GLEIF yes (large firms); OpenCorporates not tested.

**Lawful routes:**
1. VIES (now).
2. InfoCamere paid web service (ask the price and whether non-Italian non-profits are accepted).
3. A person searches registroimprese.it by hand and sends a screenshot.

## Greece
**Tier: A** (free key, on approval)

**GEMI Open Data API** (Κεντρική Υπηρεσία ΓΕΜΗ / KEEE)
- Spec: `https://opendata-api.businessportal.gr/api-docs` (Swagger 2.0). Base `https://opendata-api.businessportal.gr/api/opendata/v1`, header `api_key`.
- Endpoints:
  - `GET /companies?afm=&arGemi=&name=&statuses=&isActive=&resultsOffset=&resultsSize=` (search)
  - `GET /companies/{arGemi}` (full public record)
  - `GET /metadata/companyStatuses`
  - `GET /metadata/legalTypes`
- Live test 4 Dec: with no key → 401 "No API key found in request". With the docs sandbox key "api-docs-key" (published on the techdocs page for testing) → 401 Unauthorized. So no data was returned this session.
- Access, per opendata.businessportal.gr: fill in the register form; after KEEE accepts, you receive a personal api_key.
- Licence quote: "Η χρήση των API και τα ανοικτά δεδομένα ΓΕΜΗ χορηγούνται με άδεια ODC-BY-1.0". **Verdict: allowed.**
- Rate limit: unknown. The sandbox is "υπόκειται σε περιορισμένο αριθμό κλήσεων ανά IP".
- Whether a foreign organisation is accepted: unknown (the register form is JS-loaded and was not read).

**Search by:** AFM (tax number, 9 digits with a mod-11 check digit, e.g. OTE 094019245), GEMI number (e.g. 1037501000), or name. Names are in Greek script, with Latin distinctive titles in some cases.

**Status words:** call `/metadata/companyStatuses` once a key is issued. The sheet saw "Active" (English UI).

**Public search (publicity.businessportal.gr):** a Next.js app that calls `/api/reCaptchaVerifyV3` and `grecaptcha.execute`. Scripted use would mean faking a reCAPTCHA v3 token, so it is not a route for us.

**Labour list:** none found (sheet, 1 Dec).

**Second sources:** VIES returns the Greek name (tested). GLEIF yes. The data.gov.gr HVD facet lists unrelated registers only.

**Risk:** approval time is unknown. Apply early.

## Germany
**Tier: B** (in principle; unverified from our network)

**No official API or HVD.** No HVD or open company-register API was found. The data.europa.eu HVD companies facet for DE lists only a local Oldenburg trade register. OffeneRegister.de (OKF + OpenCorporates) is a one-off unofficial dump and its own text says the register is "von staatlicher Stelle nicht frei zugänglich". It is not official and is out of date.

**Handelsregister.de (Registerportal)**
- A JSF form (POST with ViewState and cookies). It is plain HTTP, has no CAPTCHA, and is free.
- Official terms (handelsregister.de/rp_web/information/welcome.xhtml, read via Firecrawl 4 Dec):
  - "The viewing of the legal entity registers … is accessible for any person by means of individual retrieval"
  - "Systematic retrievals for the purpose of establishing, enhancing or updating independent full or partial registers are not permitted."
  - "Not more than 60 searches or retrievals of legal entities per hour may be conducted at the Register Portal."
  - A higher rate needs a whitelisted IP from the service office at Amtsgericht Hagen.
  - TOR is banned and IPs are blocked on suspicion of abuse.
- **Verdict: allowed for one-off lookups when a person asks, ≤60/h, no caching into a copy of the register.**

**Network test:** from our test machine, TCP to www.handelsregister.de (93.184.141.237/239) timed out twice on 4 Dec, while Firecrawl (US) loaded it. This looks like IP-range blocking of our network (the sheet's browser was also refused on 1 Dec). It must be tested from the Render Singapore server before building.

**Unternehmensregister.de** answered 200 from our machine. Its search needs a session searchToken (sheet). Terms not read.

**Search by:** name, or court + HRA/HRB number (for example "Amtsgericht Bonn HRB 6794"). Numbers are only unique per court, and there is no check digit.

**Status words:** not seen this session (sheet: register info only).

**Labour list:** none found. Approval by the Federal Employment Agency is per worker and not published.

**Second sources:** VIES returns no name for DE (tested). GLEIF yes. OpenCorporates holds old OffeneRegister data.

**Lawful routes if Render is also blocked:**
1. Apply to the Registerportal service office (Amtsgericht Hagen) to whitelist the server IP. They will ask for the purpose and volume.
2. Paid Bundesanzeiger / Unternehmensregister data products (prices not read).

## Austria
**Tier: C** today. A through a partner who has ID Austria. B is possible but the JSON endpoint was not tested.

**HVD API (official, free)**
- JustizOnline "Information on the Reuse of Information" (justizonline.gv.at/jop/web/iwg) lists "API Company data in accordance with Annex 5 of … 2023/138 (High Value Datasets (HVD) of the Business Register)".
- Quotes: "Retrieval via a standardized interface is provided free of charge." But "To submit an application for reuse under the IWG via JustizOnline, an ID Austria is required." After approval, a token appears in the JustizOnline profile.
- Spec downloaded (WebService-HVD.zip, 313 KB, from `/jop/service/dis/v1/iwg/register/download/FBW`). It is a SOAP/XML service with operations sucheFirma, auszug (extract), veraenderungenFirma (changes) and urkunden (documents), plus a PDF interface description.
- We cannot get ID Austria ourselves (national e-ID). **Route: an Austrian partner organisation applies for and holds the token** (or ask the BMJ whether a foreign NGO can apply without ID Austria).

**Public search (JustizOnline Firmenbuchabfrage)**
- An Angular app. Its JS (main.670ea3a8a9203ebc.js) calls `service/fba/search?term=<name>&size=5&page=0` and `service/fba/<id>` (detail).
- I did not call these. The test tool's permission check refused requests to the internal endpoint, so the JSON route is **not tested**.
- In a browser it works without a CAPTCHA (sheet, 1 Dec: "A1 Telekom Austria" → FN 280571f, REGISTERED, Wien). A free partial extract is shown; the full extract costs EUR 4.89.
- Terms on automated use: unknown.

**Search by:** name or Firmenbuchnummer (FN digits + check letter, e.g. 280571f).

**Status words:** "REGISTERED" and deleted (sheet).

**Labour list:** none found.

**Second sources:** VIES returns the name (tested). GLEIF yes (tested, registeredAs 280571f).

## Bulgaria
**Tier: C** (works in a real browser). B is likely through the portal's own JSON API but was not tested.

**Registry Agency EPZEU portal**
- `https://portal.registryagency.bg/CR/en/Reports/ActiveConditionTabResult?uic=<UIC>` returns HTTP 200 HTML (18 KB, 4 Dec). It is only the SPA shell; the record is loaded by JS.
- The JS bundle (`/CR/dist/main.84514c….js`) uses an API root `~/api/` with routes such as `Deeds/<UIC>/…` and `Companies`. These were not called (same tool restriction as Austria).
- No reCAPTCHA string was found in the bundle.
- The sheet's browser test (1 Dec) returned DSK Bank AD for UIC 121830616.

**Open data / HVD:** nothing current found. Capital.bg reported in 2016 that the full register became downloadable as XML on opendata.government.bg. Its successor, data.egov.bg, returned 403 to our machine. No HVD companies dataset is listed for BG on data.europa.eu.

**Search by:** UIC/EIK (9 digits for companies with a mod-11 check digit, 13 for branches; e.g. 121830616) or name. Record data is mostly in Cyrillic.

**Status words:** unknown.

**Terms:** unknown.

**Labour list:** none. The Employment Agency issues permits per worker, and no public check by employer was found (sheet).

**Second sources:** VIES returns the Cyrillic name (tested). GLEIF yes.

**Next steps:** test `/CR/api/Deeds/<UIC>` from the server with the team's go-ahead, and ask the Registry Agency whether bulk open data is still published.

## Cyprus
**Tier: A** (bulk CSV), plus B (live search)

**Open data (official HVD-type)**
- data.gov.cy dataset 1026, "Μητρώο εγγεγραμμένων εταιρειών, εμπορικών επωνυμιών και συνεταιρισμών" (Register of Registered Companies, Trade Names and Cooperatives in Cyprus). The publisher is DRCIP.
- DCAT record: `https://data.gov.cy/el/dataset/1026/dcat-ap-2.0/json`, licence `https://creativecommons.org/licenses/by/4.0/`. **Verdict: allowed.**
- Files:
  - `https://data.gov.cy/sites/default/files/organisations_104.csv`: 93,320,612 bytes, Last-Modified 2 Dec 2026.
  - `registered_office_105.csv`
  - `organisation_officials_90.csv` (people; do not use).
- The file number in the URL changes with each release, so read the current link from the DCAT record each time. OpenSanctions mirrors it and reports "frequency: weekly".
- Columns: ORGANISATION_NAME, REGISTRATION_NO, ORGANISATION_TYPE_CODE, ORGANISATION_TYPE, ORGANISATION_SUB_TYPE, NAME_STATUS_CODE, NAME_STATUS, REGISTRATION_DATE, ORGANISATION_STATUS, ORGANISATION_STATUS_DATE, ADDRESS_SEQ_NO.
- 577,582 rows. Live test: REGISTRATION_NO 165, type C → "BANK OF CYPRUS PUBLIC COMPANY LIMITED", Εγγεγραμμένη, registered 31/12/1943.

**Status words** (full count, 4 Dec):
- Εγγεγραμμένη (registered): 201,537 → active.
- Διαγραμμένη (struck off): 270,759 → closed.
- Distressed (strike-off or insolvency under way):
  - Στάληκε επιστολή Υπενθύμισης (reminder letter sent, the first strike-off step): 56,488.
  - Δημοσιεύτηκε η Τρίμηνη (three-month strike-off notice published): 9,926.
  - Εκούσια Εκκαθάριση από Μετόχους / από Πιστωτές (voluntary liquidation by members / by creditors).
  - Εκκαθάριση με Διάταγμα Δικαστηρίου (court liquidation).
  - Υπο Εκκαθάριση (in liquidation).
  - Υπο Διαχείριση (under administration).
  - Διορισμός Προσωρινού Εκκαθαριστή (provisional liquidator appointed).
- Closed:
  - Διάλυση λόγω Ολοκλήρωσης (Εκούσιας) Εκκαθάρισης (dissolved after liquidation).
  - Διαλύθηκε λόγω συγχώνευσης (dissolved by merger).
- About 8 rows hold junk values (numbers or blanks), so default them to unknown.

**Live search**
- `https://efiling.drcor.mcit.gov.cy/DrcorPublic/SearchResults.aspx?name=<NAME>&number=%25&searchtype=optStartMatch&index=1&tname=%25&sc=0` gives plain HTML, with no CAPTCHA.
- By number: `name=%25&number=165&sc=1` → 2 rows, both ΗΕ 165, including BANK OF CYPRUS PUBLIC COMPANY LIMITED, Εγγεγραμμένη, "Τελευταία ενημέρωση 04/12/2026".
- Results are paged and the UI is Greek.

**Number format:** the prefix is in Greek letters ("ΗΕ 165": Eta, Epsilon), but people type Latin "HE 165". Normalise both and strip the prefix. The CSV stores the bare number plus a type code: C = company, B = trade name, O = foreign, and so on.

**Labour list:** none found.

**Second sources:** GLEIF yes. VIES not verified (my test number was invalid).

## Denmark
**Tier: A** (free account on approval). The public web search is behind Cloudflare.

**CVR system-to-system access** (datacvr.virk.dk/artikel/system-til-system-adgang-til-cvr-data)
- Elasticsearch 6.8 REST at `http://distribution.virk.dk/cvr-permanent/virksomhed/_search`. It returned 401 without credentials on 4 Dec.
- Quotes: "Det er gratis at benytte løsningen." / "Data opdateres nær realtid". Access is requested through a virk.dk form, and "der normalt er tre ugers behandlingstid på brugeroprettelser".
- Terms: "Vilkår for brug af danske offentlige data" (PDF linked on that page). **Verdict: allowed.** Contact: cvrselvbetjening@erst.dk.
- Whether a foreign NGO can apply: unknown; the form was not read.
- Rate limit: unknown.

**Rules from erhvervsstyrelsen.dk:**
- Advertising-protected companies' data "ikke må benyttes … med henblik på direkte markedsføring". This does not affect us.
- "CPR-nummer videregives ikke til private."

**Public search:** datacvr.virk.dk returned a Cloudflare "Just a moment…" challenge (HTTP 403) to curl on 4 Dec, for both the search page and its JSON gateway.

**Search by:** CVR number (8 digits with a mod-11 check digit, e.g. Novo Nordisk 24256790) or name.

**Status words:** "Normal" (sheet). Others were not seen this session.

**Labour list (yes)**
- SIRI "Certified companies" (Fast-track scheme): `https://www.nyidanmark.dk/en-GB/Words-and-concepts/SIRI/Certified-companies`.
- Plain HTML table "Name of company / CVR no.", 392 KB, about 989 entries, "Last updated 21-10-2026" (fetched 4 Dec).
- Live test: "Novo Nordisk A/S 24256790" is listed.
- It covers Fast-track employers only. Employers using the pay-limit or positive-list routes need no certification and are not on it.

**Second sources:** VIES returns the name (tested). GLEIF yes.

## Hungary
**Tier: D** (reCAPTCHA on every search)

**Free search:** e-cegjegyzek.hu (Céginformációs Szolgálat, Ministry of Justice) opens a Google reCAPTCHA on search (sheet, 1 Dec). The page answered 200 on 4 Dec. Free data is "informational only".

**HVD / open data:** none found. data.europa.eu has no HU companies HVD dataset; the Hungarian HVD page found is KSH statistics only.

**Paid route:** the certified service occsz.e-cegjegyzek.hu has an XML service (XSD-documented). Per Kyckr, it is sold under a contract with the Ministry of Justice and Magyar Cégadat Szolgáltató Kft. Prices and eligibility for a foreign NGO: unknown (A$).

**Search by:** cégjegyzékszám (company register number, format NN-NN-NNNNNN), adószám (tax number, 8+1+2 digits) or name. No example was verified this session.

**Status words / terms:** unknown.

**Labour list:** required by law but not found online.
- Govt Decree 226/2022 says the minister keeps a publicly available national register of qualified temporary-work agencies (minősített kölcsönbeadók). They are the only channel for guest workers, and the register records name, seat, tax number and the HUF 50 million guarantee.
- No online copy was found (4 Dec search, nor in the sheet on 1 Dec).

**Second sources:** VIES unclear (two test numbers returned invalid). GLEIF yes.

**Lawful routes:**
1. A person runs e-cegjegyzek.hu and sends a screenshot.
2. The paid OCCSZ XML contract.
3. Ask the ministry for the qualified-agency register.

## Ireland
**Tier: A** (open data API + daily bulk, no key)

**CRO Open Data Portal (CKAN)** (opendata.cro.ie, mirrored on data.gov.ie as "Company Records")
- Licence "Creative Commons Attribution 4.0", frequency "Daily" (package_show, 4 Dec). **Verdict: allowed.**
- API: `https://opendata.cro.ie/api/3/action/datastore_search?resource_id=3fef41bc-b8f4-4b10-8434-ce51c29b1bba` with `filters={"company_num":104547}` or `q=<name>&limit=`. It returns JSON and pages with `offset`/`limit`. The total is 830,687 records.
- Live test 4 Dec:
  - `company_num 104547` → "RYANAIR DESIGNATED ACTIVITY COMPANY", status "Normal ", type DAC, registered 1984-11-28, Swords Co. Dublin, last AR 2026-10-09.
  - `q=ryanair` → 20 hits.
- Bulk: `…/download/companies.csv.zip` redirects to a Linode object store. 47,801,780 bytes, Last-Modified 4 Dec 2026 04:17 GMT.
- Rate limit: none stated.
- Fields include company_status, company_status_date, comp_dissolved_date, company_type, address 1–4 and eircode. There are no officers.

**Status words** (distinct values from the API):
- Active: "Normal" (note the trailing space in "Normal ").
- Distressed:
  - Administration
  - Administration (UK)
  - Examinership
  - Liquidation
  - Liquidation (UK)
  - Liquidation stayed
  - Strike Off Listed
- Closed:
  - Dissolved
  - Dissolved PostMerger
  - Dissolved by Divis
  - Dissolved-20 years
  - Struck Off
  - Ceased
  - Ceased IRL
  - De-Registered ICAV
  - De-Registered Investment Company
  - Deleted CB Conversion
  - Deleted CB Merger
  - Deleted as per SE Tr
  - Deleted per SE merge
  - Conv. to IndProvSoc

**Number:** the CRO number is a plain integer. Business names (sole traders) are a separate register and are not in this dataset.

**Labour list (yes)**
- DETE "Employment permits issued to companies 2026": `https://assets.gov.ie/static/documents/0113cdde/employment-permits-issued-to-companies-2026.xlsx` (553,822 bytes). The page (gov.ie, "Published on: 2 December 2026") says it covers "companies issued with permits from the beginning of the year up until the last day of the previous month".
- Columns: Employer Name, Permits Issued Jan…Nov, Total. About 9,096 employers. There is no CRO number, so match by name.
- Live test: "Ryanair DAC" is listed.
- gov.ie returns 403 to curl (the page was read via Firecrawl). The assets.gov.ie file downloads fine with curl. The file URL changes each month, so it must be found again each time.

**Second sources:** VIES returns the name (tested). GLEIF yes. The CRO Open Services API (services.cro.ie, key needed) was not tested.

## Portugal
**Tier: D** (reCAPTCHA). Fallback: the company's certidão permanente access code, checked by a person. VIES gives an A-level partial check by NIPC.

**Public search:** publicacoes.mj.pt/Pesquisa.aspx (published company acts) loads Google reCAPTCHA (`data-sitekey="6LfWfwkTAAAAAF_tbbsmS54u0N7kpwdWF_kxp3Ks"`, `recaptcha.execute()`, 4 Dec).

**Certidão permanente**
- gov.pt says "Qualquer pessoa que tenha o código de acesso" may consult it online. It covers registration, documents and bylaws, and is valid 1–4 years. Its consult link goes to `conservatoria.justica.gov.pt/empresa/certidoes/consulta-de-certidao-permanente-de-empresa-ou-pessoa-coletiva`.
- That page returned HTTP 500 "Page cannot be displayed … Client IP 103.187.94.48" to our machine, which looks like a WAF block of foreign or scripted traffic.
- Whether the bot could fetch a certidão from a code the person supplies: **not tested**, and it is not public data. It is a good option for a person to check by hand.

**HVD / open data:** none found. dados.gov.pt's IRN dataset "Registo Comercial Online" (CC-BY-SA) holds only monthly counts. None of dados.gov.pt's 282 HVD-tagged datasets is a company register.

**Search by:** NIPC/NIF (9 digits, mod-11 check digit, e.g. EDP 500697256) or name.

**Status / terms:** unknown.

**Labour list:** none found.

**Second sources:** VIES returns the name (EDP, S.A., tested). GLEIF yes.

**Lawful routes:**
1. VIES.
2. A person opens the certidão with the employer's code.
3. Paid certidão (gov.pt), price not read.

## Spain
**Tier: D** (slider CAPTCHA, and the WAF rejects scripted requests). Partial A via the BOE BORME open-data API.

**Registradores "Directorio de Sociedades" (opendata.registradores.org):** this is the free open data under Ley 11/2023 and art. 17.5 Código de Comercio. It returned an F5-style "Request Rejected … support ID" page (HTTP 200, 269 bytes) to curl on 4 Dec, and the sheet saw a slider CAPTCHA (captcha-range) in a browser. A datos.gob.es data request from a user says it "no permite acceder a una descarga masiva". No HVD bulk or API was found.

**BOE BORME open data API (official, free, no key)**
- `https://www.boe.es/datosabiertos/api/borme/sumario/YYYYMMDD` (Accept: application/json).
- Live test 4 Dec for 20261203 → 200, 62 KB JSON. Section A "Empresarios. Actos inscritos" is split by province, with PDF/HTML/XML links (e.g. BORME-A-2026-232-01).
- Section A lists each company act (constitución, disolución, extinción, etc.) as it is registered. A daily job could index the acts and flag dissolved or extinct companies by name.
- It is not a register lookup: companies with no recent acts won't appear, and parsing the per-province text is work.
- BOE reuse terms: not read this session.

**Paid route:** a nota simple / nota informativa from sede.registradores.org (requires an account; price not read). A$ for automated use is unknown.

**Search by:** NIF (letter + 8 characters; the A82018474 used in the VIES test is valid) or name.

**Status words:** unknown.

**Labour list:** none found.

**Second sources:** VIES confirms the NIF is valid but returns no name ("---"). GLEIF yes.

## Romania
**Tier: A** (ANAF API by CUI; ONRC bulk CSV)

**ANAF web service (official, free, no key)**
- `POST https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva`, body `[{"cui":5022670,"data":"2026-12-04"}]`.
- Live test 4 Dec → "BANCA TRANSILVANIA SA", Cluj-Napoca, `stare_inregistrare` "INREGISTRAT din data 24.12.1993", nrRegCom J1993004155124, CAEN 6419, plus a `stare_inactiv` block with `dataRadiere` (deregistration date) and `statusInactivi`.
- **Gotcha:** with user agent "Mozilla/5.0" the connection was reset (curl error 56) three times. With curl's default user agent it worked. Use a plain, honest user agent.
- Limits, quoted from the official doc static.anaf.ro/…/doc_WS_V9.txt: "Un request poate contine maxim 100 de CUI-uri. Un client poate executa maxim 1 request pe secunda." / "Orice tentativa de suprasolicitare a serverului va fi pedepsita conform reglementarilor in vigoare." **Verdict: allowed within 1 request/s.**
- **Search by CUI only, not name.** The CUI is 2–10 digits with a check digit (key 753217532).

**ONRC open data (data.gov.ro, organisation "onrc")**
- Dataset "Firme înregistrate la Registrul Comerțului până la data de 04.11.2026" (published 6 Nov 2026). Earlier releases: 19.10.2026, 02.09.2026, so roughly every 2–6 weeks.
- Files:
  - OD_FIRME.CSV: 696,515,538 bytes (names, CUI, register number, address).
  - OD_STARE_FIRMA.CSV: 92 MB (status codes).
  - OD_CAEN_AUTORIZAT.CSV: 439 MB.
  - Legal-representative files (people; skip).
- Status codes are decoded with N_STARE_FIRMA.CSV in the companion "Nomenclatoare" dataset.
- From our machine, data.gov.ro timed out (TCP never connected), and Firecrawl's file download hit "document_antibot". The dataset page itself loaded via Firecrawl. So the file contents and the status nomenclature were **not read**.
- Licence not shown in the metadata read.
- Size is a problem for the free plan. Stream and keep only name, CUI, register number and status in Postgres.

**ONRC portal:** RECOM / InfoCert need an account and payment (sheet).

**Labour list:** none. IGI issues work authorisations per worker (sheet).

**Second sources:** VIES returns the name (tested). GLEIF yes (tested: RO 5022670 ACTIVE).

**Risk:** the ANAF and data.gov.ro reachability problems. Test both from Render Singapore.

---

## Summary
- United Kingdom → A → Companies House API (free key, 600 req/5 min) plus the sponsor CSV located through the GOV.UK content API (10.9 MB, refreshed on working days; no company number column).
- Ireland → A → CRO CKAN datastore API (no key, CC BY 4.0, daily, by number or name) plus the DETE permits-to-companies XLSX (monthly).
- Cyprus → A → data.gov.cy organisations CSV (93 MB, CC BY 4.0, weekly, full status list); live DRCOR query-string search as a backup (B).
- Romania → A → ANAF v9 JSON API by CUI only (1 req/s; plain user agent); ONRC bulk CSV for name search (697 MB; unreachable from our machine).
- Denmark → A → CVR Elasticsearch system-to-system access (free, about 3-week approval); SIRI Fast-track certified list in HTML with CVR numbers.
- Greece → A → GEMI Open Data API (free key on approval, ODC-BY); public search uses reCAPTCHA v3.
- Germany → B → Handelsregister JSF form, allowed for individual lookups ≤60/h; timed out from our network, so test from Render; no API or HVD.
- Austria → C → JustizOnline browser search (JSON endpoint seen, not tested); free HVD SOAP API needs an ID Austria applicant (partner route).
- Bulgaria → C → EPZEU SPA (internal `/CR/api/Deeds/<UIC>` not tested); no current open bulk found.
- Italy → D → registroimprese.it uses invisible reCAPTCHA Enterprise; VIES by partita IVA (A, partial); InfoCamere paid API (A$, price unknown).
- Hungary → D → e-cegjegyzek reCAPTCHA; paid OCCSZ XML; the qualified-agency register is required by law but not found online.
- Portugal → D → reCAPTCHA plus a WAF block; certidão permanente code checked by a person; VIES (A, partial).
- Spain → D → Registradores directory has a slider CAPTCHA and a WAF; BOE BORME daily API (A, partial: acts and dissolutions only); VIES gives no name.
- All EU → VIES REST (no key) is a useful VAT-active check with the official name for IT, EL, PT, AT, RO, BG, DK, IE. BRIS has no machine API.
