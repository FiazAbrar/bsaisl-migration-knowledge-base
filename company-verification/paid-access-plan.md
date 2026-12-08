# Employer check: what we need to pay for or ask permission for, country by country

Proposal for BRAC management, 8 December 2026. It replaces the draft of 6 December. Every price, limit, address and rule is traced to its source in `paid-access-sources.md`. Background: `hard-countries.md`, `research/paid-access.md`, `captcha-inventory.md`, `automation-research.md`. "Draft 2" means section 2 of `email-drafts.md`.

The employer check is the part of the Navigator bot that looks up the employer named in a job offer in the destination country's official company register. Where the bot can't search a register itself, the person searches the official page on their own phone and sends a screenshot, which the bot reads and compares (the "screenshot check").

Terms used throughout:
- **API:** a connection through which a program asks another organisation's system for data.
- **CAPTCHA:** the "type the letters you see" or picture-puzzle test that keeps programs out of a website. reCAPTCHA (Google), hCaptcha, AWS WAF (Amazon) and Turnstile (Cloudflare) are brands of it.
- **CSV:** a spreadsheet file that programs can read.
- **NGO:** non-governmental organisation, such as BRAC.
- **VAT:** value added tax.
- **BMET:** the Bureau of Manpower, Employment and Training, Bangladesh's overseas-employment office. OEP, its Overseas Employment Platform, is where its records now sit.
- **Permission letter:** BMET's approval of a job order, naming the employer, the recruiting agency and the salary.
- **Wathq:** the Saudi Ministry of Commerce's paid company-data service. Its "Basic package" bills only for what is used.
- **Daily health check:** a test the bot runs every day to see that each register still answers.

## The ask

- **Budget:** approve a pilot estimated at USD 7,709, before taxes and partner fees (see Budget). It pays for one year in Malaysia, Mauritius, Italy and Portugal, and for the first 90 days in Saudi Arabia. A full Saudi year on prepaid plans raises it to USD 16,909. If Wathq (Saudi Arabia) still sells its Basic package, a full Saudi year costs USD 1,840 and the whole pilot USD 6,482.
  - Not in the estimate: Italian and Portuguese VAT, any Malaysian service tax, partner fees.
  - Malaysia is USD 4,424 of it (57%), and assumes extra points can be bought at RM 1 each, still to confirm.
- **Partners:** approve looking for a partner in Saudi Arabia with a Saudi ID or Iqama (residence permit) to hold the Wathq account, and a partner in South Korea to hold the tax-status API key, each under a written agreement with BRAC.
- **Requests:** approve sending the access requests and applications listed under Timeline, in BRAC's name.
- **Signatory:** name one person at BRAC to sign data agreements, hold vendor accounts and approve each payment.
- **Russia:** a decision on sanctions, as was made for Belarus.
- **Unchanged rule:** we never solve or bypass a CAPTCHA, nor pay anyone to.

Nothing is sent or applied for in BRAC's name until these are approved. Our own tests (Timeline, "Now, before approval") need no approval.

## Where we stand

- **Automatic, 13 countries:** Singapore, Maldives, Cambodia, Cyprus, Belarus (by UNP tax number only), France, Jordan, Serbia, Mongolia, Romania (by fiscal code only), Brunei, and, switched on 8 Dec, the UK (Home Office sponsor list, by name) and Japan (by 13-digit corporate number). The live bot runs the UK and Japan code; neither has been tried on WhatsApp yet, and the UK list's first load on the server is not yet confirmed.
  - Since 6 Dec the Maldives register refuses the US computers that run our daily health check (HTTP error 403: access refused). It still answers from Dhaka. Whether it refuses the bot's own server (Render, in Singapore) is not yet known: one check on WhatsApp will show it. If it does, the Maldives check must be switched off.
  - Notices to the registers are drafted but not sent: Maldives (draft 3), Cambodia (draft 4), Brunei (draft 4a), Jordan (draft 4b). Only the Maldives address is known.
