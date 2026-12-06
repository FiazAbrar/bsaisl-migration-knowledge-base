# Employer check automation: plan

Draft, 2 Dec 2026. Goal: the bot asks the person for what it needs, and automation does the rest: fill the official sites, read the result, and show it in Bangla. First run: the 21 countries in `countries/`.

## 1. Tools: what to use

**Recommendation:** fixed, per-site scripts ("adapters") for every lookup a user waits on. An AI browser agent such as browser-use is for building and repairing those scripts, not for answering users live.

- **browser-use** (open-source Python library; an LLM drives a real browser, with a paid cloud option). Good for exploring a new registry, writing the first version of an adapter, and the monthly "is this site still working" run. Bad for live answers: each lookup takes many LLM steps, so it is slow, costs per step, can misclick, and gives different results on different runs. It also can't and mustn't get past CAPTCHAs.
- **E2B** (cloud sandboxes that start in seconds, paid per use). Useful if we run AI-driven browsing or AI-written code, since it keeps that away from the bot server. Not needed for fixed adapters.
- **Playwright** (scripted browser, same TypeScript stack as the bot). The default for sites that need a browser. Plain HTTP or an official API is used first wherever one works: faster, cheaper and more stable.
- **Where the browser runs:** the bot is on Render's free plan (512 MB), which can't run Chrome reliably. The checker needs its own service: a paid Render/Fly instance (about 1–2 GB) or a hosted-browser service (browser-use cloud, Browserbase, E2B).

## 2. The 21 countries by how far we can automate

> Superseded on 4 Dec 2026 by `automation-research.md`, which covers all 48 countries with live tests. Kept for the record.

**A. Data or official API, no live browser (5):**
- UK: Companies House API (free key) + the sponsor register CSV.
- Japan: corporate-number Web-API or bulk download + the OTIT lists.
- Singapore: ACRA dataset on data.gov.sg.
- South Korea: the NTS status API, by business number only.
- Canada: the federal search + the LMIA employer CSV.

**B. Live lookup, no CAPTCHA (6):**
- Brunei: search in the URL.
- Maldives: search endpoint.
- Cambodia: JavaScript form.
- Kyrgyzstan: needs nearly the full name.
- Italy: name only.
- Greece: has an invisible reCAPTCHA, so it may fail.

**C. Needs a person (CAPTCHA) → guided self-check (4):** Saudi Arabia, Oman, Kuwait, Malaysia (which also needs the SSM number). The bot sends the exact link, the number to type, and what a good result looks like. The person runs it and sends a screenshot back, and the bot reads it. For Saudi Arabia, price the paid Wathq API.

**D. No route from outside → fallback answer (6):**
- UAE: UAE Pass login.
- Qatar: Qatari ID login.
- Jordan: blocked outside Jordan.
- Lebanon: search broken.
- India: login needed.
- US: no national register, and Delaware bans automated searches.

The fallback is the steps in the sheet's "No public search" tab plus the labour-wing contact. Retest Jordan and Kuwait from a Gulf-hosted server; some sites only block foreign connections.

**For every country:** check the employer against the BMET permission letters. We already have about 3,100 letter links in `agencies/activity.csv`. Read each letter once (OCR for scans) into a table of employer name, city, number, agency and date, then search it locally. This is the strongest check we can fully automate.

## 3. How it works end to end

1. **Bot asks.** Destination country, then employer name, registration number (optional), city, and a photo of the BMET letter, visa or job offer (optional). It asks one question at a time, in Bangla.
2. **Bot reads the photo.** A vision model pulls out the employer name, number and city. The bot shows them back ("আমি পড়েছি: …") and asks the person to confirm.
3. **Bot sends a check request** to the checker service: `{country, name, number?, city?}`. It replies "checking…" at once, because lookups take 5–30 seconds.
4. **Checker runs the country's steps:**
   1. registry adapter;
   2. labour list (where one exists);
   3. BMET-letter table;
   4. compare name (loose match), number (exact) and city.
5. **Result:**
   - `found_active`, `found_closed`, `not_found`, `could_not_check` or `needs_your_step`;
   - the candidate companies (name, number, status, address);
   - the official link, the date checked and a screenshot as evidence.
6. **Bot answers in Bangla:**
   - what was checked and what matched or didn't;
   - the official link;
   - what to do next on a red flag.

   It never says "safe" or "real job". If several similar companies come back, it asks which one.

## 4. Build parts

- **checker service** (TypeScript, Docker): one adapter file per country, all with the same input and output; Playwright where needed; queue in the existing Neon Postgres; results cached 7 days; per-site rate limits.
- **data jobs** (scheduled): BMET letter table, UK sponsor CSV (daily), Canada LMIA CSV (quarterly), Singapore and Japan bulk data.
- **bot changes** (in `navigator-bot/`): an "employer check" flow that asks for one detail at a time, photo reading, a call to the checker, Bangla result messages.
- **health checks:** every night each adapter searches the known company from the sheet. If one fails, alert on Sentry and switch that country to `could_not_check` until fixed. Monthly, a browser-use run re-explores broken sites to help repair them.
- **evals:** real BMET-letter employers (8 tested so far), plus fake names, closed companies and misspellings. Track agreement with a manual check.

## 5. Rules (from `note.md`)

- No CAPTCHA solving, no paid CAPTCHA services, no borrowed logins.
- Read each site's terms before automating it, and record the result in the sheet.
- Send only company data to outside sites, never the person's details. Delete photos after use.

## 6. Order of work

1. **Groundwork:** terms check for the 11 A and B sites, decide where the checker runs, agree the request/result format.
2. **BMET letter table:** works for every country with no site risk.
3. **Adapters for the 5 group-A countries,** then the 6 in group B, each with a nightly health check.
4. **Bot flow:** questions, photo reading, Bangla results, evals.
5. **Guided self-check for group C and fallback answers for group D.**
6. **Later:**
   - in-region hosting for blocked sites;
   - paid Saudi access (Wathq);
   - asking BMET or OEP for an API to permission letters;
   - visa-status checks;
   - the 27 other destinations.

## 7. Decisions needed

- Where the checker runs, and the monthly budget (paid Render/Fly instance vs a hosted-browser service).
- Is an AI browser agent allowed for maintenance runs (browser-use, possibly in E2B)?
- Who reviews site terms before an adapter goes live?
- Is the guided self-check (the person types the CAPTCHA, the bot reads their screenshot) acceptable for Saudi Arabia, Oman, Kuwait and Malaysia?
- Should we ask BMET for letter data access or an API?
