# Official records lookup API: the design (draft, 7 Dec 2026)

Merges every earlier design document in `api-design/` and `api-design/v2/` and `../research-agent-api.md`. The last section lists each earlier point and what happened to it. The per-country input fields come from `10-visa-gulf.md`, `11-visa-rest.md` and `12-company.md` once those are done.

## 1. What it is

A standalone API that looks up official records about a job abroad and reports what they show. Other developers' AI agents call it as tools (MCP), and their code can call it as REST. Our chat bot is one caller among others.

It does not judge. The caller's agent knows the person and the conversation, so it makes the call; the API gives it facts it can rely on, with what each fact does and doesn't show. There is no AI agent inside the API: no second loop, and nothing a paper's text can steer.

## 2. The tools

Split by who issued the record, because that is how callers ask and each issuer's record means something different.

| Tool | Record | Issuer |
|---|---|---|
| `check_visa` | visa, work permit, calling visa, IPA, e-visa | the destination government |
| `check_employer` | the company in its country's register | the destination's company register |
| `check_agency` | recruiting licence, BMET permission letters, our press file | BMET (Bangladesh) and our knowledge base |
| `get_check` | the state of an earlier check; takes the person's screenshot for a person's step | — |

Rules that keep the choice of tool obvious:
- `check_employer` refuses `country: "bd"` with an error that points to `check_agency`.
- A tool exists only where an official source stands behind it. BMET smart card and emigration clearance get a tool only once a lookup source is confirmed.
- Names use underscores and an optional product prefix (Claude's API rejects dots). All four are read-only: `readOnlyHint: true`, `openWorldHint: true`, `idempotentHint: true`.

## 3. Inputs

Typed fields, not free text. This is the one thing given up from the free-text design, and why: with no model inside, free text would need one to parse it, which brings back the second loop. The caller's model has already read the paper or message freely; fields are where precision matters (one wrong digit is a wrong record). Errors say exactly what is missing, so a model fixes its call in one try.

```
check_visa      country, + the fields that country's official check needs (visa_number, passport_number,
                application_number, employer_number, date_of_birth, ...; listed per country in the description
                and in needs_input)
check_employer  country (not "bd"), registration_number? and/or name?, name_local?
check_agency    licence_number? (RL…) and/or name?

all three       compare_with?   what the paper or the person says, to compare with the record
                                (visa: type, occupation, sponsor name/number, valid_until;
                                 employer: name, number; agency: name, country, employer)
                reply_language? bn | bn-Latn | en   only if message_for_person is wanted
                idempotency_key?
                wait_seconds?   default 20, max 25

get_check       check_id, screenshot_url? | screenshot (REST multipart)
```

`compare_with` answers the strongest objection to a lookup-only design: the scams that matter (a real visa for a different sponsor than the offer letter names, a "work" offer on a visit visa, an agency with no permission letter for that employer) show only when records are compared with the paper. A cheap caller model may not compare. With `compare_with`, code does a field-by-field comparison (normalised names, numbers, dates): `same | different | not_on_record`. That is a comparison, not a verdict.

Files: the caller's model can't put image bytes into a tool call. The only file is the person's screenshot for a person's step: an `https` URL fetched once (MCP and REST), or multipart from the caller's code (REST). Max 5 MB, JPEG/PNG/WebP/PDF, no private IPs or redirects, never stored.

## 4. The result (one shape for all four tools)

```json
{
  "check_id": "chk_…",                 // random, readable only with the key that created it
  "api_version": "2026-12-07",
  "status": "completed",               // working | needs_input | needs_person | completed | failed
  "outcome": "found",                  // found | not_found | could_not_check   (when completed)

  "searched_for": { "register": "Saudi visa enquiry (MOFA)", "identifier": "40********91" },
  "record": {                          // as the official source shows it, normalised + as shown
    "type": "business visit visa", "occupation": "…", "sponsor_name": "…", "sponsor_number": "70…",
    "valid_until": "2027-02-03", "status": "issued",
    "as_shown": { "Visa Type": "Business Visit", "…": "…" }
  },
  "match": "exact",                    // exact | close | different | not_comparable | ambiguous (+ candidates[])
                                       // not_comparable: the register's name is in another script and we
                                       // can't compare it; never reported as a match
  "comparison": [                      // only when compare_with was sent
    { "field": "type", "paper": "work visa", "record": "business visit visa", "result": "different" },
    { "field": "sponsor_name", "paper": "Al Waha Facilities", "record": "Al Waha Facilities Services Co.", "result": "same" }
  ],

  "means": "The Saudi foreign ministry has a visa with this number on record.",
  "does_not_show": "That the job, the employer's promises or the fee are real.",
  "could_mean": null,                  // for not_found: "not issued, a wrong number, or not listed yet"
  "check_yourself": { "how": "…official page or office, from our catalog…", "url": "…" },

  "reasons": [ { "code": "visa_type_differs", "text": "…" } ],
  "retryable": false, "retry_after_seconds": null,

  "evidence": [
    { "publisher": "Saudi MOFA", "url": "https://…", "method": "browser_script",
      "retrieved_at": "2026-12-07T10:15:00Z", "data_as_of": null, "primary": true }
  ],

  "needs_input": null,                 // { missing: ["passport_number"], why: "…" }
  "person_step": null,                 // { who, page, steps[], expires_at }  then get_check with a screenshot
  "next": null,                        // { tool: "get_check", arguments: {check_id}, after_seconds }
  "message_for_person": null           // only if reply_language was sent; plain, attributed to the official source
}
```

What each status means (one sentence each in the tool descriptions):
- `working`: a slow search (a browser run) is still going; `next` says when to call `get_check`.
- `needs_input`: more fields are needed before any search runs. Nothing was spent.
- `needs_person`: only a person with a national ID login can search this register (Saudi Nafath, Qatar ID, UAE PASS). `person_step.who` says who; the caller passes the step on only if the person can reach such someone. The screenshot comes back through `get_check` within 7 days.
- `completed` with `found`, `not_found` or `could_not_check`. `not_found` only when the search ran, the page was recognised as "no record" and the identifier searched is confirmed; otherwise `could_not_check` with a reason.
- `failed`: our service broke. Never a finding.

`check_employer` adds `company_status`: active | restricted | winding_up | closed | unknown, always with the register's own word beside it (mapping table for 17 registers in `12-company.md`). Downloaded registers give the register's own cut-off date as `data_as_of`, not the date we loaded the file.

`check_agency` adds:
```json
"licence":  { "status": "Active", "valid_until": "…", "data_as_of": "2026-10-28" },
"letters":  { "count": 68, "by_country": { "Saudi Arabia": 44, "Malaysia": 21 }, "employers": ["…"], "data_as_of": "…" },
"press":    [ { "date": "2025-09-14", "kind": "charge", "text": "…as the knowledge base records it…",
                "source": { "publisher": "…", "url": "…" } } ],
"positive": [ { "text": "…", "source": {…} } ],
"press_coverage": "in_file" | "not_in_file"   // not_in_file = we haven't looked, not "clean"
```
`no_letter_for_employer` needs employer names in our permission-letter file, which it doesn't have yet (BMET's letters are PDFs; `activity.csv` has date, country, workers and jobs only). Until those names are pulled from the PDFs, `letters.employers` is empty and the code isn't used. BMET's letters stop at 10 Dec 2025, so `letters.data_as_of` says so. The licence list is refreshed from the OEP agency page (2,866 agencies in one request; 92 statuses changed in the 40 days to 7 Dec), checking the row count against the page's own total because one download was cut off without an error.

