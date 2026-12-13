# Products that put judgement inside the API, and what that means for our bot

Angle: verification vendors and agent answer APIs that return a judgement. Judged by the owner's 7 Dec test: does it make our own bot (Claude Sonnet with the knowledge base and guide tools) more correct and more useful about a person's papers?

Marks: **[read]** = I read the page. **[snippet]** = search summary only. Status shapes of Persona, Onfido and Middesk are already in `../01-precedents.md` and not repeated.

## 1. Evidence: what each product returns

**Fraud and identity vendors**

| Product | Judgement | How the basis is shown | Raw facts too? |
|---|---|---|---|
| Socure Sigma | score 0 to 1 per model | reason codes per enrichment; "they explain the score, but they are not the complete formula behind it"; "Codes are a subset"; "their absence isn't itself a signal" **[read]** https://help.socure.com/riskos/docs/reason-codes | full vendor JSON via integrations **[snippet]** (Ping connector `rawResponse`) |
| Sift | score 0 to 100 per fraud type | top reason codes; `return_signals` returns already-computed signal values **[read, first 100k chars]** https://developers.sift.com/docs/curl/score-api/overview | signals on request |
| Persona | per check `passed / failed / not_applicable`, fraud checks are pass/fail, no score on that page; required vs non-required checks are configurable, non-required ones are "additional context" **[read]** https://docs.withpersona.com/docs/verification-checks | yes, each check |
| Onfido/Entrust | `clear / consider` with a breakdown tree; a parent is `consider` if any child is **[snippet]** https://documentation.onfido.com/guide/document-report | yes, the tree; the suggested-actions page returned 403 |
| Alloy | `Approved / Denied / Manual Review` plus tags and outcome reasons; the decision comes from the customer's own policy over many data vendors; each vendor's raw JSON is kept and viewable **[snippet]** https://help.alloy.com/hc/en-us/articles/4405698622363, https://apis.io/apis/alloy/alloy-com-evaluations-api/ | yes |
| ComplyAdvantage | adverse media sorted into risk categories by an LLM classifier; claims about 60% fewer false positives (vendor claim) **[snippet]** https://complyadvantage.com/insights/how-complyadvantage-uses-ai-throughout-the-financial-crime-risk-management-lifecycle/ | hits with article and category **[snippet, integrator view]** |
| Sardine | docs sit behind a login (https://docs.sardine.ai/), not checked | |

How customers use them: the vendor never sets the cutoff. "Socure doesn't impose a universal accept/reject cutoff", and codes "are most valuable near your thresholds" **[read]**. Sift: "finding your unique score thresholds ... is key"; customers route low to approve, high to block, middle to review **[read]**. Alloy exists to layer the customer's policy on top of vendor data **[snippet]**.

**Agent answer APIs**

| Product | Judgement | Basis | Raw too? |
|---|---|---|---|
| Parallel Task API | typed output fields | per field: `citations` (url + excerpts), `reasoning`, `confidence` high/medium/low ("Limited or conflicting evidence" = low) **[read]** https://docs.parallel.ai/task-api/guides/access-research-basis | separate search API |
| Perplexity | answer (Sonar / Agent API) | `citations`, `search_results` | separate Search API with no answer **[snippet]** https://docs.perplexity.ai/api-reference/search-post |
| Exa | `/answer` with citations, optional output schema | citation ids passable to `/contents` | `/search`; Exa says use it "if you need rich per-result extraction controls" **[snippet]** https://exa.ai/docs/reference/answer |
| Tavily | `include_answer`, **default false** | ranked results with `score` | results always; `include_raw_content` optional **[read]** https://docs.tavily.com/documentation/api-reference/endpoint/search |
| Wolfram LLM API | computed result, not an opinion | returns its query interpretation and assumptions so the caller's model can correct the call **[snippet]** https://products.wolframalpha.com/llm-api/documentation | yes |
| OpenAI deep research | final report | every intermediate step (searches, page opens, code) returned as output items **[snippet]** https://developers.openai.com/api/docs/guides/deep-research | the trace |

## 2. What the market says

- **Judgement sells where the vendor knows something the customer can't.** The stated reason vendor fraud scores beat in-house ones is pooled data: "no mid-size bank alone sees enough fraud to train a model as well as a vendor pooling signal across hundreds of institutions" **[snippet]** https://www.securitymagazine.com/articles/102553-the-vendor-you-cant-see-behind-the-curtain. Sift, Socure and Sardine all sell network data plus labelled outcomes (chargebacks, confirmed fraud). I found no head-to-head test of vendor scores against raw signals.
- **Judgements get explained, then overridden.** Black-box scores are the standing complaint; vendors answer with per-decision reasons (Sift, MaxMind) **[snippet]** https://sift.com/blog/lost-transparency-blackbox-ml-and-other-hidden-risks-of-outsourced-fraud-solutions/, https://blog.maxmind.com/how-to-enhance-your-fraud-strategy-with-minfraud-risk-score-reasons/. Every vendor above leaves the final decision to the customer.
- **Layering is the norm, not either/or.** Each answer API also ships a no-answer endpoint (Perplexity Search, Exa `/search`, Tavily with the answer off by default). Each fraud vendor ships the codes or signals under the score. Parallel's own (competitor) piece says synthesized answers suit a person reading; typed fields with per-field provenance suit a system using the output **[read]** https://parallel.ai/articles/perplexity-sonar-vs-parallel.
- **The judgement layer usually belongs to whoever holds the context and owns the outcome.** That is why Alloy exists.

## 3. Applied to our bot (my opinion from here)

1. **A judge inside the API would know nothing our bot doesn't.** Fraud scores pay because of pooled, labelled outcomes. We have none: no confirmed-scam labels, no network across callers. An `assess` tool (O2) or `verify` agent (O4) would be a second Sonnet with the same knowledge base, judging with less context than the bot, which has the conversation and the paper. The eval already shows the bot judging 12 of 12 papers correctly with the knowledge base alone (`../../eval-results.md`, one run each, made-up Saudi papers). A second judge adds cost, latency and a disagreement for the bot to resolve, not knowledge.
2. **What our bot lacks is per-field basis, which Parallel's design shows best.** The bot judges well when it can see what the register actually said. So every field in a check result should carry: the register's own words (`as_shown`), the page excerpt or a screenshot reference, `retrieved_at` / `data_as_of`, and how sure the match is (`match`: exact / close / not_comparable). This is v2's `evidence` and `as_shown`, made per field. It is cheap and makes the bot more correct.
3. **Interpretation, yes, but written by us once per register, not generated per call.** What a register's status word means ("Business Visit", Malaysian "Winding Up", BMET "Cancelled"), and what a `not_found` can mean on that site, is source-specific knowledge the bot can't infer. Wolfram shows the useful version: say how the query was interpreted and what was assumed. v2's `means` / `does_not_show` / `could_mean` already do this. Keep them curated and cited, from the catalog. An AI-written "what this means here" (O3) would restate the bot's own job with less context.
4. **Return the facts in full, judgement off by default.** Like Tavily's `include_answer: false`. If we ever add a judgement, it goes on top and never replaces the facts.
5. **O5 (AI to parse input) doesn't help our bot.** Sonnet already reads the paper. It could help outside callers, but they are secondary now.

## 4. Ranked recommendation

1. **O1, strengthened:** lookups with per-field basis (register's words, excerpt, dates, match quality) and curated per-register `means` / `does_not_show` / `could_mean`, plus `compare_with`. The bot judges.
2. **O3-curated:** the same as 1 with richer catalog notes per status and register. This is a content task inside O1, not an AI layer. Grow it from eval failures.
3. **O5:** only if outside callers come back into scope.
4. **O2:** only if we gain data the bot doesn't have (see below).
5. **O4:** a second agent with less context than the caller, and the steerable inner loop already rejected in v2.

**What would change my mind:**
- If we collect labelled outcomes (returnee reports, confirmed scams tied to agencies, employers or visa patterns), a learned score becomes something only the API can know. Then add it as an O2 layer with reasons, like Socure and Sift.
- If an eval on real lookup results (not just papers) shows the bot misreading register records in ways a curated note can't fix, test an inner interpreter against the curated notes on those cases.
- If a later eval shows Sonnet judging worse with lookup results than without them (overload or overtrust), move to a narrower result, not to an inner judge.
