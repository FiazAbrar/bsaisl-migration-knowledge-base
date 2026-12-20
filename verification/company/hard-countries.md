# Employer check: what each hard country needs

Status on 8 Dec 2026, for Bangladesh's top 20 destinations of 2026 (OEP country-clearance report) plus Malaysia. The API is `POST /api/v1/verify` on the navigator bot. Research behind each line: `automation-research.md` and `research/`.

## Live: the bot searches the register itself

- **Singapore** (No. 2): ACRA open data, data.gov.sg.
- **Maldives** (No. 4): Business Registry search. Switched on 5 Dec; notice to the registry drafted, not sent (email 3). Its register refuses GitHub's servers (HTTP 403) since 6 Dec, but answers the bot's server: C-0024/1988 found through the live chat on 11 Dec.
- **Cambodia** (No. 13): Ministry of Commerce search. Switched on 5 Dec; notice to the ministry drafted, not sent (email 4: address not found).
- **Cyprus** (No. 18): Registrar of Companies search. Its disclaimer sets no limit on reuse.
- **Belarus** (No. 19): the tax ministry's State Register of Payers, by UNP (taxpayer number) only. Switched on 5 Dec after the team's internal go-ahead on sanctions (to be confirmed by BRAC management with the Russia decision in `paid-access-plan.md`). Its name search is behind a CAPTCHA, so it isn't used: the worker needs the employer's UNP.
- **Serbia** (No. 11): APR's open-data file of companies, loaded into our database monthly and searched there (6 Dec). It leaves out closed companies and sole traders, so a number it doesn't have is "couldn't confirm", never a red flag.
- **Jordan** (No. 7): the Companies Control Department (CCD) search pages, by 9-digit national establishment number or Arabic name (6 Dec; notice to CCD drafted, not sent: email 4b, address not found). .gov.jo sites time out from Bangladesh, so it can only be tested from the bot's server or GitHub. Sole traders aren't in CCD's register, so a missing number is "couldn't confirm".
- **Mongolia** (No. 20): GASR's open-data file of legal entities, loaded every two weeks (6 Dec). Names are Cyrillic only; the 7-digit register number is the sure search.
- Outside the top 20: **France**, **Romania** (ANAF's taxpayer service, by fiscal code only; 6 Dec), and **Brunei** (the One Common Portal's entity search, by name or RC/P number; switched on 6 Dec; notice drafted, not sent: email 4a, address not found).
- **United Kingdom** (8 Dec): the Home Office register of licensed sponsors (workers), a free GOV.UK CSV loaded into our database weekly and searched by name. An employer not on it can't sponsor a work visa; a B rating is a red flag. Companies House (company status) needs a free API key we haven't registered yet. Tested through the live chat on 11 Dec: BRAC Saajan Exchange Limited found (Birmingham, A rating).
- **Japan** (8 Dec): the National Tax Agency's corporate-number site, by the 13-digit corporate number only (one public record page per check; terms: Public Data License 1.0). Name search needs the NTA Web-API's free application ID (2 weeks to a month). Tested through the live chat on 11 Dec: 5010001008846 kept at the number question and found (MUFG Bank, active).

Paid and permission-based routes for the rest: `paid-access-plan.md`.

## Close: built, waiting for permission

- **Fiji** (No. 16)
  - **Blocker:** the terms forbid reuse "without the prior written approval of the Government".
  - **Now:** built and switched off; the chat says it can't check Fiji yet and gives general advice (the web API says an automatic check is being set up).
  - **Needs:** written approval (email 5; address not found).
  - **Who:** the Registrar of Companies, then us.

## Hard: a person must check, until the government gives access

The bot answers these with the official page and steps (`needs_your_step`), then **reads the person's screenshot** (built 5 Dec): the person searches the official page and solves any CAPTCHA themselves, sends a screenshot, and the bot checks the website, the status, and that it is the company asked about. No CAPTCHA is touched by us. Since 7 Dec, a Saudi unified or CR number typed in the chat ("Check this Saudi company: 7001234567") is kept for that comparison. Tested on WhatsApp with real screenshots on 7 Dec: Saudi Arabia (ZATCA: same company, wrong company 🚩, Arabic name, error page, Google page) and Kuwait (MOCI: same company, wrong company 🚩 with a court-order warning, by name) and the UAE (Invest in Dubai: same number now asks to check the name, other number 🚩, other name 🚩). All three Gulf hard countries pass.

