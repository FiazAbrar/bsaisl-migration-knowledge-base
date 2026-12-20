# Sources for `paid-access-plan.md` (8 December 2026)

One line per number, price, limit, address and rule in the plan: the claim → its source. For fact-checkers.

**How to read it.** Paths are relative to `verification/company/`. "file:N" is a line number in that file as of 8 Dec 2026. `hard-countries.md` and `email-drafts.md` change often, so they are cited by section, not line. "Live, 8 Dec" means read on 8 Dec 2026 by this author: Firecrawl with a Saudi IP for wathq.sa, curl from Dhaka for the rest unless stated. "Arithmetic" lines are the plan's own sums, worked from the sourced inputs.

## Status (Where we stand)

- 13 automatic countries, and Belarus by UNP only, Romania by fiscal code only → `hard-countries.md` (Live); switched on in code: `navigator-bot/src/checks/company/sources/*.ts`, `enabled: true` in bn-ocp, by-grp, cy-drcor, fr-rne, gb-sponsors, jo-ccd, jp-nta, kh-moc, mn-gasr, mv-mbr, ro-anaf, rs-apr, sg-acra (checked 8 Dec). UK and Japan pushed in commit 0306df30; the live bot runs that code → "Live bot runs code from after the UK and Japan commit" under "Added after blind check 3".
- Maldives answers GitHub's US servers with HTTP 403 since 6 Dec; works from Dhaka; Render test pending → `../LOG.md` entry of 7 Dec "Employer check health: the Maldives skipped on GitHub".
- Notices drafted, not sent; only the Maldives address known (business@1500help.mv) → `email-drafts.md` drafts 3, 4, 4a, 4b ("To:" lines).
- Screenshot check for Saudi Arabia (ZATCA), Kuwait (MOCI), UAE (Invest in Dubai, DET and DDA), tested on WhatsApp 7 Dec → `hard-countries.md` (intro of "Hard: a person must check"); DET and DDA rows → `../LOG.md` entry "a list of results is read row by row" (7 Dec).
- UK and Japan automatic, South Korea screenshot check, 8 Dec → `navigator-bot/src/checks/company/catalog.ts:1068` (gb, mode "automatic"), `:1133` (jp, "automatic"), `:1200` (kr, "guided"); `../LOG.md` entry of 8 Dec "UK sponsor register and Japan corporate number automatic; South Korea by screenshot". Korea not yet tested on WhatsApp.
- Terms explained in the plan (API, CAPTCHA brands, CSV, NGO) are standard definitions, not sourced claims.
- Screenshot check in 11 countries: mode "guided" in `navigator-bot/src/checks/company/catalog.ts` for sa (:57), kw (:286), ae (:356), it (:476), la (:597), mu (:748), ru (:817), my (:993), kr (:1200), om (:1285), bh (:1322); every guided country gets the page and steps, then a screenshot request → `navigator-bot/src/checks/chat/company-flow.ts` (`guide()`). Fallback mode: qa, pt, iq, lb, cg. If the first message names such a country, the chat first asks "Which country is the employer in?" → `navigator-bot/src/checks/chat/company-flow.ts:336-339`; naming it again gets the "can't check" reply (below). WhatsApp tests on 7 Dec for Saudi Arabia, Kuwait, UAE only → `hard-countries.md` (Hard section).
- "No check, every other country": in the chat, a country with no enabled source and no screenshot check (Fiji, the fallback countries qa, pt, iq, lb, cg, and countries not in the catalogue, such as id, cn, hu, es, cd) gets the reply "I can't check companies in that country automatically yet. I can check: … For other countries, ask the agency for the employer's registration certificate, and ask the Bangladesh embassy's labour wing to confirm the employer." → `navigator-bot/src/checks/chat/company-flow.ts:126-128` (text), `:349-352` (`detectCountry` finds only enabled sources; `guidedCountry` only guided entries). The web API (`lookup()`) answers "coming soon" or "not researched" instead → `navigator-bot/src/checks/company/lookup.ts:79,92,199-204`; the plan describes the chat.
- Rank order "OEP's 2026 country-clearance report" → `hard-countries.md` (opening line); ranks per country → `hard-countries.md`. The report itself is not in the repo. Malaysia, Oman, Bahrain, UK, Japan and South Korea have no rank there.

## Saudi Arabia

