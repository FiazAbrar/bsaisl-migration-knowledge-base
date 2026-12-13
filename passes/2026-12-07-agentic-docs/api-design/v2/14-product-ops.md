# Document Verification API as a product: callers, packaging, abuse, operations, test mode

Scope: the two tools in `00-brief.md` (`check_visa`, `check_company`), run as a standalone API that BRAC IT keeps after handover. Owner decisions stand (Browser Use including CAPTCHA sites, person's step only for national-ID logins, numbers may reach an AI provider but are never stored or logged, AI reasoning trusted).

Marks: **[read]** = I read the page on 7 Dec 2026. **[snippet]** = search-result summary only. **[est]** = my estimate, not measured. No Browser Use call has been made from this project, so every cost figure is a vendor price or an estimate.

## 1. Who would call it

| Caller | What they would send | What they need that our bot doesn't | Risk they bring |
|---|---|---|---|
| Our chat bot | one person's visa or employer, often a photo | nothing new; in-process call | low |
| BRAC's own migration staff, NGO caseworkers (OKUP, WARBE, IOM/ILO-funded projects) | the same, typed by a caseworker | a plain web form or their own bot; Bangla-friendly `found` text is the caller's job | low; keys held by organisations |
| Banks and PKB (Probashi Kallyan Bank, the state bank for migrant loans) | visa of a loan applicant | a record they can keep for the loan file, a stable answer, volume | conflicts with "no stored results, no shareable output" |
| Recruiting agencies | many visas a day, their own companies | bulk, speed | highest abuse risk: "BRAC checked" as a sales tool |
| BMET/OEP (the government's emigration bureau and its online platform) | not a likely caller | they have embassy labour wings and the Ami Probashi line | n/a; more a data partner later |
| Remittance apps, fintechs, journalists | agency and employer lookups | company history, bulk | low value (commercial vendors cover company checks); scraping risk |

Evidence for the demand:
- PKB already checks the visa itself before a migration loan, "within three working days", and confirms by SMS or phone (2023-era interview) **[snippet]** (https://risingbd.com/english/interview/news/17662). A bank caller would replace a manual step, but it needs a durable record, which section 3 forbids. So banks are a later, separate tier with their own terms, not a pilot caller.
- An op-ed says BMET can check visas for only four or five countries **[snippet]** (https://www.dhakatribune.com/opinion/op-ed/426036/before-the-bags-are-packed). Ami Probashi runs a phone check (16768) for Oman, Qatar and Saudi Arabia: an agent takes the visa details and the person gets an SMS saying valid or invalid, for a "nominal service fee"; reported 11 Jan 2026 **[read]** (https://digibanglatech.news/163636). So for those three countries a human route already exists, and our `could_not_check` and `not_found` text can name it.
- OKUP's study of "free visa" losses (Tk 30,000 crore in 2022) shows the NGOs work this problem **[snippet]** (https://www.tbsnews.net/node/1264361). I found no NGO visa-check helpdesk.

**Design for first:** our bot, then two or three named pilot organisations with caseworkers (BRAC's migration programme and one or two NGOs). Their calls look like the bot's: one person, one visa or one company, low volume, a human in the loop. Everything else waits until the pilot shows the tools hold up. Recruiting agencies get no keys in the pilot.

## 2. Precedents for packaging

| Vendor | Test mode | Pricing | Limits and keys |
|---|---|---|---|
| Middesk (US business verification) | Separate sandbox base URL and key; "you cannot use a production key with a sandbox URL". Sandbox results are fake even for real input. Trigger values give fixed outcomes: name "Unregistered Business" → no filings; TIN 123456789 → not found; TIN 110000099 → name mismatch; "J Doe" → unverified person. No trigger → everything passes **[read]** (https://docs.middesk.com/environments) | sales-led, not published **[snippet]** | shared per-account sandbox rate limit **[read]** |
| Kyckr (live company registers) | Free sandbox at `test-api.kyckr.com/v2`; any name search returns the country's fixed company set; documents are blank PDFs; "response times aren't representative" **[read]** (https://developer.kyckr.com/documentation/features/test-the-api-v2.md) | not published; per-credit plus monthly fee per a competitor **[snippet]** | production keys via a demo request **[read]** |
| OpenCorporates | none described | free for open-data projects under share-alike; paid accounts lift share-alike **[read]** | token required; default 200 calls a month, 50 a day; `GET /account_status` shows plan and remaining calls; over limit returns 403 **[read]** (https://api.opencorporates.com/documentation/API-Reference) |
| Persona (identity verification) | sandbox has no charges, "real verifications are not performed", a toggle forces pass or fail **[read]** (https://docs.withpersona.com/docs/environments); fixed names trigger watchlist hits **[snippet]** | production enabled after a pricing call **[read]** | 300 requests a minute per environment, 429 over it, `Quota-Remaining` header **[snippet]** (https://docs.withpersona.com/rate-limiting) |
| Global Database | not found | credits per call, varying by endpoint; demo-led **[snippet]** (https://www.globaldatabase.com/api) | not found |

What to copy:
- **Separate test keys, fixed trigger values, no real searches in test mode** (Middesk, Persona). Section 5.
- **A usage endpoint** like OpenCorporates' `account_status`: `GET /v1/usage` returns the key's plan, today's and this month's calls, and what's left.
- **Free for public-interest callers, invite-only keys** (OpenCorporates' open-data tier, Kyckr's and Persona's sales-gated production). No self-service signup.
- **No price list in the pilot.** BRAC IT pays and sets a monthly cap. Cost recovery per check only if a bank tier appears.
- No vendor I checked publishes a status page I could find. We publish per-source health at `GET /v1/sources` anyway, because our sources fail far more often than theirs.

## 3. Abuse of this two-tool product, and controls

**Forgers using `check_visa` as an oracle.** With no judgement in the product, a result only repeats what the official site shows to anyone holding the number. The remaining risks are enumeration (trying number ranges to find live visas to sell or to build fake papers around) and tuning ("which spelling makes it match?").
- Each request takes one identifier, never a list or range.
- Per key, count `not_found` results. Three in a row with near-identical numbers, or more than 20 `not_found` in a day, pauses the key's `check_visa` and alerts us.
- Same identifier twice within 24 h from any key returns the first answer (see caching below), so retrying gains nothing.
- `found` holds only fields the official page displays. No hints on which field failed to match beyond what the page says.

**Brokers screenshotting results as "BRAC verified".**
- Banned words in every text field, enforced by an output check: verified, valid, genuine, authentic, approved, safe, BRAC. Results say "the official record at <site> shows…" and "this does not show…".
- No result URLs, no PDFs, no signed result objects, no badge. `GET /checks/{id}` only with the creating key, gone after 24 h.
- Every result carries `does_not_show` ("a visa on record does not prove the job, the employer's promises or the fee") and `check_yourself` (the official page or office to check with).
- Product name: "Document Verification API" invites "verified". Use it only in developer docs; never put it or BRAC's name in a result. Owner call whether to rename.
- Terms: presenting a result as certification by anyone ends the key.

**Scraping our results.** Only one identifier per call, quotas per key, no list endpoints. Company results are public register data anyway; the scraping harm is mainly load on official sites.

**Load on official sites from Browser Use.**
- Per-site ceiling in code: at most 2 concurrent sessions and a daily cap (start at 200) per site, across all keys. Over the cap: `could_not_check: site_busy`, not a queue that grows.
- Company results cached (existing rules: found 24 h, clean miss 1 h, failures never), shared across keys and the bot.
- Canaries count against the cap and run off-peak.
- `src/verify/sources.ts` only enables registers whose "terms reviewed, automation allowed" flag is set. CAPTCHA sites will fail that test by definition. The owner decided to use them; record that per site in the catalog (`automation: "owner_approved_captcha"`) so the decision is visible to BRAC IT, not silent. Browserbase's docs say to use CAPTCHA solving only where site owners authorise it **[snippet]** (via `../04-architecture.md`).

**Caching passport-keyed queries.** `../04-architecture.md` says never cache them; `../02-adversarial.md` wants a 7-day cache against rerolls. Decision: no visa result is written to disk. For dedupe and probing detection, keep an HMAC of the identifier in process memory for 24 h, with a key that is generated at start-up and discarded daily, so nothing recoverable outlives the day. **Owner to confirm** this fits "never stored".

**Who gets keys.**
- `dva_live_` keys: issued by BRAC IT to named organisations after a short form (organisation, purpose, contact, expected volume, how results are shown to people). Default quota 50 checks a day, 10 a minute, at most 5 browser searches a minute.
- `dva_test_` keys: anyone in a pilot organisation, no real searches, generous limits.
- Keys stored as hashes (already so in `verify-api.ts`), revocable at once, one per integration so a leak is contained.

**Audit without personal data.** Per call: time, key id, tool, country, source id, result code, reason code, `how` (api, script, agent, person), duration, cost. Never the identifier, name or page text. Monthly review by BRAC IT: top keys, `not_found` ratios, paused keys.

## 4. Operations

**Monitoring per site.**
- Company registers: the daily `npm run verify:health` already searches each source's known company (`manifest.healthCheck`). Extend it to browser recipes.
- Visa sites: a known-good canary needs a real person's live visa, which is personal data and expires. Run two canaries:
  1. A **not-found canary** with a format-valid made-up number: proves the form loads, the CAPTCHA passes and the page is recognised as "no record". No personal data.
  2. A **found canary** only where a consenting holder gives a live visa (section 5). Held in the secret store, never in the repo, deleted when the visa expires or consent ends.
- A failed canary marks the source `degraded`; its checks return `could_not_check: source_degraded` until a person clears it.
- **Site-change detection:** each recipe asserts its selectors and the "no record" text; store a hash of the result page's structure (tags and ids, no text) per run and alert when it changes. Count script-to-agent fallbacks per recipe per day; any fallback raises a "recipe broken" ticket.

**Cost per check [est].**

| Piece | Per check | Basis |
|---|---|---|
| Browser time | ≈ $0.001 | $0.06 an hour, about 1 min |
| Residential proxy | $0.01-0.03 | $5/GB, 2-5 MB of pages |
| Model reading the result page | $0.01-0.05 | unmeasured |
| Agent fallback | capped at $0.30 | `maxCostUsd` |
| Register API or local list | ≈ $0 | existing |

Typical scripted check $0.02-0.08; worst case $0.40. At 1,000 browser checks a month that is $20-80, plus about $0.07 a paper for the bot's own agent (measured, `../../eval-results.md`).

**Budget caps.** Hard monthly caps at the vendors (Browser Use `maxCostUsd` per run plus a prepaid balance; OpenRouter credit limit), plus our own per-key daily USD cap and a service-wide monthly cap (start at $100). At 80%: alert; at 100%: browser checks return `could_not_check: budget_reached`, register and local checks continue. Payment risk: BRAC IT's card hit its Bangladesh Bank limit on Claude in October, so vendor accounts must be prepaid well ahead and owned by BRAC IT, not a student.

**Uptime.** No SLA. The API aims to answer within its deadlines; individual sources are best effort. Every result has `checked_at`; `/v1/sources` shows each source's state and last good canary.

**Incident handling.**
- Kill switches in config, no deploy needed: per source, per tool, per key, all browser checks.
- Severity 1, wrong answers (a canary returns the wrong state, a result shows another person's record): disable the source at once, check the audit log for affected calls in the window, tell affected key holders by email.
- Severity 2, source down or degraded: automatic via canary; fix the recipe within a week or mark the source `not_supported`.
- Severity 3, cost spike or abuse pattern: pause the key, contact the organisation.
- Suspected leak of personal data: follow the breach rule below.

**Runbook items for BRAC IT.**
1. Deploy, restart, backups (`docker-compose.yml`; no personal data in the database).
2. Secrets (OpenRouter, Browser Use, database, webhooks, canary identifiers) and how to rotate each.
3. Vendor accounts: owner, billing, ZDR on both and how to confirm it.
4. Issuing, limiting and revoking keys; onboarding form; terms.
5. Reading the daily canary report; disabling and re-enabling a source.
6. Fixing a recipe (`src/browser/recipes/<id>.ts`), recording a fixture, adding a country.
7. Budget alerts at 80% and 100%; incident steps with named contacts.
8. Quarterly: site terms, BMET licence-list freshness, vendor retention terms.

**Privacy.**
- Request bodies and tool arguments never logged; errors scrubbed before the tracker (`maskPersonal`).
- OpenRouter: account-wide ZDR plus `provider.zdr: true` per request. Docs say the request flag works as an OR with the account setting **[snippet]** (https://openrouter.ai/docs/guides/features/zdr). OpenRouter removed 125 endpoints from ZDR eligibility in one incident **[snippet]** (https://openrouter.ai/blog/announcements/data-processing-incidents-on-inference-providers/), so the runbook checks the routed provider monthly.
- Browser Use: ZDR on (self-serve, permanent for the project; recordings and session history off; results kept about 15 minutes), `record: false`, field values as `secretBindings` so the browser model doesn't see them (via `../04-architecture.md`, vendor docs read there).
- Screenshots from the person's step: read, then deleted when the call ends.

**Bangladesh law, high level.** The Personal Data Protection Ordinance 2025 was gazetted in November 2025 **[snippet]** (https://en.prothomalo.com/bangladesh/government/teeopu4dfv). It needs explicit, informed consent with exceptions, purpose limits and retention only as long as needed; cross-border transfer only where protection is "equivalent"; prompt breach reporting to the data governance authority; some sections start 18 months after gazette **[read]** (https://www.thedailystar.net/tech-startup/news/bangladeshs-personal-data-protection-ordinance-2025-key-takeaways-4015401). An amendment gazetted 5 Feb 2026 replaced officer jail terms with fines up to 5% of turnover and eased localisation to mainly banking and health **[read]** (https://www.tbsnews.net/node/1416106). Not checked: whether the new parliament ratified the ordinances. What it means for us: passport numbers go to US vendors (OpenRouter, Browser Use), which is a cross-border transfer; the caller collects consent from the person, so the terms require callers to tell the person their number is searched on the official site through a foreign service; we keep nothing beyond the day. BRAC's legal team should confirm before banks or government join.

## 5. Test mode and the eval set

**Test mode.** Base URL `/v1` with a `dva_test_` key; same schemas, no browser, no model, no cost. Fixed trigger values (Middesk style), in country `zz` or any real country:

| Input | Result |
|---|---|
| visa `TEST-FOUND-1` | found: work visa, occupation "Electrician", sponsor "Test Trading Co", valid to a date 1 year ahead |
| visa `TEST-NOTFOUND` | not_found with `could_mean` |
| visa `TEST-EXPIRED` | found, status expired |
| visa `TEST-MISMATCH` | found, name on record differs from input |
| visa `TEST-LOGIN` | `input_required` with a person step; any PNG answers it with `TEST-FOUND-1`'s record |
| visa `TEST-DOWN`, `TEST-CAPTCHA`, `TEST-SLOW` | could_not_check with `site_down`, `captcha_failed`; `TEST-SLOW` returns 202 and finishes after 30 s |
| company `Test Active Ltd` / `Test Struck Off Ltd` / `Test Unknown Ltd` | active / inactive / not_found |
| agency `RL-0000` / `RL-9999` | licensed / licence cancelled |
| anything else | not_found, so nobody mistakes test mode for a real search |

Test mode also exercises quotas (`TEST-QUOTA` returns 429) and webhooks.

**Eval set.** Stored in `evals/tools/` as case id, tool, country, expected result and reason code. Identifiers of real people are not in the repo; the case points to a secret-store entry.
- **Companies, genuine:** one active and one struck-off company per register, taken from the register itself (public, no consent needed); BMET-listed agencies, some with cancelled licences (BMET's published lists).
- **Companies, fake:** invented names close to real ones (one letter off, "Ltd" vs "LLC"), and real names in the wrong country.
- **Visas, fake:** format-valid made-up numbers per country (expect `not_found`); badly formatted numbers (expect `input_invalid`, no search run).
- **Visas, genuine:** only from consenting holders. Rafid, a recruiting-agency contact, may send real papers: ask for written consent from each worker, take only the fields the tool needs, keep them in the secret store, delete when the visa expires. Also ask team members' families with current visas.
- **Visa papers known to be forged:** from NGO case files or news examples with numbers already published; never invent a forged document.
- **Scoring:** for each case, result and reason code right or wrong; separate counts for false `found` (worst) and false `not_found`; cost and time per recipe. Run weekly on genuine cases (they cost money and load sites) and in CI on recorded HTML fixtures only.

## Open for the owner

1. In-memory daily HMAC of visa identifiers for dedupe and probing detection: fits "never stored"?
2. Rename the product so results can't be read as "verified"?
3. Banks and PKB as a later tier, given they need a stored record.
