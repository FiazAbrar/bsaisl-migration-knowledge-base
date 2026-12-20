# Cost, latency and operations of O1-O5

Marks: **[measured]** = from our own runs; **[read]** = page read on 7 Dec 2026; **[via 04]** = vendor figure read in `../04-architecture.md`, not re-read; **[est]** = my estimate, with its basis.

## 1. Prices used

OpenRouter `https://openrouter.ai/api/v1/models`, fetched 7 Dec 2026 **[read]**, USD per million tokens:

| Model | Input | Output | Cache read | Cache write 5 min / 1 h |
|---|---|---|---|---|
| `anthropic/claude-sonnet-5.5` | 2.00 | 10.00 | 0.10 | 2.50 / 4.00 |
| `anthropic/claude-haiku-5.5` (prompt under 100k) | 0.10 | 0.50 | 0.01 | 0.125 / 0.20 |
| `anthropic/claude-haiku-5.5` (prompt over 100k) | 0.50 | 2.50 | 0.05 | 0.625 / 1.00 |
| `openai/gpt-5.6-luna` (cheap tier) | 0.20 | 1.20 | 0.02 | 0.25 |
| `deepseek/deepseek-v4.1-flash` (cheapest usable) | 0.05 | 0.48 | 0.018 | none |

All five take images.
- **Haiku 5.5 is already the cheap tier.** Only DeepSeek is cheaper, and I did not check which of DeepSeek's providers keep no data.
- `AI.md` says a cache read costs "a tenth" of input. Sonnet 5.5 is now listed at one twentieth, so the doc needs correcting.

