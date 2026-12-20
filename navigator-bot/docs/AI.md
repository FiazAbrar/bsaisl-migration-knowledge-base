# The AI step

How the bot answers with an AI model: the OpenRouter account, the models, how an answer is found, caching,
what it costs, and the settings. Code: `src/ai/`. Prompt: `prompts/system.md`.

## OpenRouter

The bot reaches every model through [OpenRouter](https://openrouter.ai), one API and one bill for models from
several companies, so a model is changed by changing a setting, not code. The bot uses OpenRouter's
[AI SDK provider](https://github.com/OpenRouterTeam/ai-sdk-provider) (`@openrouter/ai-sdk-provider`) inside
Vercel's [AI SDK](https://ai-sdk.dev) (`ai`), which runs the tool loop.

- **The key** goes in `OPENROUTER_API_KEY` in `.env` (on a PC) or in the host's settings (in the cloud).
  Never in git, chat or screenshots. `.env` is ignored by git. Without a key the bot refuses to start
  and says so; tests and `npm run kb:check` need none.
- **Credit limit.** Set one on the key in OpenRouter (Settings > API Keys). When it is spent, AI answers
  stop and people get the error message.
- **Checking what was spent:**
  `curl -s https://openrouter.ai/api/v1/key -H "Authorization: Bearer $OPENROUTER_API_KEY"` returns the key's
  limit, what is left, and spend today, this week and this month. The OpenRouter website shows each request
  under Activity.
- **Privacy.** Since 18 December 2026 requests may go to any company that runs the model, so a company may keep or
  train on them under its own rules (`docs/PRIVACY.md`). Before, the few that keep nothing were often rate-limited.
  Phone, NID, passport and card numbers are removed before a message reaches the model.

## Models

| Setting | Use | Now (Dec 2026) | Price per million tokens (input / output) |
|---|---|---|---|
| `answer` | Answers | `anthropic/claude-haiku-5.5` | $0.10 / $0.50 |
| `answerFallback` | Answers when the first model is rate-limited, down or too slow | `anthropic/claude-sonnet-5.5` | $2 / $10 |
| `memory` | The profile card and the running summary | `anthropic/claude-haiku-5.5` | $0.10 / $0.50 |
| `documents` | Reading photos and PDFs | `anthropic/claude-haiku-5.5` | $0.10 / $0.50 |
| `voice` | Writing down voice notes | `google/gemini-3.5-flash-lite` (default) | $0.30 audio / $2.50 |

Prices are OpenRouter's list prices on 3 Dec 2026 (voice: 8 Dec 2026)
(`https://openrouter.ai/api/v1/models`). Model ids are OpenRouter's; that same address lists them all.

Web search is the answering model's own: OpenRouter's `openrouter:web_search` server tool on Exa
(`src/ai/web-search.ts`; the engine is set in `src/ai/models.ts`, `WEB_SEARCH_ENGINE`). At most 4 pages of 1,500
characters a search and 8 pages a request, so a search adds about 1.5k tokens in English and 3k in Bangla. Exa costs
$0.007 a search, at most 3 searches an answer. Both are in the request's own cost, so the daily budget counts them.

## Voice notes

A voice note is written down by the voice model (`src/voice/transcriber.ts`), echoed back ("🎤 আমি শুনলাম: …",
so the person can correct a misheard number or name) and then answered exactly as if it had been typed:
the same guides, the same employer and visa checks.

- **Model.** Any OpenRouter model whose `architecture.input_modalities` includes `audio`. The default,
  Gemini 3.5 Flash-Lite, is the newest of Google's cheap Flash-Lite models; Gemini models take audio at 32
  tokens a second, so a minute of speech is about 1,920 input tokens ($0.0006) plus the written text (a few
  hundred tokens, about $0.0015): roughly **$0.002 a minute**. `google/gemini-3.1-flash-lite` costs about the
  same; the Flash and Pro models cost 3 to 10 times more.
- **How the audio is sent.** As the AI SDK's `file` part with the audio's media type; the OpenRouter provider
  turns it into base64 `input_audio` with a format (ogg, mp3, m4a, aac, wav, flac). WhatsApp voice notes
  ("audio/ogg; codecs=opus") and Telegram voice messages ("audio/ogg") go as `ogg`, unconverted; the
  `codecs` part is dropped first, because the provider refuses a media type with it. AMR and WebM are refused
  with a message; no ffmpeg is needed.
- **The prompt** asks for exactly what was said, in the script of the language spoken (Bangla in Bangla
  script, English in English, mixed as said), never translated, summarised or answered; numbers as digits;
  names and registration numbers exactly; and `clear: false` with no text for silence, music or noise.
  The answer is structured (`{ text, language, clear }`). Thinking is turned off (`reasoning.effort:
  "minimal"`).
- **Limits.** `VOICE_MAX_MB` (5) and `VOICE_MAX_SECONDS` (120), checked before the model is called: the
  size and length Telegram gives, else the downloaded size and, for Ogg, the length read from the file.
  `GUARD_VOICE_PER_DAY` (30) per person; each note's cost goes to the channel's daily budget. Up to 3 notes
  sent together are joined into one message.
- **OpenRouter needs $0.50 of headroom for audio.** A request with audio is refused (402) when the key's
  remaining limit is under $0.50; the person is then told to try later or type.
- **Off:** `VOICE_NOTES=off`; voice notes then get "please send text", as before.

## How an answer is found

No keyword search. The model reads the guides the way a person uses a book: contents first, then the pages.

1. The system prompt holds the shared guides' full contents (each section's `[id]` and heading, indented under its
   parent) and every country guide's top-level headings (about 5,000 tokens, cached), plus every country guide's own
   "In one minute" summary, so the bot can compare countries without opening 21 guides. The full contents of up to 3
   countries the conversation is about (named in the new message, the last reply's source line, the remembered
   profile or earlier turns; picked by code) go in the conversation's part, after the cache point. Any other
   country's come from `guide_contents`, or with the first section `read_sections` opens from it. The full country
   lists (about 48,000 tokens) took every request over 100,000 input tokens, past which Haiku 5.5 bills each token at
   5x; a step after one over 88,000 is told to write the reply (`STEP_TOKENS_GUARD`, answerer.ts).
2. The model picks sections by their headings and opens them with `read_sections`, up to 10 a call, from any
   mix of guides (a section is at most 900 words).
3. If what it read points elsewhere or doesn't answer the question, it opens more.
4. It answers only from what it opened. Code (`src/ai/numbers.ts`) then takes out any phone number (with its
   sentence) or web address found in nothing it read or the person wrote, with no model call. Amounts and years not
   found there, and not a sum of numbers shown in the answer, are only logged (the trace's `unsupported`).

A typical answer takes 3 steps (open sections, sometimes open more, write). Each step sends the whole
conversation again, about 20k tokens, so one answer reads about 60k input tokens in all.

**Why not put the guides in the prompt.** All 29 guides are about 5 MB of text, roughly 1.25 million tokens,
more than any model takes. One country guide alone can be large: Saudi Arabia is about 320 KB (80k tokens),
Malaysia about 440 KB, and it would be sent with every message. A contents list is 1k to 3k tokens; a section is a few hundred. Sizes estimated at 4 characters a
token.

**Language.** Answers are always in Bangla script, whatever the person writes in (`prompts/system.md`,
Language). The fixed texts (welcome, privacy notice, errors) are not written by the AI: they go by the
message's script (`src/conversation/i18n.ts`).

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
- Nothing caps how long the AI thinks or writes (`src/ai/models.ts` says why).
- One answer may take up to 2 minutes (`AI_TIMEOUT_MS`).
- Messages over 20,000 characters are refused before they reach the model.

## Settings

All in `.env.example`, with explanations: `OPENROUTER_API_KEY`, `BUDGET_*_USD`,
`VOICE_NOTES`, `VOICE_MAX_MB`, `VOICE_MAX_SECONDS`, `GUARD_VOICE_PER_DAY`.
