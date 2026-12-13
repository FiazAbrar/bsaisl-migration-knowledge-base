# What mature verification and agent APIs do, and what `verify` should borrow

Scope: the owner's decisions in `00-current-design.md` stand (one `verify` tool, free text plus optional file, agent judgement trusted, Browser Use, no storing of passport/visa numbers, REST plus MCP). This note only changes field shapes, enums and lifecycle.

Evidence marks: **[read]** = I read the official page. **[snippet]** = seen only in search-result summaries, not on the page itself. Not researched: Trulioo, ComplyAdvantage, OpenAI/Anthropic tool-result conventions. I also did not reach the A2A Artifact/Part section or Onfido's check-status list (both pages were cut off).

## 1. Keep the lifecycle separate from the verdict

Every mature API keeps "is the job finished" apart from "what did we conclude":
- Persona: inquiry status `created, started, pending, completed, failed, approved, declined, expired`. `completed` means the flow finished, and `approved`/`declined` is the decision layered on top. Verifications are `passed, failed, canceled`, and each check is `passed, failed, not_applicable` **[read]** (https://docs.withpersona.com/integration-guide-understanding-a-persona-api-payload).
- Stripe Identity: session `status` is `requires_input | processing | verified | canceled`, and the detail sits in a separate `last_error {code, reason}` **[read]** (https://docs.stripe.com/api/identity/verification_sessions/object).
- MCP tasks (2025-11-25, marked **experimental**): `working | input_required | completed | failed | cancelled`, and `failed` is for execution failure only **[read]** (https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks).

The draft mostly does this already (`status` vs `risk`). Two fixes:
- **Rename the status values to MCP's names:** `working | input_required | completed | failed | cancelled`. With these names a status maps one-to-one onto MCP tasks and A2A (`TASK_STATE_INPUT_REQUIRED`, etc. **[read]**, https://a2a-protocol.org/latest/specification/), so callers don't need a translation table. `needs_person` becomes `input_required` plus a filled `person_step`. `done` becomes `completed`.
- **Pin down what `failed` means.** Use it only when our service broke (model error, timeout). A finished run where no check could be done is `completed` with `risk: cannot_assess`. A contradicted visa is a normal result, not an error. MCP draws the same line: `isError: true` is for execution errors that the model can recover from, not for domain outcomes **[read]** (https://modelcontextprotocol.io/specification/2025-11-25/server/tools).

## 2. Per-check results need a stable reason code, not just prose

Precedents:
- Onfido/Entrust: `result` is `clear | consider`, a document `sub_result` is `clear | rejected | suspected | caution`, and below that a tree of breakdowns (`document_validation`, `fraud_analysis`, ...) where each node carries a result **[read, page truncated]** (https://documentation.identity.entrust.com/api/latest/).
- Persona checks: `name`, `status`, `requirement`, `reasons[]`, `metadata` **[read]**.
- Middesk review tasks: `key, category, name, label, sub_label, status (success|warning|failure|neutral), message, sources[]` **[read]** (https://docs.middesk.com/reference/task). Middesk tells customers to build rules on `status` first and use `sub_label` only when more detail is needed **[snippet]**. Middesk's own docs disagree on whether `neutral` exists **[snippet]**, a warning that enums drift.
- Sumsub: `reviewAnswer GREEN|RED`, `rejectLabels` such as `FORGERY`, and `reviewRejectType RETRY|FINAL` **[snippet]** (https://docs.sumsub.com/docs/receive-and-interpret-results-via-api).
- Veriff: `reasonCode` and `reason` are sent on declined or resubmission outcomes, and a resubmission limit exists **[snippet]** (https://devdocs.veriff.com/docs/granular-reason-codes).

The draft's `result` (`confirmed | contradicted | not_found | could_not_check`) is a good top level, similar to Onfido's `result`. It lacks a machine-readable reason, so a calling agent has to parse `found` prose to tell "visit visa, not work visa" apart from "name differs". Proposed check object:

```json
{
  "id": "c1",
  "about": "visa",                       // visa | employer | agency | permission_letter | fee | consistency | document
  "claim": "Saudi work visa, sponsor Al Waha",
  "claim_from": "document",              // text | document
  "result": "contradicted",
  "reasons": [{ "code": "visa_type_mismatch", "text": "Official record shows a business visit visa." }],
  "found": "Business visit visa, valid to 3 Feb 2027",
  "evidence": [ /* section 4 */ ],
  "retryable": false
}
```

Starter reason codes (lower snake case, like Stripe's `document_expired`):
- **contradicted:** `visa_type_mismatch`, `name_mismatch`, `sponsor_mismatch`, `visa_expired`, `company_inactive`, `agency_licence_expired`, `agency_licence_cancelled`, `fee_above_cap`, `salary_below_permission_letter`, `job_differs_from_permission_letter`.
- **not_found:** `visa_not_found`, `company_not_in_register`, `agency_not_licensed`, `no_permission_letter`.
- **could_not_check:** `site_unavailable`, `captcha_failed`, `needs_national_id_login`, `no_official_register`, `input_unreadable`, `missing_identifier` (for example, no visa number in the text).
- **Signs that aren't lookups** (they come from our knowledge base or the paper itself): `text_addressed_to_ai`, `known_scam_pattern`, `channel_not_official`.

`retryable` borrows Sumsub's RETRY vs FINAL distinction: `captcha_failed` is retryable, `visa_type_mismatch` is not. Document the codes as an open set and tell callers to treat an unknown code as its parent `result`.

## 3. Separate the judgement from the facts, explicitly

Persona and Sumsub keep check results (facts) apart from the decision, and the decision carries its own labels. In the draft, `risk` and `summary` float at the top with no link to the checks behind them. Group them:

```json
"assessment": {
  "risk": "high",                        // high | medium | no_signs | cannot_assess
  "reasons": ["visa_type_mismatch", "fee_above_cap"],
  "based_on": ["c1", "c3"],
  "summary": "..."
}
```

`based_on` lets a caseworker tool show why the risk is high, and makes "agent judgement trusted fully" auditable without adding a rule floor. Keep `risk` categorical. I found no verification API that returns an LLM-generated numeric confidence. ClaimReview's textual `alternateName` verdict on an ordinal scale **[read]** (https://schema.org/ClaimReview) is the closer model. My recommendation, not a sourced finding: don't add a `confidence: 0.83` field. Our agent can't calibrate it, and callers would threshold on it.

## 4. Evidence and provenance (W3C PROV, minimal)

PROV-O's core is an Entity (the record), an Activity (the lookup, with `startedAtTime`), an Agent (who did it), `used`, `wasGeneratedBy`, `wasAttributedTo`, and `hadPrimarySource` for first-hand records **[read]** (https://www.w3.org/TR/prov-o/). We don't need RDF, but the fields map cleanly. Replace `source` with an `evidence[]` array:

```json
{
  "kind": "official_register",          // official_register | registry_snapshot | knowledge_base | person_screenshot
  "publisher": "Saudi MOFA visa enquiry",
  "url": "https://ksavisa.sa/...",
  "retrieved_at": "2026-12-07T10:15:00Z",
  "data_as_of": null,                    // e.g. "2026-10-28" for our BMET licence snapshot
  "method": "browser",                  // browser | http | dataset | person
  "primary": true,                       // PROV hadPrimarySource: the issuing authority's own record
  "evidence_token": "evt_..."            // existing signed 24h token; screenshot behind it
}
```

The draft's single `source` can't express three things:
- **Stale snapshots:** a BMET licence list from 28 Oct isn't a live lookup.
- **Knowledge-base citations:** a fee cap is cited from a country guide, not a website.
- **Checks with two sources:** for example, an agency licence plus a permission letter.

`data_as_of` and `kind` close those gaps. Also add one top-level `verifier` block (the PROV Agent):
- `model`
- `prompt_version`
- `kb_commit`
- `registries_as_of`

With that block, a disputed result can be reproduced.

## 5. Async, polling, webhooks, idempotency

- **MCP:** declare `execution.taskSupport: "optional"` on `verify`, so task-aware clients get `taskId`, `pollInterval`, `ttl`, `createdAt`, `lastUpdatedAt`, and clients without task support get a blocking call **[read]**. Fill `_meta["io.modelcontextprotocol/model-immediate-response"]` with a line like "Checking the Saudi visa register; about a minute." The spec calls this provisional **[read]**. Tasks are experimental, so keep the blocking path working.
- **REST:** return `202` with the task body and a poll URL. Add an optional `wait` (seconds, up to ~25) so simple callers get the final result in one request. Offer an optional `callback_url` for webhooks. Stripe, Veriff and Persona all push status changes by webhook, and Persona calls webhooks the only reliable way to track status **[snippet]**. Stripe emits one event per status change (`identity.verification_session.processing`, `.verified`, `.requires_input`, ...) **[read]** (https://docs.stripe.com/identity/verification-sessions). Mirror that with `verify.completed` and `verify.input_required`, signed the same way as our evidence tokens.
- **Idempotency:** Stripe recommends an idempotency key when creating a session, so duplicates aren't created for the same person **[read]**. WhatsApp bots retry, so accept an `Idempotency-Key` header (REST) or `idempotency_key` argument (MCP) and return the same task.
- **Continuing, not restarting:** Stripe says to reuse the same session after an interruption, so failed attempts stay on one record **[read]**. A2A continues an `input-required` task by sending a new message with the same `taskId` and `contextId` **[read]**. So when the person sends the screenshot, the caller sends it to `POST /v1/verify/{id}/input` (MCP: `verify` with `task_id`), not to a new call. For a later re-check of the same papers, a new task with `recheck_of: "chk_..."` keeps the history linked.
- **Expiry:** `person_step` needs an `expires_at`. Stripe's hosted `url` is single-use and expires after 48 h, and Stripe says never to log it **[read]**. The same applies to our `person_step.token`.

## 6. Privacy: the result itself holds the numbers

The decision says passport and visa numbers are "never stored or logged". But the draft output echoes them in `claim`, and any async task must keep its result until the `ttl` runs out. Two borrowings:
- Mask identifiers in the stored copy (`4012****91`), and return the full value only in the synchronous response.
- Copy Stripe's `redaction` model, a `redaction.status` field plus a redact endpoint **[read]**. Offer `DELETE /v1/verify/{id}` and a short default `ttl` (for example 1 h), so a caller can drop a person's result at once.

Persona-style `metadata` or Stripe's `client_reference_id` help callers reconcile results with their own records, but Stripe warns against putting PII in metadata **[read]**. Say the same in our docs.

## 7. Input additions (all optional, no split of the tool)

```json
{
  "text": "...",
  "files": [{ "upload_id": "upl_..." }],   // or MCP resource / base64; allow 2-3 (visa + contract)
  "reply_language": "bn",                    // for message_for_person
  "context_id": "ctx_...",                   // A2A contextId: groups calls about one offer
  "client_reference_id": "case-123",         // no PII
  "callback_url": "https://...",
  "wait": 20
}
```

None of these tells the agent what to check, so the "one agentic tool" decision holds.

## 8. Versioning

Persona uses date-pinned API versions. Version `2025-10-27` changed what `included` returns by default **[read]**. A2A versions the protocol as major.minor, and patch releases don't affect compatibility **[read]**. Proposal:
- Keep `/v1` in the path.
- Echo `"api_version": "2026-12-07"` in every response, and let callers pin it with a header.
- Publish the output schema as MCP `outputSchema`. A server with an `outputSchema` must return conforming `structuredContent` and should also return the JSON serialised as text **[read]**.
- Adding a reason code or an `about` value is non-breaking, provided callers have been told to handle unknown values. Renaming or removing one is breaking.

## Summary of changes to the draft

1. `status`: `working | input_required | completed | failed | cancelled`.
2. Per check: add `id`, `reasons[{code,text}]`, `claim_from`, `retryable`, and replace `source` with `evidence[]` (`kind`, `retrieved_at`, `data_as_of`, `primary`, `evidence_token`).
3. Move `risk` and `summary` into `assessment {risk, reasons, based_on, summary}`. No numeric confidence.
4. Top level: add `verifier`, `api_version`, `created_at`, `updated_at`, `expires_at`, and `poll_after_ms`.
5. Add `Idempotency-Key`, `/input` continuation, `recheck_of`, `callback_url`, signed webhooks, `DELETE` / short `ttl`, and masking of identifiers in stored results.