Press items are passed on exactly as the knowledge base records them: dated, attributed, with the source, keeping "an inquiry, not a charge". `kind`: inquiry | allegation | charge | conviction | suspension | ban. Never paraphrased.

Reason codes (open set; an unknown code means its parent outcome):
- found with differences: `visa_type_differs`, `sponsor_differs`, `occupation_differs`, `visa_expired`, `company_inactive`, `company_struck_off`, `name_differs`, `licence_cancelled`, `licence_expired`, `licence_suspended`, `no_letter_for_employer`, `no_letter_for_country`.
- not found: `visa_not_found`, `company_not_in_register`, `agency_not_licensed`.
- could not check: `site_down`, `site_busy`, `captcha_failed`, `layout_changed`, `timed_out`, `source_degraded`, `budget_reached`, `no_official_source`, `needs_national_id_login`.

Token size: a result is a few hundred tokens. No `view` switch needed now; add one if callers report bloat.

## 5. How a check runs inside (no AI loop)

```
check_visa("sa", {visa_number, passport_number})
  → validate fields for "sa" (format, required) ──── missing? needs_input, nothing spent
  → pick the source: register API / local data / browser recipe / person step, from the catalog
  → browser recipe: our own Playwright script on a Browser Use cloud browser
        (CAPTCHA solving, exit country per site, allowed domains only, fields as secretBindings,
         recording off, ZDR on)
     script broke? → one Browser Use agent run with the recipe's steps, cost cap ~$0.30, alert
  → accept the page only if it is on the allowed host and shows the identifier searched
  → normalise the record, compare with compare_with, attach means / does_not_show / evidence
```

