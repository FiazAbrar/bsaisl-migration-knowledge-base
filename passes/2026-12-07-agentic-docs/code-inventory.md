# Code inventory for the agentic rewrite (navigator-bot, 7 Dec 2026)

All paths are relative to `kb-agent/navigator-bot/`. Line numbers are from the `bot-agentic` worktree as read on 7 Dec. This worktree has no `node_modules`. The AI SDK types in section 3 were read from the `kb-bot` worktree, which pins the same versions (`ai` 7.0.180, `@ai-sdk/provider-utils` 5.0.83, `@ai-sdk/provider` 4.0.39, `@openrouter/ai-sdk-provider` 3.1.0).

## 0. Routing today (src/conversation/pipeline.ts)

`Conversation.handle` (pipeline.ts:90) decides by message kind and keywords. No model is involved in routing.

1. `kind === "file"` and (docFlow or visa screenshot reader) → `handleFile` (pipeline.ts:93, 230).
2. Not text, or empty → the fixed "send text" reply (pipeline.ts:94-96).
3. Command (reset, delete, /start) → fixed reply (pipeline.ts:101-116).
4. Over 500 characters → `tooLong` (pipeline.ts:118). The abuse limit `guard.check` runs next (pipeline.ts:120).
5. `visaFlow.wants(text, user)` → visa flow (pipeline.ts:124-148). If it returns null, the flow has ended and the message goes on to step 6.
6. `checkFlow.wants(text, user)` → employer-check flow (pipeline.ts:149-176). If it returns null, the text is masked again without the company-number exception (pipeline.ts:175).
7. Greeting → fixed welcome (pipeline.ts:178-186).
8. Guide detection (`kb.countries.detect`, pipeline.ts:189-191), then `answerer.answer` (pipeline.ts:197-205). Cost goes to `guard.addCost` (pipeline.ts:207). `afterAnswer` (the profile and summary update) runs only on this path (pipeline.ts:220-225).

`handleFile` (pipeline.ts:230-303):
- Caption length check and `guard.check`.
- `maskPersonal(caption)`.
- An open visa evidence session → `visaFlow.handleScreenshot` (pipeline.ts:246-270).
- Otherwise `docFlow.handle`, with `guide` taken from `user.country` and `expected` from `openEvidence(user.checkFlow)` (pipeline.ts:271-284).
- It saves or clears the evidence session (pipeline.ts:285-289).
- History gets a one-line note plus the caption, never the file (pipeline.ts:291-296).
- `afterAnswer` is not called on file turns. The answerer is never involved.

## 1. Capabilities that should become agent tools

### 1a. Guide tools (already tools)

`guideTools(kb, session)` (src/ai/tools.ts:38-85):
- `list_guide_sections({guide})` → `{guide, contents}`, or `{error}`.
- `read_sections({section_ids: number[1..6]})` → for each id, `{section_id, guide, section, part, text, sources}`.

Side effects: they push into `session.seen` and `session.sections` (tools.ts:79-80). `seen` drives the number check (src/ai/answerer.ts:111-141). Read-only, no quota.

### 1b. Company (employer) lookup

Function: `lookup(service: VerifyService, catalog: readonly CountryCatalogEntry[], req: LookupRequest, lang: Lang, now?) → Promise<LookupResponse>` (src/verify/lookup.ts:134-223).
- Input `LookupRequest {country (id, name or alias), number?, name?, nameLocal?}` (lookup.ts:29-36).
- Throws `UnknownCountryError` (lookup.ts:54, 142).
- Output `LookupResponse {version, country{id,name,mode: EffectiveMode}, verdict: LookupVerdict, reason: LookupReason, result?: CheckResult, official: OfficialCheck[], fallback: string[], message (ready Markdown), checkedAt}` (lookup.ts:38-52).
- Verdicts: `found_active | red_flag | cannot_confirm | cannot_check | needs_your_step` (lookup.ts:20, src/verify/types.ts:247).
- Reasons: types.ts:249-263 plus `manual_check | not_researched | source_not_ready | invalid_number` (lookup.ts:21-26).

Per mode (lookup.ts:155-222):
- **automatic**: `service.check()`, then `renderResult`. Official pages and fallback text are appended.
- **guided**: `needs_your_step`, with the official page, steps, good result and the reason it can't be automatic.
- **coming_soon**, **not_researched**, **fallback**: `cannot_check` with advice.

