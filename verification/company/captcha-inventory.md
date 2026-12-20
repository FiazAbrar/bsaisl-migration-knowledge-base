# CAPTCHA inventory and how the employer check handles it

Status 8 Dec 2026. The same data is in the bot (`navigator-bot/src/checks/company/access.ts`) and in `GET /api/v1/countries` (field `access`). Evidence for each line: `hard-countries.md` and `research/`.

## The decision

- The bot does not solve, skip or outsource CAPTCHAs. No solving services, no AI solvers, no browser tricks.
- Why:
  - The registers put the CAPTCHA there to keep programs out. Getting past it breaks their terms, and Google's, hCaptcha's and Cloudflare's terms.
  - Company-check firms (OpenCorporates, Kyckr, Dun & Bradstreet) don't do it either. They get registry data through official APIs, bulk data or paid licences.
  - A government registry can block our server's address at any time. The bot would then stop working for every country on that server.
- What works instead:
  - **The person searches, the bot checks the screenshot.** The person opens the official page on their own phone and solves the CAPTCHA themselves. They then send a screenshot of the result. The bot reads it and checks three things: the website, the status, and whether it is the same company they asked about.
  - **Authorized routes, country by country** (listed below). Each one turns a country into one the bot searches by itself.

## The countries

Barrier types:
- **image CAPTCHA:** letters in a picture.
- **AWS WAF CAPTCHA:** a puzzle page.
- **reCAPTCHA (Enterprise):** Google, often invisible.
- **hCaptcha** and **Cloudflare Turnstile.**
- **login:** a national ID login, such as UAE Pass.

The countries:
- **Saudi Arabia** (No. 1)
  - Barriers (5 Dec 2026):
    - the Ministry of Commerce's company search needs a Nafath login (Saudi ID or iqama);
    - ZATCA's VAT check (by the company's unified number, no passport) has Google reCAPTCHA Enterprise;
    - the KSA Visa tracker (after the visa application) has an image CAPTCHA and needs the worker's passport number.
  - The bot guides the person through the ZATCA check and the QR code on the CR certificate before they apply, and the visa tracker after.
  - Authorized route: the Wathq API. It is paid and needs a Saudi account holder (email 2).
- **Qatar** (No. 3)
  - Barrier: a Qatari ID login and the company's consent.
  - Authorized route: a data agreement with MOCI (email 1).
  - The bot gives the person fallback steps only.
- **Kuwait** (No. 5)
  - Barrier: AWS WAF CAPTCHA.
  - Authorized route: data access from MOCI. We have no contact yet.
- **UAE** (No. 6)
  - Barriers: Dubai has hCaptcha, and the federal register needs a UAE Pass login.
  - Abu Dhabi's Tahaqaq check now redirects to a UAE PASS login (5 Dec 2026). The bot no longer sends people there.
  - A look-alike site, tamabudhabi.com, uses the Tahaqaq name. It isn't the government's.
  - Authorized route: none open now for Abu Dhabi; for Dubai mainland, Dubai Pulse's licence data: its API server answers our server but needs a key, and its website (where the key is requested) opens only from the UAE (tested 12 Dec, `paid-access-plan.md`).
- **Italy** (No. 8)
  - Barrier: invisible reCAPTCHA Enterprise.
  - Authorized route: InfoCamere's paid service, or the reseller OpenAPI (`paid-access-plan.md`).
- **Portugal** (No. 9)
  - Barrier: reCAPTCHA.
  - The whole conservatoria.justica.gov.pt site refuses connections from Bangladesh ("The page cannot be displayed"), on home broadband and on 4G (5 Dec 2026). It opens from the US and Portugal.
  - The EU's company search (e-Justice, BRIS) blocks Bangladesh too: "The Amazon CloudFront distribution is configured to block access from your country" (5 Dec 2026).
  - The EU's VIES VAT check opens from Bangladesh (EDP's NIPC 500697256 showed "EDP, S.A." and its address), but its disclaimer rules it out (read 5 Dec 2026):
    - its objective is "to allow persons involved in the intra-Community supply of goods or of services" to confirm VAT numbers; "Any other use … is strictly forbidden";
    - "Any retransmission of the contents of this site, whether for a commercial purpose or otherwise" is "expressly forbidden".
    - So the bot can't use its API, and the bot doesn't send workers there either. It was in the bot's Portugal steps for about an hour on 5 Dec 2026, then removed.
  - Portugal is now fallback-only: someone in Portugal opens the certidão permanente with the company's access code; BMET permission letter.
  - Authorized route: the company's access code for the *certidão permanente*.
- **Laos** (No. 12)
  - Barrier: the terms. Its data service is for state agencies only.
  - Authorized route: none.