- AI is used in two places only: reading the person's screenshot (existing `visa/screenshot.ts`, `docs/reader.ts`, untrusted, compared to the check it answers) and the browser agent fallback. Neither can choose a URL.
- Order: local data and register APIs first, browser second, person step last.
- Deadlines: 90 s per browser run, 180 s per check; past it, `could_not_check: timed_out`.
- Load on official sites: at most 2 parallel sessions and a daily cap per site (start 200), across all keys; over it, `site_busy`.

## 6. Async

- REST: `POST /v2/check/visa|employer|agency` waits up to `wait_seconds`; finished → 200; not → 202 with `check_id`, `Location: /v2/checks/{id}` and `Retry-After`. Optional `callback_url`, signed (HMAC, timestamp, 5-minute window).
- MCP: the same wait, then `status: working` with `next`. `get_check` works on every client; the MCP tasks extension is optional extra, not relied on.
- `Idempotency-Key` header / `idempotency_key`: the same key and body within 24 h return the same check. Charged per finished check, never per poll.

## 7. The person's step

- Only for national-ID logins. Everything else goes through a browser recipe.
- `check_id` replaces the old evidence token: bound to the API key, readable only by it, single use for the screenshot, 7 days. A screenshot must answer that check's own company or visa.
- Stored for those 7 days: the register, the name or number searched (company numbers are public; visa identifiers masked to the last 4), the status. Nothing else.
- Expired: `get_check` returns an error that says to start the check again and send the screenshot to the new one.

## 8. Privacy

