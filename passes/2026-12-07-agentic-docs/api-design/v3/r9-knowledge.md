# r9: Where the migration knowledge lives, and how it reaches whoever judges

Angle: the knowledge base (guides, fee caps, scams, how genuine papers come about) is what makes a judgement good. Per the owner's update, the caller that matters is our own Sonnet bot. Question: at the moment the bot interprets a record, how does it best get the right knowledge: read guides itself, receive it inside tool results, or hand off to a judge that holds it? Outside callers come last (section 4).

## 1. Bottom line

The bot needs no new judge. It needs the check tools to **push the matching knowledge into their results**: the KB sections that say what this record means, served from the same synced KB copy, not from facts copied into code. That is O1 with knowledge attached to results. It is not O3: no model writes the text, so it is a lookup, not an interpretation. Our traces show the bot reliably pulls the obvious country sections but skips the less obvious ones it was told to open (the dalal-scams guide, the agencies guide).

## 2. Evidence from our own bot

**What the bot read while judging papers** (eval runs of 7 Dec, `navigator-bot/evals/results/documents-2026-12-07-10-*/*.md`, the "sections:" line of each case, counted by me):
- In all 10 readable cases it opened 3 to 10 sections of the Saudi guide (the fee maximum, the attested demand letter and "before you pay anyone" every time; "Visit, tourist… to work" for the visit-visa case; "Your passport" for the passport case). Pull works for the obvious country sections.
- Step 4 of the prompt (`prompts/system.md` line 108) tells it to open "the dalal scams guide's sections on fake papers". It did so in **1 of 10** cases (sa-clean).
- It opened the **agencies guide in 0 of 10**, including sa-cancelled-agency. `check_agency` returns BMET's licence list and permission letters (`src/agencies/registry.ts`) but not the guide's documented red flags or press items. So the agency's press history never reached the judgement.
- Limits: 12 made-up Saudi cases, one run each, and the outcomes were still right. This shows what was read, not that the missing reads changed a verdict.

**Knowledge copied into code goes stale.** The fixed fee check uses `feeCapBdt: 165000` in `src/verify/catalog.ts`, set for one country only. The Saudi guide (`countries/saudi-arabia/doc.md`, the section on the legal maximum) holds what the number leaves out: the minister said in October 2026 that new country-by-country maximums are coming; two BMET permission letters cap the agency's take at Tk 50,000 and Tk 58,610; a domestic worker should pay nothing. The guide updates within about 15 minutes of a merge (`KB-STRUCTURE.md`, `src/kb/service.ts`). The code value updates only when someone edits it.

## 3. Outside evidence on push vs pull

