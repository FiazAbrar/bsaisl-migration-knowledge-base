# Building the agent inside the verify API

Builds on `00-current-design.md` and keeps its decisions: one agentic `verify`, the agent's judgement trusted fully, Browser Use for official-site searches including CAPTCHA sites, a person's step only for national-ID logins, passport and visa numbers never stored or logged, REST plus `/mcp`.

Sources read on 7 Dec 2026 unless marked **(snippet)**, meaning only a search-result summary was seen. No Browser Use call has been made from this project: every speed, cost and coverage figure below is the vendor's own claim or an estimate, not something we measured.

## 1. Browser Use: what it offers

**Two products.** The open-source library is MIT-licensed Python on Pydantic AI; its default runs use a Browser Use Cloud browser ([open-source intro](https://docs.browser-use.com/open-source/introduction.md)). It does not fit our TypeScript service directly. The Cloud has a REST API (v4 current, v2 legacy) and a TypeScript SDK, `browser-use-sdk`, with webhook helpers ([npm](https://socket.dev/npm/package/browser-use-sdk), [webhooks guide](https://docs.browser-use.com/cloud/guides/webhooks.md), **snippet**).

**Two ways to use the Cloud:**
- *Agent runs* (`POST /runs`): a natural-language `task`, a `model`, an `outputSchema` (JSON Schema for the result), `browserSettings` (`proxyCountryCode`, `profileId`, `networkPolicyId` to allow or block domains, `record`, off by default), `maxCostUsd` (default $25 for new sessions), `secretBindings` (values the agent types by alias without seeing them, each limited to `allowedDomains`). Status goes `queued → dispatching → running → completed | failed | cancelled`; poll `GET /runs/{id}/status` ([create run](https://docs.browser-use.com/cloud/api-v4/runs/create-run.md)).
- *Standalone browsers* (`POST /api/v4/browsers`): a cloud Chrome with the same proxy and CAPTCHA layer, which our own code drives over CDP ([CAPTCHA handling](https://docs.browser-use.com/cloud/browser/captcha-handling.md), [proxies](https://docs.browser-use.com/cloud/browser/proxies.md)).

**CAPTCHA.** "Automatic CAPTCHA solving is enabled by default for API V4 Agent runs and standalone Cloud Browser sessions." No list of supported CAPTCHA types and no success rate; "CAPTCHA solving is not guaranteed." Cloudflare-type bot walls are left to the stealth layer and residential proxies. Code should wait about 10 s without touching the page, and can listen for `BrowserUse.captchaSolverStarted/Finished` CDP events ([CAPTCHA handling](https://docs.browser-use.com/cloud/browser/captcha-handling.md)). We have six barrier types in `src/verify/access.ts` (image, AWS WAF, reCAPTCHA v2/v3, reCAPTCHA Enterprise, hCaptcha, Turnstile); which of them get through has to be tested site by site.

**Exit country.** Residential proxy by default, US unless set; `proxyCountryCode: null` for none; custom proxy only on enterprise plans; fixed exit IPs on request ([proxies](https://docs.browser-use.com/cloud/browser/proxies.md)). The marketing page says "195+ countries" with no list ([browser-use.com/proxies](https://browser-use.com/proxies)). **Not confirmed: `sa`, `ae`, `qa`, `kw`, `om`, `bh`, `my`.** First test: create a browser with each code and see whether it returns 422 (as `cn` does). Browserbase does list all six Gulf states ([Browserbase proxies](https://docs.browserbase.com/features/proxies)). This matters because `access.ts` already has a `geo_block` barrier for sites that refuse Bangladesh.

**Speed.** Vendor medians for successful production tasks: v4 about 5 min and $1.64 a task, v3 about 2 min and $0.87, v2 about 1 min and $0.70 ([choosing an agent](https://docs.browser-use.com/cloud/choosing-an-agent.md)). These are medians over general tasks, not single-form lookups. Their `bu-ultrafast` model shows "$0.006 median task" on the pricing page ([pricing](https://browser-use.com/pricing.md)). The design's 20-60 s assumption is untested. A free agent on v4 would be well over it; a scripted search should land inside it.

**Pricing** ([pricing](https://browser-use.com/pricing.md), [billing](https://docs.browser-use.com/cloud/guides/billing.md)): browser $0.06 an hour, billed by the minute; residential proxy $5/GB; CAPTCHA solving included; model tokens per million: BU 4.0 $1.80 in / $9 out, Claude Sonnet 5.5 $2.40 / $12; bring-your-own-key at provider cost plus 0.2×. Concurrency: 10 free, 50 after $100 paid in total. $1 signup credit.

**Determinism.** "Rerunnable scripts": a first agent run writes a script into a workspace and later runs reuse it, but each rerun "still start[s] a model", and "a saved script can break when a site changes" ([scripts](https://docs.browser-use.com/cloud/agent/scripts.md)). For our handful of fixed official forms it is cheaper and more predictable to write the script ourselves (Playwright over CDP on a Browser Use browser) and keep the agent run as the fallback. Stagehand offers the same idea built in: cached actions replay without an LLM and fall back to inference when a selector breaks ([Stagehand caching](https://docs.stagehand.dev/v3/best-practices/caching.md), **snippet**).

**Privacy.** Zero Data Retention is self-serve for any project owner. Results are kept only briefly ("download within 15 minutes"), recordings and session history are off, cleanup runs every 15 minutes, and models that need data retention are unavailable. It stays on for the life of the project ([ZDR](https://docs.browser-use.com/cloud/zero-data-retention.md)). The default retention without ZDR is not stated. SOC 2 Type II (Jul-Oct 2025); EU endpoint in Frankfurt ([security](https://docs.browser-use.com/cloud/security-compliance.md)).

**Alternatives, briefly.** Browserbase/Stagehand: TypeScript-native, CAPTCHA solving on by default (5-30 s), Gulf exit IPs listed; its own docs say to use solving "only for workflows that users and website owners authorize" ([Browserbase CAPTCHA](https://docs.browserbase.com/platform/identity/captcha-solving.md), **snippet**). Steel: per-session CAPTCHA solving with a status API ([Steel](https://docs.steel.dev/overview/captchas-api/overview), **snippet**). Skyvern: reCAPTCHA, hCaptcha and image solving, geo-targeting by plan, $29-149 a month ([Skyvern pricing](https://www.skyvern.com/pricing), **snippet**). Plain Playwright plus a solving service means running our own browsers and proxies, which is more to operate. Keep Browser Use. If the Gulf exit codes fail, Browserbase's proxies are the fallback for those sites only, behind the same browser interface.

## 2. Architecture

### 2.1 The inner agent

The loop stays what `src/ai/answerer.ts` already does: AI SDK `generateText` with tools, a step limit, an output cap, a timeout with a fallback model, and providers that don't keep data. Pull that loop into a shared `runAgent()` that both the chat bot and `verify` call. `verify` uses its own system prompt: the "Judging a document" rules from `prompts/system.md`, plus a fixed order for gathering evidence and an output schema matching the draft JSON.

Tools (few and general, following `research-agent-api.md` §2):

| Tool | Backed by | Speed |
|---|---|---|
| `look_at_document` | existing (`check-tools.ts`), file marked untrusted | in-context |
| `list_guide_sections`, `read_sections` | existing `src/ai/tools.ts` | ms |
| `check_agency` | `agencies/registry.ts` (licence list + permission letters) | ms, local |
| `check_company` | `VerifyService` (11 automatic registers) | 1-5 s, cached |
| `check_visa` | `visa/sources` (Malaysia, Maldives) | seconds |
| `search_official_site` (new) | one generic browser tool: `{check_id, fields}` | 10-90 s |
| `ask_person` (new name for the evidence step) | `docs/evidence.ts` token + catalog steps | instant; returns `needs_person` |
| `record_check`, `record_risk` | existing `record_risk`, plus one row per check | in-process |

**One browser tool, many recipes.** `search_official_site` accepts only a `check_id` that exists in our catalogs (`visa/catalog.ts` `VisaOfficialCheck.id`, plus ids added to the employer `OfficialCheck`). The agent can't send the browser to an arbitrary URL. Each id maps to a recipe in `src/browser/recipes/<id>.ts` with:
- `fields` (a zod schema of what to type);
- `proxyCountry`;
- `hosts` (turned into a Browser Use `networkPolicyId`);
- `run(page, fields)`, a Playwright script;
- `read(page)` → `{status, found, raw}`;
- `version`.

When the script fails (selector gone, unexpected page), the tool falls back to one Browser Use agent run on the same browser with the recipe's plain-language steps (the catalog `steps` text already exists), `outputSchema`, `maxCostUsd` around $0.30, and the field values as `secretBindings`, so the browser model never sees the passport number. The result records `how: "browser_script" | "browser_agent"`, and the fallback raises a recipe-broken alert. Adding a site is then a recipe file plus catalog data, not a new tool.

**Order: fast first.** The prompt and the tool descriptions say: local list, then register API, then browser script, then browser agent, then `ask_person`. The agent decides, but it should not open a browser for a company that has an API source. `access.ts` keeps the barrier data. Its header ("never solves… CAPTCHAs") contradicts the owner's decision and needs rewriting. `login` barriers (Nafath, UAE PASS, Qatar ID) still route to `ask_person`. `visa/screenshot.ts` stays as the reader for those screenshots.

### 2.2 Caching

- **Company registers:** keep the current rules (`verify/core/cache.ts`): found 24 h, clean miss 1 h, failures never. Move the cache from process memory to Postgres (`db/register-store.ts` already exists), so every instance and the bot share it.
- **Browser results keyed by a company number:** the same TTLs.
- **Anything keyed by a passport, visa or application number:** never cached. Caching would mean storing it, even hashed. Same input, new search.
- **The agency list:** reloaded on its existing schedule.

### 2.3 Async job model

- `POST /api/v2/verify` waits up to `wait_seconds` (default 20, max 25). If the job finishes in time, it answers 200 with `status: "done"`. If not, it answers 202 with `status: "working"`, the `id`, the checks finished so far and `retry_after_seconds`.
- `GET /api/v2/checks/{id}` returns the current state. An optional `callback_url` gets an HMAC-signed POST when the job ends (same secret mechanism as evidence tokens).
- **MCP:** tools `verify` (same wait-then-handle) and `get_check(id)`. Don't use the MCP tasks extension; `research-agent-api.md` found client support uneven, and an explicit handle works everywhere. Its earlier line "we don't need tasks: checks finish in seconds" no longer holds once browsers are in.
- **Job store:** a `checks` table holding id, API-key hash, status, result JSON (numbers already masked to the last 4), created and expires (24 h, then deleted). Inputs and files are never written. The job runs in-process at first. The same file can later move to a queue worker.
- **Limits:** a whole-job deadline of 180 s and a per-browser-call deadline of 90 s. When the deadline hits, unfinished checks become `could_not_check` with the reason, and the agent writes its judgement on what it has. That is a partial result with `status: "done"`, not `failed`. `failed` is only for our own errors.

### 2.4 Cost and limits

| Piece | Cost | Basis |
|---|---|---|
| Agent (Sonnet via OpenRouter) | about $0.07 a paper | measured, `eval-results.md`, 12 cases |
| Browser script search | ≈ $0.001 browser + $0.01-0.03 proxy | estimate (1 min; 2-5 MB of pages at $5/GB) |
| Agent fallback | up to the $0.30 cap | vendor median $0.006 on `bu-ultrafast`; ours unmeasured |

Per-key minute and day limits exist in `verify-api.ts`. Add a per-key daily USD budget, and cap browser calls per job (for example 4). Free concurrency is 10 browsers, so queue above that rather than fail.

### 2.5 Observability without personal numbers

One trace per job holds:
- job id, key-hash prefix, step count;
- for each tool: name, `check_id` or source id, recipe or source `version`, `how`, duration, outcome enum, cost;
- the Browser Use run or browser id;
- the final risk.

Tool arguments and page text are never logged. `maskPersonal` runs on anything free-text before the logger. On the Browser Use side: ZDR on, `record: false`, no profiles. A recipe failure logs the step name and the selector, not the page. A screenshot for debugging needs a synthetic test input.

### 2.6 Evals

Extend `evals/documents`:
- **Expected checks:** add an `expectChecks: {about, result}[]` field to `DocCase`. The runner then scores the check list, not only `risk`.
- **Text-only cases:** add the same scams as plain paragraphs, because callers will mostly send text.
- **New `evals/browser`:** one canary per recipe with a known public input (a company number known to be active, a known not-found). Run it daily as an extension of `verify:health`; it times each recipe and flags script → agent fallbacks.
- **CI:** use recorded HTML fixtures behind the browser interface, so tests don't spend money.
- **Report per run:** cost, latency (p50 and p90 per recipe), and misses vs false alarms, as now.

### 2.7 The chat bot as a caller

- The bot's answerer gets one tool, `verify`, that calls the same in-process `verifyJob()` the REST handler calls. It replaces `check_document_facts`, `check_company` and `check_agency` in the bot's tool set.
- While a job is `working`, the bot sends a short "checking the official site" line and posts the result when the job ends, inside WhatsApp's reply window.
- `conversation/check-flow.ts`, `visa-flow.ts` and `docs/flow.ts` shrink to the evidence-screenshot hand-back. Later the bot can call the HTTP API like any other caller.

### 2.8 Module map

| Module | Fate |
|---|---|
| `verify/core/*`, `verify/sources/*`, `verify/service.ts`, `verify/catalog.ts` | **Keep.** The register match rules stay as facts handed to the agent. |
| `agencies/registry.ts`, `visa/sources/*`, `visa/catalog.ts`, `docs/evidence.ts`, `web/security.ts` | **Keep.** |
| `verify-api.ts` key parsing, `hashKey`, `problem`, rate counters | **Keep.** |
| `ai/answerer.ts` | **Adapt:** extract `runAgent()`. |
| `ai/check-tools.ts` | **Adapt:** becomes the inner tool set, plus `search_official_site`, `check_visa`, `ask_person`, `record_check`. |
| `verify/access.ts` | **Adapt:** rewrite the header; add the recipe id per barrier. |
| `*/catalog-types.ts` | **Adapt:** add `recipe?`, `proxyCountry?`; a CAPTCHA site moves from `guided` to a new `browser` mode. |
| `visa/screenshot.ts`, `docs/reader.ts` | **Adapt:** they serve `ask_person` only. |
| `web/verify-api.ts`, `web/visa-api.ts` | **Adapt:** add v2 routes, `/mcp` and the OpenAPI document. |
| `docs/assess.ts` | **Adapt or retire:** already "evidence the AI weighs, not a floor" (`ai/verdict.ts`). Keep it as an input only if the evals show the agent misses without it. |
| `verify/answer.ts`, `visa/answer.ts` fixed wording | **Retire** once the bot uses `verify`: the agent writes `message_for_person`. |
| `/api/v1/document`, `/api/v1/visa/verify`, `/api/v1/visa/screenshot` | **Retire** after v2 matches them, with a deprecation header first. |
| `src/browser/` | **New:** client, recipes, fixtures. |

## 3. Build order (smallest useful first)

1. **`verify` with no browser.** Extract `runAgent()`, the inner tool set from existing tools, the output schema, and synchronous `POST /api/v2/verify`. Evals gain `expectChecks` and text-only cases. Already useful: agency, 11 registers, 2 visa sources, guides.
2. **Job store and async.** `checks` table, 202 + `GET /checks/{id}`, deadlines, partial results, per-key USD budget, traces.
3. **Browser Use spike.** Enable ZDR. Test `proxyCountryCode` for the Gulf codes and Malaysia. For each CAPTCHA site in `access.ts`, test whether a cloud browser gets a result page. Write down which barrier types pass. If Gulf codes fail, test the same on Browserbase.
4. **First recipe and `search_official_site`.** The highest-traffic CAPTCHA site that passed step 3, with a daily canary and recorded fixtures. Then one recipe at a time, ordered by how often callers ask.
5. **Agent-run fallback** inside the browser tool (`secretBindings`, `outputSchema`, cost cap) and the recipe-broken alert.
6. **`/mcp` endpoint** (`verify`, `get_check`) and the published OpenAPI; webhook callbacks.
7. **The bot moves onto `verify`;** then retire the fixed-wording answers and the v1 routes.
