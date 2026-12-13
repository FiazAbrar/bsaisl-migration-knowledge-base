# Document Verification API, round 2 brief (7 Dec 2026)

The owner (Abrar) narrowed the product. It is a STANDALONE API product: "Document Verification API", called by other developers' AI agents as tools (MCP + REST/OpenAPI), and by our own chat bot (navigator-bot/) as one caller among others. It does exactly two things:

- check_visa(country, details): is this visa / work permit on the official record, and what does the record say (type, occupation, sponsor/employer, validity, status).
- check_company(country, name/number): is this company registered and active in its country's official register, and what does the register say. Bangladeshi recruiting agencies count as companies (country "bd", BMET's licence list + permission letters).

OUT of the product: the overall judgement/risk and the migration knowledge (fee caps, scams, guides). Those belong to the caller (for our bot: its own agent + the knowledge base). So every result must be self-explanatory to a caller who knows nothing about migration: what the record shows, what it does NOT prove, source, when checked, data age.

Owner decisions (do not relitigate):
- Use Browser Use (cloud browsers, CAPTCHA solving, proxies) to run official-site searches, including CAPTCHA sites. A person's step ("search this page yourself, send the screenshot") only where a national-ID login blocks everything (Saudi Nafath company register, Qatar ID, UAE PASS). That step is the same tool called again with a token + screenshot.
- Passport/visa numbers may reach an AI provider; never stored or logged.
- Trust AI reasoning; no rule floors.

Earlier design work to reuse (it targeted an older "one verify(paragraph) with our own agent inside" design, so adapt, don't copy): ../01-precedents.md (KYC/A2A/MCP precedents), ../02-adversarial.md (abuse, privacy, injection), ../03-caller-scenarios.md (caller walkthroughs), ../04-architecture.md (Browser Use, scripts per site, async, existing-code map), ../../research-agent-api.md (MCP vs REST, files).

Existing code: navigator-bot/src/visa/ (catalog.ts: per-country visa checks, automatic for Malaysia and Maldives, guided elsewhere), navigator-bot/src/verify/ (catalog.ts, access.ts barriers, sources per register; 11 countries automatic), navigator-bot/src/agencies/registry.ts, navigator-bot/src/web/verify-api.ts and visa-api.ts, navigator-bot/src/docs/evidence.ts (tokens). Country guides: countries/*/doc.md.
