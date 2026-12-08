# Employer check: what each hard country needs

Status on 8 Dec 2026, for Bangladesh's top 20 destinations of 2026 (OEP country-clearance report) plus Malaysia. The API is `POST /api/v1/verify` on the navigator bot. Research behind each line: `automation-research.md` and `research/`.

## Live: the bot searches the register itself

- **Singapore** (No. 2): ACRA open data, data.gov.sg.
- **Maldives** (No. 4): Business Registry search. Switched on 5 Dec; the registry is being told (email 3).
- **Cambodia** (No. 13): Ministry of Commerce search. Switched on 5 Dec; the ministry is being told (email 4).
- **Cyprus** (No. 18): Registrar of Companies search. Its disclaimer sets no limit on reuse.
- **Belarus** (No. 19): the tax ministry's State Register of Payers, by UNP (taxpayer number) only. Switched on 5 Dec after BRAC's go-ahead on sanctions. Its name search is behind a CAPTCHA, so it isn't used: the worker needs the employer's UNP.
- **Serbia** (No. 11): APR's open-data file of companies, loaded into our database monthly and searched there (6 Dec). It leaves out closed companies and sole traders, so a number it doesn't have is "couldn't confirm", never a red flag.
- **Jordan** (No. 7): the Companies Control Department (CCD) search pages, by 9-digit national establishment number or Arabic name (6 Dec; CCD is being told, email 4b). .gov.jo sites time out from Bangladesh, so it can only be tested from the bot's server or GitHub. Sole traders aren't in CCD's register, so a missing number is "couldn't confirm".
- **Mongolia** (No. 20): GASR's open-data file of legal entities, loaded every two weeks (6 Dec). Names are Cyrillic only; the 7-digit register number is the sure search.
- Outside the top 20: **France**, **Romania** (ANAF's taxpayer service, by fiscal code only; 6 Dec), and **Brunei** (the One Common Portal's entity search, by name or RC/P number; switched on 6 Dec, the registry is being told, email 4a).
- **United Kingdom** (8 Dec): the Home Office register of licensed sponsors (workers), a free GOV.UK CSV loaded into our database weekly and searched by name. An employer not on it can't sponsor a work visa; a B rating is a red flag. Companies House (company status) needs a free API key we haven't registered yet.
- **Japan** (8 Dec): the National Tax Agency's corporate-number site, by the 13-digit corporate number only (one public record page per check; terms: Public Data License 1.0). Name search needs the NTA Web-API's free application ID (2 weeks to a month).

Paid and permission-based routes for the rest: `paid-access-plan.md`.

## Close: free data, needs building

- **Fiji** (No. 16)
  - **Blocker:** the terms forbid reuse "without the prior written approval of the Government". The search also needs cookies.
  - **Needs:** written approval (email 5). Cookie support is now built (used by Jordan).
  - **Who:** the Registrar of Companies, then us.

## Hard: a person must check, until the government gives access

The bot answers these with the official page and steps (`needs_your_step`), then **reads the person's screenshot** (built 5 Dec): the person searches the official page and solves any CAPTCHA themselves, sends a screenshot, and the bot checks the website, the status, and that it is the company asked about. No CAPTCHA is touched by us. Since 7 Dec, a Saudi unified or CR number typed in the chat ("Check this Saudi company: 7001234567") is kept for that comparison. Tested on WhatsApp with real screenshots on 7 Dec: Saudi Arabia (ZATCA: same company, wrong company 🚩, Arabic name, error page, Google page) and Kuwait (MOCI: same company, wrong company 🚩 with a court-order warning, by name) and the UAE (Invest in Dubai: same number now asks to check the name, other number 🚩, other name 🚩). All three Gulf hard countries pass.

- **Saudi Arabia** (No. 1)
  - **Blocker:** the Ministry of Commerce search has an image CAPTCHA. The paid Wathq API needs an account holder with a Saudi ID or Iqama and searches by CR number only. BMET letters carry no CR number.
  - **Needs:** a Saudi partner to hold a Wathq account (prepaid plan from SAR 5,000; 30 free trial queries), and a way to get the CR number (ask agencies to give it).
  - **Who:** BRAC, through a Saudi partner. Ask sales@wathq.sa about non-profit access (email 2).
