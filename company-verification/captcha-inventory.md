# CAPTCHA inventory and how the employer check handles it

Status 5 Dec 2026. The same data is in the bot (`navigator-bot/src/verify/access.ts`) and in `GET /api/v1/countries` (field `access`). Evidence for each line: `hard-countries.md` and `research/`.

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
  - Abu Dhabi's Tahaqaq check has no CAPTCHA but needs a session token.
  - Authorized route: permission from TAMM.
- **Italy** (No. 8)
  - Barrier: invisible reCAPTCHA Enterprise.
  - Authorized route: InfoCamere's paid service.
- **Portugal** (No. 9)
  - Barrier: reCAPTCHA.
  - Authorized route: the company's access code for the *certidão permanente*.
- **Laos** (No. 12)
  - Barrier: the terms. Its data service is for state agencies only.
  - Authorized route: none.
- **Mauritius** (No. 15)
  - Barrier: Cloudflare Turnstile.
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
  - Authorized route: not researched yet.
- **Bahrain**
  - Barrier: none technical.
  - Authorized route: the ministry's permission to search Sijilat by program.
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
