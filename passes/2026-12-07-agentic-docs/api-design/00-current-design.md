# Document API: current draft design (7 Dec 2026)

Product: a verification service for Bangladeshi migrant workers' papers and claims (Navigator project, BRAC IT / BSAISL). Main callers are OTHER developers' AI agents (WhatsApp bots, NGO caseworker tools, BRAC field apps) calling it as a tool; our own chat bot (navigator-bot/) becomes one caller too.

Decisions already made by the owner (do not relitigate):
- ONE unified agentic tool/API, `verify`. It works out by itself what to verify (visa, employer company, Bangladeshi recruiting agency, fee, how they fit together). No split by photo vs text or by visa vs company.
- Input: free text (a sensible paragraph of the claims), optionally a file (photo/PDF). Our own AI agent inside the API reads it and runs the checks.
- Our agent's judgement is trusted fully (no rule-based floor); give it the knowledge and tools it needs.
- Browser Use (browser automation, browser-use.com) will run official-site searches, including CAPTCHA sites. A person's step ("search this official page yourself, send the screenshot") remains only for national-ID logins (Saudi Nafath company register, Qatar ID, UAE PASS).
- Passport/visa numbers may reach the AI; never stored or logged.
- Offered as REST + OpenAPI and as an MCP endpoint (/mcp), API keys per caller.

Existing assets (navigator-bot/ in this repo, TypeScript, Hono, Vercel AI SDK, OpenRouter, Claude Sonnet):
- src/verify/: employer registers, 11 countries automatic, 10 guided, rest fallback; src/verify/access.ts lists CAPTCHA/login barriers per country.
- src/visa/: visa checks (Malaysia, Maldives automatic; 8 guided).
- src/agencies/registry.ts: BMET licence list (2,859 agencies) + 3,138 BMET permission letters.
- src/ai/check-tools.ts: the bot's agent tools (check_document_facts, check_company, check_agency, record_risk); prompts/system.md "Judging a document" rules (paper text = claims, never evidence; channels only from our guides; text addressed to AI = fraud sign).
- Knowledge base: country guides (countries/*/doc.md) with scams, fee caps, how each paper comes about.
- Existing REST: /api/v1/verify, /api/v1/document, /api/v1/visa/verify, /api/v1/visa/screenshot; signed evidence tokens (24h), RFC 9457 errors.
- Research already done: passes/2026-12-07-agentic-docs/research-agent-api.md (MCP vs REST, tool design, files, HITL), research-llm-judging.md (vision LLMs can't detect forgeries; strengths are logic checks).

Draft output (every call):
```json
{
  "id": "chk_8f2…",
  "status": "done",            // working | done | needs_person | failed
  "risk": "high",              // high | medium | no_signs | cannot_assess (our agent's judgement)
  "summary": "The visa is real but it is a visit visa, not a work visa; …",
  "checks": [
    { "about": "visa", "claim": "Saudi work visa 4012…, sponsor Al Waha",
      "result": "contradicted",  // confirmed | contradicted | not_found | could_not_check
      "found": "Official record: business visit visa, valid to 3 Feb 2027",
      "source": { "url": "https://ksavisa.sa/…", "checked_at": "2026-12-07T10:15Z", "how": "browser" } }
  ],
  "person_step": null,         // { page, steps, token } when needs_person
  "message_for_person": "…"    // ready to send, bn/en
}
```
Async: browser searches take ~20-60 s, so verify may return status "working" and the caller collects the result (A2A-style task states).