- **Qatar** (No. 3)
  - **Blocker:** the MOCI register needs a Qatari ID login and the company's consent.
  - **Needs:** a data-access agreement with MOCI (email 1).
  - **Who:** MOCI.
- **Kuwait** (No. 5)
  - **Blocker:** a CAPTCHA before every MOCI company search (https://info.ereg.moci.gov.kw/WebPages/COMPANY_SEARCH.aspx, moved there by 7 Dec 2026). Screenshot reading works: tested 7 Dec.
  - **Needs:** data access from MOCI. We have no contact address yet.
  - **Who:** BRAC, through the Bangladesh embassy labour wing in Kuwait.
- **UAE** (No. 6)
  - **Blocker:** the Dubai search has hCaptcha, and the federal register needs a UAE Pass login. Screenshot reading works (tested 7 Dec); the page opens in a browser in Bangladesh. One licence number can belong to several companies (mainland and free zones), so the bot also checks the name. The Abu Dhabi Tahaqaq licence check has no CAPTCHA but needs a session token.
  - **Needs:** permission from Abu Dhabi (TAMM) to use Tahaqaq. That covers Abu Dhabi licences only.
  - **Who:** the Abu Dhabi Department of Economic Development.
- **Italy** (No. 8)
  - **Blocker:** Registro Imprese has invisible reCAPTCHA; only InfoCamere's paid service is open to programs.
  - **Needs:** a decision on paying for it (price unknown). Low volume, so screenshot reading is enough for now.
  - **Who:** BRAC.
- **Portugal** (No. 9)
  - **Blocker:** the public search has reCAPTCHA. The *certidão permanente* (the official company record) opens only with the company's access code.
  - **Needs:** the agency to give the worker the access code. The bot can then guide the worker to open the record.
  - **Who:** the agencies.
- **Laos** (No. 12)
  - **Blocker:** the ministry's data service is for state agencies only. Recruitment of Bangladeshis is suspended to the end of 2026.
  - **Needs:** nothing now; the route is closed.
- **Mauritius** (No. 15)
  - **Blocker:** a Cloudflare Turnstile check on the CBRD search.
  - **Needs:** API access from MNS, which runs the CBRD site and has an "APIMall".
  - **Who:** MNS (email 6).
- **South Korea**
  - **Blocker:** the tax service's status API (data.go.kr) gives keys only to Korean nationals and Korean-registered businesses. The pension service's free workplace file (588,075 rows, 115 MB, name in Korean, only 6 of 10 number digits) is too big for our free database plan.
  - **Now (8 Dec):** screenshot check. The worker checks the business registration number on Hometax (no login) and sends a screenshot; the bot also says EPS jobs go only through BOESL.
  - **Needs:** a Korean partner to hold a data.go.kr key, or a bigger database.
  - **Who:** BRAC.
- **Russia** (No. 17)
  - **Blocker:** the FNS search can show a CAPTCHA, and there are no rules on automated use.
  - **Needs:** a sanctions decision first (as for Belarus), then FNS's position.
  - **Who:** BRAC.
- **Malaysia** (reopening)
  - **Blocker:** SSM e-Search has reCAPTCHA; SSM's data service for programs is paid (price on request).
  - **Needs:** a quote from SSM, and a decision to pay.
  - **Who:** BRAC (email 7).

## No usable register

- **Iraq** (No. 10): the Ministry of Trade search returns nothing. Ask Br@mot.gov.iq whether it works.
- **Lebanon** (No. 14): the commercial-register search returns empty pages, and its terms forbid reuse.
- **Congo** (outside the top 20 in 2026): no public search. ACPCE (infos@acpce.cg) can confirm a registration.

For these, the bot gives the fallback steps: ask for the registration certificate, check the BMET permission letter, and ask the embassy labour wing.

## For every country: BMET permission letters

The strongest check is matching the employer against BMET's permission letter for the job. BMET stopped posting the letters online after 10 Dec 2025. Getting them back, or a data feed, helps every country at once (email 8).