- **Saudi Arabia** (No. 1)
  - **Blocker:** the Ministry of Commerce search needs a Nafath login (Saudi ID or Iqama). The paid Wathq API needs an account holder with a Saudi ID or Iqama and searches by number only, never by name: active companies only by the unified number (starts with 700). BMET letters carry no CR or unified number.
  - **Needs:** a Saudi partner to hold a Wathq account (prepaid plan from SAR 5,000; 30 free trial queries), Wathq's consent to show results to workers, and a way to get the unified number (ask agencies to give it). Costs and questions: `paid-access-plan.md`.
  - **Who:** BRAC, through a Saudi partner. Ask sales@wathq.sa (email 2, to be rewritten first: see `paid-access-plan.md`).
- **Qatar** (No. 3)
  - **Blocker:** the MOCI register needs a Qatari ID login and the company's consent.
  - **Needs:** a data-access agreement with MOCI (email 1).
  - **Who:** MOCI.
- **Kuwait** (No. 5)
  - **Blocker:** a CAPTCHA before every MOCI company search (https://info.ereg.moci.gov.kw/WebPages/COMPANY_SEARCH.aspx, moved there by 7 Dec 2026). Screenshot reading works: tested 7 Dec.
  - **Needs:** data access from MOCI. We have no contact address yet.
  - **Who:** BRAC, through the Bangladesh embassy labour wing in Kuwait.
- **UAE** (No. 6)
  - **Blocker:** the Dubai search has hCaptcha, and the federal register needs a UAE Pass login. Screenshot reading works (tested 7 Dec); the page opens in a browser in Bangladesh. One licence number can belong to several companies (mainland and free zones), so the bot also checks the name. Abu Dhabi's Tahaqaq licence check redirected to a UAE PASS login by 5 Dec, so there is no Abu Dhabi route now.
  - **Needs:** for Dubai mainland, an API key from Dubai Pulse. Its API server answers our server (tested 12 Dec); its website, where the key is requested, opens only from the UAE (`paid-access-plan.md`).
  - **Who:** us.
- **Italy** (No. 8)
  - **Blocker:** Registro Imprese has invisible reCAPTCHA. Open to programs only for pay: InfoCamere's service (price unknown) or the reseller OpenAPI (€0.05 a call).
  - **Now:** screenshot check.
  - **Tested on WhatsApp (12 Dec, from Dhaka):** the search opens from Bangladesh. "Fincantieri" lists several companies; the bot judged the first row (Fin.Cantieri S.R.L., Forlì, a different company) and said nothing about the others. The chat never asked for the company's name.
  - **Needs:** a decision on paying (`paid-access-plan.md`).
  - **Who:** BRAC.
- **Portugal** (No. 9)
  - **Blocker:** the public search has reCAPTCHA. The *certidão permanente* (the official company record) opens only with the company's access code.
  - **Needs:** the agency to give the worker the access code. The register site refuses connections from Bangladesh, so someone in Portugal must open the record (`captcha-inventory.md`).
  - **Who:** the agencies, and a contact in Portugal.
- **Laos** (No. 12)
  - **Blocker:** the ministry's data service is for state agencies only. Recruitment of Bangladeshis is suspended to the end of 2026.
  - **Needs:** nothing now; the route is closed.
  - **Tested on WhatsApp (12 Dec, from Dhaka):** NED (ned.moic.gov.la) times out from Bangladesh; eBRS public search works. "Lao Telecom" → Lao Telecommunication Public Company, Active, read right (it was the first row).
- **Mauritius** (No. 15)
  - **Blocker:** a Cloudflare Turnstile check on the CBRD search.
  - **Tested on WhatsApp (12 Dec, from Dhaka):** no check appeared this time. "Mauritius Commercial Bank" lists four entries; the bot judged the first (a business name, P8838, type UNKNOWN), not the bank (C934).
  - **Needs:** API access from MNS, which runs the CBRD site and has an "APIMall".
  - **Who:** MNS (email 6).
- **South Korea**
  - **Blocker:** the tax service's status API (data.go.kr) gives keys only to Korean nationals and Korean-registered businesses. The pension service's free workplace file (588,075 rows, 115 MB, name in Korean, only 6 of 10 number digits) is too big for our free database plan.
  - **Now (8 Dec):** screenshot check. The worker checks the business registration number on Hometax (no login) and sends a screenshot; the bot also says EPS jobs go only through BOESL.
  - **Tested on WhatsApp (12 Dec, from Dhaka):** Hometax loads but its search never answers from Bangladesh. The bot handled the empty page right (asked for a new search). Its eps.go.kr link swallows the Bangla "-এ" and breaks.
  - **Needs:** a Korean partner to hold a data.go.kr key, or a bigger database.
  - **Who:** BRAC.
- **Oman** (no rank)
  - **Blocker:** the register search has an image CAPTCHA; no API or paid plan found.
  - **Now:** screenshot check.
  - **Tested on WhatsApp (12 Dec, from Dhaka):** the search opens from Bangladesh. Status word in Arabic: نشط (active), read right, also with Google Translate on. "Omantel" lists two companies; the bot judged the first. One row was "active" with a licence expiry date already past (25/12/2025), not flagged.
  - **Needs:** a data-sharing agreement with the commerce ministry, MOCIIP (info@tejarah.gov.om).
  - **Who:** us, then BRAC.
- **Bahrain** (no rank)
  - **Blocker:** none technical: the Sijilat search has no CAPTCHA or login, but no permission for programs.
  - **Now:** screenshot check.
  - **Tested on WhatsApp (12 Dec, from Dhaka):** Sijilat opens from Bangladesh. "Batelco" lists CR 11700 with branch numbers -2 (DELETED WITH PAYMENT), -3 (ACTIVE), -4 (DELETED WITH PAYMENT); the bot judged -2 and said high risk for an active company.
  - **Needs:** the Ministry of Industry and Commerce's permission (ir@moic.gov.bh).
  - **Who:** us.
- **Russia** (No. 17)
  - **Blocker:** the FNS search can show a CAPTCHA, and there are no rules on automated use.
  - **Tested on WhatsApp (12 Dec, from Dhaka):** egrul.nalog.ru opens from Bangladesh, no CAPTCHA seen. Sberbank read right (no officer's name copied), but medium risk: the result list prints no status word (a company is active when no closing date shows).
  - **Needs:** a sanctions decision first (as for Belarus), then FNS's position.
  - **Who:** BRAC.
- **Malaysia** (reopening)
  - **Tested on WhatsApp (12 Dec, from Dhaka):** SSM e-Search opens from Bangladesh (reCAPTCHA solved by the person). A phone screenshot of 3813-K (Maybank) was read right; the status word is EXISTING, which the bot didn't count as active (medium risk). A wide desktop screenshot sent through WhatsApp Web was twice not readable.
  - **Blocker:** SSM e-Search has reCAPTCHA. SSM's own data service for programs is paid, price on request. SSM Search (Infomina, certified by SSM) has a published price: RM 1,088 a year, whose 1,165 S-Points cover about 75 profiles at 15.40 each; more points at RM 1 each (to confirm).
  - **Needs:** Infomina's and SSM's written permission, and a decision to pay (`paid-access-plan.md`).
  - **Who:** BRAC (email 7, and an email to Infomina).

## No usable register

- **Iraq** (No. 10): the Ministry of Trade search returns nothing. Ask Br@mot.gov.iq whether a data feed exists.
- **Lebanon** (No. 14): the commercial-register search returns empty pages, and its terms forbid reuse.
- **Congo** (outside the top 20 in 2026): no public search. ACPCE (infos@acpce.cg) can confirm a registration.

For these, the bot gives the fallback steps: ask for the registration certificate, check the BMET permission letter, and ask the embassy labour wing.

## For every country: BMET permission letters

The strongest check is matching the employer against BMET's permission letter for the job. BMET stopped posting the letters online after 10 Dec 2025. Getting them back, or a data feed, helps every country at once (email 8).