- Nafath login (Saudi ID or iqama) on the Ministry of Commerce search → `captcha-inventory.md:28`.
- Wathq run by Thiqah Business Services, the Ministry of Commerce's data API → `research/paid-access.md:13`.
- No name search → `research/paid-access.md:66`.
- `/status` returns no company name → `research/paid-access.md:63-64`.
- `/info` returns name, status, headquarters city → `research/paid-access.md:65`.
- Active records only by the unified number (700); old CR number only for struck-off records → `research/paid-access.md:59-62`.
- Converting the old CR number costs SAR 2 (so SAR 7 a check with `/info`) → `research/paid-access.md:53,62`.
- BMET letters carry no CR number → `hard-countries.md` (Saudi Arabia block); `research/cross-country.md:76`.
- Bot keeps a Saudi number typed in the chat since 7 Dec → `hard-countries.md` (intro of "Hard: a person must check").
- `/info` SAR 5.00, `/status` SAR 0.00 per successful query → live, 8 Dec, https://wathq.sa/pricing ("Get Basic Commercial Registration Data GET /info/{id} 5.00"; "Get Commercial Registration Status GET /status/{id} 0.00").
- "Prices do not include VAT" → live, 8 Dec, https://wathq.sa/pricing.
- Saudi VAT 15% → zatca.gov.sa/en/RulesRegulations/VAT/Pages/About-Vat.aspx, search snippet read 8 Dec: "the VAT rate was increased to 15% on all taxable goods and services".
- Prepaid tiers SAR 5,000/30 days; 10,000 +5%/90 days; 50,000 +8%/180 days; 100,000 +10%/year; 150,000 +12%/year → live, 8 Dec, https://wathq.sa/pricing.
- Credit expires with the plan → live, 8 Dec, https://wathq.sa/pricing ("deducted from the amount until it is exhausted or the plan expires"); https://wathq.sa/faq (prepaid subscription expires when the balance validity expires).
- Four 90-day plans = SAR 40,000 for 360 days; × 1.15 = SAR 46,000; ÷ 3.75 = USD 12,267 → arithmetic.
- Basic billed monthly on last month's queries; no invoice in a month with no queries → live, 8 Dec, https://wathq.sa/faq ("Invoices are issued on a monthly basis …"; "when the package is not used and there is no inquiries through it, no invoices will be charged").
- Basic `/info` SAR 5 up to 1,000 a month, read 6 Dec → `research/paid-access.md:33-36`.
- Basic price page and old developer portal redirect to the new site on 8 Dec → live, 8 Dec: https://developer.wathq.sa/en/Pricing/page/prices/basic and https://developer.wathq.sa/en/Pricing both returned https://wathq.sa/ (Firecrawl metadata `url`).
- New plan list shows only Trial, Prepaid, Enterprise → live, 8 Dec, https://wathq.sa/pricing.
- FAQ still describes Basic → live, 8 Dec, https://wathq.sa/faq ("four types of packages: the trail package, the basic package, the prepaid package, and the enterprise package").
- Trial 30 queries in 30 days → live, 8 Dec, https://wathq.sa/pricing ("30 free queries for 30 days"); once per subscriber → https://wathq.sa/faq ("will not be able to subscribe again to the trail package").
- Only Saudi ID or Iqama holders can register → `research/paid-access.md:71-72` (wathq.sa `main.js`, 6 Dec). Re-checked 8 Dec in wathq.sa `main.js` ("Version : 5.20.0"): the sign-up identity form has `nationalId:["",[T.required,T.pattern("^[0-9]{10}$"),kt.nationalId()]]`, checked with `validateSAID`, the Saudi ID and Iqama number check.
- FAQ: "The data shall not be used for political and commercial purposes and the customer undertakes to limit the use of the service to him personally and for purposes related to the use of the Service, and not to seek any commercial or personal benefit from the use without the express consent of the service provider" → live, 8 Dec, https://wathq.sa/faq.
- Terms: "The account assigned to the Service Applicant is personal and may only be used by the Service Applicant or its authorized representatives." → wathq.sa `main.js`, downloaded 8 Dec (the terms text is built into the site's script); first seen 6 Dec → `research/paid-access.md:81` (terms v1.2, 25 Jan 2026).
- Payment: bank transfer or SADAD (packages); Mada, Visa, Mastercard, Apple Pay, SADAD (Basic invoices) → live, 8 Dec, https://wathq.sa/faq ("through bank transfer or through SADAD system"; "How to pay the basic package invoices? Through Mada,Visa ,Master card ,Apple pay and SADAD system").
- Basic can't be cancelled; unused months not charged → live, 8 Dec, https://wathq.sa/faq ("Can I unsubscribe at any time? Cancellation is not possible, when the package is not used and there is no inquiries through it, no invoices will be charged").
- sales@wathq.sa → live, 8 Dec, https://wathq.sa/faq; draft 2 → `email-drafts.md` draft 2.
- Draft 2 asks for the "Commercial Registration status service" and three questions (`email-drafts.md` draft 2). Question 1 (Saudi ID or Iqama) is answered by `research/paid-access.md:71-72`; question 3 (name search) by `research/paid-access.md:66`. `/info`, not `/status`, gives the name → `research/paid-access.md:63-65`. The new questions (Basic, non-profit price, consent, a partner's account) follow from the FAQ and terms lines above.
- The KYB and Lean Technologies resell Wathq data; prices by sales/demo only → `research/paid-access.md:88-93`.
- QR code on the CR certificate as a guided check → `captcha-inventory.md:31`.

## The ask

- Belarus switched on 5 Dec on the team's go-ahead ("The user gave the go-ahead on sanctions"), not a BRAC management decision → `../LOG.md` entry of 5 Dec (Belarus, `by-grp`); so the plan asks management to confirm it with the Russia decision.
- Draft 2 already asks "Is there a non-profit or low-volume plan below the SAR 5,000 prepaid minimum?" → `email-drafts.md` draft 2, question 2.
- Draft 7's "To:" is a placeholder; SSM e-Info is reached by contact form → `email-drafts.md` draft 7; `research/paid-access.md:122`.

## Qatar

- Tawtheeq login and company consent → `research/gulf.md:133`; `hard-countries.md` (Qatar block: "Qatari ID login").
- Regulatory Record Report, Aug 2026: licence status, violations, closures; Tawtheeq login; company approval; fee not stated → `research/paid-access.md:167-172` (qatarlaw.com, 25 Aug 2026, not an official page).
- Daem@moci.gov.qa, draft 1 (asks about data access and the Business Map) → `email-drafts.md` draft 1.
- Business Map: beta, "for informational purposes only", terms silent on reuse, labels suggest licence status per company → `research/laos-mongolia-congo.md:96-102`.
- QFC register free, QFC firms only → `research/gulf.md:134,146`.

## Kuwait

- AWS WAF CAPTCHA → `captcha-inventory.md:38`; `research/gulf.md:168`.
- No API, paid plan or data-sharing programme found → `research/paid-access.md:181`.
- Other e-services moved to ONE MOCI login, Nov 2026 → `research/gulf.md:169`.
- No contact address; through the labour wing → `hard-countries.md` (Kuwait block).

## UAE

- One licence number can belong to several companies; name also checked → `hard-countries.md` (UAE block).
- Dubai Pulse dataset "ded_license_master-open", mainland only, not free zones; last updated 22 Apr 2024 per a snippet → `research/gulf.md:87`; 27 Jul 2024 per a bayanat.ae snippet → `research/paid-access.md:199`.
- API versions "require a permission request"; "within 14days" (snippet) → `research/gulf.md:87,103`.
- Timed out from Dhaka on 6 Dec → `research/paid-access.md:197`; on 8 Dec → live, curl from Dhaka to https://www.dubaipulse.gov.ae/…/ded_license_master-open, no response in 20 s.
- From our server (Render, Singapore) on 12 Dec, through a temporary bot route (commit dedd3d79, removed after): www.dubaipulse.gov.ae home, the dataset page and the organisation page each failed with UND_ERR_CONNECT_TIMEOUT (about 10.5 s); https://api.dubaipulse.gov.ae/ answered 200 ("Integration Server Administrator" page); https://data.dubai/ answered "Request Rejected".
- From Dhaka on 12 Dec: https://api.dubaipulse.gov.ae/open/dubai-economy-and-tourism/ded_license_master-open → HTTP 401 "Unauthorized application request" (service SDG-DDADS-OpenAPI); the same 401 for a made-up dataset name; the token address /oauth/client_credential/accesstoken refuses GET (405).
- Federal register needs UAE PASS → `hard-countries.md` (UAE block); `captcha-inventory.md:41`.
- Tahaqaq behind UAE PASS, seen 5 Dec; the bot no longer sends people there → `captcha-inventory.md:42,110`.
- Dubai developer portal for government entities and service providers → `research/paid-access.md:204`.

## Oman

- Image CAPTCHA → `captcha-inventory.md:75`; `research/gulf.md:197`.
- No API or paid plan; open data totals only → `research/paid-access.md:214-215`; `research/gulf.md:208`.
- MOCIIP runs the register → `research/gulf.md:197`. (The name "Ministry of Commerce, Industry and Investment Promotion" is the plan's expansion of MOCIIP.)
- info@tejarah.gov.om → `research/gulf.md:214`; `research/paid-access.md:216`.
- Oman and Bahrain not in the 2026 top 20 → `hard-countries.md` (whole file) (neither has a rank).

## Malaysia

- SSM e-Search reCAPTCHA, number only → `research/sea.md:11,13`.
- SSM Search run by Infomina Berhad, "Certified by" SSM → live, 8 Dec, https://ssmsearch.com/corporate ("CERTIFIED BY Suruhanjaya Syarikat Malaysia (SSM)"; "INFOMINA BERHAD").
- Only Malaysian API with a published price → `research/paid-access.md:129`.
- No name-search endpoint → `research/paid-access.md:138`; live, 8 Dec, https://ssmsearch.com/catalog (no search endpoint listed).
- Company profile includes officers and shareholders; business profile includes owners → live, 8 Dec, https://ssmsearch.com/catalog ("(e) Details of company officers & secretary", "(f) Information of shareholder details"; Business Profile "(m) Detailed information of current & previous business owners").
- Terms forbid using the service "to create or attempt to create a substitute or similar service or product to the Platform" → live, 8 Dec, https://ssmsearch.com/docs/terms_of_service.pdf (clause (c), read with pdftotext).
- PRO PLUS RM 1,088/365 days, 1,088 S-Points + 77 bonus, "Access to API", only listed plan with API → live, 8 Dec, https://ssmsearch.com/corporate (PAY PER USE, PRO LITE and PRO say "Without API Access"). The terms also name a PREMIUM plan ("the PLUS or PREMIUM corporate plan") → `research/paid-access.md:140`.
- 1 S-Point = RM 1.00 → live, 8 Dec, https://ssmsearch.com/corporate.
- Company and business profile 15.40 S-Points per request → live, 8 Dec, https://ssmsearch.com/catalog.
- About 75 checks from the plan's points: 1,165 ÷ 15.40 = 75.6 → arithmetic.
- 100 a month: 1,200 × 15.40 = 18,480; − 1,165 = 17,315; + 1,088 = RM 18,403; ÷ 4.16 = USD 4,424 → arithmetic (assumes extra S-Points at RM 1 each, which the plan lists as a question).
- 500 a month: 6,000 × 15.40 = 92,400; − 1,165 = 91,235; + 1,088 = RM 92,323; ÷ 4.16 = USD 22,193 → arithmetic (same assumption).
- Prior approval of Infomina and CCM (SSM) for API products; personal, non-sublicensable licence; no access "on another website or server" without Infomina's prior written permission; no training AI models without permission → live, 8 Dec, https://ssmsearch.com/docs/terms_of_service.pdf (downloaded with curl, read with pdftotext; clause after "PLUS or PREMIUM corporate plan").
- customercare@ssmsearch.com → live, 8 Dec, https://ssmsearch.com/corporate.
- SSM e-Info "Corporate Integration Data", price on enquiry; contact form ssm-einfo.my/contact → `research/paid-access.md:119,122`; draft 7 has a placeholder address and doesn't name that API → `email-drafts.md` draft 7 (its volume line now says about 100 lookups a month, matching the plan's assumption).
- Flagged-cases option: 25 profiles a month → `research/paid-access.md:159` (its RM 4,700 used older figures); recomputed: 300 × 15.40 = 4,620; − 1,165 = 3,455; + 1,088 = RM 4,543; ÷ 4.16 = USD 1,092 → arithmetic.
- Malaysian service tax: not checked; listed as a question and under "Not included".

## Italy

- Invisible reCAPTCHA Enterprise → `research/europe.md:67`; `captcha-inventory.md:46`.
- InfoCamere sold by contract, no published price, foreign NGO eligibility unknown → `research/europe.md:75`.
- OpenAPI "Start Company Data – Italy": €0.05 + VAT single request; "the first 30 calls per month are free" and, elsewhere on the page, "up to 10 free requests per month"; by VAT number or tax code; statuses Active, Registered, Inactive, Suspended, In Registration, Ceased; "Activity Status at the Business Register" → live, 8 Dec, https://openapi.com/products/start-data-italian-company.
- 100 a month: (1,200 − 120) × €0.05 = €54; ÷ 0.920 = USD 59 → arithmetic (10 free a month, the lower figure).

## Portugal

- reCAPTCHA; register site refuses Bangladesh → `captcha-inventory.md:49-50`.
- Certidão permanente €25 for 1 year → `research/paid-access.md:245` (registo.justica.gov.pt and eportugal.gov.pt, via WebSearch summary, 6 Dec). On 8 Dec a Firecrawl search snippet of justica.gov.pt ("Pedir certidão permanente de associação") showed the table "Certidão permanente de registo comercial … 1 ano … 25€"; the commercial page itself returned 503 ("Em manutenção"), so it was not read in full.
- Staff buy from outside Bangladesh → `research/paid-access.md:246`.
- OpenAPI "Company Start – Portugal": €0.06 + VAT single request; "no free requests available"; by VAT number or NIPC; status ACTIVE, CEASED → live, 8 Dec, https://openapi.com/products/company-start-portugal.
- 100 a month: 1,200 × €0.06 = €72; ÷ 0.920 = USD 78 → arithmetic.
- Fallback via access code → `captcha-inventory.md:56`; `hard-countries.md` (Portugal block).

## Iraq, Laos, Lebanon

- Iraq search returns nothing; Br@mot.gov.iq → `hard-countries.md` (No usable register: Iraq); `research/mena-africa.md:140`.
- Laos web service only for state agencies under a signed MOU → `research/laos-mongolia-congo.md:31`.
- Laos recruitment suspended to end 2026 → `hard-countries.md` (Laos block).
- Lebanon empty pages; terms forbid reuse → `hard-countries.md` (No usable register: Lebanon).

## Mauritius

- MNS API access only "after successful registration and payment" → `research/paid-access.md:253`; so Timeline step 4 builds MNS after purchase.
- Cloudflare Turnstile; MNS runs CBRD search → `captcha-inventory.md:62-63`; `hard-countries.md` (Mauritius block).
- CBRIS Basic Mini 25: 25,000 calls/yr, MUR 3,800; "All prices are inclusive of VAT"; "Credit Card for payment in MUR"; "Payment in USD can only be made by Bank Transfer"; "All our charges are non-refundable" → live, 8 Dec, https://mns.mu/pricing-for-apimall/ (Firecrawl).
- mnsmail@mns.mu → live, 8 Dec, https://mns.mu/pricing-for-apimall/ (page header).
- That CBRIS Basic is the name and status search is unconfirmed → `research/paid-access.md:260`.
- Draft 6 has a placeholder address → `email-drafts.md` draft 6.
- Mini packages in MUR only; CBRIS Basic 500,000 calls MUR 40,000 or USD 2,500; card for MUR, USD by bank transfer only → live, 8 Dec, https://mns.mu/pricing-for-apimall/ ("CBRIS Basic (Mini Packages) | Package | MUR"; "Basic (500,000 calls/yr) | 40,000 | 2,500"; "Credit Card for payment in MUR"; "Payment in USD can only be made by Bank Transfer").
- MUR 3,800 ÷ 46.7 = USD 81 → arithmetic.

## Fiji

- Source built, switched off → `navigator-bot/src/checks/company/sources/fj-roc.ts:90` (`enabled: false`).
- No CAPTCHA → `research/americas-oceania.md:197`.
- "prior written approval of the Government" → `research/americas-oceania.md:217`; `hard-countries.md` (Fiji block).
- Draft 5, address not found → `email-drafts.md` draft 5.

## Russia

- FNS search free by law (Law 129-FZ art. 7(1)); no automation terms → `research/serbia-russia-belarus.md:93`.
- Conditional CAPTCHA → `research/serbia-russia-belarus.md:91`.
- Bulk subscription RUB 150,000 a year → `research/serbia-russia-belarus.md:106`.
- Paid to the Russian treasury; legal advice first → `research/serbia-russia-belarus.md:10,108`.
- RUB 150,000 ÷ 83.2 = USD 1,803 → arithmetic.
- Sanctions decision first → `hard-countries.md` (Russia block).

## Bahrain

- No CAPTCHA, no login → `research/gulf.md:224`.
- Disclaimer silent on automated access → `research/gulf.md:236`.
- ir@moic.gov.bh → `research/paid-access.md:224`.

## United Kingdom

- Sponsor register CSV, updated on working days → `research/europe.md:58`. The bot reloads it weekly → `navigator-bot/src/checks/company/sources/gb-sponsors.ts` (`maxAgeDays: 7`).
- 7 Dec file, 10,907,938 bytes → live, 8 Dec, https://www.gov.uk/api/content/government/publications/register-of-licensed-sponsors-workers (`details.attachments[0]`: `…Web_Register_-_2026-12-07.csv`, `file_size` 10907938).
- No company number; the bot searches by name only and shows the town → `navigator-bot/src/checks/company/sources/gb-sponsors.ts:13` ("searched by name only"); `research/europe.md:59-60`.
- Companies House API "free of charge" → live, 8 Dec, https://www.api.gov.uk/ch/companies-house/ ("The Companies House API provides access to all of the public data we hold on companies free of charge"); also `automation-research.md:20`; `build-plan.md:135`.
- "up to 600 requests within a five-minute period" → live, 8 Dec, https://developer-specs.company-information.service.gov.uk/guides/rateLimiting.
- User account, then "register the application … as an API Key application" → live, 8 Dec, https://developer.company-information.service.gov.uk/get-started and https://developer-specs.company-information.service.gov.uk/guides/authorisation.

## Japan

- Public record page by 13-digit number, no CAPTCHA → `research/east-south-asia.md:47`.
- Web-API name search including English names (`target=3`) → `research/east-south-asia.md:34`.
- ID free; "どなたでもご利用いただけます"; "２週間から１か月程度" → live, 8 Dec, https://www.houjin-bangou.nta.go.jp/webapi/.
- Application data: name, email, phone → `research/east-south-asia.md:40-41`.
- Article 14, procedures in Japanese → live, 8 Dec, https://www.houjin-bangou.nta.go.jp/webapi/riyokiyaku.html ("第14条 （使用言語） 利用上の手続及び問合せ等は、日本語で行うものとします").
- Article 6 notice → `research/east-south-asia.md:76`; notice text also on https://www.houjin-bangou.nta.go.jp/webapi/ ("情報の取得元の明示"), live, 8 Dec.
- One ID per email → `research/east-south-asia.md:44`.
- Monthly bulk file 257 MB zipped → `research/east-south-asia.md:19,67`; about 5.6 million rows, too big for the database → `../LOG.md` entry of 8 Dec ("Tried and dropped").
- Record page by number live → `navigator-bot/src/checks/company/sources/jp-nta.ts` (`enabled: true`).

## South Korea

- NTS API: active/suspended/closed by 10-digit number → `research/east-south-asia.md:111-130`.
- Free ("비용부과유무 무료"); approval automatic ("개발단계 : 자동승인 / 운영단계 : 자동승인"); "1회 100건, 1일 100만건 제한" → live, 8 Dec, https://www.data.go.kr/data/15081808/openapi.do.
- Account types: Korean nationals 14+ ("만 14세 이상 내국인"), NTS-registered businesses ("국세청에 등록된 사업자"); identity verification step ("본인인증") → live, 8 Dec, https://www.data.go.kr/uim/login/signupView.do.
- Scope of permitted use: no restriction ("이용허락범위 제한 없음") → live, 8 Dec, https://www.data.go.kr/data/15081808/openapi.do (section "이용 조건 및 라이선스 정보").
- NTS data office ("국세청 기획조정관실 국세데이터담당관실"), telephone "+82-44-204-2370" → live, 8 Dec, https://www.data.go.kr/data/15081808/openapi.do (page metadata `creator.contactPoint`).
- Now: Hometax screenshot check, no login; EPS only through BOESL → `navigator-bot/src/checks/company/catalog.ts:1194` onwards (kr, mode "guided"); `hard-countries.md` South Korea block.
- NPS file: Korean names, enrolled/withdrawn, first 6 of 10 digits, free, no key → `research/east-south-asia.md:113,152`; 588,075 rows, 115 MB, too big for the free database → `hard-countries.md` South Korea block.

## Other countries

- Denmark free; "normalt … tre ugers behandlingstid"; cvrselvbetjening@erst.dk; foreign eligibility unknown → `research/europe.md:248-251`.
- Greece key after KEEE accepts a form; foreign eligibility unknown → `research/europe.md:108,111`.
- New Zealand "There is no fee for using this API"; "may request further information" → `research/americas-oceania.md:173`.
- Taiwan notification form and IP registration → `research/east-south-asia.md:211`; `automation-research.md:27`.
- Australia company dataset without a key → `research/americas-oceania.md:137`; ABN GUID free, e-mailed after agreement → `research/americas-oceania.md:144`.
- Austria free API; ID Austria required to apply; partner route → `research/europe.md:161,163`.
- South Africa Starter R1,200 a year; approval for production; snippets only; Data@cipc.co.za → `research/mena-africa.md:250-260`. R1,200 ÷ 17.4 = USD 69 → arithmetic.
- Thailand open API, no key, Imperva block from Dhaka; BDEX needs Thai ID (snippet) → `research/sea.md:111,116`.
- Nepal no terms, email first → `automation-research.md:55`. Sri Lanka token in the public script; ask the registrar → `automation-research.md:66`.
- Algeria 3,000 DZD a year; foreign subscription link; staff checks only → `research/mena-africa.md:198,201,209`. DZD 3,000 ÷ 138.5 = USD 22 → arithmetic.
- Egypt national ID and payment; in-country partner → `research/mena-africa.md:169-182`.
- "None in the 2026 top 20" → `hard-countries.md` (no rank given for any of them).

## Countries that need no payment or permission request

- Ireland → `automation-research.md:23`; Canada → `:29`; US New York and Texas → `:31`; Kyrgyzstan → `:56`; Germany (individual lookups, 60 an hour, systematic copying forbidden) → `:58`; Bulgaria (JSON API found, not tested) → `:65`.
- Indonesia, China, Hungary, Spain: guided self-check → `automation-research.md:73`; not in the bot's catalogue (above).
- Democratic Republic of the Congo: rccm.cd works in a browser, proof-of-work check and anti-robot policy; ask GUCE (guce@guichetunique.cd) → `research/laos-mongolia-congo.md:82,94,110`.
- India (login; open-data API timed out), Iran (unreachable; sanctions) → `automation-research.md:78`.
- Congo: no public search; ACPCE (infos@acpce.cg) can confirm a registration → `hard-countries.md` (No usable register: Congo).

## Cross-country

- BMET stopped posting after 10 Dec 2025; data behind agency login at raims.oep.gov.bd → `hard-countries.md` (BMET permission letters); `research/paid-access.md:315`; `research/cross-country.md:88-89`.
- Letter ties employer to agency, visa number, salary → `research/cross-country.md:110`.
- Draft 8 has no address ("[BMET Director General's office]") → `email-drafts.md` draft 8.
- OpenCorporates free "at-scale access" for NGOs → live, 8 Dec, https://opencorporates.com/pricing/; Permitted Users are those "conducting public benefit research", at OpenCorporates' "sole discretion"; our use may not count as research → `research/cross-country.md:32`; ODbL share-alike → `research/cross-country.md:33`; contact form → `research/paid-access.md:278`.
- OpenCorporates holdings: Malaysia 1,309,308; Bahrain 70,576; Mauritius 168,707; none for SA, QA, KW, OM, JO → `research/cross-country.md:35-38`.
- GLEIF 1 of 16 → `research/cross-country.md:16`.

## Not recommended

- CAPTCHA reasons → `captcha-inventory.md:7-11`.
- Didit USD 2.00 Lite; register-sourced only in 10 Asia-Pacific markets; elsewhere "commercial registry databases" → `research/paid-access.md:280-283`.
- Credit databases: sales quote only, not live register checks → `research/paid-access.md:292`.
- OpenCorporates Essentials £2,250 a year → live, 8 Dec, https://opencorporates.com/pricing/ ("Essentials API only £ 2,250/year"); no Gulf data beyond Bahrain → `research/cross-country.md:39`.
- Topograph reads SSM e-Search → `research/paid-access.md:150-151`.
- Fill Easy priced per order, Kuwait included, hours or days → `research/paid-access.md:185-188`.

## Budget

- Exchange rates → live, 8 Dec, https://open.er-api.com/v6/latest/USD ("time_last_update_utc": Tue, 08 Dec 2026 00:02:31 +0000): BDT 124.936455, SAR 3.75, MYR 4.163628, MUR 46.726955, EUR 0.920296, GBP 0.76957, ZAR 17.395945, RUB 83.169242, DZD 138.537081. Rounded in the plan. Cross-check, ECB rates for 7 Dec via https://api.frankfurter.dev: EUR 0.92039, GBP 0.77009, MYR 4.163, ZAR 17.396.
- Volumes 100 and 500 a month → the plan's assumption (the 6 Dec research also assumed 100 and 500: `research/paid-access.md:107`).
- Saudi pilot, one 90-day plan: SAR 10,000 × 1.15 = SAR 11,500; ÷ 3.75 = USD 3,067 → arithmetic.
- Saudi with Basic, 100 a month: 1,200 × SAR 5 = SAR 6,000; × 1.15 = SAR 6,900; ÷ 3.75 = USD 1,840 → arithmetic.
- Rest of the Saudi year after the 90-day plan: prepaid, three more plans: SAR 30,000 × 1.15 = SAR 34,500; ÷ 3.75 = USD 9,200; 7,709 + 9,200 = 16,909. Basic: 9 months × 100 = 900 checks × SAR 5 = SAR 4,500; × 1.15 = SAR 5,175; ÷ 3.75 = USD 1,380; 7,709 + 1,380 = 9,089; × 124.9 = BDT 11.35 lakh, shown as 11.4 → arithmetic.
- Saudi with Basic, 500 a month: 6,000 × SAR 5 = SAR 30,000; × 1.15 = SAR 34,500; ÷ 3.75 = USD 9,200 → arithmetic.
- Saudi prepaid capacity: SAR 10,000 + 5% = SAR 10,500 ÷ SAR 5 = 2,100 checks per 90 days; 500 a month × 3 = 1,500 → arithmetic.
- Malaysia, Italy, Portugal, Mauritius lines → see their sections above.
- Italy scale: (6,000 − 120) × €0.05 = €294; ÷ 0.920 = USD 320 → arithmetic.
- Portugal scale: 6,000 × €0.06 = €360; ÷ 0.920 = USD 391 → arithmetic.
- Mauritius scale: Mini 25 covers 25,000 calls; 6,000 needed → arithmetic.
- Pilot sum 3,067 + 4,424 + 81 + 59 + 78 = 7,709 (Saudi Arabia for 90 days); full Saudi year on prepaid 12,267 + 4,424 + 81 + 59 + 78 = 16,909; full Saudi year on Basic 1,840 + 4,424 + 81 + 59 + 78 = 6,482 → arithmetic.
- Portugal certidão €25 ÷ 0.920 = USD 27 → arithmetic.
- Old CR numbers: +SAR 2 × 1.15 ÷ 3.75 per check; 1,200 checks = USD 736; pilot credit unused: 1 − (300 × SAR 5) ÷ SAR 10,500 = 86%, × USD 3,067 = about USD 2,600; 900 checks (Basic after the 90 days) = USD 552; 6,000 = USD 3,680; prepaid credit SAR 10,500 ÷ SAR 7 = 1,500 checks per 90 days = 500 a month → arithmetic.
- Malaysia share of the pilot: 4,424 ÷ 7,709 = 57% → arithmetic.
- Top 15 first (Saudi Arabia, Italy, Portugal, Mauritius): 3,067 + 59 + 78 + 81 = 3,285; Basic from the start 1,840 + 59 + 78 + 81 = 2,058; rest of the Saudi year 3,285 + 9,200 = 12,485 (prepaid) or 3,285 + 1,380 = 4,665 (Basic); scale 12,267 + 320 + 391 + 81 = 13,059, with Basic 9,200 + 320 + 391 + 81 = 9,992. Taka at BDT 124.9: 3,285 → 4.10 lakh; 2,058 → 2.57; 12,485 → 15.6; 4,665 → 5.83; 13,059 → 16.3; 9,992 → 12.5; Malaysia 4,424 → 5.53 → arithmetic.
- Top 15 by status: ranks from `hard-countries.md` (OEP 2026 country-clearance report): automatic 2 Singapore, 4 Maldives, 7 Jordan, 11 Serbia, 13 Cambodia; paid route 1 Saudi Arabia, 8 Italy, 9 Portugal, 15 Mauritius; permission 3 Qatar, 5 Kuwait, 6 UAE; nothing to buy 10 Iraq (no usable register), 12 Laos (recruitment suspended to the end of 2026), 14 Lebanon (no usable register) → `hard-countries.md`.
- Flagged-cases pilot: 3,067 + 1,092 + 81 + 59 + 78 = 4,377 → arithmetic.
- Taka (1 lakh = 100,000), at BDT 124.9: 7,709 → 9.63 lakh; 4,377 → 5.47 lakh; 16,909 → 21.1 lakh; 6,482 → 8.10 lakh; 35,252 → 44.0 lakh → arithmetic.
- Every USD figure is worked from the rounded rates shown in the plan (so a reader can repeat it); at the unrounded rates Malaysia would be USD 4,420 and 22,174, a difference under 0.1%.
- OpenCorporates £2,250 ÷ 0.770 = USD 2,922 → arithmetic.
- Scale sum 12,267 + 22,193 + 81 + 320 + 391 = 35,252; with Basic 9,200 + 22,193 + 81 + 320 + 391 = 32,185 → arithmetic.
- Mauritius prices include VAT → live, 8 Dec, https://mns.mu/pricing-for-apimall/. Italy and Portugal "+ VAT" → live, 8 Dec, openapi.com pages above.

## Rules

- First five rules carried from the 6 Dec draft (`paid-access-plan.md` of 6 Dec, "Rules for every paid or agreed source"; `git show HEAD:verification/company/paid-access-plan.md`).
- No personal data (owners, managers, shareholders) → also `build-plan.md:40`.
- No CAPTCHA solving → `captcha-inventory.md:7`.
- "Monthly" spending cap, "BRAC pays the vendor directly", the health check that costs nothing (free call or real-check errors), and paying for a plan only once its permission has arrived are new proposals in this draft. Reasons for the last: Wathq plans start on the payment date (FAQ line under Saudi Arabia); MNS "All our charges are non-refundable" (Mauritius).
- "What approval changes for workers", "If not approved" and "Report back" in The ask follow from the per-country "Now" and "Route" lines; the report after 90 days is a new proposal.

## Not re-checked on 8 Dec (figures kept from earlier research)

- Wathq: Basic per-call prices; `/crNationalNumber` SAR 2 (not on the first page of the 8 Dec price list).
- Portugal certidão €25: snippet only (the page was under maintenance).
- Qatar Regulatory Record Report (a law firm's site only).
- Dubai Pulse permission terms (search snippet only).
- South Africa CIPC prices (search snippets only).
- Every line under "Other countries": from the 4 Dec research files.

## Added after blind check 3 (8 Dec)

- Live bot runs code from after the UK and Japan commit → live, 8 Dec, https://navigator-bot-i1tv.onrender.com/privacy shows "writes down any voice message you send as text", added in commit b743b2ad and merged to main by 1989d9ec, which also contains 0306df30 (UK, Japan); Render deploys main. `/health` `kb_commit` is the knowledge-base commit, not the code version. Not yet tried on WhatsApp → `../LOG.md` entry of 8 Dec (Open).
- Fiji: catalogue mode "automatic" (`navigator-bot/src/checks/company/catalog.ts:785`), source `enabled: false` (`navigator-bot/src/checks/company/sources/fj-roc.ts:90`), so the web API says a check is being set up (`navigator-bot/src/checks/company/lookup.ts:79,92,199-204`), and the chat gives the "can't check" reply with general advice (Status section above).
- Maldives refusal is HTTP 403 → `navigator-bot/src/checks/company/sources/mv-mbr.ts:91`; switch off if the server is refused too → `../LOG.md` entry of 7 Dec (Open).
- Wathq prepaid renewal after 80% of credit or validity; start date = payment date → live, 8 Dec, https://wathq.sa/faq ("the option to renew the subscription is available if 80% of the transactions balance has been exhausted or after 80% of the validity of the balance on the chosen plan has been exhausted"; "The subscription start date is the same as the invoice payment date").
- 90-day plan unused share: 300 checks × SAR 5 = SAR 1,500 of SAR 10,500; 1 − 1,500 ÷ 10,500 = 86% → arithmetic. Old-CR checks in the pilot: 300 × SAR 7 = SAR 2,100 → arithmetic.
- Basic price matched by position, to confirm → `research/paid-access.md:33`.
- The KYB "Powered by Wathq"; Lean "pulled live from MoC", built for Saudi fintechs → `research/paid-access.md:88-93`.
- UAE free zones: DIFC browser only, ADGM terms forbid automation, DMCC directory has no licence number or status → `research/gulf.md:88-90`; session-token question → `automation-research.md:118`.
- Iraq, Kurdistan Region: public JSON confirms a trade name exists only → `automation-research.md:61`; `research/mena-africa.md:110,119`.
- FNS search answered test searches by script → `research/serbia-russia-belarus.md:75,84` (Route 1, live tests of 4 Dec).
- Malaysia: MyData SSM API, price through sales, support@mydata-ssm.com.my → `research/paid-access.md:123-128`; MyGDX, government agencies only → `research/paid-access.md:146-147`.
- data.go.kr also has child members under 14 → `research/east-south-asia.md:131`; so the plan says "Korean nationals or NTS-registered businesses".
- Austria: or ask the Ministry of Justice (BMJ) → `research/europe.md:163`.
- Denmark "normalt … tre ugers behandlingstid" → `research/europe.md:248`.
- DR Congo: BunkerWeb proof-of-work plus anti-robot policy → `research/laos-mongolia-congo.md:110`.
- OpenCorporates UAE chamber directories: Abu Dhabi 1,297, Dubai 1,552 (1,297 + 1,552 = 2,849) → `research/cross-country.md:36`.
