# Employer check: what we need to pay for or ask permission for, country by country

Proposal for BRAC management, 8 December 2026, from the BSAISL team (BRAC Student AI Solutions Lab) at BRAC IT ("we" below). It replaces the draft of 6 December. Every price, limit, address and rule is traced to its source in `paid-access-sources.md`. Background: `hard-countries.md`, `research/paid-access.md`, `captcha-inventory.md`, `automation-research.md`. "Draft 2" means section 2 of `email-drafts.md`.

The employer check is the part of the Navigator bot that looks up the employer named in a job offer in the destination country's official company register. Where the bot can't search a register itself, the person searches the official page on their own phone and sends a screenshot, which the bot reads and compares (the "screenshot check").

Terms used throughout:
- **API:** a connection through which a program asks another organisation's system for data. One check uses one call.
- **CAPTCHA:** the "type the letters you see" or picture-puzzle test that keeps programs out of a website. reCAPTCHA (Google), hCaptcha, AWS WAF (Amazon) and Turnstile (Cloudflare) are brands of it.
- **CSV:** a spreadsheet file that programs can read.
- **NGO:** non-governmental organisation, such as BRAC.
- **VAT:** value added tax.
- **BMET:** the Bureau of Manpower, Employment and Training, Bangladesh's overseas-employment office. OEP, its Overseas Employment Platform, is where its records now sit.
- **Permission letter:** BMET's approval of a job order, naming the employer, the recruiting agency and the salary.
- **Wathq:** the Saudi Ministry of Commerce's paid company-data service, run by the company Thiqah Business Services. Its "Basic package" bills each month only for what was used.
- **Health check:** a test the bot runs every day to see that each register still answers.

## The ask

- **Priority:** money is limited, so the top 15 destinations (by Bangladeshi workers, OEP 2026) come first, and the rest only when money or volume allows. Of the top 15, five are already automatic (Singapore, Maldives, Jordan, Serbia, Cambodia); four have a paid route (Saudi Arabia, Italy, Portugal, Mauritius); three need only permission (Qatar, Kuwait, UAE); Laos (recruitment suspended), Lebanon and Iraq (no usable register; for Iraq we ask whether a data feed exists) have nothing to buy.
- **Budget, top 15:** approve USD 3,285 (BDT 4.10 lakh, Bangladeshi taka; 1 lakh = 100,000): one year of Italy, Portugal and Mauritius, and the first 90 days of Saudi Arabia.
  - It includes Saudi and Mauritian VAT. It leaves out Italian and Portuguese VAT, bank and card fees, and partner fees.
  - Saudi Arabia is USD 3,067 of it, one 90-day prepaid plan. If Wathq confirms its Basic package (billed for what is used) before the plan is bought, Basic is bought instead: USD 2,058 for a full year of all four.
  - The rest of the Saudi year comes back for decision after the 90 days. Year-1 total for the four: USD 12,485 on prepaid plans (USD 9,200 more), or USD 4,665 if the last 270 days move to Basic (USD 1,380 more; if still sold, price to confirm).