Browser Use **[via 04]**: browser $0.06 an hour, residential proxy $5/GB, CAPTCHA solving included, agent-run medians $0.70-1.64 a task over general tasks (https://browser-use.com/pricing.md, https://docs.browser-use.com/cloud/choosing-an-agent.md). Nobody in this project has called Browser Use yet.

## 2. What we have measured

The bot judging a paper (`navigator-bot/evals/results/documents-2026-12-07-*/results.json`, Sonnet 5.5, one run per paper) **[measured]**:
- **Cost:** for the 10 real-looking papers, $0.065-0.143, median $0.074. The 2 unreadable or non-papers cost $0.018-0.026. Sending sa-over-cap again cost $0.080 and then $0.159, so the same paper can cost twice as much on a second run.
- **Time:** 16.4-31.6 s, median about 20 s. The time covers the agency lookup (a local list) and the company step (Saudi Arabia needs a person's step, so no browser ran). **No browser time is in these figures.**
- **Q&A answers** (`AI.md`): $0.03-0.04 with the fixed part cached, and about 20k tokens resent at each of 3 steps.

## 3. Cost of the bot's whole answer about one paper

Scope (owner update, 7 Dec): the caller is our own Sonnet bot. Each figure is the bot's full loop (reading the paper, opening guide sections, writing the Bangla answer) plus any AI inside the API plus lookups. BRAC IT pays all of it.

Assumptions **[est]**:
- A paper leads to about 2.5 lookups (visa, employer, agency).
- Lookup mix: 50% local list or register API ($0), 45% scripted browser ($0.02-0.08, `../v2/14-product-ops.md`), 5% agent fallback (cap $0.30). That is about $0.03 a lookup, or **$0.075 a paper**, the same in every option.
- **Bot loop today: $0.074 median [measured]**, plus about $0.01 for lookup results resent at each step.

| Option | What it adds to the bot's own loop | Per paper, Sonnet inside | Per paper, Haiku inside |
|---|---|---|---|
| O1 lookup | nothing; the bot judges as now | **$0.16** | n/a |
| O2 `assess` | a second reader: rules about 3k + contents 1-3k + 2-6 sections at about 1.2k + results + claims, about 12-40k in, 800 out ($0.03-0.08). The bot still opens its own sections, because its number check only accepts amounts from text the bot itself opened (`AI.md`) | $0.21 | $0.16 |
| O3 interpretation per lookup | about 5k in, 300 out per lookup, × 2.5 ($0.03-0.075) | $0.21 | $0.16 |
| O4 `verify` | the inner agent (about $0.07, measured as the bot today) + a shorter bot loop to turn its verdict into a Bangla answer (est. $0.04-0.06) | $0.20 | untested |
| O5 input reading | one vision call ($0.0007 Haiku). The bot already sees the image itself (`look_at_document`), so this duplicates it | $0.17 | $0.16 |
| Alternative: O1 with Opus 5.5 for paper turns | the bot's loop at 2x Sonnet's price ($4 / $20) | $0.25 | n/a |

Monthly, at 100 / 1,000 / 10,000 lookups (40 / 400 / 4,000 papers):

| | O1 | O2 Sonnet | O2 Haiku | O3 Sonnet | O4 | O5 | O1 + Opus |
|---|---|---|---|---|---|---|---|
| 40 papers | $6 | $8 | $7 | $8 | $8 | $6 | $10 |
| 400 | $64 | $84 | $65 | $84 | $78 | $64 | $98 |
| 4,000 | $636 | $836 | $652 | $836 | $780 | $640 | $980 |

Fixed costs on top:
- **Canaries:** about $14 a month (15 browser sites × 30 days × $0.03).
- **Bot's document tests:** 46 proposed cases × 3 runs × $0.07, about $10 a run. These are needed in every option, because the bot judges in every option.
- **O2, O3 and O4 add a second test set for the inner AI:** another $5-10 a run, re-run at each model change.

**What the cost numbers show.**
- **The options differ by at most about 30% a paper.** The gap is $0.04-0.05 against a $0.16 base. That is less than the 2x swing one paper showed between two runs ($0.080 against $0.159). Cost doesn't separate the options.
- **The budget caps bind before the design choice does.** WhatsApp's daily cap of $10 (`BUDGET_WHATSAPP_USD`) is about $300 a month, about 1,900 papers at O1 prices. At 4,000 papers a month every option needs the cap roughly doubled.
- **Where an extra dollar buys correctness:** the AI layers in O2 and O4 spend the same money on a second, weaker or equal reader that the bot then has to trust. Spending it on the one reader that has the whole conversation (a stronger model for paper turns, or more context in its prompt) is a cleaner use. That is my opinion; Opus on papers is untested.

## 4. Latency (what the person on WhatsApp waits)

Bases:
- Bot loop: 16-32 s, median 20 s **[measured, no browser in it]**.
- Local or register lookup: seconds.
- Scripted browser run: the design's untested 20-60 s, plus 5-30 s for CAPTCHA solving (snippet via 04), with a 90 s deadline.
- One Sonnet step: about 6-10 s (from the bot's 20 s over 3 steps).

| Option | p50 | p90 | Why |
|---|---|---|---|
| O1 | 22 s with local lookups; about 55 s with one browser site | about 2 min | the bot runs its lookups in parallel within its loop |
| O2 | O1 + 8-20 s | O1 + 25 s | `assess` runs after the lookups, in series |
| O3 | O1 + 5 s | O1 + 12 s | an interpretation on each lookup, in parallel |
| O4 | about 75 s | about 3 min | the inner agent (20 s + browser) then the bot's own answer loop (15-20 s); always 202 then polling |
| O5 | O1 + 4 s | O1 + 8 s | an extra call before the lookups |

Haiku would roughly halve the inner-AI share **[est; OpenRouter's endpoint API returned no throughput figures]**. On WhatsApp, a wait over about a minute needs a "checking, I'll message you" reply and a second message. O1 needs this only when a browser runs; O4 needs it always.

## 5. Operating it

The bot's prompt, document tests and model upgrades are a fixed burden in every option, because the bot judges in every option. The question is what each option adds.

| Adds | O1 | O2 | O3 | O4 | O5 |
|---|---|---|---|---|---|
| Prompts | none | a judging prompt that must agree with the bot's | a prompt run on every lookup | a full second agent (choosing checks, injection rules, judging) | an extraction prompt |
| Tests | outcome tests per register on recorded pages (CI, $0) | labelled papers for `assess`, plus tests that the bot uses its output well | labelled interpretations per lookup type | whole-paper cases for the inner agent, and the bot's tests redone on top of it | field-accuracy tests checked by code |
| Model upgrade | the bot only | the bot + the inner AI; the two can drift apart | same | same; two agents in series | the bot + the extractor |
| Failure you can see | a site change trips the canary or the recipe alert | a disagreement between the two judgements is silent unless logged | same | the bot repeats an inner verdict it can't inspect | wrong fields, checkable by code |

**Handover.**
- The fellows leave after the 10 Dec demo, and Abrar's contract ends on 14 Dec.
- In every option BRAC IT inherits one judging system (the bot) that needs someone who knows the scams to review samples. That burden can't be avoided.
- O1 adds only mechanical upkeep (canaries, recipes, row counts), which an IT operator can run from a runbook.
- O2, O3 and O4 double the judging upkeep. They also create a new kind of failure: two models disagreeing, with no one left who can say which was right.

## 6. Ranking from this angle (my opinion)

1. **O1, with the money saved put into the bot's own loop.** It has the lowest cost and latency and one judgement to test. The other options spend about $0.05 a paper on a second judgement. The same money could go to a stronger model on paper turns, or to richer context in the bot's prompt.
2. **O5:** cheap and testable by code, but it adds nothing to our bot, which already reads the image.
3. **O2 on Haiku:** low cost, but a second judging stack that is weaker than the bot's, to maintain after December.
4. **O3:** an extra model call on every lookup, and the bot already interprets the results.
5. **O4:** the slowest, a second agent in series, always asynchronous, and the hardest to test or hand over.

**What would change my mind:**
- A test on the 12 document cases (46 later, 3-5 runs each) showing the bot with `assess` misses fewer scams than the bot alone. If it did, O2's $0.05 is clearly worth paying.
- Long Saudi or Malaysia guides pushing the bot's context past what it can open in 8 steps. In that case a second reader of the knowledge base would earn its place.
- Opus-on-papers giving no gain over Sonnet. That would remove my alternative use for the money.