Lower level: `VerifyService.check(CheckRequest {country, number?, nameLatin?, nameLocal?}) → CheckResult` (src/verify/service.ts:91-108; types.ts:18-26, 265-274).
- Results are cached: hits for 24 h, misses for 1 h. Failures are not cached (service.ts:37-38, 103-106).
- Other methods: `sourcesFor`, `allSources`, `countries()`, `detectCountry(text)` (service.ts:66-89).
- Built by `createVerifier` (src/verify/index.ts:31-46).
- Wired in src/app.ts:101-104 when `EMPLOYER_CHECK`, API keys or document reading are on.

Side effects. They differ by caller, and none of them live inside `lookup()`:
- Chat check flow (`CheckFlow.run`, src/conversation/check-flow.ts:347-386):
  - `guard.employerCheck` (`GUARD_CHECKS_PER_DAY`, default 10 per person per day; src/guard/guard.ts:45, 151-156).
  - A refund when the verdict is `cannot_check` or the call throws (check-flow.ts:364-366, 383; guard.ts:158).
  - A "checking…" progress message (check-flow.ts:354).
  - `store.logCheck` into `verify_log`: country, searchedBy, query name and number, verdict, reason, source versions (check-flow.ts:369-379; src/memory/store.ts:105). This is the only `logCheck` caller.
  - It calls `verifier.check` and `renderResult` directly, not `lookup()`. Guided countries go through `lookup()` in `guide()` (check-flow.ts:442-453).
- Document check: calls `lookup()` from inside `assess()`. No `logCheck`. Logged through pino only (src/docs/flow.ts:122-133).
- API: `POST /api/v1/verify` (src/web/verify-api.ts:255-296). It has its own per-key rate limit (verify-api.ts:137). It issues an evidence token for `needs_your_step` (verify-api.ts:179).

Country coverage (src/verify/catalog.ts, 30 entries; effective mode from `effectiveMode`, lookup.ts:77-80; live sources from src/verify/sources.ts:21-34, 53-61):

| Effective mode | Countries |
|---|---|
| automatic (source enabled, terms reviewed, automation allowed) | fr, sg, cy, mv, kh, by, ro, rs, mn, bn, jo (11) |
| coming_soon (catalogue says automatic, no live source) | fj (source disabled: fj-roc.ts:81-90), gb, jp, kr |
| guided, person only (screenshot) | sa, kw, ae, it, la, mu, ru, my, om, bh (10) |
| fallback | qa, pt, iq, lb, cg (5) |

- rs and mn search a downloaded register in Postgres (`PgRegisterStore`). It is refreshed only when the database is Postgres (app.ts:100, 206-220). Under pglite these sources answer "couldn't check".
- The barriers per guided country and the authorized route to automation are in src/verify/access.ts:31-121.
- Country rules (fee cap BDT 165,000, 8 h a day, passport keeping banned) exist only for sa (catalog.ts:153-157).

Number formats and masking: `findNumber` and `numberSpans` (src/verify/core/ids.ts). These are what `keepSpans` uses (check-flow.ts:209-215).

### 1c. Document reading (DocReader) and assessment

Reading: `DocReader.read(ReadInput {data: Uint8Array, mediaType: ReadableType, caption?}) → Promise<{reading: DocReading, costUsd}>` (src/docs/reader.ts:124-138). The implementation is `AiDocReader` (reader.ts:145-177):
- `generateText` with `Output.object({schema: DocReadingSchema})`, temperature 0, `maxOutputTokens` 1500, `maxRetries` 2.
- The user content is `[{type:"file", data, mediaType}, {type:"text", text: caption}]` (reader.ts:160-167).
- Model: `config.docs.model = DOC_MODEL ?? LLM_SMALL_MODEL ?? LLM_MODEL` (src/config.ts:251). Timeout `max(LLM_TIMEOUT_MS, 60s)` (app.ts:91-97).
- `DocReadingSchema` (reader.ts:77-110): `kind` (9 kinds, reader.ts:31-41), `legible`, `country` (ISO-2), `websiteShown`, `companies[≤5] {name, nameLocal, number, numberLabel, status, statusMeaning, expiry, city, role}`, `job`, `payments[≤5]`, `signs[≤8] {code (10 codes, reader.ts:43-54), detail}`.
- The instructions tell the model to transcribe only, never judge, and copy no personal names or IDs (reader.ts:113-122).
- Readable types: jpeg, png, webp, gif, pdf (reader.ts:16-29).

