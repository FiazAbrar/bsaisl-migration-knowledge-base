# Employer verification: build plan

Version 2, 2 Dec 2026. This is how to build the checker so that each new country is one small, tested folder on a shared core, and so that its answers are safe for people who may lose everything to a fake job. It follows `automation-plan.md` (what and why) and `note.md` (rules). Version 1 was reviewed by an independent engineer (score 6.5/10); every finding is folded in below. First countries: France, United Kingdom, Brunei.

## 1. Principles (industry practice)

These come from how company-data aggregators (OpenCorporates) and KYB (know-your-business) services build registry checks, adjusted for a vulnerable user.

1. **A shared contract, one adapter per source.** Every registry or list implements the same small interface. Matching, limits, caching, health checks and answer wording are written once. Adding a country means adding a folder, never editing the core.
2. **A country can have several sources.** Each country maps to a list of sources that are searched together and merged:
   - UAE: each emirate and the free zones;
   - US: each state;
   - Malaysia: SSM and Labuan;
   - UK: Companies House and the sponsor register.

   The person doesn't need to know which registry.
3. **An official API or plain HTTP first; a browser last.** Browser sources run later in a separate worker, never in the bot.
4. **Shared status list, original words kept.**
   - The shared list is active / distressed / closed / unknown. Distressed covers liquidation, administration and proposal to strike off.
   - The registry's own wording and link are always kept and shown.
   - Every raw value must be mapped, and a test enforces it. An unmapped value is treated as unknown and raises an alert.
5. **A miss says what it is based on.** "Not found by number" is strong. "Not found by name" is weak: trading names, sole traders, branches of foreign companies, spelling and transliteration all cause it. Each source declares its coverage (entity types covered, known exclusions), and the answer quotes it ("this register doesn't list sole traders").
6. **Matching is specified and tested.**
   - **Comparison:** numbers first. Names are cleaned (case, punctuation, accents), then compared with a token-set score plus Jaro–Winkler.
   - **Legal form:** "Ltd / LLP / Sdn Bhd / SARL" is removed for the score but kept as its own feature, because "ABC LLP" is not "ABC Ltd".
   - **Bands:** each candidate gets a band (exact / strong / possible / none) and its reasons. Thresholds are fixed from a labelled evaluation set.
   - **Ties:** the same name both active and closed shows both.
7. **Only strong signals become red flags:** a number that doesn't match, a closed or distressed status, or a miss by number. A miss by name, a city that differs or a missing labour listing is reported as "couldn't confirm", with the reason. The city is a soft signal: the registered address is often an accountant's office, and Brunei letters say "NEGARA".
8. **Fail closed and say so.** Every call has a timeout, one retry, a per-site rate limit and a circuit breaker. A source that's down gives "couldn't check", never "not found". Failures are never cached.
9. **Fixed answers, not AI wording.** Results are turned into Bangla and English from fixed templates. Registry text is untrusted data: it is never passed to the AI as instructions, and the AI may only explain an answer after it is given.
10. **Tests without the network; health checks with it.**
    - unit tests;
    - saved real replies (fixtures) per source;
    - one shared contract suite;
    - a labelled evaluation set that must not produce a single wrong "match";
    - a daily live check of a known company per source, whose result switches that source on or off automatically.
11. **Compliance and privacy are part of each source.**
    - **Recorded per source:** terms link, licence, review date, whether automation is allowed, our rate limit.
    - **Switched off** until its terms are reviewed.
    - **Data minimisation:** only company names and numbers leave our server, and only to a fixed list of hosts. No officer or person data is fetched. Personal fields are trimmed from fixtures.
12. **A separate module now, a separate service later.** The checker never imports the bot, so it can move to its own service when browser sources arrive.

## 2. Fitting the bot (fix first)

The review found that the current bot would break the checker. These come before any country work:

1. **Personal-number masking erases company numbers.**
   - **What happens:** `src/conversation/safeguards.ts` removes anything shaped like a passport, NID or card number before anything else runs. That catches Brunei `RC00002988`, Japanese 13-digit and Korean 10-digit numbers, and French 14-digit SIRET.
   - **Fix:** only while the person is in a company check, numbers that match the chosen country's company-number formats are kept; everything else is still masked. Tests cover both directions.
