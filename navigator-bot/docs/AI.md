# The AI step

How the bot answers with an AI model: the OpenRouter account, the models, how an answer is found, caching,
what it costs, and the settings. Code: `src/ai/`. Prompt: `prompts/system.md`.

## OpenRouter

The bot reaches every model through [OpenRouter](https://openrouter.ai), one API and one bill for models from
several companies, so a model is changed by changing a setting, not code. The bot uses OpenRouter's
[AI SDK provider](https://github.com/OpenRouterTeam/ai-sdk-provider) (`@openrouter/ai-sdk-provider`) inside
Vercel's [AI SDK](https://ai-sdk.dev) (`ai`), which runs the tool loop.

- **The key** goes in `OPENROUTER_API_KEY` in `.env` (on a PC) or in the host's settings (in the cloud).
  Never in git, chat or screenshots. `.env` is ignored by git. Without a key the bot runs in test mode
  (lists the closest guide sections, no AI).
- **Credit limit.** Set one on the key in OpenRouter (Settings > API Keys). When it is spent, AI answers
  stop and people get the error message.
- **Checking what was spent:**
  `curl -s https://openrouter.ai/api/v1/key -H "Authorization: Bearer $OPENROUTER_API_KEY"` returns the key's
  limit, what is left, and spend today, this week and this month. The OpenRouter website shows each request
  under Activity.
- **Privacy.** Requests only go to providers that don't keep or train on data (`data_collection: deny`).
  Phone, NID, passport and card numbers are removed before a message reaches the model.

## Models

| Setting | Use | Now (Dec 2026) | Price per million tokens (input / output) |
|---|---|---|---|
| `LLM_MODEL` | Answers | `anthropic/claude-sonnet-5.5` | $2 / $10 |
| `LLM_SMALL_MODEL` | The profile card and the running summary | `anthropic/claude-haiku-5.5` | $0.10 / $0.50 |
| `LLM_FALLBACK_MODEL` | Used if the main model fails | empty | |

Prices are OpenRouter's list prices on 3 Dec 2026 (`https://openrouter.ai/api/v1/models`). Model ids are
OpenRouter's; that same address lists them all.

## How an answer is found

No keyword search. The model reads the guides the way a person uses a book: contents first, then the pages.

1. The system prompt holds the contents list of every shared guide (FAQ, dalal scams, departure, agencies
   and the others), and, once the country is known, that country's. Each line is a section's `[id]` and
   heading, indented under its parent.
2. The model picks sections by their headings and opens them with `read_sections` (up to 6 a call; a section
   is at most 900 words).
3. If it needs another country's contents, it calls `list_guide_sections`.
4. It answers only from what it opened. The number check (`src/ai/numbers.ts`) then makes sure every amount,
   phone number and year in the answer appears in that text; if one doesn't, the model is asked once to fix it.

A typical answer takes 3 steps (open sections, sometimes open more, write). Each step sends the whole
conversation again, about 20k tokens, so one answer reads about 60k input tokens in all.

**Why not put the guides in the prompt.** All 29 guides are about 5 MB of text, roughly 1.25 million tokens,
more than any model takes. One country guide alone can be large: Saudi Arabia is about 320 KB (80k tokens),
Malaysia about 440 KB, and it would be sent with every message. A contents list is 1k to 3k tokens; a section is a few hundred. Sizes estimated at 4 characters a
token.

**Language.** Answers are always in Bangla script, whatever the person writes in (`prompts/system.md`,
Language). The fixed texts (welcome, privacy notice, errors, `src/conversation/i18n.ts`) are not written by
the AI; with the AI on they are in Bangla too (`Conversation.replyLang`), and in test mode they go by the
message's script.

## Judging a photo or PDF

With the AI on and `DOC_AGENT` on (the default), a photo, screenshot or PDF goes to the answering AI, not
to a separate fixed check. The design, the research behind it and what is still open are in
`passes/2026-12-07-agentic-docs/README.md`.

- **How the AI sees the file.** Code puts the file into the conversation as the result of a
  `look_at_document` tool call, labelled as untrusted content. Tool results are the channel Anthropic
  recommends for third-party content, and OpenRouter passes images in tool results through to Claude
  (tested 7 Dec 2026). Forcing the model to call the tool itself (`toolChoice`) was refused by the provider.
- **Its tools** (`src/ai/check-tools.ts`), next to the guide tools:
  - `check_document_facts`: the model writes down what the paper says; the fixed checks in
    `src/docs/assess.ts` run on it (fee cap, money to a personal account, the employer in the official
    register, expiry, passport kept).
  - `check_agency`: BMET's agency licence list (`data/oep-agency-list-*.csv`) and the permission letters in
    `agencies/activity.csv` (`src/agencies/registry.ts`).
  - `check_company`: an employer in its country's register (`src/verify/lookup.ts`).
  - `record_risk`: the AI's verdict, high, medium, no_signs or cannot_assess.
- **The verdict is the AI's** (`src/ai/verdict.ts`). Code only writes it as a fixed risk line at the top of
  the reply. The fixed checks are evidence the AI weighs, not a floor under its verdict: a decision of
  7 Dec 2026, to trust the model's reasoning and give it the context it needs. The document test set
  (`npm run eval:docs`) is what shows whether that context is enough.
- **Limits.** One register check per document counts against the person's daily limit. The file is never
  stored; history keeps "[Sent a document: kind; risk level]".
- **Testing.** `npm run eval:docs` runs made-up papers (`evals/documents/cases.ts`) through the real AI and
  counts missed scams separately from false alarms.

`DOC_AGENT=off` goes back to the fixed document check (`src/docs/flow.ts`), which `POST /api/v1/document`
still uses.

## Prompt caching

Anthropic models only reuse earlier input if the request marks it for caching; then the cached part costs a
tenth of the normal input price. Writing to the cache costs 1.25 times normal (5-minute cache) or 2 times
(1-hour cache). See [OpenRouter: prompt caching](https://openrouter.ai/docs/features/prompt-caching).

The bot sets two cache points:
- **End of the fixed part of the system prompt** (rules, guide list, shared contents), kept 1 hour
  (`src/ai/answerer.ts`). It is the same for everyone on a given day, so it is written rarely and read by every
  answer.
- **Automatic caching** (`cache_control` on the model, `src/ai/factory.ts`), kept 5 minutes: OpenRouter puts a
  cache point after the newest message and moves it forward at each step, so the later steps of one answer and
  the person's next message reuse the earlier ones. A 1-hour cache here cost more, because every step writes
  new text.

OpenRouter keeps a conversation on the same provider so the cache is found (sticky routing).

## What it costs

Measured on 3 Dec 2026 with Sonnet 5.5, single Banglish questions (Saudi cost, Malaysia medical cost, Qatar
status), cost as OpenRouter reported it:

| Setup | Cost per answer |
|---|---|
| No caching (6 messages in the web chat) | about $0.10 |
| Caching, nothing cached yet | $0.08 to $0.12 |
| Caching, the fixed part already cached | $0.03 to $0.04 |

These are a handful of questions, not an average over real traffic; longer conversations and questions that
open more sections cost more. Each answer's tokens, cache reads and writes, and cost are logged as
"AI answer usage" (with `npm run dev`, in the terminal). The small model's memory updates add a little on top.

## Limits in code

- **Daily AI budget per channel:** web $3, WhatsApp $10, Telegram $3 (`BUDGET_*_USD`). When one is spent, only
  that channel pauses until midnight Bangladesh time. Counted from the cost OpenRouter reports for each reply.
- At most 8 tool steps per answer (`MAX_STEPS`, `src/ai/answerer.ts`).
- `LLM_MAX_OUTPUT_TOKENS` (default 1,500) caps each step's output. Bangla takes many more tokens than English:
  at 900, Bangla answers were cut off mid-line.
- `LLM_TIMEOUT_MS` (default 45 seconds), then `LLM_FALLBACK_MODEL` if set.
- Messages over 500 characters are refused before they reach the model.

## Settings

All in `.env.example`, with explanations: `OPENROUTER_API_KEY`, `LLM_MODEL`, `LLM_SMALL_MODEL`,
`LLM_FALLBACK_MODEL`, `LLM_TIMEOUT_MS`, `LLM_MAX_OUTPUT_TOKENS`, `CONTEXT_TOKEN_BUDGET` (how much of the
conversation the model sees, besides the profile card and summary), `EVAL_MODELS`, `BUDGET_*_USD`.

## Comparing models and prompts

Set `EVAL_MODELS=model-a,model-b` (or pass `--models`) and run `npm run eval`: each model answers every
question in `evals/questions.csv`, 4 at a time (`--concurrency`). Each answer is graded twice:

- **By code**, the same every run (`evals/checks.ts`): numbers not found in the guide text the AI opened,
  over 180 words, not in Bangla script, Bangla and English digits mixed (before the bot's tidy-up), "Tk" in
  Bangla text, no source line, citation ids shown, plus cost, time and tool steps.
- **By a judge model** (`--judge`, default `anthropic/claude-opus-5.5`, a stronger model than the one
  answering), given the question, `must_include`, `must_not` and the guide text the AI opened: does the
  answer cover the required points, avoid the forbidden ones, say only what that text supports, and keep
  each fact to the group, document and country the guide gives it for?

An answer passes only if all of these hold. `--prompt <file>` answers with another version of
`prompts/system.md`, so a prompt change is measured against the current one on the same questions.
Results go to `evals/results/` (not committed), one row per answer with the reasons. Every run costs money;
the summary prints the total.