- **Screenshot check, 11 countries:** the bot gives the official page and steps, then asks for a screenshot of the result, which it reads and compares.
  - Tested on WhatsApp with real screenshots on 7 Dec: Saudi Arabia (ZATCA VAT check), Kuwait (Ministry of Commerce and Industry, MOCI) and the UAE (Invest in Dubai, which covers Department of Economy and Tourism (DET) and Dubai Development Authority (DDA) licences).
  - Built, not yet tested on WhatsApp: Italy, Laos, Mauritius, Russia, Malaysia, South Korea, Oman, Bahrain.
- **Built, switched off until permission:** Fiji. The bot says a check is being set up and gives the official page.
- **Fallback steps only** (no search a person can use): Qatar, Portugal, Iraq, Lebanon, Republic of the Congo.
- **Any other country:** the bot says it hasn't researched it yet.

## Per country

Ordered by the number of Bangladeshi workers, using the rank in OEP's 2026 country-clearance report as given in `hard-countries.md` Countries with no rank there come after the ranked ones. Of the automatic countries, only the UK and Japan appear here, because each still has an application to make.

### Saudi Arabia (No. 1)

- **Now:** screenshot check of ZATCA's VAT check (ZATCA is the tax authority). The Ministry of Commerce's own company search needs a Nafath login (Saudi Arabia's national sign-in, with a Saudi ID or Iqama).
- **Route:** Wathq's API, run by Thiqah Business Services.
  - It searches by number only, never by name.
  - Two of its services matter: `/status` is free but returns no company name, so it can't confirm the employer; `/info` returns the name, status and city.
  - Active companies are found only by the unified national number, which starts with 700. The old CR (commercial registration) number finds only struck-off companies. Converting it costs SAR 2 a check, so a check that starts from an old CR number costs SAR 7.
  - BMET permission letters carry no CR number. The worker must get it from the agency or the contract. Since 7 Dec the bot keeps a Saudi number typed in the chat.
- **Cost:**
  - `/info`: SAR 5 a check. `/status`: SAR 0. Prices exclude VAT, which is 15%.
  - Prepaid plans: SAR 5,000 for 30 days, SAR 10,000 (+5% credit) for 90 days, SAR 50,000 (+8%) for 180 days, SAR 100,000 (+10%) and SAR 150,000 (+12%) for a year. Unused credit expires with the plan. Paid by bank transfer or SADAD (Saudi bill payment).
  - Four 90-day plans (360 days): SAR 40,000, or SAR 46,000 with VAT: USD 12,267. A plan can be renewed or changed only once 80% of its credit or 80% of its time is used, and a new plan starts on the day it is paid (FAQ). Whether unused days or credit carry over is not stated: ask.
  - One 90-day plan holds SAR 10,500 of credit, enough for 2,100 checks. At 100 checks a month the pilot uses about 300, so about 86% of the credit would expire unused. The smallest plan (SAR 5,000 for 30 days) lasts too short a time for a pilot.
  - Basic package: billed monthly for what was used the month before. Invoices can also be paid by card. It can't be cancelled (FAQ: "Cancellation is not possible"), but a month with no use costs nothing. Its price page was readable on 6 Dec and gave SAR 5 for `/info` up to 1,000 a month; that price was read by matching names to prices by their position on the page, so it is still to confirm with Wathq. On 8 Dec that page and the old developer portal redirect to the new site, whose plan list shows only Trial, Prepaid and Enterprise. The FAQ still describes Basic.
  - Free trial: 30 queries in 30 days, once per subscriber.
- **Needs:**
  - An account holder with a Saudi ID or Iqama: only those can register.
  - Wathq's written consent to show results to workers. Its FAQ says the data "shall not be used for political and commercial purposes", that the customer limits use to "him personally", and seeks no "commercial or personal benefit" without the provider's "express consent". Its terms say the account "is personal".
- **Who acts:** BRAC finds the partner. We email sales@wathq.sa with draft 2, rewritten first: it asks for the free status service (we need `/info`) and two questions our research has answered. The new questions: is Basic still sold to new accounts, and at what price? Is there a non-profit price? Will Wathq consent in writing to showing `/info` results to workers? May a partner's account serve BRAC's bot? Do unused days and credit carry over when a prepaid plan is renewed?
- **Alternative:** two companies that sell Saudi company data and need no Saudi ID from us. The KYB says its data is "Powered by Wathq"; Lean Technologies says its company profile is "pulled live from MoC" (the Ministry of Commerce) and is built for Saudi financial firms. Prices by sales only. Ask each its price and whether showing results to the public is allowed.
- **Fallback:** the screenshot check (live) and the QR code on the CR certificate.

### Qatar (No. 3)

- **Now:** fallback steps only. MOCI's company register needs a Tawtheeq login (Qatari national ID) and the company's consent.
- **Route:** none paid.
  - MOCI's "Regulatory Record Report" shows licence status, violations and closures, but needs a Tawtheeq login, and the company must approve each request. Its fee is not stated. Source: a Qatari law firm's site (August 2026), not yet confirmed on an official page.
  - MOCI's Business Map (businessmap.moci.gov.qa, in beta) may show each company's licence status. It says its data is "for informational purposes only", and its terms say nothing on reuse.
- **Needs:** a data-access agreement with MOCI, or its permission to use the Business Map.
- **Who acts:** we email Daem@moci.gov.qa (draft 1, ready; it asks about both).
- **Fallback:** the Qatar Financial Centre (QFC) register, free but only for QFC finance and professional firms; asking the employer, through the agency, for the Regulatory Record Report; the Bangladesh embassy labour wing.

### Kuwait (No. 5)

- **Now:** screenshot check of MOCI's company search, behind an AWS WAF CAPTCHA.
- **Route:** no API, paid plan or data-sharing programme found. MOCI's other e-services moved behind the ONE MOCI login in November 2026.
- **Needs:** data access from MOCI. No contact address found.
- **Who acts:** BRAC, through the Bangladesh embassy labour wing in Kuwait. No draft yet.
- **Fallback:** the screenshot check (live).

### UAE (No. 6)

- **Now:** screenshot check of Invest in Dubai's licence search (hCaptcha). One licence number can belong to several companies, so the bot also checks the name.
- **Route:** Dubai Pulse's open dataset of Dubai mainland trade licences ("ded_license_master-open"). Dubai Pulse is the Dubai government's open-data site. Its API versions need a permission request, answered "within 14days" per a search snippet. Untested: dubaipulse.gov.ae timed out from Dhaka on 6 and 8 Dec.
  - Search snippets show the dataset last updated in 2024 (22 Apr or 27 Jul). Whether it is still kept current must be checked.
  - It would not cover free zones, Abu Dhabi or the other emirates.
  - Free zones: DIFC's public register works only in a real browser; ADGM's terms forbid automation; DMCC's business directory shows no licence number or status and needs a session token from its page (whether reusing that token is allowed is an open question).
  - The federal National Economic Register needs a UAE PASS login (the UAE's national sign-in).
  - Abu Dhabi: no route now. Its Tahaqaq licence check redirected to UAE PASS by 5 Dec.
  - Dubai's developer portal is for government entities and service providers.
- **Cost:** free, if the dataset is live and open.
- **Needs:** a test from our server; then the permission request on Dubai Pulse.
- **Who acts:** us, after the server test. No draft yet.
- **Fallback:** the screenshot check (live).

### Italy (No. 8)

- **Now:** screenshot check (not yet tested on WhatsApp) of Registro Imprese, Italy's business register, whose free search has an invisible reCAPTCHA Enterprise.
- **Route:**
  - Official: the paid web services of InfoCamere, the chambers of commerce's company that runs the register, sold by contract. No published price. Whether a foreign NGO can sign is unknown.
  - Reseller: "Start Company Data – Italy" from OpenAPI, an Italian data company (its name, not a kind of API), by VAT number or tax code, no name search. It returns name, registered office and status (Active, Registered, Inactive, Suspended, In Registration, Ceased). It names its source only as the Business Register.
- **Cost:** OpenAPI €0.05 plus VAT a call. The page says 30 free calls a month in one place and 10 in another. At 100 checks a month: €54 a year plus VAT (USD 59), counting 10 free.
- **Needs:** OpenAPI's confirmation of its licence for register data and of our right to show results to workers. InfoCamere's price and eligibility.
- **Who acts:** us. No drafts yet.
- **Fallback:** the screenshot check.

### Portugal (No. 9)

- **Now:** fallback steps only. The public search has reCAPTCHA, and the register site refuses connections from Bangladesh.
- **Route:**
  - Official: the *certidão permanente* (official company record) bought online, €25 for one year. Staff could buy one per suspect employer, but only through an internet connection outside Bangladesh, because the site refuses Bangladesh. Not automatic.
  - Reseller: OpenAPI's "Company Start – Portugal", by VAT number (NIPC), returns name and status (ACTIVE, CEASED).
- **Cost:** OpenAPI €0.06 plus VAT a call, no free calls. At 100 checks a month: €72 a year plus VAT (USD 78).
- **Needs:** the same confirmations from OpenAPI as for Italy.
- **Who acts:** us.
- **Fallback:** someone in Portugal opens the certidão permanente with the access code the agency gives.

### Iraq (No. 10)

No paid or permission route. The Ministry of Trade's public search returns nothing. Ask Br@mot.gov.iq whether a data feed exists. The Kurdistan Region's business portal (business.digital.gov.krd) has a public search that confirms only that a trade name exists, with no status; not built. The bot gives fallback steps.

### Laos (No. 12)

No paid or permission route for us. The ministry's web service is open only to state agencies under a signed memorandum, and recruitment of Bangladeshis is suspended to the end of 2026. The bot offers the screenshot check (not yet tested on WhatsApp).

### Lebanon (No. 14)

No route. The commercial-register search returns empty pages, and its terms forbid reuse. The bot gives fallback steps.

### Mauritius (No. 15)

- **Now:** screenshot check (not yet tested on WhatsApp) of the CBRD search (Corporate and Business Registration Department), which has a Turnstile check.
- **Route:** the APIMall (online shop for data services) of Mauritius Network Services (MNS), which runs the CBRD search.
- **Cost:** the package MNS calls "CBRIS Basic" Mini 25: 25,000 calls a year for MUR 3,800, VAT included (USD 81). Non-refundable.
  - The Mini packages are priced in rupees only. Rupees can be paid by card; US dollars only by bank transfer. Where MNS shows both currencies, the dollar price is far higher (CBRIS Basic, 500,000 calls: MUR 40,000 or USD 2,500). So USD 81 holds only if BRAC pays in rupees by card.
- **Needs:** MNS's confirmation that CBRIS Basic is the company name and status search, that a foreign card can pay in rupees, and permission to show results to workers.
- **Who acts:** we email mnsmail@mns.mu with draft 6, updated first: put in the address (the draft still has a placeholder) and ask the three questions above.
- **Fallback:** the screenshot check.

### Fiji (No. 16)

- **Now:** built, switched off: the bot says a check is being set up and gives the official page. The search has no CAPTCHA.
- **Route:** the Registrar of Companies' own search, free.
- **Needs:** the Government's "prior written approval", required by the terms of digitalFIJI, the government's online services site.
- **Who acts:** the Registrar. Draft 5 is ready; the address is not found.
- **Fallback:** official page and steps.

### Russia (No. 17)

- **Now:** screenshot check (not yet tested on WhatsApp).
- **Route:** the Federal Tax Service (FNS) search answered our test searches by program, and is free by law. It has no automation terms and a CAPTCHA that can switch on. The official bulk subscription costs RUB 150,000 a year (USD 1,803), paid to the Russian treasury.
- **Needs:** a BRAC decision on sanctions first, as for Belarus, and legal advice before any payment.
- **Who acts:** BRAC.

### Malaysia (no rank; recruitment reopening)

- **Now:** screenshot check (not yet tested on WhatsApp) of SSM e-Search (SSM is the Companies Commission of Malaysia), which has a reCAPTCHA and searches by number only.
- **Route:** SSM Search, run by Infomina Berhad and "certified by" SSM. It is the only Malaysian API with a published price.
  - Lookups are by registration number. There is no name search.
  - A company profile also returns officers and shareholders; a business profile (sole owners and partnerships) returns current and previous owners. We would drop them.
- **Cost:**
  - PRO PLUS plan: RM 1,088 a year, with 1,088 S-Points plus 77 bonus (1 S-Point = RM 1). It is the only plan with API access.
  - Company or business profile: 15.40 S-Points a check, so the plan's points cover about 75 checks.
  - At 100 checks a month: RM 18,403 a year, USD 4,424. At 500 a month: RM 92,323, USD 22,193.
  - A cheaper option: pay only for the cases a person flags, say 25 profiles a month (our assumption): 300 × 15.40 = 4,620 points; minus 1,165 = 3,455; plus RM 1,088 = RM 4,543 (USD 1,092) a year. The budget uses 100 a month, so that every Malaysian check is automatic.
  - Ask Infomina: can extra S-Points be bought at RM 1 each on PRO PLUS? Is Malaysian service tax (SST) added?
- **Needs:**
  - Prior approval of Infomina and SSM before any API use.
  - Infomina's prior written permission to show results "on another website or server", which covers our bot.
  - The licence is personal and can't be passed on to others. No training AI models on the data without Infomina's permission.
  - The terms forbid using the service "to create or attempt to create a substitute or similar service". Ask Infomina whether our bot counts.
- **Other routes:** MyData SSM, another SSM data seller, has an API priced by sales (support@mydata-ssm.com.my). MyGDX, the Malaysian government's data exchange, lists an SSM status API, but it is for government agencies: a route only government to government, for example through the Bangladesh High Commission.
- **Who acts:** BRAC signs. We email customercare@ssmsearch.com and MyData SSM (no drafts yet). We ask SSM the price of its own "Corporate Integration Data" API through the e-Info contact form (ssm-einfo.my/contact), with draft 7, updated first: it still has a placeholder address and doesn't name that API.
- **Fallback:** the screenshot check.

### Oman (no rank)

- **Now:** screenshot check (not yet tested on WhatsApp). The register search has an image CAPTCHA.
- **Route:** no API or paid plan found. Oman's open data is totals only.
- **Needs:** a data-sharing agreement with the Ministry of Commerce, Industry and Investment Promotion (MOCIIP), which runs the register.
- **Who acts:** we email info@tejarah.gov.om. No draft yet.
- **Fallback:** the screenshot check; the labour wing in Muscat.

### Bahrain (no rank)

- **Now:** screenshot check (not yet tested on WhatsApp). The Sijilat register search has no CAPTCHA and no login.
- **Route:** the same search, free, once allowed.
- **Needs:** permission from the Ministry of Industry and Commerce. Its disclaimer says nothing on automated use.
- **Who acts:** we email ir@moic.gov.bh. No draft yet.

### United Kingdom (no rank)

- **Now:** switched on 8 Dec (not yet tried on WhatsApp): the Home Office register of licensed sponsors, a free CSV the Home Office updates on working days (10.9 MB on 7 Dec); the bot reloads it weekly. It has no company number, so the bot matches by name and town.
- **Route:** the API of Companies House, the UK company register, adds whether a company is active, by company number. Free key, up to 600 requests in five minutes.
- **Needs:** a Companies House user account, then an "API Key" application on its site for developers.
- **Who acts:** us.
- **Fallback:** the sponsor register alone (live).

### Japan (no rank)

- **Now:** switched on 8 Dec (not yet tried on WhatsApp), by 13-digit corporate number, on the National Tax Agency (NTA) public record page. No CAPTCHA.
- **Route:** the NTA Web-API, which also searches by name, including registered English names.
- **Cost:** free.
- **Needs:**
  - An application ID through NTA's online form: name, email and phone. It takes "２週間から１か月程度" (about 2 weeks to a month).
  - All procedures and enquiries are in Japanese (terms, Article 14).
  - A service using it must show NTA's notice that the content is not guaranteed by NTA.
- **Who acts:** us, with someone who reads Japanese.
- **Fallback:** the record page by number (live). NTA's free monthly bulk file (257 MB zipped, 5.6 million companies) is too big for the bot's database.

### South Korea (no rank)

- **Now:** screenshot check (not yet tested on WhatsApp): the person checks the 10-digit business registration number on Hometax, the National Tax Service (NTS) site (no login), and sends a screenshot. The bot also says jobs under EPS (Korea's Employment Permit System) go only through BOESL, the government's recruiting agency.
- **Route:** the NTS business-status API on data.go.kr, Korea's public-data portal: active, suspended or closed, by business number.
- **Cost:** free. Approval is automatic. 100 numbers a call, 1,000,000 a day. The API page sets no limit on how the data may be used ("이용허락범위 제한 없음").
- **Needs:** a data.go.kr account, open only to Korean nationals or businesses registered with NTS, with identity verification. So a Korean partner must hold the key.
  - Ask: may a partner's key serve BRAC's bot? The research found no rule on it either way.
- **Who acts:** BRAC finds the partner. No draft yet.
- **Fallback:** the screenshot check. The National Pension Service's free monthly workplace file (588,075 rows, 115 MB, Korean names, only 6 of the 10 digits) is too big for the bot's database.

### Other countries with a paid or permission route

None of these is in the 2026 top 20 in `hard-countries.md`. Each costs nothing but time unless a price is given.

- **Denmark:** access for programs to the CVR (Denmark's central business register) is free. Approval normally takes three weeks ("normalt … tre ugers behandlingstid"). Ask cvrselvbetjening@erst.dk whether a foreign NGO can apply.
- **Greece:** the open-data API of GEMI (Greece's general commercial register), free key after the registry accepts a form. Foreign eligibility unknown.
- **New Zealand:** the NZBN (New Zealand Business Number) API: "There is no fee". Approval may need further information.
- **Taiwan:** the company API works, but users must file a notification form and register the server's IP address (its internet address).
- **Australia:** the company dataset needs no key. ABN Lookup (the Australian Business Number search) needs a free GUID (registration ID), sent by email after accepting its agreement.
- **Austria:** a free company-data API, but applying needs ID Austria, the national e-ID. So an Austrian partner would apply, unless the Ministry of Justice lets a foreign NGO apply without it (ask).
- **South Africa:** the Companies API of CIPC (Companies and Intellectual Property Commission), Starter tier R1,200 a year (USD 69), production access on approval. Prices are from search snippets only. Ask Data@cipc.co.za whether a Bangladeshi organisation can subscribe.
- **Thailand:** the open API of DBD (Department of Business Development) needs no key but refuses Bangladesh. Test from our server. DBD's data-exchange service needs a Thai ID.
- **Nepal and Sri Lanka:** free searches with no terms (Nepal) or a token in the page (Sri Lanka). Ask each registrar first.
- **Algeria:** the Sidjilcom register needs a paid login, from DZD 3,000 a year (USD 22), with a foreign sign-up option. Staff checks only, not automatic.
- **Egypt:** search needs an Egyptian national ID and payment. Only an in-country partner can pull an extract.

### Countries that need no payment or permission request

For completeness. None is in the 2026 top 20 in `hard-countries.md`.

- **Free, no request needed, not built yet:** Ireland (company register open data), Canada (federal corporations file), the US states of New York and Texas (open data), Germany (single lookups allowed, up to 60 an hour; no copying the register), Kyrgyzstan (Ministry of Justice register). Cost: build time only.
- **Bulgaria:** the registry site has its own data feed, found but untested; it may work only in a browser.
- **CAPTCHA and no paid route found:** Indonesia, China, Hungary, Spain. A screenshot check is possible but not built: the bot doesn't know these countries yet.
- **Democratic Republic of the Congo:** the register search (rccm.cd) works in a browser, but has an anti-robot check and policy. A screenshot check is possible but not built. Ask GUCE, its one-stop business office (guce@guichetunique.cd), for access.
- **No route:** India (login needed; the open-data API timed out), Iran (unreachable; sanctions), Republic of the Congo (no public search; ACPCE, the business-creation agency, infos@acpce.cg, can confirm a registration by email).

## Cross-country routes

- **BMET permission letters (draft 8):** each letter ties the employer to the agency, the visa number and the salary. BMET stopped posting them after 10 Dec 2025. The data now sits in OEP's system (raims.oep.gov.bd), behind an agency login. Ask BMET to resume posting or share a feed. Draft 8 needs the Director General's office address first.
- **OpenCorporates public-benefit licence:** free "at-scale access" for "journalists, NGOs and academics who are conducting public benefit research", at OpenCorporates' sole discretion; apply by its contact form. Our use is a public service, not research, so whether BRAC qualifies is unclear. Data is under the ODbL (Open Database License: share-alike, with attribution). It holds Malaysia (1,309,308 companies), Bahrain (70,576) and Mauritius (168,707), and nothing for Saudi Arabia, Qatar, Kuwait, Oman or Jordan.
- **GLEIF** (the global register of LEIs, Legal Entity Identifiers): free, but it found 1 of 16 real employers from BMET letters. A bonus line only.

## Not recommended

- **CAPTCHA-solving services, or AI browsers that solve CAPTCHAs:** against the registers' terms and the CAPTCHA providers', and a register can block our server for every country.
- **Didit, an identity and business-check company (USD 2 a Gulf check):** outside 10 Asia-Pacific markets its data comes from unnamed "commercial registry databases", not the national registers.
- **Credit-report companies (Creditsafe, Dun & Bradstreet, Orbis):** sales quotes only, and credit reports, not live register checks.
- **OpenCorporates paid plans (from £2,250 a year):** no Gulf company register beyond Bahrain; for the UAE only the Abu Dhabi and Dubai chambers' member directories (about 2,850 companies).
- **Topograph, a company-data reseller, for Malaysia:** it says it reads SSM e-Search, which has a reCAPTCHA. Don't use it until it explains how.
- **Fill Easy, a document-ordering service:** manual extracts priced per order (Kuwait among them), taking hours or days. Staff use at most.

## Budget

**Assumptions:**
- Volume: 100 checks a month in each paid country for the pilot, 500 for scale. Both are our assumptions, not measured demand.
- Exchange rates, open.er-api.com, 8 Dec 2026, rounded: USD 1 = SAR 3.75 = RM (Malaysian ringgit) 4.16 = MUR 46.7 = EUR 0.920 = ZAR 17.4 = RUB 83.2 = DZD 138.5.
- Saudi checks start from a 700 unified number (SAR 5). Each check from an old CR number costs SAR 2 more. In the 90-day prepaid pilot that costs nothing extra (300 × SAR 7 = SAR 2,100, inside the SAR 10,500 credit). If every check needed it: a full year on Basic costs USD 736 more, and USD 3,680 more at scale; on prepaid at scale, 500 such checks a month use all of each plan's credit.
- Saudi prices include 15% VAT. Mauritius prices include VAT. Italy and Portugal are shown before VAT. Whether Malaysian service tax applies is unknown.

**Pilot: USD 7,709.** One year everywhere except Saudi Arabia, which is costed for its first 90 days.
- Saudi Arabia, Wathq: USD 3,067. One 90-day prepaid plan: SAR 10,000 + 15% = SAR 11,500.
- Malaysia, SSM Search: USD 4,424. 1,200 checks × 15.40 = 18,480 points; minus the plan's 1,165 = 17,315 extra points at RM 1 each (to confirm); plus the RM 1,088 plan = RM 18,403.
- Mauritius, MNS Mini 25: USD 81 (MUR 3,800, paid in rupees).
- Italy, OpenAPI: USD 59. (1,200 − 120 free) × €0.05 = €54.
- Portugal, OpenAPI: USD 78. 1,200 × €0.06 = €72.
- UK, Japan, South Korea, OpenCorporates licence, free applications: USD 0.
- Sum: 3,067 + 4,424 + 81 + 59 + 78 = 7,709.

**Pilot with a full Saudi year:**
- Prepaid: four 90-day plans (360 days, SAR 46,000 with VAT), USD 12,267. Pilot total 12,267 + 4,424 + 81 + 59 + 78 = USD 16,909.
- Basic, if still sold (price to confirm): 1,200 checks × SAR 5 = SAR 6,000, + 15% = SAR 6,900, USD 1,840. Pilot total 1,840 + 4,424 + 81 + 59 + 78 = USD 6,482.
- Decide after the first 90 days, or once Wathq answers on Basic.

**Scale, per year: USD 35,252.**
- Saudi Arabia: USD 12,267, four 90-day plans (360 days). Each holds SAR 10,500 of credit, enough for 2,100 checks; 500 a month uses 1,500. With Basic: 6,000 × SAR 5 = SAR 30,000, + 15% = SAR 34,500, USD 9,200.
- Malaysia: USD 22,193. 6,000 × 15.40 = 92,400 points; minus 1,165 = 91,235 extra; plus RM 1,088 = RM 92,323.
- Mauritius: USD 81. Mini 25 still covers 6,000 calls.
- Italy: USD 320. (6,000 − 120) × €0.05 = €294.
- Portugal: USD 391. 6,000 × €0.06 = €360.
- Sum: 12,267 + 22,193 + 81 + 320 + 391 = 35,252. With Saudi Basic: 32,185.

**Not included:**
- Partner fees in Saudi Arabia and South Korea; staff time.
- Prices still unknown: InfoCamere (Italy), SSM's own API (Malaysia), Malaysian service tax, MNS's price if paid in dollars.
- Russia's bulk subscription, RUB 150,000 (USD 1,803) a year, only after a sanctions decision.
- Portugal's certidão permanente, €25 (USD 27) for each record staff buy.
- South Africa, USD 69 a year if needed.

## Rules for every paid or agreed source

- Written permission to show results to workers, before the source is switched on.
- Terms read and recorded in the source's file, as for every free register.
- Only company data is sent: never the worker's name, passport or phone.
- No personal data kept from results: owners, officers and shareholders are dropped.
- Each source has a daily health check and a monthly spending cap.
- A partner's account is held under a written agreement with BRAC. BRAC pays the vendor directly.
- No CAPTCHA is solved or bypassed, by us or by anyone we pay.

## Timeline

0. **Now, before approval (our own tests, no cost):** one WhatsApp check each for the Maldives (does its register refuse our server?), the UK, Japan, and the eight screenshot countries not yet tried. Test from our server: Dubai Pulse and Thailand's DBD.
1. **Week 1 after approval:**
   - Apply: Companies House key, NTA Web-API ID, OpenCorporates licence.
   - Send: draft 1 (Qatar).
   - Update, then send: draft 2 (Wathq: new questions), draft 6 (MNS: address and questions), draft 7 (SSM: address and API name).
   - Write and send: Infomina and MyData SSM (Malaysia), The KYB and Lean Technologies (Saudi Arabia), Oman, Bahrain, Iraq, OpenAPI, InfoCamere.
2. **Weeks 2–4:** send draft 3 (Maldives), changed if the test shows the register refuses our server. If Dubai Pulse answered our server, send its permission request. Find the Saudi and Korean partners. Ask the Kuwait labour wing to approach MOCI. Get answers from Wathq, Infomina and MNS. Find addresses for drafts 4, 4a, 4b, 5 and 8, and send them.
3. **Month 2 (January 2027):** build Wathq and SSM Search, switched off until permission arrives. Test Wathq on its 30 trial queries.
4. **Month 3:** switch on each source as its written permission arrives. After the Saudi 90-day plan, decide on a full year.
5. **When a country's volume justifies it:** the applications under "Other countries with a paid or permission route".

## Decisions needed

1. Approve the pilot estimate of USD 7,709 (Saudi Arabia for 90 days), or USD 16,909 with a full Saudi year, both before taxes and partner fees.
2. Who at BRAC signs agreements, holds accounts and approves payments?
3. Does BRAC have a contact in Saudi Arabia, and one in South Korea, who could hold an account?
4. May we send the requests in BRAC's name?
5. Russia: a sanctions decision, as was made for Belarus.