2. **One message in, one reply out.** `pipeline.handle()` returns one reply. Add an optional "progress" message so the bot can say "checking…" before a slow check.
3. **The check runs as a fixed flow, not an AI tool.** The bot has no AI key yet, and fixed flows can't be talked into a wrong answer.
   - **Starting it:** "check company" or "কোম্পানি যাচাই", a button, or the AI suggesting it later.
   - **Questions:** country, then the company number if they have it, then the name. One question at a time, with the state saved in the database.
   - **Later:** an AI tool can start the same flow and explain its result. Results then go into the number checker's list of seen text (`src/ai/numbers.ts`), so registry numbers and dates aren't rejected.
4. **Abuse and cost limits.**
   - **Per person:** 10 checks a day, through `src/guard`.
   - **Per source:** a global daily budget kept below the registry's limit. The UK key is shared by every user.
   - **Repeats:** the same query from the same person within 10 minutes is served from the cache.

## 3. Where the code goes

```
navigator-bot/src/checks/company/
  types.ts            request, record and result schemas (zod; no enums, so Node runs the .ts files as is)
  core/http.ts        timeout, one retry, per-host limiter, circuit breaker, fixed user-agent, allowed hosts
  core/match.ts       cleaning, legal-form words per country, scoring, bands + reasons
  core/ids.ts         number formats + check digits (UK 8-character, French SIREN/SIRET, Brunei RC/P…)
  core/cache.ts       memory cache: 24 h hits, 1 h clean misses, failures never cached
  sources.ts          country → list of sources
  service.ts          runs a country's sources, merges, applies the outcome rules
  answer.ts           fixed Bangla/English answer templates
  health.ts           daily live checks; writes each source's on/off state to Postgres
  cli.ts              npm run verify -- fr "orange";  npm run verify:health
  sources/
    fr-rne/      manifest.ts  search.ts  status.ts  fixtures/
    gb-ch/       (Companies House)
    gb-sponsors/ (Home Office register of licensed sponsors)
    bn-ocp/      (Brunei companies + business names)
navigator-bot/src/checks/chat/company-flow.ts   the question flow (uses verify only through service.ts)
navigator-bot/test/checks/company/                     unit tests, contract suite, evaluation set
```

Source ids follow OpenCorporates-style jurisdiction codes (`gb`, `fr`, `bn`, later `us_de`, `ae_du`), plus the source name. A table maps the bot's country slugs to source lists (`united-kingdom` → `gb-ch`, `gb-sponsors`).

## 4. The contract

**Manifest:** what each source declares about itself.
- `id`, `country`, `kind` (registry / labour-list), `name`, `publicUrl`.
- `access` (api / http / file / browser), `needsKey`.
- `searchBy` (number / name / both), `numberFormats`, `scripts` (latin / local).
- `coverage` { includes, excludes }.
- `statusMap`.
- `rateLimit` and `dailyBudget`.
- `terms` { url, licence, reviewedOn, automationAllowed }.
- `healthCheck` { query, expectId, expectFields }.
- `enabled`.

**Request:** `{ country, number?, nameLatin?, nameLocal? }`. Script fields exist from day one so countries with local scripts don't break the contract later.