- **Vercel, Next.js agent evals** [read] (https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals). The task needed docs absent from training data. Results: baseline 53%; an on-demand skill 53%, because it was never invoked in 56% of cases; the skill plus explicit instructions to use it 79%; an 8 KB always-present index pointing to retrievable files 100%. Their advice: "an index pointing to retrievable files works as well as full docs". Caveats: one vendor, a coding task, no independent replication. It matches our 1-in-10 dalal-scams read: knowledge the model must decide to fetch often isn't fetched.
- **Anthropic, writing tools for agents** [read] (https://www.anthropic.com/engineering/writing-tools-for-agents): return "only high signal information", consolidate operations behind a tool, and "steer agents with helpful instructions" in responses. This supports putting knowledge in tool results.
- **Skills** (Anthropic [read] https://platform.claude.com/docs/en/build-with-claude/skills-guide; OpenAI [snippet] https://developers.openai.com/api/docs/guides/tools-skills). Anthropic's skills need the code-execution tool and an uploaded bundle per workspace, and a new version is a full re-upload. Our bot runs Sonnet through OpenRouter on the AI SDK with its own tools, so skills add a container and a second copy of the KB for no gain over `read_sections`. Skip.
- **MCP resources and prompts** [read] (https://modelcontextprotocol.io/specification/2025-11-25/server/resources, …/server/prompts). Resources are "application-driven" and prompts "user-controlled", so neither makes the model fetch on its own. Irrelevant to our bot.

## 4. How Stripe, Cloudflare and Twilio deliver knowledge (secondary for us)

- **Stripe** [read] (https://docs.stripe.com/building-with-llms.md): an MCP server with a documentation-search tool, `.md` versions of every docs page, llms.txt, and a skills catalog at `/.well-known/skills/index.json`. Its plugin "bundles the Stripe MCP server and agent skills and automatically updates them".
- **Cloudflare** [read] (https://developers.cloudflare.com/docs-for-agents/index.md): a search endpoint, `/index.md` pages, `Accept: text/markdown`, llms.txt and llms-full.txt (site-wide and per product), a skills repo, and a docs MCP server.
- **Twilio** [read] (https://twilio.com/en-us/blog/developers/introducing-twilio-mcp-skills): two MCP tools (`twilio__search`, `twilio__retrieve`), plus skills shipped as Claude Code, Cursor and Codex plugins.
- All three target coding agents that a developer installs. None puts domain knowledge inside runtime tool results.
- **llms.txt**: 97% of 137K sites' llms.txt files were never requested, and no provider has committed to parsing it (Ahrefs, a vendor study) [snippet] (https://ahrefs.com/blog/llmstxt-study/).
- **MCP server instructions**: Claude Code passes them into the model's context (seen directly in this session). The LangChain adapter discards them [snippet] (https://reference.langchain.com/python/langchain-mcp-adapters/server_info).
- What reaches every outside caller with zero work on their side, and updates with the KB: a `read_guide_sections` tool on the API (what Stripe, Cloudflare and Twilio do), knowledge inside results, and short server instructions. Skills, plugins and llms-full.txt are snapshots the caller must refresh.

## 5. Options for our bot, judged by "more correct and more useful answers"

| Where knowledge enters | Fresh with the KB? | Reaches the judgement reliably? | Cost |
|---|---|---|---|
| A. Bot pulls with `read_sections` (today) | yes | country sections yes; other guides rarely (1/10, 0/10) | none |
| B. Check results carry `guide_refs`: 2 to 4 section ids plus short cited excerpts, picked by code from country, document or visa type, agency RL and the result (e.g. visit visa → "Visit… to work"; agency → its agencies-guide entry and press items) | yes, same KB copy | yes, it arrives with the record | a mapping table (record kind to section headings), roughly 0.5 to 2k more tokens per check |
| C. Facts copied into code (fee cap today) | no | yes | edits on every KB change |
| D. O2 judge: a second Sonnet with the same KB and prompt | yes | yes for what it reads, but it faces the same pull problem | a second loop, more cost and latency; the bot loses the conversation context it judges with |
| E. Skills, MCP resources, llms.txt | snapshot or not model-driven | no | no gain for us |

My opinion: B gives the bot what O2 would, without a second model. O2's judge would be the same model with the same KB, reading the same sections. The only thing it adds is a fixed retrieval step, and B adds that step without the cost. For our bot, "O1 + knowledge served alongside" equals O2 in what knowledge reaches the judgement, and beats it on context: the bot knows the person and the conversation, and the judge would not. Unmeasured: no eval has compared A with B.

Design notes for B:
- Excerpts come from guide text with their fact ids, so the bot's existing number check (`session.seen`) and source markers still apply.
- The mapping keys on section **headings**, not ids, because ids change on every rebuild. A heading that disappears should fail the PR check, like a vanished guide does now.
- Retire `feeCapBdt` in favour of a `guide_refs` entry pointing to the legal-maximum section. Alternatively, generate the number from a `rules` row in the country's facts.csv, so the guide stays the only source.
- For outside callers, the same `guide_refs` plus a `read_guide_sections` tool serve them at no extra cost.

## 6. Ranked recommendation (from this angle)

1. **O1 with knowledge attached to results (B), plus `read_sections` as now.** It fixes the observed gap (agency red flags, scam guides) and keeps every fact fresh from one source.
2. **O5** (AI only to read input into fields), if photo-to-fields proves error-prone. It is neutral on knowledge.
3. **O2.** It adds nothing for our bot that B doesn't. Keep it only for outside callers or code callers with no model.
4. **O3.** AI-written meaning per result: a second model paraphrasing the KB, a new source of drift.
5. **O4.** It hides the knowledge path inside a second agent and repeats D's context loss.

## 7. What would change my mind

- An A/B on the 12 cases plus agency and scam cases, 3 to 5 runs each, comparing A with A+B. If B changes no verdicts or reply points, B is only a tidy-up. Then a prompt fix ("open the agency's entry in the agencies guide") is enough.
- If excerpts in results make the bot quote them instead of reading the section in full, cut B to ids and headings only, Vercel's "index" form.
- If a separate judge (D), given the same traces, catches scams the bot missed in a blind eval, rank O2 above B.
