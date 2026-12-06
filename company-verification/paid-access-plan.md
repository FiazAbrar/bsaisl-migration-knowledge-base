# Employer check: plan and proposal for paid and permission-based access

Draft for BRAC management, 6 Dec 2026. Evidence, prices and sources: `research/paid-access.md` (read 6 Dec 2026). Background: `hard-countries.md`, `automation-research.md`, `email-drafts.md`.

## The ask

- Approve a pilot budget of about **USD 3,000 for the first year**, plus a Saudi partner's fee, if any.
- Approve sending 13 access requests (8 are already drafted in `email-drafts.md`), and 5 free API applications.
- Name one person at BRAC to sign data agreements and hold the vendor accounts.

## Why

- **Free registers are done.** The bot already searches 9 registers itself: Singapore, Maldives, Cambodia, Cyprus, Belarus, France, and now Romania, Serbia and Mongolia.
- **The biggest destinations are not free.** Saudi Arabia, Qatar, Kuwait, the UAE, Oman and Malaysia take most Bangladeshi workers. Their registers need a local ID login, a CAPTCHA a person must type, or a paid contract.
- **Until then, the worker checks by hand.** The bot sends the official page and the steps, and reads the worker's screenshot. That works, but many workers won't do it.
- **We won't get past CAPTCHAs.** Solving a register's CAPTCHA by program, or paying a service to solve it, breaks the register's rules. It can also get our server blocked. Paid or agreed access is the legal route.

## What we recommend

Pay only where an official route exists and is cheap. Ask for free access everywhere else. Keep the worker's self-check as the fallback.

### Saudi Arabia (No. 1 destination)

- **Route:** Wathq, the Ministry of Commerce's own data service.
- **Cost:**
  - Status check: free per call.
  - Status with the company name: SAR 5 per check (falls to SAR 2 at volume).
  - Basic package, billed monthly for what is used. About USD 1,840 a year at 100 checks a month.
  - If Basic is no longer sold: at least SAR 40,000 a year (about USD 12,300), prepaid.
- **Needs:**
  - A partner in Saudi Arabia with a Saudi ID or Iqama to open the account.
  - Wathq's written consent to show results to workers. Its FAQ forbids other use without "express consent".
  - The company's 700 unified number. The old CR number finds only struck-off companies; converting it costs SAR 2.
- **Who:** BRAC finds the partner. We email sales@wathq.sa (draft 2, to be updated).
- **Fallback:** the ZATCA VAT check and the CR certificate's QR code, done by the worker (already live).

### Malaysia (reopening)

- **Route:** SSM Search, run by Infomina and certified by SSM (Malaysia's company register).
- **Cost:** RM 1,088 a year plus RM 15.40 per company profile.
  - Profiles only for employers that look wrong: about USD 1,100 a year.
  - Every check, at 500 a month: about USD 21,500 a year.
- **Needs:** approval from SSM and Infomina, and written permission to show results in the bot. Search is by registration number only.
- **Also ask:** SSM's own "Corporate Integration Data" price (draft 7).
- **Who:** BRAC signs; we send the requests.

### Qatar, Kuwait, UAE, Oman, Bahrain

No paid official route exists. Ask for free data access, and keep the worker's self-check.

- **Qatar:** data agreement with the Ministry of Commerce (draft 1). Its new compliance report needs a Qatari login and the company's consent.
- **Kuwait:** no API. Ask the Ministry of Commerce through the Bangladesh embassy's labour wing. No email address found yet.
- **UAE:** test Dubai Pulse's free licence dataset from our server. If it works, Dubai mainland checks become automatic and free. The federal register needs a UAE Pass login.
- **Oman:** data request to info@tejarah.gov.om.
- **Bahrain:** its search has no CAPTCHA. Ask the ministry for permission (ir@moic.gov.bh), then build it free.

### Smaller destinations: cheap paid routes

- **Mauritius:** MNS's API, from MUR 3,800 a year (about USD 85). Confirm with MNS that this plan covers the company search (draft 6).
- **Italy:** OpenAPI, a private reseller of the official register, €0.05 per check, by VAT number. About €60 a year.
- **Portugal:** staff buy the official company record online for a flagged employer, €25 each. The site blocks Bangladesh, so it needs a connection from abroad.

### Free, but needs approval

The cost is our time. Send these now.

- Jordan (No. 7) and Brunei: their searches have no CAPTCHA and no terms. Ask before switching on.
- UK Companies House API key (we register for it).
- Fiji Registrar: written approval (draft 5).
- Denmark, Greece, New Zealand, Japan, Taiwan: free official APIs after approval.
- OpenCorporates: free licence for NGOs (a contact form).
- **BMET/OEP permission-letter data (draft 8).** This helps every country at once. BMET stopped posting the letters in Dec 2025, and OEP's system needs an agency login.

## Not recommended

- **CAPTCHA-solving services or AI browsers that solve CAPTCHAs.** Against the registers' rules, and fragile.
- **Didit (USD 2 per Gulf check).** Its Gulf data does not come from the national registers.
- **Credit databases** (Creditsafe, Dun & Bradstreet, Orbis): sales quotes only, and not live register checks.
- **OpenCorporates paid plans** (from £2,250 a year): no Saudi, Qatar, Kuwait, Oman or Jordan data.

## Budget

- **Pilot, year 1: about USD 3,000.**
  - Saudi Wathq Basic, about 100 checks a month: USD 1,840.
  - Malaysia, flagged employers only: USD 1,100.
  - Mauritius: USD 85.
  - Italy and Portugal pay per use: under USD 100.
  - Plus the Saudi partner's fee, if any.
- **Scale, if use grows: about USD 45,000–65,000 a year.**
  - Saudi yearly prepaid plan (SAR 100,000 plus VAT): USD 30,700.
  - Malaysia, every check: USD 21,500.
- Not included: staff time.

## Rules for every paid or agreed source

- Written permission to show results to workers, before the source is switched on.
- Terms read and recorded in the source file, as for every free register.
- Only company data is sent: never the worker's name, passport or phone.
- No personal data kept from results (owners, managers, shareholders are dropped).
- Each source has a daily health check and a spending cap.
- The partner's account is held under a written agreement with BRAC.

## Timeline

1. **Week 1:** send the 13 requests and 5 applications. Test Dubai Pulse from our server.
2. **Weeks 2–4:** find the Saudi partner. Ask Wathq about Basic and consent. Get the SSM and Infomina answers.
3. **Month 2:** build Wathq and SSM Search behind a switch, using the 30 free Wathq trial queries for tests.
4. **Month 3:** switch on each source as its written permission arrives.

## Decisions needed

1. Approve the USD 3,000 pilot budget.
2. Who at BRAC signs agreements and holds accounts?
3. Is there a BRAC contact in Saudi Arabia who could hold the Wathq account?
4. May we send the requests in BRAC's name?
