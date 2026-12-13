# Steelman: AI reasoning inside the API

Role: make the strongest honest case for AI inside. Judged by the owner's update: does it make **our** bot's answers about a person's papers more correct and more useful? The caller is our Sonnet bot, which already has the knowledge base (KB) and its guide tools. Marks: **[read]** primary page read; **[not opened]** cited from prior knowledge, not read in this pass; **[ours]** our repo or eval.

## 1. What changes when the caller is our own strong bot

The "weak callers" and "KB missing from the caller" arguments mostly fall away. What's left for an inner AI has to beat a strong bot with the same KB. So the case can't be "more knowledge". It has to be **a better place to judge**: a cleaner context, all of the relevant doc, the paper's text kept away from the tools, and a component we can test on its own.

## 2. The case

**Evidence (from our code and eval)**

- **The bot judges inside a crowded, step-capped loop.** `answerer.ts` stops at `MAX_STEPS = 8`. The judging recipe in `prompts/system.md` uses about six of those steps: look at the paper, `check_document_facts`, `check_agency`, `check_company`, read the guides, `record_risk`. That leaves almost no room for a second guide read or a follow-up lookup. Once lookups become async browser runs (20 to 60 s, `get_check`), the budget gets tighter still **[ours]**.
- **The bot sees the KB through retrieval, six sections at a time** (`MAX_SECTIONS_PER_READ = 6`, `tools.ts`). It decides which sections to open before it knows what is wrong. The Saudi doc is 323 KB (about 80k tokens, bytes/4 estimate) with 2,403 logged facts **[ours]**. The tell on the clean paper (the unified company number starts with 7, not 10) was a detail the bot happened to open. A judge given the whole country doc doesn't depend on picking the right six sections.
- **The floor caught three misses when the bot judged alone.** In run 1, the fixed checks raised the bot's medium to high on the fee over the cap, the kept passport and the fake "VERIFIED" box. Run 2 fixed this with prompt wording, one run each, three cases (`../../eval-results.md`) **[ours]**. So the bot's judging is sensitive to context and prompt. With no floor, that sensitivity is what decides the verdict.
- **The paper's text sits in the same context as the tools.** In today's bot, the paper image is in the main loop, which can call lookups and write to the person. Even with the best safeguards, injection succeeded 1.4 to 2.4% of the time (https://anthropic.com/research/prompt-injection-defenses, via `../../research-llm-judging.md`) **[read there]**. A judge with no tools that reads the paper and returns only enums and codes is the "dual LLM" / CaMeL pattern: untrusted text never reaches a privileged action (https://simonwillison.net/2023/Apr/25/dual-llm-pattern/, https://arxiv.org/abs/2503.18813) **[not opened]**.
- **Evidence that focused context helps is real but mixed.** Anthropic's multi-agent system beat single-agent Opus 4 by 90.2% on its internal research eval, credited mostly to more context per subtask (https://www.anthropic.com/engineering/multi-agent-research-system) **[not opened this pass; 20-shape-evidence read the post]**. The same post and MAST (https://arxiv.org/abs/2503.13657, **[abstract]**) report 4x to 15x tokens and often minimal gains. So the evidence supports "one focused call with the right context", not "more agents".
- **Conversation pressure biases judgement.** Models drift toward what the user wants to hear (Sharma et al., "Towards understanding sycophancy", https://arxiv.org/abs/2310.13548) **[not opened]**. Our bot talks to someone hoping the job is real. A judge that sees the paper, the records and the stated fee, but not the person's hopes, is shielded from that.

**Opinion**

- One judge as a pure function (inputs in, structured findings out) can be run 5 times per case, regression-tested on every KB or model change, and compared across models. Judging spread across a chat loop is much harder to evaluate. The eval's main limits (one run, 12 cases) are cheap to fix for a function and costly for a whole conversation.
- The owner trusts the model and removed the floor. That trust is safest when the verdict comes from the best possible context and is measured, so the judge gets its own context.

## 3. The design: `assess`, one focused judge, no loop

Keep O1's lookups unchanged: `check_visa`, `check_employer`, `check_agency` and `get_check`, with no AI in records. Add one tool. The bot calls the lookups (in parallel), then `assess`, then writes the reply.

**Input**
- `country` (enum, required)
- `check_ids[]`, up to 5. The judge reads the records server-side, never the bot's paraphrase.
- `paper`: the typed claims from today's `check_document_facts` schema (kind, employer, agency RL, visa type, occupation, salary, fee with amount, `paid_to` and method, promises, printed "verify here" links)
- `paper_image` or `paper_text`: optional, untrusted
- `person_says`: optional, up to 500 characters: what they were told and paid, facts only

**Inside**
- One structured-output call. No tools and no loop.
- Context: the judging rules from `system.md`, that country's whole `doc.md`, `global/dalal-scams` and the agency's flags, prompt-cached per `kb_version`.
- Optionally 3 samples, with the majority level kept and disagreement reported. This is self-consistency (https://arxiv.org/abs/2203.11171) **[not opened]**.

**Output**
- `level`: `high | medium | no_warnings_found | cannot_assess`, plus `agreement` (for example 3/3).
- `warnings[]`: each with a `code`, a `severity`, one line of `what`, and a `basis` that cites record fields (`check_id`, field) and KB fact ids with their heading.
- `check_yourself`: the official channel, which code fills from the KB catalog. Any other URL is stripped.
- `not_checked[]`, and `suggested_checks[]` for the bot to run before calling again.
- `judge_version`, `kb_version`, `model`.

How it answers the objections, for our bot:

- **Double judging.** The bot stops judging and explains. It relays `level`, chooses which warnings matter to this person, and writes the reply in the person's language. `record_risk` takes its value from `assess`. That leaves one judge, not two.
- **Cost.** One cached call replaces about four of the bot's eight steps (guide listing and reads, judging, `record_risk`). The measured anchor is about 7 cents a paper for today's loop **[ours]**. The real cost has to be measured, not assumed.
- **Injection.** The judge has no tools, and its output is limited to enums and short fields. At worst, a successful injection lowers a level. Text addressed to an AI is itself a warning: the bot caught `sa-injection` **[ours]**.
- **Grounding.** Code drops any warning whose fact id or check id doesn't resolve. It never raises a level, so this is not a floor.
- **Liability and certification.** These are secondary under the update. O1's text rules still apply, and nothing says "safe".

O3 is rejected: interpreting each record alone misses the joins, which is where the scams show. O4 is rejected: it puts the loop and the browser back behind the judge. O5 (reading the photo) can sit at the front of `assess` later.

## 4. Ranked recommendation

1. **O2 as `assess` above.** Our bot is its main caller.
2. **O1, with the same focused judge as a sub-call inside the bot.** This gives the same benefits without the API boundary. The location matters less than the separation: choose this if no outside caller is expected soon.
3. **O1 as drafted**, with the bot judging in its main loop.
4. **O5**, as the front of `assess`.
5. **O4.**
6. **O3.**

## 5. When this design should NOT be chosen

- **A head-to-head eval shows no gain.** Run 46 cases, 3 to 5 runs each, comparing (a) today's bot judging in its loop with (b) the bot plus `assess`. If (b) doesn't beat (a) on missed scams or false highs, the separate judge adds cost and latency for nothing. This is the decisive test, and it hasn't been run.
- **The bot's context isn't crowded in practice.** If raising `MAX_STEPS` or the section limit closes the gap, fix the loop instead.
- **Replies get worse.** If the bot relays `assess` mechanically and loses the person's situation (what they already paid, where they are in the journey), the split costs usefulness.
- **Latency.** If WhatsApp users drop off because of the extra call on top of the browser lookups.
- **No owner for the judge's eval after handoff.** An unmeasured separate judge is just a second prompt to maintain. Choose option 2 or 3.
- **Most papers are from countries without a deep doc,** where loading the whole doc gives no advantage over retrieval.
