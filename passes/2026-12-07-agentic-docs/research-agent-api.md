# API design for AI agents as callers: document and employer checks

Research date: 7 Dec 2026. Question: how to shape the document-check API (visa checks and employer checks, Hono + OpenAPI 3 + API keys today) so that other developers' AI agents can call it as a tool. Sources are linked inline. "Read" means I opened the page. "Snippet" means I saw only search-result text.

## Answer in short

- **Ship both.** Keep REST + OpenAPI as the contract. Add a thin remote MCP endpoint (`/mcp`, Streamable HTTP) on the same Hono app, calling the same handlers. That is what Stripe, Twilio and GitHub do. Every major agent stack now reads MCP tools, but some developers will still wrap REST in their own function calls.
- **Use 4 tools, not 1 and not 10.** Two field-based checks (`verify_employer`, `verify_visa`), one tool that finishes the person's own search from a screenshot (`check_search_screenshot`), and one coverage lookup (`list_coverage`). Run document photos through a separate optional tool (`read_document`) because file passing is the weak point.
- **Use an explicit handle for the person's step.** Return the evidence token as an ordinary tool output and accept it as an ordinary argument on the follow-up call. The 2026-07-28 MCP spec now recommends exactly this pattern. Don't depend on elicitation or tasks.
- **Files: prefer references over bytes.** A model can't type out a base64 image. Bytes must come from the caller's code or the MCP client, never from the model's generated arguments.

## 1. MCP vs REST + OpenAPI