- **Malaysia, a separate choice:** no 2026 rank, because recruitment is only reopening. Either every Malaysian check automatic (USD 4,424, BDT 5.53 lakh, a year), only the cases a person flags (USD 1,092), or wait until recruitment volume returns and keep the screenshot check. With Malaysia the budget is USD 7,709 (BDT 9.63 lakh), or USD 4,377 (BDT 5.47 lakh) with flagged cases only.
- **Partners:** approve looking for a partner in Saudi Arabia (with a Saudi ID or Iqama, the residence permit) to hold a Wathq account for BRAC, under a written agreement, but only if Wathq first confirms in writing that such an account may serve BRAC's bot. South Korea (outside the top 15) can follow the same way later, once the tax service's data office says yes.
- **Requests:** approve sending the requests and applications under Timeline in BRAC's name.
- **Signatory:** name one person at BRAC to sign data agreements, hold vendor accounts and approve each payment.
- **Legal review:** of the terms of every source BRAC signs for or pays (Wathq, OpenAPI, MNS; SSM Search's, from Infomina, if Malaysia is chosen) and of the Saudi partner agreement, before BRAC signs or pays, and advice on Russia.
- **Payment:** a BRAC card that can pay in Mauritian rupees, and a way to pay a Saudi bank transfer or SADAD bill (Saudi bill payment).
- **Russia:** whether the bot may query Russia's tax-service register automatically, and whether BRAC may ever pay the Russian treasury. Belarus's tax register was switched on 5 Dec on the team's internal go-ahead on sanctions; please confirm or reverse that with this decision.
- **Unchanged rule:** we never solve or bypass a CAPTCHA, nor pay anyone to.

Nothing is sent, applied for or paid in BRAC's name until these are approved. Our own tests (Timeline, step 0) need no approval.

**What approval changes for workers:** checks become automatic in Saudi Arabia (for the first 90 days, then as decided), Mauritius, Italy and Portugal (and Malaysia, if chosen), instead of a screenshot check or general advice. The free applications add company status in the UK, name search in Japan and, with a partner, automatic checks in South Korea. **If not approved:** the bot keeps its screenshot checks and advice in those countries; the 13 automatic countries are not affected. **Report back:** we report use, cost and replies to management after the first Saudi 90 days.

## Where we stand

- **Automatic, 13 countries:** Singapore, Maldives, Cambodia, Cyprus, Belarus (by its taxpayer number only), France, Jordan, Serbia, Mongolia, Romania (by fiscal code only), Brunei, and, switched on 8 Dec, the UK (Home Office sponsor list, by name) and Japan (by 13-digit corporate number). The live bot runs the UK and Japan code; neither has been tried on WhatsApp yet.
  - Since 6 Dec the Maldives register refuses the US computers that run our daily health check (HTTP error 403: access refused). It still answers from Dhaka, and it answers the bot's own server (Render, in Singapore): C-0024/1988 was found through the live chat on 11 Dec. The Maldives check stays on; only the daily health check is refused.
  - Notices to the registers are drafted but not sent: Maldives (draft 3), Cambodia (draft 4), Brunei (draft 4a), Jordan (draft 4b). Only the Maldives address is known.
- **Screenshot check, 11 countries:** the bot gives the official page and steps, then asks for a screenshot of the result, which it reads and compares.
  - Tested on WhatsApp with real screenshots on 7 Dec: Saudi Arabia (the VAT check of ZATCA, the tax authority), Kuwait (Ministry of Commerce and Industry, MOCI) and the UAE (Invest in Dubai, which covers Department of Economy and Tourism (DET) and Dubai Development Authority (DDA) licences).
  - Built, not yet tested on WhatsApp: Italy, Laos, Mauritius, Russia, Malaysia, South Korea, Oman, Bahrain.
- **No check, every other country:** the chat asks which country the employer is in; when the person names one of these, it says it can't check that country yet, and tells the person to ask the agency for the employer's registration certificate and the Bangladesh embassy's labour wing to confirm the employer. This covers Qatar, Portugal, Iraq, Lebanon and the Republic of the Congo (no search a person can use), and Fiji (built, switched off until permission).

## Per country

Ordered by the number of Bangladeshi workers, using the rank in OEP's 2026 country-clearance report as given in `hard-countries.md`. Countries with no rank there come after the ranked ones. Of the automatic countries, only the UK and Japan appear here, because each still has an application to make.

### Saudi Arabia (No. 1)

- **Now:** screenshot check of ZATCA's VAT check. The Ministry of Commerce's own company search needs a Nafath login (Saudi Arabia's national sign-in, with a Saudi ID or Iqama).
- **Route:** Wathq.
  - It searches by number only, never by name.
  - Two calls matter: the status call is free but gives no company name, so it can't confirm the employer; the company-details call gives the name, status and city.
  - Active companies are found only by the unified national number, which starts with 700. The old CR (commercial registration) number finds only struck-off companies. Converting it was priced at SAR 2 (Saudi riyals) a check on 6 Dec (to confirm), so a check that starts from an old CR number would cost SAR 7.
  - BMET permission letters carry no CR number. The worker must get the number from the agency. Since 7 Dec the bot keeps a Saudi number typed in the chat.
- **Cost:**
  - Company-details call: SAR 5 a check. Status call: SAR 0. Prices exclude VAT, which is 15%.
  - Prepaid plans: pay SAR 5,000 for 30 days; pay SAR 10,000 and get SAR 10,500 to spend over 90 days; SAR 50,000 (+8%) for 180 days; SAR 100,000 (+10%) and SAR 150,000 (+12%) for a year. Unused credit expires with the plan. Paid by bank transfer or SADAD.
  - The pilot: one 90-day plan, SAR 11,500 with VAT, USD 3,067. It holds enough for 2,100 checks; at 100 a month the pilot uses about 300, so about 86% of the credit (about USD 2,600 of the USD 3,067) would expire unused. The 30-day plan is too short for a pilot.
  - Four 90-day plans (360 days): SAR 40,000, or SAR 46,000 with VAT: USD 12,267. Wathq's FAQ page says a plan can be renewed or changed only once 80% of its credit or 80% of its time is used, and a new plan starts on the day it is paid. Whether unused days or credit carry over is not stated: ask.
  - Basic package: billed monthly for what was used the month before. Its invoices can also be paid by card. It can't be cancelled (FAQ: "Cancellation is not possible"), but a month with no use costs nothing. On 6 Dec its price page gave SAR 5 for the company-details call up to 1,000 a month; to confirm, because that page now redirects to the new site, whose plan list shows only Trial, Prepaid and Enterprise. The FAQ still describes Basic.
  - Free trial: 30 queries in 30 days, once per subscriber.
- **Needs:**
  - An account holder with a Saudi ID or Iqama: the sign-up form asks for that number.
  - Wathq's written consent to show results to workers. Its FAQ says the data "shall not be used for political and commercial purposes", that the customer limits use to "him personally", and seeks no "commercial or personal benefit" without the provider's "express consent". Its terms say the account "is personal and may only be used by the Service Applicant or its authorized representatives".
- **Who acts:** we email sales@wathq.sa with draft 2, rewritten first: it asks for the free status call (we need the company-details call) and two questions our research has answered; it keeps its question on a non-profit or low-volume plan. The new questions: is Basic still sold to new accounts, and at what price? Will Wathq consent in writing to showing results to workers? May a partner's account serve BRAC's bot, for example with BRAC as the partner's authorised representative? Do unused days and credit carry over when a prepaid plan is renewed? BRAC looks for the partner only after Wathq says yes.
- **Alternative:** two companies that sell Saudi company data and need no Saudi ID from us. The KYB says its data is "Powered by Wathq"; Lean Technologies says its company profile is "pulled live from MoC" (the Ministry of Commerce) and is built for Saudi financial firms. Prices by sales only. Ask each its price and whether showing results to the public is allowed.
- **Fallback:** the screenshot check (live) and the QR code on the CR certificate.

### Qatar (No. 3)

- **Now:** no check (general advice). The register of Qatar's Ministry of Commerce and Industry (MOCI) needs a Tawtheeq login (Qatari national ID) and the company's consent.
- **Route:** none paid.
  - MOCI's "Regulatory Record Report" shows licence status, violations and closures, but needs a Tawtheeq login, and the company must approve each request. Its fee is not stated. Source: a Qatari law firm's site (August 2026), not yet confirmed on an official page.
  - MOCI's Business Map (businessmap.moci.gov.qa, in beta) may show each company's licence status. It says its data is "for informational purposes only", and its terms say nothing on reuse.
- **Needs:** a data-access agreement with MOCI, or its permission to use the Business Map.
- **Who acts:** we email Daem@moci.gov.qa (draft 1, ready; it asks about both). It is the Business Map's feedback address, the only one found, so the email may need forwarding inside MOCI.
- **Fallback:** the Qatar Financial Centre (QFC) register, free but only for QFC finance and professional firms; asking the employer, through the agency, for the Regulatory Record Report; the Bangladesh embassy labour wing.

### Kuwait (No. 5)

- **Now:** screenshot check of the company search of Kuwait's MOCI, behind an AWS WAF CAPTCHA.
- **Route:** no API, paid plan or data-sharing programme found. MOCI's other online services moved behind the ONE MOCI login in November 2026.
- **Needs:** data access from MOCI. No contact address found.
- **Who acts:** BRAC's signatory asks the Bangladesh embassy labour wing in Kuwait to approach MOCI. No draft yet.
- **Fallback:** the screenshot check (live).

### UAE (No. 6)

- **Now:** screenshot check of Invest in Dubai's licence search (hCaptcha). One licence number can belong to several companies, so the bot also checks the name.
- **Route:** Dubai Pulse, the Dubai government's open-data site, has a dataset of Dubai mainland trade licences. Its API versions need a permission request, answered "within 14days" according to a search result. Tested from our server (Render, Singapore) on 12 Dec:
  - The website www.dubaipulse.gov.ae does not connect from our server either (connection timed out after about 10 seconds, three pages). It also timed out from Dhaka on 6, 8 and 11 Dec and from Firecrawl's servers. It seems to open only from inside the UAE.
  - The API server api.dubaipulse.gov.ae does answer, from our server and from Dhaka. Asked for the licence dataset (`/open/dubai-economy-and-tourism/ded_license_master-open`) without a key, it answers "Unauthorized application request" (HTTP 401). It answers the same for a made-up dataset name, so this does not show the dataset still exists.
  - So the data can be reached once Dubai Pulse issues an API key; the barrier is getting the key, since the website where it is requested won't open outside the UAE.
  - Dubai's newer data site, Data.Dubai (data.dubai), rejects requests from Bangladesh and from our server ("The requested URL was rejected").
  - The dataset may be old: a search result shows it last updated on 22 Apr 2024, and another shows Dubai Pulse's licence datasets updated on 27 Jul 2024. Whether it is still kept current must be checked.
  - It would not cover the free zones (business areas with their own registers), Abu Dhabi or the other emirates.
  - Free zones: the register of DIFC (Dubai International Financial Centre) works only in a full web browser; the terms of ADGM (Abu Dhabi Global Market) forbid automated use; the business directory of DMCC (Dubai Multi Commodities Centre) shows no licence number or status.
  - The federal National Economic Register needs a UAE PASS login (the UAE's national sign-in).
  - Abu Dhabi: no route now. Its Tahaqaq licence check redirected to UAE PASS by 5 Dec.
  - Dubai's developer portal is for government entities and service providers.
- **Cost:** free, if the dataset is live and open.
- **Needs:** an API key from Dubai Pulse. Its request page needs someone in the UAE (for example the Bangladesh Consulate in Dubai's labour wing, or a BRAC contact there) to open it, or an email address for Dubai Pulse's support, which we haven't found.
- **Who acts:** us, after the server test. No draft yet.
- **Fallback:** the screenshot check (live).

### Italy (No. 8)

- **Now:** screenshot check (not yet tested on WhatsApp) of Registro Imprese, Italy's business register, whose free search has an invisible reCAPTCHA.
- **Route:**
  - Official: the paid web services of InfoCamere, the chambers of commerce's company that runs the register, sold by contract. No published price. Whether a foreign NGO can sign is unknown.
  - Reseller: "Start Company Data – Italy" from OpenAPI, an Italian data company (its name, not a kind of API), by VAT number or tax code, no name search. It returns name, registered office and status (Active, Registered, Inactive, Suspended, In Registration, Ceased). It names its sources only as the Business Register and the Chamber of Commerce, with no licence stated.
- **Cost (euros):** OpenAPI €0.05 plus VAT a check. The page says 30 free checks a month in one place and 10 in another. At 100 checks a month: €54 a year plus VAT (USD 59), counting 10 free.
- **Needs:** OpenAPI's confirmation of its licence for register data and of our right to show results to workers. InfoCamere's price and eligibility.
- **Who acts:** us. No drafts yet.
- **Fallback:** the screenshot check.

### Portugal (No. 9)

- **Now:** no check (general advice). The public search has reCAPTCHA, and the register site refuses connections from Bangladesh.
- **Route:**
  - Official: the *certidão permanente* (official online company record), €25 per company for one year of access. It could be bought, one per suspect employer, by a colleague or partner in Portugal. Not automatic.
  - Reseller: OpenAPI's "Company Start – Portugal", by VAT number (NIPC, the company's tax number), returns name and status (for example ACTIVE, CEASED).
- **Cost:** OpenAPI €0.06 plus VAT a check, no free checks. At 100 checks a month: €72 a year plus VAT (USD 78).
- **Needs:** the same confirmations from OpenAPI as for Italy.
- **Who acts:** us.
- **Fallback:** someone in Portugal opens the certidão permanente with the access code the agency gives.

### Iraq (No. 10)

No paid or permission route. The Ministry of Trade's public search returns nothing. Ask Br@mot.gov.iq whether a data feed exists. The Kurdistan Region's business portal (business.digital.gov.krd) has a public search that confirms only that a trade name exists, with no status; not built. The bot gives general advice.

### Laos (No. 12)

No paid or permission route for us. The ministry's web service is open only to state agencies under a signed memorandum, and recruitment of Bangladeshis is suspended to the end of 2026. The bot offers the screenshot check (not yet tested on WhatsApp).

### Lebanon (No. 14)

No route. The commercial-register search returns empty pages, and its terms forbid reuse. The bot gives general advice.

### Mauritius (No. 15)

- **Now:** screenshot check (not yet tested on WhatsApp) of the search of the CBRD (Corporate and Business Registration Department), which has a Turnstile check.
- **Route:** the online shop for data services ("APIMall") of Mauritius Network Services (MNS), which runs the CBRD search.
- **Cost (Mauritian rupees, MUR):** the package MNS calls "CBRIS Basic" Mini 25: 25,000 checks a year for MUR 3,800, VAT included (USD 81). Non-refundable.
  - The Mini packages are priced in rupees only. Rupees can be paid by card; US dollars only by bank transfer. Where MNS shows both currencies, the dollar price is far higher (CBRIS Basic, 500,000 checks: MUR 40,000 or USD 2,500). So USD 81 holds only if BRAC pays in rupees by card.
- **Needs:** MNS's confirmation that CBRIS Basic is the company name and status search, that a foreign card can pay in rupees, and permission to show results to workers.
- **Who acts:** we email mnsmail@mns.mu with draft 6, updated first: put in the address (the draft still has a placeholder) and ask the three questions above.
- **Fallback:** the screenshot check.

### Fiji (No. 16)

- **Now:** built, switched off until permission; the chat gives general advice. The search has no CAPTCHA.
- **Route:** the Registrar of Companies' own search, free.
- **Needs:** the Government's "prior written approval", required by the terms of digitalFIJI, the government's online services site.
- **Who acts:** we send draft 5 once the Registrar's address is found; the Registrar approves.
- **Fallback:** general advice.

### Russia (No. 17)

- **Now:** screenshot check (not yet tested on WhatsApp).
- **Route:** the search of the Federal Tax Service (FNS) answered our test searches, and is free by law. It has no rules on automated use, and a CAPTCHA that can switch on. The official bulk subscription costs RUB 150,000 (Russian roubles) a year (USD 1,803), paid to the Russian treasury.
- **Needs:** a BRAC decision on sanctions first (The ask), and legal advice before any payment.
- **Who acts:** BRAC.

### Malaysia (no rank; recruitment reopening)

- **Now:** screenshot check (not yet tested on WhatsApp) of SSM e-Search (SSM is the Companies Commission of Malaysia), which has a reCAPTCHA and searches by number only.
- **Route:** SSM Search, run by the company Infomina Berhad and "certified by" SSM. It is the only Malaysian API with a published price.
  - Lookups are by registration number. There is no name search.
  - A company profile also returns officers and shareholders; a business profile (sole owners and partnerships) returns current and previous owners. We would drop them.
- **Cost (Malaysian ringgit, RM):**
  - PRO PLUS plan: RM 1,088 a year, with 1,088 S-Points plus 77 bonus (1 S-Point = RM 1). It is the only listed plan with API access (the terms also name a PREMIUM plan, not listed: ask).
  - Company or business profile: 15.40 S-Points a check, so the plan's points cover about 75 checks.
  - At 100 checks a month: RM 18,403 a year, USD 4,424. At 500 a month: RM 92,323, USD 22,193. The 100 a month is the same assumption as for every country; we have no Malaysian demand figures yet.
  - Cheaper choice: pay only for the cases a person flags, say 25 profiles a month (our assumption): 300 × 15.40 = 4,620 points; minus 1,165 = 3,455; plus RM 1,088 = RM 4,543 (USD 1,092) a year.
  - Ask Infomina: can extra S-Points be bought at RM 1 each on PRO PLUS, and do they expire with the plan? Is Malaysian service tax (SST) added?
- **Needs:**
  - Prior approval of Infomina and SSM before any API use.
  - Infomina's prior written permission to show results "on another website or server", which covers our bot.
  - The licence is personal and can't be passed on to others. No training AI models on the data without Infomina's permission.
  - The terms forbid using the service "to create or attempt to create a substitute or similar service". Ask Infomina whether our bot counts.
- **Other routes:** MyData SSM, another seller of SSM data, has an API priced by sales (support@mydata-ssm.com.my). MyGDX, the Malaysian government's data exchange, lists an SSM status service, but it is for government agencies: a route only government to government, for example through the Bangladesh High Commission.
- **Who acts:** BRAC signs. We email customercare@ssmsearch.com and MyData SSM (no drafts yet). We ask SSM the price of its own "Corporate Integration Data" API through the contact form of its data-sales service, e-Info (ssm-einfo.my/contact), with draft 7, updated first: its "To:" line is a placeholder (it goes through the contact form) and it doesn't name that API.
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

- **Now:** switched on 8 Dec (tried through the live chat on 11 Dec: found): the Home Office register of licensed sponsors, a free CSV the Home Office updates on working days; the bot reloads it weekly. It has no company number, so the bot searches by name and shows the town.
- **Route:** the API of Companies House, the UK company register, adds whether a company is active, by company number. Free of charge, up to 600 requests in five minutes.
- **Needs:** a Companies House user account, then an "API Key" application on its site for developers.
- **Who acts:** us.
- **Fallback:** the sponsor register alone (live).

### Japan (no rank)

- **Now:** switched on 8 Dec (tried through the live chat on 11 Dec: found), by 13-digit corporate number, on the National Tax Agency (NTA) public record page. No CAPTCHA.
- **Route:** the NTA Web-API, which also searches by name, including registered English names.
- **Cost:** free.
- **Needs:**
  - An application ID through NTA's online form: name, email and phone. It takes "２週間から１か月程度" (about 2 weeks to a month).
  - All procedures and enquiries are in Japanese (terms, Article 14), so someone who reads Japanese must handle it (to find; cost not included).
  - A service using it must show NTA's notice that the content is not guaranteed by NTA.
- **Who acts:** us.
- **Fallback:** the record page by number (live). NTA's free bulk file is too big for the bot's database.

### South Korea (no rank)

- **Now:** screenshot check (not yet tested on WhatsApp): the person checks the 10-digit business registration number on Hometax, the National Tax Service (NTS) site (no login), and sends a screenshot. The bot also says jobs under EPS (Korea's Employment Permit System) go only through BOESL, the government's recruiting agency.
- **Route:** the NTS business-status API on data.go.kr, Korea's public-data portal: active, suspended or closed, by business number.
- **Cost:** free. Approval is automatic. 100 numbers a call, 1,000,000 a day. The API page sets no limit on how the data may be used ("이용허락범위 제한 없음").
- **Needs:** a data.go.kr account, open only to Korean nationals or businesses registered with NTS, with identity verification. So a partner in Korea would have to hold the key.
- **Who acts:** we ask the NTS data office named on the API page (+82 44-204-2370) whether a partner's key may serve BRAC's bot. BRAC looks for the partner only after a yes.
- **Fallback:** the screenshot check. The National Pension Service's free workplace file is too big for the bot's database and shows only 6 of the 10 digits.

### Other countries with a paid or permission route

None of these is in the 2026 top 20 in `hard-countries.md`. Each costs nothing but time unless a price is given.

- **Denmark:** access for programs to the CVR (Denmark's central business register) is free. Approval normally takes three weeks. Ask cvrselvbetjening@erst.dk whether a foreign NGO can apply.
- **Greece:** the open-data API of GEMI (Greece's general commercial register), free key after the registry accepts a form. Foreign eligibility unknown.
- **New Zealand:** the API of the NZBN (New Zealand Business Number) register: "There is no fee". Approval may need further information.
- **Taiwan:** the company API works, but users must file a notification form and register the server's IP address (its internet address).
- **Australia:** the company dataset needs no key. ABN Lookup (the Australian Business Number search) needs a free registration ID, sent by email after accepting its agreement.
- **Austria:** a free company-data API, but applying needs ID Austria, the national e-ID. So an Austrian partner would apply, unless the Ministry of Justice lets a foreign NGO apply without it (ask).
- **South Africa:** the Companies API of CIPC (Companies and Intellectual Property Commission), Starter tier R1,200 (South African rand) a year (USD 69), live use after approval. Prices are from search results only. Ask Data@cipc.co.za whether a Bangladeshi organisation can subscribe.
- **Thailand:** the open API of DBD (Department of Business Development) needs no key but refuses connections from Bangladesh. Ask DBD whether we may use it before testing it from our server. DBD's data-exchange service needs a Thai ID, according to a search result.
- **Nepal and Sri Lanka:** free searches with no terms (Nepal) or a token in the page (Sri Lanka). Ask each registrar first.
- **Algeria:** the Sidjilcom register needs a paid login, from DZD 3,000 (Algerian dinars) a year (USD 22), with a foreign sign-up option. Staff checks only, not automatic.
- **Egypt:** search needs an Egyptian national ID and payment. Only an in-country partner can pull an extract.
- **Democratic Republic of the Congo:** the register search (rccm.cd) works in a browser but has an anti-robot check and policy. A screenshot check is possible but not built. Ask GUCE, its one-stop business office (guce@guichetunique.cd), for access.

### Countries with no paid route proposed

None is in the 2026 top 20 in `hard-countries.md`.

- **Free, no request needed, not built yet:** Ireland (company register open data), Canada (federal corporations file), the US states of New York and Texas (open data), Germany (single lookups allowed, up to 60 an hour; no copying the register), Kyrgyzstan (Ministry of Justice register). Cost: build time only.
- **Bulgaria:** the registry site has its own data feed, found but untested; it may work only in a browser.
- **CAPTCHA; paid routes not researched:** Indonesia, China, Hungary, Spain. A screenshot check is possible but not built.
- **No route:** India (login needed; the open-data API timed out), Iran (unreachable; sanctions), Republic of the Congo (no public search; ACPCE, the business-creation agency, infos@acpce.cg, can confirm a registration by email).

## Cross-country routes

- **BMET permission letters (draft 8):** each letter ties the employer to the agency, the visa number and the salary. BMET stopped posting them after 10 Dec 2025. The data now sits in OEP's system (raims.oep.gov.bd), behind an agency login. Ask BMET to resume posting or share a feed. Draft 8 needs the Director General's office address first.
- **OpenCorporates** (a UK company that collects company registers worldwide) **public-benefit licence:** free "at-scale access" for "journalists, NGOs and academics who are conducting public benefit research", at OpenCorporates' sole discretion; apply by its contact form. Our use is a public service, not research, so whether BRAC qualifies is unclear. Its data is under the Open Database License: anything we republish from it must carry the same licence and credit OpenCorporates. It holds Malaysia (1,309,308 companies), Bahrain (70,576) and Mauritius (168,707), and nothing for Saudi Arabia, Qatar, Kuwait, Oman or Jordan.
- **GLEIF** (the global register of LEIs, Legal Entity Identifiers): free, but it found 1 of 16 real employers from BMET letters, so it can only add an extra line to a check.

## Not recommended

- **CAPTCHA-solving services, or AI browsers that solve CAPTCHAs:** against the registers' terms and the CAPTCHA providers', and a register or CAPTCHA provider can then block our server altogether.
- **Didit, an identity and business-check company (USD 2 a Gulf check):** outside 10 Asia-Pacific markets its data comes from unnamed "commercial registry databases", not the national registers.
- **Credit-report companies (Creditsafe, Dun & Bradstreet, Orbis):** sales quotes only, and credit reports, not live register checks.
- **OpenCorporates paid plans (from £2,250, about USD 2,922, a year):** no Gulf company register beyond Bahrain; for the UAE only the Abu Dhabi and Dubai chambers' member directories (about 2,850 companies).
- **Topograph, a company-data reseller, for Malaysia:** it says it reads SSM e-Search, which has a reCAPTCHA; how it does so is not known, so it is not proposed.
- **Fill Easy, a document-ordering service:** manual extracts priced per order (Kuwait among them), taking hours or days. Staff use at most.

## Budget

**Assumptions:**
- Volume: 100 checks a month in each paid country for the pilot, 500 for scale. Both are our assumptions, not measured demand.
- Exchange rates, open.er-api.com, 8 Dec 2026, rounded: USD 1 = BDT 124.9 = SAR 3.75 = RM 4.16 = MUR 46.7 = EUR 0.920 = GBP 0.770 = ZAR 17.4 = RUB 83.2 = DZD 138.5.
- Saudi checks start from a 700 unified number (SAR 5). Each check from an old CR number would cost SAR 2 more (to confirm). In the 90-day pilot that costs nothing extra: 300 × SAR 7 = SAR 2,100, inside the SAR 10,500 credit. If every check needed it: a full year on Basic costs USD 736 more (USD 552 more if Basic starts after the 90 days), and USD 3,680 more at scale; on prepaid at scale, 500 such checks a month use all of each plan's credit.
- Saudi prices include 15% VAT. Mauritius prices include VAT. Italy and Portugal are shown before VAT. Whether Malaysian service tax applies is unknown.
- Health checks on paid sources cost nothing: they use a free call where one exists (Wathq's status call) and otherwise watch the errors on real checks, with no paid test calls.

**Top 15 first: USD 3,285 (BDT 4.10 lakh).** Saudi Arabia 3,067 + Italy 59 + Portugal 78 + Mauritius 81 = 3,285. With Basic from the start: 1,840 + 59 + 78 + 81 = USD 2,058 (BDT 2.57 lakh). Rest of the Saudi year: 3,285 + 9,200 = USD 12,485 (BDT 15.6 lakh) prepaid, or 3,285 + 1,380 = USD 4,665 (BDT 5.83 lakh) on Basic. At scale: 12,267 + 320 + 391 + 81 = USD 13,059 (BDT 16.3 lakh) a year, or USD 9,992 (BDT 12.5 lakh) with Basic.

**With Malaysia: USD 7,709 (BDT 9.63 lakh).** One year everywhere except Saudi Arabia, which is costed for its first 90 days.
- Saudi Arabia, Wathq: USD 3,067. One 90-day prepaid plan: SAR 10,000 + 15% = SAR 11,500.
- Malaysia, SSM Search: USD 4,424. 1,200 checks × 15.40 = 18,480 points; minus the plan's 1,165 = 17,315 extra points at RM 1 each (to confirm); plus the RM 1,088 plan = RM 18,403.
- Mauritius, MNS Mini 25: USD 81 (MUR 3,800, paid in rupees).
- Italy, OpenAPI: USD 59. (1,200 − 120 free) × €0.05 = €54.
- Portugal, OpenAPI: USD 78. 1,200 × €0.06 = €72.
- UK, Japan, South Korea, OpenCorporates licence, free applications: USD 0.
- Sum: 3,067 + 4,424 + 81 + 59 + 78 = 7,709.
- With Malaysia's flagged cases only: 3,067 + 1,092 + 81 + 59 + 78 = USD 4,377 (BDT 5.47 lakh).

**The rest of the Saudi year (decided later):**
- Prepaid: three more 90-day plans (360 days in all), SAR 34,500 with VAT, USD 9,200. Full-year total 7,709 + 9,200 = USD 16,909 (BDT 21.1 lakh).
- Basic after the 90 days, if still sold (price to confirm): about 900 checks (9 months × 100) × SAR 5 = SAR 4,500, + 15% = SAR 5,175, USD 1,380. Full-year total 7,709 + 1,380 = USD 9,089 (BDT 11.4 lakh).
- Basic from the start, if Wathq confirms it before the first plan is bought: 1,200 checks × SAR 5 = SAR 6,000, + 15% = SAR 6,900, USD 1,840. Full-year total 1,840 + 4,424 + 81 + 59 + 78 = USD 6,482 (BDT 8.10 lakh).

**Scale, per year: USD 35,252 (BDT 44.0 lakh).**
- Saudi Arabia: USD 12,267, four 90-day plans (360 days). Each holds SAR 10,500 of credit, enough for 2,100 checks; 500 a month uses 1,500. With Basic: 6,000 × SAR 5 = SAR 30,000, + 15% = SAR 34,500, USD 9,200.
- Malaysia: USD 22,193. 6,000 × 15.40 = 92,400 points; minus 1,165 = 91,235 extra; plus RM 1,088 = RM 92,323.
- Mauritius: USD 81. Mini 25 still covers 6,000 checks.
- Italy: USD 320. (6,000 − 120) × €0.05 = €294.
- Portugal: USD 391. 6,000 × €0.06 = €360.
- Sum: 12,267 + 22,193 + 81 + 320 + 391 = 35,252. With Saudi Basic: 32,185.

**Not included:**
- Partner fees in Saudi Arabia and South Korea (not yet known); staff time; bank and card fees.
- Prices still unknown: InfoCamere (Italy), SSM's own API and MyData SSM (Malaysia), Malaysian service tax, MNS's price if paid in dollars, Italian and Portuguese VAT.
- Russia's bulk subscription, RUB 150,000 (USD 1,803) a year, only after a sanctions decision.
- Portugal's certidão permanente, €25 (USD 27) for each record bought.
- South Africa, USD 69 a year if needed.

## Rules for every paid or agreed source

- Written permission to show results to workers, before the source is switched on.
- Terms read, reviewed by BRAC's lawyers where BRAC signs or pays, and recorded in the source's file, as for every free register.
- A plan is paid for only once its written permission has arrived and the source is ready to switch on, because paid plans start running from the day of payment and MNS's charges are non-refundable. MNS and SSM Search open their APIs only after payment, so they are built right after it.
- Only company data is sent: never the worker's name, passport or phone.
- No personal data kept from results: owners, officers and shareholders are dropped.
- Each source has a health check that costs nothing, and a monthly spending cap set by BRAC's signatory (by default, the budgeted amount).
- A partner's account is used only where the provider has agreed in writing, under a written agreement with BRAC. BRAC pays the vendor directly.
- No CAPTCHA is solved or bypassed, by us or by anyone we pay.

## Timeline

0. **Now, before approval (our own tests, no cost):** one WhatsApp check each for the Maldives, the UK and Japan (done 11 Dec through the live chat: all three found; the Maldives register answers our server), and the eight screenshot countries (done 12 Dec on WhatsApp from Dhaka: all read, but the bot judges the first row of a result list, so it named the wrong company in Italy, Mauritius and Bahrain; fixes listed in `LOG.md`, 12 Dec). Test from our server: Dubai Pulse (done 12 Dec: the website doesn't open from our server; the API server answers but needs a key).
1. **Week 1 after approval:**
   - Top 15 first. Send: draft 1 (Qatar). Update, then send: draft 2 (Wathq: new questions), draft 6 (MNS: address and questions). Write and send: The KYB and Lean Technologies (Saudi Arabia), Iraq, OpenAPI, InfoCamere.
   - The rest, which cost nothing but time. Apply: Companies House key, OpenCorporates licence; the NTA Web-API ID once someone who reads Japanese is found. Phone the NTS data office (South Korea; no email known). Write and send: Oman, Bahrain. If Malaysia is chosen: update and send draft 7 (SSM e-Info: contact form, API name), and write to Infomina and MyData SSM.
   - Ask BRAC's lawyers to review the Wathq, OpenAPI and MNS terms (and Infomina's, if Malaysia is chosen), and to advise on Russia.
2. **Weeks 2–4:** send draft 3 (Maldives); the 11 Dec test showed the register answers our server, so it goes as drafted. Ask someone in the UAE to open Dubai Pulse's request page and ask for an API key for the licence dataset. BRAC's signatory asks the Kuwait labour wing to approach MOCI. Get answers from Wathq, Infomina, MNS, OpenAPI and the NTS data office; look for the Saudi partner only where the answer allows it (the Korean one later, the same way). Find addresses for drafts 4, 4a, 4b, 5 and 8, and send them.
3. **Month 2:** build what the answers allow, each switched off until its permission arrives: OpenAPI (Italy, Portugal), Companies House (UK), the NTA Web-API (Japan), and Wathq on its 30 free trial queries once an account holder is in place (the trial needs a Wathq account, which needs a Saudi ID or Iqama).
4. **Month 3:** as each written permission arrives, pay for that plan and switch the source on. MNS (Mauritius) and SSM Search (Malaysia) are built only after their approval and purchase, because their APIs open only after payment (SSM Search's only with the PRO PLUS plan). The NTS API (Korea) is built once a partner holds the key.
5. **After the Saudi 90 days:** report use, cost and replies to management, with the Saudi full-year choice.
6. **When a country's volume justifies it:** the applications under "Other countries with a paid or permission route".

## Decisions needed

1. Approve up to USD 3,285 (BDT 4.10 lakh) for the paid sources in the top 15 destinations: Saudi Arabia (first 90 days), Italy, Portugal and Mauritius. If Wathq confirms Basic first, Basic is bought instead (USD 2,058 for a full year of all four); otherwise the rest of the Saudi year comes back for decision. If no Saudi account is possible, the Saudi money is not spent.
2. Malaysia: every check automatic (USD 4,424 a year), flagged cases only (USD 1,092), or wait until recruitment volume returns?
3. Who at BRAC signs agreements, holds accounts and approves payments?
4. Approve looking for a partner in Saudi Arabia to hold a Wathq account, only after Wathq agrees in writing. Does BRAC have contacts there?
5. May we send the requests in BRAC's name?
6. Legal review of the terms of Wathq, OpenAPI and MNS (and SSM Search's, if Malaysia is chosen) and of the Saudi partner agreement, and a way to pay in Mauritian rupees and by Saudi bank transfer or SADAD.
7. Russia: may the bot query Russia's tax-service register automatically, and may BRAC ever pay the Russian treasury? And confirm or reverse the Belarus go-ahead.
