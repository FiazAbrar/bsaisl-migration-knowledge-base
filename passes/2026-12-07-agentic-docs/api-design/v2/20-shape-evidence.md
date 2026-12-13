# Tool shape: two tools, one tool, or more?

Question: is "a standalone API with exactly two tools, `check_visa` and `check_company`" the right shape? Five options are compared against published evidence and then against our facts.

- A. One `verify` that accepts anything (structured fields, free text, optional file), works out whether it's a visa, a company or both, and routes deterministically. No inner agent loop.
- B. One `verify` with our own LLM agent inside.
- C. `check_visa` + `check_company` (current proposal).
- D. Many granular tools (per document type or per register, plus list/coverage tools).
- E. No standalone product; the checks stay inside our bot.

Marks: **[read]** = I read the primary page. **[abstract]** = I read only the abstract or landing page. **[snippet]** = search-result summary only, not checked against the source.

## 1. What the evidence says

### Tool count and overlap

- Anthropic: "More tools don't always lead to better outcomes." Build "a few thoughtful tools targeting specific high-impact workflows", and "make sure each tool you build has a clear, distinct purpose." Consolidate when the agent would otherwise chain calls: a `schedule_event` tool instead of `list_users` + `list_events` + `create_event`. Agents get confused "when tools overlap in function or have a vague purpose" **[read]** (https://www.anthropic.com/engineering/writing-tools-for-agents).
- OpenAI: "Aim for fewer than 20 functions available at the start of a turn" (a "soft suggestion"). "Combine functions that are always called in sequence." "Use enums and object structure to prevent invalid states." "Don't make the model fill arguments you already know" **[read]** (https://developers.openai.com/api/docs/guides/function-calling).
- RAG-MCP (Gan & Sun, 2025): with all MCP tool descriptions in the prompt, selection accuracy was 13.62%. Retrieving a shortlist first raised it to 43.13% (base model qwen-max). The stress test says success is above 90% for small pools, failures appear intermittently from about 31 to 70 tools and dominate beyond about 100 **[read]** (https://arxiv.org/html/2505.03275v1). A secondary summary reports "85% at 5 tools, 45% at 20". I could not find that figure in the paper **[snippet, unverified]**.
- "Less is More" (DATE 2025): a model that could fit all 46 tools in context still picked wrong ones. Cutting the tool set improved success and cut latency by up to 70% **[snippet]** (https://arxiv.org/abs/2411.15399).
- Bits-over-Random (2026): on BFCL's 370 tools, a learned policy that shows about 7 tools covers 90.3%, against 90.8% when showing 50. With Claude Sonnet 4.6, adaptive short lists scored 93.1% against 87.1% for a fixed 5 **[abstract]** (https://arxiv.org/abs/2605.24660).
- BFCL's "multiple" category gives 2 to 4 candidate functions and expects one call. It is the easy category, and an Epoch audit found defects in almost half of 50 sampled BFCL items **[snippet]** (https://gorilla.cs.berkeley.edu/leaderboard.html, https://epoch.ai/benchmarks/berkeley-function-calling-leaderboard/review).
- LangChain (June 2025), tau-bench with distractor domains: a single agent was slightly better with one distractor domain and dropped sharply from two onward **[snippet]** (https://www.langchain.com/blog/benchmarking-multi-agent-architectures).

**What this proves and what it doesn't.** Every measured drop happens at roughly 20 to 100+ tools, or when whole distractor domains are added. No study I found measures a difference between 1 and 2 well-separated tools, and strong models are near ceiling when choosing among 2 to 4. So tool count does not separate A from C. It does count against D once D grows past about 20. Overlap matters at any count: two tools with fuzzy boundaries are worse than two with sharp ones.

### Nested agents (option B)

- Agents use about 4x the tokens of chat, and multi-agent systems about 15x. They pay off for "heavy parallelization, information that exceeds single context windows", and are a poor fit when agents need shared context or depend on each other. "One step failing can cause agents to explore entirely different trajectories" **[read]** (https://www.anthropic.com/engineering/multi-agent-research-system).
- Start with "the simplest solution possible". Agentic systems "trade latency and cost for better task performance". Autonomy carries "the potential for compounding errors" **[read]** (https://www.anthropic.com/engineering/building-effective-agents).
- OpenAI Agents SDK: orchestrating with code "makes tasks more deterministic and predictable, in terms of speed, cost and performance". Agents-as-tools suit "a bounded subtask" **[read]** (https://openai.github.io/openai-agents-python/multi_agent/).
- MAST (2025): 14 failure modes in 1,600+ traces from 7 multi-agent frameworks, grouped into system design, inter-agent misalignment and task verification. Gains over single agents are "often minimal" **[abstract]** (https://arxiv.org/abs/2503.13657).
- LangChain found that a supervisor loses information "translating" between itself and its sub-agents. Fixing the handoff raised performance by nearly 50% **[snippet]** (same URL as above).

### How verification vendors split their APIs

- Middesk (business verification only) uses one `POST /v1/businesses` call. Products are chosen in an explicit `orders[]` array (`tin`, `litigations`, `business_verification_verify`, ...), not inferred from the input **[read]** (https://docs.middesk.com/reference/create-a-business).
- Stripe Identity uses one `verification_sessions` endpoint with an explicit `type` enum: `document | id_number` **[read]** (https://docs.stripe.com/api/identity/verification_sessions/create).
- Onfido/Entrust uses one `POST /checks` with an explicit `report_names` array (`document`, `facial_similarity_photo`) **[snippet]** (https://documentation.onfido.com/api/api-v2-to-v3-migration-guide).
- Persona uses one create-inquiry call with a required `inquiry-template-id` that fixes what is checked **[snippet]** (https://docs.withpersona.com/api-reference/inquiries/create-an-inquiry).
- Trulioo uses one `verify` call per request. The country (`CountryCode`) and the product or package are explicit, and field discovery is a separate config call per country **[snippet]** (https://developer.trulioo.com/reference/step-4b-verify-2).
- Sumsub uses `levelName` to pick the check set **[snippet]** (https://docs.sumsub.com/reference/get-applicant-levels).

**Pattern.** Vendors split by subject: a person (Stripe Identity, Onfido, Persona, Sumsub) or a business (Middesk). None of them guesses the check type from free text. Within a subject there is one endpoint, and the caller states the check type explicitly (an enum, a template or a package). That supports two subject-shaped tools (C). It argues against A's "work it out internally" part, though not against having one endpoint as such.

### How real MCP servers scope tools

- Stripe MCP collapsed hundreds of API methods into `stripe_api_search / details / read / write`, plus a few workflow tools. This makes "much of the API available through MCP without increasing the context window unnecessarily" **[read]** (https://docs.stripe.com/mcp).
- GitHub MCP groups tools into 23 toolsets with a small default set: "Enabling only the toolsets that you need can help the LLM with tool choice and reduce the context size" **[read]** (https://github.com/github/github-mcp-server).
- Cloudflare: with "too many tools, or overly complex tools, it may struggle to choose the right one", so they expose tools as a TypeScript API ("Code Mode") **[read]** (https://blog.cloudflare.com/code-mode/). Similarly, programmatic tool calling matched or beat JSON tool calling in 11 of 14 models on BFCL v4 **[abstract]** (https://arxiv.org/abs/2608.06370).

**Pattern.** Large surfaces consolidate (Stripe, GitHub, Cloudflare). Nobody splits a small surface into many tools. Country and register belong in parameters, not in tool names. This counts against D.

## 2. Applying it to our facts

**The inputs differ, and the boundary is sharp.** A visa check needs a passport or visa number, sometimes both (the Saudi tracker needs both, `navigator-bot/src/visa/catalog.ts`). A company check needs a name or registration or licence number. With two tools, each schema can mark its own required fields per country. One tool that takes everything must make all of them optional, and then "visa number but no country" or "company name only, but the company field is meant to carry a visa" become valid calls. OpenAI's "prevent invalid states" rule and Anthropic's "clear, distinct purpose" rule both favour two tools. There is no overlap risk: "is this visa on the record" and "is this company registered" do not blur.

**One paper often names both.** This is the strongest argument for A. Anthropic's consolidation rule applies to calls that are *always* chained, though, and ours are not:
- An agency name alone needs only `check_company("bd", ...)`.
- A visa number alone needs only `check_visa`.
- An offer letter needs both, but both can be extracted from the paper at once, so a strong model can issue them as parallel calls in one turn. That costs no extra round trip.

The real chained case is narrower: a Saudi visa record returns a sponsor the paper didn't name. C can handle it by having `check_visa` return the sponsor with a ready pointer ("to check this employer: `check_company(country:"sa", name:"…")`"). That is Anthropic's "high signal" response guidance in practice.

**A's "work out whatever you're given" is not really deterministic.** Free text or a photo of an offer letter can't be routed by rules. It needs a model to read and extract fields. So A in practice is "an LLM extraction step plus routing", halfway to B. Our callers are strong models, or our own bot, and they have already read the paper. They would be doing the extraction twice: once to decide to call us, once inside us. That wastes tokens, and if our extractor reads the paper differently from the caller, the result answers a question the caller didn't ask.

**B duplicates the caller.** The brief puts judgement with the caller. An inner agent adds a second reasoner whose conclusions the caller must then trust or re-check. The costs are about 4x to 15x tokens, an extra failure layer (MAST) and handoff losses (LangChain). Browser Use already runs model-driven browsing for each site lookup, so the inner layer would be a third model in the chain. None of the conditions in Anthropic's multi-agent post apply: our checks are narrow lookups, not wide parallel research, and they don't overflow a context window.

**D adds tools without adding clarity.** Per country, the evidence above puts country in a parameter. Separate `check_agency_licence` and `check_permission_letter` tools would split the Bangladesh company check into overlapping tools. That is exactly the "overlap" failure Anthropic names. A `list_coverage` tool is unnecessary while a call to an uncovered country returns `could_not_check` with reason `no_official_register`. Coverage can also sit in the tool description and in the existing REST `GET /api/v1/countries`.

**E ignores the owner's decision.** The owner has decided on a standalone product, and the existing code already serves `/api/v1/visa/*` and `/api/v1/*` as separate REST surfaces (`navigator-bot/src/web/visa-api.ts`, `verify-api.ts`). Keeping the checks only inside the bot gives up the one asset other agents lack: official-site lookups behind CAPTCHAs and Browser Use. No evidence argues for E except "no external demand yet", and that has not been measured.

## 3. Ranking

1. **C, two tools, with three adjustments.** It matches the vendor pattern (split by subject, explicit inputs). It keeps schemas strict per subject, and it has no overlap problem. The tool-count evidence gives no reason to merge two well-separated tools.
   - Each result names follow-up checks it makes possible (the sponsor or employer from a visa record, ready to pass to `check_company`).
   - Both descriptions say "if the paper names both a visa and a company, call both in parallel."
   - Country is a required enum, and per-country required fields are spelled out in each tool's description, so missing fields return `input_required` with a named reason, not a guess.
2. **A, but only with explicit typed sections** (`verify({ visa?: {...}, company?: {...} })`, no free-text inference). This is effectively C with one function name. Choose it only if the caller-test below shows callers miss the second check on offer letters. A with free-text inference ranks lower, beside B, because it needs a model inside.
3. **D.** Harmless at 3 to 5 tools, but it brings overlap (agency vs company) and grows with countries. Use it only if the conditions below apply.
4. **B.** It costs the most, has the most failure layers, and repeats judgement the brief gives to the caller.
5. **E.** It conflicts with the owner's decision, and there is no measured reason for it.

## 4. When the recommendation flips

- **C to A (typed sections):** in a caller test, callers often check only one of visa or company when the paper names both. Another trigger is a third check type that is almost always needed alongside one of the existing two (Anthropic's "always called in sequence" test).
- **C to A (with inference) or B:** many callers turn out to be thin clients that forward raw photos with no model of their own (for example a WhatsApp relay or a no-code flow). Then someone has to extract the fields, and it would have to be us. Even then, prefer one extraction step plus deterministic routing over an agent loop.
- **C to D (split by country group):** the per-country inputs diverge so far that one schema becomes a union of many optional fields that allows invalid calls. Another trigger is the product growing toward 15 to 20 tools, at which point use namespaced toolsets, as GitHub does.
- **C to E:** no outside caller adopts the API, so maintaining MCP, OpenAPI and keys buys nothing beyond what the bot already does.

## 5. How to settle it with a test, not opinion

None of the cited studies tests 1 vs 2 tools on this kind of task. So run a small caller test before freezing the shape. Take about 20 inputs from `../03-caller-scenarios.md` and real papers: offer letters naming both, visa printouts only, agency names only, and forwards with injected text. Give them to Claude Sonnet and a GPT model under C and under A (typed sections). Measure:
- missed checks
- wrong or missing arguments
- extra calls
- tokens

C stays unless A wins clearly on missed checks.
