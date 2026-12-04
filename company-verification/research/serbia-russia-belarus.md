# Serbia, Russia, Belarus: how far can the employer check be automated?

Tested 4 Dec 2026 (UTC; 5 Dec in Dhaka) from the research machine (Bangladesh IP, 103.187.94.x) with curl and small Python scripts using the plain user agent `bsaisl-research/1.0`, plus WebFetch (US servers). Firecrawl was out of credits for the whole session. Only company names and registration numbers were sent anywhere. None of the three countries is in the 1 Dec hand-test sheet, so everything below is from this session.

Check-digit rules mentioned for number formats are from general knowledge and were not verified this session; confirm them before coding validation.

**Sanctions (Russia and Belarus), what was found.** This is a note, not legal advice.
- I downloaded OFAC's SDN list (SDN.CSV and ALT.CSV, publication dated 2026-12-01, via sanctionslistservice.ofac.treas.gov) and searched it. The operators of the routes below are not listed by name: Russia's Federal Tax Service (FNS), Belarus's Ministry of Taxes and Duties (MNS) and Belarus's Ministry of Justice. Several other Belarusian state bodies are listed (for example the KGB and the MVD's Internal Troops), and 183 rows carry the BELARUS-EO14038 programme tag.
- Many large Russian companies are SDN-listed, including "PUBLIC JOINT STOCK COMPANY SBERBANK OF RUSSIA" (RUSSIA-EO14024). The SDN CSV is itself a free, useful second check: the bot could flag a Russian or Belarusian employer that is sanctioned, since wages from such a company may be hard to send home.
- A free public lookup is not a payment or a contract, and I found nothing that names reading a public register as prohibited. I did not read EU Regulation 833/2014, UK rules or Render's terms of service on sanctioned countries, so those are **unknown**. The paid Russian bulk route (paying the Russian treasury) would be a real transaction with a Russian state body; get legal advice before considering it.

---

## Serbia
**Tier: A** (official open-data JSON API, full dump, no key, open licence). The bot cannot use the public search site: it is WAF-blocked to us and cannot be read.

**APR open-data API (Agencija za privredne registre, the Serbian Business Registers Agency)**
- Listed on the national portal data.gov.rs as "АПИ за Регистар привредних друштава" (API for the Register of Companies), publisher APR, tagged as an EU High-Value Dataset (companies). Read through the portal's own API: `https://data.gov.rs/api/1/datasets/api-za-registar-privrednikh-drushtava/`.
- Endpoint: `GET https://openapi.apr.gov.rs/api/opendata/companies` (no key, no CAPTCHA). It returns **one JSON document with every company**. There is no per-company or name query: `/companies/17162543` gave 404, and `?MaticniBroj=` was ignored and returned the full dump.
- Live test, 4 Dec: HTTP 200, `application/json`, 57,911,375 bytes. The download took 194 s from our machine, and a 60 s timeout cut it off part-way (so allow minutes). Shape:
  - `{"DatumPreseka":"2026-11-30","Podaci":{"<matični broj>":{PoslovnoIme, SifraOpstine, NazivOpstine, NazivStatus, DatumOsnivanja, NazivPravneForme, SifraDelatnosti}}}`
  - 134,203 companies, all keyed by the 8-digit matični broj (registration number).
  - `17162543` → "Preduzeće za telekomunikacije Telekom Srbija akcionarsko društvo, Beograd", Активан, founded 1997-05-23, Савски венац.
  - `20084693` → NIS (Naftna industrija Srbije) A.D. Novi Sad, Активан.
- Other APR APIs on the same host:
  - `/api/opendata/companies/financial-statements` (57 MB, financial statements).
  - `/api/opendata/ngo` (associations and foundations, 32 MB).
  - Nothing found for sole traders (preduzetnici); they are not in this dataset.
- Update frequency: the description says "Фреквенција ажурирања: једном месечно" (updated once a month), but the metadata says continuous / "У реалном времену" (real time). The dump read on 4 Dec had a cut-off date of 30 Nov 2026, so plan on monthly.
- Build: download once a month, keep about 134k rows in Postgres (number, name, municipality, status, legal form), and search by number or name locally.

**Status words (`NazivStatus`, full count 4 Dec)**
- Активан (active): 125,059.
- Distressed:
  - У ликвидацији (in liquidation): 6,037.
  - У принудној ликвидацији (in compulsory liquidation): 1,704.
  - У стечају (in bankruptcy): 1,403.
- **Closed or struck-off companies are not in the dump** (its description lists only active, bankruptcy, liquidation and compulsory liquidation). So "not found" means one of: closed or deleted, never existed, a sole trader, or a wrong number. The bot must say that, not "fake".

**Gotcha: TLS chain.** openapi.apr.gov.rs sends only its leaf certificate (`CN=*.apr.gov.rs`, issued by "SSL2BUY EMEA RSA Domain Validation Secure Server CA"; openssl: "unable to verify the first certificate"). Windows curl worked because it fetches the missing intermediate itself. WebFetch, which runs on Node like our bot, failed with "unable to verify the first certificate". Fix: ship the intermediate from the certificate's AIA URL `http://crt.sectigo.com/SSL2BUYEMEARSADomainValidationSecureServerCA.crt` and pass it via `NODE_EXTRA_CA_CERTS` or a custom agent `ca`. Do not turn off verification.

**Licence:** the dataset licence is `sodl`, "Српска лиценца за отворене податке" (Serbian Open Data Licence). Its text is on data.gov.rs/sr/terms:
- "The data provided may be re-used by any legal or natural person, for commercial and non-commercial purposes".
- Users must cite the source, give the download date and URL, and mark any changes.
- **Verdict: allowed** (with attribution).

**Public search (pretraga2.apr.gov.rs/unifiedentitysearch):**
- From our machine the TLS connection opened, then the server asked for renegotiation and closed with an empty reply.
- www.apr.gov.rs returned HTTP 500 "Web Page Blocked! … Attack ID: 20000018" (a FortiWeb-style WAF) to our IP. WebFetch from the US also got HTTP 500 on an apr.gov.rs page.
- So APR's web front is blocked to scripted traffic, and whether it uses a CAPTCHA is **unknown**. The open API host is separate and was not blocked.

**Search by:** matični broj (company registration number, 8 digits, e.g. 17162543; mod-11 check digit, unverified) in the dump. Name search is local only: names are in Latin script (mixed case), while municipality, status and legal form are in Cyrillic. The PIB (tax number, 9 digits) is **not** in the dump, so a person who only has a PIB cannot be matched by number.

**Paid APR services:** APR's page "e-data on request / status and other business data" exists (found by search), but it returned the WAF block, so price and terms are unknown. A web search summary says APR opened a business-data portal in Sept 2025; it was not read.

**Labour list:** none found.
- Work permits (and the single permit, jedinstvena dozvola) are issued per worker through the National Employment Service (NSZ).
- The labour ministry (minrzs.gov.rs, "Сектор за рад и запошљавање" documents page, read 4 Dec) has licence forms and fee instructions for private employment agencies and temporary-work agencies, but no list of licensed agencies or employers.
- zaposli.gov.rs did not connect from our machine.

**Second sources:**
- data.gov.rs: yes (this is the route).
- GLEIF: 150 issued LEIs for RS, weak. Tested: registeredAs 17162543 → Telekom Srbija, LEI 254900OVY0XI1DFYC092, ACTIVE.
- OpenCorporates: not tested.

**Risks:**
1. The monthly dump is 58 MB and slow from our side, so test the download from Render Singapore.
2. The TLS chain fix above.
3. Closed companies are missing from the dump.
4. No PIB in the dump.

## Russia
**Tier: B** (plain HTTP JSON behind the official FNS search, no CAPTCHA in tests, no login). A$ for the official bulk subscription.

**Route 1: FNS "Предоставление сведений из ЕГРЮЛ/ЕГРИП" (egrul.nalog.ru)**
Flow, read from the page's own `js/index.js` and tested live on 4 Dec:
1. `GET https://egrul.nalog.ru/index.html` to get a session cookie. The page sets `var CAPTCHA_REQUIRED = false;`.
2. `POST https://egrul.nalog.ru/` (form-encoded) with `vyp3CaptchaToken=&page=&query=<INN|OGRN|name>&nameEq=&region=`. It returns `{"t":"<token>","captchaRequired":false}`.
3. `GET https://egrul.nalog.ru/search-result/<t>?r=<ms>`. Poll while it returns `{"status":"wait"}`; then you get `{"rows":[...]}`, 20 rows per page, with `cnt` and `tot` totals; page with `page=N` in step 2.
4. Optional signed PDF extract: `GET vyp-request/<row.t>`, then poll `vyp-status/<row.t>` until "ready", then `vyp-download/<row.t>`. Not needed for the check.

Row fields: `n` full name, `c` short name, `i` INN, `o` OGRN, `p` KPP, `r` OGRN date, `rn` region, `k` (`ul` company / `fl` sole trader), `e` "Дата прекращения деятельности" (date activity ended), `v` "Дата признания регистрации недействительной" (date registration declared invalid). `g` holds the director's name, which is a person's data: drop it.

Live tests (4 Dec):
- `7707083893` → ПАО СБЕРБАНК, OGRN 1027700132195, Г.Москва, no `e`.
- Name "МОБИЛЬНЫЕ ТЕЛЕСИСТЕМЫ" → 20 of 2,108 rows. Examples:
  - ПАО "МТС" INN 7740000076, no `e` (active).
  - ООО "МОБИЛЬНЫЕ ТЕЛЕСИСТЕМЫ" INN 7007011533, `e` 28.08.2026 (closed).
- One name query sent from bash returned 0 rows, because the shell sent the Cyrillic in the wrong encoding. Send UTF-8 form data.

The CAPTCHA exists but is conditional. The JS shows a CAPTCHA dialog when the server returns `captchaRequired: true` or a `captchaSearch` error, and the token goes in `vyp3CaptchaToken`. I did not trigger it with about 5 searches. The threshold is **unknown**; if a CAPTCHA appears, the bot must stop and fall back (no solving).

Terms: the about page says the service exists under art. 7(1) of Law 129-FZ, "предусматривающим бесплатное предоставление … сведений о конкретном юридическом лице" (free provision of information on a specific legal entity), and data "актуализируются ежедневно" (are updated daily). No text on automated access, scraping or rate limits was found on egrul.nalog.ru. **Verdict: unclear.** One-off lookups of a named company match the stated purpose. Keep it to the person's request, with no crawling or caching into a copy.

**Route 2: FNS "Прозрачный бизнес" (pb.nalog.ru), which gives a status word**
- `POST https://pb.nalog.ru/search-proc.json` with `mode=search-ul&queryUl=<INN|OGRN|name>&page=1&pageSize=10&pbCaptchaToken=` returns `{"id":"…","captchaRequired":false}`.
- Then `POST https://pb.nalog.ru/search-proc.json` with `id=<id>&method=get-response` returns JSON.
- Live tests (4 Dec):
  - INN 7740000076 → ПАО "МТС", `sulst_name_ex` "Действующая организация", `sulst_ex` "10", `pr_liq` "0", `invalid` "0", main OKVED 61.20.2.
  - INN 7007011533 → `sulst_name_ex` "Деятельность прекращена", `sulst_ex` "50", `invalid` "1".
- It has the same conditional CAPTCHA (`pbCaptchaToken`, `captchaRequired`). Terms not found. Verdict unclear, as for Route 1.

**Status words seen:** "Действующая организация" (active, code 10) and "Деятельность прекращена" (activity ended, code 50) on pb.nalog.ru; on egrul.nalog.ru, any `e` or `v` date means closed or invalid. Liquidation and bankruptcy wording was not seen this session; the PDF extract and pb's other codes carry it.

**Official bulk (A$):** nalog.gov.ru "Порядок предоставления доступа к сведениям из ЕГРЮЛ и ЕГРИП" (read 4 Dec) quotes Government Resolution No. 462 of 19.05.2014:
- "за годовое абонентское обслуживание одного рабочего места одного реестра (ЕГРЮЛ или ЕГРИП) - 150 тысяч рублей" (annual subscription for one workstation for one register, EGRUL or EGRIP: RUB 150,000). This includes daily-updated data and "интеграция сведений … в своих информационных системах" (integration into your own systems).
- One-off full copy: RUB 50,000; update: RUB 5,000.
- It is applied for by post with a payment document. Whether a foreign NGO can apply and pay is **unknown**, and paying the Russian treasury raises the sanctions question above.

**FNS open data (nalog.gov.ru/opendata), free, XML zips on file.nalog.ru**
- The EGRUL itself is **not** offered as free open data.
- Useful related sets:
  - `7707329152-sshr2019`: average headcount per company (zip 92,708,658 bytes, updated 25.11.2026, data for 2025). A company reporting 0 to 2 staff while "hiring 200 Bangladeshi workers" is a strong red flag.
  - `7707329152-rsmp`: SME register, 2.17 GB zip, 11.11.2026. Too big for the free plan.
  - `7707329152-masaddress`: mass-registration addresses (a shell-company flag).
  - `7707329152-debtam`: tax debts.
- The standard open-data terms PDF (`/files/tipovye_usloviya_od.pdf`) returned 403, so its text was **not read**.

**Search by:** INN (10 digits for companies, check digit; 12 for sole traders), OGRN (13 digits) or OGRNIP (15), or name in Cyrillic. Latin input will need transliteration or a lookup by number.

**Labour list:** none public.
- Employers hiring visa-country nationals (Bangladesh is one) need an MVD "разрешение на привлечение и использование иностранных работников" (permit to hire and use foreign workers). No public register of holders was found (web search, 4 Dec).
- MVD's "реестр контролируемых лиц" (register of controlled persons, мвд.рф/rkl) checks a **person** by name, date of birth and passport. It is not usable under our rules.

**Second sources:**
- GLEIF: weak. 1,888 RU records, only 460 ISSUED; many lapsed after 2022.
- OFAC SDN CSV: useful as a sanctions flag (see top).
- OpenCorporates: not tested.

**Risks:**
1. The CAPTCHA can switch on at any time.
2. Reachability: egrul.nalog.ru answered from both Bangladesh and the US (WebFetch), so Render Singapore will probably work, but test it.
3. Sanctions and legal review before launch.

## Belarus
**Tier: A** by UNP (official free REST API of the Ministry of Taxes' State Register of Payers). There is no automated name search (the UI's name search is CAPTCHA-gated), and the Ministry of Justice register (EGR) is unreachable from outside Belarus.

**MNS "Государственный реестр плательщиков" (GRP, State Register of Payers) REST API**
- Documented inside the GRP web app (grp.nalog.gov.by/grp, Angular bundle main.9b5b6a0f3e25f146c023.js), under the page heading "REST API. Получение сведений по юридическим лицам" (REST API: data on legal entities).
- Example given there: `http://grp.nalog.gov.by/api/grp-public/data?unp=100582333&charset=UTF-8&type=json`. Parameters: `unp`, optional `charset` and `type` (JSON or XML).
- Fields: VUNP (УНП), VNAIMP (full name), VNAIMK (short name), DREG (date registered), NMNS/VMNS (tax inspectorate), CKODSOST (status code), DLIKV (date status changed / liquidation), VPADRES (address). VKODS (status text) and VLIKV (liquidation basis) also come back.
- Live tests (4 Dec, no key, no CAPTCHA):
  - `unp=600122610` → `"vnaimk":"ОАО \"Беларуськалий\""`, Солигорск, dreg 1994-05-17, `"ckodsost":"1","vkods":"Действующий"`, dlikv null.
  - `unp=800013732` → СООО "МОБИЛЬНЫЕ ТЕЛЕСИСТЕМЫ", Минск, dreg 2002-04-10, Действующий.
  - The same call also worked through WebFetch from the US, so it is not geo-blocked.
- Name search exists at `POST /api/grp-public/search/payer`, but the UI only enables it after a CAPTCHA (`isCaptchaPassed`, CaptchaModalComponent). **Do not use it.**
- Status words: "Действующий" (active, code 1) seen. The other values (liquidated, in liquidation) were **not seen**, because I had no known closed UNP to test. Treat any non-1 code, or a non-null `dlikv`/`vlikv`, as not active, and log new values. The UI also shows "Неактивный плательщик более 12-и месяцев" (payer inactive for over 12 months), worth flagging.
- Terms: none found. The ministry publishes the example URL for public use. **Verdict: unclear, leaning allowed** for one-off lookups by UNP.
- Old URL `https://www.portal.nalog.gov.by/grp/getData?unp=…` now 301-redirects to `lkfl.portal.nalog.gov.by`; use the grp.nalog.gov.by API.

**Ministry of Justice EGR (egr.gov.by), the actual company register**
- `https://egr.gov.by/` and `/api/v2/egr/...`: TCP connect timed out from Bangladesh, and WebFetch from the US got ECONNREFUSED. minjust.gov.by, portal.gov.by, e-pasluga.by and data.gov.by did the same.
- This looks like geo-blocking of foreign IPs, since www.nalog.gov.by and grp.nalog.gov.by answered. The EGR web API could not be tested, and its method names are **not verified**.
- A search summary of e-pasluga.by service 3.01.04 says automatic EGR access needs an agreement, NCES (National Centre of Electronic Services) encryption software, and payment. I could not open the page (connection refused) to confirm it.

**Search by:** UNP (УНП, 9 digits, check digit, unverified), e.g. 600122610. Names are in Russian or Belarusian Cyrillic.

**Open data:** no official Belarusian open-data portal answered (data.gov.by and opendata.gov.by did not connect; opendata.by is a JS app titled "Хорошие данные" whose owner was not established).

**Labour list:** none public.
- An employer using more than 10 foreign workers needs an MVD "разрешение на привлечение иностранной рабочей силы" (permit to hire foreign labour; Department of Citizenship and Migration). No public register of holders was found (web search, 4 Dec).

**Second sources:**
- GLEIF: very weak (54 BY records, 18 ISSUED).
- OFAC SDN: Belaruskali was not found in SDN.CSV by name; NAFTAN OAO is listed.
- OpenCorporates: not tested.

**Lawful routes beyond GRP:**
1. A person checks egr.gov.by in a browser from where they are (likely blocked outside Belarus too) and sends a screenshot.
2. A Belarus-based partner with an e-pasluga/NCES agreement (paid).
3. Ask the Bangladesh embassy in Moscow, which also covers Belarus (unverified), to confirm.

---

## Summary
- Serbia → A → APR open-data JSON API `openapi.apr.gov.rs/api/opendata/companies` (one 58 MB dump of 134k companies, monthly, no key, Serbian Open Data Licence): load into Postgres and search by matični broj or name. Closed companies and sole traders are absent, there is no PIB, and the intermediate certificate must be bundled for Node. The APR website itself is WAF-blocked.
- Russia → B → egrul.nalog.ru JSON flow (POST query → token → `search-result/<t>`) by INN, OGRN or name, plus pb.nalog.ru `search-proc.json` for the status word. Both are free by law and showed no CAPTCHA in tests, but a conditional CAPTCHA exists and there are no automation terms. A$: full EGRUL subscription RUB 150,000/yr (eligibility and sanctions unknown). Headcount open data is a red-flag signal.
- Belarus → A (by UNP only) → MNS GRP REST API `grp.nalog.gov.by/api/grp-public/data?unp=` (free, no key, documented, works from abroad, returns a status). Name search is CAPTCHA-gated. The MinJust EGR is geo-blocked, and its system access is paid via NCES.
- Labour lists: none public in any of the three (all permits are per worker or per employer and unpublished).
- Sanctions: FNS, MNS and the Belarusian MinJust are not on OFAC SDN by name (1 Dec list). Use SDN.CSV as an extra employer flag. EU/UK rules and Render's terms were not read.