- **Mauritius** (No. 15)
  - Barrier: Cloudflare Turnstile.
  - The search moved to onlinesearch.mns.global (5 Dec 2026); the old mns.mu address redirects there.
  - Authorized route: API access from MNS (email 6).
- **Russia** (No. 17)
  - Barriers: an image CAPTCHA at times, and no rules for programs.
  - Authorized route: a sanctions decision, then FNS's position.
- **Malaysia** (reopening)
  - Barrier: reCAPTCHA.
  - Authorized route: SSM's paid data service (email 7).
- **Romania**
  - Barrier: image CAPTCHA.
  - Authorized route: not researched yet (ONRC).
- **Oman**
  - Barrier: image CAPTCHA.
  - Authorized route: no API or paid plan found; a data-sharing agreement with the commerce ministry (`paid-access-plan.md`).
- **Bahrain**
  - Barrier: none technical.
  - Authorized route: the ministry's permission to search Sijilat by program.
- **South Korea**
  - Barrier: the terms of the data portal. Hometax's status check needs no login, but only a person can use it.
  - Authorized route: the tax service's free status API on data.go.kr, whose key only a Korean national or Korean-registered business can hold: a partner in Korea, if the tax service agrees (`paid-access-plan.md`).
- **Belarus** (live, by UNP)
  - Barrier: only its name search has an image CAPTCHA. The bot doesn't use that search.

## How the person-searches flow works

**In the chat (WhatsApp, Telegram):**
1. The person asks for a company check in one of these countries. They either send "check company" and name the country, or send a job offer or contract.
2. The bot sends the official page, the steps, and what a good result looks like. It remembers the company for 24 hours (only the company's country, name and number).
3. The person searches on their own phone and sends a screenshot of the result.
4. The bot replies with three checks:
   - **Website:** ✅ the official register, or 🚩 another site.
   - **Status:** ✅ active, or 🚩 expired, cancelled or struck off.
   - **Same company:** ✅ the same number or name, 🚩 a different one, or ⚠️ a similar name, or names in different alphabets.

**Through the API:**
1. `POST /api/v1/verify` (or `/api/v1/document` with a job offer) answers `needs_your_step`.
   - The answer includes `evidence.token`, which is signed and valid for 24 hours.
2. The caller shows the person the official page.
3. The caller sends the person's screenshot to `POST /api/v1/document` with `evidenceToken`.
   - The answer includes `comparison`: `same_number`, `same_name`, `similar_name`, `different_name`, `different_number`, `not_comparable` or `nothing_shown`.

**Limits:**
- A screenshot can be edited.
  - Where the bot can also search the register itself (Singapore, Maldives, Cambodia, Cyprus, Belarus), it searches again. That catches an edited screenshot.
  - Where it can't search, the reply says a screenshot can be edited.
- The check doesn't prove the job is real. The BMET permission letter still has to match.

## Login check, 5 Dec 2026

After the Saudi Ministry of Commerce search turned out to need a Nafath login, every page the bot sends people to was opened from Bangladesh (the built-in browser, a home connection).
- **Hidden login found:** UAE, Abu Dhabi Tahaqaq (UAE PASS). Taken out of the bot's steps.
- **Moved:** Mauritius, to onlinesearch.mns.global. The bot now accepts screenshots from both addresses.
- **Refused from Bangladesh:** Portugal's certidão permanente page (broadband and 4G) and the EU's e-Justice company search. Portugal is now fallback-only (see Portugal above).
- **Searched with no login, results seen:** Italy (Registro Imprese free search: name, town, activity, "Registrata"), Russia (EGRUL by INN), Bahrain (Sijilat: CR, name, dates, status), Laos (eBRS list), Saudi Arabia (ZATCA VAT check, by Angkon).
- **Page opened with no login, search not tried:** Laos NED, Russia Transparent Business, Qatar QFC (now at eservices.qfc.qa), Mauritius (the search hung in our browser).
- **CAPTCHA before the search, so not seen past it:** Kuwait (AWS WAF), Oman (image), Malaysia (reCAPTCHA), Dubai (hCaptcha). A person needs to run one search on each to rule out a login after the CAPTCHA.
- The countries the bot searches itself (Singapore, Maldives, Jordan, Serbia, Cambodia, Belarus, Mongolia, France, Brunei, Romania, Cyprus, the UK, Japan; Fiji is built but switched off) were not re-tested: the bot's own searches would fail if they needed a login.

## Terms of the pages we send workers to

- **Saudi Arabia, ZATCA VAT check:** the page's disclaimer forbids using the data "for marketing, promotion, data analysis or exploited for selling purposes". A person checking an employer is none of those, and the page is titled "Verify the Current VAT Registration Status of Any Business". The bot only guides; it doesn't search it (reCAPTCHA Enterprise).
- **EU, VIES:** for businesses checking trading partners only; retransmission forbidden. Not used (see Portugal).
