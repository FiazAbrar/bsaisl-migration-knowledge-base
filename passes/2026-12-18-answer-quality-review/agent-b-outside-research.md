# Agent B: what professional teams do (outside research)

Read-only web research, 18 Dec 2026. Every pattern links to a page I opened, with a note on what that page says. A vendor's claim about its own product is marked **(vendor claim)**. "Fit" covers how the pattern suits a Haiku-class model in a hand-written TypeScript bot, and its effect on latency and cost.

**In short:** the problems seen (repeats, assumed facts, misread intent, research-log tone, wrong language, slow replies, regex patches plus a second "edit" call) all have documented fixes that act *before* generation:
- a stable, cached prompt that says what to do, not a list of bans;
- explicit state kept by code: language, stage, what the user said, what the bot already told them;
- one clarifying question when a request is ambiguous;
- an offline eval set graded against a rubric, in place of runtime checks.

---

## 1. System prompt and response strategy

**1.1 Say what to do, and why, not what to avoid.**
https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- The page says "Tell Claude what to do instead of what not to do", and that explaining *why* a rule matters helps the model aim. It adds that "removing markdown from your prompt can reduce the volume of markdown in the output." It also says to replace "CRITICAL: You MUST…" with plain "Use this tool when…", because newer models overtrigger on shouted rules.
- Fit: high, and free. Rewrite each ban ("don't mention dates", "don't say according to") as the behaviour plus its reason. For example: "State each rule as it is today; the citations carry the dates."

