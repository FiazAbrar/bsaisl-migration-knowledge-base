# Probash bot (`navigator-bot`)

WhatsApp, Telegram and web chat bot that answers questions about working abroad from the BSAISL knowledge base.
One TypeScript app on [Chat SDK](https://chat-sdk.dev) (the channels) and the [AI SDK](https://ai-sdk.dev)
(the AI step, through OpenRouter), shipped as one Docker container plus a settings file.

## Run on a PC

Needs Node 26 (`winget install OpenJS.NodeJS.LTS`) and, for WhatsApp and Telegram, ngrok.

1. `npm ci` once, then copy `.env.example` to `.env` and fill it in (Meta setup: [docs/SETUP-META.md](docs/SETUP-META.md)).
2. Double-click `start.bat`, or run `.\start.ps1` in PowerShell. It builds the web page if needed, opens the
   ngrok tunnel to `PUBLIC_DOMAIN`, and starts the bot on port 8000.
3. Check `http://localhost:8000/health`. Without ngrok, `npm run dev` runs the bot alone (web chat at
   http://localhost:8000/, reloads on code changes).

The bot reads the guides from the repository it sits in and keeps its memory in an embedded database
(`data/pglite`). Nothing to install besides Node.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Run the bot locally, reloading on changes (reads `.env`) |
| `npm start` | Run the bot (servers and Docker; settings come from the environment) |
| `npm run check` | Lint (Biome), type-check (tsc) and test (Vitest): what CI runs |
| `npm run build:web` | Build the web chat page into `web/dist` (`npm run dev:web` for live editing) |
| `npm run kb:index` | Read every guide and print its section count |
| `npm run kb:check -- --base origin/main` | The pull-request check: would the bot refuse this version of the guides? |
| `npm run verify -- fr "orange"` | Employer check from the command line (live registers; `--number`, `--json`, `--lang bn`) |
| `npm run verify:health` | Search each register's known company; exit 1 if one fails |
| `npm run verify -- load [source] [--force]` | Download the registers published as one file (Serbia, Mongolia) into the database (`DATABASE_URL`); the bot also does this itself, daily |
| `npm run db:generate` | After changing `src/db/schema.ts`: write the migration (applied at start-up) |

## How a message is answered

Every channel goes through the same steps (`src/conversation/pipeline.ts`):

1. A voice note is written down (`src/voice/`, see Voice notes below) and then goes through every step below
   as if typed; a photo or PDF is part of the message: the answering model reads it with the caption (step 6),
   unless a company or visa check is waiting for a screenshot of its register search. Anything else (sticker, video) → "please send
   text" in Bangla and English.
2. Commands: `help` (examples of what to ask, with buttons for the company and visa checks on WhatsApp and
   Telegram), `my info` (what the bot remembers, numbered; `remove 2` deletes one wrong fact), `reset` (a new
   chat that keeps the profile card), `delete my data` (everything) (also in Bangla, and `/start`, `/help`,
   `/memory`, `/reset`, `/delete` on Telegram).
   **Language:** answers are in Bangla unless the person asks for English ("English please", "reply in English",
   "english e bolen", "ইংরেজিতে বলুন"); the choice is kept (`users.reply_lang`) until they ask for Bangla or reset.
   A question about English ("do I need an English test?") changes nothing (`src/conversation/language.ts`).
3. People may write as much as they need (only a flood of over 20,000 characters is refused). Then the abuse
   limits (`src/guard/guard.ts`); up to 3 voice notes sent together are joined.
4. Phone, NID, passport and card numbers are removed before anything is stored or sent to the AI.
5. The answer: the AI works out which country the message is about, opens the guide sections it needs and
   answers following `prompts/system.md`. If the AI fails, the person gets a short apology, never a guess.
6. What is remembered and how to erase it is in `help`, with a link to the privacy page (also linked on the web
   page). It is not added to answers.

Fixed texts (welcome, refusals, errors) are in English and Bangla (`src/conversation/i18n.ts`). Like
the answers, they go out in Bangla unless the person asked for English.

**Memory**, the way Claude Code manages its own context (`src/conversation/context.ts`, `src/ai/memory.ts`):
the AI sees a short profile card about the person, a running summary of older messages, and as many recent
messages as fit `HISTORY_TOKENS` (`src/ai/models.ts`). After each reply, a small model updates the profile card and folds
messages that no longer fit into the summary. Guide text is never kept in the history; it is read fresh
for every question. Retention: messages 90 days, the person (profile, summary) 12 months after
their last message, checked daily. "delete my data" removes everything at once; `reset` deletes the messages, the summary and the bot's notes of
what it told them, but keeps the rest of the profile card. The person can see the card (`my info`, `আমার তথ্য`,
`/memory`) and remove one wrong fact (`remove 2`, `মুছুন ২`), made by code with no AI call (`src/memory/view.ts`).
See `docs/PRIVACY.md`
(also served at `/privacy`).

**Reliability.** Each message is written to an inbox before it is answered and removed once the reply is
sent; after a restart, anything left from the last hour is answered. Meta's repeat deliveries are ignored
for 7 days. Messages sent while one is being answered are answered together.

## The AI step

Set `OPENROUTER_API_KEY`: the bot refuses to start without it. The models are chosen in `src/ai/models.ts`. Everything about the AI (the OpenRouter
account and spend, models and prices, how an answer is found, prompt caching, measured cost per answer,
limits and settings) is in [docs/AI.md](docs/AI.md). In short: the model gets the guides' contents lists in
its prompt, opens the sections it needs (`read_sections`), asks the government's count who hires for a job
(`who_hires`), what people who went said themselves (`people_like_you`, with a link to that minute), opens the saved source behind any sentence or note it read (`open_source`: each cited sentence ends in a reference like ⟨src oman/A0001⟩ that only the model sees) and searches the web itself whenever something may have changed or the guides don't fully answer (`web_search`, OpenRouter's search on Exa, in the same request; only the search words leave). Every
figure and web address has to be in something it read. If the first model fails, a second one answers. About $0.01 to $0.02 an answer with Haiku 5.5 (two questions, 17 Dec 2026).

## Voice notes

Many people can't type well, so a WhatsApp or Telegram voice message (or an audio file) is answered too.
`VOICE_NOTES=off` switches it off.

1. The bot downloads the note and sends it to the voice model (`src/ai/models.ts`, `google/gemini-3.5-flash-lite`, about
   $0.002 a minute), which writes down exactly what was said: Bangla in Bangla script, English in English,
   mixed as said, never translated or answered; numbers as digits.
2. The reply starts with what it heard (**🎤 আমি শুনলাম: “…”** or **🎤 I heard: “…”**, in the language spoken),
   so a misheard number or company name can be corrected, then answers exactly as if the text had been typed:
   the guides, an open employer or visa check, everything. Notes sent together are joined (up to 3).
3. Silence, music or speech it can't make out → "please send it again or type", in Bangla and English. Over
   `VOICE_MAX_MB` (5) or `VOICE_MAX_SECONDS` (120) → "please send a shorter one", before the model is called.
   Compressed audio whose length can't be read (MP3, M4A, AAC on WhatsApp) is capped at 24 kB a second of that
   length instead (WAV and FLAC only by `VOICE_MAX_MB`); a transcript over 20,000 characters, or cut off by the
   model, also gets "shorter one" and isn't counted. If a note can't be used but text was typed with it, the
   reply says why and answers the text.

- Limits: `GUARD_VOICE_PER_DAY` per person (default 30) on top of the message limits; each note's cost counts
  towards the channel's daily AI budget. A note that couldn't be downloaded or written down isn't counted.
- Privacy: the recording goes to the AI provider and is never stored or logged; the text is kept like a
  typed message (personal numbers removed first). Numbers spoken aloud reach the transcription model before
  they can be removed, so the privacy notice asks people not to say them. Logs give only length, language and "clear or not".
- A voice note sent with a photo: the photo is checked, the voice note is not written down.
- Model choice, formats and cost: `docs/AI.md`, Voice notes. Tests: `test/voice/`.

## Employer check

Both checks live in `src/checks/` (see its README); the research behind them is in `../verification/`.

**Starting a check.** A person doesn't need set words. When the AI understands they want to know whether their
visa or an employer is real ("ei visa ta ki asol?", "is this Saudi company real?"), it calls `start_check` with the
country and the company's name it understood, instead of writing a reply, and the check takes over in its own fixed
words (`src/ai/tools.ts`, `src/conversation/pipeline.ts`). The shortcuts **check company** / **check visa** (and
the Bangla) still start one at once, without the AI. Either way, a check first looks at what can be done for that
country, and says at once when no check works there (no public register, or a country neither check covers),
with what to do instead, instead of asking for details it can't use.

With `EMPLOYER_CHECK=on`, a person can send **check company** (or **কোম্পানি যাচাই**) and the bot looks the employer up
in the official business register of the destination country. It asks one question at a time: country, the
company's registration number (or "no"), then its name as written on the job offer or BMET letter, and answers
from fixed Bangla/English templates (no AI): found and active, a red flag (closed, number not in the register, or a
number that belongs to another name), couldn't confirm (name not found, several similar names), or couldn't check
(register down). Every answer links to the register, gives the date and says it doesn't prove the job is real.

- Countries searched automatically: the 13 with a source switched on in `src/checks/company/sources/` (`enabled: true`;
  list in `verification/company/hard-countries.md`). Each register is one file in
  `src/checks/company/sources/`; the shared core does matching, limits, caching and wording. Adding a country:
  `verification/company/build-plan.md`, section 8.
- Only the company's name or number is sent to the register. During the number question a valid company number
  is kept out of personal-number masking (a 13-digit one only for Japan, whose format is marked `long`);
  everything else is still masked. A register searched by name only (UK) skips the number question; one
  searched by number only (Japan, Belarus, Romania) ends the check on "no" and says to get the number.
- Limits: `GUARD_CHECKS_PER_DAY` per person (default 10); each register has its own pace and pauses itself
  after repeated failures. A register's whole search (all its requests, retries included) stops after 25 s
  (visa sites: 30 s) and counts as "couldn't check". Results are cached (24 h found, 1 h not found; failures
  never).
- Each check is logged in `verify_log` without the person (12 months), to review quality and spot scam names.
- Health: `.github/workflows/verify-health.yml` searches each register's known company every day
  (07:30 Bangladesh time); a failed run means a register changed or is down.
- Tests: `test/checks/company/` (the contract every register must pass, the labelled name-matching set
  `match-eval.csv`, verdicts on saved replies) and `test/checks/chat/company-flow.test.ts`.

### The employer-check API

The same checker as an API, for the bot and for other apps (BRAC staff tools, partners). On when
`VERIFY_API_KEYS` is set.

- `POST /api/v1/verify` with `{"country": "sg", "number": "196800306E", "name": "DBS Bank", "lang": "bn"}`.
  - `country` is an id, a name or an alias ("সিঙ্গাপুর").
  - The reply has a `verdict`:
    - `found_active`;
    - `red_flag`: closed, or a number that isn't in the register or belongs to another name;
    - `cannot_confirm`: not found, or several similar names;
    - `cannot_check`: the register is down, or the country has no usable search; `fallback` says what to do;
    - `needs_your_step`: only a person can search that register (CAPTCHA, login or terms), so `official`
      gives the page, what to type and what a good result looks like.
  - It also has every source searched (`result.sources`, with candidates and reasons) and a ready-made
    `message` in Bangla or English.
- `GET /api/v1/countries`: every destination in `src/checks/company/catalog.ts` and what can be checked there.
- `GET /api/v1/coverage` (or `?country=qatar`, any name people type): both checks in one answer, what each can
  do in each destination: `automatic`, `guided`, `fallback`, `coming_soon` or `none`. Ask this first, before
  asking a person for any details.
- `GET /api/v1/sources`: every register, whether it is in use, its terms and whether it is paused.
- `GET /api/v1/openapi.json`: the OpenAPI description (no key needed).
- Keys: `npm run verify:key -- <caller name>` prints a key (give it once, privately) and the `name:hash` line
  for `VERIFY_API_KEYS`. Send it as `Authorization: Bearer <key>`. Each key gets `VERIFY_API_PER_MINUTE`
  (30) and `VERIFY_API_PER_DAY` (1000); errors are RFC 9457 problem details.
- A register is used only once its terms are reviewed (`terms.reviewedOn`, `automationAllowed` in its
  manifest). Until then, its country is answered as `needs_your_step` with the official page.

## Visa check

With `VISA_CHECK=on`, a person can send **check visa** (or **ভিসা যাচাই**) for the 15 destinations in
`src/checks/visa/catalog.ts`. The bot asks the country, then works in one of three ways, and answers from fixed
Bangla/English templates (no AI words a result). Plan, rules and what each country needs:
`../verification/visa/build-plan.md`.

- **Automatic** (Malaysia and the Maldives): the person sends every detail in one
  message, the bot searches the official site and says valid, a red flag (not found, rejected, cancelled,
  expired), couldn't confirm (still being processed), or couldn't check (site down). Each source is one file in
  `src/checks/visa/sources/`.
- **Guided** (Saudi Arabia, Qatar, UAE, Singapore, Kyrgyzstan, Cambodia, South Korea, Oman): a CAPTCHA, a login or the site's terms stop the bot, so it gives the official page, the steps, what a good
  and a bad result look like, and asks for a screenshot of the result. It reads the
  screenshot (`src/checks/visa/screenshot.ts`) and checks the website, the status, the visa type (a visit visa for a
  job is a red flag), the expiry and, if known, the last 4 characters of the number. It says a screenshot can be
  edited. The bot never touches a CAPTCHA.
- **Fallback** (Kuwait, Jordan, Brunei, Italy, Japan): no official online check a worker can use; it says what to
  do instead (BMET's free check, the embassy's labour wing, don't pay first).
- Privacy: the details go only to the official site and are never saved (the history keeps a one-line note);
  the cache key is a hash. Each check and each screenshot counts against `GUARD_CHECKS_PER_DAY`.
- API (with `VERIFY_API_KEYS`, same keys and limits): `GET /api/v1/visa/countries`, `GET /api/v1/visa/sources`,
  `POST /api/v1/visa/verify` with `{"country": "my", "fields": {"employerNumber": "…", "applicationNumber":
  "…"}, "lang": "bn"}` (a guided country answers `needs_your_step` with an `evidence.token`; send `last4` to have
  the screenshot matched), and `POST /api/v1/visa/screenshot` (multipart `file` or JSON base64, with
  `evidenceToken` or `country`).
- Tests: `test/checks/visa/` (sources on saved replies, verdicts, the catalogue's fact ids against each guide's
  `facts.csv`, screenshot rules), `test/checks/chat/visa-flow.test.ts`, `test/checks/api/visa-api.test.ts`.

## Telegram

### Create the bot (once, about 2 minutes)

1. In Telegram, open a chat with **@BotFather** (the official one has a blue tick) and send `/newbot`.
2. **Name** (shown in chats, can be changed later): e.g. `Probash`.
3. **Username** (permanent, must end in `bot`): e.g. `bsaisl_navigator_bot`.
4. BotFather replies with a token like `123456789:AA...`. Paste it into `.env` after `TELEGRAM_BOT_TOKEN=`
   and nowhere else (never in chat, git or screenshots). If it leaks, send `/revoke` to @BotFather.
5. Optional: `/setdescription` and `/setuserpic`.

As it starts, the bot points Telegram at `https://<PUBLIC_DOMAIN>/telegram` (skipped when already set) and adds
the `/start`, `/help`, `/reset` and `/delete` menu in English and Bangla. Then open `t.me/<username>` and press **Start**.

- Telegram signs each delivery with a secret derived from the token; anything else is refused.
- Only private chats are answered; groups are ignored.
- One token has one webhook address: whichever copy of the bot started last (a PC or the cloud) gets the
  messages. Use a second test bot on a PC if the cloud copy must keep running.

## Admin dashboard

`/admin`, read-only, on only when `ADMIN_TOKEN` is set (at least 16 characters); the browser asks for it, with
the user name `admin` (`src/admin/`). It shows people, questions and new people per day, how many came back,
what the memory cards hold (each field's fill rate, the countries asked about), company checks, AI spend per day
and channel, and the answers rated 👎 with their question. Under **People**, each person (by scrambled code)
has their memory card, the summary of older messages and every message kept. It reads the bot's own database,
so set `DATABASE_URL` to a Neon test branch to try it without touching the live data. The privacy policy says
the team can read these.

## Web chat

A chat page at `https://<PUBLIC_DOMAIN>/` with no login, for people who use neither WhatsApp nor Telegram.
The page (`web/`) is plain TypeScript, no framework, about 10 KB of script, built with Vite. Replies stream in
over the AI SDK's message stream protocol (`src/server.ts` → Chat SDK's web adapter).

- **Bot check.** Before going public, create a free Cloudflare Turnstile widget for the domain (Cloudflare
  dashboard > Turnstile > Add widget, mode "Managed") and set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
- **Sessions.** A visitor gets a signed cookie (`nav_sid`, 24 hours, HttpOnly, SameSite=Strict). Each session
  counts as one user for limits and memory. "New chat" and "Delete my data" work like `reset` and
  `delete my data`. Requests from other websites are refused.
- **Behind a proxy** (Render, ngrok, Cloudflare) set `PROXY_IP_HEADER`, or every visitor shares one IP limit.
  The header is believed only from `TRUSTED_PROXIES` (default: this machine and private networks).
- **Checks and files.** "Check before you pay" buttons start the company and visa checks. The 📎 button (and
  "Send a photo of a paper") takes a photo or PDF: the page redraws a photo at most 1600 pixels wide as JPEG to
  save data, shows it in a chip with ✕, and sends it inside the message as a data URL, up to `DOC_MAX_MB`
  (shown only when document reading is on). The server reads it in memory with the same check as WhatsApp.
- **Language button.** English/বাংলা switches the page and the answers (`POST /api/lang`), also after "New chat".
- **Under each answer:** copy, "Send on WhatsApp" (opens WhatsApp with the answer and the page address),
  "Listen" (the phone's own text-to-speech, shown only when the phone has a voice for the page's language), the
  follow-up choices as buttons (read as on WhatsApp, `followUpChoices`), and on the latest factual answer 👍/👎
  (`POST /api/rate`), stored like a WhatsApp rating.
- **Voice messages.** The 🎤 button records up to `VOICE_MAX_SECONDS`; Ogg/Opus is sent as is, anything else
  (most browsers record WebM or MP4) is turned into 16 kHz mono WAV in the page. It goes inside the message like a
  photo and is written down by the same transcriber as WhatsApp voice notes; never stored.
- **Turn it off** with `WEB_CHAT=off`.

## Abuse limits and AI budgets

Every message on every channel is checked before anything is answered. **The defaults are lenient, for
testing.** Before a public launch, set the public values (names in `.env.example`).

| Limit | Testing default | Suggested public |
|---|---|---|
| Web, per session | 20 a minute, 200 a day | 6 a minute, 40 a day |
| WhatsApp, per number | 30 a minute, 500 a day | 20 a minute, 150 a day |
| Telegram, per account | 30 a minute, 500 a day | 15 a minute, 100 a day |
| Web, per IP address (IPv6: per /64 block) | 1,000 a day, 60 new sessions an hour | 200 a day, 20 sessions an hour |
| Web, all visitors together | 200 a minute | 60 a minute |

- Refused messages don't count. On WhatsApp and Telegram a person over a limit is told once; further messages in
  that window get no reply.
- At most 4 web answers are worked on at once, so the open page can't hold up WhatsApp.
- `reset` and `delete my data`: 30 a minute, never blocked for the day.
- AI spending per day: web $3, WhatsApp $10, Telegram $3. When one channel's budget is spent, only that
  channel pauses. Sentry gets a warning at 80%. Days reset at midnight Bangladesh time.
- Counters live in the database and are counted atomically, so several copies of the bot share them exactly.

## The knowledge base

The bot never edits the guides. A guide is any folder with a `doc.md`; folders under `countries/` are
destinations, the rest apply to every country. New guides need no code change. The rules the team keeps to are
in `../KB-STRUCTURE.md`. The web page's
country buttons and their Bangla names are in `src/kb/countries.ts`.

On a server, `KB_REPO` makes the bot fetch the guides from GitHub: a shallow, sparse copy of only the files it
reads (each `doc.md`, `facts.csv`, `sources.csv`, `global/videos.csv` and `global/clearances.csv`, `global/people.csv`; never the `sources/` archives), refreshed every
`KB_SYNC_MINUTES`. A knowledge-base push goes live within 15 minutes, with no redeploy.

**Safe swap.** A new version replaces the old one only if no guide disappeared and none with 20 or more sections
lost more than half of them. Otherwise the bot keeps answering from the last good version, shows why on
`/health` (`kb_sync.index_refused`) and alerts Sentry. The last good commit is kept in the database, so the
check survives restarts. To accept a deliberate removal or rename, set `KB_ACCEPT_COMMIT` to that commit
(first 7 characters) and remove it once `/health` shows it. The pull-request check
(`.github/workflows/bot-kb-check.yml`) catches the same problems before they reach `main`.

## Run in the cloud

The image holds only the bot's code: `docker build -t navigator-bot .` (or `docker compose up -d --build`).
`.env` and `data/` never go in. The agreed free setup is **Render** (web service, Docker, Singapore) + **Neon**
(Postgres, Singapore) + **UptimeRobot** (pings `/health` every 5 minutes so Render's free plan doesn't sleep).

**Render settings:** root directory `navigator-bot`, runtime Docker, region Singapore, health check path
`/health`, build filter `navigator-bot/**` (so guide pushes don't redeploy; they arrive through `KB_REPO`).
Enter each value from `.env.example` as an environment variable on Render:

- Required: `OPENROUTER_API_KEY`, `USER_HASH_SECRET`, `KB_REPO`, `DATABASE_URL` (Neon's pooled address), `PUBLIC_DOMAIN` (the Render
  host, without https://), `PROXY_IP_HEADER=X-Forwarded-For`, `NODE_ENV=production`.
- WhatsApp: `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`
  (keep the same verify token), `WHATSAPP_BUSINESS_ACCOUNT_ID`.
- Telegram: `TELEGRAM_BOT_TOKEN`. Web: `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, the public `GUARD_*` values.
- Recommended: `SENTRY_DSN`.

**Switching Meta to the new address.** In the Meta app: WhatsApp > Configuration > Webhook > Edit. Callback URL
`https://<host>/webhook`, the same verify token, Verify and save; check the `messages` field is subscribed.
Telegram re-registers itself from `PUBLIC_DOMAIN`. Then test `/health`, Meta's Verify, and a "hi" on each channel
with the PC off. WhatsApp is open to everyone only once a real number replaces Meta's test number.

**Handing over to BRAC IT:** run the same image on their server or host with their own values: their Meta app
and number, Telegram token, OpenRouter key, Postgres address and Sentry project. The code doesn't change.

## Layout

- `src/main.ts` start-up and shutdown · `src/app.ts` builds the bot · `src/server.ts` HTTP routes · `src/config.ts` settings
- `src/channels/` Chat SDK bot (WhatsApp, Telegram, web), message handler, Telegram webhook registration
- `src/conversation/` the pipeline, commands, Bangla/English texts, safeguards, context builder
- `src/kb/` guide discovery, parsing, country buttons, GitHub sync and safe swap, the PR check
- `src/memory/` people and messages (hashed, with retention), the restart inbox
- `src/checks/` the employer and visa checks (its README): `company/` and `visa/` (sources, catalogues, verdicts,
  answers), `documents/` (reading a photo or PDF), `chat/` (the checks as a conversation), `api/` (`/api/v1/...`)
- `src/voice/` voice notes: limits, transcription, the "I heard" echo
- `src/guard/` abuse limits and daily AI budgets · `src/ai/` model, tools, prompt, number check, memory updates
- `src/db/` database schema and connection (migrations in `drizzle/`) · `src/ops/` logging and Sentry
- `src/web/` web session security · `web/` the chat page · `prompts/` the system prompt
- `test/` Vitest tests: unit, database (embedded Postgres) and end-to-end channel tests with Meta and Telegram faked
