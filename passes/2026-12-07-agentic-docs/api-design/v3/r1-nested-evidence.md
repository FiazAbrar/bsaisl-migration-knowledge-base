# Nested agents vs one agent with tools: what the evidence says

Angle: measured evidence on putting a second AI inside a tool (O2, O3, O4, and O5 in part) compared with one agent that calls plain tools (O1). Judged by the owner's update: does it make our bot's answers about a person's papers more correct and more useful? Our bot is Claude Sonnet with the guide tools, `look_at_document`, `check_document_facts`, `check_company`, `check_agency` and `record_risk` (`navigator-bot/src/ai/check-tools.ts`). That is already one agent with lookup tools, and it scored 12 of 12 on the first document set at about 7 cents a paper (`../../eval-results.md`).

Source marks: **[read]** means I read the page myself, **[abstract]** means only the abstract, **[snippet]** means a search snippet only. v2/20-shape-evidence.md already cites Anthropic, MAST, LangChain and OpenAI briefly. This file adds the numbers and the studies from 2025 and 2026.

## Evidence

**1. Anthropic, multi-agent research system (June 2025) [read].** https://www.anthropic.com/engineering/multi-agent-research-system
- Agents use about 4× the tokens of chat, and multi-agent systems about 15×.
- An Opus 4 lead with Sonnet 4 sub-agents beat a single Opus 4 agent by 90.2% on Anthropic's internal research eval. On BrowseComp, token usage alone explained 80% of the variance in performance, and three factors explained 95%. So most of the gain is extra compute spent on broad, parallel search.
- The system is a poor fit for "domains that require all agents to share the same context or involve many dependencies between agents". It also says "agents are stateful and errors compound".
- To avoid a "game of telephone", sub-agents write their output to a file and pass back a reference, so the lead never rewrites it.

**2. Cognition, "Don't Build Multi-Agents" (12 June 2025) [read].** https://cognition.com/blog/dont-build-multi-agents
- Principle 1: "Share context, and share full agent traces, not just individual messages." Principle 2: "Actions carry implicit decisions, and conflicting decisions carry bad results."
- The default is "a single-threaded linear agent".
- The one sub-agent use it accepts is Claude Code's: the sub-agent is "only tasked with answering a question", and it is useful because it keeps that search out of the main agent's history.

**3. Google Research and MIT, "Towards a Science of Scaling Agent Systems" (arXiv 2512.08296, v2; Google blog 28 Jan 2026) [read, first 100k characters].** https://arxiv.org/html/2512.08296v2 , https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/
- The study covers 180 configurations: four benchmarks, and nine models including Claude Sonnet 3.7, 4 and 4.5, GPT-5 and Gemini 2.5.
- On PlanCraft, a sequential task where each step depends on the last, every multi-agent variant did worse than one agent, by 39% to 70%. On Workbench, a tool-use benchmark, the change ranged from +5.7% to −1.2%. On Finance-Agent, which splits into parallel parts, the centralised multi-agent setup gained 80.8%.
- Once a single agent scores above about 45%, coordination gives "diminishing or negative returns" (β̂ = −0.404, p < 0.001).
- Success per 1,000 tokens: 67.7 for one agent against 13.6 to 42.4 for the multi-agent setups. Overhead was 58% to 515% more than one agent.
- The paper's "error amplification" measure (multi-agent failure rate divided by single-agent failure rate) was 17.2× for independent agents and 4.4× with a central orchestrator. Once other metrics were controlled for, its own effect was not significant (p = 0.44), so don't quote it alone.

**4. Tran and Kiela, arXiv 2604.02460 (April 2026) [abstract].** https://arxiv.org/abs/2604.02460
- When reasoning tokens are held equal, one agent "consistently match[es] or outperform[s]" multi-agent systems on multi-hop reasoning.
- They explain it with the data processing inequality: every handoff can only lose information. Multi-agent systems catch up only when the single agent's context use degrades or when they spend more compute.

**5. MAST, "Why Do Multi-Agent LLM Systems Fail?" (arXiv 2503.13657, v3 Oct 2025) [read, first 100k characters].** https://arxiv.org/html/2503.13657v3
- The study covers 1,600+ traces from 7 frameworks, with 14 failure modes and annotator agreement of κ = 0.88. Failure rates were 41% to 86.7% on 7 open-source multi-agent systems.
- The failure modes that would matter in a tool with an AI inside: no or incomplete verification (8.2%), incorrect verification (9.1%), reasoning-action mismatch (13.2%), failing to ask for clarification (6.8%), and information withholding (0.85%).
- Gains over single agents are "often minimal". The text gives no head-to-head numbers.