Assessment: `assess(reading: DocReading, opts: AssessOptions {service, catalog, lang, countryHint?, expected?, now?}) → Promise<DocAssessment>` (src/docs/assess.ts:332-516; AssessOptions at :332-341).
- Output `DocAssessment {version, kind, risk: low|medium|high|unknown, country?, company?, checks: DocCheck[] {id, outcome: ok|warning|red_flag|could_not_check, text}, registry?: LookupResponse, evidence?: Expected, comparison?, message}` (assess.ts:34-58).
- Fixed rules:
  - Official-site host check: `hostOf`, `isOfficialHost`, `officialHosts` (assess.ts:269-297, 371-381).
  - Status words (assess.ts:383-397).
  - Comparison with an open evidence session (assess.ts:400-416).
  - An expiry date in the past (assess.ts:418-423).
  - Employer register `lookup()` for employer documents, skipped when the screenshot itself is the person's own search in a non-automatic country (assess.ts:425-463).
  - Payments, and taka amounts against the fee cap (assess.ts:465-481).
  - Hours against the cap (assess.ts:483-490).
  - The reader's warning signs (assess.ts:492-500).
- It opens an evidence session when the lookup says `needs_your_step` (assess.ts:510-514).
- Risk is the worst outcome found (assess.ts:325-330).
- `finish` builds the templated reply (assess.ts:519-569).
- Free text from the model (`detail`) is never shown (assess.ts:17-18).

