# The question: should the API have AI reasoning inside it?

Product: an API that checks a Bangladeshi migrant worker's papers against official records: the visa (destination government), the foreign employer (company register), the Bangladeshi recruiting agency (BMET licence, permission letters, our cited press file). Callers: other developers' AI agents (MCP tools) and code (REST); our own WhatsApp/web bot (Claude Sonnet agent) is one caller. Owner: Abrar. He wants the whole thing "end-to-end agentic" and trusts model reasoning (no rule floors), but is unsure whether reasoning should sit inside the API or only in the caller.

Options:
- O1 Pure lookup (current draft, v2/30-design.md): check_visa / check_employer / check_agency + get_check. No judgement inside; typed fields; optional `compare_with` does field-by-field code comparison; the caller's AI judges.
- O2 Lookups + an optional AI judging tool (e.g. `assess(check_ids, what the paper/person says)` → risk + reasons, using our knowledge base). Caller chooses.
- O3 AI interpretation inside each lookup tool (each result carries an AI-written "what this means here"), no overall verdict.
- O4 One agentic `verify(paragraph + optional file)` with our own agent inside that decides what to check and judges (earlier design, v1: ../00-current-design.md).
- O5 AI inside only to understand input (free text/photo → fields), no judgement.

Already researched (read before working, don't redo): ../../research-agent-api.md, ../01-precedents.md, ../02-adversarial.md, ../03-caller-scenarios.md, ../04-architecture.md, ../v2/14-product-ops.md, ../v2/20-shape-evidence.md, ../v2/21-devils-advocate.md, ../v2/30-design.md. Eval of our bot judging papers: ../../eval-results.md. Knowledge base: countries/*/doc.md, agencies/.

Rules: cite URLs; mark search-snippet-only sources; separate evidence from your opinion; end with a ranked recommendation among O1-O5 (or a better option) and what would change your mind. Max ~1200 words. Don't commit anything.

## Update from the owner (7 Dec, mid-run)
The goal is to make OUR bot really good. Outside callers, liability to third parties and weak caller models are secondary. The caller that matters is our bot: a strong model (Claude Sonnet) that already has the knowledge base and its guide tools. Judge every option by: does it make our bot's answers about a person's papers more correct and more useful?