**6. LangChain, multi-agent benchmark on τ-bench (10 June 2025) [read].** https://www.langchain.com/blog/benchmarking-multi-agent-architectures
- With GPT-4o, one agent did slightly better than the multi-agent setups with one distractor domain and dropped sharply from two onward.
- The supervisor design lost mainly through "translation": it paraphrased the sub-agent's answer. A `forward_message` tool that passes the answer through verbatim, plus removing handoff clutter, raised the supervisor's score by "nearly 50%". The scores are shown only in charts.

**7. Who&When (ICML 2025, arXiv 2505.00212) [abstract].** https://arxiv.org/abs/2505.00212
- On failure logs from 127 multi-agent systems, the best automated method found the agent responsible for a failure 53.5% of the time and the decisive step 14.2% of the time. Debugging nested agents is much harder than debugging one trace.

**8. Single agent plus skills.**
- arXiv 2601.04748 (Jan 2026): turning a multi-agent system into one agent with a skill library kept accuracy competitive and cut tokens by about 54% and latency by about 50% **[snippet for the numbers; abstract for the claim]**. Choosing among skills breaks down sharply once a library has many look-alike skills. https://arxiv.org/abs/2601.04748
- arXiv 2604.01608 claims 1.4× to 8× lower cost **[snippet]**. https://arxiv.org/abs/2604.01608

**9. OpenAI Agents SDK docs [read].** https://openai.github.io/openai-agents-python/multi_agent/
- Use agents as tools for "a bounded subtask" that should not take over the conversation.
- Code orchestration is "more deterministic and predictable, in terms of speed, cost and performance".

**10. Prompt Infection (arXiv 2410.07283, 2024) [snippet].** https://arxiv.org/abs/2410.07283
- Injected prompts spread from one LLM agent to the next. The authors found multi-agent systems "highly susceptible", and no single defence was enough on its own.

## What the evidence agrees on

Sub-agents pay off under two conditions: (a) the work is broad and parallel, or (b) it would overflow one agent's context. Then the main agent gets back a short answer to a narrow question. In every other case they lose to one agent with tools on accuracy per token, cost and latency. They lose most on sequential, state-dependent work and when the single agent is already strong (above about 45%). The loss comes from handoffs: summaries drop information, and the receiving agent paraphrases.

## Applied to our options (my opinion, for our bot as the caller)

Checking a person's papers is sequential and depends on context. The bot reads the paper and hears what the person says. It looks up the visa, then the employer, then the agency, and judges the result against the guide for that country. Our single agent is far above the 45% line (12 of 12, though on easy, made-up cases).

- **O4 (`verify` with our own agent inside)**: this is the PlanCraft pattern, with two copies of the same model and the same knowledge base. The inner agent would get a paragraph about the paper instead of the photo and the whole conversation, which is the data processing inequality loss in Tran and Kiela. The outer bot then paraphrases the inner verdict, which is LangChain's telephone loss. Expect roughly 2× to 6× the tokens, worse latency on WhatsApp, two traces to debug (Who&When), and a second place where text on the paper can steer a model. Our bot already caught the injection case by itself. Nothing in the evidence predicts a gain.
- **O2 (optional `assess` tool)**: for our bot, this asks Sonnet to call Sonnet to judge what it already holds, with less context. Same loss as O4 on a smaller scale. It only helps if `assess` brings in something the bot lacks. That is better solved by giving the bot that thing directly (a guide section, a press file).
- **O3 (AI-written "what this means" on each result)**: a small handoff loss. Worse, a second model's reading of the result arrives looking like a fact. The current fixed `means` and `does_not_show` strings do the same job with no model in between.
- **O5 (AI only to read the input)**: no gain for our bot, which reads the photo itself (`look_at_document`). The only reason to keep it is outside callers, which are now secondary.
- **O1 (lookup only, plus `compare_with` done in code)**: matches the setup with the best evidence: one strong agent, narrow tools, results passed through unchanged.

The one place a nested agent could help us is Cognition's acceptable case: a sub-agent that only answers a question, if the guide plus records ever overflow the bot's context. Today the 669k words of guides are reached through section-picking tools, so they don't.

## Ranked recommendation

1. **O1**, with the effort spent on the bot itself: better guide sections, records passed in full, `compare_with`, and more eval cases. Every study above says the gains come from context and tools, not from more agents.
2. **O5**, only if outside callers return as a priority.
3. **O3**, only with fixed text, not AI-written.
4. **O2**.
5. **O4**.

What would change my mind:
- An A/B test on our own eval, 3 to 5 runs per case, where Sonnet plus an inner `assess` beats Sonnet alone on correctness on real photos in Bangla or Arabic, at a cost we accept.
- Measured context overflow in real conversations (many papers, long threads) that hurts answers. That would justify a question-answering sub-agent, not a judging one.
- Wide parallel checks (many registers at once) where waiting in sequence makes WhatsApp too slow.