- Passport and visa numbers are used in memory for the search, sent to the official site through Browser Use as hidden values, never logged, never cached, never in a stored result (masked). Company and agency results are cached as today (found 24 h, clean miss 1 h, failures never) and shared across keys.
- Logs and audit: time, key, tool, country, source, outcome, reason code, method, duration, cost. Never identifiers, names or page text. Errors scrubbed before the tracker.
- Vendors: OpenRouter with zero data retention (account-wide and per request; checked monthly); Browser Use with ZDR on and recording off.
- Results kept 24 h (7 days for a person's step), then deleted; `DELETE /v2/checks/{id}` deletes at once.
- Bangladesh's Personal Data Protection Ordinance 2025: passport numbers going to US vendors is a cross-border transfer. Callers tell the person their number is searched on the official site through a foreign service (in the terms). BRAC's legal team to confirm before banks or government join.

## 9. Abuse

With no judgement in the product, a forger learns only what the official site shows anyone with the number. What remains, and the controls:
- **"Checked by BRAC" screenshots.** No result links, PDFs, badges or signed results. Text fields never contain verified, valid, genuine, authentic, approved, safe or BRAC (an output check). Every result says what it doesn't show and how to check yourself. Terms: showing a result as certification ends the key.
- **Enumerating visa numbers.** One identifier per call. More than 20 `not_found` a day, or 3 in a row with near-identical numbers, pauses the key's `check_visa` and alerts. Same identifier twice in 24 h returns the first answer, via an in-memory HMAC whose key is discarded daily (owner to confirm this fits "never stored").
- **Keys.** Invite-only live keys for named organisations; test keys for anyone in a pilot; stored as hashes; per-key minute, day and USD limits; revocable at once. Recruiting agencies get no keys in the pilot.
- **Cost.** Per-key daily USD cap; service-wide monthly cap; at 100% browser checks return `budget_reached` and the rest keeps working.

## 10. Test mode, evals, operations

- `test_` keys with fixed values that return each outcome, no real searches (Middesk, Persona).
- Eval set per tool: active and struck-off companies from each register; BMET-cancelled agencies; format-valid made-up visa numbers (expect `not_found`); badly formed ones (expect `needs_input`); real visas only from consenting holders (Rafid's papers), kept outside the repo, deleted on expiry. Scored with false `found` (worst) and false `not_found` counted apart. CI runs on recorded pages, not live sites.
- Caller-side eval: real papers through a caller agent (Claude and a GPT) using these tools, counting missed checks, wrong fields and whether the agent used `compare_with`. This is the test that would flip the design back towards one tool if callers keep missing the second check on offer letters.
- Canaries per site daily (a made-up number for visa sites; a known company for registers); a failing canary marks the source degraded. Page-structure hash and script-to-agent fallbacks raise "recipe broken".
- `/v2/sources` (state per source, last good canary), `/v2/usage` (the key's use and limits), kill switches per source, tool, key and for all browser checks.
- Vendor accounts prepaid and owned by BRAC IT, given October's card limit. Runbook for BRAC IT (deploy, secrets, vendors, keys, canaries, recipes, budgets, incidents).

## 10a. Fixes needed in today's code before it backs the API (12-company.md §5)

- A register name in another script is never compared, yet the answer says found and active: return `match: not_comparable`.
- France and Brunei can call a missing number a red flag; Belarus does on any register error: those become `not_found` or `could_not_check`.
- Downloaded registers report our load date instead of the register's cut-off.
- The agency lookup double-counts reposted letters and has no spelling tolerance.
- The Saudi number pattern can stop a Bangladeshi mobile number from being masked.
- UK, Japan and Korea are marked automatic with no source behind them.
- `access.ts` and the research notes still forbid solving CAPTCHAs: rewrite to record the owner's decision per site.

## 11. Build order

1. The three tools on what exists today (11 registers, 2 visa sources, the agency list and press file), with the shared result, `compare_with`, `needs_input` per country and test keys. REST and `/mcp`.
2. Check store, `get_check`, async, person step through `get_check`, idempotency, limits.
3. New sources found: Qatar's ministry "Business Map" (businessmap.moci.gov.qa) opened from Bangladesh with no login and holds CR number, licence status and expiry; if it searches as it appears, Qatar companies stop needing a person's step. Bahrain needs no CAPTCHA work. Singapore's second ACRA dataset adds full status and former names.
4. Browser Use trial: exit countries for Saudi Arabia, UAE, Qatar, Kuwait, Oman, Bahrain and Malaysia; which CAPTCHA types pass, site by site. Browserbase as the backup for the Gulf.
5. Recipes one site at a time (companies: Kuwait, Oman, Malaysia by number, Italy, Dubai mainland, Saudi ZATCA VAT check, Mauritius, Laos, Russia), most-asked first, each with a canary and recorded pages; then the agent fallback.
6. The chat bot calls the three tools instead of its own check tools; the v1 routes retire after a deprecation notice.

## 12. Decisions for Abrar

1. The name. "Document Verification API" promises reading documents (it doesn't) and "verified" (what brokers would screenshot). Suggestion: "Official Records Lookup API".
2. Typed fields instead of free text, for the reason in section 3.
3. In-memory daily HMAC of visa identifiers against enumeration: fits "never stored"?
4. Banks and PKB later, as their own tier (they need a record they can keep).

## 13. Every earlier point and what happened to it

Kept as is
- REST + OpenAPI as the contract, plus a thin stateless `/mcp` on the same app and keys; hand-written tools, not generated (research-agent-api §1).
- Tool descriptions of 3+ sentences saying what each does and doesn't return; no steering to other tools in descriptions, so `next` goes in the result (research §2, 03 cross-cutting).
- Self-correcting errors (research §2); RFC 9457 for REST, `isError` with an actionable sentence in MCP.
- Lifecycle apart from outcome; `failed` only for our breakage (01 §1).
- Reason codes plus `retryable` (01 §2).
- Evidence with `method`, `retrieved_at`, `data_as_of`, `primary` (01 §4); `searched_for` (02 #5).
- Wait-then-handle async, 202 + Location, signed webhooks, idempotency, per-check charge (01 §5, 03 §6, 04 §2.3).
- `could_not_check` split by reason; `not_found` only on a recognised no-record page with the identifier confirmed; `could_mean` (02 #5, #6).
- Person's step only for national-ID logins: Saudi Ministry of Commerce (Nafath), Qatar ministry register (unless Business Map works), Abu Dhabi and UAE federal (UAE PASS) (12 §1).
- `does_not_show` per result; never "verified"/"genuine"/"BRAC" (02 #1, 03, 14 §3).
- No public or signed results; readable only with the creating key; keys for vetted organisations (02 #1, 14 §3).
- Browser recipes from a fixed catalog, allowed domains enforced, page must echo the identifier (02 #3, #5, 04 §2.1).
- Our own Playwright scripts on Browser Use browsers; agent run only as fallback with a cost cap; `secretBindings`; ZDR; exit-country test; Browserbase backup (04 §1).
- Caching rules: company results as today; nothing keyed by passport or visa numbers (04 §2.2).
- Deadlines and partial results (04 §2.3); per-site session and daily caps (14 §3).
- Privacy of logs, masking, vendor ZDR, deletion (02 #7, 01 §6, 14 §4).
- Test keys, eval set, canaries, kill switches, runbook, prepaid vendor accounts, data protection note (14 §§2, 4, 5).
- Pilot callers: our bot, then two or three caseworker organisations; agencies no keys; banks later (14 §1).
- Smart card / clearance: no tool until a source exists (21).
- Per-register status vocabularies normalised with the register's own word kept (12 §3).

Changed
- One `verify` with an agent inside → three record tools plus `get_check`, no agent inside (20, 21; the nested-loop concern).
- Free-text paragraph input → typed fields per tool, with `compare_with` (section 3).
- The join across records (02 #4 "fit" rows, 21's strongest objection) → `compare_with` field comparison, no verdict.
- Separate evidence token → `check_id` bound to the key, single use, 7 days (02 #10, 03 §3).
- `needs_your_step` / `needs_person` as a hidden state → `needs_person` with `who`, only for national-ID logins (03 §3, owner's Browser Use decision).
- Status names: MCP-style lifecycle kept in spirit; `needs_input` and `needs_person` kept as separate states because a caller acts differently on each (01 §1 vs 03).
- Agencies: separate tool, with the press file added (21; Abrar).
- `message_for_person`: optional, only on request, attributed to the official source (03; caller owns the message).
- 7-day result cache against rerolls (02 #2) → in-memory daily HMAC for visa identifiers; company results cached as today (14 §3).

Dropped, and why
- `risk`, `assessment`, `summary`, `based_on` (01 §3, 00): the judgement belongs to the caller.
- `claims`, `claim_from`, `subject`, `coverage`, `fit` rows, `needs_info` questions, mixed-input handling (02 #4, #11, 03 §2): no free text to extract claims from; one record per call.
- `previous_check_id` and server memory of findings (03 §4): each call is one record; nothing to reuse.
- `out_of_scope` classifier (03 §7): typed inputs make nonsense a validation error.
- Injection flags and `as_printed` (02 #3, research §5): no paper text comes in; still applies to the person's screenshot reader.
- `verifier` block with model and prompt version (01 §4): no model judges; recipe `version` is in the trace instead.
- `list_coverage` tool (research §2): coverage goes in each tool's description and in `needs_input`; REST keeps `GET /v2/countries`.
- `read_document` tool (research §5): the caller's model reads papers.
- `view: compact | full` (03): results are small now.
- `no_signs_so_far`, `complete` (03 §6): one record per call, so a check is complete or `could_not_check`.
