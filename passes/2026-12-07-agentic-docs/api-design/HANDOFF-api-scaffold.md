# Migration records check API: brief for scaffolding

State as of 7 Dec 2026. Self-contained: you don't need any other file to start.

## 1. Context

The Migration Pathway Navigator is a WhatsApp and web chat bot for Bangladeshis who want to work abroad (BRAC IT's student AI lab, BSAISL). It answers from a cited knowledge base of country guides: visas, fees, scams, how each paper comes about. One of its jobs is checking a person's papers: is this visa real, is this employer real, is this recruiting agency licensed, and what should the person watch out for.

**The goal of this API is to make our own bot really good at that.** Other organisations' agents may call it later; that is secondary.

Code: GitHub `FiazAbrar/bsaisl-migration-knowledge-base` (public), folder `navigator-bot/`. TypeScript (Node, `erasableSyntaxOnly`), Hono, Vercel AI SDK v7 (`ai`), `@openrouter/ai-sdk-provider`, Claude Sonnet 5.5 as the bot's model, PGlite or Postgres, Vitest, Biome. Work goes on a branch with a pull request; nothing is merged or pushed to `main` without Abrar's OK.

## 2. What exists today, and what's wrong with it

Existing modules (keep and reuse the data and register code):
- `src/verify/`: company registers. 11 countries searched automatically (fr, sg, cy, mv, kh, by, ro, rs, mn, bn, jo); others "guided" (a person searches) or fallback. `catalog.ts`, `access.ts` (barriers per country: CAPTCHA, login, geo-block), `core/match.ts` (name matching, tested thresholds), `core/cache.ts` (found 24 h, clean miss 1 h, failures never cached).
- `src/visa/`: visa checks. Malaysia and Maldives automatic, the rest guided.
- `src/agencies/registry.ts`: BMET's recruiting-agency licence list (about 2,866 agencies, CSV) and BMET permission letters (3,138, CSV).
- `src/web/verify-api.ts`, `src/web/visa-api.ts`: REST endpoints, API keys stored as SHA-256 hashes, per-key limits, RFC 9457 errors, OpenAPI at `/api/v1/openapi.json`.
- `src/ai/check-tools.ts`: the bot's current tools (`check_document_facts`, `check_company`, `check_agency`, `record_risk`).
- `src/docs/evidence.ts`, `src/visa/screenshot.ts`: signed tokens and screenshot reading for the "person searches the official site themselves" step.

What's wrong:
1. Four separate endpoints (`/api/v1/verify`, `/api/v1/document`, `/api/v1/visa/verify`, `/api/v1/visa/screenshot`). `/document` reads a photo but only ever checks the company, never the visa.
2. Fixed flows picked by keywords and message type, and a rule list (`src/docs/assess.ts`) deciding the risk, instead of the AI reasoning.
3. Two separate token systems for the person's step; tokens are not bound to the API key and can be reused for 24 h.
4. Bugs:
   - A register name in another script (Arabic, Cyrillic, Mongolian) is never compared with the typed name, yet the answer says found and active.
   - France and Brunei can call a missing number a red flag; Belarus does on any register error.
   - Downloaded registers report our load date, not the register's own cut-off date.
   - The agency lookup double-counts reposted letters and has no spelling tolerance.
   - The Saudi number pattern can stop a Bangladeshi mobile number from being masked.
   - UK, Japan and Korea are marked automatic with no source behind them.
   - `access.ts` and its notes say the bot never solves CAPTCHAs; that now contradicts the decision below.

## 3. Decisions (7 Dec)

- **The bot does all the reasoning; no AI judge inside the API.** A small test: Sonnet, given check results plus about 2,000 words of the Saudi guide, caught the main risk in every reply (14/14, 14/14, 12/12 across three setups), with or without a separate AI judgement added. A judge helped only a cheap model (GPT nano: 2/6 without, 6/6 with), which isn't our bot. Research also found a second AI loses context at the handoff, doubles maintenance, and adds an injection surface.
- **The bot's real weakness is not reading the right knowledge.** In test runs it opened the scams guide in 1 of 10 cases and the agencies guide in 0 of 10. About half of the 42 scam patterns in the guides show in no official record at all. So results bring the relevant knowledge with them.
- **Each result = the official record + the context to reason about it.** Code picks the context; no AI writes it.
- **Typed input fields, not free text.** The bot has already read the paper.
- **Browser Use** (cloud browsers with CAPTCHA solving and country proxies) for official sites with CAPTCHAs, through our own fixed Playwright script per site. Its free-roaming agent only as a fallback when a script breaks, with a cost cap. A person's own search only where a national-ID login blocks everything.
- **Passport and visa numbers** are used for the search only: never logged, never cached, masked in anything stored.
- **Trust the bot's judgement** (no rule floor), and give it good context.

## 4. The tools

Split by who issued the record:

| Tool | Record | Issuer |
|---|---|---|
| `check_visa` | visa, work permit, calling visa, IPA, e-visa | the destination government |
| `check_employer` | the company in its country's register | the destination's company register; refuses `country: "bd"` with an error pointing to `check_agency` |
| `check_agency` | recruiting licence, BMET permission letters, our cited press file | BMET (Bangladesh) and our knowledge base |
| `get_check` | the state of a slow check; takes the person's screenshot for a person's step | — |

Offered in-process to the bot (as AI SDK tools) and over REST; an MCP endpoint later. Tool names use underscores (Claude's API rejects dots). All read-only.

## 5. Inputs

```
check_visa      country + the fields that country's official check needs (table in section 9)
check_employer  country (not "bd"), registration_number? and/or name?, name_local?
check_agency    licence_number? (e.g. "RL 579" → normalised "RL0579") and/or name?

all three       compare_with?    what the paper or the person says, to compare with the record:
                                 visa: type, occupation, sponsor name/number, valid_until
                                 employer: name, number
                                 agency: name, country, employer
                idempotency_key?
                wait_seconds?    default 20, max 25

get_check       check_id, screenshot (bytes, from the bot's own code; never a URL)
```

Missing or malformed fields return `needs_input` naming exactly what's missing, before any search runs. Errors are written so a model fixes its call in one try.

## 6. The result (one shape for all tools)

```json
{
  "check_id": "chk_…",
  "status": "completed",               // working | needs_input | needs_person | completed | failed
  "outcome": "found",                  // found | not_found | ambiguous | could_not_check

  "searched_for": { "source": "Saudi visa tracker (ksavisa.sa)", "identifier": "40********91" },
  "record": {                          // as the source shows it: normalised + the source's own words
    "status": "issued_valid", "status_raw": "Approved",
    "type": "visit", "type_raw": "Business Visit",
    "sponsor_name": "…", "sponsor_kind": "person",     // person | company | not_available
    "occupation": "not_available", "valid_until": "not_available"
  },
  "match": "exact",                    // exact | close | different | not_comparable (other script) | not_given
  "comparison": [                      // only when compare_with was sent
    { "field": "type", "paper": "work visa", "record": "Business Visit", "result": "different" }
  ],

  "means": "Saudi Arabia's foreign ministry shows a visa with this number as approved.",
  "does_not_show": ["that a real job exists: bought 'free visas' show as genuine", "that the type allows work"],
  "could_mean": null,                  // for not_found: "not issued, wrong details, or not filed yet"

  "context": [                         // 2-4 guide excerpts, picked by code, cited
    { "text": "A visit visa does not allow work; offers to convert it after arrival are a known scam.",
      "guide": "saudi-arabia", "section": "visit-visa", "fact_ids": ["…"] }
  ],
  "see": ["saudi-arabia#visit-visa", "dalal-scams#visa-trading"],     // sections the bot can open for more

  "reasons": [{ "code": "visa_type_differs", "text": "…" }],
  "retryable": false, "retry_after_seconds": null,
  "evidence": [{ "publisher": "…", "url": "…", "method": "browser_script",
                 "retrieved_at": "2026-12-07T10:15:00Z", "data_as_of": null }],

  "needs_input": null,                 // { missing: ["passport_number"], why: "…" }
  "person_step": null,                 // { who: "someone with a Qatari ID", page, steps[], expires_at }
  "next": null                         // { tool: "get_check", arguments: { check_id }, after_seconds }
}
```

Rules:
- **Never leave a field empty or missing when the source doesn't give it: write `"not_available"`.** In testing, an empty list of employers in permission letters was read as "BMET has no letter for this employer" in 10 of 40 replies.
- `not_found` only when the search ran, the page was recognised as "no record" and the identifier searched was confirmed on the page. A site down, a failed CAPTCHA or an unknown layout give `could_not_check` with a reason, never `not_found`.
- `failed` only when our service broke; never a finding.
- Text never says verified, valid, genuine, authentic, approved, safe or BRAC. It says what the official source shows.
- Context excerpts come from the knowledge base copy the bot already syncs (every 15 minutes from `main`), selected by country, record type and the trap detected (e.g. person sponsor, visit type, agency RL). Code-selected, cited, the same every time.

`check_employer` adds `company_status`: active | restricted | winding_up | closed | unknown, always with the register's own word beside it.

`check_agency` adds:
```json
"licence":  { "status": "Active", "valid_until": "…", "data_as_of": "2026-10-28" },
"letters":  { "count": 68, "by_country": { "Saudi Arabia": 44 }, "employers": "not_available",
              "data_as_of": "2025-12-10" },
"press":    [{ "date": "2025-09-14", "kind": "charge", "text": "…exactly as the knowledge base records it…",
               "source": { "publisher": "…", "url": "…" } }],
"positive": [{ "text": "…", "source": { … } }],
"press_coverage": "in_file"            // not_in_file = we haven't looked, not "clean"
```
Press `kind`: inquiry | allegation | charge | conviction | suspension | ban. Never paraphrase a press item: "an inquiry, not a charge" must survive. The press file covers about 297 of the most active agencies; for the rest, `press_coverage: "not_in_file"`. Permission letters stop at 10 Dec 2025 (BMET stopped posting) and our CSV has no employer names yet, hence `"not_available"`.

Reason codes (open set):
- found with differences: `visa_type_differs`, `sponsor_differs`, `occupation_differs`, `visa_expired`, `company_inactive`, `company_closed`, `name_differs`, `licence_cancelled`, `licence_expired`, `licence_suspended`.
- not found: `visa_not_found`, `company_not_in_register`, `agency_not_licensed`.
- could not check: `site_down`, `site_busy`, `captcha_failed`, `layout_changed`, `timed_out`, `source_degraded`, `budget_reached`, `no_official_source`, `needs_national_id_login`, `geo_blocked`.

## 7. How a check runs (no AI loop inside)

```
check_visa("sa", {visa_number, passport_number})
  → validate the fields for "sa" ─────────── missing? needs_input, nothing spent
  → pick the source from the catalog: local data / register API / browser recipe / person step
  → browser recipe: our Playwright script on a Browser Use cloud browser
       (exit country per site, allowed domains only, field values as hidden "secretBindings",
        recording off, zero data retention on)
     script broke? → one Browser Use agent run with the recipe's written steps, cost cap ~$0.30, alert
  → accept the page only if it is on the allowed host and shows the identifier searched
  → normalise, compare with compare_with, attach means / does_not_show / context / evidence
```

- AI runs inside only to read the person's screenshot (untrusted, compared with the check it answers) and in the browser fallback. Neither can choose a URL.
- Order: local data and register APIs, then browser, then person step.
- Deadlines: 90 s per browser run, 180 s per check; past it, `could_not_check: timed_out`.
- Per official site: at most 2 parallel sessions and a daily cap (start at 200).
- Browser recipes: `src/browser/recipes/<id>.ts` with `fields` (zod), `proxyCountry`, allowed `hosts`, `run(page, fields)`, `read(page)`, `version`. The tool only accepts recipe ids from the catalog. Adding a site = a recipe file plus catalog data.

## 8. Async, person step, privacy, security

- **Async:** each call waits up to `wait_seconds`; if a browser run is still going, it returns `status: working` with `check_id` and `next`. REST: 200 when done, else 202 with `Location: /v2/checks/{id}` and `Retry-After`. `Idempotency-Key` header: same key and body within 24 h returns the same check.
- **Person step** (national-ID logins only: Saudi Ministry of Commerce company search behind Nafath; Qatar ministry register; Abu Dhabi and UAE federal behind UAE PASS): `status: needs_person` with `who`, the official page and steps. The screenshot comes back through `get_check(check_id, screenshot)` within 7 days. `check_id` is bound to the API key, single use for the screenshot. Stored for those 7 days: the register, the name or company number searched, visa identifiers masked to the last 4, the status. Nothing else.
- **Privacy:** request bodies and tool arguments never logged. Logs: time, key, tool, country, source, outcome, reason code, method, duration, cost. Company and agency results cached as today and shared; nothing keyed by passport or visa numbers cached. Results deleted after 24 h (7 days for a person's step). OpenRouter with zero data retention; Browser Use with zero data retention and recording off.
- **Security:**
  - The bot sends screenshot bytes, never a URL (a planted paper could otherwise make the bot send a passport number to an attacker's server).
  - The passport number never goes into the browser fallback agent's prompt; only as a hidden value.
  - Paper text never reaches a tool that can browse.
  - Every link or phone number in a bot reply must come from the knowledge base or a tool result (code check).
  - Paper text is kept out of the bot's profile memory.

## 9. Per-country inputs (from research on 7 Dec; pages read, no live search submitted)

Visa checks, Gulf:

| Country | Route | Required | Alternatives | Barrier |
|---|---|---|---|---|
| sa | ksavisa.sa tracker | visa number (10 digits) or application number + worker's passport number | sponsor's national ID / iqama / CR instead of passport | image CAPTCHA. Shows status (Approved / In Progress / Rejected), visa type, sponsor name and ID; occupation and validity only on the visa PDF |
| sa | HRSD inquiry (in Saudi) | iqama or border number | passport + nationality | |
| qa | MOI Visa Inquiry | visa number or passport number + nationality | application number + (sponsor QID or application date) | image CAPTCHA (audio option) |
| ae Dubai | GDRFA | file number + nationality + DOB | passport + nationality + year of birth | reCAPTCHA v2 |
| ae others | ICP | file/unified number + nationality + DOB | passport + passport expiry + nationality | Cloudflare Turnstile |
| ae | MOHRE | job-offer transaction number + establishment number | work permit number | timed out from Bangladesh; likely needs a UAE exit IP |
| kw | none confirmed for work visas | | | |
| om | ROP eVisa | application number + passport + nationality | | BotDetect CAPTCHA; employment visas show only in the sponsor's account |
| bh | LMRA (not in our catalog yet) | CPR, or passport + nationality | | invisible reCAPTCHA v3 |

Visa checks, elsewhere:

| Country | Route | Required | Shows employer? | Barrier |
|---|---|---|---|---|
| my | MyIMMs worker application status | employer company number + application number | no | none |
| my (after arrival) | ePass check | ePass number + passport + nationality | no | slider CAPTCHA |
| sg | MOM work pass enquiry | FIN, or passport + DOB (+ WP application date for salary) | yes, plus occupation and salary | invisible reCAPTCHA Enterprise; hides records older than 6 months |
| mv | Xpat work permit verify | permit number (WP + 8 digits) + first name or passport | yes | none |
| mv (after arrival) | Immigration visa status (new) | nationality + passport + DOB | sponsor | Cloudflare |
| jo | MOI Visas Search | application number, or passport + DOB | not confirmed | image CAPTCHA; Jordan's sites don't answer from Bangladesh, needs a proxy |
| kr | Korea Visa Portal (new) | passport / application / receipt number + English name + DOB | yes (inviting company) | none found |
| ro | MAE visa sticker check | sticker number (ROU + 9 digits) + passport | no (yes/no) | none; backend failing on 7 Dec |
| rs | e-visa check | passport + visa serial number | no | reCAPTCHA v3 |
| kg | e-Visa status | 8-character reference | no | image CAPTCHA |
| kh | e-Visa | reference number + email | no | JS challenge |
| fj | ImmiHub permit verification | permit number + passport | no | none |
| it, jp, hr, bn, mu | no public check before travel | | | |

Normalised visa `status`: `submitted`, `in_process`, `approved_pending_issue`, `issued_valid`, `used`, `deferred`, `rejected`, `cancelled`, `expired`, `invalid`, `not_found`, `unknown` (site down, blocked, CAPTCHA failed, layout not recognised; never "valid"). Always keep `status_raw`, the page's own words (e.g. "LULUS", "Valid To Use", "Ready To Print", "مقبول").

What a found visa never proves: that a real job exists (a bought "free visa" shows as genuine on every official check); that the employer, wage or job match the promise unless compared; that the visa belongs to this person unless searched with their own passport; that the type allows work; that the agency is licensed or the fee legal. `not_found` doesn't prove a fake either: wrong details, a file not yet filed (Saudi before the agency attaches the passport) or the wrong emirate give the same answer.

Company registers:
- Automatic today: France, Singapore, Cyprus, Maldives, Cambodia, Belarus, Romania, Serbia, Mongolia, Brunei, Jordan.
- Could become automatic with Browser Use (CAPTCHA only): Kuwait, Oman, Malaysia (by number), Italy, Dubai mainland (proxy), Saudi ZATCA VAT check (VAT status only), Mauritius, Laos, Russia, Portugal (proxy). Bahrain needs no CAPTCHA work.
- Person step (login): Saudi Ministry of Commerce (Nafath), Qatar ministry register (Tawtheeq), Abu Dhabi Tahaqaq and the UAE federal register (UAE PASS).
- New lead: Qatar's ministry "Business Map" (businessmap.moci.gov.qa) opened from Bangladesh without login and holds CR number, licence status and expiry. Untested; if it searches, Qatar companies stop needing a person.
- `company_status` mapping examples: Singapore "Live Company" → active, "Struck Off" → closed; Jordan قائمة → active, تحت التصفية → winding_up, مشطوبة → closed; Romania INACTIV → restricted, RADIAT → closed; Bangladesh OEP licence "Suspended"/"Server Locked"/"Expired" → restricted, "Cancelled" → closed.
- Name match: keep the existing `core/match.ts` bands. `not_comparable` when the register's name is in another script with no Latin name. A name search counts as found only with exactly one exact match; otherwise `ambiguous` with up to 5 candidates.

Bangladesh agencies: the OEP agency page (oep.gov.bd) returns all agencies in one request; refresh from it and check the row count against the page's own total (one download was cut off silently at 1,970 rows). 92 licence statuses changed and 7 agencies were added in the 40 days to 7 Dec.

## 10. Testing and limits

- No OpenRouter credit until 9 Dec. Until then, offline tests only: mocks and recorded HTML pages for recipes, no live AI calls, no live browser runs.
- Live AI tests stay cheap: about 6 papers, one run each, comparing the bot with "record only" vs "record + context" (about $1). Only after important changes (prompt, model, result shape).
- Per-recipe daily canary: a format-valid made-up number for visa sites (expects `not_found`), a known company for registers. A failing canary marks the source degraded.
- Never commit secrets; the repo is public. No real people's passport or visa numbers in the repo.

## 11. Build order

1. The three tools on what exists today (11 registers, 2 visa sources, the agency list and press file): shared result shape, `"not_available"` rule, `compare_with`, `needs_input` per country, context excerpts. Wire them into the bot in place of `check_document_facts` / `check_company` / `check_agency`. Fix the bugs in section 2.
2. Check store, `get_check`, async, person step through `get_check`, idempotency, limits.
3. Browser Use trial: exit countries for sa, ae, qa, kw, om, bh, my; which CAPTCHA types pass, site by site.
4. Recipes one site at a time, most-asked first (Saudi visa tracker first), each with a canary and recorded pages; then the agent fallback.
5. REST v2 and MCP for outside callers; retire the v1 routes after a deprecation notice.

## 12. Open decisions (Abrar)

1. Product name: "Document Verification API" promises reading documents and "verified". Suggested: "Official Records Lookup API".
2. Whether an in-memory, daily-discarded HMAC of visa numbers (to spot someone trying number after number) fits "never stored". Matters only for outside callers.