**Current spec.** The latest stable MCP revision is [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/changelog) (read). Changes that matter for us:
- MCP is now stateless. There is no `initialize` handshake and no `Mcp-Session-Id`. Cross-call state is carried by "explicit, server-minted handles passed as ordinary tool arguments". Servers must implement `server/discover`.
- Multi Round-Trip Requests (MRTR) replace server-initiated elicitation. A tool can return `resultType: "input_required"` plus `inputRequests` and an opaque `requestState`, and the client retries the call ([MRTR](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr), read).
- Tasks (long-running calls) moved out of the core into an optional extension, `io.modelcontextprotocol/tasks`, which uses polling via `tasks/get` ([SEP-2663](https://modelcontextprotocol.io/seps/2663-tasks-extension), snippet).
- `inputSchema` and `outputSchema` accept any JSON Schema 2020-12. Servers should list tools in a deterministic order (helps prompt caching). Dynamic client registration is deprecated in favour of Client ID Metadata Documents.

**Tools page** ([2026-07-28 tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), read):
- Tool definition fields: `title`, `outputSchema`, `annotations`.
- If a tool declares `outputSchema`, its `structuredContent` must conform to it. The tool "SHOULD also return the serialized JSON in a TextContent block" so older clients still work.
- Result content types: text, image (base64), audio, `resource_link` and embedded resource.
- Input-validation failures should come back as tool execution errors (`isError: true`) with actionable text, because the model can recover from those. Protocol errors are less recoverable.
- Clients "MUST consider tool annotations to be untrusted unless they come from trusted servers".
- Servers MUST "validate all tool inputs", "rate limit tool invocations" and "sanitize tool outputs".

**Auth** ([authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), read):
- Auth is OPTIONAL. When used, the server acts as an OAuth 2.1 resource server and must serve Protected Resource Metadata (RFC 9728).
- Tokens must be audience-bound, and the token must never go in the URL.
- Plain bearer API keys remain common in practice. Stripe accepts "agent API keys" as a bearer token for clients that can't do OAuth ([Stripe MCP](https://docs.stripe.com/mcp), read).

**Who supports MCP (Dec 2026)**

| Client | Remote MCP | What it uses | Source |
|---|---|---|---|
| Claude API (Messages) | Yes, beta header `mcp-client-2025-11-20`; Streamable HTTP or SSE; `authorization_token` | **Tools only** ("only tool calls are currently supported") | [MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector) (read) |
| Claude apps (claude.ai, Desktop, Code) | Yes, connectors; directory review | Tools, annotations, file extension (beta, listed connectors only) | [review criteria](https://claude.com/docs/connectors/building/review-criteria.md), [files](https://claude.com/docs/connectors/building/files.md) (read) |
| OpenAI Responses API | Yes, `mcp` tool type with `server_url` and `authorization`; Streamable HTTP or SSE; approvals on by default | Tools; billed as tokens only | [MCP guide](https://developers.openai.com/api/docs/guides/tools-connectors-mcp) (snippet) |
| OpenAI Agents SDK | `HostedMCPTool` (OpenAI calls the server) or `MCPServerStreamableHttp` (your process calls it) | Tools | [Agents SDK MCP](https://openai.github.io/openai-agents-python/beta/mcp/) (snippet) |
| ChatGPT / Codex | Yes, apps and plugins (Stripe ships one) | Tools; file params via `openai/fileParams` | [Stripe MCP](https://docs.stripe.com/mcp), [Apps SDK ref](https://developers.openai.com/apps-sdk/reference) (snippet) |
| Gemini API / SDKs | Experimental SDK helper (`mcpToTool`); remote MCP in Managed Agents (Jul 2026) | Tools only (per a third-party page) | [Google blog](https://blog.google/innovation-and-ai/technology/developers-tools/expanding-managed-agents-gemini-api/), [FastMCP](https://gofastmcp.com/docs/integrations/gemini) (snippet) |
| Vercel AI SDK | `createMCPClient` from `@ai-sdk/mcp`, HTTP transport | Tools | [ai-sdk.dev](https://ai-sdk.dev/docs/reference/ai-sdk-core/create-mcp-client) (snippet) |
| LangChain | `langchain-mcp-adapters`, `streamable_http` transport, custom headers | Tools | [LangChain MCP](https://docs.langchain.com/oss/python/langchain/mcp/index.html) (snippet) |

Takeaway: **tools are the common denominator.** Resources, prompts, elicitation and tasks aren't safe to rely on, because the Claude API connector and Gemini use tools only. Client support for the 2026-07-28 revision is still uneven: Claude's file feature requires it, and a third-party note says Vercel tries it first and falls back. So the server should serve both 2025-11-25 and 2026-07-28. The official TypeScript SDK (`@modelcontextprotocol/server` 2.x) does this.

**What API companies do**
- **Stripe:** hosted `mcp.stripe.com` (Streamable HTTP), OAuth or agent API keys, and the REST API kept as the core. About 15 tools, using generic `stripe_api_read` / `stripe_api_write` to avoid context bloat. Some actions need "human confirmation": Stripe returns a URL, the person approves, and the agent retries ([docs](https://docs.stripe.com/mcp), read). That is the same shape as our `needs_your_step`.
- **Twilio:** started by generating tools from OpenAPI (about 1,800+ endpoints, filtered by service). Its hosted server now uses 2 tools in a search-then-retrieve workflow ([Twilio MCP docs](https://www.twilio.com/docs/ai/mcp), [blog](https://twilio.com/en-us/blog/developers/introducing-twilio-mcp-skills), snippets). The lesson: auto-generating one tool per endpoint was abandoned.
- **GitHub:** remote server at `api.githubcopilot.com/mcp/`, bearer token ([host integration](https://huggingface.co/spaces/harvesthealth/github-mcp-server/blob/94d2c4f958ed9f10af49740f165036802b76f6f3/docs/host-integration.md), snippet).
- **Cloudflare:** `workers-oauth-provider` v1 supports 2026-07-28, and `McpAgent` is now marked legacy ([changelog](https://developers.cloudflare.com/changelog/post/2026-10-01-workers-oauth-provider-1x/), snippet).

**Recommendation**
- Keep the Hono REST API and OpenAPI spec as the source of truth.
- Add `POST /mcp`, stateless, answering in JSON, with the same API key as `Authorization: Bearer`.
- Hand-write 4 or 5 tools that call the existing handlers. Don't auto-generate from OpenAPI.
- Skip OAuth until we want a Claude or ChatGPT directory listing. The listing is what unlocks Claude's file transfers.
- Publish in the OpenAPI spec, per operation, a `description` written for agents (see section 2).

## 2. Tool design guidance

Sources:
- Anthropic, [Writing effective tools for agents](https://www.anthropic.com/engineering/writing-tools-for-agents), 11 Sep 2025 (read)
- Anthropic, [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/implement-tool-use) (read)
- OpenAI, [Function calling](https://developers.openai.com/api/docs/guides/function-calling) (read)
- Claude [connector review criteria](https://claude.com/docs/connectors/building/review-criteria.md) (read)

What they say:

- **Number of tools.** "More tools don't always lead to better outcomes." Build a few tools around whole workflows. OpenAI's soft limit is "fewer than 20 functions available at the start of a turn". Anthropic: "Consolidate related operations into fewer tools", and "Combine functions that are always called in sequence" (OpenAI).
- **Split read from write.** The Claude directory rejects catch-all tools that mix safe and unsafe methods. Every tool needs a `title`, and read-only tools need `readOnlyHint: true`. Names must be 64 characters or fewer.
- **Naming.** Namespace by service, e.g. `github_list_prs`. Claude API tool names must match `^[a-zA-Z0-9_-]{1,128}$`, so **no dots** even though MCP allows them. Use unambiguous parameter names (`user_id`, not `user`).
- **Descriptions.** "By far the most important factor": at least 3 to 4 sentences, saying what the tool does, when to use it and when not to, what each parameter means, and what the tool does *not* return. Apply OpenAI's "intern test". `input_examples` help with format-sensitive inputs, such as registration-number formats.
- **Schemas.** Use enums to make invalid states impossible (OpenAI's example: separate `on`/`off` booleans allow contradictory calls). OpenAI strict mode requires `additionalProperties: false` and every field listed as required, with optional fields typed as nullable. Don't ask the model for values code already knows.
- **Responses.** "Return only high-signal information." Prefer readable names over opaque IDs. Offer a `response_format: concise | detailed` choice.
- **Size.** Claude Code caps MCP output at 25,000 tokens by default and warns above 10,000 ([Claude Code MCP](https://code.claude.com/docs/en/mcp), snippet). Paginate and truncate with sensible defaults.
- **Errors.** "Prompt-engineer your error responses" so they state "specific and actionable improvements". Generic "Bad Request" fails Claude directory review.
- **Descriptions must not steer the model.** No instructions to call other tools, no behaviour overrides, no hidden text. This is a review rule.
- **Evaluate.** Test the tools with realistic multi-step tasks and read the transcripts.

Applied to us:
- **Keep employer and visa as separate tools.** They take different inputs and have different official sources. One `check_document` tool would need a big union schema, and that is exactly what models fill wrongly.
- **Keep the person-step follow-up as its own tool.** It has a different input: a token plus a screenshot.
- **Return the human message as a field, not as instructions.** Put a ready-made `message_for_person` (in the requested language) beside structured fields. The agent decides whether to use it. The tool description says it is "text you may show the person", not a command to the agent.
- **Make errors self-correcting.** For example: "country 'sa' needs `visa_number` (10 digits) or `border_number`; you sent `passport_number` only. Passport numbers are not accepted." And: "This register has no automatic check; call again with `mode: guided` to get the official page and steps."

## 3. Files in tool calls

- **The model can't send the bytes.** Tool arguments are JSON written by the model. MCP's 2026-07-28 core has no binary input type. The MCP blog's proposal marks a file argument with `x-mcp-file` "so the client fills it in rather than the model" ([MCP blog, 10 Nov 2026](https://blog.modelcontextprotocol.io/posts/exploring-file-uploads-and-downloads-in-mcp/), read). A model can't reproduce a base64 image it was shown, so base64 arguments only work when the *developer's code* fills them.
- **MCP files extension** (`io.modelcontextprotocol/files`) is experimental. Small files go inline (`data`, up to `maxInlineBytes`). Larger ones use `upload_required` → PUT to a signed URL → retry with `requestState`.
- **Claude supports the extension in beta, with conditions** ([Claude files](https://claude.com/docs/connectors/building/files.md), read):
  - Only for connectors listed in the directory, with Anthropic-approved storage hosts.
  - Up to 10 files per call, and a 60-second response limit.
  - Not available to zero-data-retention or HIPAA organisations.
  - The docs say: "keep target URLs ... inline file data ... out of logs".
- **ChatGPT apps** mark file arguments with `_meta["openai/fileParams"]`. ChatGPT then passes `{download_url, file_id, mime_type, file_name}` ([Apps SDK reference](https://developers.openai.com/apps-sdk/reference), snippet; forum reports of mobile bugs).
- **Model-side limits** if the agent itself looks at the image:
  - Claude: up to 8000×8000 px per image, a request limit around 32 MB, and up to 100 PDF pages for 200k-context models; sources disagree on the per-image byte limit ([vision](https://platform.claude.com/docs/en/build-with-claude/vision), snippet).
  - OpenAI function outputs can return `input_image` / `input_file` arrays ([API ref](https://developers.openai.com/api/reference/resources/responses/methods/create.md), snippet).

**Practical for us (in order):**
1. **Fields first.** Most callers are multimodal agents. They read the paper themselves and call `verify_visa` / `verify_employer` with typed fields. No file leaves the caller, which is best for privacy.
2. **REST multipart for developers' code.** `POST /v1/document` and `/v1/visa/screenshot` already take uploads. In function calling, the model passes the caller's own attachment reference and the developer's code posts the bytes. Document this pattern in the OpenAPI description.
3. **MCP: accept `image_url` (https, short-lived) or `image_base64` with a hard cap.** Use about 5 MB decoded and JPEG/PNG/WebP/PDF only. Add `x-mcp-file` / `openai/fileParams` on a *new* tool later, once listed. Claude's docs warn that adding a file argument to an existing tool can break it.
4. **Delete after use.** Fetch any URL once, process in memory, never store, never log the URL. Refuse private IPs (SSRF) and redirects.

## 4. Human-in-the-loop (`needs_your_step`)

Options:
- **Explicit handle (recommended).** The spec's "Stateful Tools" guidance (read): return a handle, accept it as an argument, state its lifetime in the tool description, return a tool execution error on expiry "so the model can recover". Our `evidence_token` already is this.
- **MRTR URL-mode elicitation.** The server returns `input_required` with an `elicitation/create` in url mode, the client opens the page for its user, then retries with `requestState`. This doesn't fit us:
  - The person's search can take minutes to days.
  - The MCP client's user is often a developer's bot backend, not the migrant.
  - The Claude API connector and Gemini support tools only.

  Treat it as an optional extra for clients that declare elicitation.
- **Tasks extension.** For long server-side jobs with polling. We don't need it: our automatic checks finish in seconds. If a register is slow or down, return `cannot_check` with `retry_after_seconds`.
- **Stripe's human confirmation** works the same way as our token: a URL for the person, then the agent retries. Stripe's docs say the user "need[s] to tell the agent to retry". Agents handle "do X, then call Y with token Z" well when the result says so explicitly in structured fields.

**Token hardening.** The MRTR spec says state passed through clients is attacker-controlled. Protect it with HMAC/AEAD and include the authenticated principal, a short expiry, and a digest of the original request.

Ours (`src/visa/screenshot.ts`, `src/docs/evidence.ts`) is HMAC-signed with a 24-hour expiry and carries only country plus the last 4 characters, which is good. It is not bound to the API key. **Add the API key name to the signed body** so another caller can't redeem a token.

## 5. Trust and safety

- **Provenance on every check.** For each official source return `{name, url, authority, fetched_at, method: automatic|person_screenshot|not_checked}`, plus `checked_at` and `data_as_of` where the register states one.
- **Never claim "genuine".** The verdict enum is already right. Add a fixed `limits` string, e.g. "A register match shows the company exists and is active; it does not prove this job or this paper is genuine." This matches the folder's finding that vision models detect forgeries at about chance (`research-llm-judging.md`).
- **Prompt injection.** OpenAI warns "a malicious server can exfiltrate sensitive data from anything that enters the model's context" ([MCP guide](https://developers.openai.com/api/docs/guides/tools-connectors-mcp), snippet). Stripe warns about prompt injection when combining servers. So:
  - Never echo free text read from the user's paper or screenshot into `message_for_person` or `reasons`.
  - Return extracted values only as typed, length-capped fields under `read_from_document`, labelled "untrusted: as printed".
  - Reasons are fixed codes plus our own templated sentences.
  - Never return URLs or phone numbers taken from the paper as "where to check". Official channels come from our source list only.
  - Flag text addressed to an AI as `reasons: ["instructions_in_document"]`.
- **Annotations.** Mark the check tools `readOnlyHint: true`, `openWorldHint: true` (they call outside registers), `idempotentHint: true`. Note that clients treat annotations as untrusted hints.
- **Keys and limits.**
  - One API key per integrating agent or app, and a separate key per environment.
  - Per-key rate limits, returned as `RateLimit-Policy` / `RateLimit` headers ([IETF draft -12](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/12/), snippet). In MCP, also return them as an `isError` text the model can act on ("rate limit: retry after 30 s").
  - Per-key quotas on automatic register lookups, to protect the official sites we query.
- **Privacy.**
  - Data minimisation: don't accept full passport numbers at all. Where a register needs the visa number, use it only in memory for the outbound query. Logs keep only key, country, tool and verdict (already the case).
  - Images are processed in memory and dropped. Say so in each tool description and in the privacy notice, because agent developers will ask.
  - Don't put identifiers in `x-mcp-header`: the spec warns against PII in headers.
  - MCP traffic goes through the caller's model provider. Note in the docs that the Claude MCP connector is not zero-data-retention eligible.
- **Versioning.**
  - REST: keep the `/api/v1` path, use additive changes only, and announce deprecations with a `Sunset` header.
  - MCP: serve both protocol revisions. Add tools rather than changing existing input schemas (Claude's warning about adding file arguments). Put `schema_version` in every structured result. Keep tool order deterministic.

## Recommended shape

Namespace prefix: `migrant_docs_` (or a short product name). Underscores only. Every tool: `readOnlyHint: true`, `openWorldHint: true`, `outputSchema` defined, and JSON also returned as text.

**Shared output (`CheckResult`)**
```
schema_version: "1"
verdict: found_active | red_flag | cannot_confirm | cannot_check | needs_your_step
reasons: [{code, text}]            // our codes and templated sentences, never document text
record?: {name, status, registration_number_last4?, occupation?, employer_name?, valid_until?}  // as the official source states it
sources: [{name, url, authority, method, fetched_at}]
next_step?: {                      // only for needs_your_step
  official_url, steps: [string], evidence_token, expires_at,
  then_call: "migrant_docs_check_search_screenshot"
}
message_for_person: {lang, text}   // ready-made, safe to show; agent may rephrase
limits: string                     // what this result cannot show
retry_after_seconds?: number       // cannot_check because the source is down or slow
```

**Tools**

1. `migrant_docs_list_coverage`
   - Input: `{country?: ISO2, check?: "employer"|"visa"}`.
   - Returns, per country: which checks exist, `automatic` or `guided`, accepted identifiers with formats and examples, and the official source.
   - Description: call it first when unsure what a country needs. Small output, no pagination needed.
2. `migrant_docs_verify_employer`
   - Input: `{country: enum, registration_number?: string, company_name?: string, company_name_local?: string, lang?: "en"|"bn", response_format?: "concise"|"detailed"}`.
   - Needs one of number or name; an error says which.
   - Returns `CheckResult`.
   - Description: checks the official company register only. It doesn't check recruiting agencies (that needs a separate check), job offers or visas.
3. `migrant_docs_verify_visa`
   - Input: `{country: enum, visa_number?: string, application_number?: string, sponsor_id?: string, lang?, response_format?}`.
   - No passport-number field. The description says passport numbers are refused and not stored.
   - Returns `CheckResult`. Guided countries return `needs_your_step` with `next_step`.
4. `migrant_docs_check_search_screenshot`
   - Input: `{evidence_token: string, image_url?: string, image_base64?: string, media_type?: enum}`.
   - Exactly one image source, at most 5 MB.
   - Returns `CheckResult`. Its `comparison` covers same entity, official site and status. `read_from_document` is marked untrusted.
   - An expired or foreign token gives an `isError` that says to call the verify tool again.
5. (optional, later) `migrant_docs_read_document`
   - Input: the same image fields plus `country?`.
   - Returns the typed fields read from the paper, as untrusted values, plus `suggested_checks` (which tool to call with which fields).
   - It doesn't judge. Keeping reading separate from checking keeps each tool narrow, and lets agents that can see images skip it.

REST mirrors these as today: `/api/v1/verify`, `/api/v1/visa/verify`, `/api/v1/document`, `/api/v1/visa/screenshot`, `/api/v1/countries`. One change helps agents: unify both screenshot endpoints behind one token type, so there is one follow-up tool.

## Caveats on sources

- **Read in full:** the MCP spec pages, the Anthropic tool posts and docs, the OpenAI function-calling guide, and the Stripe and Claude connector docs.
- **Search snippets only:** Gemini, Vercel, LangChain, Twilio, GitHub, Cloudflare, the OpenAI Agents SDK and ChatGPT file params. Check these before quoting them externally.
- **Conflicting:** Claude's per-image byte limit and Claude Code's behaviour above the 25k-token cap; sources disagree on both.