**Record:**
- `name`, `formerNames?`, `id`, `legalForm?`;
- `status` + `statusRaw`;
- `address?`, `town?`, `incorporatedOn?`;
- `extra?` (for example the sponsor register's rating and route);
- `sourceUrl`, `fetchedAt`.

**Result:**
- **Per source:**
  - `searchedBy` (number / name);
  - `outcome`: `match`, `possible`, `none_by_number`, `none_by_name`, `unavailable` or `unsupported`;
  - up to 5 `candidates`, each with `band` and `reasons`;
  - the source's coverage note.
- **Overall:** one combined verdict, worked out by fixed rules (section 6).
- `version`.

## 5. First countries, in this order

Build one thin end-to-end slice first: a single source, through the bot, behind a setting. The hard parts (masking, the flow, matching, wording) are proven before more sources are added.

1. **France `fr-rne`: the slice.**
   - **Source:** the State's open company API, recherche-entreprises.api.gouv.fr. No key; Etalab open licence; about 7 requests a second, which the administration may lower.
   - **Search:** by SIREN or name.
   - **Coverage note:** it leaves out companies that opted out of publication (many sole traders) and those whose trade-register entry was refused.
   - **Tested 2 Dec 2026:** "orange" returned SIREN 380129866.
2. **UK, both sources together.**
   - `gb-sponsors`: the Home Office register of licensed sponsors.
     - **Getting it:** the CSV link is read from the GOV.UK content API on working days. The 1 Dec 2026 file was 10.9 MB.
     - **Storage:** loaded into a Postgres table and searched with trigram matching (`pg_trgm`, available in Neon and in the bot's local database). It is not held in memory, which the free plan can't spare.
     - **Results:** name, town, rating (A/B) and route. The list date comes from the file, not the fetch time.
     - **Notes in the answer:**
       - Seasonal Worker visas are sponsored by scheme operators, not farms.
       - Care-worker visas closed to applicants abroad on 22 July 2025 (UK country doc).
       - Being listed shows the employer holds a licence, not that the job is real.
   - `gb-ch`: Companies House.
     - **Access:** free API key (your step); 600 requests per 5 minutes; no officer data fetched.
     - **Status detail:** "active – proposal to strike off" counts as distressed.
     - **Coverage note:** sole traders and partnerships are not on it.
3. **Brunei `bn-ocp`: after the registry answers.**
   - **Source:** the JSON service behind the official search page. It searches both registers: companies (RC…) and business names (P…).
   - **Status codes seen:** 1 Registered, 2 Ceased, 5 Struck Off, 7 Dissolved.
   - **Tested 2 Dec 2026:** "SALISHAH" returned 5 records, including RC00002988.
   - **Before going live:** the service is not documented as public, so email the Registry of Companies and Business Names first.

## 6. What the person is told (fixed templates)

**Combined verdict:**
- **Found and active:** a match by number, or a strong name match, with active status. Labour list: listed, or there is no list.
- **Red flag:**
  - the number doesn't match the name printed on a document the person sent (a name the person types is only "couldn't confirm": people often type a brand or short name; changed 6 Dec 2026);
  - the company is closed or distressed;
  - nothing is found by number.
- **Couldn't confirm:** the name wasn't found, there are several candidates, or the labour listing is missing. The answer says why, quoting the coverage note, and asks for the company number or a photo of the letter.
- **Couldn't check:** a source is down, or there is no source for that country. The answer gives the official link and the steps from the "No public search" tab.

**Every answer:**
- names the register and gives its link;
- gives the date checked;
- quotes the registry's own status words;
- never says "safe" or "the job is real";
- on a red flag, says what to do next (don't pay; contact BMET, Probashi 16135 and the embassy labour wing).

## 7. Quality gates

- **Evaluation set** (`test/checks/company/eval.csv`): the letter-test employers, the "Pekasa"/"Perkasa" misspelling, fake names, closed lookalikes and same-name active/closed pairs. The CI gate allows zero wrong "match" verdicts and checks the expected outcome for each row.
- **Contract suite:** runs over every source's fixtures. It checks the statusMap is complete, that number formats are rejected before any call, and that results have the right shape.
- **Daily live health check** (run by the bot on Render, so it uses the same network as real users): a source that fails is switched to "couldn't check" automatically in Postgres. A GitHub Actions run (free) reports failures as an issue.
- **Anonymous check log** in Postgres: country, cleaned query, outcome and source version, with no user key. It feeds quality review and shows which employer names scammers are using.

## 8. Adding a country later

1. Copy a source folder with the same access method.
2. Fill in the manifest, including coverage and terms review.
3. Write the search and the status map.
4. Save fixtures: hit, miss, closed, and same-name pairs. Trim personal data.
5. Add evaluation rows.
6. Pass the contract suite and the evaluation gate.
7. Add the health-check company.
8. Update the sheet and LOG.md, then set `enabled`.

## 9. Deferred

- Comparing with BMET letters (`letterMatch`, until the letter table and photo reading exist).
- Browser sources and the separate worker.
- A Postgres cache.
- The remaining automatable countries.
- An OpenCorporates public-benefit API application, as a second source.

## 10. What I need from you

- A free Companies House API key: register at developer.company-information.service.gov.uk. Needed for `gb-ch` only; everything else can start without it.
- OK to email Brunei's registry about using its search service (I'll draft it; you send it).
- Approval of the answer wording in section 6 before it reaches users.