Wrapper: `DocFlow.handle(DocTurn) → Promise<DocAnswer {text, note, assessment?, evidence?: Expected|null}>` (src/docs/flow.ts:27-55, 82-147). Side effects:
- A size check before download (from the channel's `size`) and after download (flow.ts:86, 101-104).
- `guard.employerCheck` counts one check per document (flow.ts:88-89).
- A refund when the file can't be read, the download fails or the reading fails (flow.ts:90, 98, 113, 144).
- The "Reading your document…" progress message (flow.ts:92).
- `guard.addCost(readerCost)` (flow.ts:112).
- A pino log line "Document checked" (flow.ts:122-133).
- The returned `evidence` drives the session state (flow.ts:135).
- No `logCheck`, no `afterAnswer`.

Coverage: any country in the verify catalogue (via `reading.country`, then `expected.country`, then `countryHint` from the guide; assess.ts:357-360). The register lookup behaves as in section 1b.

API: `POST /api/v1/document` (verify-api.ts:307-400) accepts base64 JSON or multipart and an optional `evidenceToken`.

### 1d. Visa lookup

Function: `visaLookup(service: VisaService, catalog: readonly VisaCatalogEntry[], req: VisaLookupRequest {country, fields?: Record<string,string|undefined>}, lang, now?) → Promise<VisaLookupResponse>` (src/visa/lookup.ts:22-43, 52-101).
- Throws `UnknownVisaCountryError`.
- Output: `{version, country{id,name,mode}, verdict: valid|red_flag|cannot_confirm|cannot_check|needs_your_step, reason: VisaReason, result?: VisaCheckResult, fields: {id,label,where}[], official: VisaOfficialCheck[], fallback, warnings, message, checkedAt}`. The types are in src/visa/types.ts:104-128.
- Mode comes from `visaMode` (lookup.ts:46-50). A catalogue-automatic country with no live source becomes guided.

Lower level: `VisaService.check(country, rawFields) → VisaCheckResult` (src/visa/service.ts:77-122).
- Fields are normalised by `normaliseFields` (service.ts:31-44). `invalid_input` is returned without calling the site.
- Cache key: SHA-256 of the fields. Found results are cached for 30 min, misses for 10 min.
- `fieldsFor(country)` (service.ts:73-75).
- Privacy contract: the details go only to the official site and are never stored or logged (types.ts:6-9).

Side effects in the chat (`VisaFlow.run`, src/conversation/visa-flow.ts:398-432):
- `guard.employerCheck`, with a refund on `cannot_check`, `invalid_input` or a throw.
- A "checking…" progress message.
- pino "Visa checked" with country, verdict and reason.
- History stores the note `[Sent visa details for a check: X]` instead of the message (visa-flow.ts:404; pipeline.ts:137).

API: `POST /api/v1/visa/verify` (src/web/visa-api.ts:121-160) issues a visa evidence token for guided countries (visa-api.ts:74).

Coverage (src/visa/catalog.ts:676-1188, 15 entries):

| Mode | Countries |
|---|---|
| automatic | my (my-imms: employer SSM number + application number; src/visa/sources/my-imms.ts:40-70), mv (mv-xpat: work-permit number + first name) |
| guided, person only (screenshot) | sa, qa, ae, sg, kg, kh, kr, om |
| fallback | kw, jo, bn, it, jp |

Sources: src/visa/sources.ts:9. Inconsistency to settle: the mv-xpat header says "automated checks stay OFF (automationAllowed: false)" (mv-xpat.ts:16-19), but the manifest has `automationAllowed: true, enabled: true` (mv-xpat.ts:98-102). test/visa/visa.test.ts:78 asserts it is switched on.

### 1e. Visa screenshot reading and assessment

Reading: `VisaReader.read({data, mediaType, caption?}) → {reading: VisaReading, costUsd}`. The implementation is `AiVisaReader` (src/visa/screenshot.ts:74-117), with the same model and timeout as DocReader (app.ts:117-123).
- `maxOutputTokens` 800.
- Schema (screenshot.ts:30-62): `legible`, `page`, `websiteShown`, `statusText`, `statusMeaning`, `visaType`, `purpose`, `employer`, `occupation`, `validUntil`, `numberLast4` (only the last 4 characters).

Assessment: `assessVisaScreenshot(reading, {entry?, expected?, lang, now?}) → VisaScreenshotAssessment {version, country?, verdict (not needs_your_step), checks[] {id: readable|official_site|status|purpose|expired|same_visa, outcome}, shown, message}` (screenshot.ts:200-216, 314-413). The assessment is synchronous and makes no network call.

Wrapper: `VisaFlow.handleScreenshot` (visa-flow.ts:312-364). It applies the size limit (default 8 MB, set to `config.docs.maxBytes` in app.ts:130), `guard.employerCheck` with a refund on unreadable or failed reads, `addCost`, and pino. It returns `close`; an unreadable screenshot keeps the session open.

API: `POST /api/v1/visa/screenshot` (visa-api.ts:170-258).

### 1f. Evidence sessions (the person's own search plus a screenshot)

Company sessions (src/docs/evidence.ts):
- `Expected {country, name?, number?}` (evidence.ts:23-27).
- `EvidenceState {step:"evidence", lang, at}` (evidence.ts:30-34).
- TTL 24 h (evidence.ts:20). `openEvidence(raw, now)` (evidence.ts:48-53), `evidenceState()` (evidence.ts:55-57).
- API tokens (no server state): `evidenceSecret`, `issueToken`, `readToken` (evidence.ts:62-97). The format is HMAC-SHA256 over base64url JSON.
- `compareWithExpected(expected, shown) → Comparison` (evidence.ts:101-134): the number decides; otherwise names are compared within the same script.
- `EVIDENCE_ASK` text (evidence.ts:137-140).

Visa sessions (src/visa/screenshot.ts):
- `VisaExpected {country, last4?}`, `VisaEvidenceState {step:"visa_evidence"}`, TTL 24 h (screenshot.ts:24, 122-150).
- `openVisaEvidence` (screenshot.ts:153-159), tokens (screenshot.ts:161-196), `VISA_EVIDENCE_ASK` (screenshot.ts:416-419).

Who opens a session:
- check-flow `guide()` for a guided country (check-flow.ts:449-451).
- `assess()` when the employer lookup says `needs_your_step` (assess.ts:510-514), saved by pipeline.ts:285-289.
- visa-flow `forCountry` for a guided visa country (visa-flow.ts:388-392).

Who closes one:
- A company screenshot that produces a `comparison` (flow.ts:135).
- A readable visa screenshot (pipeline.ts:257).
- A check or visa flow that overwrites the slot (see section 2).

### 1g. What does not exist

- No agency licence lookup (an RL number on OEP) and no BMET lookup in the code. Agencies are covered only by the agencies guide through `read_sections` (prompts/system.md:26, 53).
- "permission_letter" is only a `DocReading.kind` label (reader.ts:37, assess.ts:70). Nothing checks it against BMET.
- No web search.
- The web chat UI has no file upload (no file input in web/src/main.ts). Files arrive only from WhatsApp and Telegram attachments.

## 2. State across turns, and what breaks without the keyword flows

There is one slot per person: `users.check_flow` jsonb (src/db/schema.ts:30). It is read through `store.touch()` and `UserRecord.checkFlow` (store.ts:30-40, 61-82) and written by `store.setCheckFlow` (store.ts:101-103). These states share it:

| step | Owner | TTL | Content |
|---|---|---|---|
| `country`, `number`, `name` | CheckFlow (check-flow.ts:32-43) | 30 min (check-flow.ts:30) | country, number, lang, misses, at |
| `visa_country`, `visa_fields` | VisaFlow (visa-flow.ts:37-44) | 30 min (visa-flow.ts:34) | country, lang, misses, at; never the field values |
| `evidence` | docs/evidence.ts | 24 h | country, name?, number?, lang, at |
| `visa_evidence` | visa/screenshot.ts | 24 h | country, last4?, lang, at |

Each flow recognises only its own steps (check-flow.ts:389-398; visa-flow.ts:457-466). Starting one check silently overwrites any other open state, including a 24-hour evidence session. A company evidence session has no typed "cancel"; only the visa session handles one (visa-flow.ts:249). "reset" and "delete" drop everything (pipeline.ts:106-113).

Flow mechanics:
- Exits: two misses (check-flow.ts:332-340; visa-flow.ts:434-442), a question mid-flow (check-flow.ts:291-294; visa-flow.ts:281-284), or a restart on a trigger.
- Language stickiness: check-flow.ts:253, visa-flow.ts:265.
- Triggers and loose starts: check-flow.ts:45-92, 477-491; visa-flow.ts:46-100. "Number + label" starts: check-flow.ts:72-76, 227-240.

What breaks or must be re-homed if the keyword flows are removed:
1. **Masking exceptions.**
   - `maskPersonal` runs on every message before anything else sees it (pipeline.ts:126, 151; src/conversation/safeguards.ts:45-57).
   - Only `keepSpans` saves a company number at the number step (check-flow.ts:209-215) and the visa fields at their step (visa-flow.ts:253-258, 128-137).
   - Without them, company numbers shaped like an NID or passport number, and every Malaysian or Maldivian visa field, are masked before the agent sees them, so number lookups and automatic visa checks fail.
   - The agent design needs either the raw text available to tools (with masking only for storage) or tool-specific un-masking.
2. **Visa privacy.**
   - Today the visa details never reach history or the answering model. History stores a note instead (pipeline.ts:137; visa-flow.ts:300-306: "Never hand this message to the AI").
   - In an agentic design the details go to the agent model and, unless the turn is rewritten, into `turns` (kept 90 days). That conflicts with src/visa/types.ts:6-9 and docs/PRIVACY.md.
3. **Quota and refunds.** `guard.employerCheck` and `refundEmployerCheck` are called inside the flows (check-flow.ts:349, 365, 383; visa-flow.ts:322-324, 405, 420, 429; flow.ts:88-90). `lookup()`, `visaLookup()`, `assess()` and `assessVisaScreenshot()` count nothing, so the tools must carry this themselves.
4. **verify_log.** Only CheckFlow writes it (check-flow.ts:369-379).
5. **Evidence sessions.** Something must still open, read and close `expected` so a later screenshot is compared with the company or visa asked about. Today the pipeline injects it into DocFlow or VisaFlow (pipeline.ts:246, 274). Alternatively the agent can carry it in history, but `compareWithExpected` and the `same_visa` check are deterministic and need it explicitly.
6. **Progress messages.** "checking…" and "reading…" are posted through `opts.progress` (handler.ts:129-133). The tools would need access to it.
7. **Test mode and AI outages.** CheckFlow, the automatic VisaFlow and the guided steps all work with no AI key (TestModeAnswerer, src/conversation/answerer.ts:72-88). An all-agent design loses employer and visa checks when the AI is off, unless a fallback is kept.
8. **afterAnswer.** Profile and summary updates run only on the answerer path (pipeline.ts:220-225), not on check or file turns. Under one agent they would run on every turn. Decide whether file turns should feed the summary.
9. **Unaffected.** The web APIs (src/web/verify-api.ts, src/web/visa-api.ts) call `lookup`, `assess`, `visaLookup` and `assessVisaScreenshot` directly and keep working if those library functions stay.
10. **Restart replay drops files.** app.ts:238 rebuilds the message with `attachments: []`, so a file message replayed after a crash becomes its caption only. The inbox stores text only (handler.ts:101-107).

## 3. How messages reach the model today, and what AI SDK v7 supports

The answerer (src/ai/answerer.ts:77-153):
- System prompt: two `SystemModelMessage`s, the fixed part with a 1-hour cache point and this person's part (answerer.ts:87-94). They are passed as `instructions:` (answerer.ts:164).
- `messages`: past turns as plain-string user and assistant messages, then the current text (answerer.ts:95-101). History is always text. Turns come from the `turns` table (store.ts:109-123) through `buildContext` (src/conversation/context.ts:36-61), which uses a token budget and at most 40 turns.
- **History never holds images.** A file turn is stored as `[Sent a document: <kind>; risk <risk>] <caption>`, or the visa note, plus the reply after masking (pipeline.ts:258-263, 291-296; flow.ts:64, 71; i18n fileNote at src/conversation/i18n.ts:74, 111).
- Tools: only the guide tools. Step limit `MAX_STEPS = 8` (answerer.ts:20, 167). A number-check retry (answerer.ts:111-141) and a no-text retry (answerer.ts:104-108).

`IncomingFile` (flow.ts:19-25) is `{mediaType: ReadableType, size?: number, fetch(): Promise<Uint8Array>}`. It is built by `readableFile` (src/channels/handler.ts:47-63) from a Chat SDK `Attachment`:
- Type `image` or `file` only. Telegram photos with no type are taken as JPEG.
- The download is lazy (`fetchData()` or `data`), normalised to `Uint8Array`.
- `toIncoming` keeps only the first readable attachment of a batch, with all the texts joined as its caption (handler.ts:69-84). Other files in the batch are dropped.
- Size limit `DOC_MAX_MB` (default 10 MB) (config.ts:99, 252). It is checked against the channel's `size` before download and against `byteLength` after (flow.ts:86, 101).
- Readable types: image/jpeg, png, webp, gif, application/pdf (reader.ts:16-22).
- The bytes go only to the reader model and are never stored (flow.ts:6-7).

AI SDK v7 (`ai` 7.0.180, `@ai-sdk/provider-utils` 5.0.83, dist/index.d.ts):
- **User message content:** `UserContent = string | Array<TextPart | ImagePart | FilePart>` (d.ts:1923).
  - `FilePart {type:'file', data: FileData | DataContent | URL | ProviderReference, mediaType, filename?}` (d.ts:221-255). `DataContent` includes `Uint8Array`, so a fetched file can go in as is, exactly as reader.ts:164 already does.
  - `ImagePart` is deprecated in favour of `FilePart` with an image `mediaType` (d.ts:189-217).
- **Tool results:** `tool({... toModelOutput({toolCallId, input, output}) => ToolResultOutput})` (d.ts:2389-2407). `ToolResultOutput` includes `{type:'content', value: Array<{type:'text', text} | {type:'file', data: FileData /* tagged {type:'data', data} */, mediaType, filename?} | deprecated 'image-data', 'file-data', …>}` (d.ts:380-600). So a tool can return an image or PDF to the model. Without `toModelOutput`, the result is sent as JSON.
- **OpenRouter provider 3.1.0** (dist/index.js):
  - User file parts: images become `image_url` data URLs; other types (PDF) become `{type:"file", file:{filename, file_data}}` (index.js:3740-3800).
  - Tool results with `type:'content'` become an array content on the `role:"tool"` message, with images as `image_url` and other files as `file` (index.js:3915-3975).
  - **Not verified:** whether OpenRouter's Anthropic route passes image or PDF parts inside a `tool` message through to Claude. That needs a live test before relying on "the tool returns the image". The safe option is to put the file in the current user message.
- Tests use `MockLanguageModelV4` from `ai/test` (test/ai/ai.test.ts:1).

## 4. Tests that pin the current routing

These need rewriting or retiring:
- **test/conversation/pipeline.test.ts:** "asks for text when a voice note or photo arrives" (:57) and the greeting, guide-memory and masking tests (:63-141). They build `Conversation` with TestModeAnswerer.
- **test/conversation/check-flow.test.ts:** entirely keyword-flow behaviour (:64-377), including triggers (:65-86), number starts (:87-145), the step walk (:146-173), keepSpans masking (:174-192, :334), cancel and expiry (:216, :298), guard and refund (:235, :324), verify_log (:244), mid-flow questions (:279-296), and the "no flow configured" case (:351).
- **test/conversation/visa-flow.test.ts:** triggers (:76), `extractFields` (:84), the flow walk (:91), "asks again once, then stops without handing the message to the AI" (:107), guided plus screenshot (:116), Maldives (:138), fallback (:148), cancel (:154).
- **test/docs/docs.test.ts:**
  - "documents in the chat" (:378-473) pins the file path: note-only history (:422), the size refusal (:437), read failure (:449), the 'send text' reply without reading (:459), and sendTextOrFile (:465).
  - "attachments from the channels" (:330-376) pins `readableFile` and `toIncoming`. It stays valid if the handler is kept.
  - The `assess` unit tests (:106-328) and the API tests (:475-539) stay valid if `assess` is kept as a library.
- **test/docs/evidence.test.ts:**
  - "the whole workflow in the chat" (:262-345): "check company → Saudi → official steps; screenshot → same company…" (:310) and "job offer → session…; screenshot of another company → red flag" (:331).
  - Token, compare, assess and API tests (:115-260, :347-445) stay valid as library tests.
- **test/channels/handler.test.ts** (:22-33): `toIncoming` shapes. They stay valid if the channel layer is unchanged.
- **test/integration/app.test.ts:** "WhatsApp voice notes and photos" (:171-190) pins the placeholder and "send text" behaviour. The other cases are channel plumbing.
- **test/ai/ai.test.ts** (:146-196): AiAnswerer with the guide tools only (contents, read, cost, number retry, no-text retry). It needs extending for the new tools and file parts. Prompt placeholders: :124.

Library-level tests that should survive unchanged: test/verify/*, test/visa/visa.test.ts, test/web/verify-api.test.ts, test/web/visa-api.test.ts, test/guard/guard.test.ts, test/memory/store.test.ts.

The evals (evals/run.ts:331-355) call `AiAnswerer.answer` directly, not `Conversation`, so they test the text path only.

## 5. What prompts/system.md says now

- system.md:12-13: "You can't apply for anything or check someone's visa or application. You can't see photos or documents in this chat: a photo, screenshot or PDF sent to the bot goes to a separate document check, which replies on its own. If someone asks you to look at a document, tell them to send it as a photo or PDF." This needs rewriting.
- system.md:33: the only tool named is `read_sections`, with the process of opening up to 6 sections at once.
- system.md:66: don't reveal "your tools".
- system.md:72-81: the triage order. Item 5, "Someone describing an offer they got", leads to the Offer check.
- system.md:94-101: the **Offer check** is text-only and guide-only: price, visa and job, who is offering, how the money is wanted, what is missing. It forbids calling an offer "safe", "real" or "a scam", and tells the bot to say which of the guide's warning signs it matches and how to check. Nothing about calling a register or visa check, or reading a document.
- system.md:53: never recommend, rate or approve an agency; an OEP "Active" licence doesn't make an agency honest.
- system.md:157-166: the offer-check example tells the person to check the visa number themselves on ksavisa.sa.
- The prompt says nothing about employer or visa checks as capabilities, evidence screenshots, risk levels, the person's daily check limit, or the 24-hour sessions. Those rules live only in code and fixed templates (assess.ts:17-18: "Free text the model wrote… is never shown"; reader.ts:1-5: "The model only transcribes and labels: it never judges whether a document is real"). An agent that "judges holistically" reverses that design principle, which is stated in reader.ts:3-5 and assess.ts:1-3 ("fixed checks, fixed wording, never 'fake' or 'genuine'").