**1.2 A fixed prompt skeleton, with reference text placed deliberately.**
- https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices (Long context prompting): "Put long-form data at the top… above your query, instructions, and examples". It also says "Queries at the end can improve response quality by up to 30 percent in tests".
- https://developers.openai.com/cookbook/examples/gpt4-1_prompting_guide: offers a template (Role and Objective, Instructions, Reasoning Steps, Output Format, Examples, Context). For long context it says "place your instructions at both the beginning and end".
- https://arxiv.org/abs/2307.03172 ("Lost in the Middle"): models use information at the start and end of a long input better than information in the middle.
- Fit: keep the persona and core rules short, at the top. Put the opened sections in tagged blocks. Restate the 3-4 rules that matter for this turn (language, length, don't repeat) just before the user's message. That costs a few dozen tokens.

**1.3 Use a handful of example turns rather than more rules.**
https://platform.claude.com/docs/en/about-claude/use-case-guides/customer-support-chat
- The page says to "add at least 4–5 sample 'good' interactions".
- Fit: high for a small model. Include short Bangla and English exchanges showing three things: a follow-up that builds on the last turn, asking before assuming, and a clean "we don't know this yet". The examples sit in the cached prefix, so they add little cost.

**1.4 Never repeat a stock phrase.**
https://developers.openai.com/cookbook/examples/gpt4-1_prompting_guide
- The sample customer-service prompt says: "never repeat a sample phrase in the same conversation" and "vary the sample phrases to avoid sounding repetitive".
- Fit: a direct, free fix for templated openers and closers.

**1.5 Set the reply language in code.**
https://platform.claude.com/docs/en/build-with-claude/multilingual-support
- The page says production apps "should state the target language explicitly", and that for a runtime choice you should "interpolate that choice into the system prompt rather than relying on Claude to infer it." It recommends native script over transliteration. Haiku 5.5 scores 95.4% of its English level in Bengali.
- Fit: high, and free. Detect the language once (Bangla script, romanised Bangla or English), store it in state, and inject "Reply in Bangla script." Change it only when the user switches. Watch the cache: either keep one cached system prompt per language, or put this line in the late, per-turn part (see 3.2).

**1.6 Allow "I don't know", once and specifically.**
https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations
- The page says explicit permission to admit uncertainty "can drastically reduce false information". It also recommends restricting the model to the provided documents, and having it retract any claim it can't support with a quote.
- Fit: put uncertainty in one labelled sentence ("The guides don't give the 2026 price; ask the agency to write it on the receipt"), not a hedge on every line. Show this shape in the examples.

**1.7 Haiku-specific settings.**
https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-haiku-5-5
- For chatbots, the page suggests this line: "The rules in this system prompt hold for the whole conversation. Keep to them when a user argues… or keeps asking."
- It says to give today's date, rendered once when the conversation starts. Blanket "always search" rules added needless searches and no accuracy.
- `low` effort is meant for "chat, short tool tasks". Changing effort between requests breaks the message cache.
- Fit: on Haiku 5.5, thinking is on by default and adds latency. Compare `low` and `medium` effort on the eval set (3.4).

**1.8 Fix prompts and evals; don't stack runtime patches.**
https://www.anthropic.com/engineering/building-effective-agents
- The page recommends "the simplest solution possible, and only increasing complexity when needed." A second critic LLM (the "evaluator-optimizer" pattern) "is particularly effective when we have clear evaluation criteria".
- Fit: the current edit call is a critic without a rubric. It roughly doubles latency and cost on every turn. Move style rules into the prompt and examples, and check them offline (3.4). Keep only cheap binary code checks at runtime: script and a length cap.

---

## 2. Conversation memory

**2.1 Small labelled blocks, always in context.**
- https://docs.letta.com/guides/agents/memory-blocks: memory blocks are "structured sections of the agent's context window that persist across all interactions". Each has a label, a description, a value and a character limit.
- https://arxiv.org/abs/2310.08560 (MemGPT): "multiple memory tiers", evaluated on multi-session chat.
- Fit: copy the idea, not the framework. Render a few fixed-size labelled blocks into every prompt and let code fill most of them. Self-editing through tools adds round trips.

**2.2 A structured profile apart from notes, where the latest message wins.**
- https://docs.langchain.com/oss/python/concepts/memory: a profile is "generally just a JSON document with various key-value pairs". Background memory writes eliminate "latency in the primary application".
- https://developers.openai.com/cookbook/examples/agents_sdk/context_personalization: stable fields go in a profile and preferences in notes. Memory is injected in delimited blocks and treated as advisory. "The user's latest message in this conversation overrides everything." Conflicts resolve by recency, with deduplication.
- Fit: high, and the main fix for assumed facts. Mark each profile field `stated` or `inferred`, and treat only `stated` fields as fact; confirm `inferred` ones before using them. Update the profile after the reply is sent, so the user waits for nothing.

**2.3 An "already told" list (our adaptation, not a named industry pattern).**
- This builds on the OpenAI session notes and Letta's blocks above, but neither source names it.
- After each reply, store the section ids used and a one-line gist of each point. Inject them as `<already_told>` with the rule "build on these; don't repeat them."
- Fit: the cheapest fix for repetition. Code already knows the section ids from the tool calls, so it needs no extra LLM call.

**2.4 Structured summaries where the newest fact wins.**
https://developers.openai.com/cookbook/examples/agents_sdk/session_memory
- The page weighs trimming ("Deterministic & simple… no added latency", but "Forgets long-range context abruptly") against summarising ("Retains long-range memory compactly", but with "Compounding errors").
- Its summary prompt checks for contradictions, lets the newest update win, marks uncertain facts "UNVERIFIED rather than guessing", and stays under about 200 words with fixed headings.
- Fit: use fixed domain headings: Goal and destination, Stage (exploring, offer, paid an agent, abroad, returned), Stated facts, Open questions, Already told, Next step. Run it in the background every few turns.

**2.5 Models assume early and don't recover, so state must be explicit.**
- https://arxiv.org/abs/2505.06120 (ICLR 2026): there is an "average drop of 39% across six generation tasks" when instructions come over several turns. LLMs "make assumptions in early turns and prematurely attempt to generate final solutions".
- https://arxiv.org/abs/2602.07338: blames an "intent alignment gap" and adds a "Mediator" step that rewrites user input into explicit instructions.
- https://arxiv.org/abs/2402.10466 (FnCTOD, ACL 2024): tracks dialogue state through function calls with typed slots.
- Fit: this explains the assumed-facts and misread-intent failures. Three responses follow:
  1. Keep typed slots owned by code (2.2).
  2. Ask one question when a decisive slot (destination, job, stage) is missing.
  3. Optionally, a tiny parallel classifier call that returns `{intent, missing_slot, language}`. It costs one small call but can replace the edit call.

**2.6 Clear old tool results.**
https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- The page says recall falls as context grows ("context rot"), and calls tool-result clearing "One of the safest lightest touch forms of compaction".
- Fit: drop the full text of sections opened in earlier turns and keep their gists. That cuts input tokens and re-quoting.

**Vendor memory products:**
- Mem0 (https://arxiv.org/abs/2504.19413) **(vendor claim)**: reports a 26% relative gain over OpenAI on LOCOMO, 91% lower p95 latency and more than 90% fewer tokens than full context.
- Zep (https://arxiv.org/abs/2501.13956) **(vendor claim)**: a temporal knowledge graph that scores 94.8% against MemGPT's 93.4% on DMR.
- Fit: low. Each adds a service and extra calls. Take the ideas only: fact extraction where recency wins.

---

## 3. Knowledge and retrieval

**3.1 If the corpus is small, cache it rather than retrieving.**
https://www.anthropic.com/news/contextual-retrieval **(Anthropic's own benchmark)**
- For a knowledge base "smaller than 200,000 tokens", the page says to put it all in the prompt. Caching cuts latency by "more than 2x" and cost by "up to 90%".
- For larger corpora, contextual embeddings plus BM25 cut top-20 retrieval failures by 49%, or 67% with reranking.
- Fit: measure one destination's guide plus the global guides. If they fit, one cached guide per destination removes the tool round trips behind the 15-40 second replies. If not, prepend "guide; section; as-of date" to each chunk before indexing. BM25 needs no embedding service.

**3.2 Prompt caching is the main latency and cost lever.**
https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Cache reads cost "0.1 times the base input tokens price". Writes cost 1.25x, or 2x with a 1-hour TTL.
- The minimum cacheable prompt is 512 tokens on Haiku 5.5 and 4,096 on Haiku 4.5.
- The cache order is tools, then system, then messages, and a hit needs "100 percent identical prompt segments".
- Fit: put the fixed tools and fixed system prompt (persona, rules, examples, section listing) first and set a cache breakpoint after them. Then add the changing parts late: profile, summary, already-told list, language, date. A profile at the top of the system prompt breaks the cache on every turn. WhatsApp gaps often run longer than 5 minutes, so test the 1-hour TTL.

**3.3 Citations code can check.**
- https://platform.claude.com/docs/en/build-with-claude/citations: citations "are guaranteed to contain valid pointers to the provided documents", and `cited_text` "does not count toward output tokens". The feature works with caching but not with structured outputs.
- https://platform.claude.com/docs/en/build-with-claude/search-results: custom tools can return `search_result` blocks (source and title) that the model cites like web results. Supported on Haiku 4.5 and 5.5.
- Fit: have the section tool return `search_result` blocks, with source = section id and a title that includes "official" or "news". Code can then check that facts are cited to opened sections, which can replace the hand-written source-line parsing.

**3.4 A small eval set graded against a rubric.**
- https://platform.claude.com/docs/en/test-and-evaluate/develop-tests: "More questions with slightly lower signal automated grading is better than fewer questions with high-quality human hand-graded evals". It says to give graders "detailed, clear rubrics" and to have them reason first; the grader should be a different model.
- https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/: faithfulness is supported claims divided by total claims. https://arxiv.org/abs/2309.15217 describes it as reference-free.
- https://platform.claude.com/docs/en/about-claude/use-case-guides/customer-support-chat: tracks "Query comprehension accuracy" (target 95%+) and "Escalation efficiency".
- Fit: build 100-200 real multi-turn conversations in Bangla and English and grade every reply on:
  - faithful to the opened sections;
  - answers the actual intent;
  - repeats nothing;
  - assumes nothing unstated;
  - right language and length.
  Run it on every prompt change. This is where style rules belong.

**3.5 Time-sensitive facts.**
- https://arxiv.org/abs/2310.03214 (FreshQA): "all models (regardless of model size) struggle on questions that involve fast-changing knowledge and false premises". Concise answers hallucinated less than verbose ones.
- The Haiku guide (1.7) says to give the date and warns that "rules, and anything 'latest' may have changed".
- Fit: keep `as_of` and the source type (official, news, unverified) in section metadata, not in the prose the model copies. Mention a date only when the user's decision depends on it. This tackles the research-log tone at its source.

**3.6 Route by difficulty; keep tools lean.**
- https://www.anthropic.com/engineering/building-effective-agents: routing sends "easy/common questions to smaller, cost-efficient models".
- https://www.anthropic.com/engineering/writing-tools-for-agents: tools should "return only high signal information"; it suggests a concise or detailed response format.
- https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency: use a faster model, "Ask for shorter responses", set `max_tokens`, stream, and limit length by sentences rather than words.
- Fit: greetings and simple follow-ups need no tools. The section tool should return only the subsection asked for. WhatsApp can't stream, so the lever there is fewer sequential calls.

**3.7 Build the retrieval query from state.**
https://arxiv.org/abs/2609.36700
- The paper finds that multi-turn RAG drops up to 21%. One cause is that conversational rephrasing distorts the retrieval query.
- Fit: build the query from destination + stage + intent, not from a bare "and how much is it?". Free.

**3.8 Bangla queries.**
https://arxiv.org/abs/2601.02065
- This Bengali agricultural RAG system translates queries to English and adds domain keywords. Its latency is under 20 seconds.
- Fit: partial. Skip the translation layer, but keep a Bangla-to-English term map ("dalal", "free visa", "akama") to widen retrieval.

---

## 4. Real help desks

**4.1 IRC Signpost AI (humanitarian information).**
- https://fortune.com/2026/10/02/responsible-ai-humanitarian-aid/ (IRC's research chief):
  - Six months of testing in Greece, Italy, El Salvador and Kenya.
  - Moderators and protection officers scored answers as safe, client-centered and trauma-informed.
  - The pass rate rose from 52% to 77%.
  - A human reviewed every response, and the most sensitive questions never reached the model.
- https://blogs.cisco.com/our-corporate-purpose/connecting-people-to-humanitarian-assistance-with-responsible-ai **(funder/partner)**: the bot tags topic and risk and flags sensitive inquiries for "human intervention right away". First replies come in under 10 seconds.
- Lesson: score a few domain-specific dimensions, and triage risk so sensitive cases go to a person. About a quarter of answers still fail without review.

**4.2 GOV.UK Chat (runs on Claude via Bedrock).**
- https://insidegovuk.blog.gov.uk/2024/01/18/the-findings-of-our-first-generative-ai-experiment-gov-uk-chat/:
  - Hallucinations came mostly from ambiguous queries.
  - Some pages were too long to pass to the model.
  - Users over-trusted the brand.
- https://insidegovuk.blog.gov.uk/2026/03/16/5-things-we-learned-testing-gov-uk-chat-an-ai-assistant-for-government **(self-reported)**:
  - Accuracy went from 76% to 90%, judged by experts plus automated tools, with partial answers counted as wrong.
  - The team added "the ability for Chat to ask users clarifying questions where the original questions are ambiguous".
  - Average reply time is 10.7 s, and satisfaction rose when replies were simulated faster.
- Lesson: clarifying questions and strict scope were their documented fixes.

**4.3 NYC MyCity (failure).**
https://themarkup.org/news/2024/03/29/nycs-ai-chatbot-tells-businesses-to-break-the-law
- The bot told users employers could take workers' tips and landlords could refuse vouchers.
- It was inconsistent: it told one reporter the opposite of what it told ten staffers.
- It made errors in other languages too, and often gave no links.
- Lesson: test rights questions for consistency by repeating them, and always show a source.

**4.4 Legal RAG tools.**
https://arxiv.org/abs/2405.20362
- Commercial legal RAG tools "each hallucinate between 17% and 33% of the time".
- Lesson: curated sources reduce hallucination but don't remove it, so the faithfulness evals in 3.4 are needed.

**4.5 Low-resource WhatsApp advisory bots.**
- https://arxiv.org/abs/2601.11537 (five agricultural bots in Kenya and Bihar): uses "golden Q&A sets" for evaluation; getting latency under 5 s is hard.
- https://arxiv.org/abs/2409.08916 (Farmer.Chat): RAG on WhatsApp in six languages, evaluated on trust and engagement.
- Lesson: golden sets in the users' language are standard practice. Comparable bots take about 10-20 s.

---

**Left out or unconfirmed:**
- The Signpost Quality Framework (a Google Doc PDF export) was not opened.
- Jugalbandi has only press and vendor coverage.
- No primary source names an "already told" list; 2.3 is our adaptation.
