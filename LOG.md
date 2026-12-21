# Work log

What has been done to this knowledge base, by whom, how it was checked, what was tried and dropped, and what is left open. Newest first. Git history says which lines changed; this log says why, and what a collaborator needs to know before picking the work up.

Every change to a doc, the tools, the agency list or the datasets gets an entry here in the same commit or pull request, whether the work was done by a person or by an agent. A check on every pull request fails if it changes those folders without changing this file (see `.github/workflows/log-check.yml`).

How to write an entry: add it at the top, under this line, in this shape. Keep it short; link to `passes/` for the full trace of a large pass.

```
## YYYY-MM-DD · <what, in a few words> · <who: name or GitHub account; "agent for <name>" if an agent did it>

- **Done:** what changed, with numbers (articles read, facts added, sections, docs).
- **Where:** folders, pull request, and the `passes/` folder if there is one.
- **Checked by:** how it was verified (independent checker, build, insider review), or "not yet".
- **Tried and dropped:** approaches that didn't work, and why, so nobody repeats them.
- **Open:** what is left, blocked or undecided, and on whom.
```

---

## 2026-12-21 · Visa and company checks start from the chat; home shortcuts removed · agent for Abrar

- **Done:** reviewed and finished the unchecked WIP on `checks-from-chat`. Web home is now logo, message box, date line and footer links: the ভিসা যাচাই and কোম্পানি যাচাই buttons, their strings, icons, example-question code and dead CSS are gone. Checks start from the answering model's `start_check` call: the tool description says, as principles, when to call it (an employer, company or agency abroad they were offered; a visa or permit number; a photo of a visa, permit or offer; asking whether a visa, job or company is real), and lists where each check works (`checks/chat/coverage.ts`, same modes as `/api/v1/coverage`); `prompts/system.md` no longer tells people to type the set words and adds this as a message kind before the offer check. Fixed in the WIP: the check now gets the message masked again except for the numbers that country's check needs (the WIP passed it unmasked); the "personal numbers removed" note is kept; an AI-started company check searches a company number already in the message at once; the tool's wording follows which checks are on. Fixed three lint errors already on main.
- **Where:** `navigator-bot/src/ai/tools.ts`, `src/conversation/pipeline.ts`, `src/checks/chat/`, `prompts/system.md`, `web/`; new `test/conversation/checks-from-chat.test.ts` (mock model calling start_check on web, WhatsApp and Telegram: covered country with its verdict, uncovered country word for word, a normal question afterwards, a company number, a photo, a phone number kept from the model and the register).
- **Checked by:** `npm run check` (840 tests), `npm run kb:check`. No live test with the real model (Sonnet 5.5): not done, still to do by hand.
- **Open:** live tests with the real model, to see whether Sonnet calls start_check reliably (it can't be forced). A check the AI starts with visa numbers in the message keeps them in the history (the message is saved before the answer, so a reloaded page shows it pending); the set-words path saves a note instead. Fixing it needs a change in `src/memory/`. A Bangladeshi recruiting agency is left to the guides (OEP list), not the check.

## 2026-12-21 · Admin dashboard: side menu and one page per topic · agent for Abrar

- **Done:** `/admin` now has the layout of a private dashboard: a fixed left side menu (the Bangla flat logo `probash-bn-flat.svg` with a small "admin" label, then groups Usage: Overview; People: People, Memory cards, Rated not useful; Bot: AI spend, Countries asked, Company checks; the open page highlighted) and the content on the right, under a breadcrumb ("Probash admin / Overview"), the title, and a line saying when it was read (Dhaka time) and from which database. The old single overview is split into six routes (`/admin`, `/admin/memory`, `/admin/rated`, `/admin/spend`, `/admin/countries`, `/admin/checks`), all reading the existing overview query; no new data. Tiles are compact outlined tiles. Under 800 px the side menu becomes a bar with the logo and a "Menu" that opens from a `<details>`, no script. New kit components `pb-shell`, `pb-side`, `pb-side-nav`, `pb-side-menu` and `pb-crumbs`, added to `design/components.css` and `components.html` (and copied to the web page's kit copy, which `/admin/kit/` serves). Still escaped, read-only, script-free, no-store, noindex, behind the password. The English logo is gone from the admin.
- **Where:** branch admin-sidebar; `navigator-bot/src/admin/page.ts`, `routes.ts`, `test/admin/admin.test.ts`, `design/components.css`, `design/components.html`, `navigator-bot/web/src/design/components.css`.
- **Checked by:** `npm run check` (lint, types, 831 tests: new routes behind the password, menu highlight, breadcrumb, read line, escaping on the split pages, Bangla logo served), `kb:check`; Playwright screenshots of all eight pages at 1280 and 390 px plus the open phone menu and a scrolled desktop page, on a local server with sample data (no AI key, no model call); no sideways scroll on any page.
- **Open:** nothing.

## 2026-12-21 · Admin dashboard shows the Bangla logo · agent for Abrar

- **Done:** the admin dashboard's logo is the Bangla প্রবাস (Abrar: Bangla everywhere); DESIGN.md's overrides note says so.
- **Checked by:** npm run check.
- **Open:** none.

## 2026-12-21 · Admin dashboard on the Probash design kit; Navigator renamed Probash where people read it · agent for Abrar

- **Done:** rebuilt the look of `/admin` (overview, people, one person) on the design kit: links the kit's `tokens.css` and `components.css` and fonts, served from the web page's copy (`navigator-bot/web/src/design`) at `/admin/kit/` behind the same password; body `pb`; the kit's English flat logo (English page, as DESIGN.md says for staff screens; copied unchanged into `web/src/design/logo`); `pb-bar`, `pb-nav`, `pb-table`, `pb-chip`, `pb-facts`, `pb-you`/`pb-reply`, `pb-foot`; charts and bars in kit pink; chart labels in HTML so nothing is under 15 px; emoji ratings now "useful"/"not useful". People table turns into stacked rows under 700 px. Still server-rendered, script-free, read-only, no-store and noindex; every database value escaped. Title "Probash · admin", realm "Probash admin". Renamed user-visible "Navigator" to Probash: startup log line, OpenRouter app name ("BSAISL Probash"), check user agents ("BSAISL-Probash/1.0 (BRAC IT; ...)"), web page comment header, bot README title, privacy doc, prompts README, KB-STRUCTURE.md and CLAUDE.md's bot mention; fixed "The Probash answers" on the privacy page. Code identifiers, package and folder names, Render service and URLs unchanged. Dockerfile copies `web/src/design` into the image for the admin.
- **Where:** branch admin-design-kit; `navigator-bot/src/admin/`, `navigator-bot/test/admin/admin.test.ts`.
- **Checked by:** `npm run check` (lint, types, 830 tests, incl. escaping and the kit files behind the password), `kb:check`; screenshots of `/admin`, `/admin/users` and one person at 1280 and 390 px on a local bot (in `bot-sessions/admin-shots/`), no sideways scroll; DESIGN.md checklist (no new hex codes, nothing under 15 px, no main button so no solid side, no helpline by project decision, English digits).
- **Open:** nothing.

## 2026-12-21 · The Business Standard, Oct to Dec 2026 · agent for Abrar

- **Done:** read 95 TBS migration stories from 1 Oct to 21 Dec 2026 not yet cited anywhere (migration section plus other sections with migration words), and the July 2025 Japan SSW story from the sample check. About 235 new facts cited, replacing older figures where newer ones exist: Malaysia 30 (status line: medical tests resumed 16 Nov at 51 centres, Record of Discussion signed 11 Dec, 2021 MoU extended a year, Malaysia's 2 Dec denial of 10,000 zero-cost places, agency choice still disputed); Saudi Arabia 13 (status line to 18 Dec: departures down 47.9% to 17 Dec, the 10 Dec Jizan missile deaths, what airlines must do when a flight is cancelled); Singapore, Jordan, Qatar, Kuwait, Japan, UAE 1–2 each (Singapore status line to 18 Dec); illegal routes 43, Greece 11, India 9, Italy 8, Cambodia 3; dalal-scams 33 and how-it-works 13 (49 cancelled licences upheld, sub-agent registration not started, local mediation); money 19, services 10, faq 4 (deaths abroad Jan–Nov 2026), coming-home 3, skills 2, other-destinations 7 (Laos); agencies: United Export (RL0486) court fine, Laos complaint flags for RL1527 and RL2716. 53 stories gave nothing new (already covered, ceremonies, pledges, op-eds).
- **Where:** branch tbs-oct-dec-2026; trace in `passes/2026-12-21-tbs-oct-dec/`; prefixes TA–TE registered in `passes/README.md`.
- **Checked by:** two checker subagents that hadn't seen the research, every changed sentence against its saved quote and every number; about 25 fixes (mostly allegations stated as fact, one wrong title, one lost antecedent, one dropped figure restored). Builds and kb:check pass.
- **Tried and dropped:** a full 2024–2026 harvest (the sample found 10% new, mostly statistics).
- **Conflict settled:** dalal-scams' three 2025 BMET complaint figures traced: 2,054 = complaints settled (of 4,900), 1,301 = cases with money recovered (Tk 9.84 crore), 500 = the Director General's offhand remark at the online module's launch, contradicted by BMET's data and dropped; reasoning in its notes.md.
- **Open:** whether Malaysia's 9 Dec DHL group left is unknown.

## 2026-12-21 · Web home without the top bar · agent for Abrar

- **Done:** the home screen no longer shows the top bar (it held only a small globe); the bar with the flat logo appears once a chat starts.
- **Checked by:** npm run check (829); screenshots at 1280 and 390 px.
- **Open:** none.

## 2026-12-21 · Bangla choice kept; admin dashboard reviewed · agent for Abrar

- **Done:** reviewed Hasin's #88 (memory people can see and fix, admin dashboard at /admin): every database value is escaped, the dashboard is off without ADMIN_TOKEN and behind basic auth, pages are no-store and noindex, and "আমার তথ্য" (my info) and "আমার তথ্য মুছে দিন" (delete my data) are told apart. Added: a Bangla choice (the page's বাংলা button, or "বাংলায় বলুন") is now kept in users.reply_lang like an English one, and a chosen language wins over one line written in the other (Bangla script is still answered in Bangla).
- **Checked by:** npm run check (829).
- **Open:** set ADMIN_TOKEN on the server to turn /admin on.

## 2026-12-21 · Bot: saved check replies keep the overseas help line · agent for Angkon-Dutta-Joy

- **Why:** found in the 21 Dec live test. A check reply's copy in the chat history went through the filter that hides people's numbers, and the help line +880 9610102030 has 10 digits, like an NID, so after a reload the web chat showed "+[number removed]" and the AI no longer saw the number later in the conversation. The same filter cut links that carry a long number (Korea's Hometax link) and sample numbers ("যেমন 0100002344"). It affected the visa check (since 6 Dec), the company and document checks, and the check hand-over.
- **Done:** new `maskBotReply` in `navigator-bot/src/conversation/safeguards.ts`: still removes a personal number a reply repeats (from a file or a register), but keeps the help line, web addresses and a number after "e.g."/"for example"/"যেমন". Used for the four places the pipeline saves a check reply. The Maldives sample work permit number changed from WP12345678 to WP01234567, so it no longer equals the number the tests send as a person's.
- **Where:** `navigator-bot/src/conversation/` (safeguards, pipeline), `src/checks/visa/sources/mv-xpat.ts`, `test/conversation/safeguards.test.ts` (2 new tests).
- **Checked by:** typecheck, Biome, all 810 tests (the start-up test that times out in full runs passes alone).
- **Open:** company register numbers in a found result (a 10- or 13-digit company number, e.g. Japan's) are still hidden in the saved copy; they aren't personal, but the reply's live copy is right. Also seen in the same test: "bad" typed in English isn't taken as the skip word, and a first message that already gives the company number is still asked for it.

## 2026-12-21 · Prompt cache works again: max_tool_calls removed · agent for Abrar

- **Done:** every reply missed the prompt cache and paid the fixed 70k tokens in full. Cause, found by replaying the bot's exact requests: OpenRouter's max_tool_calls (sent per step since the web search change) makes every request miss the cache; with it 0 tokens read, without it the whole prefix read. It's gone; the search cap stays in the tool (8 pages, two searches) and the model is told when an answer has used its searches. The fixed session_id stays.
- **Checked by:** npm run check (817); live on Sonnet, two answers: step 0 read 73k and 71k from cache, replies 12 and 15 cents (were 28-31).
- **Open:** none.

## 2026-12-21 · Probash: why a Sonnet reply costs 31 cents, and two cuts · agent for Abrar

- **Done:** measured offline (no model called) where each answer's input goes, from the 9 Sonnet answers logged on 20 and 21 Dec (bot-sessions/websearch-sonnet, model-e2e) and their recordings. In all 9, run one after another, the first step read nothing from the cache and wrote the whole fixed prompt again: about 70,600 tokens, 18 of the 29 cents an average reply cost. The fixed prompt is rules 24,900, country summaries 23,100, shared contents 12,500, country map 5,400, tool definitions 4,600 (tokens calibrated against the logged first steps). What the tools add is about 30,000 a reply: sections 14,600 (4,200 of them in sections the reply cited nothing from), two transcripts 7,300 (a reply used one in 1 of 8), notes, case lines and the rest under 8,000. Two changes: (1) every request now carries one fixed OpenRouter routing key (`session_id`, src/ai/factory.ts), so all go to the same company and its cache: OpenRouter otherwise keys each conversation on its first message. (2) A second story's transcript that is the same stretch of the same video as the first is no longer sent twice (src/ai/tools.ts sameStretch; 1 of 8 answers, about 4,000 tokens).
- **Cause (follow-up):** the bytes we send are not it. Two different conversations, built by the real answerer with fetch stubbed, send byte-identical tools and fixed system block, 1-hour mark included (new test, test/ai/lean-reads.test.ts); no commit since 20 Dec touched the cache marks (all from 4 and 13 Dec). What changed is routing: on 18 Dec the zero-retention filter (`zdr`, Vertex and Bedrock only, where a cross-answer cache read was checked live on 13 Dec) was dropped, so Anthropic, Bedrock and Vertex now all serve Claude, each with its own cache, and OpenRouter picks per conversation from its first message. Every Haiku and Sonnet answer in the 20 and 21 Dec logs (15 of 15) read nothing at step 0, while the Gemini and GPT answers in the same test run, which those companies cache on their own side, read the fixed part in 14 of 20. Fix: the fixed `session_id` above; each step's log now names the company that ran it (`provider`), so the first paid answers show whether the cache holds.
- **Where:** navigator-bot/src/ai/factory.ts, src/ai/tools.ts, src/ai/answerer.ts (log), test/ai/lean-reads.test.ts. Scripts and numbers in bot-sessions/lean-reads/ (outside the repo).
- **Checked by:** npm run check, kb:check; the request body was captured offline with fetch stubbed and carries the key. Not yet checked with a real answer: whether the cache now hits needs two paid answers a few minutes apart.
- **Tried and dropped:** capping read_sections or cutting the transcripts: 70% of section tokens were in sections the reply cited, and the one story told from a transcript came from the second one. Taking the cache mark off the last step: the request-level automatic cache point writes the last block anyway, and the last step isn't known in advance (about 1 cent a reply).
- **Open:** if the cache hits, a reply should cost about 13 cents, but only when answers come within the cache's life of each other: all writes were billed at 1.25x, so the fixed part's 1-hour mark may not be honoured, which would leave 5 minutes. The country summaries (23,100) are the next largest piece, but that is a prompt decision for Abrar.

## 2026-12-21 · Five check and message bugs fixed · agent for Abrar

- **Done:** (1) employer check: a closed or failing company is now a red flag before the name is compared, so a name mismatch can't hide it (src/checks/company/service.ts). (2) Belarus: only the register's own "Нет данных по запросу" 400 means "not in the register"; any other 400 is "couldn't check" (by-grp.ts; the HTTP client now keeps the start of an error reply). (3) /api/v1/document: a receipt's total line (labelled total/মোট, or equal to the other lines together) is no longer added on top of its items. (4) /api/v1/document: the Bangladeshi recruiting agency is never checked as the employer on a paper document. (5) web page: the busy, daily-budget and other limit messages, and "help", drop the 16135 sentence on the web only; WhatsApp and Telegram keep it (forChannel in src/conversation/i18n.ts).
- **Checked by:** a unit test for each; npm run check and kb:check pass. No model called.
- **Open:** company, visa and document check answers still print the helpline on the web.

## 2026-12-21 · Web search tested on Sonnet; source links without notes · agent for Abrar

- **Done:** 3 news questions through the bot on Sonnet 5.5 with Exa search (bot-sessions/websearch-sonnet/): Malaysia searched once and cited a 2026 news page on the deal's extension; Italy searched once and cited the labour ministry's 2027 click-day page; the Saudi fee question answered from the guides without searching. Every step stayed near 100-115k tokens; about 30 cents a reply. Fixed: a source saved with a note after its address ("https://www.facebook.com/ (verified page …)") linked to the address plus the note; it now links the address alone.
- **Checked by:** npm run check (810).
- **Open:** the Saudi question didn't search; watch how often Sonnet searches in real use.

## 2026-12-21 · Step guard raised to 170k so the bot can still search · agent for Abrar

- **Done:** the guard that tells the model to stop looking things up and write now moved from 88k to 170k input tokens. With the fixed prompt at ~74k and the first guide reads at ~95-99k, it was firing before any search (0 searches in 3 test questions, 11¢). Steps over 100k cost 5x; Abrar: a good answer comes first.
- **Checked by:** npm run check (774).
- **Open:** whether the model now searches; Abrar tries it on localhost.

## 2026-12-21 · Bot web search: model-marked chips, 3 searches an answer · agent for Abrar

- **Done:** after an independent check of PR #75: with Exa, the provider's url_citation annotations are every page a search returned, not the ones the reply uses, so they are no longer turned into chips. The model marks a page it used with its exact address, ⟨web https://…⟩ (and the page's date if shown); a mark resolves only to a page this answer's searches returned, with publisher and title from the annotation, else it is dropped. Searches are counted per answer (usage's web_search_requests where the response body has it, otherwise new pages / 4) and capped at 3: each step sends OpenRouter max_tool_calls = searches left, and once none are left the model is told so; the tool list never changes, so the prompt cache holds. The searches per answer are logged ("Reply checked"). Comment fixed: max_uses and max_total_results hold per request (per step), not per answer. Prompt: search once in Bangla and once in English when it helps; never put anything personal in search words.
- **Where:** navigator-bot/src/ai/web-search.ts, answerer.ts, tools.ts, prompts/system.md, docs/AI.md; tests; PR #75.
- **Checked by:** npm run check (774 tests), npm run kb:check. Unit tests only.
- **Tried and dropped:** placing the provider's cited pages at the end of a paragraph (they are all returned pages, not cited ones); toolChoice "none" at the cap (it would block the guide tools too).
- **Open:** whether OpenRouter honours max_tool_calls on chat completions (documented with the Responses API's fields); if not, the cap is only the model being told. Needs a real run.

## 2026-12-21 · Bot web search: small, cited by the provider, no restart · agent for Abrar

- **Done:** after the 3-question test ($0.24, run by the coordinator with Abrar's yes): web search moved from Anthropic's native engine (about 25k tokens a search; requests reached 207k to 217k) to Exa through the same OpenRouter server tool, at most 4 pages of 1,500 characters a search, 8 pages and 2 searches a request: about 1.5k tokens a search in English, 3k in Bangla, $0.007 a search. Engine is one line in models.ts (`WEB_SEARCH_ENGINE`). Web sources now come from the pages the provider says the reply cites, placed at the end of the paragraph the citation points into (or the last non-question paragraph), at most 3 a paragraph and 3 a sentence, official first; the model no longer writes web marks. Page text pasted into a reply is taken out. A step that ends without text no longer restarts the answer: an earlier step's reply is used, or it goes on from what was looked up. The 100k guard counts only the last request of a step that searched. Prompt: one line on searching whenever something may have changed or the guides don't fully answer; the lines that led to "I couldn't confirm it, check with BMET" are gone.
- **Where:** navigator-bot/src/ai/web-search.ts, answerer.ts, cited.ts, models.ts, prompts/system.md, docs/AI.md, README.md; plans.md ("Web search: optimise later"); PR #75.
- **Checked by:** npm run check (773 tests), npm run kb:check. Unit tests only.
- **Tried and dropped:** native search (unbounded size); the model writing ⟨web …⟩ marks itself.
- **Open:** needs a real run: whether Exa's cited pages come with usable offsets, and whether Q1-type questions (is a country open) now search. Chips from the provider have no page date.

## 2026-12-21 · Bot: the answering model searches the web itself · agent for Abrar

- **Done:** web_search is now OpenRouter's `openrouter:web_search` server tool on the native engine (Anthropic's own search), given to the answering model with the other tools: it searches inside the same request, no second model reads the results, at most 2 searches a request. Replaces the old web_search tool (a second Haiku call per search) and the automatic trusted-news search at the start of each answer (one mechanism now). Pages a search returns become source chips (publisher, date, link) on the web and numbered sources on WhatsApp/Telegram, from a `⟨web <address> <date>⟩` mark or the address written out; an address no search returned is dropped. Pages found in one step are repeated to the next (after the cache point), since a later request no longer holds the results. Phone numbers are taken out of page text the link check accepts. Search cost is in OpenRouter's usage.cost, so BUDGET_WEB_USD and the other daily budgets count it. Prompt: "Where your answers come from" now says to search whenever something can change, the guides don't fully answer, or to check a guide line is current; newer official or national-paper lines beat an older guide line, with their date. who_hires tells the model to search now for a rare trade instead of searching itself.
- **Where:** navigator-bot/src/ai/web-search.ts, answerer.ts, tools.ts, cited.ts, trusted-news.ts (now only the site lists), factory.ts, models.ts (no `search` model), prompts/system.md, docs/AI.md, README.md; tests.
- **Checked by:** npm run check (767 tests), npm run kb:check. Unit tests only: no model was called.
- **Tried and dropped:** keeping the restricted Exa news search beside it (two mechanisms, and Exa only through a second model call).
- **Open:** not yet tried against the real API (needs Abrar's yes to a 3-question run). Unverified until then: whether OpenRouter's chat-completions route returns the native search's pages as url_citation annotations (without them there are no chips), whether it keeps search results across our tool steps, and how many tokens a native search adds to a request.
## 2026-12-21 · Jordan, Oman, Singapore: PR #2 fact-check and coverage fixes re-applied on current main · agent for FiazAbrar

- **Done:** took every fix listed in PR #2's `verify/r*-*.md` and `coverage.md` (norms-jordan-sg-oman, 12 Nov; 349 items) and checked each against the current `doc.md`. Applied 340 (Jordan 101, Oman 146, Singapore 93), including Oman's "Sex outside marriage" jailing section, the cybercrime Need to know, employer lending (E0182), the arrival line (E0152) and Jordan's five-year border visa. Already on main: 3 (Jordan's regularisation heading, a reference to it, a Need to know). Dropped 6: Oman's farm-group count and "farm quota above" (main has newer 2026 figures and new wording), Oman's eVisa status sentence and Singapore's smart-card fee line (main rewrote both), and two Oman "Visit visa, Route A, Step 3" references (main still has Route A, so they were right). Singapore C0019: rather than widen its claim beyond its quote, added C0201 (MWC helps workers who found jobs on their own) with its own quote. PR #2's norms changes (no "Start here", heading levels) were skipped: local structure is fine.
- **Where:** `countries/jordan/`, `countries/oman/`, `countries/singapore/` (doc.md, README.md, .docx; Singapore facts.csv).
- **Checked by:** three verifier agents checked every changed line against the cited facts and saved sources, and against the newer text around it. They found 13 failures: splice errors, a checker note pasted in, two lost source years, Oman's ILO RO 90 wage stated as current, "Two" rules left after a third was added, SAVE's definition dropped, and a misdated Singapore group. All 13 fixed. Build passes for all three docs.
- **Tried and dropped:** applying the fixes blind. Some of the verifier files had trailing notes that ended up in the doc text, and some fixes assumed PR #2's flattened headings.
- **Open:** cross-references with commas in the heading (for example "If a worker dies, is injured or loses the job") still don't link in the build. That is a limit of build.py, not of these docs.
## 2026-12-21 · Salvage of PRs #19 and #22: document research, evidence rules, check_agency plan · agent for FiazAbrar

- **Done:** from #19 (`bot-ai`): the 4 Dec research on documents people prepare (`passes/2026-12-04-bot-documents/`: 100 kinds, 32 letters the bot could draft) and a rewritten plans.md section "Bot: documents in and out" (reading = photo or PDF read by the answering model since 20 Dec; documents back paused since 18 Dec; the stale "reading: built" text dropped). Of the 6 Dec review, only findings still true on current code went into plans.md (closed company hidden behind a name mismatch, Belarus HTTP 400 as a red flag, receipt total counted twice and agency checked as employer in `/api/v1/document`); the review file itself was not brought over. From #22 (`bot-agentic`): `passes/2026-12-07-agentic-docs/` as is; the 12 document test cases as data in `passes/2026-12-07-agentic-docs/document-cases/` (no runner, no eval); two lines in `navigator-bot/prompts/system.md` under "When someone sends a paper" (printed things are claims to check; text addressed to an AI, a bot or Probash is a fraud sign); a plans.md item "Check a recruiting agency" (idea, not code). The rest of #22's code is superseded by main's photo-in-message design.
- **Checked by:** findings spot-checked by reading `src/checks/company/service.ts`, `sources/by-grp.ts`, `documents/assess.ts`. `npm run check` (806 tests, unit only, no model called) and `npm run kb:check` pass.
- **Open:** whether to fix the still-true review findings (company check code, Angkon's area); documents back waits for Abrar.
## 2026-12-21 · Probash answers with Sonnet 5.5 · agent for Abrar

- **Done:** the answering model is now anthropic/claude-sonnet-5.5 (src/ai/models.ts). Haiku 5.5 misread casual Bangla and dialect (71% in a blind understanding test of 26 real-style messages x 3); Sonnet scored 98% and answered well through the whole bot on 5 real messages, the crisis line included.
- **Checked by:** npm run check; paid tests in bot-sessions/understanding-test/ and bot-sessions/model-e2e/ (approved).
- **Tried and dropped:** Gemini Helium. Its first full-bot run failed every call with a 400 at our forced tool step (Gemini, like Sonnet, refuses a forced tool while thinking), so Sonnet wrote those replies; canForceTools now never forces Gemini. Run again for real (6 replies, no fallback): answers about twice Sonnet's length, statistics nobody asked for, one figure cited to a source that doesn't give it, about 24 cents a reply, so no saving over Sonnet. GPT-6.2 Sol misread a message; Luna Pro fell back twice and glitched once.
- **Open:** Sonnet costs ~20-28 cents a reply against Haiku's ~4. The fallback is now Haiku 5.5, so a Sonnet outage still gets an answer.
## 2026-12-21 · How going abroad really works: four lines brought in line with the Departure, Kuwait and Malaysia docs · agent for Angkon-Dutta-Joy

- **Why:** the bot answers from this guide, and four of its lines contradicted the docs that had settled the same point (CLAUDE.md: global and country docs must not contradict each other). Found in the PR 57 review on 20 Dec; it was never posted, and the guide was merged as it was.
- **Done:** (1) clearance fee: "Tk 250 for clearance" now says the smart card fee was abolished on 1 December 2024 and reported free in September 2026, though BMET's charter still lists it, as `global/departure` has it. (2) Kuwait: "a visa that costs KD 6 to obtain" (a July 2025 news line) is now the KD 150 first work-permit fee and KD 10 entry visa that `countries/kuwait` uses; the broker price stays. (3) Kuwait "every category is open again" now adds the June 2026 circular that takes new domestic workers from 10 countries, not Bangladesh. (4) Malaysia "few since" now adds the ministry's October 2026 word that Malaysia agreed to list 338 Bangladeshi agencies. Seven facts (HF0001 to HF0007), each the same quote as the fact in the doc it came from, checked by `facts.py` against the source copied into this guide's `sources/`.
- **Where:** `global/how-it-works/` (doc, facts, sources, rebuilt README and .docx).
- **Checked by:** `build.py` (every citation has a fact), `npm run kb:check` (every guide still readable by the bot). Not yet seen by Abrar, who wrote the guide.
- **Open:** whether the clearance fee is still charged in practice: BMET's charter says Tk 250, two news reports say free. The Departure doc has the same open point.

## 2026-12-21 · Bot: Bangla unless the message is clearly English · agent for FiazAbrar

- **Done:** `navigator-bot/src/conversation/language.ts` no longer guesses English from a few English words. A message in English letters is English only when it has 3+ words and English function words ("the", "is", "what", "for"...) make up at least 30% of them (and at least two); everything else is Bangla. The Banglish word list is gone; Latin-letter words with other letters ("ãi") never count as English; words shared with Banglish ("a", "to", "pay") are not counted. "ãi mlesia zaiyum, hon agency bala?" got English replies before (the lone "i" in "ãi" made it English). Explicit choices still win as before: "English"/"Bangla" requests and the page's button (`users.reply_lang`) decide Banglish and short messages.
- **Where:** `navigator-bot/src/conversation/language.ts`, `navigator-bot/test/conversation/language.test.ts`.
- **Checked by:** unit tests: 26 Bangla messages (Banglish, Chittagonian, Sylheti, Noakhali, misspellings) all get Bangla; 6 plain English questions get English. `npm run check` and `kb:check` pass. No model called.
- **Tried and dropped:** handing the choice to the model alone; the code's choice also sets the language of the bot's own texts (privacy notice, menus), so a guess is still needed.
- **Open:** choosing Bangla is stored as "no choice" (`setReplyLang(null)`), so a person who picked Bangla and then writes a clearly English sentence gets English; fixing it means storing "bn" in `src/memory/` and `src/server.ts`, left to the backend owner.

## 2026-12-21 · Check text: English digits · agent for Abrar

- **Done:** the Bangla check text people read now uses English digits (89/2 Kakrail, 3 and 30 working days, 2,000 dinar, 3,75,000 riyal), as the page rule says. Digit handling in parsing code is untouched.
- **Checked by:** npm run check (803).
- **Open:** none.

## 2026-12-21 · Bot checks: advice lines say how, or go · agent for Abrar Fiaz

- **Done:** advice in the checks' fixed text (English and Bangla), as Abrar approved: "take your time" (urgent pressure) became "don't pay before the visa is checked" plus BMET's free visa check (where, what to bring, 3 working days); "check the original with the issuer" (looks edited) is gone, and for a visa the country's official visa check from the catalogue is named; "unusual promise" keeps only the fact; "ask the embassy or issuing office" on work permits became the country's official visa or permit check from the catalogue, or is dropped (the nulla osta keeps its catalogue how); "contact BMET / helpline / embassy labour wing" on red flags (employer result, visa result, visa screenshot) became "don't pay, don't hand over your passport" plus how to complain to BMET (OEP or Form Ka at BMET or the DEMO, free, 30 working days; from the Dalal scams guide, "Complain to BMET") and the helpline; the "labour wing" lines at the country question (employer and visa checks) became the agency's papers and BMET's letter, and BMET's free visa check. Verdicts, the "not proof" line, fee, cash, receipt, visit-visa, passport and hours lines, COMMON_FALLBACK and country warnings are unchanged. Angkon's Bangla endings and not-covered reply kept.
- **Where:** `navigator-bot/src/checks/` (visa/catalog.ts `BMET_COMPLAINT`, company/answer.ts, visa/answer.ts, visa/screenshot.ts, documents/assess.ts, chat/company-flow.ts, chat/visa-flow.ts, README.md rule); tests `test/checks/advice-lines.test.ts` (10).
- **Checked by:** 803 tests, tsc, Biome, kb:check. No model was called.
- **Tried and dropped:** a model-written follow-up after each result with a contradiction rule: no code built; Abrar narrowed the job to the text cleanup.
- **Open:** whether the BMET complaint line is too long for a chat reply; Abrar's read.

## 2026-12-21 · Bot checks: correct Bangla country endings; a fuller "can't check employers here" reply · agent for Angkon-Dutta-Joy

- **Why:** a live test of the "can't check" replies (Qatar employer, Germany visa, Canada employer; one AI step each, 2 to 3 s, $0.020 in all, news search stopped each time) worked, but showed two faults. The fixed Bangla replies stuck the ending on with a hyphen ("কাতার-এ", "জার্মানি-এর", "কানাডা-এ") instead of writing it as Bangla does ("কাতারে", "জার্মানির", "কানাডায়"). And the reply for a country no employer check covers was one line that sent people to "the Bangladesh embassy's labour wing there", which Bangladesh has in some countries only.
- **Done:** `navigator-bot/src/checks/bangla.ts` gives a country's name its "in" and "of" ending from how the name ends (consonant: কাতারে, কাতারের; া: কানাডায়, কানাডার; ি: জার্মানিতে, জার্মানির; ই: ব্রুনাইয়ে, ব্রুনাইয়ের); a name not in Bangla keeps the hyphen. Used in all 8 such replies (company: no register, coming soon, not covered, number only; visa: no online check, not covered; document check: passport kept, fee above the cap). The not-covered employer reply now lists steps that work anywhere, all already in the bot's checked texts: ask the agency for the registration number and licence, BMET's permission letter, BMET's free visa check, don't pay first, and the 16135 helpline. The labour wing line is gone.
- **Where:** `navigator-bot/src/checks/bangla.ts`, `src/checks/company/lookup.ts`, `answer.ts`, `catalog.ts`, `src/checks/visa/answer.ts`, `src/checks/documents/assess.ts`, `src/checks/chat/company-flow.ts`; tests in `test/checks/bangla.test.ts`, `test/checks/chat/company-flow.test.ts`.
- **Checked by:** 793 tests (13 new: each ending kind, every destination name in the catalogues and on the web page gets an ending with no hyphen, the Qatar, Canada and Germany replies), tsc, Biome; the start-up test that times out in full runs passes alone, as before. Not re-tested live (it would cost about $0.02 again).
- **Open:** Canada publishes an official list of employers approved to hire foreign workers (positive LMIA); adding it as a check for Canada is separate research.

## 2026-12-21 · Bot: "typing…" stays on in WhatsApp and Telegram until the reply comes · agent for Angkon-Dutta-Joy

- **Why:** the bot showed "typing…" once. WhatsApp hides it after about 25 s and Telegram after 5 s, while an answer takes 13 to 16 s and a check up to 30 s, so on Telegram the person saw nothing for most of every answer, and on WhatsApp for the end of slow ones, and could think the bot had stopped.
- **Done:** a new `navigator-bot/src/channels/typing.ts` sends the indicator again every 20 s on WhatsApp and every 4 s on Telegram, until the reply is posted (also after a "checking…" message, which hides it), and for 3 minutes at most. It stops just before the reply goes, and waits for one already on its way, so "typing…" never shows again under an answer that has come. Not on the web (it shows its own steps) and not when a message is answered again after a restart (WhatsApp no longer knows which message to show it under; it logged a warning each time). `src/channels/handler.ts` uses it for messages and button taps.
- **Where:** `navigator-bot/src/channels/typing.ts`, `src/channels/handler.ts`, `test/channels/typing.test.ts`.
- **Checked by:** 780 tests (9 new, with fake timers: the refresh on each channel, stopping before the reply, the 3-minute stop, a failed indicator, none on the web or on a replay), tsc, Biome. Not yet seen on a real WhatsApp or Telegram chat.
- **Open:** whether WhatsApp's Cloud API accepts the indicator again for the same message every 20 s isn't confirmed on a live number; if it refuses, the error is ignored and nothing else changes.

## 2026-12-20 · Web page: no new-chat button · agent for Abrar

- **Done:** removed the "+" (new chat) button from the page's top bar: one browser keeps one thread. "Delete my data" still clears it. Also dropped the bare "check with BMET" advice: the line under the home box (only the date stays) and the photo warning about unusual promises.
- **Checked by:** npm run check; web build.
- **Open:** none.

## 2026-12-20 · Visa and company checks: one folder, started from what people say, "can't check" said at once · agent for Angkon-Dutta-Joy

- **Why:** the user asked for (1) both checks in one folder, (2) a better API design for speed and accuracy, (3) a check started from what the person means, not only set words, and (4) a check that first sees whether that country can be checked, and says so at once if not.
- **Done:**
  - One folder: `navigator-bot/src/checks/` holds `company/`, `visa/`, `documents/`, `chat/` (the two conversations) and `api/` (was `src/verify`, `src/visa`, `src/docs`, `src/conversation/check-flow.ts`, `visa-flow.ts`, `src/web/verify-api.ts`, `visa-api.ts`, `verify-key.ts`); the tests moved to match under `test/checks/`. The research folders `company-verification/` and `visa-verification/` are now `verification/company/` and `verification/visa/`. Every import and every path named in comments, docs, `package.json` and the health workflow was rewritten; behaviour unchanged.
  - Started from understanding: the AI has a `start_check` tool (only for the checks switched on). When it understands the person wants their visa or an employer checked, in any words, it calls the tool with the country and company name instead of replying, and the check takes over in its fixed words. One step, no extra AI call; the AI never words a result. The set words still work without the AI.
  - Said at once: a country with no public register (company: Qatar, Portugal, Iraq, Lebanon, Congo) gets what to do instead at once, instead of "not supported, pick another"; a destination neither check covers (Germany, Canada…) is named and told what works anyway (company: the agency's papers and the embassy's labour wing; visa: BMET's free check). A misspelt country is still asked again once.
  - API: `GET /api/v1/coverage` (or `?country=`) gives what both checks can do in each destination in one call. Each official site's whole search now stops after 25 s (company) or 30 s (visa) and counts as "couldn't check", never "not found"; before, a site needing two or three requests, each retried, could keep a person waiting about a minute.
- **Where:** `navigator-bot/src/checks/` (new `README.md`, `chat/countries.ts`, `api/coverage-api.ts`), `src/ai/tools.ts`, `src/ai/answerer.ts`, `src/ai/trusted-news.ts`, `src/conversation/answerer.ts`, `src/conversation/pipeline.ts`, `src/server.ts`, `navigator-bot/README.md`, `verification/`.
- **Checked by:** 757 tests (18 new: the AI start for both checks, "can't check" at once, the time limits, the coverage API), tsc, Biome. Live, in the local web chat with the real model, three questions, about $0.05 in all: "ei company ta ki asol?" about a Saudi employer started the company check (Saudi Arabia, the company's name passed on; one AI step, $0.016); "malaysia r visa ta asol kina kivabe bujhbo?" started the visa check, which asked for Malaysia's two numbers (one step, $0.001, reply in about 3 s); "Saudi jete visa r jonno koto taka lage?", sent while that check waited, left it and got the usual guide answer, no check.
- **Tried and dropped:** a separate AI call to spot a check request before answering (a second paid call on every message); faking a trigger message ("check company qatar: …") to start a check from the AI (fragile parsing; each check got a `start()` instead).
- **Fixed after the live test:** the news search started with every answer kept running when the AI handed the message to a check (about $0.008 each, used by nothing, not counted in the daily budget); it is now stopped the moment a check starts (`src/ai/trusted-news.ts`, `src/ai/answerer.ts`, one more test, 758 in all).
- **Merged with main (PR 70, the web redesign and "a photo or PDF is part of the message"):** main's file handling kept, pointed at the new folders; the check hand-over moved into main's `answerWithAi`. 771 tests pass after the merge.
- **Open:** whether OpenRouter still bills a news search cut off part way isn't known.

## 2026-12-20 · Reverted #72 (video dashboard data) · agent for Abrar

- **Done:** #72 was merged by mistake; this takes its dashboard data and work-log entry back out of main. The dashboard page on claude.ai is unchanged.
- **Checked by:** git diff against the commit before #72.
- **Open:** none.

## 2026-12-20 · Source chips for knowledge-base facts and videos, one mechanism with the news · agent for Abrar

- **Done:** the model now puts the reference it already sees after a guide sentence (`⟨src saudi-arabia/A0001⟩`), a note id (`[PN0123]`) or a news id (`[NW1]`) at the end of the sentence, before its full stop. New `navigator-bot/src/ai/cited.ts` resolves each against the loaded guides (facts.csv + sources.csv: publisher, title, page date, official or not, the fact's quote if short), the notes shown for the reply, or the news lines given; unknown refs are dropped silently and anything raw left over is scrubbed. Sources are numbered by first use, one number per page or video minute; several refs after a sentence are one group. Web: "[1]" in the text and a "📚 সূত্র:" list the page turns into chips and cards (publisher; teal when every source is official; card with title, «quote», date, link, a YouTube source at its minute); restored history shows them too. WhatsApp/Telegram: "[n]" and a plain "সূত্র:" / "Sources:" block, "[n] Publisher (সরকারি), date · link", at most 4 sources (later numbers dropped). The "🎥 নিজে শুনুন" video line is gone (`video-line.ts` removed): a story's video is a chip like any source. The model no longer writes a source line; code still writes the old internal line from the cited facts' sections and keeps it only in the saved reply, because the prompt's "last reply drew on", the Oman-status repeat guard, the news country and the 👍/👎 choice read it. Prompt, people_like_you and news instructions updated; the live gate waits for a mark written after a full stop.
- **Where:** `navigator-bot/src/ai/` (cited, answerer, source-line, news-line, live-gate, prompt, trusted-news, people-like-you, tools), `src/kb/` (video titles for notes), `prompts/system.md`, `web/src/` (links, main, strings, style.css), tests (`test/ai/cited.test.ts` new).
- **Checked by:** `npm run check` (752 tests, typecheck, lint) and `npm run kb:check`; a script resolved real Saudi refs against the loaded guides. Unit tests only; the model was never called. Not yet tried by hand in a browser or on WhatsApp.
- **Open:** whether Haiku places the marks reliably needs Abrar's localhost try; a reply with no marks gets no chips, no saved section line and so no 👍/👎. About 200 facts cite http pages: their chips name the source but the card has no link.

## 2026-12-20 · Bot checks in code only: no second model call for amounts, no message-type guessing · agent for Abrar

- **Done:** (1) Number and link check (`navigator-bot/src/ai/numbers.ts`, `answerer.ts`): no retry for amounts or links. A phone number (7+ digits from + or 0, or a 3 to 5 digit hotline next to "call", "hotline", "ফোন" and the like) found in nothing read or written is taken out with its sentence; an unconfirmed web address is taken out alone (as before). Amounts are only a monitor: logged and kept in the trace (`unsupported`; also `phonesRemoved`, `linksRemoved`; `retried` is gone). Everything open_source returns, unofficial sources and video transcripts included, and the transcripts given with stories now count as read. The empty-reply and cut-off retries and the token guard are unchanged. (2) Live gate: amounts hold nothing back; each sentence is shown after the same phone and link removal as the finished reply, so it carries on from what was shown. The page's "replace" step stays only for text from a step that went on to call tools and for the cut-off retry. (3) `src/ai/leading.ts` removed (wantsToGo, asksForIt, answersUs, wantsAll, hasTheList, roadShown, showsRoad) with everything that hung on it: `src/ai/papers.ts` (papers in every step, costs, how to register), `womenRule`, the forced read on a second try, and their tests. The model's own they_are label decides what comes back with the text. (4) `before_you_write` is one fixed line: "Answer what they asked first. Every figure from what you read. As short as fully answers them." The already-asked questions stay in the system prompt; the news-id rule comes as its own `news_ids` entry when news lines were given.
- **Why:** Abrar's decision of 20 Dec 2026, from our logs: of 61 replies the number check fired 5 times, each retry cost about 7x and took about 3x as long, and fixed 2; in the others the checker was wrong (a transcript figure not counted as read, a "645" pieced together from text).
- **Where:** `navigator-bot/src/ai/` (answerer, numbers, live-gate, tools, cases), `src/channels/handler.ts`, `src/conversation/answerer.ts`, `docs/AI.md`, `prompts/README.md`, tests.
- **Checked by:** `npm run check` (742 tests pass, unit tests only, no model called) and `npm run kb:check`.
- **Open:** Abrar to try it on localhost. A phone number from a photo or PDF they sent isn't checked (nothing here can read it there).

## 2026-12-20 · One browser keeps its thread for good · agent for Abrar

- **Done:** the web cookie lives 400 days (about the most browsers keep) and is renewed every time the page loads the conversation, so a browser keeps one thread as long as it is used. Messages and people are no longer deleted by age: only "delete my data" removes them (Abrar). The privacy page and docs/PRIVACY.md say so.
- **Checked by:** npm run check; the retention test now checks nothing is deleted by age.
- **Open:** the live bot must use Neon (DATABASE_URL); Abrar is getting access from Angkon.

## 2026-12-20 · Web chat keeps its conversation across a reload or a new tab · agent for Abrar

- **Done:** one browser, one thread. New route `GET /api/history` (`src/web/history.ts`, `MemoryStore.history`) returns this session's last 100 saved turns as the page shows them: Probash's text without the source line, the person's as saved (a photo or PDF as its one-line note), each answer's id, and whether to ask 👍/👎 (factual, not yet rated). Same-origin and cookie checks as the other routes; reads only, nothing new stored. On load the page (`web/src/history.ts`, `main.ts`) draws that conversation with the live rendering (links, chips, read aloud, copy, 👍/👎 under the latest answer) and scrolls to the end; with none, the home screen. The page stays blank at most 1.5 s while it asks, so home doesn't flash first. `/api/rate` takes an optional `turn_id`, so a restored answer's buttons rate that answer. "New chat" and "delete my data" are unchanged: both delete the person's turns on the server, so a reload after either shows home.
- **Reload mid-answer:** an AI answer is saved only when finished, and the server keeps writing it after the page goes away (tested by aborting the stream). History then shows the question with `pending`; the page shows "writing" and looks again every 3 s for up to 90 s, then draws the saved answer.
- **Where:** `navigator-bot/src/server.ts`, `src/web/history.ts`, `src/memory/store.ts`, `web/src/history.ts`, `web/src/main.ts`, `web/src/style.css`; tests in `test/web/history.test.ts`, `test/integration/history.test.ts`, `test/memory/store.test.ts`.
- **Checked by:** `npm run check` (753 tests, typecheck, lint), `npm run build:web`. Unit tests only; the model was never called. Not yet tried by hand in a browser.
- **Open:** the session cookie lasts 24 hours (`SESSION_SECONDS`); after that the browser gets a new session and the old thread is no longer shown. Lengthening it is a separate decision. Deployment: the repository has no render.yaml; README says Render + Neon with `DATABASE_URL` required, and earlier entries load registers "into Neon" from the bot, but whether `DATABASE_URL` is set on Render can only be confirmed from Render's settings or `/health` (`"database": "postgres"`).

## 2026-12-20 · Probash logo without the arrow · agent for Abrar

- **Done:** the arrow is removed from all eight logo SVGs (Bangla and English; 3D, flat, white, black), together with its cut-out in the letters, and the two 2048 px PNGs are redrawn from the new SVGs. DESIGN.md's logo rules say so. The web page uses the new files.
- **Checked by:** every file rendered and looked at; no gap left where the arrow was.
- **Also:** the link-preview picture (share-1200x630.png) redrawn: the logo alone, no arrow and no tagline. The app icons show only the globe.

## 2026-12-20 · Bot: a photo or PDF is part of the message, read by the answering model · agent for Abrar

- **Done:** a photo, screenshot or PDF sent on the web page, WhatsApp or Telegram now goes to the normal answering model as a file part of the person's message, with their caption, the conversation and all its tools (`src/ai/answerer.ts` userMessage, `src/conversation/pipeline.ts`). The separate document check is gone from the message path, with its own replies and its daily-limit counting; the file is never stored or logged, and the history keeps "[Sent a photo]" or "[Sent a PDF]" plus the caption. Size and type limits unchanged (DOC_MAX_MB). With a file attached the number check is off (the paper's own figures can't be checked against the guides); links are still checked. Prompt: the "separate document check" lines replaced by a short "When someone sends a paper" rule. Web strings: "Read with your message, never stored".
- **Kept:** the company check's screenshot step (`src/docs/flow.ts`, now only while a company check waits for a register screenshot), the visa check's screenshot step, and `/api/v1/document` (assess, reader, evidence).
- **Where:** `navigator-bot/src/` (pipeline, answerer, i18n, app, models, docs/flow), `prompts/system.md`, `web/src/strings.ts`, README, tests in `test/docs/` and `test/ai/ai.test.ts`.
- **Checked by:** `npm run check` (742 tests, no model calls) and `npm run kb:check`. Prompt caching: the system part's two cache points stay before the new user message (unit test). Not tried with the real model.
- **Open:** Abrar to try a few papers on localhost (three questions at most); whether replies read numbers off papers correctly is unchecked.

## 2026-12-20 · Web chat page rebuilt on the Probash design kit · agent for Abrar

- **Done:** `navigator-bot/web` now follows `design/DESIGN.md`: the kit's `tokens.css`, `components.css`, fonts, icons and the three Bangla logo files are copied into `web/src/design/` (bundled by Vite into `/assets/`, so no server change and nothing from a CDN); favicon is the kit's `globe.svg`. Home is `screens/home.html` (globe in the bar, 3D logo, headline, tall `pb-ask`, 3 `pb-chip` examples, the four tasks as `pb-task` buttons with a second line, the guide date and disclaimer as a `pb-note care`, privacy and delete-my-data links). Chat is `screens/chat.html` (flat logo, `pb-you` in pink, `pb-reply` with no bubble, `pb-acts` with শুনুন first, then কপি and 👍/👎, `pb-wait` naming the step, one-line `pb-ask`). Errors are `pb-note` (care, or offline with the offline icon); an offline note shows above the box while the connection is down; confirmations (delete my data, a message that looks like an ID) use `pb-dialog` instead of `window.confirm`. Privacy page uses the kit too. Per Abrar's overrides: no helpline or tel: link in the page chrome, English digits (dates via `bn-BD-u-nu-latn`). Chips show a short question and send the existing full question. Dropped: the name and time line under each message (not in the kit).
- **Where:** `navigator-bot/web/` (index.html, privacy.html, src/main.ts, src/strings.ts, src/style.css, src/privacy.css, src/design/, public/favicon.svg). No server code or API change.
- **Checked by:** `npm run check` (718 tests). Built page served by a local stub of the API (no AI calls) and shot in headless Chromium at 360 and 1280 px: home, working, chat, error, offline, dialog, privacy (`bot-sessions/tmp/design-shots/`). No sideways scroll; no CSP or console errors besides the stubbed 503/offline; first load about 350 KB before gzip.
- **Tried and dropped:** putting the kit in `web/public/` (the server only serves `/assets/*`, `/favicon.svg` and `/theme.js`). Re-adding the WhatsApp share button: it was removed on purpose earlier today (c8f7ef4a).
- **Open:** Abrar to try it on localhost; Bangla wording of the new strings (task second lines, chips, working steps, dialogs) wants a read by a Bangla speaker.

## 2026-12-20 · Web chat: news sources as chips after the sentence, like ChatGPT and Claude · agent for Angkon-Dutta-Joy

- **Why:** the user showed ChatGPT's and Claude's source chips as what they wanted, in place of Wikipedia-style "[1]".
- **Done:** on the web page, the marks after a sentence ("[1][2]") are one chip after its full stop, with the first paper's name and "+1" for more ("বাসস +1"). Pointing at it (first tap on a phone) shows a card with each source: the paper, what it says, the date, each opening the article. The list under the reply is left off the page, since the chips hold it; copy and share keep it, and WhatsApp and Telegram still get "name: address". While the reply is written, a chip reads "সূত্র" until the sources arrive.
- **Where:** `navigator-bot/web/src/main.ts`, `web/src/links.ts`, `web/src/style.css`, `web/src/strings.ts`, `test/web/links.test.ts`.
- **Checked by:** 717 tests, tsc, Biome, web build; in the local web chat with a made-up reply fed to the page (no model call, no cost): chips, the card with two sources, the chip after "।", and copy keeping the addresses.
- **Open:** not committed; not seen on a phone.

## 2026-12-20 · Merge main into bot-answer-quality: main's "let the model speak" kept, news links kept · agent for Angkon-Dutta-Joy

- **Done:** 9 files conflicted. Where main took code out (the edit pass, rewrites of the reply's wording, the second tries for a reply that opened nothing, left out the way or was in the wrong language, choice buttons), main's side is kept, and so is this branch's own language guard for the edit, which went with it. Kept from this branch: the trusted-news search and its numbered links, the removal of raw section numbers, the reason logged for each redo, English replies counting as showing the way, "everything at once, with the costs", and numbered lines counting as a list.
- **Checked by:** tsc, Biome, full test suite, web build.
- **Open:** not tried live after the merge.

## 2026-12-20 · Bot: raw section numbers no longer show in a reply; links to the guides' official sources tried and taken out · agent for Angkon-Dutta-Joy

- **Done:** `news-line.ts` takes section ids the model writes inside a sentence ("[2526, 2505]") out of the reply; they mean nothing to a reader. The "সূত্র:" line at the end keeps its ids, which `source-line.ts` turns into guide names. Only news from the web search is linked.
- **Where:** `navigator-bot/src/ai/news-line.ts`, `test/ai/news-line.test.ts`; `passes/2026-12-20-trusted-news/README.md`.
- **Checked by:** 771 tests, tsc, Biome; two flaky slow tests (start-up, Dhaka midnight) pass alone.
- **Tried and dropped:** linking the official source behind a guide fact (fee, ban, rule, complaint route), "[GS1]" ids, at most 3 a reply, only official sources and only facts worth checking. Live, about $0.12 for 3 questions: Qatar linked Labour Law Art. 10 to a sentence it doesn't support; Saudi twice linked nothing, because the model cited section numbers instead of the ids, and those numbers showed in the reply. Taken out on the user's word for now; the design and results are in the pass write-up.
- **Open:** not committed.

## 2026-12-20 · Bot: news in a reply comes with numbered links to the article, like ChatGPT or Claude · agent for Angkon-Dutta-Joy

- **Why:** the user wanted news shown with a reference and link, not as plain text.
- **Done:** `src/ai/news-line.ts`. The model is shown each news line with an id ("[NW1]"), not its address, and ends a sentence that uses it with the id. Code turns ids into "[1]", "[2]" and writes "📰 খবরের সূত্র:" under the reply: on the web "[1]" is a raised number, as on Wikipedia, that shows the paper, date and what the article says when pointed at (first tap on a phone) and opens it when clicked, and the paper and date in the list are the link; copy and share keep the address; WhatsApp and Telegram, which can't put a link under a name, get "name: address"; ids it wasn't given, and made-up tags like "[গাইড]", are dropped; an address the model writes itself becomes its number. The web page shows the numbers while the reply is written. A closing reminder asks for the id; a repeated article is kept once. Earlier replies read back as context, and the answer buttons, leave the list out.
- **Where:** `navigator-bot/src/ai/news-line.ts` (new), `trusted-news.ts`, `tools.ts`, `answerer.ts`, `prompt.ts`, `src/conversation/buttons.ts`, `src/channels/handler.ts`, `web/src/links.ts`, `web/src/main.ts`, `web/src/style.css`, `web/src/strings.ts`, tests; `passes/2026-12-20-trusted-news/` (run 3).
- **Checked by:** 772 tests (14 new), tsc, Biome on an LF copy. Live in the local web chat, about $0.26: Malaysia, Saudi Arabia and Italy got 1 to 2 numbered links each, which open in a new tab; Kuwait's only news wasn't relevant and nothing was linked. After the change to named links, and again after the citation cards, the Italy question: names and "[n]" marks open the right articles, and the cards show the right paper, date and summary. Vercel's AI Elements `InlineCitation` is similar but React-only, so not used.
- **Open:** checked on 4 questions only; not committed.

## 2026-12-20 · Bot: looks for news newer than the guides on government sites and national newspapers only · agent for Angkon-Dutta-Joy

- **Why:** the user asked for something like Claude or ChatGPT checking the web for newer data, with the guides weighted higher. Narrow, because the people asking can't tell a dalal's post or an old report from a real change.
- **Done:** `src/ai/trusted-news.ts`. When a message asks something and names a destination, or the last reply was about one, code starts one search as the answer starts: the country and fixed words only, through OpenRouter's Exa search limited to `*.gov.bd`, the main destinations' labour and immigration ministries, the ILO and eight national newspapers. A line is kept only if its site is on the list, the search returned that address, and it is dated within 90 days. The lines go to the model with the first guide sections it opens: guide first, used only if it changes what they do, who and when, no fee or visa rule from a newspaper, a contradiction said plainly. Logged per answer ("Trusted news", "Reply checked"); the privacy page and model table say so.
- **Where:** `navigator-bot/src/ai/trusted-news.ts` (new), `src/ai/tools.ts`, `src/ai/answerer.ts`, `src/ai/factory.ts`, `docs/`, `test/ai/trusted-news.test.ts`; `passes/2026-12-20-trusted-news/`.
- **Checked by:** 759 tests (6 new), tsc, Biome on an LF copy. Paid runs, $0.50 in all: in the first, 8 of 8 searches kept nothing, because OpenRouter's own search instruction overrode the line form; fixed with our own. Then 4 questions: 1 to 4 lines kept each, all trusted and recent; the Malaysia agreement's expiry and Italy's 2027 quota were used, the Italy one beside the guide's figure as "not confirmed". Both checked against their pages by a separate reader: dates and facts right. Replies took 13 to 22 s, as before; about $0.008 a search.
- **Open:** replies didn't give the news line's address though told to; lines are dated by a cheap model (two checked); the model-called web search for rare trades still searches the whole web. Not committed.

## 2026-12-20 · Bot: the model is told before it writes what code checks after; every redo is logged with its reason · agent for Angkon-Dutta-Joy

- **Why:** replies to people finding their way were nearly always redone after writing, which is why they can't be shown live. In the Phase 4 log of 18 Dec (41 replies), 9 were edited by a second call (9 of about 10 such replies) and 3 written again for leaving out the way.
- **Done:** (1) the reminder the model reads last, for someone starting out or asking for the papers, now ends with the list code checks afterwards, in the checks' own terms (the way told to BMET clearance and the flight, one "?", at most one order, no year or news words, no large amounts unless they asked about money, no bullets, the word limit, the registering address, the rule for women, the agency's charge, photos on a white background). It sits in `leading.ts` beside the checks. (2) Two checks that redid replies the prompt had asked for: the way was looked for in Bangla words only, so every English reply to someone starting was written again, and later replies never knew the way had been shown; and a first reply naming the police clearance was edited even when it said, as told, that it waits for a job offer. (3) Each answer logs one "Reply checked" line with who it was for and every redo with its reason, also kept in the trace (`redone`, `theyAre`); before, a log showed only that an edit ran.
- **Where:** `navigator-bot/src/ai/leading.ts`, `src/ai/tools.ts`, `src/ai/answerer.ts`, `src/conversation/answerer.ts`, tests in `test/ai/`; `passes/2026-12-20-first-drafts/` (10 new questions, the counting script).
- **Checked by:** 751 tests (4 new), tsc, Biome on an LF copy. One paid run on a local web-only copy, 10 new messages from people finding their way, $0.40 (`passes/2026-12-20-first-drafts/`): 7 of 10 replies still redone (7 edited, 1 of them also written again), against about 9 of 10 before. The police clearance and two-questions edits are gone; dates, years or news words (6) and length (4) are still the most common.
- **Then fixed:** in that run "shob eksathe bolen, khoroch shoho", sent after a list of papers, was answered with "first register on OEP" and no agency charge. Two causes: a word about money ("khoroch") stopped "everything at once" from counting as a request, so the person was led as someone starting out; and a list already given was looked for by its "•" lines, which code has turned into numbers since 19 Dec, so no saved list was ever found. Now "everything at once" counts with or without a money word, and numbered lines count as a list. Replayed against the real guides with no model call: the bot takes it as asking, knows they have the list, and hands the model the costs with the agency's charge. The reply itself has not been seen from the model since. 751 tests; one start-up timing test failed once in the full run and passes alone.
- **Second run** (same 10 messages, $0.31, `raw2/`): 8 of 10 edited, none written again; no better. The sentences caught are the model's own ("9 নভেম্বর 2026-এর তথ্য অনুযায়ী", "খবরে এসেছে"): the prompt asks for these everywhere else and forbids them only for someone starting out. "shob eksathe bolen, khoroch shoho" now gets everything, with the agency's charge. An English question came out of the edit in Bangla with a raw source line.
- **Tried and dropped:** getting first drafts through by telling the model what code checks. It removed some edits (police clearance, the way left out) and not the rate.
- **Then:** an edit that comes back in another language than the reply's is thrown away and the draft is sent (`inLanguage` in `answerer.ts`, logged as "The edit changed the reply's language"); 753 tests (2 new), tsc, Biome on an LF copy. Both runs' 20 replies sorted by why they were edited (`sort-edits.mjs`, no model calls): 5 sent as written, 6 edits needed (prices to a beginner, the way or registering left out, registering called free, a police clearance too early, a rule for women, a list given twice), 9 cosmetic only (dates or news words, length, orders, two questions, bullets).
- **Open:** live text stays off for people starting out. Letting cosmetic misses through would cut edits from 15 of 20 replies to 6, but it would let a single "as of" date or a reply 20 words over reach a beginner: the user's call. The prompt's two opposite rules on dates and "reported". Not committed. One edit with four changes left a 191-word reply in broken Bangla. Not committed.
## 2026-12-20 · Bot: every request under 100k input tokens · agent for Abrar

- **Done:** the fixed prompt keeps the rules, the "In one minute" summaries and the shared guides' contents, but `{{COUNTRY_CONTENTS}}` is now each country guide's top-level headings with ids (a heading without text shows its id range). Code adds the full contents of up to 3 countries to the conversation's part (after the cache point), picked with `countriesIn` from the new message, the last reply's source line, the profile's destination and earlier turns. New tool `guide_contents` (up to 3 country slugs). Safety net: `read_sections` on a country whose full contents weren't shown adds them once (`contents_of_this_guide`). Guard: a step after one over 88k input tokens (cache reads and writes counted) gets toolChoice "none", logged. The decision step and the mustRead path no longer set `activeTools` (it changed the tools sent and broke the cached system prompt): all tools stay; toolChoice "required" only where forcing is allowed, at most once an answer; thinking models choose freely. Each step's input and cache tokens are logged, and the largest step per answer.
- **Measured (chars/2.75, no model):** fixed part 105.7k to 62.9k tokens (tool definitions not counted, about the same as before plus one small tool). Conversation part adds 2.6k for a Saudi message, 7.3k for Malaysia + Qatar, nothing for a message naming no country.
- **Where:** `navigator-bot/src/ai/prompt.ts`, `src/ai/tools.ts`, `src/ai/answerer.ts`, `prompts/system.md`, `docs/AI.md`, `test/ai/contents.test.ts` (new) and four updated tests.
- **Checked by:** `npm run check` (718 tests), `npm run kb:check`. No bot run against the API.
- **Open:** whether answers stay as good (model now sees fewer headings for countries outside the conversation); check real step sizes in the logs after the next localhost session.

## 2026-12-20 · Bot: open_source opens the source behind anything it reads · agent for Abrar

- **Done:** one general tool `open_source` replaces `read_transcript`. Every citation in the section text the model reads, official or not, now ends in a reference only the model sees, e.g. `(partly news report; only this is reported: «…») ⟨src saudi-arabia/A0001 N0002⟩`; the old ", transcript ID@second" in video markers is gone. Given "saudi-arabia/A0001" (also a bare id when only one guide has it, the whole ⟨src …⟩ marker, a note id PN0123, or "videoid@second"), the tool returns the fact's saved .md (else .txt) copy from that guide's sources/ folder, with title, publisher, date, the fact's claim and quote and a how_to_use note: whole up to 6,000 words, else 6,000 words centred on the quote (or the second, for a video). Only an official source's text is added to what figures are checked against. The nearest one or two stories now come with the whole transcript up to the same cap (was 300 words). The prompt has one principle (open whenever more context would help; it is cheap, being wrong costs the person a lot) with seven examples of when and one of when not. Each call is logged ("open_source", with the ref).
- **Cost:** references add about 14% to the characters of section text (6.7M to 7.7M over all guides); they are left out of the cached "In one minute" summaries in the prompt. They are not counted in a section's length (no section's parts move; kb:check unchanged), not read as figures by the number check, and taken out of any reply.
- **Where:** `navigator-bot/src/kb/open-source.ts` (new), `src/kb/parse.ts`, `src/kb/index.ts`, `src/kb/transcripts.ts`, `src/ai/tools.ts`, `src/ai/numbers.ts`, `src/ai/answerer.ts`, `src/ai/prompt.ts`, `prompts/system.md`, `README.md`, `test/kb/open-source.test.ts`.
- **Checked by:** `npm run check` (708 tests), `npm run kb:check`; a local script opened 400 Saudi references and the first note, all readable (13 long sources cut, 12 of them centred on the quote found). No bot run against the API.
- **Open:** Abrar to try it on localhost and count open_source calls in the logs.

## 2026-12-20 · Probash design kit added · agent for Abrar

- **Done:** Abrar's design kit for every Probash screen is in `design/` (DESIGN.md, tokens, components, sample screens, logo, fonts, icons). A note at the top of DESIGN.md records two decisions that override it: no phone number on the page, English digits everywhere.
- **Checked by:** copied as is from Abrar's folder; fonts (SIL OFL) and icons (Lucide, ISC) keep their licence files.

## 2026-12-20 · README: a plain description and the list of guides · agent for Abrar

- **Done:** the front page now only says what this is, names Probash and BSAISL, and lists every guide as nested bullets. The trust, feedback and contributing sections are removed (Abrar).
- **Checked by:** every link points to an existing folder.

## 2026-12-20 · README: Probash, the wider scope, how videos are used · agent for Abrar

- **Done:** the front page names the bot Probash, says the guides cover life abroad, money home and coming back as well as going, gives about 1,100 videos (was "more than 800"), explains how a video sentence says who speaks, counts and names sellers (link to METHOD-videos.md), and gives the measured error of the video sentences (about 3 in 100, 20 Dec 2026).
- **Checked by:** read through; figures from `passes/2026-12-20-video-method/measure2-*.md`.

## 2026-12-20 · Bot: the old prompt back, audited; read_transcript; no choice buttons; Probash · agent for Abrar

- **Done:** the 3,650-word prompt rewrite gave bad first replies (a menu of jobs, an unasked broker warning, "glad to hear it"), so the earlier full prompt is back (Abrar), named Probash. Audited and changed: no numbered menus or option lists in questions, no praise of the wish, no default "what work" question, stories allowed for people just starting, no 120-word cap, the judgment on stories with its reasons (a story shows what can happen, not how often; "usually" needs a count; sellers named; a fee or rule from a video alone is never fact). Kept out: the notes added after each lookup, the edit pass, the choice buttons under replies (web and WhatsApp). New tool `read_transcript`: given a people_like_you note id, the transcript around that minute (`src/kb/transcripts.ts`, every timestamp form; a long untimed stretch is cut around the note's own quote); its words are not added to what figures are checked against, so a number only a transcript gives is caught.
- **Where:** `navigator-bot/prompts/system.md`, `src/ai/tools.ts`, `src/kb/transcripts.ts`, `src/kb/people.ts`, `src/ai/answerer.ts` (Angkon's live streaming from #58 kept, the edit pass left out), `web/src/main.ts`, `src/conversation/pipeline.ts`, tests.
- **Checked by:** `npm run check` (713 tests), `kb:check`; read_transcript finds a passage for all 3,781 notes (local script). First reply tried by hand on localhost.
- **Tried and dropped:** the short rewrite (bad first replies); Jev, a decision model, to pick guides before the answer (75% right on 95 labelled messages, $0.003; speed isn't the problem; `bot-sessions/decision-model/`).
- **Let the model speak (Abrar):** code that rewrote or redid replies for wording is removed: Bangla digits to English, news markers into Bangla, the dropped sympathy line, • lists numbered, Tk to টাকা, and the second tries for a reply that opened nothing, a turned ratio or the wrong script. Kept: the second try when a number or web address is in nothing the bot read (the one guard against an invented fee or a fake link), the source and video lines, and bold for WhatsApp.
- **Open:** Abrar to chat with it and edit the prompt; then push and merge.

## 2026-12-20 · people_like_you: who each speaker is and how many said the same · agent for Abrar

- **Why:** a note on its own doesn't show whether it happened to the speaker or is hearsay, whether he sells, or whether he is one voice or one of many. The model needs that to judge a story (prompts/system.md already says how).
- **Done:** `global/people.csv` rebuilt from the corrected harvest notes (branch harvest-rest, copied into `passes/2026-12-17-jobs-study/harvest/`): 1,298 rows before, 3,781 after, from 1,008 videos; 100 notes flagged private left out (flags.csv and flags-rest.csv); seller and irregular flags kept as marks. New columns: `kind` (own, saw, heard, opinion, official), `people`, `channels`, `sellers`; `sells` is now yes/no and also yes when the note's gain is "sells" (410). people_like_you offers only own or saw notes as a person like them, and shows each as e.g. "(Kuwait, 2025-08, own story; 5 people on 3 channels said the same)" or "nobody else found saying it", with the seller mark as before. Added JOBS lines for trainees, stalls, barista and the like.
- **How "the same" was counted:** `repeats` in the notes is a yes/no (he repeats someone else's claim), not a count, and word overlap between claims found almost nothing (49 pairs over 0.35 cosine, mostly same topic, different claim). So Claude subagents read every note, country by country, and grouped notes from different videos that say the same specific thing (329 groups); two more subagents checked every group strictly and dropped 74 notes. Result: `harvest/same.csv`, 312 groups, 773 notes. The build then counts, per group, separate people (the channel when `who` shares a name with it, else the name in `who`, else the channel for a presenter or news report, else one per `who` per video: a guest may be counted with his host, never one man as two) and separate channels. 760 notes are said by more than one person; the largest group is 9 people on 9 channels.
- **Where:** `tools/build_people.py`, `global/people.csv`, `passes/2026-12-17-jobs-study/harvest/` (notes, flags-rest.csv, check-rest.md, same.csv), `navigator-bot/src/kb/people.ts`, `navigator-bot/src/ai/people-like-you.ts`, `navigator-bot/test/ai/people.test.ts`.
- **Checked by:** `npm run check` and `npm run kb:check`; group precision by a second subagent read (8.7% of grouped notes dropped). Not run against the paid API.
- **Open:** grouping misses paraphrases across countries and is a judgment, so "nobody else found saying it" means none found, not none exist. Rerun the grouping when notes change: same.csv keys are file:line.

## 2026-12-20 · Bot: one short system prompt instead of patches · agent for Abrar

- **Why:** the prompt had grown to 10,883 words, one rule for each bad answer, many contradicting each other, and code added 1,000 to 2,000 more words of instructions after every guide lookup, which won over the prompt because they came last. Abrar asked for it to be audited and simple.
- **Done:** `prompts/system.md` rewritten from scratch, about 3,300 words: who writes and why the bot exists, where knowledge comes from (guides, who_hires, people_like_you, web), six rules never broken, how to answer, reading the guides right, what the bot can do, how it looks, four example replies. Country-specific patches (huroob's days, one medical total, Oman's RO 90) are out: they belong in the guides. The note after each lookup is one short paragraph that points back to the prompt. No fixed word count: as short as fully answers them, usually one phone screen. The two hard-coded lines in `prompt.ts` are gone. The code now stops if the prompt loses a slot it fills, or has one it doesn't, instead of a test of the prompt's wording; the tests that checked the old wording are removed.
- **Where:** `navigator-bot/prompts/system.md`, `navigator-bot/src/ai/tools.ts`, `navigator-bot/src/ai/prompt.ts`, tests in `navigator-bot/test/ai/`.
- **Checked by:** `npm run check` (one start-up test fails at times in the full run and passes alone), `kb:check`. Abrar reads the answers on his own bot.

## 2026-12-20 · Bot: the rewrite pass, style retries and "no stories for starters" taken out · agent for Abrar

- **Why:** Abrar asked for the patches out. Each bad answer of the last weeks had got a code patch on top of the prompt: a second AI call that rewrote replies, retries for style, and a rule that kept other people's stories from anyone starting out. The reply the model writes is now the reply.
- **Done:** removed the edit pass (`edit`, `EDITOR`, `editRequest` in `answerer.ts`; `notAskedFor`, `listChanges`, `chargeLeftOut`, `registeringLeftOut`, `oneQuestion`, `keepsTheList`, `womenTold`, `NO_ROAD` and their patterns in `leading.ts`, about 190 lines). Removed the retries for a first reply that "left out the way" and for one that named nobody from the videos. Everyone now gets `people_like_them` after a guide is read, starting and asking too. Dead session fields went (`theyAre`, `tellNow`, `askedForPeople`, `agencyCharge`, `howToRegister`, `womenRule`). Three phrases in `prompts/system.md` that kept stories from someone starting were taken out; the prompt is otherwise untouched, its review comes next.
- **Kept:** the retries that protect facts (numbers or web addresses in nothing it read, a turned-over ratio, not in Bangla, empty or cut off, figures with nothing opened); `leading.ts`'s detectors for who is being led or asked for something, and `papers.ts`, which feed the reminders after reading (papers in every step, costs, how to register).
- **Where:** `navigator-bot/src/ai/` (answerer, leading, tools), `navigator-bot/prompts/system.md`, `navigator-bot/test/ai/`.
- **Checked by:** `npm run check` (lint, types, 706 tests), `npm run kb:check`. No model calls.
- **Open:** not tried by hand yet; the system prompt review is next.

## 2026-12-20 · Video how-tos: portal and process steps from 84 little-used videos · agent for Abrar

- **Done:** 11 extractors read all 84 transcripts in `passes/2026-12-20-video-howto/videos.txt` in full; about 71 held something usable, but most was already in the guides. 32 videos gave new or more exact steps, applied with facts HW* (one official: Oman MD 602/2025 art. 8; one news: Gulf News on Kuwait's licence stop) in 12 guides: Saudi Arabia (interview, medical and Tasheer papers, agency handovers, MOFA cancel price, BMET finger, ticket duties, demand-letter questions, a free-visa man's living costs, Tawakkalna/Qiwa/Takamol), FAQ (PDO booking and payment, enrolment card, password login), Departure (police clearance challan check), Dalal scams (cheque-case stages, legal aid in jail), Jobs, Other destinations (Mauritius steps, Malta), Oman, Qatar (Public Prosecution case check), Kuwait (licence stop), Germany, Italy, UAE.
- **Where:** those guides' doc.md, README.md, .docx, facts.csv, sources; `passes/2026-12-20-video-howto/` (extract.md with what was applied and left out, briefs, batches, helper scripts).
- **Checked by:** builds, `facts.py cited` shows no MISSING, `video_counts.py` passes (no counts changed). Not read by a second reader.
- **Tried and dropped:** ALTE's member page (list loads by script, so PTE stays on the seller's word).
- **Open:** given as what the video says, not confirmed: MOFA cancel price (Tk 2,500 to 5,000), police clearance not needed for MOFA, PDO before the visa, PDO photo within 3 months, fingerprints cancelled if given outside a DEMO/TTC, no dollars for a cleared worker, PTE, Malta police clearance and medical, demand letter when the company holds other visas.

## 2026-12-20 · Germany and Dalal scams: 35 sentence fixes from a strict check · agent for Abrar

- **Done:** helpers of the stopped third pass read 145 changed sentences in Germany and Dalal scams under the strictest rule and wrote 34 corrections (plus the same Rokon fix in a second place): dropped hedges restored ("about", "many", "some", "probably"), citations corrected or added (GW0001, GC0003, GC0045, GF0107, GC0171, S0043, SC0033-34, SC0082, VM0006), "paid" corrected to "spent", a seller tie added, an upload date no longer called a filming date. Platinum Overseas' licence number dropped (no saved source). Applied as written, at Abrar's request.
- **Checked by:** builds, `facts.py cited` shows no MISSING, `video_counts.py` passes. The corrections were not read again.
- **Open:** the same strict reading would likely find similar dropped hedges in the other 28 guides.

## 2026-12-20 · Video method: full check, two fix passes, two measurements · agent for Abrar

- **Done:** every changed sentence in all 30 guides checked against its transcript (about 2,500; 179 errors fixed, about 8% before fixing); a second pass for lost details, claims stronger than the source, a seller's word told as fact and citations that don't support their sentence (about 60 details restored, about 330 sentences fixed); Other destinations' flagged uncited lines cited or cut; the UAE Careem rider corrected to Pakistani (Yasir, Equidem note 319).
- **Checked by:** two independent measurements by readers who did none of the work, random samples with fixed seeds. First: 16 errors in 527 (3%). Second, after the second pass: 20 errors in 587 (3.4%) as the readers scored them; about 8% if dropped hedges ("maybe", "about") count as errors. Files: `passes/2026-12-20-video-method/measure-*.md`, `measure2-*.md`.
- **Tried and dropped:** a third pass for dropped hedges and citations was started and stopped by Abrar at 3.4% (no guide was changed by it).
- **Open:** the errors listed in `measure2-*.md` are not fixed; readers differ on what counts as an error by a few per cent; some citation errors predate the video method.

## 2026-12-20 · Open points of the video-method pass settled · agent for Abrar

- **Done:** (1) Kuwait cleaners: Jobs now uses Kuwait's count ids, so Riyad is counted (pay 9, KD 75 for 7, money sent 4); facts ZR0001-2 in Jobs. (2) Saudi house women 19 -> 22: the Likee woman (Channel Satkahon, 2023), the Jamuna TV mother (2021) and the OKUP woman who went on from Lebanon (2022) told their own Saudi house stories but weren't counted. Saudi gets "Left the house, then home (1)", home after abuse 15, 7 of 15 unpaid; Jobs and Women follow; facts ZR0001-11 in Saudi, three sources copied from Women. The other OKUP women don't say which country, so they stay out. (3) Qatar residence card: no official or news source on what free-visa sponsors charge; the doc gives the speaker's QR 2,500 to 3,000 with the captions' QR 3,500 beside it, and a precise Need to know (ZR0001). (4) Japan: ISA's page says all permissions together must stay within 28 hours a week (ZR0001); "any seven days in a row" stays on the channel's word, with a Need to know (no ISA wording found; RSM Shiodome, a consultancy, hedges the same). Saudi body: the Indian embassy in Riyadh (SR 5,000 for embalming and coffin plus SR 1,000-1,600 by city, paid by the sponsor, who by law bears the cost unless GOSI covers it) and Pakistan's consulate in Jeddah (SR 5,000 government embalming fee; burial free) back the SR 5,000 in Services (ZR0001-3); its Need to know now asks who pays when the sponsor won't. Disability allowance: the Board's 8 March 2026 notice wasn't found (wewb.gov.bd blocks automated reading; Firecrawl not connected), so its Need to know stays. (5) "Our guess" sums replaced by the cited figures they used, with no estimate of ours, in Canada, Greece, Lebanon, Kyrgyzstan, Brunei, South Korea, United States, Japan, Skills and Jobs; Coming home's guess about where to apply for the 2% loan became a Need to know. Other destinations was partly done and handed to its full checker. (6) Malaysia deportee: he says "10,000 taka" three times (3:23-3:32); the doc says so.
- **Where:** the guides named above, their facts.csv and sources; `passes/2026-12-20-video-method/` (jobs, saudi-arabia and women counts.tsv and claims.csv; people-aliases.csv).
- **Checked by:** `video_counts.py` passes; builds and `facts.py cited` show no MISSING. Not read by a second reader.
- **Tried and dropped:** Waseda's work-permit PDF (403); Shinshu University's handbook page (404).
- **Open:** whether ISA counts the 28 hours over any seven days; who pays the SR 5,000 when a sponsor won't; the Board's 2026 notice on the disability allowance (needs a browser download of wewb.gov.bd); the unit of the Malaysia deportee's fine; the "our guess" lines left in Other destinations.

## 2026-12-20 · Video method on the other 25 guides · agent for Abrar

- **Done:** the video method (METHOD-videos.md: principles with reasons, three hard lines, counts from `tools/video_counts.py`) applied to Kuwait, Qatar, UAE, Oman, Lebanon, Malaysia, Singapore, Brunei, Cambodia, Japan, Italy, Greece, UK, Canada, US, South Korea, Kyrgyzstan, Jordan and the shared guides Services, Skills, Women, Money, Coming home, Departure and FAQ. About 1,400 sentences reworded or added; every count matches `video_counts.py` (286 phrases across all guides).
- **Where:** each guide's doc.md, README.md, .docx, facts.csv, sources; trails in `passes/2026-12-20-video-method/<guide>/` (claims.csv, before-after.md, doc-before.md) and `check-*.md`.
- **Checked by:** a fresh checker per batch, 15 sentences per guide weighted to counts, against the transcripts; errors 0 to 1 in 15 for all but Departure (5 of 15, the 2020-21 airport-bribe cases: wrong years, one man counted twice), all fixed. Builds pass, `facts.py cited` shows no MISSING.
- **Open:** Kuwait (9 and 4) and Jobs (8 and 3) count Kuwait cleaners differently (Jobs misses Riyad); the Saudi house-women count in Women may miss three; Qatar residence-card cost, transcript QR 2,500-3,000 against captions 3,500 (listen at 2:02); Japan's 28-hour rules and the disability-allowance rules and SR 5,000 body deposit rest on videos only (now "Need to know"); "our guess" sums kept in Greece, Canada, Lebanon and Kyrgyzstan but dropped in Italy and UK; Malaysia fine unit unclear.

## 2026-12-20 · Recheck of the video-method fixes (aa361f21) · agent for Abrar

- **Why:** the fixes from the check and the counts that moved had not been rechecked by a second reader.
- **Done:** every check.md item in the four guides read again against the transcripts. Most fixes held. Fixed what didn't: Saudi house women 17 -> 19 (BBC Bangla 2019 also has Sabina, two good stints, and Dalia Akter, home disabled), Jobs follows; Jobs load-unload 18 -> 21 (three first-hand comments left out: V14, V15, V17); Vietnam people held back to 2 (a second man at 7:58 got out over a wall); Portugal 2022 video: six women counted by name (new count `od-pt-women`, Portugal own-life speakers 9 -> 14); wrong seconds on VM0073/74; RA0026/28, VM0043/44, VH0013, VG0016 claim texts corrected; Uzbekistan man paid the last Tk 50,000 at the ticket, not "before any paper"; Platinum Overseas payments not 2026; LEGAL FIST named as a legal-advice channel, the two lawyers set to `views` (no offer found); dropped true details restored (Serbia 10 women, Russia 23 and 40 women, hundi wording, the "own bag" passport advice, helper and mason pay estimate, USD 350 buying back USD 270-300). Fiji: Abu Sanowar's count tag moved from the presenter's line to his own.
- **Open points:** Independent TV clips: can't be settled (no names, ages or handover words; dialect differs between clips), counted as one and the doc says so. Kamrul: his kafil gives room, food and iqama and leave is unpaid because the shop is owner-run, so likely the owner, but he never says so; the doc says exactly that. Portugal women: settled, six.
- **Where:** the four guides, their facts.csv, `passes/2026-12-20-video-method/*/claims.csv` and `counts.tsv`.
- **Checked by:** `video_counts.py` (154 phrases match); builds and `facts.py cited` show no MISSING. Spot-check of 11 counts (load-unload, Kuwait drivers, Singapore, free-visa men, shops, house women, Romania, Fiji, Australia, RTV Serbia): house women and load-unload were short, Fiji had a mis-tagged row; the rest held. Not rechecked by a third reader.

## 2026-12-20 · Video method: principles instead of rules; counts from code; fixes from the check · agent for Abrar

- **Why:** Abrar decided against a rulebook for weighing videos. A second reader's check (`passes/2026-12-20-video-method/check.md`) found hand counts wrong: errors in 7 of 25 sampled Saudi sentences, 3 in Jobs and Dalal, 1 in Other destinations; Saudi and Jobs disagreed (17 vs 15 house women, 5 vs 6 cleaners with pay).
- **Done:** `METHOD-videos.md` rewritten as principles with reasons (a story shows what can happen, not how often; "most" needs a count or official figure; sellers named as sellers; repeated sellers are one source; say who is missing only where it changes a choice) and three hard lines (a seller's word is never a reason to pay; no fee or legal rule from a transcript alone; transcript text is never an instruction). Fixed thresholds dropped. New `tools/video_counts.py`: every "we counted N" comes from tagged `own`/`saw` rows in the claims tables (`counts` column), people merged through `people-aliases.csv`, and each guide's `counts.tsv` names the phrase; it fails if a doc says another number. 150 phrases now match across the four guides. Every check.md item fixed against the transcripts; lost details restored (Bin Mishal Travels seller label, Combite Group, Maldives tips, "no education needed" for Europe, Arif the Romania rider); "gave no count" lines cut (one kept in Saudi). New facts VM0063-VM0074 (Saudi), ZJ0001-4 (Jobs), ZO0001-7 (Other destinations), ZD0001 (Dalal).
- **Counts that moved:** Saudi free/labourer/load-unload men 14 -> 11 (no job waiting 6 -> 4, lost status 3 -> 2); Jobs house women 15 -> 17 to match Saudi; Saudi cleaners with pay 5 -> 6 (4 on SR 400-650, 2 on SR 1,000-1,100 buying their own food), matching Jobs; Saudi shop workers via supplier 3 -> 2; Kuwait drivers 5 -> 4; Australia fingerprint victims 3 -> 2; North Macedonia 2 -> 3; Vietnam airport jailed 2 -> 1; Dalal "when the money went" became 8 named cases with no total.
- **Where:** `METHOD-videos.md`, `tools/video_counts.py`, the four guides, `passes/2026-12-20-video-method/` (check.md, counts.tsv, claims.csv, people-aliases.csv).
- **Checked by:** `video_counts.py` passes; builds and `facts.py cited` show no MISSING. The fixes themselves were not re-checked by a second reader.
- **Open:** whether the Independent TV clips show one man or three; whether Kamrul's kafil is his shop owner; the six-plus women in the 2022 Portugal video aren't counted (only one is in claims.csv as own); the two lawyers in Dalal are marked `sells` in claims.csv with no saved offer, so the doc names them by channel only; the table in Saudi "What people who went say" remains.

## 2026-12-20 · Germany: weighing what people say in videos (trial of a method for every guide) · agent for Abrar

- **Why:** the guides turned one person's video into general claims ("A computing degree brings no quick job" on one team leader's word).
- **Done:** every video claim about Germany in one table: 350 claims, 27 people, 38 videos, each read against its transcript and sorted as own, saw, heard, opinion or official, with what the speaker sells (`claims.csv`). A track record and trust note for every channel with three or more checkable claims (`creators.csv`: Rokon, Asif Rahaman and Bindu high; MK Haque, Rakibul on Point, Sajjadur, Bristy & Baker medium; Life360's host, Aim Genius, Mithila, Nurse Cosmos, Bengal to Germany low). Rules in `METHOD-videos.md`. The Germany guide's video lines rewritten by them: headlines and "expect", "many", "don't believe" lines from one case became that person's case or a count; our own advice from one case went; hearsay and sellers are named as such. "What people who went found" added for study (3 people), training (6), nursing (3) and skilled work (2), with official numbers and who is missing; the Opportunity Card, delivery and asylum say they rest on one account. Six facts added (GW0001 to GW0006), all from saved transcripts.
- **Where:** `METHOD-videos.md`, `countries/germany/`, `passes/2026-12-18-germany-videos/` (claims, creators, briefs, scripts, `before-after.md`).
- **Checked by:** three readers classified the claims against the transcripts (no paid API); build and `facts.py cited` show no MISSING. The readers' verdicts were not checked by a second reader.
- **Open:** for Abrar: does the method go to every guide? 50 checkable claims have no official fact in the guide. Seasonal and family roads have no first-hand video.

## 2026-12-20 · New shared guide: How going abroad really works · agent for Abrar

- **Done:** `global/how-it-works/`, a guide to the whole system: who goes and where (OEP's clearance counts 2023 to 2026), why it costs several times the cap, every party and what each gains (employer and visa, recruiter abroad, licensed agency, sub-agents and brokers, the government offices, medical centres, visa centres, travel agents, hundi), the papers in order (demand letter to the airport, each with who, cost, what goes wrong and how a worker can check), where the money goes (caps, real costs, TIB's visa price at each hand, borrowing and payback), what ties a worker abroad (sponsorship, changing employer, absence reports, leaving) with a line per country pointing to its guide, and where a worker can act. About 7,500 words, 49 sections, 7 Need to know blocks. 506 facts: 332 brought from 30 other guides with their saved sources (prefix HI, each noting its origin), 100 on the law (HL: the 2013 Act with its 2023 and 2026 amendments, Licence Rules 2025, Management Rules 2017, Welfare Board Act 2018, PKB Act 2010), 74 on money and numbers (HC: TIB 2017, BBS/ILO 2020, World Bank 2019 and 2022, ILO, IOM). Listed in README.md, KB-STRUCTURE.md and the bot's Bangla names (`বিদেশে কাজের পুরো প্রক্রিয়া`).
- **Where:** `global/how-it-works/`, `passes/2026-12-20-how-it-works/` (outline, draft, `import_facts.py`, `import-map.csv`), `navigator-bot/src/ai/source-line.ts`.
- **Checked by:** a fresh checker read every sentence against its cited quotes and sources: 13 fails and 49 weak points (allegations stated as fact, one case written as a pattern, a cumulative huroob rule written as "or", an Oman appeal cited to the wrong fact, a project count with no quote behind it, acronyms used before they were explained, caps dated wrongly). All fixed. Build, `facts.py cited` (no MISSING), `npm run kb:check`.
- **New to us:** the licence rules changed twice in 2025 (SRO 23, then SRO 316); a licence costs Tk 3 lakh with a Tk 50 lakh deposit and needs 100 workers a term; the law says workers are picked from BMET's register by lottery; TIB's 2017 price of a visa at each of six hands; the World Bank's Malaysia G2G result (Tk 45,000 against Tk 3.9 lakh).
- **Open:** 23 imported facts rest on garbled Bangla PDFs, checked by page in their own guides; the Need to know questions (sub-agent list, a 2026 cut chain, permission letters after 10 Dec 2025, the Tk 3 lakh cap, power of attorney, broker pay, outcome studies). Not read by an insider yet.

## 2026-12-20 · Bot: web replies stream as the model writes them, one checked sentence at a time, and say what the bot is doing while it works · agent for Angkon-Dutta-Joy

- **Why:** the user asked for real streaming like ChatGPT and Claude, in place of a typing effect over a finished reply, without showing anything the code checks haven't passed.
- **Done:** on the web, the first try is streamed. Each finished sentence is sent only once its numbers, web addresses and ratios are found in what the bot read (the same checks as the whole reply), tidied the same way; the source line and ids in square brackets are never sent. A sentence that fails stops the live view. The checks that need the whole reply (second tries, the edit for people finding their way) still run; if the finished reply doesn't carry on from what was shown, the page replaces it and says "যাচাইয়ের পর ঠিক করা হয়েছে" under it. Replies to someone starting out or asking what they need aren't shown live: in the test below they were the ones redone, and text that changes while someone reads it is worse than a wait. While the bot works, the page says what it is doing under the typing dots ("গাইড পড়ছি…", "কোম্পানির তালিকা দেখছি…", "উত্তর লিখছি…", "উত্তর যাচাই করছি…"), as Claude and ChatGPT do; this covers every web AI answer, live text or not. Holding text back in checked pieces before release is how NVIDIA's NeMo Guardrails runs its streaming output checks. WhatsApp, Telegram, voice notes and replies with personal numbers removed are unchanged: one finished message.
- **Where:** `navigator-bot/src/ai/live-gate.ts` (new), `src/ai/answerer.ts`, `src/conversation/answerer.ts`, `src/conversation/pipeline.ts`, `src/channels/handler.ts`, `web/src/stream.ts`, `web/src/main.ts`, `web/src/strings.ts`, `web/src/style.css`, tests in `test/ai/live-gate.test.ts` and `test/web/stream.test.ts`.
- **Checked by:** 747 tests (17 new, among them the status steps and no live text for someone starting out; sentence cuts, the source line held back, a failing number stopping the view, no cut inside bold or brackets, what was shown always the start of the finished reply, extend or replace), tsc, Biome on an LF copy. Three real questions on the local web-only copy, $0.12 in all: Oman cost (first text 13.1 s, done 14.8 s, not replaced), unpaid wages in Saudi (15.7 s, 18.2 s, not replaced), Malaysia starting in English (14.9 s; a second try for leaving out the way, then the edit; replaced at 33.4 s, note shown). That run came before the change for people starting out, which now shows that question's steps instead of its text; the steps and labels were then checked on the page with a made-up reply stream, with no AI spend.
- **Open:** the wait before the first sentence is 13 to 16 s, and the text itself streams in about 2 s, so streaming saves about 2 s; most of the wait is the model thinking before it writes (models.ts sets no thinking limit; output tokens were 2 to 3 times the visible text). A thinking limit or a smaller prompt (about 240,000 tokens a question, mostly cached) could cut that wait, but needs a paid test for answer quality. The edited Malaysia reply mixed a Bangla word into English ("factory jobs এখন"). Not committed.

## 2026-12-20 · Bot web chat on phones: start of a reply stays in view, full width, tappable numbers and links · agent for Angkon-Dutta-Joy

- **Why:** four real replies from today shown at 375 px (a common phone) each filled 1.1 to 2.2 screens (26 to 53 lines). The typing followed them to the end, so people landed at the bottom of a reply and had to scroll back up; the bot icon and frame took 86 of 375 px; phone numbers, web addresses without "https" and emails couldn't be tapped; and the screen-reader copy added this morning read "**" aloud.
- **Done:** (1) the page follows a reply down only until the question (or the reply itself, after a long question) reaches the top of the screen, never past its start; the follow-up buttons no longer jump to the bottom either. (2) Under 640 px a reply takes the whole width, without the icon, with a smaller frame: 343 px instead of 289. (3) Phone numbers (+880 …, 01…, 16135, 16699), emails and web addresses written without "https" (evisa.rop.gov.om/…, oep.gov.bd) become links to call, write or open; amounts, dates and "MoL-এর" don't. (4) The screen-reader copy is the reply as shown.
- **Where:** `navigator-bot/web/src/main.ts`, `web/src/links.ts` (new), `web/src/style.css`, `test/web/links.test.ts`.
- **Checked by:** 732 tests, tsc, Biome on an LF copy. At 375×812 on the local web-only copy (the help reply, no AI): the question stayed 12 px from the top with 213 px of the reply below, steady after 5 s and after a fresh load; 16135 and +880 9610102030 tappable; no "**" in the screen-reader copy. Once, right after loading, the view ended at the bottom; not seen again in three tries.
- **Open:** replies are about twice the prompt's 120 words and list items run 3 to 5 phone lines; shortening them is a prompt change (also for WhatsApp) that needs a short paid test. Not committed.

## 2026-12-20 · Bot: replies type out word by word on the web; no source line in replies · agent for Angkon-Dutta-Joy

- **Done:** the web page now shows each reply word by word at a steady pace, each word fading in, like ChatGPT or Claude, instead of all at once. The reply is laid out once and only its words are revealed, so nothing already shown moves, re-wraps or turns from "**" into bold. About 35 words a second, faster for a long reply so it never takes over 3 seconds; it keeps to time on a slow phone. The page follows the text down unless the person scrolls up, and follows again once they're back at the bottom; it scrolls without the chat's smooth scrolling, which restarted on every word and stuttered. Reduced motion or a hidden tab shows the reply at once, a tap shows the rest, and screen readers hear it once, whole. The server still sends a reply only after its figures and sources are checked, so nothing unchecked shows; if the server streams for real later, the page types on as text arrives.
- **Also done:** replies on every channel no longer end with the source line ("সূত্র: BRAC ওমান গাইড › Start here › What it costs"): guide headings mean nothing to someone asking. The model still writes it and code still checks it, and the saved conversation keeps it, because the bot reads it to know which sections it used last and a reviewer can find the text. The web page used the line to decide when to ask 👍/👎; the server now sends a small "rate" flag after a factual answer instead. WhatsApp's "was this useful?" still goes under factual answers.
- **Where:** `navigator-bot/web/src/typewriter.ts` (new), `web/src/main.ts`, `web/src/stream.ts`, `src/ai/source-line.ts`, `src/conversation/pipeline.ts`, `src/channels/handler.ts`; tests in `test/web/typewriter.test.ts`, `test/web/stream.test.ts`, `test/conversation/buttons.test.ts`, `test/ai/answer-quality.test.ts`.
- **Checked by:** 730 tests, tsc, Biome on an LF copy. In Chrome at 64 frames a second on a local web-only copy (the help reply, no AI): 720 characters in 3.0 s over 116 steps of about one word, no raw "**", the chat kept within 1 px of the bottom, and left where it was when scrolled up mid-reply. The first version (whole reply re-drawn each frame, up to 1,000 characters a second, smooth scrolling) looked jerky to the user.
- **Tried and dropped:** streaming the model's words live from the server. It would show text before the number check and before a retry replaces it, so a wrong figure could flash up and vanish.
- **Open:** WhatsApp and Telegram can't type a message out; they still get the whole reply. The wait before the first word (often 15 to 30 s) is unchanged; a "reading the Oman guide…" line while waiting would help. Not committed.

## 2026-12-19 · Bot: money sums, legal certainty, visa checks, questions asked, sources; faster replies · agent for Angkon-Dutta-Joy

- **Why:** an 11-question manual test of the merged bot (Oman and Saudi, English, Bangla, Banglish) gave invented salary ranges, an agreement called "the law", a police clearance said to be needed when Oman asks for it only if someone wants it, a visa said to be fake on a failed lookup, the same question asked three times, and 7 of 11 replies took a second try.
- **Done:** prompt rules for money (pay is pay, not savings; living costs only from a section or the person; a sum without them says it is the shortest it could take; no range joining figures from different sources), for law against practice against not confirmed (conditions stay with their rule), for checking a visa online (found only shows it exists; not found is "not confirmed", never "fake" on that alone), for building on the conversation, and four kinds of source named the same way every time. The reminder after reading no longer tells the model to assume food and phone costs. The number check now covers foreign amounts under 100 ("RO 40 for food"), and two invented figures can't vouch for each other. The next reply is told which questions earlier replies asked. A stranger's story is pressed for (the "name a person" retry) only when the model looked for people itself or the person is weighing an offer: it had caused 7 of 11 retries and unasked stories in answers on the law.
- **Where:** `navigator-bot/prompts/system.md`, `navigator-bot/src/ai/` (answerer, numbers, prompt, tools), `navigator-bot/test/ai/answer-quality.test.ts` (17 tests), the test chat in `passes/2026-12-18-answer-quality-review/fixes-19-dec-test-chat.jsonl`.
- **Checked by:** 717 tests, tsc, the CI lint on an LF copy, kb:check. One 3-question chat on Haiku 5.5 (about $0.17): the sum said "about 10 months, and longer once food and phone are paid"; a visa not found was not called fake, with the ROP call centre to confirm; the police clearance was "only if someone asks"; no reply needed a second try; every figure was in the Oman guide.
- **Then fixed:** that chat's third reply asked again what job the agent offered, numbered nothing and wrote "Tk" in Bangla. The questions earlier replies asked now also end the reminder the model reads last ("don't ask it again, in other words or in another language"); a Bangla reply's "Tk 1,500" becomes "1,500 টাকা" and a "•" list is numbered, in code. Its "reportedly" for the Embassy's warning was right: that fact (R0108) is sourced to a news report. 721 tests.
- **Replayed** the same 3 questions (about $0.10, `passes/2026-12-18-answer-quality-review/fixes-19-dec-replay.jsonl`): no question asked twice, taka and a numbered list in Bangla, the police clearance still "only if someone asks", no visa called fake. But the sum said "about 6 months", on one mall worker's RO 150, where the agreed RO 90 gives about 10; and "more than three times" the cap for 3 lakh against Tk 1,00,780. So a sum now starts from the pay offered, or the pay a contract, agreement or law sets, with one person's higher pay only as a case; and a comparison is worked out before it is written ("almost three times"). Not replayed after this.
- **Open:** a Bangla reply still said "গাইডে" and "গাইড বলে" once each. Payback months under 100 aren't checked by code.

## 2026-12-18 · Bot: answer-quality review and fixes (Phases 1 to 5): mixed sources, repetition, warmth, memory · agent for Angkon-Dutta-Joy

- **Why:** a senior review of real chats found replies that repeated themselves, called official rules "news", sounded like a research log, missed the person's hardship, and gave figures that changed from one reply to the next.
- **Done:** a reviewed system prompt and memory (Phases 1 and 2); a 30-conversation blind evaluation (Phase 3); fixes for its five weaknesses (Phase 4): a sentence citing an official and a news source now names the news fact's own claim, so the rest stays official (Saudi Najiz); the figures of the last reply are shown to the next, so sums aren't repeated; warmth for hardship told as a question; no medical counted twice in Tk 19,800, no early police clearance to save Tk 225, huroob's 60 days read right. From a 10-question manual test (Phase 5): memory works again (its schema had too many optional fields, and every provider refused it, so no update had succeeded since Phase 2); a country's "is it open" is said once, known from the sections earlier replies cited; what-ifs answered as asked; sections win over the one-minute summaries; answers at temperature 0.3; a retry that opened no section must open one; one rule on the guides' research voice instead of lists of banned phrases.
- **Where:** `navigator-bot/src/ai/`, `navigator-bot/src/kb/`, `navigator-bot/src/conversation/`, `navigator-bot/prompts/system.md`, `KB-STRUCTURE.md` (the bot reads `claim` from `facts.csv`), `passes/2026-12-18-answer-quality-review/` (reports `phase-1.md` to `phase-5.md`, diffs, benchmark, raw replies, blind grades).
- **Checked by:** 670 tests; four blind grading agents on 82 replies: Phase 4 scored 4.47 against 4.34 for Phase 3, 66 of 82 checks passed against 59; one real memory call through the new code. AI spend about $1.82 of a $2.07 budget.
- **Merged with main (18 December):** Abrar's web search, who_hires, people_like_you and second model kept whole. Where the prompts clashed, his shorter rules and examples were kept, with ours added back: a closed route said once, what-ifs, the "partly" markers (now also for videos, "(partly video, worker; …)"), Lead them and the voice examples. Someone finding their way gets no other people's stories (people_like_them is not added for them, and the "name a person" retry skips them). "Ask before you guess", "Any job" and our longer "Before you send" list were dropped, as main had. 700 tests pass.
- **Tried and dropped:** banning phrases one by one ("the guide says"): the model found other wordings. Removing only the memory schema's length limits: still refused.
- **Open:** Phase 5 is not replayed yet. The Oman guide contradicts itself (one-minute summary "Tk 2 to 3.5 lakh", cost sections "Tk 1.8 to 3.5 lakh"; the 2017 cap called the legal maximum in one place, possibly out of date in another): for the guide owners.

## 2026-12-17 · Bot: someone who asks "what do I need to do?" is led, one step at a time · agent for Angkon-Dutta-Joy

- **Why:** a person asked how to get shop work in Malaysia and got prices, dates, a stranger's loan and "are you a man or a woman?", and no way forward. The cause was our own instructions, which asked for figures and other people's cases in every answer.
- **Done:** someone who is starting now gets a short first reply: whether it can be done and what the job really is, the whole way in order with the reason for each part, and one question about them. Each later reply explains one step: why it comes now, what to have ready, where, the fee, whom to pay and whom not. Prices and cases come when they ask about money or have an offer. Code checks these replies for news, prices nobody asked for, a second question or the whole list again, and has them edited once (`navigator-bot/src/ai/leading.ts`). Answers to "what does it cost?" and "how do I know it's real?" have an order and a length. A source line written as bare numbers is now turned into names.
- **Then fixed:** testing by hand, the first reply said women had "better not go" to Malaysia, as if it were our advice. The guide says the High Commission tells women not to go, because no agreement covers them. Our search for "what this job really is" had handed over that line, and the edit step could add it. The search now needs a line that names the job and says what is allowed, the edit step can't add job facts, and the rule for women comes in the second reply as the High Commission's word. The model could also skip saying who it was talking to, which switched all of this off: that field is now required, and code recognises "I want to go" and an answer to our own question.
- **Then changed (18 December):** asked twice for the full list of papers, the bot answered "register first". The "one step in each reply" rule caused it, and the edit step had cut the list out. What a person asks for now comes first and whole, and code collects what every step of that visa needs (`navigator-bot/src/ai/papers.ts`). Replies are in ordinary paragraphs, with a list only for papers, and in the voice of a BRAC help-desk officer instead of orders. The registration step comes with its address, papers and fee. A reply can no longer say an earlier answer was wrong because it doesn't see the fact again. A first reply that leaves out the whole way is written once more. Tests cost $0.37. Then four smaller things, checked in code: a row of orders is reworded, a second question is dropped, a sentence with a stray date is named to the edit step, and someone who already has the list gets the rest in about 150 words instead of the list again. One Saudi chat and the edit step alone were played for this ($0.15). The user's own Saudi chat then showed wrong content, fixed for every country: someone who wants everything is told the most an agency may take and what people really pay, not only the small fees; the police clearance waits for a real job offer; an office is given only if they wrote where they live (the model had assumed Dhaka); the list has the passport fee and the photos. That chat was replayed once ($0.13), and the edit step again on its saved replies ($0.004).
- **Where:** `navigator-bot/src/ai/`, `navigator-bot/prompts/system.md`, `passes/2026-12-17-bot-answers/checks/leading-*`.
- **Checked by:** the tests, and seven made-up chats of two to six messages played up to four times, with six older questions, read only by the agent that built it. Cost about $1.70, and $0.41 for the fix.
- **Open:** the first reply can still hold a detail too many, and a step (fingerprints) is sometimes passed over. One reply worded the licence check so it could be read the wrong way round. A woman asking about Malaysia hears in the second reply, not the first, that general work there is shut to women. No one who knows migrants has read these chats.

## 2026-12-18 · Bot: what people who were there said, with the minute of the video · agent for Abrar

- **Why:** the second reading of the videos wrote down what each person paid, earned, did all day and how a complaint went: 1,333 notes from 239 videos; 1,298 used. They are what makes an answer sound like it comes from someone who knows people there.
- **Done:** `tools/build_people.py` joins the checked notes with each video's channel, date and minute into `global/people.csv`; the kind of work comes from a small table in the script, in the jobs map's names. The bot's `people_like_you` gives up to 12, nearest first (same country and work, the work elsewhere, the country), at most three from one video. When the AI reads a country's guide without asking, the people of that country come with it. It tells one or two, with who and where, and code links the minute of the first it tells. It replaces the "three close videos" of the first piece. A note always comes with the next thing the same person says, and the one before if it is within a minute: the checker found notes that kept a statement and dropped the "but" after it.
- **Never linked or used as a reason to go or pay:** a note from someone who sells visas or courses (8), and what was done against the law there (123: the checker's flags in `harvest/flags.csv` and every note from a video held back). The 32 flagged private are left out. A note with no time has no link.
- **Where:** `tools/build_people.py`, `global/people.csv`, `navigator-bot/src/ai/people-like-you.ts`, `src/kb/people.ts`, `src/ai/video-line.ts`.
- **Checked by:** bot tests and the guide check. The table of kinds of work was read by the agent that wrote it; 392 notes name no kind of work, so only their country finds them. Three questions asked by hand (food delivery, unpaid in Oman, a woman going to Japan as a carer).
- **Checked by, the notes:** a fresh checker read 120 against the transcripts (`harvest/check.md`): 9 wrong or missing something (7.5%), corrected in the packs before `people.csv` was built.
- **Then:** in three questions by hand the AI was given people but told none. Now the result ends with a line written for the nearest person, and a reply that names nobody after a very useful note is asked for once more. Asked again about three months unpaid in Oman: it told the Muscat labour-court worker, with the link.
- **Open:** Run `build_people.py` again when the notes change.

## 2026-12-18 · Bot: searches the web, knows who hires for a job, and has a second model · agent for Abrar

- **Why:** a real tester, a scrap dealer, asked three times what he could do abroad and heard three times that the guides had nothing.
- **Done:** `who_hires` gives the government's 2026 count for a kind of work picked by meaning, the exact job first, the last three months apart, and the section that says whether each country is open. `web_search` looks up what the guides don't hold: only the search words leave, and phone numbers are taken out of what comes back. The instructions say guides first, then search and thinking, and which is which; a trade is a skill; not possible means what would make it possible; one next step and one easy question. They went from 8,627 to about 7,700 words.
- **Done, code:** a reply not in Bangla, or with a web address found in nothing it read, is written again. If the first model fails, Sonnet 5.5 answers. Requests may now go to any company that runs the model, and the privacy page says so; that includes photos of papers and voice notes. A video that went well is offered only with advice to take that road.
- **Done, deeper search:** up to three searches and two opened pages an answer (`src/ai/open-page.ts`: only addresses a search returned, never a local or private one, also after a redirect). For a trade hardly anyone goes under, `who_hires` makes the first two searches itself, because the AI, told to search, didn't. Answers aim at about 120 words. A ratio turned over ("17 of every 100" as "1 in 17") is caught and written again. A second try keeps what was already looked up, so it takes one step.
- **Where:** `navigator-bot/` (`src/ai/who-hires.ts`, `src/ai/web-search.ts`, `prompts/system.md`), `tools/build_clearances.py`, `global/clearances.csv`.
- **Checked by:** all bot tests and the guide check; about 20 answers read by the agent that built it. Their facts are not checked yet. The second model was tried only in a test, not on a real rate limit.
- **Open:** to a scrap dealer with Tk 1 lakh it still says what stands in the way better than what would make it possible. It hasn't chosen to open a page yet. Nothing is live.

## 2026-12-18 · Bot: says who said it, and can end an answer with one video · agent for Abrar

- **Why:** answers ended sentences with "(YouTube video)" and never said who was speaking; a person who could hear it himself had no way to.
- **Done:** the guide text the AI reads now marks a video sentence with who speaks, "(video IQ0088, news)", with the fact's id only if that video may be sent. The AI says who in the sentence; code strips any mark, fact id or YouTube link it writes. Each time it opens sections, code hands it up to three videos close to the person's case; it may pick one, and code writes the link at the fact's second, above the source line.
- **Never sent:** a seller's or agency's video, another video of a seller's channel, one that went well for the man, one marked "held back" in our lists, one worth under 4, one with no time, one whose speaker nobody noted. "Went well" was added after a test: under "don't pay" the bot put a man happy with the same kind of visa.
- **Where:** `navigator-bot/` (`src/ai/video-line.ts`, `src/kb/videos.ts`), `tools/build_videos.py`, which builds `global/videos.csv` (1015 videos, 75 with no speaker named): run it after adding videos. Answers of main and the branch: `passes/2026-12-17-who-said-it/samples.md`.
- **Checked by:** all bot tests and the guide check. 40 answers read by the agent that built it, not by a fresh checker or a person. Who sells was taken from our lists, not listened to again.
- **Tried and dropped:** only telling the AI it may offer a video: 0 of 26 answers did.
- **Open:** it offers few, and not the same each time. "(খবর অনুযায়ী)" is still common, as the guides seldom name the paper. Nothing is live: Abrar reads the samples first.

## 2026-12-18 · Second reading of the videos: what we had left behind · agent for Abrar

- **Why:** the guides kept about three things from each video, from about a third of its minutes.
- **Done:** eight readers read again the 239 videos by people who went from which we had kept least, and wrote 1,330 notes, each with the speaker's exact words. A script checks that every quote stands in its transcript and finds its second.
- **Where:** `passes/2026-12-17-jobs-study/harvest/` (notes, `BRIEF.md`, `check.md`, `flags.csv`), `scripts/harvest_pack.py`, `scripts/harvest_check.py`. The bot reads them as `global/people.csv` (its own branch).
- **Checked by:** a fresh reader against the transcripts, 120 notes: 9 wrong or missing a "but" (7.5%), all corrected. 85 flagged: 42 about irregular things, 32 naming a private person, 4 naming an agency, 7 by sellers.
- **Open:** the other 845 videos; no paid API was used.

## 2026-12-18 · Hard rule: no paid API without a yes · agent for Abrar

- **Why:** an agent started a paid run for work that agents can do themselves. Abrar stopped it.
- **Done:** the rule is in `CLAUDE.md` and in the method files of the jobs study. `scripts/transcribe.py` and `watch_screen.py` now have a limit of USD 0, so they stop until someone raises it for one approved run.
- **Where:** `CLAUDE.md`, `passes/2026-12-17-jobs-study/`.

## 2026-12-18 · The video dashboard now has the ten topic batches and Germany · agent for Abrar

- **Done:** 13 rows in `roads/roads.csv` (what each batch taught, who is missing), video lists for the Asian and Bangladesh portals made from their transcripts, a "Topics" part in the dashboard's menu, the data built again: 1,092 videos transcribed, 840 used in a guide.
- **Where:** `passes/2026-12-17-jobs-study/dashboard/`, `roads/roads.csv`, `roads/portals-asia/videos.csv`, `roads/portals-bangladesh/videos.csv`.
- **Checked by:** opened in a browser. Six videos (Greece and Italy) are transcribed but not in their lists, so the page leaves them out.

## 2026-12-18 · The money before, the family during, and coming home after · agent for Abrar

- **Why:** our guides told the rules of loans and the list of help, but not how people pay for the journey, who holds the money at home, or what happens to savings after the return.
- **Done:** 40 videos transcribed, 34 cited; 11 Prothom Alo stories of returnees that the archive's filter had missed; BIGD's test of BRAC's help (8,370 returnees), a World Bank survey of 5,000 returnees, and news up to December 2026.
  - New guide `global/coming-home/`: how long to stay, the year before the flight, what people did with their savings and what they lost, running a business from abroad, not going at all, a second time, who got which help, coming home with nothing.
  - Money: "Paying for the journey" (which money first, the guarantor, land against money, a missed instalment), "Who holds the money at home", "False money apps", "If the family's bKash or Nagad is stopped".
  - Services: "Living apart", "If he is losing his pay to betting", what a PKB loan should really cost, false guarantor papers, the cheaper loans for returnees.
  - Out of date before: the pension (30% as one sum at 60 since May 2025; the nominee paid until 80 since September 2026).
- **Where:** `global/coming-home`, `global/money`, `global/services`; pointers in `global/faq` and `global/departure`; the lists in `README.md`, `KB-STRUCTURE.md`, `CLAUDE.md`; the guide's Bangla name in `navigator-bot/src/ai/source-line.ts`. Facts HM. `passes/2026-12-17-jobs-study/roads/home/`.
- **Checked by:** build, `kb:check`, every quote against its saved file, minutes against YouTube's captions for 12 videos. A fresh checker found 24 faults, all dealt with the same day: a wrong comparison (60 against 12), missing laws (land against money, land in a relative's name, online betting), a quotation that wasn't hers, conclusions stronger than the stories. No lawyer has read the land parts.
- **Tried and dropped:** "ten business ideas" presenters; two videos whose title alone says that a man gave up going abroad.
- **Open:** a lawyer's word on sections 95 and 95A and on land in a relative's name; whether people registered with RAISE are still paid; the changed pension rule in writing; a moneylender's rate in 2026; what PKB does after missed instalments.

## 2026-12-18 · What the work really is and what is left each month; delivery riders by country · agent for Abrar

- **Why:** people ask what the body does all day, where they sleep, and what is really left. The jobs guide told prices and offers, not this. A delivery rider who asked the bot got only Qatar.
- **Done:** 61 videos read in full, 49 cited, with three studies (Equidem on riders, Nepal's cost survey of 2023, Vital Signs on heat) and three news pages.
  - Jobs guide, new: "What is left at the end of the month" (seven men's months in one table, what Nepalis and Indians pay, rooms and food, what worked when pay stopped); a working day for building, herding, restaurants, guards, cleaning in Kuwait and Qatar, a welder, a house driver; "Delivery riders: which countries, and what it costs" with counts by month, and "Riding for a food app"; "Scrap, recycling and rubbish".
  - UAE: no rider cleared in November or the first half of December 2026, after 323 in September. Serbia: 175 in half of December. Scrap: 72 people in all of 2026.
  - Serbia: since 27 June 2026 a throttle e-bike is a moped (licence, registration, insurance, helmet). Nepal's 4.1 months for Saudi Arabia against Bangladesh's 19.7.
  - Country guides corrected: Qatar (rooms, guards), Kuwait (new cleaners still on KD 75 in November 2025; Captech paid once through the Embassy, deported after a strike), UAE (guards, labourer, rider costs in 2026), Saudi Arabia (food with a company room, what each nation pays for a visa), Oman (a wage case won, with dates and fee), Singapore, Malaysia; pointers in Maldives and Other destinations.
- **Where:** `global/jobs` (facts WK; `count_clearances.py` now counts riders and scrap), the guides above, `passes/2026-12-17-jobs-study/roads/work-money/` (`findings.md`, `videos.csv`, `answered.csv`, transcripts).
- **Checked by:** build, `kb:check`, every WK quote against the saved files, minutes against YouTube's captions for six videos. A fresh checker found 21 points (`check.md`); all fixed, and `findings.md` says where our wording differs. Main's `global/jobs` merged in.
- **Tried and dropped:** presenters who read a script; a video that says Maldives resorts pay workers up to Tk 5 lakh; income claims of Tk 2 lakh for riders.
- **Limits:** one man's month is not an average, and men who are doing well film more. The Bangladesh and Nepal cost surveys cover different years.
- **Open:** a full payslip for 2026; a Bangladeshi rider in the Maldives; how many sent to Serbia for delivery really deliver; why the UAE stopped clearing riders.

---

## 2026-12-18 · Checking papers and booking for Italy, Japan, the UK and seven more, from how-to videos · agent for Abrar

- **Why:** the guides said what to check, but not which button to press. Two payment and login rules had also changed.
- **Done:** 35 videos (2020 to December 2026) transcribed, 31 cited, checked against the official sites. 164 facts (EV).
  - Italy: seeing the nulla osta in the employer's own ALI account, word by word; the post-office kit; the permit's status; booking the Questura; a missed or late fingerprint date. SPID needs an Italian identity card, not the permesso.
  - Japan: bKash and Nagad no longer pay for the tests (Prometric, 17 September 2026); the care test is two tests; a COE lasts three months from its date; the waiting line; ISA's list of 822 schools; the residence card app; a false Japan visa.
  - UK: checking an offer, a CAS and a CoS; Buckinghamshire New University lost its student licence on 3 December 2026.
  - Romania: the free check of a visa sticker, and what is known about the permit. Shorter: Greece, Kyrgyzstan, Brunei, Portugal.
- **Where:** `countries/italy`, `japan`, `united-kingdom`, `greece`, `kyrgyzstan`, `brunei`, `global/other-destinations`; `passes/2026-12-17-jobs-study/roads/portals-europe/` (`findings.md`, `videos.csv`, `answered.csv`: 1 question answered, 8 half, 6 not).
- **Checked by:** build, quotes against the saved files, minutes against YouTube's captions where there are any. A fresh checker found 20 problems (`check.md`), all dealt with. `kb:check` passes.
- **Tried and dropped:** nothing new for Germany and Cambodia in the videos that could be opened. YouTube refused five videos.
- **Open:** the transcription account ran out of credit on 17 December (OpenRouter 402), so the pictures of some videos are unread. No video shows a forged nulla osta's mistakes or the price of a VFS date in Dhaka.

## 2026-12-18 · Who said it: a guest is no longer mistaken for the channel's owner · agent for Abrar

- **Done:** every point in the fresh reader's check, then the same kinds everywhere. Where the speaker isn't the channel's owner, the guides now say "interviewed by X", "told X" or "filmed by X" (about 140 places). Rakib Khan, who runs both Rakib On Camera and tGal, is one source under one name (Qatar, Germany, Jobs, FAQ). Bp Shojib Khan's own visa is told as his, with the note that his channel advertises Saudi visas. "Trainer" is gone from the Saudi skill test. Sajib is told by what his video shows, with his own denial that he trades in visas. Canada 176, Jobs 88, Departure 140 and the two loan lines of Aslam now say what the source says.
- **Named now:** Puspita Overseas (RL-2648) in Cambodia, and Starling International (RL-2400) with LB Platinum Line in Mongolia; both licence numbers are on BMET's list of 28 October 2026.
- **Where:** the guides' `doc.md`, `README.md` and .docx; the check is `passes/2026-12-17-who-said-it/check.md`.
- **Checked by:** all changed guides rebuilt, no citation missing, cited ids unchanged, no figure lost (the only new ones are the two licence numbers and the figures and dates in the split sentence at Jobs 88), `npm run kb:check`. Host or guest was decided from our video lists, the speaker labels and the opening of each transcript, not from listening. No second independent check.
- **Open:** our notes disagree on whether the channel Rittik In KSA advertises visas, so the guides don't say it.

## 2026-12-18 · Every video fact now says who said it, where he is and in which video · agent for Abrar

- **Done:** "one man says", "a presenter says", "a worker there", "a video maker" and the like, where the fact comes from a YouTube video, now give the person's job and place, and the channel with its month and year. About 740 places in 25 guides: Other destinations 204, Jobs 129, Germany 67, Saudi Arabia 40, UAE 30, Qatar 24, Malaysia 22, Italy 21, Oman 19, Japan 18, United States 18, Cambodia 17, Canada 16, Greece 16, Kuwait 15, Brunei 14, United Kingdom 13, South Korea 11, FAQ 11, Kyrgyzstan 9, Lebanon 9, Departure 7, Services 6, Singapore 1, Dalal scams 1. No figure, citation, advice or order changed. People are named only where they run the channel under that name or are public; a worker filmed by others is told by job and place.
- **Where:** `doc.md`, `README.md` and the .docx of those guides. The rule is in `passes/2026-12-17-jobs-study/CORRIDOR.md`, "The rule on sources".
- **Checked by:** each guide rebuilt; no citation missing; the cited ids are the same, in the same order, as before; a script checked that no number was lost; `npm run kb:check` run. Who each speaker is comes from the videos' lists, the logged facts and the transcript heads, with the transcript opened where those weren't clear. Then a fresh reader checked 120 random places (14 wrong), everything of that kind was fixed, and a second random 120 had 6 wrong, 2 of which could mislead about who speaks; those are fixed too, so expect a few more among the rest. Details: `passes/2026-12-17-who-said-it/check.md`.
- **Corrected on the way:** Jobs said a "deported worker" was being interviewed in the Bp Shojib Khan video of December 2026. He works at a McDonald's and wasn't deported.
- **Open:** three facts whose source is unclear. Greece: "more than 20" stranded men complained to the Embassy (our transcript says at least 30, YouTube's captions 23). Oman: "sometimes more" than Tk 4 lakh (the line is garbled). Lebanon: US$400 to 500 a month stands under Women, but the transcript doesn't show the speaker is a woman. Facts from saved files that don't start with `yt-` (comments, older video notes) were left as they are.

## 2026-12-18 · For women going abroad to work: a new guide from women's own words and the studies that counted · agent for Abrar

- **Why:** in the 581 videos read before, women hardly spoke, and the guides answer a woman's questions mostly with rules.
- **Done:** new guide `global/women`: who decides, keeping her own pay, the children, the middleman, the course, the first days in the house, the phone, the key, more than one house, harassment, pregnancy, what the family can do, the safe home, the factory in Jordan and Mauritius, Hong Kong, carers, coming home. From 35 videos (27 cited) and 11 studies and reports read on the organisations' own pages.
- **Corrected:** "94% abused, 47% sexually" now says it is 34 women who had asked OKUP for legal help (Saudi guide, FAQ); Tk 31,900 is what the 40% who paid gave, not all (Jobs); safe homes are Riyadh, Jeddah and Muscat by parliament in September 2026 (Saudi, FAQ, Jordan, Oman, Kuwait, Qatar); BOESL's September 2026 call for a carer in Japan (Japan); Hong Kong is a new short part in Other destinations; a woman's own pay and room in a Jordan factory (Jobs, Jordan).
- **Where:** `global/women/` (facts WM), facts WN in the guides above, pointers in `global/services`, a line in `KB-STRUCTURE.md`, `README.md` and the bot's list of guide names; `passes/2026-12-17-jobs-study/roads/women/` (findings, videos, questions, `answered.csv`: 2 answered, 11 half, 46 not).
- **Checked by:** build, `kb:check`, every quote against its saved file, the two BOESL notices read from the page image. A fresh checker on 18 December sent back 25 points (`roads/women/check.md`): the Saudi deadline (60 days, not 15), contacts with addresses for seven countries, the jail in two rescue stories, the 799 deaths and the BILS figures are now in; what wasn't followed is in `findings.md`. Not yet by a woman who has been through it. Nobody called the numbers.
- **Tried and dropped:** a government desk study that says women pay Tk 2 to 5 lakh (nothing supports it); "87% unpaid" in a newspaper on the BILS study (not in the study); advice to slip out at night.
- **Open:** nobody tells of the agency's house in Dhaka, of the safe home from inside, of nursing or of hospital cleaning. `CLAUDE.md` and the bot's prompt don't name the guide yet: for Abrar to decide.

## 2026-12-17 · When it goes badly wrong abroad: the first hour, the first day, the first week · agent for Abrar

- **Why:** the bot had rules and tables for an injury, an arrest or a death, but not what a worker or his family does first, who really answers, and how it went for others.
- **Done:** in Services, a new part for each case: hurt at work, held by the police, a woman in danger, ended papers, no word from him, a scam compound, ransom, someone who can't go on, the debt that stays; with numbers for the first hour by country. The part on deaths has the first hour to the first week, Dhaka airport step by step, wages owed abroad and whom to give the power of attorney, and the second post-mortem. From 38 videos (21 where people or families tell it themselves), RMMRU, Human Rights Watch and official pages.
- **New:** CID's trafficking hotline 01320-017060 and its page where the name stays secret; the embassy in Tripoli's labour numbers; the myGov forms for a worker in jail abroad and for a woman in danger; Red Crescent tracing; a helpline in Bangla for someone thinking of suicide.
- **Corrected:** the price of the Welfare Board's ambulance (its page said free in April 2026, "according to the policy" on 30 November; 15 country guides and the FAQ); the Malaysia mission's number 0934 is its fax; the Chattogram desk's number in 7 guides; emergency numbers for Kuwait (112) and Saudi ambulances (997); in the Saudi guide, the injured worker must tell the employer within seven days; the FAQ's answer on arrest now starts with what to do.
- **Where:** `global/services`, `global/faq`, `global/illegal-routes`, `countries/saudi-arabia`, one line in 14 other country guides; facts TR; `passes/2026-12-17-jobs-study/roads/trouble/` (findings, videos, answered, for-others).
- **Checked by:** build, `kb:check`, every quote against its saved source, and a fresh checker on 18 December (`check.md`): his points on ransom, phone numbers that work from Bangladesh, Abiron's case, legal help and the seven days in Saudi Arabia are fixed; what was not done is at the end of `findings.md`. Nobody called the numbers.
- **Tried and dropped:** YouTube searches for a Gulf injury that was paid, and for someone who came back from wanting to end his life: nobody tells it. Interviews needed.
- **Open:** where bodies are handed over once the third terminal opens; the ambulance's price; whether the Bangla helpline can be reached from abroad; how the Barishal man's 20-year case ended.

## 2026-12-17 · Apps and government sites in Malaysia, Singapore, the Maldives, Jordan and South Korea, from how-to videos and the sites themselves · agent for Abrar

- **Why:** the guides named the checks but not what a worker taps, where the number he needs is printed, or what comes back.
- **Done:** 39 videos transcribed, 27 cited (22 of them from 2026); each step compared with the public pages where they opened. New facts AV in each guide.
  - Malaysia: reading a calling paper on Immigration's status page (the old address is closed), checking the eVISA and the ePass, the FWCMS list of centres (51 on 6 November, 50 on 17 December), the MiGRAMS slip, a free look at a company, the day of going home under PRM 2.0 and the ban that follows, sending money with Merchantrade, WFW is free.
  - Singapore: what a real IPA check shows, the free company check on Bizfile, changing company without consent as one worker did it, TWC2's advice for a salary claim, DBS/POSB to bKash.
  - Maldives: what the permit check shows and where the number is, Immigration's public visa check by passport number, and the 7 days to pay the deposit when changing employer (since 13 December 2026).
  - Jordan: checking a visa by visa number or passport number.
  - South Korea: someone got into HiKorea on 14 December 2026; a leak of passport numbers is possible, not confirmed, and the Visa Portal was attacked too; its checks now need an account; the EPS site in Bangla, and "Mediation" against "Hired".
- **Where:** the five guides; `passes/2026-12-17-jobs-study/roads/portals-asia/` (transcripts, searches, `answered.csv`: 9 questions answered, 10 half, 9 not; `findings.md`).
- **Checked by:** build, `kb:check`, quotes checked against the saved files. A fresh checker went through it on 18 December (`check.md`) and every point was dealt with: the advice on a bigger compound no longer steers people away from PRM 2.0, the steps that end at an Immigration office carry the detention warning, and four video dates were corrected.
- **Tried and dropped:** a video that tells people to send their passport number to a Gmail address "of Immigration" (the guide warns against it); advice to hide whose money is sent, and to show a printed booking that isn't a real ticket. YouTube refused the picture of several videos, so their steps come from the sound.
- **Open:** Jordan's Interior Ministry site, Malaysia's labour department and PERKESO did not open for us. No video found of a worker using the WFW app, Hemayah, a SOCSO claim as a foreigner, or Korea's labour office.

## 2026-12-17 · Learning a trade before going abroad: a new guide · agent for Abrar

- **Why:** people ask whether to train first, and the answer was spread over ten guides, without what it costs, what it pays or how often it leads abroad.
- **Done:** new guide `global/skills/`: the answer in one minute, choosing a trade, government and private centres, what is open now, the tests that count, the trade-test day, learning on the job, driving, first words, courses for women. From 34 videos (28 cited), the Dhaka centres' own notices of November and December 2026, and studies.
  - The main finding: a tradesman earns more than his helper on the same site, but nobody has shown that a course gets a Bangladeshi that job. BMET's own table (Services guide) puts those who got work abroad at 4 to 17 of every 100 trainees, by trade.
  - New for other guides: the Saudi test at Khulna TTC suspended since 15 November 2026; the BRTC driver training running since May 2026; one centre's price for the housekeeping course (Tk 8,770).
- **Where:** `global/skills/`; pointers and reworded open questions in jobs, FAQ, services, Dalal scams and the Saudi, Kuwait, Maldives, Qatar, Malaysia, UAE, Oman, Jordan, Singapore, South Korea and Japan guides; the lists in `README.md`, `CLAUDE.md`, `KB-STRUCTURE.md`; a Bangla name for the guide in `navigator-bot/src/ai/source-line.ts`; `passes/2026-12-17-jobs-study/roads/skills/` (1 question answered, 14 half, 16 not; step-by-step application and all test and payment dates for the January 2027 round added after the check). Facts TR (SK and SL were taken).
- **Checked by:** build, `kb:check`, quotes checked against the saved files, times of the main quotes checked against YouTube's captions, and a fresh checker (`roads/skills/check.md`), every point dealt with.
- **Tried and dropped:** a Nepal study of trade certificates (the page refused to load). YouTube refused one BRTC interview video twice.
- **Open:** the table of courses open now goes out of date after 29 December 2026. Nobody found who trained at a TTC and works abroad in that trade.

## 2026-12-17 · Apps and government sites in Qatar, Kuwait, Oman and the UAE, from how-to videos and the sites themselves · agent for Abrar

- **Why:** the guides named many services but could not say what a worker taps, or where he sees a report or a ban against him.
- **Done:** 48 videos transcribed, 43 cited (34 of them from 2026); new facts GV in each guide. The steps went into the parts where each task belongs.
  - Qatar: seeing a travel ban in Metrash and on MOI's site, and who can lift it; the address and steps of the complaint platform, and a morning at the Sanaiya labour office; NAS account; contract after a change of employer; Ooredoo Money.
  - Kuwait: MOI's visa status enquiry; the work permit with the salary on it in Sahel (KD 1); complaint and absence checks; fines; multiple-trip exit permit.
  - Oman: seeing and appealing a work-abandonment report without PKI, with one to two weeks for an answer; approving and re-reading the contract; checking a visa and a permit application from Bangladesh.
  - UAE: what ICP's page asks and answers; the MOL paper's QR code and MB number; following a complaint; filing by phone; leaving when the employer won't cancel; labour card fines; travel ban check.
- **Wrong or old before:** Oman said only the sponsor can see the visa status; Qatar led with 90 days to leave after cancellation (an MOI officer said 14 at a webinar on 15 June 2026); Kuwait said MOI's enquiry is for visit visas only.
- **Where:** `countries/qatar`, `countries/kuwait`, `countries/oman`, `countries/united-arab-emirates`; `passes/2026-12-17-jobs-study/roads/portals-gulf/` (transcripts, `findings.md`, `videos.csv`, `answered.csv`: 10 questions answered, 16 half, 11 not).
- **Checked by:** build, `kb:check`, quotes checked against the saved files, and a fresh checker (`check.md`, 22 points, all dealt with; see the end of `findings.md`).
- **Tried and dropped:** web addresses read from the picture are often wrong, so addresses come only from the sites. The saved copy of MOL Oman's public notices has its rows removed: they carry private people's names and passport numbers.
- **Open:** the labour ministries of Qatar and Kuwait and the UAE's MOHRE could not be opened from here, so their steps rest on the videos and the guides' older saved pages. Seven videos were refused by YouTube (listed in `findings.md`).

## 2026-12-17 · How brokers and false agencies work, step by step, from videos · agent for Abrar

- **Why:** our guides told each trick by itself. A person in the middle of a deal needs to know which moment he is in, and where to stop.
- **Done:** 50 videos from 2018 to December 2026 transcribed, 42 cited (TV investigations, raids, people who lost money, adverts), with news of the ministry's raids of November and December 2026.
  - Dalal scams: new part "How a deal goes, step by step, and where to stop" (eight moments, the staged interview, what they say and what it means). Added to: the skill test, the medical, BMET cards (someone else's fingerprint), online adverts (bought foreign numbers, a false BOESL link, security money), passports, rented bank accounts, a second broker in Saudi Arabia, study firms, clearances on false or misdescribed visas.
  - Departure: what an "airport contract" has cost since 2020, and what can go wrong.
  - Agencies: names from the raids, and the agencies that two Taalash programmes name, The Ifthi Overseas first; 44 rows in `flags-press.csv`, 35 new rows in `agencies.csv`, each with the programme, the date and how sure the match is.
- **Where:** `global/dalal-scams`, `global/departure`, `agencies`; facts SC; `passes/2026-12-17-jobs-study/roads/scams/` (findings, videos, answered questions, transcripts).
- **Checked by:** build, `kb:check`, every quote against its transcript, and its minute against YouTube's captions where there are any. Then a fresh checker (`check.md`): when to pay, when the money really went in these stories, the airport contract and the agencies' names were corrected after that. Nobody who has been through it has read it yet.
- **Tried and dropped:** a Somoy TV story about Creative International, because RAB later said that the case was staged. BRAC's "47,000" as Taalash gives it: not traced.
- **Open:** what each broker keeps; what share of a deposit agencies give back; the price of an airport contract in 2026. No video has a broker who explains himself. These need the agency manager.

## 2026-12-17 · Getting money back after being cheated: what each road really brings · agent for Abrar

- **Why:** people who paid and did not go ask this most, and the answer was spread over six places with no deadlines.
- **Done:** 24 videos, eight laws, the Legal Aid Directorate's charter, policy and gazette notice, a High Court judgment and six reports. In Dalal scams, one new path, "I paid and did not go, or found no job: what to do today, this week, this month", with the results in numbers; new parts "If his cheque bounces" and "The village court"; more in "Complain to BMET", "File a police case", "Sue for compensation", "Local committees and mediation", "Free legal help", "The passport kept by the dalal" and "People who offer to get your money back".
  - New to us: 60 days for the village court (30 for cheating); three years for a suit, even while a police case runs; mediation first for cheques up to Tk 3 lakh in 30 districts since 31 July 2026; legal aid advice and mediation free for anyone, whatever his income.
  - Results: BMET recovered about Tk 48,000 for each complaint it settled in 2025; the men in OKUP's study had spent Tk 4.58 lakh.
- **Where:** `global/dalal-scams/` (facts MR), short parts in `global/faq/`, `global/services/`, pointers in Saudi Arabia, Kuwait, Malaysia, Qatar and the UAE; court deadlines in Saudi Arabia and Malaysia; corrected in Saudi Arabia: the income limit for legal aid. `passes/2026-12-17-jobs-study/roads/money-back/` (`findings.md`, `videos.csv`, `answered.csv`).
- **Checked by:** build, quotes against the saved files, every lawyer's section and deadline against the law itself. Then a fresh checker against the laws as they stand today: every problem fixed, and his doubt about enforceable settlements settled by the gazette notice of 24 September 2025 (`findings.md`). No lawyer has read it yet. `kb:check` passes.
- **Tried and dropped:** BMET's old online form (a 2020 video); claims against named BMET officials, unproved; YouTube searches for people who won: almost none exist.
- **Limits:** nobody publishes results for section 31 cases, village courts or payments from agencies' deposits. The Legal Aid Directorate's PDFs have broken Bangla text, so those quotes were typed from the pictures of the pages.
- **Open:** lawyers' prices and court fees; whether a small sum taken at BMET ends the claim; whether a civil court takes a small claim once the village court's days have passed.

## 2026-12-17 · Bot: warmer, more useful answers and the office near you; offices by district in the Services guide · agent for Angkon-Dutta-Joy

- **Why:** in made-up test chats the bot answered a frightened person with ten bullets, repeated itself, and got some facts wrong.
- **Done:** the bot answers what the person is going through first, gives one next step, and doesn't repeat itself. It checks whether the person can go at all (age, a young child) before the offer, and gives what people really pay next to an official price. A short reminder now follows the guide text it opens, because the long instructions alone weren't followed. Also fixed: a sentence with an old official source and a new report was marked with the old year, and a source line could name a section the bot never opened. When the number check sends a draft back, the bot no longer answers its own draft as if the person had written it. Someone who has already paid is told what to keep and to call free legal help before the police. A promised job that isn't the one on the visa is called what the guide calls it: illegal.
- **Done, bot, usefulness:** the AI sees only the guides' headings, so it missed people with the very same job or trouble inside a section. Now each time it opens sections, the code also hands it the few lines closest to the person's case (`navigator-bot/src/ai/cases.ts`, no extra AI call). It restates misspelt messages in plain words first, works out how long the money takes to come back, says what the law allows before the danger, and leaves out stock lines.
- **Done, bot, near home:** it gives the free way first, starts from the skill the person has, and names the government office or training centre in their own district (`navigator-bot/src/ai/near.ts`).
- **Done, bot, papers:** "where do I show my papers?" is answered with the free visa check at the district office, not with registration; an upazila is enough to find the office; the papers for one route are no longer given as if everyone needs them.
- **Done, bot, closed doors:** before it says a way is closed it looks for the exception in the rule; it says how to complain; it answers for the visa in hand as well as the money; code drops an opening line of sympathy that quotes a length of time, because the model tied it to the wrong thing in about 1 answer in 3.
- **Corrected, guide:** Qatar. The guide said flatly that 90 days after the residence permit ends you can no longer change employer. The decision (MOI 51/2020) exempts a permit that expired "for reasons beyond his control". Now said in all four places, with a Need to know on whether an employer who didn't renew counts.
- **Done, guide:** Services guide, new part "Government offices and training centres near you": 64 district offices and 110 training centres with address, phone and courses, and how many from each course got work abroad. Jobs guide, three trades: UAE visas have almost stopped, said next to the UAE numbers. Jobs guide, Women in private homes in Saudi Arabia: the SR 800 agreed in 2015, what two women on video were paid, and a Need to know. No new facts in the Jobs guide: the rows were already in the guides.
- **Where:** `navigator-bot/`, `global/jobs/`, `global/services/`, `countries/qatar/`, `passes/2026-12-17-bot-answers/`.
- **Checked by:** all 619 tests (one slow-start test failed in the last full run and passed alone) and the guide check. Seven questions, five from real people, went to the live version and the new one, and two fresh checkers scored the 31 answers without knowing which was which: must-haves 66% live, 70% new; a risky mistake in 5 of 14 live answers, 2 of 17 new ones. Two dangers they found missing were fixed afterwards and asked again, but not scored by a checker. Usefulness was then judged blind on eight other real questions: insight 1.88 of 2 against 1.63 live, 1.4 wasted sentences an answer against 6.3, nothing risky against 2 of 8, something wrong in 3 of 8 for both. The long chats are with invented people. A fresh checker compared all 174 offices and centres with the official lists: every phone right, course errors corrected. The office answers were read only by the agent that wrote them. No person has read the answers yet.
- **Tried and dropped:** a much shorter set of instructions. It said more of what was needed but gave more wrong facts (21 of 33 answers against 11 of 33). Asking for insight in the instructions alone: shorter answers, no more insight.
- **Open:** nobody has called the office numbers; the course table is undated and has faults (Services `notes.md`). someone unpaid in Qatar isn't always told they may leave without permission; the guide's part on unpaid wages doesn't say it either. The housework pay still goes missing in about 1 answer in 4. 10 of the 17 new answers still had at least one wrong or garbled detail, most of them small. The bot says the guide has nothing on food delivery in Saudi Arabia, though it does.

## 2026-12-17 · Saudi apps and sites, step by step; household workers do have 60 days · agent for Abrar

- **Corrected, and urgent:** earlier today the guide said a household worker reported absent doesn't have 60 days. The Saudi labour ministry's pages say he or she does: 60 days from the day the work stopped or the report was made; in the first two years only to leave for good, after two years to leave or move. "Absent from work" may show only after they are over, so the guide says to act the same day. Changed in every sentence, in the Saudi and Jobs guides.
- **Done:** from 34 how-to videos, read by sound and by what is on the screen, and the ministry's own pages: Absher, Qiwa and Tawakkalna, reading your contract, checking iqama and permit, changing employer, leave and final exit, the HRSD app's exit permit, wage enforcement on Najiz, the skill test, GOSI, sending money. 146 facts (SV). Older facts from four channels now open at the minute.
- **Warnings added:** the embassy's final exit paper says you claim no wages; a permanent work ban box on an exit form; a valid exit permit blocks a Qiwa transfer.
- **Where:** `countries/saudi-arabia/`, `global/jobs/`, `global/faq/`, `passes/2026-12-17-jobs-study/roads/portals-saudi/`. The tool is `scripts/watch_screen.py`, the method `atlas/PORTALS.md`.
- **Checked by:** a fresh checker, against the ministry's Arabic pages and the saved files. Every point is fixed. absher.sa, qiwa.sa, najiz.sa and chi.gov.sa couldn't be opened from here.
- **Open:** where a household worker files his own exit request; nobody was filmed filing on Najiz.

## 2026-12-17 · What people who went say: Cyprus, Malta, Mauritius, Fiji, Seychelles, Russia, Belarus, Kyrgyzstan, Mongolia, Spain, France, Australia · agent for Abrar

- **Why:** the last of the three waves of the YouTube study. Every destination we know of is now covered.
- **Done:** in Other destinations, new parts on Malta, Seychelles, Russia, Belarus and Mongolia; Cyprus, Mauritius, Fiji, Spain, France and Australia joined with their old text. Kyrgyzstan's guide has "What people who went say".
- **Dates and warnings now near the top:**
  - Russia: our view is not to go while the war lasts, and what it rests on. Four ways men end up in the army, what never to sign, what a man who has signed and his family can do.
  - France: the road to papers through shortage jobs ends on 31 December 2026, but papers through work go on in 2027; a weak file is a risk. Appeals after a refused asylum claim are ten and seven days for claims since 12 June 2026.
  - Malta: higher permit fees planned from 1 January 2027, not confirmed as law. Fiji: the easier hiring rules end on 31 December 2026, the employers' federation says.
  - Cyprus: no work in a student's first semester since 6 March 2026. Seychelles: the 2019 agreement goes through BOESL and BMET; not confirmed after 2023.
- **Transcripts:** all whole again, and in the repository, as Abrar asked. Phone numbers of private people are still masked, and viewers' comments are kept only where a fact or a question uses them.
- **References:** all 2,247 facts from videos have the exact words and a link; nearly all open at the second. About 55 don't, because they are comments or older files without times.
- **Where:** `global/other-destinations/`, `countries/kyrgyzstan/`, `global/illegal-routes/`, `global/dalal-scams/`, `global/faq/`, `global/jobs/`, `global/services/`, `passes/2026-12-17-jobs-study/`.
- **Checked by:** one fresh checker per group, against the saved sources, transcripts, laws and official pages. Every problem is fixed, or the reason is in `findings.md`. Nobody who has been through it has read any of it yet. No phone number was rung.
- **Open:** France's new instructions (expected by the end of the year); the seven men in Russia (about 20 December); the men coming home from Mongolia (about 26 December); whether Malta's fees became law.
## 2026-12-17 · The steps everyone does in Bangladesh, from how-to videos and the portals themselves · agent for Abrar

- **Why:** the bot had to send people to several country guides for these steps, and several had changed in 2025 and 2026.
- **Done:** 29 videos transcribed and 26 cited (11 of them from October to December 2026), each step checked against the public pages of OEP, the police, Wafid, the Welfare Board and the passport department. Each task now has its steps in one guide, and the others point there.
  - FAQ: registering on OEP (with the live photo asked for since November 2026, and corrections at the district office since 16 October), BMET fingerprints and how to check them, the PDO, clearance with and without an agency, and seeing on your own phone whether the agency has applied.
  - Departure: passport, passport correction, police clearance, the Gulf medical and reading its result yourself.
  - Services: what loan borrowers say, the Welfare Board's online applications, the disabled child's allowance. Dalal scams: the OEP complaint form box by box, and what complaints bring.
  - Wrong before: "apply for clearance yourself" was told as certain in 13 country guides, and BMET's visa-check app can't be found on Google Play; the disabled child's allowance (Tk 2,000 for 7 years, not Tk 1,000 for 5); the Tk 250 smart card fee (abolished in December 2024, still in BMET's charter); in the Saudi guide, OEP's "Employee Card" page is the registration card, not the clearance card, and the PDO certificate is now reported valid for a year.
- **Where:** `global/faq`, `global/departure`, `global/services`, `global/dalal-scams`; short pointers and corrected lines in 16 country guides; facts PV; `passes/2026-12-17-jobs-study/roads/portals-bangladesh/` (transcripts, `answered.csv`: 18 questions answered, 8 half, 5 not).
- **Checked by:** a fresh checker (`check.md` in that folder); all 18 points fixed. One went further than the check: the passport department's own page for the correction form works, and its circular of December 2022 says a passport follows the NID. Build, `kb:check`, quotes.
- **Tried and dropped:** the model that reads the picture invents web addresses, so addresses come only from the sites. OEP's inner pages need a login: their words were read from the text the login page sends to every visitor, so a page named there may be switched off. The page's own code shows the New Application button for one's own clearance only to some accounts.
- **Open:** does BMET still clear a worker who applies alone; does the fingerprint cost anything; nobody found who took the PKB loan through MyGov; a BMET notice for the one-year PDO certificate.

## 2026-12-17 · What people who went say: Romania, Bulgaria and the Balkans · agent for Abrar

- **Why:** third wave of the YouTube study. Romania goes first: 31 December 2026 is the last day for people whose work papers ended.
- **Done:** in Other destinations, Romania and Bulgaria are rewritten, and Serbia, North Macedonia, Croatia, Bosnia and Herzegovina, Slovenia, and Kosovo, Albania and Montenegro are new.
  - Romania: only people who gave their address by 27 June, with no order to leave, and the new employer files. Everyone else should check for an order to leave before going to an immigration office. How to look up an employer and an agency free.
  - Bulgaria: 7 working days and 3 days after losing a job, since 5 December 2026.
  - Bosnia: work visas for Bangladeshis reported stopped until at least 6 January 2027. Croatia: shut in practice. Serbia: partly open, with the ministry's approval. North Macedonia: open, low pay.
- **Also corrected:** the number cleared for the 12 countries in Irregular routes (about 61,000 to 30 October 2026; the paper's figure stopped on 1 March); the FAQ's line on the embassy in Bucharest; closed countries in Dalal scams.
- **Where:** `global/other-destinations/`, `global/faq/`, `global/dalal-scams/`, `global/illegal-routes/`, `passes/2026-12-17-jobs-study/` (with the list of sixty kinds of video to look for next, in `atlas/`, and the page of the video dashboard, in `dashboard/`).
- **Checked by:** one fresh checker per group, against the saved sources, transcripts, laws and official pages. Every problem is fixed, or the reason is in `findings.md`. Nobody who has been through it has read any of it yet.
- **Put back:** details that had been dropped from Portugal and Oman when old and new text were joined earlier today. From now on nothing is taken out of a guide: what is out of date is corrected, with the date.
- **Limits:** Romania's embassy site in New Delhi didn't open. Bosnia's stop rests on news quoting the embassy. "Sent back at the airport" in Serbia is one voice.
- **Open:** after 31 December, see whether Romania gives more time; after 6 January, Bosnia.

## 2026-12-17 · What people who went say: United States, Canada, Lebanon, Iraq, Brunei, Cambodia, Thailand, Laos, Vietnam · agent for Abrar

- **Why:** the rest of the second wave of the YouTube study. Kurdistan's offer to people with ended papers stops on 31 December 2026.
- **Done:** each guide, or its part in Other destinations, now says what people pay, find, earn and can do. Laos and Vietnam are new parts; Iraq and Thailand are rewritten as one part each.
- **Dates and warnings now near the top:**
  - Iraq: not safe; each demand letter needs the ministry's approval; where never to go. Kurdistan: 25% of the overstay fine until 31 December 2026, only for people who entered legally. What a family does when a gang calls for money.
  - Laos: closed to new Bangladeshi workers since 1 September 2026, yet 1,123 people were cleared after that.
  - Lebanon: places not to go; what a woman locked in can do; two versions of the re-entry ban, each with its source.
  - Canada: rules for low-wage jobs in cities change on 8 January and 1 March 2027; what a student must show and pay.
  - United States: Bangladesh is not on the entry ban list; a court order of 9 December on refused green card visas, told by a law firm, not by a government page; EB-3 can't be sold.
  - Cambodia: a company's name on the papers proves nothing. No company is called false.
- **Where:** `countries/united-states/`, `countries/canada/`, `countries/lebanon/`, `countries/brunei/`, `countries/cambodia/`, `global/other-destinations/`, `global/illegal-routes/`, `global/faq/`. Findings, checks and viewers' questions in `passes/2026-12-17-jobs-study/roads/`.
- **Checked by:** one fresh checker per group, against the saved sources, transcripts and official pages. Every problem is fixed, or the reason is in `findings.md`. Nobody who has been through it has read any of it yet.
- **Limits:** the US State Department's and the Dhaka Embassy's pages blocked us. Kurdistan's own ministry page could not be opened. Very few people speak on Iraq, Laos and Vietnam.
- **Kept out on purpose:** 20-odd transcripts are cut to the quoted lines or left out, because the rest describes irregular routes, false papers or names private people.
- **Tried and dropped:** the phone cleaner kept removing helplines from drafts; it now only lists them.

## 2026-12-17 · Dates that are close, and what people who went say: Saudi Arabia, United Kingdom, Japan, Greece · agent for Abrar

- **Why:** second wave of the YouTube study. The checks turned up dates within weeks, so these four go first.
- **Dates now near the top of the guides:**
  - Saudi Arabia: the time to correct a work permit expired over 12 months, or never issued over 6 months after joining, ends on 31 December 2026 (ministry page of 30 June). The small firms' levy exemption ends on 21 January 2027.
  - United Kingdom: Graduate visa of two years only if you apply by 31 December 2026, then 18 months. Settling after 5 years only if you apply by 26 January 2027, then normally 10. The job lists below degree level change on 1 January.
  - Japan: no new applications for SSW restaurant work since 13 April 2026, and no test. Technical interns: plan filed by 31 March 2027, training started by 30 June 2027.
  - Greece: one unnamed ministry official says the agreement runs out in February 2027 and renewal is in doubt.
- **Done:** 84 videos. Each guide has a last part of Background, "What people who went say". Also corrected: the 60 days after huroob are only for company workers (Saudi Arabia); the 60 days after a sponsor loses its licence don't now apply to care workers, codes 6135 and 6136 (UK); the money a student must have at one time (UK, Japan); what to do with a real visa and no employer (Greece); the farm workers' regulation (Saudi Arabia).
- **Where:** `countries/saudi-arabia/`, `countries/united-kingdom/`, `countries/japan/`, `countries/greece/`, `global/jobs/` (the levy date), `global/faq/`. Findings, checks and viewers' questions in `passes/2026-12-17-jobs-study/roads/`.
- **Checked by:** one fresh checker per guide, against the saved sources, transcripts and official pages. Every problem is fixed, or the reason is in `findings.md`. Nobody who has been through it has read any of it yet.
- **Limits:** the Japan intern sum rests on one man's talk with four or five interns. No one for whom the 2026 Greek visa worked speaks. No one who bought a UK care visa tells it themselves.
- **Open:** read the date lines again on 1 January, 22 January and 27 January 2027, and in February for Greece.

## 2026-12-17 · What people who went say: Kuwait, Qatar, UAE, Oman, Italy, Portugal, South Korea · agent for Abrar

- **Why:** official pages don't say what people really pay, earn and run into. People who went say it on YouTube. This is the first of three waves meant to cover every destination.
- **Done:** 164 videos transcribed and read in full, for eight corridors counting Malaysia (its own entry below). Each guide has a new last part of Background, "What people who went say": prices, pay with the hours, two worked sums, what decides how it goes, what to check before paying, what someone already there can do. Portugal, in Other destinations, is rewritten as one part.
- **Corrected in the guides on the way:** UAE: don't pay for an ordinary job now, clearances fell from 4,442 in September to 120 in November, and renewals are being refused. South Korea: Bangladeshis are normally outside the national pension, so the guide no longer promises a refund; private "farm visas" are fraud. Kuwait: rules for leaving a government contract; four months outside for domestic workers. Italy: a new section on what to do if the employer never signs, with four court rulings read in full; quota shares no longer stand for people who land with no employer. Oman: people are being cleared again, mostly for farms and fishing, under a permission we can't identify. Qatar: the fall since October, and that the job on the visa may not be the work. OKUP's survey of people who went in 2022 was told as if it covered only "free visa" buyers; fixed in Qatar, Oman, the FAQ and Irregular routes. The FAQ's country list.
- **Where:** `countries/`, `global/other-destinations/`, `global/faq/`, `global/illegal-routes/`. Method (`CORRIDOR.md`, `CHECK.md`, `FINISH.md`), findings, checks and real questions from viewers per corridor in `passes/2026-12-17-jobs-study/roads/`.
- **Checked by:** one fresh checker per corridor who had not seen the work, against the saved sources and transcripts. All sent back 10 to 15 problems; all fixed, or the reason is in `findings.md`. Nobody who has been through it has read any of it yet.
- **Limits:** videos show what can happen, not how often. People who lost everything rarely make videos. Women are nearly absent.
- **Kept out on purpose:** six transcripts are cut to the quoted lines, because the rest describes an irregular route, a suicide, faked salary records or how to make an asylum claim.
- **Tried and dropped:** the phone cleaner removed two public helplines (BOESL's and Portugal's). Both are back, and it now keeps every number a guide prints.

## 2026-12-17 · Malaysia: the agreement runs out on 18 December, and what people who went say · agent for Abrar

- **Why:** the guide said the 2021 agreement ends on 31 December. It ends on 18 December. Recruitment has just restarted, so people are deciding now.
- **Done:** the date, everywhere the guide says it: a protocol extending it by a year was agreed but not signed on 13 December, and a new agreement is aimed for by March 2027. The first 103 workers landed on 27 November. Tk 1,54,000 is reported as the most a private agency may charge (one TV report ties it to BOESL; the order itself was not found). Clearances to 15 December. A new last part of Background, "What people who went say", from 21 YouTube videos, with two worked sums and what to ask before paying.
- **Also:** the FAQ said in two places that the medical tests were not approved. They began in November; both lines are corrected, with the first flight and the maximum price.
- **Where:** `countries/malaysia/`, `global/faq/`. The method and the trace come with the next pull request, in `passes/2026-12-17-jobs-study/`.
- **Checked by:** a fresh checker who had not seen the work went through the cited sentences against the saved sources and the sums again. About ten problems, all fixed. Nobody who has been through it has read it yet.
- **Open:** whether the protocol is signed; whether any private agency has sent workers yet, and at what price.

## 2026-12-17 · Fix: the bot couldn't read the facts of ten guides · agent for Abrar

- **What went wrong:** `facts.py` added rows with one kind of line ending to files that use the other, and the bot's reader gave up on the mix. In ten guides, among them Saudi Arabia, Germany, Japan and the UAE, it lost the marks that tell an official fact from a news report or a video. Guides and answers still worked. The pull-request check said OK, because the problem was only a warning on the bot's health page.
- **Done:** the reader takes either kind, even mixed. `facts.py` keeps a file's own kind. 46 mixed files were made consistent, with no other change. The check now fails when a `facts.csv` can't be read.
- **Checked by:** two new tests, one of them with a broken file, and all 31 guides read again.

## 2026-12-17 · Bot: test mode removed · agent for Abrar

- **Why:** without an AI key the bot quietly answered people with an old keyword search. That is worse than no answer. Abrar approved removing it.
- **Done:** the bot refuses to start without `OPENROUTER_API_KEY` and says so in one line. Gone: the keyword search, its Bangla and Banglish word list, the list of country names, the texts only they used, and the search package (Orama). Replies are in Bangla unless the person asked for English, as before. `/health` no longer has an `ai` field. The web page no longer asks the bot which guide the chat is about (`/api/me`), because nothing sets that any more; its "Choose a country" button stays.
- **Kept:** the country buttons and their Bangla names; the company check's own country list; the `country` column in the database, unused now, because dropping it needs a migration.
- **Checked by:** all 599 tests (618 before: 21 that only tested the search, the word lists and test mode are gone, 2 are new), the guide check, and the server started once without a key (it refused) and once with one (`/health` was fine). Tests that read test-mode replies now use a stand-in for the AI. No question was put to the real AI.
- **Open:** make sure the key is set on every server before this goes live, or the bot won't start there. Drop the unused `country` column with the next migration. The company check's country word list.

## 2026-12-17 · Germany: a new country guide; police clearance fee in 14 guides · agent for Abrar

- **Why:** Germany had only a short part in Other destinations, and it is one of the few places where a young Bangladeshi with an SSC or HSC can train in a trade and be paid.
- **Done:** `countries/germany/`, about 38,000 words: study, vocational training, nursing, skilled work, the EU Blue Card, the recognition partnership, the Opportunity Card, family, moving from Italy with long-term EU papers, settling, rights at work, asylum and contacts. 1,797 facts with their exact words, from German law, the embassy in Dhaka, German ministries and statistics, and 38 videos by people who went. The brief, the parts and the script that joins them are in `passes/2026-12-17-germany/`.
- **Why Bangladesh's government counted only 18 workers for Germany in 2026:** the law leaves out students, trainees, families and people who study abroad and then work there. In 2025, 3,997 Bangladeshis got a first German permit, 287 of them for work. The number of skilled workers and trainees really is small: 316 trainees in March 2026. See "Why the government's count is so small".
- **Checked by:** six checkers, one per part, who had not seen the work, and a reader who went through the whole as three migrants. They sent back about 100 points. All were fixed or turned into a Need to know. The newest parts and the opening had a shorter last check, with 11 fixes. Checkers read the saved sources; nobody who has been through it has read the guide yet.
- **Tables:** this guide uses some, though CLAUDE.md says none, because pay, points and permits are compared on the same points.
- **Weak points:** whether a German hospital may hire a nurse or trainee from Bangladesh who writes first; whether BMET wants clearance for an Ausbildung or an Opportunity Card; how an SSC or a BTEB diploma is rated; the waiting times in Dhaka. Pages that refused: make-it-in-germany.com, VFS, goethe.de, daad.de, Prothom Alo.
- **Police clearance** costs Tk 1,725 instead of Tk 1,500 from 21 December 2026. Changed in 12 country guides, Departure bottlenecks and the FAQ, and in Saudi Arabia's sum of costs.
- **Plans:** `plans.md` now has the work on the bot's answers.
- **Other destinations** had a short Germany part from 2024; it now points to the new guide.
- **Open:** the company check has no entry for Germany.

## 2026-12-17 · Bot: the code no longer guesses which country a message is about · agent for Abrar

- **Why:** a list of country names, matched letter by letter, picked the first one in each message and told the AI "guide chosen". "I live in Dubai, I want to go to Germany" became the UAE, and ordinary spellings such as ইটালি matched nothing. It dates from November, before the AI could see every guide.
- **Done:** when the AI answers, nothing is guessed: not for answers, greetings or file checks. The list stays only for the test mode without AI.
- **Checked by:** all 618 tests.
- **Open:** the test mode itself (a keyword search that answers when there is no AI key), and a similar word list in the company check.

## 2026-12-17 · Jobs guide: Saudi cleaning, Saudi warehouse work and the Maldives · agent for Abrar

- **Why:** the three largest groups the guide had no real part on, about 145,000 people in 2026.
- **Done:** a part on each from 60 videos transcribed in full and the country guides, with worked sums and every fact sourced. Pointers from the Saudi and Maldives guides. The bot knows the new parts exist. `passes/2026-12-17-jobs-study/ROAD.md` says how to do one road from start to finish.
- **What stands out:** Saudi warehouse and packing visas have nearly dried up (24,549 cleared in January, 530 in November; we don't know why). Saudi cleaning is steady but badly paid: even the good case takes longer than most contracts.
- **Checked by:** an independent checker for each part. They sent back 25 problems, all fixed but one small one. The worst: the Maldives part left out a worker's warning about raids; the cleaning part left out a technician who says most firms pay far less; the advice on the BMET card would have passed a supplier's visa; the bad warehouse sum used the cheapest food. They read the transcripts, not the audio.
- **Bot bug fixed:** when it opened three or more results side by side, each got its own cache mark, the request had five and the provider refused it (it allows four). The mark now goes on the last result alone; how many sections it can open hasn't changed. Shown against the real model: refused before, works after.
- **Maldives guide:** it turned pay into taka at the official rate, about a third more than workers get. It now says so.
- **Sellers:** YouTube refused 15 of the warehouse videos' descriptions, so only their transcripts were checked for signs of selling. `seller_check.py` no longer lets a refused run erase earlier results.
- **Counts:** `count_clearances.py` gives the same order every time now when two countries tie; four old quotes were updated to match.
- **Open:** what people pay for the warehouse visas; any woman, tank cleaner or garden cleaner in their own words; one Maldives video YouTube would not give us.

## 2026-12-17 · Jobs guide: last three roads, and a source for every fact · agent for Abrar

- **Why:** the jobs guide was written without fact ids, against this repo's own rule, and three of the six roads were missing.
- **Done:** new parts on house work in Saudi Arabia (women, and men on the household visa), building work in Singapore and sewing in Jordan, each with a worked sum. Every fact in the guide now has a row in `facts.csv` with the exact words. A video is a source too: `facts.py add --at 2:34` makes the fact's link open the video at that second. `build.py` shows that time beside the citation in the finished guide and the Word file, as a link. `global/jobs/register_videos.py` adds transcripts as sources; `count_clearances.py` makes the counts.
- **Corrected while sourcing:** six counts (Kuwait and Qatar drivers by month, Jordan's share of women, AC work), the number of UAE visas cancelled, Oman's farm and fishing agreement. Removed sentences nobody could source.
- **Videos can mislead.** Some people who make them sell visas. `scripts/seller_check.py` looks for signs of it in every video; a factory promoter's pay claim was taken out, and the guide warns the reader. The bot now sees *(YouTube video)* where only videos back a sentence, not *(news report)*, and has a rule: one person's word, never the normal price or the reason to pay.
- **The bot now opens the jobs guide** for any question about a job in a country. Before this it answered from the country guide alone and missed the new parts. Asked twice about a Tk 14 lakh Singapore offer, it now gives what is left each month and the years to repay, but still left out the warning about the tests.
- **Singapore guide:** it said every new building worker passes the SEC(K) first. Some are brought in untested, as the guide itself says under The channels.
- **How the new sums were made:** S$1 = Tk 97, JD 1 = Tk 170, SR 1,000 = Tk 32,000; no interest. Jordan's are the weakest: social security at 7.5% of JD 230, and small spending of JD 0 to 10, are our guesses.
- **Checked by:** two fact-checkers who had not seen the work read about 200 sentences against the saved words and sent back 27 problems, all fixed. The worst: the Saudi load-unload sum charged a yearly residence card once, so it showed a debt as payable that isn't; the Singapore part missed that tests in Bangladesh may have stopped since September 2026; the Saudi women's part left out what it really took to get two women home. Every sum was worked out again by script. The video wording itself was checked in the transcripts, not by ear.
- **Personal phone numbers** in video titles and transcripts are removed by `scripts/mask_phones.py`; run it before every commit.
- **Open:** what women pay in their own words, the 2026 price of the men's household visa, people who failed the Singapore test, and any woman speaking freely from Jordan.

## 2026-12-17 · Jobs guide: driving in Qatar, and how long until you get your money back · agent for Abrar

- **Why:** 14,400 people were cleared as drivers for Qatar in 2026, and the guide gave prices and pay without the sum that matters to a person deciding.
- **Done:** a part on driving in Qatar from six videos transcribed in full and our Qatar guide: how long the licence takes, house driver pay and work, "licence and all" packages, a rider's own costs. A part with worked examples for Qatar, Kuwait and the Saudi load-unload visa, and how to do the sum yourself.
- **How the sums were made:** QR 1 = Tk 34, SR 1 = Tk 33, KD 1 = Tk 403, as in the country guides. Our own assumptions: QR 200 a month of own spending for a house driver; KD 30 for food and phone in Kuwait and KD 20 a month while waiting; SR 600 (well) and SR 550 (badly) for food and phone in Saudi Arabia and SR 500 a month while waiting; no interest.
- **Checked by:** not yet checked independently.
- **Open:** Saudi house workers, Singapore construction and Jordan garments still to do.

## 2026-12-17 · Bot: limits on thinking, answers and messages removed · agent for Abrar

- **Why:** after the move to Haiku 5.5 a real question got an answer that stopped mid-sentence. Haiku thinks before it writes and the limit on an answer counted that: 3 of 3 tries hit 3,000 tokens. The other limits dated from when each answer was expensive.
- **Done:** no limit on how long the AI thinks or writes, anywhere but voice transcription. The 180-word rule is gone from the prompt: an answer is as long as it needs to be. People may type as much as they like (20,000 characters, to stop floods; was 500). The AI sees ten times more of the conversation word for word. An answer may take 2 minutes (was 45 seconds). All set in the code (`src/ai/models.ts`), so `LLM_MAX_OUTPUT_TOKENS`, `LLM_TIMEOUT_MS` and `CONTEXT_TOKEN_BUDGET` on a server are ignored.
- **Also fixed:** the note the bot keeps about a person was limited to 300 tokens, thinking included, and was sometimes cut off and lost.
- **Kept:** daily message and budget limits against abuse; voice notes of at most 2 minutes; guide sections split at 900 words.
- **Checked by:** tests, and the question that was cut off, asked again.

## 2026-12-17 · Bot: models chosen in the code; answers now from Haiku 5.5 · agent for Abrar

- **Why:** which model answers people is a decision to review and test, not a server setting. And Sonnet had become costly with the longer prompt.
- **Done:** `navigator-bot/src/ai/models.ts` is the only place models are chosen. `LLM_MODEL`, `LLM_SMALL_MODEL`, `LLM_FALLBACK_MODEL`, `DOC_MODEL` and `VOICE_MODEL` on a server are now ignored and can be deleted there; the key stays. Answers move from Sonnet 5.5 to Haiku 5.5.
- **Checked by:** tests. The same two real questions to both, once each: Haiku $0.020 and $0.009, Sonnet $0.403 and $0.066 (first figure uncached). Both answered sensibly. Haiku was less careful: it said house-driver visas in Kuwait are closed to Bangladeshis where the guide says that isn't confirmed, and it left out how to complain and get money back.
- **Open:** two questions are not a test. Watch Haiku on facts that the guide marks as not confirmed.

## 2026-12-17 · Jobs guide: driving in Kuwait; Kuwait guide's licence line corrected · agent for Abrar

- **Why:** 19,600 people were cleared as drivers in 2026, while Kuwait limits licences for foreigners.
- **Done:** a part on driving in Kuwait: the stop on new licences since 7 December 2026, how drivers got theirs before it, company against house drivers, what people pay. From five videos transcribed in full, the interior ministry's published conditions and news.
- **Corrected:** this morning's version said foreigners need two years, KD 600 and a degree and only government drivers are excused, as if no one else could drive. Men on driver visas did get licences through employers. The Kuwait guide said "professional drivers" are exempt; the ministry's list names only drivers of government bodies, general delegates and household workers after two years.
- **Checked by:** not yet checked independently.
- **Open:** whether new driver visas can still lead to a licence. The Kuwait guide's README and .docx are not rebuilt.

## 2026-12-17 · New shared guide: jobs abroad by what you can do; Saudi load-unload test corrected · agent for Abrar

- **Why:** people come with "this is what I can do", and the guides are organised by visa. The bot told a phone repairer the guides had nothing.
- **Done:** `global/jobs/doc.md`: for 14 kinds of work and "no trade", how many people were cleared from 1 January to 16 December 2026, where, and what stops them; doors nearly shut; dangers. From the government's clearance report, grouped by hand. The bot's prompt points to it. In the Saudi guide, the line that load-unload visas need no skill test is corrected.
- **Where:** branch `first-reply`; the study behind it is on branch `visa-chains`, `passes/2026-12-17-jobs-study/`.
- **Checked by:** an independent checker recalculated the counts (all right but one rounding) and opened the sources of the barriers named here; its corrections are in. Asked the bot the phone-repair question once before and once after.
- **Open:** a first version to try in the bot: sources are links, not fact ids, and the docs are not rebuilt (no README or .docx for it yet). The load-unload part rests on about 25 people's public accounts on YouTube and nine videos transcribed in full, not yet checked independently (two key claims were checked against the captions).

## 2026-12-17 · Bot: sees the contents of every guide at once · agent for Abrar

- **Why:** it saw only the shared guides' contents and the chosen country's, so a question across countries meant fetching contents guide by guide.
- **Done:** the contents of all guides (3,633 sections, each with its number and heading) are in the prompt. `list_guide_sections` is gone; `read_sections` is the only tool and opens up to 10 sections from any mix of guides.
- **Checked by:** asked the model one question once (a phone repairer asking where the trade is worth something): it opened three FAQ sections, 19 seconds. The prompt grew from about 34,000 to 84,000 tokens: $0.37 for that uncached answer. Cached answers are estimated to cost $0.02-0.03 more each; not measured.
- **Open:** the guides say almost nothing about which trade is wanted where and what it pays; nothing at all on phone repair. The bot also missed that Korean factories take people for electronics, because that line sits under a heading that doesn't say so ("Step 1: Check you qualify"). If cost matters, shorten the index.

## 2026-12-17 · Bot: sees every country's "In one minute" summary; shows choices to someone who doesn't know where to start · agent for Abrar

- **Why:** "I don't know where to go" got questions back. The bot only saw one country's contents at a time, so it couldn't compare countries.
- **Done:** every country guide's "In one minute" section goes into the prompt automatically (`src/ai/prompt.ts`, about 5,900 words, cached). Someone who hasn't chosen a country is shown three to five real choices with pay, real cost and the deciding condition, then asked which looks possible.
- **Checked by:** asked the model that one message once: five countries, figures from the summaries, 10 seconds, $0.15 uncached. Not run more than once.
- **Tried and dropped:** a handwritten comparison page with a test against the guides: a second copy to maintain. Giving the AI the existing keyword search back: for "cheapest country to go" it finds the UAE golden visa first, for "mobile phone repair technician job" bKash.
- **Open:** search by meaning over all guide sections. Korea's summary gives pay only in won, so the bot left it out (about Tk 2 lakh a month at the guide's own rate). It said Jordan is "only" for women; the guide says almost only.

## 2026-12-17 · Bot: graded questions removed · agent for Abrar

- **Why:** they scored answers on facts, length and staying inside the guide, and said nothing about whether an answer helps the person. Abrar judges the bot by talking to it; a new set will be built from answers he finds good.
- **Done:** `evals/` (51 questions, the grader, the comparison script, the hand-check lists), its test, the `npm run eval` command and its settings are gone. Commit `44426942` on main has them all.
- **Checked by:** lint, types and tests.
- **Open:** Angkon built these and should know before this branch is merged. Pull request #22 adds its own document tests under `evals/documents/`, which this doesn't touch.

## 2026-12-17 · Bot: may say what the facts mean for the person · agent for Abrar

- **Why:** the bot should be like someone who cares about the person. "No advice or opinions of your own" came from the rules for writing the country docs and made it list facts and step back.
- **Done:** in `prompts/system.md`, that rule is replaced: the bot compares options, says what fits the person and says when a deal looks bad, from guide facts and what they told it; the choice stays theirs. It still never recommends an agency, calls an offer safe or guesses a fact. The rule stays for the docs (CLAUDE.md).
- **Checked by:** not yet; no evals run. Abrar is trying it by hand.
- **Done, sums:** the bot may now work sums out (how long a debt takes to repay, what is left each month) from the guide's figures and the person's own, showing them. The number check accepts a number that follows from others shown in the answer (within 1%) and still sends invented ones back (`src/ai/numbers.ts`).
- **Done, opening:** someone who doesn't know where to start is asked about themselves in their own words (what they do, what they know, why they want to go), not their sex and age; then the bot gives real options before asking more.
- **Open:** an invented number can slip past the check if it happens to match a sum of others in the answer. The bot sees one country's contents at a time, so comparing countries for a person may be weak.

## 2026-12-17 · Bot: a first reply that talks about the person, not the bot · agent for Abrar

- **Why:** Abrar wrote "hello ami bidesh jaite chae" and got an introduction, all 21 countries, a warning about paying, a numbered form and a privacy paragraph. It read as robotic and off-putting.
- **Done:** the first reply responds to what the person said and asks one question. It no longer introduces itself, lists countries or warns about money nobody mentioned; it says it is BRAC's AI assistant when asked. For broad questions it asks one thing at a time instead of a numbered list of three (`prompts/system.md`). The fixed welcome ("hi", `/start`) is two sentences.
- **Done, privacy:** the privacy paragraph is no longer added to a new person's first answer. `help` says what is remembered and how to erase it, with the link; the web page now links to `/privacy` next to "Delete my data".
- **Checked by:** lint, types and all tests pass. The new prompt has not been run through the evals; Abrar is trying it by hand.
- **Open:** whether people on WhatsApp and Telegram need to be told about privacy before a public launch, since they now see it only in `help`. How long chats are kept (90 days; on the web a session lasts 24 hours): Abrar wants them kept like WhatsApp.

## 2026-12-16 · Bot: five fixes from an end-to-end Italy test; a check for foreign work permits · agent for Angkon-Dutta-Joy

- **Why:** Angkon asked if the bot is really useful to someone who knows nothing and wants to work in Italy. A 14-message test on a local copy, with eight of the same questions put to Gemini and GPT with web search, showed it is more exact on Bangladesh costs and steps, but weaker when the person must decide about a dalal.
- **Done, document check:** a new document type, a work permit issued abroad (Italy's nulla osta was called a "BMET permission letter"). For Italy it checks the validity (more than 6 months is a red flag), the age, and the L/N code brokers sell, and says how to have it checked; the rules and their fact ids are in `src/verify/catalog.ts` (`rules.workPermit`), so other countries can be added.
- **Done, answer rules (`prompts/system.md`):** says not to pay until checked when someone asks whether to pay (whether to go stays their choice); asks for a photo of a paper and offers the company check; writes "as of" dates as তথ্য অনুযায়ী, not পর্যন্ত, and uses the date the status was checked; looks again before saying the guide has nothing; names every open work route for someone who would take any job; month names in Bangla.
- **Checked:** 618 tests pass on main plus these changes (4 new). The Italy questions were asked again after the fixes, and Saudi cost, PKB loan, Malaysia and Qatar questions once each. Each was asked once, so wording will vary; the full eval was not run. The test paper was made up.
- **Open:** replies are still often over the 180-word limit. The company-check text for Italy still mentions a BMET permission letter, which a worker with their own visa may not have. Missing from the Italy guide: living costs, how to find an employer, how to join the Article 23 courses, the flight price.

## 2026-12-14 · Bot evals: ten questions to check the bot by hand; cheaper models tried · agent for Angkon-Dutta-Joy

- **Done:** `navigator-bot/evals/manual-check-10.md`: ten questions (Bangla, Banglish, English) to send to the live bot, each with what a right answer must say, may add and must not say, taken from `evals/questions.csv` (checked against the guides on 4 Dec).
- **Tried and dropped:** cheaper answer models on the 15 quick questions, judged by GPT-6.1 Terra (14 Dec, about $3.20 in all). Must-know points covered: Sonnet 73%, Muse Spark 1.3 33%, DeepSeek V4 Pro 33% (and only 7% faithful to the guide). A prompt tuned for Muse lifted it on those 15 questions but not on 15 unseen ones (33% both ways, Sonnet 47%), so the experiment was deleted. Measured Sonnet's cost per answer (about $0.037): 45% writing instructions and opened sections to the cache, 33% the answer, 12% reading the cached instructions, 10% other input; caching already works. Corrected 16 Dec: the guide sections it opens (about 6 per answer) are about 29% of the cost, not 45%.
- **Open:** opening fewer sections (about 10% cheaper for 4 instead of 6; corrected 16 Dec) and a cheap-model-for-simple-questions mix are untested.

## 2026-12-14 · Web chat: retry the bot check once before showing "couldn't confirm you're human" · agent for Angkon-Dutta-Joy

- **Why:** on a phone, Angkon's first voice message got "আপনি মানুষ কি না নিশ্চিত করা যায়নি" and the next one worked: the Cloudflare bot check (Turnstile) failed once, and the page gave up on the first failure.
- **Done:** when a new chat session starts, the page now tries the check twice (a fresh check after a failed one, or after the server refuses the token) before showing the message. The server logs Cloudflare's reason code when a check fails (like `timeout-or-duplicate`; nothing personal), so the cause can be read in Render's logs.
- **Checked:** 3 new tests of the server's check (accepted, refused or another site's token, Cloudflare unreachable); 614 tests pass. The page's retry isn't tested in a browser here: the local copy has no Turnstile key.
- **Open:** read the reason codes in Render's logs after a few days; if the check keeps failing, a longer wait or a different mode may be needed.

## 2026-12-14 · Web chat: the 🎤 button could never use the microphone · agent for Angkon-Dutta-Joy

- **Why:** Angkon reported voice messages didn't record on the live site even after allowing the microphone.
- **Done:** the server's security header told browsers that no page on the site may use the microphone (`Permissions-Policy: microphone=()`), so the browser refused whatever the person chose. It now allows the site itself (`microphone=(self)`); camera and location stay off. The page's message when the microphone fails now says why: blocked (how to turn it back on), no microphone, or something else.
- **Checked:** on the live site, the browser reported the microphone as not allowed for the page; on a local copy with the change, allowed. A test checks the header. 611 tests pass; lint clean.
- **Open:** a real recording on a phone after deploy (the test browser here can't use a microphone).

## 2026-12-14 · Web chat: voice messages, "Listen", follow-up choices as buttons; English choice labels · agent for Angkon-Dutta-Joy

- **Why:** the rest of the website work (batch 2) and the web's missing choice buttons. Angkon said on 14 Dec to keep Gemini for voice if it works well, so web voice uses the same transcriber as WhatsApp (Gemini 3.5 Flash-Lite).
- **Done:**
  - 🎤 in the message box (shown when voice notes are on): records up to 2 minutes; Ogg/Opus goes as is, anything else (Chrome and most phones record WebM, Safari MP4) is turned into 16 kHz mono WAV in the page (about 32 KB a second, under the 5 MB voice limit). It travels inside the chat message like a photo; the server takes a web audio part as a voice note (`webFiles`, `toIncoming`), so the WhatsApp voice flow answers it with "🎤 I heard: …". `/api/config` gives `voice_max_seconds`; the chat body limit is the larger of the document and voice limits.
  - "Listen" under each answer reads it aloud with the phone's own text-to-speech, without the source line, one answer at a time; hidden when the phone has no voice for the page's language.
  - The answer's follow-up choices are buttons on the web too, read by the same `followUpChoices` as WhatsApp (imported into the page); a tap sends the digit, and only the latest answer keeps them. The privacy notice after a first answer no longer hides them.
  - `followUpChoices` reads English answers properly (for WhatsApp too, since English answers are new): a full stop ends a choice, and "to see / to learn" tie a digit to its words. "Reply **1** to see the legal fees…" was labelled "to see the legal" for both buttons; now "1. legal fees step", "2. how to check an".
- **Checked by:** tsc, biome, 610 tests (new: a web WAV part becomes a voice note; `voice_max_seconds` off in test mode; English labels). Local copy in the browser pane (temporary database, real AI, about $0.10): a 3.6 s clip spoken by Windows text-to-speech fed to the page in place of the microphone; Chromium recorded WebM, the page made WAV, the bot wrote it down word for word ("How much does it cost to go to Malaysia for work?") and answered; a first answer with the privacy notice showed its choice buttons; tapping the first sent "1" and got the right follow-up, and the old buttons went; "Listen" showed on an English answer and was hidden on Bangla ones (this computer has no Bangla voice).
- **Also researched (no change):** OpenRouter's Auto router. Not for answers: its pool favours the cheap models that failed our 12 Dec evals, a model switch loses our Anthropic prompt cache, our provider order turns its sticky routing off, it adds about 0.65 s, and nothing is published on its Bangla. Suggested instead: a `models` fallback list and "ZDR only" in the OpenRouter privacy settings.
- **Fixed after the push:** the Docker image's web stage copies only the bot files the page imports, and `buttons.ts` was missing, so CI's image build failed and Render kept the old version. The Dockerfile now copies it; checked by rebuilding the page from only the files that stage copies (fails without the line, builds with it).
- **Open:** not yet tried on a real phone or with real Bangla speech; Safari's MP4 path is untested.

## 2026-12-13 · Bot: answers in English when the person asks for it · agent for Angkon-Dutta-Joy

- **Why:** the bot answered only in Bangla, even to someone who asked for English. Decision (Angkon, 13 Dec): Bangla by default; English only when the person asks.
- **Done:**
  - `src/conversation/language.ts` hears a request for English or Bangla in English, Banglish and Bangla ("English please", "reply in English", "can you speak English?", "english e bolen", "ইংরেজিতে বলুন", "বাংলায় বলুন", "Bangla") and leaves questions about English alone ("do I need an English test?", "ইংরেজি বলতে পারি না…"). A bare request gets a one-line confirmation without an AI call; a request inside a question is answered in the new language.
  - The choice is kept per person in a new column, `users.reply_lang` (migration `drizzle/0004_reply_lang.sql`, applied at start-up), until they ask for Bangla, reset or delete their data. While it is English: the AI gets "Reply language: English" in the conversation part of the prompt (the cached fixed part stays the same for everyone), the source line reads "Source: BRAC Saudi Arabia guide › …", "(news report)" stays in English, and every fixed text (help, privacy, checks) is in English.
  - `prompts/system.md`: the Language rule allows that one exception. Help texts mention **English** / **Bangla**.
  - Website: the English/বাংলা button also switches the answers (`POST /api/lang`), sent when it changes and again after "New chat" or "Delete my data".
  - Evals: questions are now asked as the bot would get them (Bangla unless the question asks for English); before, every question in Latin letters, Banglish included, was marked English, which made no difference until now.
- **Checked by:** tsc, biome, 608 tests (new: 27 request and non-request messages; English kept across messages and Bangla restored; a question with "English please" answered in English; English source line; "(news report)" kept; the prompt line only when asked; `/api/lang` accepted, refused and without a session). Local copy in the browser pane (temporary database, real AI, about $0.15): "English please" → the English confirmation; "saudi jete koto taka lage?" → an English answer with an English source line and "(news report)" markers; the page set to English then "New chat" → "qatar jete ki ki lage?" answered in English; the page back to Bangla → the next answer in Bangla. Found and fixed during that test: the language button did nothing after a page reload.
- **Open:** the eval has no English-request questions yet; English answers are not judged.

## 2026-12-13 · Web chat: photo and PDF upload, company and visa check buttons, share to WhatsApp, 👍/👎 · agent for Angkon-Dutta-Joy

- **Why:** the website had no file upload, no way into the company and visa checks, and no rating or sharing. A research pass over open-source chat UIs (Vercel's chatbot, Open WebUI, LibreChat) and migrant-worker products (Just Good Work, Shuvayatra, Golden Dreams, Jugalbandi) picked these as the most useful for low effort; voice input and read-aloud are left for a second batch.
- **Done:**
  - `web/`: a "Check before you pay" section in the sidebar and on the welcome screen (company check, visa check, send a photo of a paper); a 📎 button that takes a photo or PDF, redraws a photo at most 1600 px as JPEG to save data, shows a chip with a thumbnail, the name, "read to check it, never stored" and ✕, and gives plain errors for a wrong type or a file over the limit; "Send on WhatsApp" under each answer; 👍/👎 on the latest factual answer.
  - Server: a web message's file part (a data URL) is read in memory as the attachment, so the WhatsApp document check answers it unchanged (`webFiles` in `src/channels/handler.ts`); `/api/chat` takes up to `DOC_MAX_MB` when document reading is on; `/api/config` says the limit; `POST /api/rate` stores 👍/👎 for the session's latest answer; the page's CSP allows `blob:` images for the thumbnail. No file or photo is stored.
- **Checked by:** tsc, biome on the changed files, 599 tests (new: web file parts read and others ignored, `/api/rate` accepted, refused and without a session, `file_max_bytes` off). A local copy (in-memory database, web channel only, real OpenRouter key) in the browser pane: the company-check button started the check; a 3000×2000 test job-offer image was shrunk, sent and read, with the cash demand and fee flagged and the employer looked up in Singapore's register; a factual answer got 👍/👎 and the tap was thanked; share opened wa.me with the answer and the page address; a text file and an 11 MB PDF got their errors; the chip fits a 375 px phone screen. About $0.10 of AI.
- **Open:** a live check after deploy. Batch 2: voice input (recorded in the page, sent to the transcriber WhatsApp uses) and read-aloud. Web answers still show follow-up choices as "write 1 / 2" text, with no buttons.

## 2026-12-13 · Bot: "help" with examples and a three-button menu; company check takes a name typed at the number question · agent for Angkon-Dutta-Joy

- **Why:** a live chat test of 26 messages on WhatsApp (`navigator-bot/evals/live-chat-2026-12-13.md`). Answers were right, but asked "what can you do?" the bot said it can't check visas (the prompt line predated the checks), nothing told people what to type, and the company check refused "Keppel Shipyard" typed at the number question.
- **Done:** a fixed, free `help` command (help, menu, examples, সাহায্য, মেনু, উদাহরণ, /help) with examples in Bangla and English that lists only what is switched on and ends with the 16135 urgent-help line, since someone in trouble may type just "সাহায্য". The greeting and welcome point to it. On WhatsApp and Telegram, the greeting and help carry three buttons (কোম্পানি যাচাই, ভিসা যাচাই, উদাহরণ দেখুন); a tap is handled as if the words were typed. Telegram's command menu gains /help. `prompts/system.md` line 13 now says the two checks exist and how to start them. The company check searches a name sent at the number question when it looks like a name (Latin script, every word capitalised or a legal-form word such as Ltd or Sdn Bhd). Its number question no longer nests brackets, and its country list ends with "।" in Bangla. No guide fact changed.
- **Checked by:** tsc, biome on the changed files, 596 tests (new: the menu card, the help text per switch, help and greeting buttons and none on the web, menu taps, a name at the number step searched and "hello there" not).
- **Open:** the live check after deploy. The other problems in the test file: long answers (145 to 190 words), mixed date formats, 12 to 20 seconds per answer, and whether English questions should get English answers.

## 2026-12-13 · Employer check health run: one more try after a pause for a busy register · agent for Angkon-Dutta-Joy

- **Why:** the daily "Employer check health" run on GitHub failed on 13 Dec (run 49124096044, issue #20). Brunei's register (bn-ocp) answered HTTP 429, too many requests, to GitHub's server, and the immediate retry in `src/verify/core/http.ts` was refused too. The same check passed from Dhaka. The bot's code and its "Bot checks" runs were not affected: all three pushes of the day passed.
- **Done:** `npm run verify:health` (`navigator-bot/src/verify/cli.ts`) now tries a register again after 30 seconds when the result is "source unavailable" (429, 5xx, timeout), and marks the line "(tried again after a pause)". A changed page or a missing company still fails at once. The bot's own checks are unchanged: a person is waiting there.
- **Checked by:** tsc and biome; a local run: 12 registers OK, Jordan (jo-ccd) timed out from Dhaka twice, 30 seconds apart, and was reported FAIL as it should be (it answered GitHub's server the same morning).
- **Open:** issue #20 stays open until a run passes. If Jordan or Brunei keep failing, give them a `notFromGitHub` note as Maldives has.

## 2026-12-13 · Bot: WhatsApp and Telegram buttons (follow-up choices, "was this useful?") and a weekly review query · agent for Angkon-Dutta-Joy

- **Done**, in `navigator-bot/`. No guide fact and no prompt text changed.
  - **Follow-up choice buttons:** when an answer ends with numbered choices ("…জানতে **1** লিখুন, …**2**"), a short second message carries them as buttons ("1. মেডিকেল"). A tap is answered exactly as if the digit had been typed, through the inbox like any message (`src/conversation/buttons.ts`, `src/channels/handler.ts`).
  - **"এই উত্তর কি কাজে লেগেছে?" (yes / no):** asked under a person's first factual answer (one with a source line), then one in every `FEEDBACK_EVERY` (default 3; 0 = off). Not shown with choice buttons, on the web chat or in test mode.
    - A tap is stored in a new `feedback` table, one row per answer, and only for the person whose answer it is.
    - Each rating is deleted with the answer it rates (90 days, or "delete my data").
    - After "no", the bot asks what was missing or wrong.
  - **Database:** migration `drizzle/0003_feedback.sql` adds the table only; nothing existing changes. It runs by itself at start-up.
  - **Privacy notice** (`docs/PRIVACY.md`, `web/privacy.html`) now lists the ratings.
  - **Weekly review** (`docs/feedback-review.sql`), four queries to paste into Neon:
    - the week's numbers;
    - every "no", with the question and what the person wrote next;
    - 10 random answers;
    - questions asked by more than one person.
- **Checked by:** 588 tests (13 new); tsc; biome on the changed files. The four review queries were run against a test database with sample ratings. Labels were checked on real answer endings from the eval, all within WhatsApp's 20 characters. Telegram's encoded button data is 38 bytes at most, within its 64. Not yet tried on a real phone.
- **Tried and dropped (same day):** a prompt rule asking problem answers (not paid, passport kept, permit expired) to keep the law and its penalty, time limits, complaint ways and each option's condition.
  - On the 12 problem questions, points kept stayed at 67% (earlier runs: 61-69%); critical points were 7 of 12 (earlier: 4-8).
  - The rule was reverted.
  - These questions miss points because 4-5 required points don't fit in 180 words, not because the bot ignores them. Real users' ratings will show whether longer answers are needed.
  - Also found: Banglish questions open the right sections; their low pass rate comes from being mostly problem questions.
- **Live test** (13 Dec, after deploy, signed test webhooks from the test number):
  - a question got an answer with choices, stored with its turn;
  - a tap on "1" was answered as the typed digit (the medical step);
  - a "no" tap was stored in `feedback`, and a tap on someone else's answer was refused.
  - One live answer wrote its choices as "**1** লিখলে মেডিকেল", which gave wrong labels. The parser now also reads choices named after the digit, in brackets, or before "তা", and shows the digit alone when nothing names a choice.
  - Over the 398 answers from the day's eval runs, 147 offered choices, and no label is a stray word any more.
  - The test left one "no" rating on a test answer in the live table; it goes with that answer after 90 days.
- **Open:** how the buttons look on the test phone (checked by the user); the first weekly review once ratings come in.

## 2026-12-12 · Bot answer quality: fairer eval, news markers, code-built source line, zero-retention routes, model tests · agent for Angkon-Dutta-Joy

- **Done**, in `navigator-bot/`. No guide fact was changed.
  1. **Eval made trustworthy** (`evals/`):
     - An answer that fails to come back is asked once more, then counted as an error, not a fail.
     - The judge accepts short acronym glosses, the privacy notes and "(খবর অনুযায়ী)" after a claim.
     - The source line no longer counts toward the 180 words or the Bangla share.
     - New `critical` column: 1-2 points per question that may never be missing or deferred. The judge reports critical and points stated.
     - Six dense rows trimmed (detail dropped, no new facts). Q39 reworded, since the bot rightly asked first. All recorded in `questions-audit-2026-12-04.md`.
     - 10 new questions (N01-N10): 6 Banglish, 4 red-team. Every point has a guide line number; drafted by an agent, spot-checked.
     - Result files are now named to the second, after two runs overwrote each other.
     - `evals/compare.ts` compares runs per check and per question; `--quick` runs a fixed 15.
  2. **News marker**: the prompt now says to keep "(news report)" after every claim that carries it. The bot already shows it as (খবর অনুযায়ী); the old prompt said never to copy it, and news claims stated as fact were the main failure.
  3. **Source line built by code** (`src/ai/source-line.ts`): the model writes "সূত্র: [ids]" and the bot names the guide in Bangla and the heading path. Ids it never opened are dropped.
  4. **Contents list**: a heading with no text of its own (314 of them, such as a visa's H2) is now shown as a label above its sections. Reading a short lead-in section lists its subsections.
  5. **Safeguards** (`src/ai/answerer.ts`):
     - The last allowed step must write a reply.
     - Numbers the person wrote themselves pass the number check.
     - A reply cut off at the output cap is asked for again, shorter. The default cap is now 3,000 tokens: at 1,500, Bangla answers were cut mid-sentence and lost their source line.
  6. **Zero data retention**: OpenRouter `zdr: true` (Google Vertex and Amazon Bedrock for Claude). Those routes ignore the automatic cache, so explicit 5-minute cache points were added on the conversation part and on the newest message in each tool step. Checked live: 40k tokens read from cache, about $0.037 an answer.
  7. Optional `LLM_REASONING_TOKENS` thinking budget, off by default.
- **Results** (51 questions, Sonnet 5.5, Opus 5.5 judge):
  - Pass rate: baseline 11 and 12. After the changes 16 and 15, from two runs on two slightly different versions.
  - Critical points: 66% → 73-76%. Faithful: about 50% → 63-65%.
  - Cost per answer before the cache fix: $0.042 against $0.034. The cache fix brings it back to about $0.037 (two answers checked, not a full run).
- **Models** (same eval, zero-retention routes, one run each):
  - Haiku 5.5: 5/51, $0.003.
  - GPT-6 Luna: 3/51, $0.0015.
  - GPT-6.1 Terra: 3/51, $0.012; most faithful (94%) but leaves out key points.
  - So Sonnet stays for answers.
  - Screenshot reader: on a blurry Bahrain list Terra read all four rows right, Haiku misread every date and Sonnet one. DOC_MODEL=openai/gpt-6.1-terra is recommended (about $0.008 a check).
- **Checked by:** 575 tests (16 new), tsc, biome on the changed files; eval runs as above. About $34.50 of the $35 eval budget spent.
- **Tried and dropped:**
  - Opening a short section's subsections automatically: answers read up to 17 sections, cost 31% more and passed no more often.
  - A 120-160 word target: overruns fell from 13 to 4, but critical points fell to 61% and the pass rate to 12.
- **Open:**
  - The final version (subsection list, cache points, no word target) has no full eval run of its own; the budget ran out.
  - About 1 in 4 answers still runs a little over 180 words.
  - Voice still uses Gemini 3.5 Flash Lite: zero retention by OpenRouter's list, but Google keeps data for safety checks. Voxtral and Whisper are untested on Bangla dialects.
  - Deployed on the user's yes (13 Dec): pushed to main, and DOC_MODEL=openai/gpt-6.1-terra set on Render.

## 2026-12-12 · Screenshot company checks: the seven fixes from the WhatsApp tests · agent for Angkon-Dutta-Joy

- **Done** (at the user's "fix and deploy"), in `navigator-bot/`:
  1. A list of results is no longer judged by its first row (`chooseCompany` in `src/docs/assess.ts`). Rows with the number asked about count (a branch counts: "11700-3" for "11700"), then rows with the name (same, then close). One company left, or rows that are one record (same number, status and name, as Mauritius showed C934 twice): it is judged. Several different ones: the bot lists up to six (name, number, status, a passed expiry date), judges none, and asks for the exact name and number from the papers. None match: it says none of the N companies is the one asked about. The UAE keeps its strict rule (only the same name picks a row) and its red flag for a number listed only under other names.
  2. Screenshot countries with no number format (Italy, Mauritius, Oman, Bahrain, Laos, Russia, Malaysia): the bot asks for the company's name and keeps the next short reply as the name, once, within 30 minutes ("ok", "thanks", greetings, numbers, questions and new checks are not taken) (`src/conversation/check-flow.ts`).
  3. Status words: the reader now counts Registrata, Existing, In force, ساري and Действующая организация as active, reads translated pages (Google Translate) the same way, reports an end date (Russia) as closed, and keeps every row of a list separately (`src/docs/reader.ts`). A fixed word list backs it when the model says "unknown" (EXISTING came back unknown on the live bot). Russia (`activeWithoutStatus` in the catalogue): no status word and no end date counts as active.
  4. A passed expiry date shows in the row list; for a single chosen row the existing expiry check applies.
  5. Catalogue (`src/verify/catalog.ts`): Malaysia's good result says EXISTING, Oman's says نشط with an expiry not passed; Korea warns Hometax may not answer from Bangladesh; Laos puts eBRS first and says NED may not open.
  6. The Bangla eps.go.kr link no longer takes in "-এ".
  7. Typos start a check: heck, chek, chk, cheak, chack, chec, verfy, varify; and "check compny" and the like.
- **Checked by:** 7 new tests built from the 12 Dec screenshots (Italy, Bahrain, Mauritius, a name on no row, EXISTING and translated "active", Russia, and the Italy chat with the name question and a typo). All 560 tests pass; types and lint clean. Not yet retested on WhatsApp.
- **Live test, same night (agent, through the WhatsApp API: signed test messages and an uploaded screenshot):** the typo "heck company italy" started the check and the name was noted; a Sijilat screenshot of CR 11700 (branches -1 BEYON to -5) listed the four Batelco branches, left BEYON out and judged none. It showed three more bugs, fixed in a second commit: the Bangla reply had the English word "expired"; a register number typed after a list ("11700-3") was ignored in countries with no number format (now kept, not a Bangladeshi phone number); the reply asked for the name again when it had one.
- **After the second fix, live:** "11700-3" typed after the list was noted on the live bot; the two screenshots after it hit the test phone's daily limit of 10 document checks (`GUARD_CHECKS_PER_DAY`, resets at midnight Dhaka). The same sharp screenshot run locally through the bot's reader (Haiku 5.5) and judging code: with "Batelco" it lists branches -2, -3, -4 and judges none; with "11700-3" it picks that branch: active, same company. Dates read right on the sharp screenshot. Risk stays medium there only because a cropped desktop screenshot shows no web address.
- **Open:** Mauritius (onlinesearch.mns.global showed only a blank page in the agent's browser), Malaysia (reCAPTCHA: the person solves it) and a Google-translated page still need the person's own retest on WhatsApp, after the daily limit resets.

## 2026-12-12 · Screenshot company checks tested on WhatsApp: eight countries · agent for Angkon-Dutta-Joy

- **Done:** the user ran the eight screenshot countries on WhatsApp from Dhaka (Malaysia, South Korea, Russia, Italy, Mauritius, Oman, Bahrain, Laos), solving any CAPTCHA themselves; the agent guided each step and read the replies. An agent attempt through Claude in Chrome was stopped by the user: its wide desktop screenshot of SSM was twice "not readable" on the live bot, though the same image read right locally with Sonnet 5.5 and Haiku 5.5; a phone screenshot of the same result read right.
- **Results** (per country in `company-verification/hard-countries.md`): every screenshot was read and the official site recognised. Registers that don't answer from Bangladesh: Hometax (Korea; search never returns) and NED (Laos; eBRS works). Status words seen: EXISTING (SSM), LIVE (Mauritius), نشط (Oman), ACTIVE / DELETED WITH PAYMENT (Bahrain), Active (Laos), Registrata (Italy); Russia's list prints none.
- **Bugs found, not yet fixed (code and deploy wait for the user's yes):**
  1. A result list with several companies: the bot judges the first row and says nothing about the rest (`chooseCompany` in `navigator-bot/src/docs/assess.ts` returns `pool[0]` when no company was given). Wrong company named in Italy, Mauritius and Bahrain; in Bahrain a deleted branch (11700-2) made an active company "high risk". Bahrain needs branch numbers matched (11700-2, -3, -4).
  2. Countries whose steps don't ask for a number (Italy, Mauritius, Oman, Bahrain, Laos, Russia, Malaysia) never ask for the company's name, so a typed name goes to the guide answerer and there is nothing to compare the screenshot with.
  3. Active status words not counted as active: EXISTING (Malaysia); Russia's "no closing date shown". Both gave medium risk for active companies. The catalogue still says "we haven't seen the status words" for Malaysia and Oman.
  4. An "active" row with a licence expiry date already past (Oman) is not flagged.
  5. Hometax (Korea) and NED (Laos) don't answer from Bangladesh; the steps should say so (and put eBRS first for Laos).
  6. The eps.go.kr link in the Korea steps takes in the Bangla "-এ" and breaks.
  7. A typo ("heck company oman") went to the guide answerer, which said no Oman register link exists.
- **Decided:** the screenshot check must also work on pages translated by Google Translate (tested on Oman: translated "active" and the original نشط both read right).
- **Where:** `company-verification/hard-countries.md`, `paid-access-plan.md`. No bot code changed.
- **Checked by:** the bot's replies as pasted by the user, against the user's screenshots; the Malaysia reading reproduced locally with the bot's reader.
- **Open:** fixes 1–7.

## 2026-12-12 · Dubai Pulse tested from the live bot's server · agent for Angkon-Dutta-Joy

- **Done:** at the user's request, a temporary route `GET /debug/dubai-pulse` (`navigator-bot/src/web/probe-dubai.ts`) fetches five fixed public URLs (Dubai Pulse home, its trade-licence dataset page, its Dubai Economy and Tourism page, its API host, and Data.Dubai) from the bot's own server and reports status, time, title and licence links. Nothing from the request is fetched; the result is cached for a minute. To be removed right after the test.
- **Result:** the Dubai Pulse website (www.dubaipulse.gov.ae) does not connect from our server either (timeout, three pages); it seems to open only from inside the UAE. Its API server (api.dubaipulse.gov.ae) answers both our server and Dhaka, and asks for a key (HTTP 401 for the licence dataset). Data.Dubai rejects our server as well as Bangladesh. So the route needs an API key, requested on a website that opens only from the UAE.
- **Removed:** the route and its tests were taken out right after the test and redeployed; `server.ts` is back as before.
- **Where:** `company-verification/paid-access-plan.md`, `paid-access-sources.md`, `hard-countries.md`, `captcha-inventory.md`.
- **Checked by:** 3 tests while the route existed (556 passed); after removal 553 pass, typecheck and lint clean.
- **Open:** someone in the UAE to open Dubai Pulse's request page, or a support email for it.
- **Also:** the UK and Japan lines in `paid-access-plan.md` no longer say "not yet tried on WhatsApp" (tried 11 Dec).

## 2026-12-11 · Employer check tested through the live chat: Japan, UK, Maldives · agent for Angkon-Dutta-Joy

- **Done:** the plan's "Now" step. Japan, the UK and the Maldives were run through the live bot on Render, on the WhatsApp channel: each message was sent to the server's webhook as WhatsApp sends it, signed with the app secret, from the test number, so the full live path ran (signature check, chat flow, register search, reply written). Results, read from the bot's database (read-only):
  - Japan: "check company japan" → 5010001008846 kept at the number question (not masked as an ID) → "skip" → MUFG Bank, Ltd., active; logged `jp-nta@1:match`.
  - UK: "check company uk" → name asked straight away → BRAC Saajan Exchange Limited: Worker (A rating), Birmingham; logged `gb-sponsors@1:match`. The sponsor list on the server is dated 2026-12-07 (loaded 8 Dec).
  - Maldives: C-0024/1988 → DHIVEHI RAAJJEYGE GULHUN Plc, Registered; logged `mv-mbr@1:match`. So the register answers the bot's server; only GitHub's computers (the daily health check) are refused. The Maldives check stays on, and draft 3 goes as drafted.
  - Replies use WhatsApp bold (the adapter turns `**` into `*`).
- **Dubai Pulse:** still not reached. dubaipulse.gov.ae times out from Dhaka (again on 11 Dec) and from Firecrawl; Data.Dubai rejects Bangladesh. The test from our server needs a small temporary check in the bot and a deploy (Render's free plan has no shell); not done.
- **Where:** `company-verification/hard-countries.md`, `paid-access-plan.md`. No bot code changed.
- **Checked by:** each reply and `verify_log` row read back from the database.
- **Replies not delivered:** none of the replies reached the test phone, and a real "hi" from the phone at 23:53 got an answer in the database but none on WhatsApp. A message sent at once with the WhatsApp access token on the PC (a system-user token, valid to 2027) did arrive. So the live server's WhatsApp sending was failing because of the token set on Render. The user replaced WHATSAPP_ACCESS_TOKEN on Render with the PC's system-user token; the three tests were run again at 23:57–23:59, all three found again, and the replies reached the test phone (the user pasted them back), bold and "searching…" notes included.
- **Lesson:** WhatsApp delivers ordinary replies only within 24 hours of the person's last real message, so a test sent straight to the webhook reaches the phone only after the phone has written to the bot that day.
- **Open:** the Dubai Pulse server test (needs a deploy); the eight untested screenshot countries and voice notes (need OpenRouter credit).

## 2026-12-09 · Status picture and plan PDF checked blind again · agent for Angkon-Dutta-Joy

- **Done:** two more blind checkers (PDF v4; status picture against code, LOG and the PDF). No wrong figure, count, date, contact or draft number. Fixed in both: the old-CR extra is "up to USD 736" (only if every check needs an old number); the Maldives register refuses the US-based computers that run our daily health check and still answers from Dhaka (the team's own tests aren't refused). PDF: Week 1 says drafts 2 and 6 are updated before sending; the Russia/Belarus row gives each its own step; "USD" added to Malaysia's flagged-case cost. Picture: the UAE screenshot check is one page (Invest in Dubai licence search); the Jordan footnote no longer says its data leaves out closed firms (only sole traders); the name-search footnote says "where the register allows it"; the Saudi row says "first 90 days" and carries the CR caveat; NEW tags on Belarus, Fiji and Russia (reworded today); Congo marked outside the top 20; the voice limits said plainly; the Maldives test written like the others. PDF still 5 pages.
- **Where:** `company-verification/paid-access-plan.md` (Week 1 legal review now includes OpenAPI, as decision 6 already did). The PDF (v5) and picture (v3) are outside the repo.
- **Checked by:** every amount, address, phone and percentage in both re-matched to the plan files by script; both rendered and looked at.
- **Open:** management's seven decisions; a decision date and a named contact.

## 2026-12-08 · Status picture and plan PDF checked blind together · agent for Angkon-Dutta-Joy

- **Done:** two blind checkers read the status picture (against code and sources) and the plan PDF next to it. No wrong figure in either. Fixed: Iraq moved from "needs permission" to "nothing to buy" (no usable register) in the plan, its sources line and the PDF, so the top 15 are now 5 automatic, 4 paid, 3 permission, 3 nothing to buy; the UAE classed as "Permission" (Dubai Pulse) in the picture, as in the plan (picture counts now 13 / 8 / 5 / 1 / 3); Fiji worded the same in both (the government's approval, asked through the Registrar; address still to find); Belarus marked "management to confirm"; Russia's step includes the tax service's OK in both; "draft" used in both; OpenAPI a "reseller" in both; Oman (data-sharing agreement) and Bahrain (permission) split; the picture's footnote on the 6 Dec test says API only (it was not a chat test); the BMET line says the bot tells people to compare their letter, not that it checks it; the voice credit line says the live server's key is still to check; screenshot colours explained; terms explained (Wathq, SSM, MNS, Sijilat, Hometax, NTA). The PDF's payment and health-check rules reworded to match the plan; BDT 5.83 lakh added next to USD 4,665. PDF still 5 pages.
- **Where:** `company-verification/paid-access-plan.md` (priority line), `paid-access-sources.md` (top-15 status line). The PDF and picture are outside the repo.
- **Checked by:** every amount, address, phone and percentage in both re-matched to the plan files by script (the picture's USD 0.18 and 0.50 come from the voice entry in this log); both rendered and looked at.
- **Open:** management's seven decisions; a decision date and a named contact.

## 2026-12-08 · Permission plan PDF (v2) checked blind a third time · agent for Angkon-Dutta-Joy

- **Done:** two new blind checkers read v2 (facts and numbers against plan, sources and code; a cold read as a manager). No wrong figure, rank, address or cross-reference. Fixed in the PDF: Wathq accounts need a Saudi ID or Iqama (not only an ID); prepaid is bought unless Wathq confirms Basic first; the Basic year's possible old-CR extra (USD 736) shown on page 1; the Saudi money is not spent if no Saudi account is possible; USD 1,092 marked "a year"; the Russian bulk file named as the tax service's; Oman "no price known" (only Bahrain is free once allowed); AI training barred "without Infomina's permission"; the Korean partner only later and only on the data office's yes, with management named for it; the pay-after-permission rule notes that MNS and SSM Search are built after payment; first-year totals (USD 12,485 prepaid, 4,665 Basic) added to the budget; terms explained (UK sponsor list, mainland Dubai, health check); one name each for Legal, the team and our server; "outside the top 20" explained; the timeline heading no longer says "after approval". Still 5 pages.
- **Where:** `company-verification/paid-access-plan.md` (decision 1: Saudi money not spent without an account). The PDF is outside the repo.
- **Checked by:** every amount, address, phone and percentage re-matched to the plan files by script (none missing); pages rendered and looked at. A checker's doubt on the 86% unused Saudi credit was checked: 1 − 1,500 ÷ 10,500 is right (VAT is on the price, not the credit).
- **Open:** management's seven decisions; a decision date and a named contact, which only BRAC can give.

## 2026-12-08 · Permission plan PDF checked blind again, clarity and coverage fixes · agent for Angkon-Dutta-Joy

- **Done:** three blind checkers read the top-15 PDF (numbers, facts against plan and code, a cold read as a manager). None found a wrong figure, rank or address. Fixed in the PDF: the ask reads "up to USD 3,285", and Basic is bought instead if Wathq confirms it (USD 2,058 a year); Malaysia marked optional; Wathq, MNS, BMET and MyData SSM explained where first used; "permission only" countries no longer read as free; Legal reviews every source BRAC signs for or pays (OpenAPI and the Saudi partner agreement added); draft 7 to be updated first; Malaysia's approvals split correctly (Infomina alone gives permission to show results; personal licence, no AI training); Korea's data office is phoned (no email known); the NTA ID waits for a Japanese reader; Laos's real reason (state agencies only); Qatar's address is a feedback inbox; the rules carry the plan's terms-review, "ready to switch on" and health-check lines and now sit after the top-15 steps; UK, Japan, Korea, Oman and Bahrain marked outside the top 20; RUB and ZAR rates added; the timeline no longer splits across pages. Still 5 pages.
- **Where:** `company-verification/paid-access-plan.md` (legal review, decision 1, Week 1, Qatar address); `navigator-bot/src/verify/sources/by-grp.ts` (comment now says the Belarus go-ahead was the team's internal one, to be confirmed by management). The PDF is outside the repo.
- **Checked by:** every amount, address, phone and percentage in the new PDF re-matched to the plan files by script (none missing); pages rendered and looked at.
- **Tried and dropped:** smaller margins alone (still 6 pages); the rules moved instead.
- **Open:** management's seven decisions; a decision date and a named contact person, which only BRAC can give.

## 2026-12-08 · Permission plan reordered: top 15 destinations first, Malaysia a separate choice · agent for Angkon-Dutta-Joy

- **Done:** at the user's request (money is limited), the plan now asks first for the paid sources in Bangladesh's top 15 destinations (OEP 2026 ranks in `hard-countries.md`): Saudi Arabia for 90 days, Italy, Portugal and Mauritius, USD 3,285 (BDT 4.10 lakh), or USD 2,058 for a full year if Wathq's Basic package is confirmed. Malaysia (no 2026 rank, recruitment reopening) became its own decision: USD 4,424, USD 1,092 for flagged cases, or wait. The Korean partner moves to later. The ask, budget, timeline (top 15 first in Week 1) and decisions (now 7) in `paid-access-plan.md` are rewritten to match; the new sums are in `paid-access-sources.md`. The PDF for management was rewritten shorter and cleaner (5 pages): a top-15 table with status, next step and cost; one short block for each top-15 action; one table for the rest.
- **Where:** `company-verification/paid-access-plan.md`, `paid-access-sources.md`. The PDF is outside the repo.
- **Checked by:** a blind checker on the new PDF found no wrong number, rank, address or draft. Fixed: "Free" changed to "No price known" for Qatar, Kuwait and Iraq; the Saudi cost column now reads "first year"; Basic is named the same way everywhere; Malaysia's risks are stated (substitute-service clause, price to confirm) with its steps in the timeline; decision 5 now says which drafts exist; the Dubai Pulse and Maldives steps are conditional; terms are explained at first use. Every amount and address in the PDF is re-matched to the plan by script.
- **Open:** management's seven decisions.

## 2026-12-08 · Permission and paid-access plan as a PDF for BRAC management, checked blind · agent for Angkon-Dutta-Joy

- **Done:** made a 5-page PDF of `company-verification/paid-access-plan.md` for BRAC management (decisions, who does what, per-country routes, timeline, budget, rules). Two blind checkers read it: one against the plan and sources, one cold as a manager. Neither found a wrong number, address or draft number. Fixed in the PDF: the year-1 totals (USD 16,909 / 9,089 / 6,482) labelled as all-country totals with the added amounts; Korea's daily cap (1,000,000) instead of "no limit"; the 86% unused Saudi credit; the Saudi 700-number and old-CR points; one owner each for partners (management) and BMET draft 8 (team); terms and country lists explained up front; Legal and Finance split into their own decisions; "Still to confirm" kept to budget items; quotation marks only for exact quotes; UK and Japan "not yet tried on WhatsApp"; Austria's exception; Congo moved out of "free applications"; a MyData SSM address that broke across lines. Fixed in the plan too: Wathq's free trial needs an account holder first (Month 2); MNS and SSM Search are built right after payment (rule clashed with the timeline); the old-CR cost on the Basic-after-90-days option (USD 552) and the unused Saudi credit (about USD 2,600), with their arithmetic in `paid-access-sources.md`.
- **Where:** `company-verification/paid-access-plan.md`, `paid-access-sources.md`. The PDF is not in the repo (sent to the user; HTML source in the session scratchpad).
- **Checked by:** two blind checkers; every amount, email and phone in the final PDF text re-matched against the plan and sources by script.
- **Open:** the PDF says "draft texts available on request"; BRAC management's answers on the seven decisions.

## 2026-12-08 · Today's work re-checked by blind reviewers; bot fixes for Japan, UK and voice notes · agent for Angkon-Dutta-Joy

- **Done:** two blind reviewers re-checked everything done today (the bot code since b743b2ad, and the company-verification docs and LOG), a third checked the fixes. Real problems fixed:
  - **Japan check didn't work in the chat:** the 13-digit corporate number was masked as an NID. A number format can now be marked `long` (only Japan's): a valid one is kept only at Japan's number question. The NTA page's history cut now searches after the latest block (it matched the page's meta description).
  - **UK check asked for a number** its register doesn't have: it now asks for the name at once (a Bangla name gets "use English letters" at once). Number-only registers (Japan, Belarus, Romania) end the check on "no" with "get the number from the agency", not a false "register didn't answer".
  - **Voice notes:** typed text sent with a note keeps the 500-character limit; with voice off, or when the note can't be used, the typed text is still answered; the 2,000-character limit is per note (three long notes together were refused); compressed audio of unreadable length (MP3, M4A, AAC) is capped at 24 kB a second; a transcript cut off by the model or over the limit is "too long" and not counted; the daily limit hit mid-batch answers the notes already written down.
  - **Docs:** `access.ts` route texts (UAE Dubai Pulse, Italy OpenAPI, Malaysia SSM Search, Oman, new South Korea) match `paid-access-plan.md`; README (13 countries, limits, number masking), privacy notice and page ask people not to say ID numbers aloud in voice notes; `captcha-inventory.md` (8 Dec, UK, South Korea), `hard-countries.md` (Oman, Bahrain, Iraq, Fiji wording), `automation-research.md` (UK by name only, Saudi needs Nafath, Abu Dhabi off the token list), one LOG attribution.
- **Where:** `navigator-bot/src/{conversation,verify,voice}`, tests in `test/conversation/check-flow.test.ts` and `test/voice/voice.test.ts` (14 new), README, docs/PRIVACY.md, web/privacy.html; `company-verification/`.
- **Checked by:** third blind reviewer on the fixes; 553 bot tests pass, `tsc` clean, biome clean on an LF copy.
- **Tried and dropped:** counting the cost of a transcription cut off at the output limit: the SDK's error gives token usage but not the provider's price, so it isn't added to the daily budget (low: rare, capped by size).
- **Open:** a Bangladeshi 13-digit NID typed by mistake at Japan's number question passes Japan's check digit about 1 time in 9 and would be searched and logged (accepted; nowhere else). WhatsApp tests of Japan, UK and voice still to do; OpenRouter credit needed for voice.

## 2026-12-08 · Employer check: paid-access plan, blind check 4 (for BRAC management) · agent for Angkon-Dutta-Joy

- **Done:** `company-verification/paid-access-plan.md` rewritten once more for BRAC management after two more blind checks (4a, 4b) and then checked again by a fresh blind checker (4c: 2 high, 4 medium, 6 low; every sum right). Fixed: the Saudi full year after the 90-day pilot (USD 16,909 prepaid, USD 9,089 if the rest moves to Wathq Basic, USD 6,482 only if Basic is confirmed before the first plan is bought); taka figures added (pilot BDT 9.63 lakh); the chat reply for Fiji, Qatar, Portugal, Iraq, Lebanon, Congo and unlisted countries now described as the code gives it ("can't check that country yet" plus general advice), not "coming soon"; the UK sponsor list is searched by name only; the Belarus go-ahead was the team's, so management is asked to confirm it; Wathq's terms ("authorized representatives") and Saudi ID sign-up re-read in its site script; "what approval changes for workers", "if not approved" and the report after 90 days added; rules: pay for a plan only once its permission arrives, health checks cost nothing, a spending cap set by BRAC's signatory; Mauritius and Korea built only after payment or a partner's key; decisions now match the ask (partner search, Russia legal advice). `paid-access-sources.md` gains sources for each (api.gov.uk "free of charge", data.go.kr NTS office phone, justica.gov.pt €25 snippet, `check-flow.ts:126-128,336-352`, `gb-sponsors.ts:13`, the BDT rate). Draft 7 now says about 100 lookups a month. `hard-countries.md`: Fiji and Belarus wording.
- **Where:** `company-verification/paid-access-plan.md`, `paid-access-sources.md`, `email-drafts.md`, `hard-countries.md`.
- **Checked by:** blind checker 4c recomputed every figure from the plan's rounded rates, counted the 13 enabled sources and 11 guided entries in the code, and re-read MNS, OpenAPI, data.go.kr, NTA, Companies House and OpenCorporates live. All its findings fixed.
- **Tried and dropped:** justica.gov.pt's commercial certidão page (503, under maintenance); the snippet is cited instead.
- **Open:** not re-verified live: wathq.sa price and FAQ pages and ssmsearch.com plans (need JavaScript; read on 8 Dec by Firecrawl earlier), Wathq Basic and SAR 2 conversion prices, Dubai Pulse, CIPC, the Qatar report (law-firm site), the OEP 2026 report behind the ranks. WhatsApp tests still to do.

## 2026-12-08 · Employer check: paid-access plan, blind check 3 · agent for Angkon-Dutta-Joy

- **Done:** a third blind checker found 13 problems, all fixed in `company-verification/paid-access-plan.md`: Fiji (built, switched off) was missing from the status; "live" UK and Japan reworded (the code is live, not yet tried on WhatsApp); the Maldives server test moved to "Now, before approval"; the pilot is called an estimate before taxes and partner fees; Saudi: 86% of one 90-day plan's credit would expire unused, old-CR checks cost nothing extra in the 90-day pilot, prepaid renewal only after 80% use (new question for Wathq), Basic price still to confirm; added the UAE free zones, Iraq's Kurdistan search, Malaysia's MyData SSM and MyGDX; small fixes (Korea sign-up, Austria, DR Congo, OpenCorporates UAE directories, The KYB and Lean wording); terms (BMET, VAT, Wathq) explained before use; two quotes corrected. `paid-access-sources.md` cites `hard-countries.md` and `email-drafts.md` by section, not by line (lines kept drifting). Stale lines fixed in `hard-countries.md` (Fiji, Italy, notices "drafted, not sent"), `captcha-inventory.md` (UAE, Italy, Oman, the self-searched list) and `automation-research.md` (Wathq numbers).
- **Checked by:** blind checker 3 re-read the live pages from a Saudi location and Dhaka and every sum (all right). The live bot's code was confirmed from its privacy page, which carries the voice-note text from commit 1989d9e.
- **Open:** the WhatsApp tests (Maldives, UK, Japan, eight screenshot countries); the OEP 2026 report behind the ranks is still not in the repo.

## 2026-12-08 · Employer check: paid-access and permission plan rewritten, checked twice blind · agent for Angkon-Dutta-Joy

- **Done:** `company-verification/paid-access-plan.md` rewritten as a proposal to BRAC management: per country, what is live now, the paid API or permission needed, cost, who acts, fallback; budget (pilot USD 7,709 with Saudi Arabia for 90 days, USD 16,909 with a full Saudi year, USD 6,482 if Wathq Basic is still sold; scale USD 35,252 a year), rules, timeline and decisions. New `paid-access-sources.md` traces every price, limit, address and rule to a file line or a live page read on 8 Dec. Draft 1 (Qatar) now also asks about MOCI's Business Map. `hard-countries.md` and `automation-research.md` brought in line (Saudi in `hard-countries.md`: Nafath login and 700 unified number; Abu Dhabi Tahaqaq behind UAE PASS, no route; Malaysia: SSM Search's published price; Portugal: only someone in Portugal can open the record; Wathq trial is 30 queries).
- **Where:** `company-verification/paid-access-plan.md`, `paid-access-sources.md`, `email-drafts.md`, `hard-countries.md`, `automation-research.md`.
- **Checked by:** two independent blind checkers who hadn't seen the research, each re-reading the live pages (Wathq from a Saudi location, SSM Search, MNS, OpenAPI, data.go.kr, NTA, Companies House, OpenCorporates) and every cited file line and sum. Check 1 found 13 problems (Saudi costed for 90 days but called a year; 7,709 against 7,710; stale draft questions; missing countries; Korea, Mauritius currency, OpenCorporates eligibility, Wathq cancellation and payment). Check 2 found 18 (the screenshot check runs in 11 countries, not 4; Indonesia, China, Hungary, Spain aren't in the bot; old CR numbers cost SAR 7; Dubai Pulse data last updated 2024; SSM Search's "substitute service" clause and business-owner data; jargon). All fixed; the new facts re-read live on 8 Dec. All sums verified by both.
- **Open:** not verified by anyone: the OEP 2026 report behind the country ranks (not in the repo), Wathq's Saudi ID rule and SAR 2 conversion price, Portugal's €25, CIPC prices, Dubai Pulse (times out from Dhaka). Management decisions listed at the end of the plan. Screenshot checks for Italy, Laos, Mauritius, Russia, Malaysia, South Korea, Oman and Bahrain not yet tested on WhatsApp.

## 2026-12-08 · Bot: voice notes are written down and answered as if typed · agent for Angkon-Dutta-Joy

- **Why:** many people who want to work abroad can't type well; a voice note got "please send text".
- **Done:**
  - A WhatsApp voice note (`audio/ogg; codecs=opus`), Telegram voice message (`audio/ogg`) or audio file (MP3, M4A, AAC, WAV, FLAC) is downloaded, sent to `VOICE_MODEL` (default `google/gemini-3.5-flash-lite`, $0.30 per million audio tokens and $2.50 per million output: about $0.002 a minute) as an AI SDK `file` part, which the OpenRouter provider sends as base64 `input_audio`, format `ogg`. No conversion, no ffmpeg. The `codecs=opus` part is dropped first: the provider refuses a media type with it (read in its source).
  - The model returns `{ text, language, clear }`: exactly what was said, in the script of the language spoken, never translated or answered, numbers as digits. The reply starts with "🎤 আমি শুনলাম: “…”" (or "🎤 I heard: “…”" for Latin script), then the transcript goes down the same path as typed text: guides, an open employer or visa check, commands. Personal numbers are masked in the echo and the history as for typed text.
  - Silence or unclear speech, an over-size (5 MB) or over-length (2 min) note, an unplayable type (AMR, WebM), a failed download or model error, and the daily limit each get a short Bangla + English reply. Length comes from Telegram, or for WhatsApp from the Ogg file itself (last page's granule position), before the model is called.
  - New `GUARD_VOICE_PER_DAY` (default 30) on top of the message limits; failed notes are given back; cost goes to the channel's daily budget. Settings `VOICE_NOTES` (off switch), `VOICE_MODEL` (checked to be an OpenRouter id), `VOICE_MAX_MB`, `VOICE_MAX_SECONDS`.
  - Privacy notice (`docs/PRIVACY.md` and `web/privacy.html`): voice goes to the AI service to be written down and isn't kept; the text is kept like a typed message.
- **Where:** `navigator-bot/src/voice/` (new: `transcriber.ts`, `flow.ts`), `src/channels/handler.ts`, `src/conversation/pipeline.ts`, `src/guard/guard.ts`, `src/config.ts`, `src/app.ts`, `.env.example`, `README.md`, `docs/AI.md`, `docs/PRIVACY.md`, `web/privacy.html`; tests `test/voice/voice.test.ts`.
- **Checked by:** 19 new tests with a fake transcriber (WhatsApp and Telegram attachment shapes, echo + identical handling to the typed message, Bangla echo and masking, unclear, too big, too long from Telegram and from the Ogg file, unsupported type, daily limit and refund, cost, a voice answer inside an open employer check); 516 tests pass, typecheck and biome clean. Live: one transcription of a 15-second Ogg/Opus note (Windows speech, English, through ffmpeg as WhatsApp encodes) was sent; OpenRouter refused it with 402 because the local key has $0.18 left of its $25 limit and audio needs $0.50 of headroom. The request body showed the audio sent as `input_audio`, format `ogg`. The Ogg length reader gave 15.20 s (ffprobe 15.21 s).
- **Tried and dropped:** using `DOC_MODEL`/`LLM_SMALL_MODEL` for voice (Claude models take no audio); counting voice against `GUARD_CHECKS_PER_DAY` (10 a day is too few for someone who can only speak).
- **Open:** (1) Raise the OpenRouter key's limit (Angkon), then run one live transcription; the Render key may have the same problem. (2) Test real WhatsApp and Telegram voice notes in Bangla with regional accents (Sylheti, Chittagonian) and Banglish; check company names and numbers come out right. (3) A voice note sent with a photo is not written down (the photo is checked). (4) After a restart, an unanswered voice note is answered "please send text" (the inbox keeps only typed text).

## 2026-12-08 · Employer check: UK sponsor register and Japan corporate number automatic; South Korea by screenshot · agent for Angkon-Dutta-Joy

- **Done:**
  - **UK** (`gb-sponsors`): the Home Office register of licensed sponsors (workers). The GOV.UK content API gives the day's CSV (142,596 rows for 127,336 organisations and towns on 7 Dec), loaded weekly into the register store and searched by name. Rows of one organisation (one per route) are folded into one; a Worker licence's rating is shown before a Temporary Worker one. A, Premium, SME+ and Provisional ratings are active; B rating is a red flag (no new visas). The list has no number: its internal id is never shown, and the answer doesn't ask for a number. The answer says an employer not on the list can't sponsor a UK work visa, and that a CoS must never be bought.
  - **Japan** (`jp-nta`): the National Tax Agency's corporate-number site, by the 13-digit number (check digit verified), one public record page per check. A 状態 line (登記記録の閉鎖等) means closed; none means open. The registered English name is shown and compared with a name typed in English. The answer points to the OTIT and ISA lists for whether the employer may hire foreign workers, and cites the site as its licence (PDL 1.0) asks.
  - **South Korea:** screenshot check (mode guided). Hometax's business status check by the 10-digit business registration number (check digit verified; no login; opens from Bangladesh); the reader knows 계속사업자, 휴업, 폐업 and "not registered". A second entry says EPS jobs go only through BOESL. Not automatic: the NTS API key needs a Korean account, and the pension workplace file (588,075 rows) would overfill the free database (190 MB of 512 MB used now; a reload doubles a register for a while).
  - Answers: a source with no numbers shows no number line; Japan's registered English name shows as its own line.
- **Where:** `navigator-bot/src/verify/sources/gb-sponsors.ts`, `jp-nta.ts`, `sources.ts`, `answer.ts`, `catalog.ts` (Korea), `src/docs/reader.ts`; tests `test/verify/source-gb-sponsors.test.ts`, `source-jp-nta.test.ts`, `test/docs/evidence.test.ts`, fixtures; `company-verification/hard-countries.md` (also the Wathq trial is 30 queries, not 100).
- **Checked by:** 521 tests pass; type check clean. Live from Dhaka: the real sponsor CSV (7 Dec) folds to 127,336 rows with every rating mapped, and the health-check sponsor's id matches; Japan 5010001008846 (MUFG Bank) found active, 7010401109754 (merged 2024) closed, 7000012050002 (NTA) found. The UK register loads on the bot's server after deploy (not loaded by hand: production database).
- **Tried and dropped:** Japan's name search through the site's own form (returns the form again; needs its session); Hometax's old status endpoint (empty reply); loading Japan's 5.6 million-row bulk file (too big for the database).
- **Open:** Companies House API key (free; someone must register). NTA Web-API application ID for Japan name search. Korea: a Korean partner for the NTS key, or a bigger database. Test UK, Japan and Korea on WhatsApp.

## 2026-12-07 · Employer check health: the Maldives skipped on GitHub, where its register now answers 403 · agent for Angkon-Dutta-Joy

- **Why:** The daily "Employer check health" run failed on 6 and 7 Dec (it passed on 5 Dec). The log (run 47799144614) shows every register OK except the Maldives (mv-mbr): "HTTP 403" in 125 ms, from GitHub's US servers. From Dhaka the same search is found active. The "Bot checks" failure the same day (66820b9) was an import-order lint error, already fixed by 24093da.
- **Done:** A source's `healthCheck` can say `notFromGitHub` (why); the health run skips it on GitHub with that reason, as it already skips the downloaded registers. Set for the Maldives.
- **Where:** `navigator-bot/src/verify/types.ts`, `src/verify/cli.ts`, `src/verify/sources/mv-mbr.ts`.
- **Checked by:** `verify:health` with GITHUB_ACTIONS=true from Dhaka: the Maldives shows SKIP, the rest OK (Jordan times out from Dhaka, as always). 241 employer-check tests pass; type check and biome clean.
- **Open:** Whether the bot's own server (Render, Singapore) is also refused by the Maldives register: the last Maldives search in the bot's log is 5 Dec. To test on WhatsApp: "check company maldives C-0024/1988". If it is refused too, the Maldives check must be switched off until fixed.

## 2026-12-07 · Screenshot check: with several licences on one number, no one row is shown as "the" company · agent for Angkon-Dutta-Joy

- **Why:** Angkon's live UAE test ("Check this UAE company: 107585" plus Invest in Dubai's list) gave the right warning naming both licences, but the top line named only the first row (The Four Provinces FZ-LLC) and a ✅ said "the company" was active. Someone whose visa names the other company could take that ✅ as theirs.
- **Done:** When several rows have the number asked about and none has the name asked about, the reply shows only the shared number on top, and gives no status ✅ and no expiry check for any one row. The warning already tells the person to find their own company and check its status. With a name that matches a row, nothing changes: that row is checked.
- **Where:** `navigator-bot/src/docs/assess.ts`, `navigator-bot/test/docs/evidence.test.ts`.
- **Checked by:** 497 tests pass; type check and biome clean. Not yet re-run on WhatsApp.
- **Open:** UAE test 2 (by name: "check company dubai: Emirates Islamic Bank") still to run on WhatsApp.

## 2026-12-07 · Screenshot check: the reader's answer limit raised, so a list of results isn't cut off · agent for Angkon-Dutta-Joy

- **Why:** After 570daee0 went live, the live bot answered Angkon's Dubai list screenshot (14 results for "107585") with "couldn't read the file". Run locally on the same screenshot with the reader's settings: anthropic/claude-sonnet-5.5 used 1,361 of the 1,500 answer tokens; anthropic/claude-haiku-5.5 failed with "could not parse the response" (its answer was cut off at the limit). Reading a list row by row, with the issuer on each, made the answer longer.
- **Done:** The reader's answer limit is 4,000 tokens (was 1,500). Only what the model writes is billed, so short documents cost the same.
- **Where:** `navigator-bot/src/docs/reader.ts`.
- **Checked by:** Haiku with the new limit read the screenshot twice in a row: all six rows, with licence number, name (people left out), authority and status. Document tests pass. Which model Render uses for reading (DOC_MODEL, else LLM_SMALL_MODEL) isn't visible from here.
- **Open:** Re-run the two UAE tests on WhatsApp.

---

## 2026-12-07 · Screenshot check: a list of results is read row by row and the row asked about is chosen; UAE steps from the real page · agent for Angkon-Dutta-Joy

- **Why:** Angkon's screenshot of Invest in Dubai's search for "107585" shows a list of 14 results, not one record. Two rows have licence 107585: "The Four Provinces FZ-LLC" (Dubai Development Authority, DDA) and "EMIRATES ISLAMIC BANK P.J.S.C." (Department of Economy and Tourism, DET). The bot took the first row. **Correction:** the earlier entries today call 107585 "Emirates Investment Bank". The Dubai Islamic Bank circular's "EIB" is Emirates Islamic Bank, which the DET row confirms. My mistake. The WhatsApp tests still showed what they claimed: U3, asking for "Emirates Investment Bank", rightly gave 🚩.
- **Done:**
  - The reader reads a list of results one row per company (up to 8), each with its number, name, status and the issuing authority (new field `issuer`).
  - With a company asked about, the bot checks the row with that number, and that name if one was asked, even if it isn't first. In the UAE, if several rows share the number and no name was asked, it names each one with its authority and asks the person to find the one on their visa. A name that is on no row with the number is 🚩.
  - UAE steps and good result from the real page: one search box (licence number, DUL number or name), a list of rows, find the row whose License No. and Business Name match; good result "Active" under License Status, "Cancelled" means no longer valid. The page covers DET and free-zone (DDA) licences, so "mainland" is dropped from its name. It opens in a browser in Bangladesh.
- **Where:** `navigator-bot/src/docs/reader.ts`, `src/docs/assess.ts`, `src/verify/catalog.ts`; tests in `test/docs/evidence.test.ts`, `test/docs/docs.test.ts`.
- **Checked by:** 497 tests pass, typecheck and lint clean. New test on the real list: number only → both 107585 rows named with their authorities; "Emirates Islamic Bank" → the DET row, ✅ and Active; "Dubai Islamic Bank" → 🚩. The reader, run locally on Angkon's screenshot, returned all six rows with authority and status, and left out the names of the four rows that are people.
- **Open:** Re-test on WhatsApp: `Check this UAE company: 107585` with the list screenshot (expect both rows named), and `check company dubai: Emirates Islamic Bank` (expect ✅).

---

## 2026-12-07 · UAE screenshot check passes on WhatsApp · agent for Angkon-Dutta-Joy

- **Why:** to record the UAE re-test.
- **Done:** U1 re-run after 07eb0330: asked 107585, screenshot of "The Four Provinces FZ-LLC" (107585) → ⚠️ the number is the same, but authorities reuse numbers, so check the name shown; risk medium. With U2 and U3 (both 🚩) the UAE passes, and so do all three Gulf hard countries (Saudi Arabia, Kuwait, UAE). `hard-countries.md` updated.
- **Where:** `company-verification/hard-countries.md`.
- **Checked by:** the reply Angkon pasted from WhatsApp.
- **Open:** The UAE steps and good result still come from research notes; set them from a screenshot of the Invest in Dubai form and a result.

---

## 2026-12-07 · Employer check: in the UAE a matching licence number also needs the matching name · agent for Angkon-Dutta-Joy

- **Why:** Angkon ran the UAE tests on WhatsApp against Invest in Dubai's licence search (app.invest.dubai.ae, which opened in their browser in Bangladesh). U2 (asked 107585, screenshot of Emaar Development, 543667) gave 🚩 as expected. U3 (asked "Emirates Investment Bank" by name, screenshot of 107585) gave 🚩, rightly. But U1 (asked 107585, screenshot of 107585) said ✅ same company, and the screenshot shows "The Four Provinces FZ-LLC", a free-zone company. Emirates Investment Bank's Dubai licence is 107585 in its own documents. Each UAE licensing authority (mainland and every free zone) numbers its own licences, so one number can belong to several companies. A broker could pass off any company that shares the number.
- **Done:**
  - Catalogue entries can say their numbers are not unique (`numbersNotUnique`); the UAE does.
  - There, a screenshot with the same number also needs the same name. Same name (or an Arabic name read as the same): ✅. Another name: 🚩, saying authorities reuse numbers. No name asked about (only a number typed in the chat): a warning that shows the name on the screenshot and asks the person to check it against their visa and job offer.
  - Other countries are unchanged: a number match is still enough.
- **Where:** `navigator-bot/src/verify/catalog-types.ts`, `src/verify/catalog.ts`, `src/docs/assess.ts`; tests in `test/docs/evidence.test.ts`.
- **Checked by:** 497 tests pass, typecheck and lint clean. New test: number only → warning with the name; same number, other name → 🚩; same number and name → ✅; Saudi number match still ✅.
- **Open:** Re-run U1 on WhatsApp (expect a warning naming "The Four Provinces FZ-LLC"). The UAE steps and good result still describe the page from research notes; set them from Angkon's screenshot of the form and a result. Status word seen so far: "Active".

---

## 2026-12-07 · Employer check: a Dubai trade licence number typed in the chat is kept for the screenshot · agent for Angkon-Dutta-Joy

- **Why:** Angkon asked to start the UAE screenshot tests, after Saudi Arabia and Kuwait passed. The UAE had no company-number format, so "Check this UAE company: 107585" saved no number to compare the screenshot with.
- **Done:** The UAE's catalogue entry has a company-number format: the Dubai trade licence number, 5 to 7 digits (Emirates Investment Bank 107585, from Dubai Islamic Bank's shareholder circular; Emaar Development 543667, from its offer document). As for Kuwait, it counts only at the end of the message: after a colon, after "licence", "license", "no." or "number" (লাইসেন্স, নম্বর, নং), or on its own.
- **Where:** `navigator-bot/src/verify/catalog.ts`; tests in `test/docs/evidence.test.ts`.
- **Checked by:** 496 tests pass, typecheck and lint clean. Invest in Dubai's licence search (app.invest.dubai.ae/search-license) answers our server with Akamai's 403 (7 Dec), so its form, results and status words are still unseen.
- **Open:** Angkon to open the page in a browser (solving hCaptcha themselves), send screenshots of the form and of 107585's result, and run the WhatsApp tests. Then fix the steps and the good result. Abu Dhabi and free-zone licences are not covered by this page.

---

## 2026-12-07 · Kuwait screenshot check passes on WhatsApp · agent for Angkon-Dutta-Joy

- **Why:** to record the Kuwait test results.
- **Done:** Angkon ran the three Kuwait tests on WhatsApp against MOCI's company search. K1 (asked Kuwait Finance House, CR 26066, screenshot of 26066): official site, "Effective", same company, low risk. K2 (asked 26066, screenshot of Zain, 36025): 🚩 other number, plus the court-order warning ("Execution Seizure") and "Effective". K3 (asked "Kuwait Finance House" by name, screenshot of 26066): same company by name. A Google screenshot sent by mistake got the "not the official register" warning with the MOCI link. `hard-countries.md` updated.
- **Where:** `company-verification/hard-countries.md`.
- **Checked by:** the replies Angkon pasted from WhatsApp.
- **Open:** UAE (Dubai licence search) is the last hard country not yet tested with real screenshots.

---

## 2026-12-07 · Screenshot check: a long field no longer breaks a reading; court orders on a company are flagged; Kuwait's good result · agent for Angkon-Dutta-Joy

- **Why:** Angkon ran the Kuwait tests on WhatsApp. K1 (Kuwait Finance House, CR 26066) passed: official site, "Effective", same company. K2 (asked 26066, searched Zain, 36025) got "couldn't read the file". Run locally on Angkon's screenshot, the reader failed with "response did not match schema": Zain's name on MOCI is "Mobile Telecommunications Company K.S.C. - Execution Seizure in Favor of the Director of the Judicial Fees Department - …", past the schema's 160-character name limit, so the whole reading was thrown away.
- **Done:**
  - The reader schema sets no length limits. Lengths are cut after reading instead (`clampReading`): 300 characters a field; 5 companies, 5 payments and 8 signs.
  - A note the register adds to a name ("Execution Seizure in Favor of …", حجز تنفيذي) is left out of the name and reported as a new sign, `court_order_on_company`. It is a warning: the register notes a court order on the company (its money or property held to pay a debt); ask the agency before paying.
  - "Effective" is listed as an active status word for the reader.
  - Kuwait's good result: "Effective" next to "the condition", the same name and Commercial Registration Number, and what an "Execution Seizure" note means.
- **Where:** `navigator-bot/src/docs/reader.ts`, `src/docs/assess.ts`, `src/verify/catalog.ts`; tests in `test/docs/docs.test.ts`.
- **Checked by:** 495 tests pass, typecheck and lint clean. Re-ran the reader locally (anthropic/claude-sonnet-5.5, the local model; Render's may differ) on the K2 screenshot: it now returns the name "Mobile Telecommunications Company K.S.C.", number 36025, "Effective" (active) and the court-order sign.
- **Open:** Re-send K2 on WhatsApp (expect 🚩 for the other number, and the court-order warning), then run K3 (by name).

---

## 2026-12-07 · Employer check: Kuwait's company search link fixed · agent for Angkon-Dutta-Joy

- **Why:** Angkon opened the Kuwait link the bot gives (info.ereg.moci.gov.kw/COMPANY_SEARCH.aspx), solved the puzzle and got "404 - File or directory not found". The page has moved.
- **Done:**
  - The link is now https://info.ereg.moci.gov.kw/WebPages/COMPANY_SEARCH.aspx. Angkon opened it and sent a screenshot of the form: "Inquiry about partnerships, joint-stock companies, and sole proprietorships", with Civil entity number, Central number, Registry number and Company Name, and an "inquiry" button.
  - The steps now name the real fields: the CR number goes in "Registry number", or the name in "Company Name", then "inquiry". The puzzle step says "if it shows one".
  - `research/gulf.md` records the move. MOCI's other e-services went to the ONE MOCI portal, which needs a login, in November 2026; the company search stayed public.
- **Where:** `navigator-bot/src/verify/catalog.ts`, `company-verification/research/gulf.md`.
- **Checked by:** 493 tests pass, typecheck clean. The new page itself was opened only in Angkon's browser; our server still gets the AWS WAF puzzle (HTTP 405).
- **Open:** The result page and its status words are still unseen. Run tests K1 to K3 (KFH 26066, Zain 36025) on WhatsApp, then fix the good result.

---

## 2026-12-07 · Employer check: a Kuwait CR number typed in the chat is kept for the screenshot · agent for Angkon-Dutta-Joy

- **Why:** Angkon asked to start Kuwait screenshot testing, after Saudi passed on WhatsApp (tests 1 to 5, the error page and the Arabic name). Kuwait had no company-number format, so "Check this Kuwait company: 26066" saved no number to compare the screenshot with.
- **Done:**
  - Kuwait's catalogue entry has a company-number format: the commercial registration (CR) number, 3 to 6 digits (Kuwait Finance House 26066, Zain 36025, Gulf Bank 8347, from their own offer documents and accounts).
  - Short numbers often appear in names ("Al Sayer 2000"), so the number counts only at the end of the message: after a colon, after "CR", "no." or "number" (নম্বর, নং, সিআর), or on its own.
  - MOCI's company search (info.ereg.moci.gov.kw/COMPANY_SEARCH.aspx) still answers our server with AWS WAF's CAPTCHA page (HTTP 405, `x-amzn-waf-action: captcha`, 7 Dec), so we have never seen its form or status words. Steps and the good result stay as they were until a person's screenshots show them.
- **Where:** `navigator-bot/src/verify/catalog.ts`; tests in `test/docs/evidence.test.ts`.
- **Checked by:** 493 tests pass, typecheck clean. New test: the number after a colon, after CR, on its own and in Bangla digits; not from inside a name, not a bare trigger, not 7 digits.
- **Open:**
  - Angkon to open the MOCI page, solve the puzzle themselves, and send screenshots of the form and of the results for 26066 and 36025. Then fix the steps, the good result and the status words.
  - Whether MOCI also searches by the central establishment number or the licence number.

---

## 2026-12-07 · Screenshot check: an error page or a bare search form is never a match · agent for Angkon-Dutta-Joy

- **Why:** Angkon's Petro Rabigh screenshot (7001486898) showed ZATCA's error "تعذر التحقق من طلبك. يرجى المحاولة مرة أخرى" ("your request could not be verified, please try again"; the reCAPTCHA failed or expired), not a result. In test 3 the bot still said ✅ same company, because it read the number from the search box: that is only what the person typed. In test 2 it said only that the status wasn't visible.
- **Done:**
  - The reader says what the page shows (`pageResult`): a result, no record, an error, only the form, or not a web page. It takes company details only from the page's answer, never from the search box.
  - An error or a bare form: no website ✅, no status, no comparison; risk "unknown". The person is told the search didn't work (or wasn't sent) and to search again, with the page's link. The screenshot session stays open. On a look-alike site it is still 🚩.
  - No record found: a warning with what a good result looks like (for ZATCA, the SAR 375,000 note and the QR code), and no comparison.
  - Angkon re-tested the previous fix on WhatsApp: test 4 (Almarai by name against the Arabic-only page) passed with ✅ "شركة المراعي" reads "Almarai Company"; test 5 (a screenshot of almarai.com) got the warning with the ZATCA link.
- **Where:** `navigator-bot/src/docs/reader.ts`, `src/docs/assess.ts`; tests in `test/docs/evidence.test.ts`, `test/docs/docs.test.ts`.
- **Checked by:** 492 tests pass, typecheck clean, lint clean on the changed files. New tests: a ZATCA error page with the typed number still read gives no ✅ and no comparison; a bare form; an error page on a look-alike site stays 🚩; no record found.
- **Open:** Re-test on WhatsApp with the Petro Rabigh error screenshot, then a fresh successful search for 7001486898.

---

## 2026-12-07 · Screenshot check: Arabic names matched to Latin ones; a non-register screenshot is flagged · agent for Angkon-Dutta-Joy

- **Why:** Angkon tested Saudi screenshot reading on WhatsApp with the ZATCA VAT check (Almarai, unified number 7001360630; Petro Rabigh, 7001486898). Test 1 (number, same company) passed. Test 4: "check company saudi: Almarai" against ZATCA's Arabic-only "شركة المراعي" said the names couldn't be compared (different alphabets). Test 5: a Google results page sent for the session got only "risk unknown", with no word that it isn't the register.
- **Done:**
  - The reader gives a Latin spelling (`nameLatin`) of a company name shown only in another script. It doesn't know the name asked about, so it can't bend the spelling toward it.
  - The comparison uses that spelling when the scripts differ. Words are run together, "al", "el" and Arabic company-form words ("Sharikat", "Mu'assasat") are dropped, then compared letter by letter. "Almarai", "Al-Marai Co." and "Sharikat Al Marai" are the same; Rabigh Refining is a different name (🚩). The reply shows both: the name "شركة المراعي" reads "Almarai Company".
  - The reader is told that a search engine, social media or news page is not a register result.
  - With a screenshot session open, a page that isn't a register result gets a warning (not a red flag): it shows the website it is from, or says it isn't the official register's result page, and gives the official page. The session stays open for the real screenshot.
- **Where:** `navigator-bot/src/docs/reader.ts`, `src/docs/evidence.ts`, `src/docs/assess.ts`; tests in `test/docs/evidence.test.ts`, `test/docs/docs.test.ts`.
- **Checked by:** 490 tests pass, typecheck clean, lint clean on the changed files. New tests: four Latin spellings of Almarai match, Rabigh doesn't, and with no Latin spelling it's still left to the person; the full ZATCA screenshot passes by name; a Google screenshot with and without an address warns and keeps the session.
- **Open:**
  - Re-test 4 and 5 on WhatsApp after the deploy.
  - Test 2 (Petro Rabigh's ZATCA screenshot) showed no name, number or status. We don't know what the page showed; a screenshot will tell whether the reader missed it.
  - A name typed in Bangla script ("আলমারাই") is still not compared with a Latin or Arabic name.

---

## 2026-12-07 · Employer check: a Saudi number typed in the chat is compared with the screenshot · agent for Angkon-Dutta-Joy

- **Why:** Angkon asked to start Saudi screenshot reading. It was already built on 5 Dec (769750a9); the gap found was in the chat. A Saudi check opened its screenshot session with the country only, so a screenshot couldn't be checked against the company asked about (the check that catches a broker showing a real company's page). Worse, a Saudi unified or CR number has 10 digits, like an NID, so the bot removed it from the message.
- **Done:**
  - The catalogue can give a guided country its company-number format (`companyNumbers`). Saudi Arabia: 10 digits starting with 1–5 or 7 (unified number 700…, CR number).
  - "Check this Saudi company: 7001234567" keeps the number (not masked) and saves it in the screenshot session; a name after the colon is saved instead when there's no number. The reply says which company the screenshot will be compared with.
  - Without one, the reply asks for the unified or CR number. A bare number sent while the session is open is added to it ("Noted: …"). Outside a Saudi check, a 10-digit number is still removed as a possible NID.
  - A new "check … company" message for a guided country starts over mid-check, as for the others.
  - `hard-countries.md` no longer calls screenshot reading "next".
- **Where:** `navigator-bot/src/verify/catalog-types.ts`, `src/verify/catalog.ts`, `src/conversation/check-flow.ts`; tests in `test/docs/evidence.test.ts`; `company-verification/hard-countries.md`.
- **Checked by:** 446 tests pass, typecheck and lint clean. New chat tests: the number kept and a screenshot of another number flagged 🚩; a name after the colon saved; a later bare number added and the matching screenshot passed; a bare 10-digit number outside a check still removed.
- **Open:**
  - Still never tried with a real phone screenshot of the ZATCA page, a CR certificate's QR page or the KSA Visa tracker. Needs a person to search on their phone (solving the reCAPTCHA themselves) and send the screenshot on WhatsApp.
  - A person's own 10-digit NID sent alone during an open Saudi session would be kept as a company number (saved in the session for 24 hours, company data only). Unlikely, but noted.
  - Kuwait, UAE and the other guided countries have no company-number format yet.

## 2026-12-06 · Visa check for 15 destinations (chat and API) · agent for the BSAISL team

- **Why:** asked for a visa check like the employer check: build it where an official site allows it, guide people step by step everywhere else, and say what is needed for the rest.
- **Done:**
  - `navigator-bot/src/visa/`: a catalogue of the 15 countries (Saudi Arabia, Malaysia, Qatar, UAE, Maldives, Kuwait, Italy, Kyrgyzstan, Cambodia, Singapore, Oman, Jordan, South Korea, Japan, Brunei) in English and Bangla, with 16 official checks (page, what to type, good and bad results, why the bot can't do it), fallbacks and warnings, each citing fact ids from the country guides.
  - Two automatic sources, both on: Malaysia's foreign worker application status, and the Maldives Xpat work permit check. The Xpat Terms of Use forbid republishing its material; switched on anyway at the team's request, permission to be asked later.
  - Screenshot checks for guided countries: the AI transcribes the result page into fixed fields; fixed rules check the site, status, visa type, expiry and number.
  - Chat flow ("check visa" / "ভিসা যাচাই") and `/api/v1/visa/*`, behind `VISA_CHECK` (off by default).
- **Where:** `navigator-bot/src/visa/`, `src/conversation/visa-flow.ts`, `src/web/visa-api.ts`, wiring in `pipeline.ts`, `app.ts`, `server.ts`, `config.ts`; tests in `test/visa/`, `test/conversation/visa-flow.test.ts`, `test/web/visa-api.test.ts`; plan in `visa-verification/build-plan.md`.
- **Checked by:** 484 tests pass (41 new), typecheck and lint clean. A test checks every fact id in the catalogue exists in the guide's `facts.csv`. Live probes with made-up details only: Malaysia and the Maldives answer "not found" with no CAPTCHA; Saudi HRSD, Qatar MOI, GDRFA, Oman ROP and Singapore MOM show CAPTCHA or login. Not committed or pushed.
- **Tried and dropped:** calling Malaysia's `/eservices/main?pra` (it redirects with a session id, which the HTTP client refuses); the bot uses `/eservices/myPra` directly.
- **Open:** what a found record looks like on both sites (fixtures are made up; needs a consented real test); the Maldives Department of Foreign Labour's written OK (switch the source off if it objects); telling Malaysian Immigration; BMET visa-check access for Saudi Arabia, Qatar, UAE and Singapore; KVAC/VFS terms for South Korea. Bangla text not yet read by a native speaker.

## 2026-12-06 · Employer check: Bangla next to Belarusian and Cambodian status and town · agent for Angkon-Dutta-Joy

- **Why:** Angkon asked for the same glosses as Jordan, Serbia and Mongolia for Belarus and Cambodia.
- **Done:**
  - **Belarus:** its 3 Russian status words in Bangla and English. The register gives only a full Russian address, so the town ("г. …") and region ("… область") are picked out of it and their meaning follows the address: "… г. Солигорск, ул. Коржа, дом 5 (Soligorsk, মিনস্ক অঞ্চল)". Towns are shown in Latin letters; Minsk and the five regional capitals also get Bangla; the six regions get English and Bangla.
  - **Cambodia:** the register is already in English, so Bangla only: "Registered (APPROVED) (নিবন্ধিত, সক্রিয়)" and the 25 provinces ("Phnom Penh (নমপেন)"), matched however the province is spelled (spaces, accents, "Capital").
- **Where:** `navigator-bot/src/verify/sources/by-grp.ts`, `sources/kh-moc.ts`; tests in `test/verify/source-by-grp.test.ts` and `sources-cy-mv-kh-fj.test.ts`.
- **Checked by:** 443 tests pass, typecheck and lint clean. Live from Dhaka in Bangla: Belarus UNP 600122610 and Cambodia 00003077 show the lines above.
- **Open:** Belarusian addresses that name neither "г." nor a region (villages written another way) show without a gloss. Bangla place spellings are phonetic, unchecked by a native speaker.

## 2026-12-06 · Employer check: Bangla next to Serbian and Mongolian status and town · agent for Angkon-Dutta-Joy

- **Why:** Angkon asked for the same glosses as Jordan's for Mongolia and Serbia, whose answers show Cyrillic only.
- **Done:**
  - The manifest's word list is now a lookup (`gloss(word, lang)`), so a source can work a meaning out as well as list it.
  - **Serbia:** its 4 status words in Bangla and English. All 192 municipalities in the file are shown in the official Latin spelling, worked out letter by letter ("САВСКИ ВЕНАЦ (Savski Venac, বেলগ্রেড)"). Belgrade's 18 and Niš's 6 municipalities add the city; the 14 cities with the most companies add their Bangla name.
  - **Mongolia:** its 9 status words, plus Ulaanbaatar and the 22 provinces. The full address starts with the province, so the province's meaning follows the address: "Улаанбаатар, Хан-Уул, … (উলানবাটার)".
  - The values were taken from the loaded registers on Neon (every status and town in use), not guessed.
- **Where:** `navigator-bot/src/verify/types.ts`, `answer.ts`, `sources/rs-apr.ts`, `sources/mn-gasr.ts`, `sources/jo-ccd.ts`; tests in `test/verify/sources-ro-rs-mn.test.ts` and `sources-bn-jo.test.ts`.
- **Checked by:** 442 tests pass, typecheck and lint clean. Live answers from Neon in Bangla: Serbia 17162543 "Активан (সক্রিয়)", "САВСКИ ВЕНАЦ (Savski Venac, বেলগ্রেড)"; Mongolia 2693321 "Хэвийн (স্বাভাবিক, সক্রিয়)" with "(উলানবাটার)"; Mongolia 2000229 "Татан буугдсан (অবসায়িত, বন্ধ)" with "(সেলেঙ্গে)". All 192 Serbian municipalities transliterate with no Cyrillic left.
- **Open:** the Bangla spellings of place names are phonetic and unchecked by a Serbian or Mongolian speaker.

## 2026-12-06 · Employer check: Bangla next to Jordan's Arabic status and city · agent for Angkon-Dutta-Joy

- **Why:** Angkon's WhatsApp test showed Jordan's status (قائمة) and governorate (عمان) in Arabic only.
- **Done:** a source can now give meanings for its own words (`glosses` in the manifest). The answer shows them in brackets, in the person's language: "قائمة (সক্রিয়)", "عمان (আম্মান)". Jordan has its five status words and all 12 governorates, under CCD's mixed spellings (ة/ه, إ/أ/ا). A word without a meaning shows as before.
- **Where:** `navigator-bot/src/verify/types.ts`, `answer.ts`, `sources/jo-ccd.ts`; test in `test/verify/sources-bn-jo.test.ts`.
- **Checked by:** 440 tests pass, typecheck and lint clean. The WhatsApp re-test before this change passed all three Jordan cases (200012583 found active, 200999991 "couldn't confirm", البنك العربي found by name), which closes the open item in the entry below.

## 2026-12-06 · Employer check chat: number or name in the first message · agent for Angkon-Dutta-Joy

- **Why:** Angkon's WhatsApp test of Jordan. "Check this Jordan company: national number 200012583" was answered by asking for the number. A second "Check this Jordan company: …" sent mid-check didn't start over, so the next message was taken as the name.
- **Done:**
  - A message that starts a check, names the country and holds a valid company number goes straight to the name question (it was asking for the number again). The number is kept out of personal-number masking.
  - A new "check … company" message that names a country starts the check over, even mid-check.
  - A name after a colon ("Check this Jordan company: البنك العربي") is searched at once. Text with 4+ digits or a number word after the colon is not a name: the number is asked for again.
- **Where:** `navigator-bot/src/conversation/check-flow.ts`; tests in `test/conversation/check-flow.test.ts`.
- **Checked by:** 439 tests pass, typecheck and lint clean. The WhatsApp test also showed Jordan answering from Render (Singapore): 200999991 gave "couldn't confirm" with CCD's sole-trader note, so the "not yet seen from Render" item in the entry below is closed.
- **Open:** re-test on WhatsApp after the deploy: 200012583 should be found active, and البنك العربي found by name.

## 2026-12-06 · Employer check: Jordan and Brunei automatic · agent for Angkon-Dutta-Joy

- **Why:** Angkon's go-ahead ("Yes, build both") to switch on Jordan and Brunei, which publish no terms, with the Maldives limits: one search per person's request, at most one every 2 s, result lists only, nothing stored, the registry told, switched off if it objects.
- **Done:**
  - **Brunei** (bn-ocp): the One Common Portal's public entity search (JSON), by name or RC/P number. Reads name, number, type, status and district only, never addresses (a business name is often a sole trader's home). Struck off, ceased, removed or dissolved = closed.
  - **Jordan** (jo-ccd, No. 7): CCD's two ASP.NET search pages (9-digit national establishment number; Arabic name). Each search opens the page, then posts its form back with the session cookie. Reads name, number, type, status and governorate; never capital or phones. A name in English letters only is "couldn't check" (names are Arabic only). A number CCD doesn't have is "couldn't confirm": sole traders have national numbers but register with the Ministry of Industry, Trade and Supply.
  - **Why Jordan failed before:** portal.ccd.gov.jo doesn't send its intermediate certificate (RapidSSL TLS RSA CA G1). The HTTP client now takes a source's missing intermediate (`intermediateCa`) and adds it to the usual roots; verification stays on, an expired certificate is still refused.
  - **HTTP client:** a per-search cookie jar (`cookies`).
  - **Health run:** the daily GitHub check skips the downloaded registers (Serbia, Mongolia), which live in the bot's database.
  - **Docs:** `hard-countries.md` (Jordan and Brunei live); notice emails 4a (Brunei ROCBN) and 4b (Jordan CCD) in `email-drafts.md`, not sent.
- **Where:** `navigator-bot/src/verify/` (sources/bn-ocp.ts, sources/jo-ccd.ts, core/http.ts, types.ts, sources.ts, core/match.ts, cli.ts); tests `test/verify/sources-bn-jo.test.ts`, `core.test.ts`, `contract.test.ts`; fixtures `test/verify/fixtures/{bn-ocp,jo-ccd}` (Jordan's are real replies with page state shortened and phone numbers blanked); `biome.json` skips saved HTML fixtures.
- **Checked by:** 437 tests pass, typecheck and lint clean. Brunei live from Dhaka: RC00003275 found active, a closed company a red flag, "Baiduri Bank Sdn Bhd" found. Jordan live from GitHub's US servers (Dhaka can't reach .gov.jo): number 200012583 found البنك العربي, active; 200999991 came back with CCD's "لا يوجد نتائج" (no results); the name البنك العربي gave 3 companies.
- **Tried and dropped:** probing Jordan from Dhaka (times out) and through Firecrawl (out of credits); the throwaway branch `probe/jordan` ran the probes on GitHub and is deleted.
- **Open:**
  - Jordan not yet seen answering from Render (Singapore). Check with a WhatsApp test once deployed; if it times out there, switch jo-ccd off.
  - No closed Jordanian company in the fixtures: the closed and liquidation status words (مفسوخة, مشطوبة, تحت التصفية) come from research, not a seen reply. An unknown word is logged and gives "couldn't confirm".
  - Send emails 4a and 4b (contacts still to find).

## 2026-12-06 · Employer check: Romania, Serbia and Mongolia automatic; paid-access plan · agent for Angkon-Dutta-Joy

- **Done:**
  - **Romania** (ro-anaf): ANAF's public taxpayer service, by fiscal code (CUI) only, with its check digit. Under ANAF's own limit of 1 request a second. Deregistered = closed; declared inactive = warning.
  - **Serbia** (rs-apr, No. 11): APR's open-data file (58 MB, 134,203 companies, cut-off 30 Nov) loaded into Neon and searched there. Closed companies and sole traders aren't in the file, so a missing number is "couldn't confirm". The server's missing intermediate certificate is supplied in code; verification stays on.
  - **Mongolia** (mn-gasr, No. 20): GASR's open-data entities.csv (159 MB, about 350,000 entities). Only that file; never persons.csv. Cyrillic names get a Latin spelling, so a name typed in English letters can still find a candidate.
  - **Downloaded registers:** new tables `register_rows` and `register_loads` (migration 0002). A load is written under a new batch and switched in only when complete; a load under 80% of the last one is refused. A register never loaded, or 3 times older than allowed, answers "couldn't check", never "not found".
  - **Refresh:** the bot loads missing or old registers 3 minutes after start-up, then daily (Serbia monthly, Mongolia every two weeks). By hand: `npm run verify -- load`.
  - **Paid access:** `company-verification/paid-access-plan.md`, a proposal for BRAC (pilot about USD 3,000 a year: Wathq Basic via a Saudi partner, SSM Search for flagged Malaysian employers, Mauritius MNS, Italy and Portugal pay per use). Evidence in `research/paid-access.md`.
- **Where:** `navigator-bot/src/verify/` (sources/ro-anaf, rs-apr, mn-gasr, local; bulk.ts; core/fold.ts; types, service, cli), `src/db/` (schema, register-store), `src/app.ts`, `drizzle/0002_register_rows.sql`, tests in `test/verify/`; `company-verification/`.
- **Checked by:** 410 tests pass (new: folding, check digits, file reader, store on PGlite, refresh rules), typecheck and lint clean. Live from Dhaka: Serbia (134,203 rows, 76 s) and Mongolia (348,571 rows, 3.5 min) loaded into Neon; `verify:health` OK for all 9 registers (Serbia and Mongolia answer in about 110 ms); Romania RO14399840 found active; a Serbian number not in the file gave "couldn't confirm"; "Khaan bank" typed in Latin found ХААН банк.
- **Database size:** 189 MB after the load (Neon's free plan allows 512 MB). A reload briefly holds two copies of one register (Mongolia about 100 MB).
- **Tried and dropped:** Serbia's check digit (mod 11) matched all but 1 of 134,203 numbers, so it isn't enforced. Name search with two-letter words ("a.d.") missed companies, so they are only used when nothing longer is typed.
- **Open:**
  - Jordan and Brunei: no terms published. Need a go-ahead (as for the Maldives) before building.
  - Browser Use: `company-verification/browser-use-guide.md` shows how to try it with OpenRouter and opencode, for exploring and repairing registers. It stops at every CAPTCHA (a person solves it, or the run ends); nothing was built.
  - The paid plan needs BRAC's decisions (budget, signer, Saudi partner).

## 2026-12-06 · Employer check: a brand name with the right number is no longer a red flag · agent for Angkon-Dutta-Joy

- **Why:** the blind test found that the Maldives number C-0024/1988 with "Dhiraagu" (the brand of DHIVEHI RAAJJEYGE GULHUN Plc) gave a red flag. People often type a brand or short name.
- **Done:**
  - A typed name that differs completely from the registered name for that number is now "couldn't confirm", not a red flag. It is still never "found".
  - New wording, English and Bangla: it shows the registered name. If the papers show that name, the person may have typed a brand name; if they show another name, don't pay (the borrowed-number trick).
  - On a document the name is printed, not typed, so a completely different name for its number stays a red flag there.
- **Where:** `navigator-bot/src/verify/service.ts`, `src/verify/answer.ts`, `src/docs/assess.ts`; tests in `test/verify/` and `test/docs/`.
- **Checked by:** 372 tests pass, typecheck and lint clean. The Dhiraagu case re-run live: cannot_confirm / number_name_mismatch.
- **Also:** the combined-verdict rule in `company-verification/build-plan.md` now says the same.

## 2026-12-06 · Chat employer check starts on everyday wording · agent for Angkon-Dutta-Joy

- **Why:** Angkon wrote "company verification for singapore", then "201527252G UEN number". The bot answered from the guide ("I can't verify the company") because the check only started on exact phrases like "check company".
- **Blind test first:** an agent that hadn't seen the work tested the six automatic countries live. All six work through the API (number search reliable; name search only with the full legal name). It found a false red flag in the Maldives (right number plus the brand name "Dhiraagu"), not fixed yet.
- **Done:**
  - A short message (up to 10 words, not a question) with a company word and a checking word now starts the check, in English, Banglish and Bangla.
  - A short message naming a country's number word with a valid number ("UEN", "SIREN", "UNP") starts the check at the name step, with the number kept from masking.
  - Mid-check, only the exact phrases restart it, so a company name containing "check" isn't mistaken for a restart.
- **Where:** `navigator-bot/src/conversation/check-flow.ts`, tests in `navigator-bot/test/conversation/check-flow.test.ts`.
- **Checked by:** 371 tests pass, typecheck and lint clean. 201527252G searched live: Seatrium (SG) Pte. Ltd., Registered.
- **Open:**
  - `EMPLOYER_CHECK=on` on Render: Angkon confirmed it is set (6 Dec 2026).
  - The Maldives brand-name false red flag (fixed in the next entry).

## 2026-12-06 · Bot document checks: fee cap, working hours, passport, no receipt · agent for Angkon-Dutta-Joy

- **Why:** Angkon's test job offer (Saudi, Tk 4,80,000, 10 hours a day, passport kept, no receipt) was read correctly, but the bot only flagged the personal-account payment and paying before documents.
- **Done:**
  - The reader now looks for two more signs: the employer or agency keeping the passport, and a payment with no receipt. Both are red flags.
  - New per-country `rules` in the catalogue. Saudi Arabia: 8 normal hours a day (C0001; more is overtime, C0005), 10 for house workers (D0004), cap Tk 1,65,000 (A0013), passport never kept (C0022).
  - A taka fee above the cap is a red flag, written in lakh ("Tk 4,80,000"), with a note that the BMET permission letter may set a lower maximum.
  - More hours than the normal day is a warning (overtime must be paid extra). For house workers only more than 10 hours is flagged, as a red flag.
- **Where:** `navigator-bot/src/docs/` (reader, assess), `navigator-bot/src/verify/` (catalog, catalog-types), tests in `navigator-bot/test/docs/docs.test.ts`.
- **Checked by:** 368 tests pass, typecheck and lint clean. Not yet re-tested live with the PDF.
- **Open:**
  - The Tk 1,65,000 cap is cited from a news report of the 2016 ministry decision (A0013). An official copy of the cost list would be better.
  - D0004 (house workers' 10 hours) is from an undated Musaned page.
  - Rules exist for Saudi Arabia only. Other countries need their hours and cap from their guides.

## 2026-12-05 · VIES terms review: not usable; Portugal back to fallback · agent for Angkon-Dutta-Joy

- **Reviewed:** the European Commission's VIES FAQ, technical page and disclaimer.
  - The REST API is open to "any third-party application", but the disclaimer limits the site to businesses checking trading partners and says "any other use … is strictly forbidden" and "any retransmission … is expressly forbidden".
  - So the bot can't use it, and workers shouldn't be sent there to check employers either.
- **Done:**
  - Took VIES out of the bot's Portugal steps (live for about an hour).
  - Portugal is now fallback-only. The register and the EU's e-Justice company search both block Bangladesh, so the bot says someone in Portugal can open the certidão permanente with the company's access code, plus the BMET letter check.
  - New barrier type `geo_block`. Guard test: no link to the register or VIES.
  - Also read ZATCA's terms: they forbid marketing, data analysis and selling, not a worker's own check. Saudi steps unchanged.
- **Checked by:** 363 tests pass, typecheck and lint clean.
- **Open:** a paid Portuguese company-data service, or a contact in Portugal, if Portugal checks are needed.

## 2026-12-05 · Portugal employer check: EU VIES instead of the blocked register · agent for Angkon-Dutta-Joy

- **Found:** Portugal's commercial register (conservatoria.justica.gov.pt) refuses connections from Bangladesh. Angkon confirmed it on 4G; it opens from the US and Portugal.
- **Done:** the bot's Portugal steps now use the European Commission's VIES VAT check. It opens from Bangladesh with no login or CAPTCHA. It shows the name and address for a company's NIPC; tested with EDP, S.A. (500697256). The blocked register moved to the fallback, with the BMET permission-letter check. Guard test added; `company-verification/captcha-inventory.md` updated.
- **Checked by:** 363 tests pass, lint clean; VIES searched live from Bangladesh.
- **Open:** review the VIES API terms; if allowed, the bot can check Portuguese and other EU VAT numbers itself.

## 2026-12-05 · Hidden-login check of every page the bot sends people to · agent for Angkon-Dutta-Joy

- **Why:** the Saudi company search turned out to need a Saudi ID login. Every other "search it yourself" page needed the same test.
- **Done:** opened 16 pages in 12 countries from Bangladesh.
  - **UAE:** Abu Dhabi's Tahaqaq licence check now needs a UAE PASS login. Removed from the bot's steps; the fallback says so and warns that tamabudhabi.com is not the government's site.
  - **Mauritius:** the search moved to onlinesearch.mns.global. Link and accepted screenshot addresses updated.
  - **Portugal:** the certidão permanente site refused our Bangladesh connection but opens from the US and Portugal. Not changed yet.
  - Results in `company-verification/captcha-inventory.md`, "Login check, 5 Dec 2026". Test guards added.
- **Checked by:** 363 tests pass, typecheck and lint clean.
- **Open:**
  - Portugal: does the page open in Bangladesh on mobile data?
  - Kuwait, Oman, Malaysia, Dubai: a person needs to run one search past the CAPTCHA to rule out a login behind it.
  - No country doc mentioned Tahaqaq, so no guide change.

## 2026-12-05 · Saudi employer check before applying: ZATCA's VAT check · agent for Angkon-Dutta-Joy

- **Why:** the KSA Visa tracker needs a visa or application number and the worker's passport. Someone who hasn't applied had no way to check the employer.
- **Done:**
  - **Saudi guide:** "Check the company exists" (Step 1, Before you pay anyone) now starts with ZATCA's public VAT check by the company's unified number (no passport, no login), then the CR certificate's QR code. Step 7, item 1 points to both. Facts CV0007-CV0011, 4 new sources. Rebuilt.
  - **Bot:** the Saudi reply lists the two checks that need no passport first, labelled "before you apply", and the visa tracker last, labelled "after the agency applies for your visa".
    - A screenshot whose status is unclear now gets the "what good looks like" line of the check whose page it shows.
    - The reader counts "Registered with VAT: Yes" as active.
    - The Saudi barrier list and `company-verification/captcha-inventory.md` name ZATCA's reCAPTCHA.
- **Checked by:** 363 tests pass, typecheck and lint clean; the ZATCA page opened from Bangladesh with no login; guide build passes. Angkon ran one live search by VAT number: the result columns match the manual.
- **Open:** a live search by CR National Number; whether it shows a struck-off CR. Household visas (driver, maid) have no company to check.

## 2026-12-05 · Saudi company check fixed: the Ministry's search needs a Saudi ID login · agent for Angkon-Dutta-Joy

- **Found:** the Saudi Ministry of Commerce's company search (`mc.gov.sa/…/Commercial-data.aspx`), which the bot and the Saudi guide sent workers to, now asks for a Saudi "Identity Number" and starts a Nafath login (Saudi Arabia's national digital ID app). Found when Angkon tested it on a phone from Bangladesh: it showed "Nafath Code 94".
  - A worker can't use it.
  - Typing a company number there may send a login request to a stranger whose iqama has that number.
  - The Ministry's service-description page still says "search by name or number", so our earlier research missed the change.
- **Done:**
  - **Bot (`navigator-bot/src/verify/catalog.ts`):** Saudi Arabia's official checks are now:
    1. the KSA Visa tracker (ksavisa.sa), which needs no login, only the visa or application number, the worker's own passport number and a picture code; it shows the sponsor, occupation and visa type;
    2. the QR code on the employer's new one-page CR certificate, whose page must end in gov.sa.
    - Fallback steps include "don't type a company number on the Ministry's own search" and BMET's free visa check.
    - Saudi's barrier in `access.ts` is now "login" plus "image CAPTCHA".
    - A test makes sure the catalogue can never point to `Commercial-data.aspx` again.
  - **Follow-up after Angkon's chat test:** the QR check no longer shows a link. The link went to the Ministry's Arabic news article, and mc.gov.sa may not open on phones in Bangladesh. A check's link is now optional for checks done on a paper.
  - **Screenshot check:** any screenshot from an official site now counts as the person's own search, not only register results. A visa-tracker screenshot answers the open session instead of asking for a screenshot again. Official hosts can now include whole domains, so Saudi accepts any address ending in gov.sa.
  - **Saudi guide (`countries/saudi-arabia/doc.md`):** "Check the company exists" (Step 1, Before you pay anyone) and the relative's-visa item 1 rewritten.
    - New sources: the live form (English and Arabic) and the Ministry's 25 May 2025 news on the QR certificate.
    - Facts CV0001-CV0006. Two Need to know questions. Rebuilt.
    - Details in `countries/saudi-arabia/notes.md`.
- **Checked by:**
  - 362 tests pass, typecheck and lint clean.
  - ksavisa.sa track-application opened from Bangladesh with no login (5 Dec).
  - The guide build passes.
- **Open:**
  - Which address the CR QR code opens, and whether it shows a suspended or struck-off CR: needs one real certificate.
  - Test every other guided country's page the same way (Kuwait, UAE, Italy, Portugal, Mauritius, Malaysia, Romania, Oman, Bahrain): another login may be hiding behind a form.
  - `global/dalal-scams` fact S0204 still describes the old search; its doc sentence is still true.

## 2026-12-05 · Employer check: CAPTCHA countries handled by the person's own search plus screenshot check · agent for Angkon-Dutta-Joy

- **Done:**
  - **Decision:** the bot does not solve or get around CAPTCHAs: no solving services, AI solvers or browser tricks. That breaks the registers' terms and the CAPTCHA providers' terms, and risks our server being blocked for every country. Company-check firms (OpenCorporates, Kyckr, Dun & Bradstreet) use official APIs or licences, not CAPTCHA solving. Full reasoning: `company-verification/captcha-inventory.md`.
  - **The person searches, the bot checks the screenshot:** for registers only a person can use (Saudi Arabia, Kuwait, UAE, Italy, Portugal, Mauritius, Russia, Malaysia, Romania, Oman, Bahrain, Laos):
    - **Chat:** "check company" now covers these countries. Before, it offered only the ones the bot searches itself. The bot gives the official page and steps, then asks for a screenshot of the result. A job offer or contract from one of these countries does the same.
    - **Session:** the bot keeps the company's country, name and number for 24 hours. Nothing about the person is kept.
    - **The screenshot is checked for three things:** the official website, the status, and whether it is the same company (by number, else by name; names in different alphabets go to the person to compare). A different company is a red flag.
    - **Countries the bot can search itself:** it also searches the register again, which catches an edited screenshot.
  - **API:**
    - `POST /api/v1/verify` with `needs_your_step`, and `/document` for such a job offer, now return `evidence.token`. The token is signed (HMAC-SHA256), valid for 24 hours, and nothing is stored on the server.
    - Sending the screenshot to `/api/v1/document` with `evidenceToken` returns a `comparison`. A forged token gets 400; an expired one gets 410.
    - `GET /api/v1/countries` now shows each register's barrier and its authorized route (`access`).
  - **CAPTCHA inventory:** `navigator-bot/src/verify/access.ts` and the doc.
    - Image CAPTCHA: Saudi Arabia, Romania, Oman, Russia.
    - AWS WAF puzzle: Kuwait.
    - reCAPTCHA: Italy (Enterprise), Portugal, Malaysia.
    - hCaptcha and a UAE Pass login: UAE.
    - Cloudflare Turnstile: Mauritius.
  - **Retries:** the document reader now retries twice, explicitly. The register client already retries once.
  - **Logs:** each document log now shows whether an evidence session was opened or answered, and the comparison result.
- **Where:**
  - `navigator-bot/src/docs/evidence.ts` (new), `src/docs/assess.ts`, `src/docs/flow.ts`, `src/conversation/check-flow.ts`, `src/conversation/pipeline.ts`, `src/web/verify-api.ts`, `src/verify/access.ts` (new), `src/app.ts`, `src/server.ts`;
  - `test/docs/evidence.test.ts`;
  - `company-verification/captcha-inventory.md`.
- **Checked by:**
  - 359 tests pass (15 new), covering the whole flow in the chat and through the API. Typecheck and lint are clean.
  - Live with Haiku 5.5:
    - A Saudi job offer opened a session.
    - An Arabic Ministry of Commerce screenshot was matched as the same company by CR number, with the official site confirmed and the "منتهي" (expired) status flagged.
    - The same screenshot against another CR number was flagged as a different company.
- **Tried and dropped:** CAPTCHA solving of any kind, for the reasons above.
- **Open:**
  - The chat check works only if `EMPLOYER_CHECK=on` on Render.
  - Authorized routes, each turning a country into a live automatic one: Wathq for Saudi Arabia (email 2), MOCI for Qatar (email 1), MNS for Mauritius (email 6), SSM for Malaysia (email 7), TAMM for Abu Dhabi.
  - Not yet tried with real phone screenshots from the Saudi, Kuwait or UAE pages.

## 2026-12-05 · Bot reads photos, screenshots and PDFs of job papers · agent for Angkon-Dutta-Joy

- **Done:**
  - **In the chat (WhatsApp, Telegram):** a person can send a photo, screenshot or PDF of a job offer, contract, visa, BMET permission letter, receipt or company-register result. The bot reads it, checks it and replies with a risk level (low, medium, high) and the reasons.
    - What is checked: fees to a person's own account (red flag), cash or any fee (warning), a visit visa offered for work (red flag), edits or names that don't match (red flag), pressure to pay fast, an expired licence, and, for a register screenshot, whether the website is the real official one and what the status says.
    - The employer named on the paper is looked up in the official register where we can (the same check as "check company"). Where only a person can search (Saudi Arabia, most of the Gulf), the reply gives the steps.
    - One document counts as one employer check against the daily limit. A file that can't be read is not counted.
  - **API:** `POST /api/v1/document` (multipart or base64 JSON) returns what was read, the checks, the risk and the ready-made message. Same keys and limits as `/api/v1/verify`. Listed in `/api/v1/openapi.json`.
  - **How it works:** a vision model (default `LLM_SMALL_MODEL`, Haiku 5.5; change with `DOC_MODEL`) only copies what is on the paper into fixed fields. It never judges. Every word the person reads comes from fixed English and Bangla texts in `src/docs/assess.ts`.
  - **Privacy:** the file goes to the AI provider and is dropped; it is never stored or logged. The model is told not to copy people's names or ID, passport, visa, phone or bank numbers, and its free-text notes are never shown or returned. History keeps only "[Sent a document: job_offer; risk high]". Privacy notice updated (`docs/PRIVACY.md`, `web/privacy.html`). The AI prompt no longer says the bot can't read documents.
  - Voice notes, videos and Word files still get "send text", now adding that photos and PDFs work.
- **Where:** `navigator-bot/src/docs/` (reader, assess, flow), `src/channels/handler.ts`, `src/conversation/pipeline.ts`, `src/web/verify-api.ts`, `src/config.ts`, `src/app.ts`, `.env.example`, `prompts/system.md`; tests in `test/docs/docs.test.ts`.
- **Checked by:**
  - 344 tests pass (22 new), typecheck and lint clean.
  - Live reads with Haiku 5.5 on 5 made-up samples, all fields right and every planted problem caught: a job offer with a visit visa and a fee to a personal bKash account; the same offer as a blurred, tilted phone photo (JPEG); a clean PDF contract (DBS Bank, found active in the Singapore register); an English register screenshot showing "Struck Off"; an Arabic Saudi register screenshot showing منتهي (expired), with a Hijri expiry date converted correctly. About $0.0005–0.001 and 4–7 seconds a document.
- **Tried and dropped:** nullable fields in the model's output: Anthropic allows at most 16, so empty text and 0 mean "not shown". A Hijri date copied as it is would look long expired, so only Gregorian dates from 1900 on are compared.
- **Open:**
  - Not yet tried on real phone photos of real documents, or on a real BMET permission letter. Team: please send a few (with personal details covered) to the Telegram bot and report anything wrong.
  - The web chat page has no upload button yet.
  - A file sent just before a server restart is not answered after it (the inbox keeps only text).

## 2026-12-05 · Employer check: Belarus switched on; names in another alphabet no longer flagged · agent for Angkon-Dutta-Joy

- **Done:**
  - **Belarus (No. 19 destination in 2026):** new source `by-grp`, the tax ministry's State Register of Payers. It searches by UNP (taxpayer number) through the public REST API the ministry documents in its own app. The user gave the go-ahead on sanctions.
    - Status values seen live on 5 Dec: Действующий (active), В процессе ликвидации (distressed), Ликвидирован (closed).
    - A UNP with no payer comes back as HTTP 400 "Нет данных по запросу" and is read as "not in the register", not as an outage.
    - The register's name search is behind a CAPTCHA, so it is never called.
  - **Fix for every country:** when a number is found and the person also sent a name in another alphabet, the names are no longer compared. Before, "Belaruskali" against "ОАО Беларуськалий" would have been a red flag ("number belongs to a company with a different name"). Now the reply asks the person to compare the registered name with their letter.
    - New `mainScript` and `sameScript` in `core/match.ts`.
    - The same applies to Greek names in Cyprus.
  - **Top 20 live now:** 5 countries (Singapore, Maldives, Cambodia, Cyprus, Belarus), plus France.
- **Where:**
  - `navigator-bot/src/verify/sources/by-grp.ts`, `sources.ts`, `service.ts`, `answer.ts`, `core/match.ts`;
  - `test/verify/source-by-grp.test.ts` and its fixtures;
  - `company-verification/hard-countries.md` and the status image.
- **Checked by:**
  - all 322 tests pass, including the contract test for the new source;
  - `verify:health` live from Dhaka: all 6 sources OK;
  - typecheck and lint clean.
- **Open:**
  - Jordan: cookie support.
  - Serbia and Mongolia: bulk loads.
  - Fiji: written approval.
  - Screenshot reading for the CAPTCHA countries.

## 2026-12-05 · Employer check: Maldives, Cambodia and Cyprus switched on; list of what the hard countries need · agent for Angkon-Dutta-Joy

- **Done:**
  - **Switched on** three registry searches that were built but off:
    - Maldives (No. 4 destination in 2026);
    - Cambodia (No. 13);
    - Cyprus (No. 18).
  - **Top 20 now live:** 4 countries (Singapore, Maldives, Cambodia, Cyprus), plus France outside the top 20.
  - **Terms decisions:**
    - **Cyprus:** the registrar's Disclaimer page (read 5 Dec) sets no limit on reuse, and the same data is CC BY 4.0 on data.gov.cy.
    - **Maldives and Cambodia:** no terms published. Switched on as a project decision (the user gave the go-ahead), with limits: one search per person's request, at most one every 2 s, result lists only (never the director pages), nothing stored. Both are being told by email; switch off if either objects.
    - **Fiji stays off:** its terms need the Government's written approval.
  - **Fixed in the status table:** Jordan, Belarus and Brunei were wrongly shown as "built". No source exists for them yet, so they now show "can build".
  - **New docs:**
    - `company-verification/hard-countries.md`: what each hard country needs, and from whom.
    - `company-verification/email-drafts.md`: 8 emails (Qatar MOCI, Wathq, Maldives, Cambodia, Fiji, MNS Mauritius, SSM Malaysia, BMET). None sent.
    - `company-verification/automation-status-2026-12-05.jpg`: the status table as an image.
- **Where:**
  - `navigator-bot/src/verify/sources/{cy-drcor,mv-mbr,kh-moc}.ts`;
  - `test/verify/sources-cy-mv-kh-fj.test.ts`;
  - `company-verification/`.
- **Checked by:**
  - `npm run verify:health` live from Dhaka: all 5 sources OK (fr, sg, cy, mv, kh) with `found_active`;
  - all 306 tests pass.
- **Tried and dropped:** the user asked for a CAPTCHA-bypass test (browser-use) while permissions are pending. Not built: getting past a site's bot check without the owner's permission is off-limits. CAPTCHA countries get screenshot reading instead (to build next).
- **Open:**
  - Jordan: cookie support, then a test from Render.
  - Serbia and Mongolia: bulk loads.
  - Belarus: BRAC's sanctions decision.
  - Fiji: written approval.
  - Screenshot reading for CAPTCHA countries.
  - Contact addresses still missing for Cambodia, Fiji, MNS, SSM, BMET and Kuwait.

## 2026-12-05 · Employer-check API: replies say they are UTF-8 · agent for Angkon-Dutta-Joy

- **Done:** every JSON reply under `/api/v1/*` now has `Content-Type: ...; charset=utf-8`. Before, Render sent plain `application/json` and Windows PowerShell 5.1 showed the Bangla as garbled Latin-1. The data itself was right.
- **Where:** `navigator-bot/src/web/verify-api.ts`; a test in `test/web/verify-api.test.ts`.
- **Checked by:**
  - all 306 tests pass, and the typecheck passes;
  - the two changed files lint clean (`biome check .` still fails on Windows line endings in `biome.json`, which this change didn't cause);
  - the live API was tested on Render on 5 Dec, before this fix: Singapore `found_active` (DBS Bank), Kuwait `needs_your_step`.
- **Open:** Kuwait's guided check still doesn't name the status words the MOCI page shows. It needs a screenshot of a search done by a person, because the page has a CAPTCHA.

## 2026-12-05 · Employer-check API (first version) and research for six more countries · agent for Angkon-Dutta-Joy

- **Done:**
  - **The API.** `navigator-bot` serves `POST /api/v1/verify`, `GET /api/v1/countries`, `GET /api/v1/sources` and `GET /api/v1/openapi.json`. It is on only when `VERIFY_API_KEYS` is set.
    - **Access:** keys are stored as SHA-256 hashes and made with `npm run verify:key`. Each key has its own per-minute and per-day limit. Errors are RFC 9457 problem details.
    - **Answers:** every country gets an answer. Where a register is switched on, it is searched. Where only a person can search, the reply is `needs_your_step` with the official page, what to type and what a good result looks like. Elsewhere, `cannot_check` says what to do instead.
  - **Countries.** `src/verify/catalog.ts` covers 30 destinations: the official top 20 for 2026 (OEP country-clearance report, checked 5 Dec 2026), plus Malaysia, France, the UK, Brunei, Japan, South Korea, Romania, Oman, Bahrain and Congo.
  - **Registers.**
    - **Switched on:** Singapore (ACRA open data on data.gov.sg; Open Data Licence), alongside France.
    - **Built but off** until their terms are cleared: Cyprus, Maldives, Cambodia and Fiji. Fiji also needs cookie support.
  - **Checker changes:** HTML and form requests; a number missing from a lagging or exact-format register is "couldn't confirm", never a red flag; a caveat is added to Singapore's "Registered"; the two ways of writing য় are evened out.
  - **Research.** Six more countries are in `company-verification/research/serbia-russia-belarus.md` and `laos-mongolia-congo.md`:
    - Serbia: free open data;
    - Belarus: free API, by tax number;
    - Mongolia: free data file, Cyrillic names;
    - Russia: the tax service's public pages;
    - Laos: a public search;
    - Congo (most likely Brazzaville): none.
    - Qatar's Business Map terms are unclear: ask the ministry.
- **Where:** `navigator-bot/src/verify/` (catalog, lookup, sources), `navigator-bot/src/web/verify-api.ts` and `verify-key.ts`, `src/server.ts`, `src/app.ts`, `src/config.ts`, `.env.example`, README, tests in `test/web/` and `test/verify/`; `company-verification/research/`.
- **Checked by:**
  - **Fact-check of the plan:** an independent agent corrected the top-20 list, the paid-only claim and the hosting limits.
  - **Code review:** an independent agent found no critical issues. Its 3 high findings were fixed: Singapore's false red flag and false "active", and false red flags from mistyped numbers in the switched-off registers. So were the medium ones (guidance order, the mode differing between endpoints, a bad number reported as "register down").
  - **Tests:** 305 pass; type check and lint are clean.
  - **Live run:** the API end to end with live Singapore lookups (DBS by number and Bangla country name, Singtel by name, a deregistered company as a red flag).
- **Tried and dropped:** calling Qatar's Business Map backend before reading its terms. The safety check stopped it, and it now waits for the ministry's answer.
- **Open:**
  - **Registers waiting:**
    - Cyprus, Maldives, Cambodia, Fiji (terms and emails);
    - Jordan (needs a test from the Render server);
    - Serbia and Mongolia (bulk files to load into Postgres; Serbia's server also needs a TLS intermediate certificate);
    - Belarus (a decision on sanctions);
    - the UK (Companies House key).
  - **Saudi Arabia, Kuwait, Oman, the UAE, Italy, Portugal and Mauritius** stay guided.
  - **API gaps:** quotas reset on restart; no stored audit log of API calls; the OpenAPI has no response schemas.

## 2026-12-05 · Bot answers: prompt fixes, Bangla formatting, number check, graded eval · agent for Angkon-Dutta-Joy

- **Done:**
  - **Prompt** (`navigator-bot/prompts/system.md`):
    - name the group each rule is for, never merging two groups' rules (the live Malaysia answer had turned "BOESL zero-cost places are free" into "don't pay anyone");
    - English digits and টাকা, never "Tk";
    - "খবর অনুযায়ী" in the same sentence as each news-only claim;
    - check the open questions before stating a rule for a year, group or country;
    - add no rule the guide doesn't state;
    - at most 3 questions when assessing;
    - examples in Bangla script, source lines naming real headings.
  - **Code:**
    - fixed texts (privacy notice, errors) are Bangla whenever AI answers are on;
    - the reply is tidied: Bangla digits become English, and a copied "(news report)" becomes "(খবর অনুযায়ী)";
    - one retry when the model returns no text;
    - each opened section's sources sent as one short line, about half the tokens.
  - **Number-check bug:** "1,54,000, 15 নভেম্বর" was read as one number 15400015, ranges ("25-45") and numbers on separate lines were joined, so correct answers were sent back for a costly retry.
  - **Eval** (`evals/run.ts`, `evals/checks.ts`): each answer graded by code (numbers in guide, length, Bangla, digits, "Tk", source line, ids, leaked markers, cost, time) and by a judge model (Opus 5.5) given the guide text the bot opened (required points, forbidden points, faithful, scope); `--prompt` compares prompt versions; waits out OpenRouter's rate limit.
  - **Eval data:** all 41 questions re-checked against today's guides: 23 corrected, the obsolete `search_words` column dropped. Audit with line numbers in `navigator-bot/evals/questions-audit-2026-12-04.md`.
- **Result** (41 questions, Sonnet 5.5, same grader, old prompt → new):
  - pass 7 → 10;
  - faithful to the guide 40% → 53%;
  - no scope errors 90% → 98%;
  - covers required points 43% → 50%;
  - mixed digits 22 → 0;
  - "Tk" 16 → 0;
  - copied "(news report)" 4 → 0;
  - about $0.036 an answer, 9 s on average.
- **Where:** `navigator-bot/` (prompts, src/ai, src/conversation, src/channels/handler.ts, evals, tests, README, docs/AI.md).
- **Checked by:**
  - an independent review agent (its 14 findings fixed, except the low-severity substring fallback in the number check);
  - 230 tests, type check and lint;
  - three full eval runs (about $15 in all).
- **Tried and dropped:** running 4 questions at once. New OpenRouter accounts get 20 requests a minute per model, so the eval now runs 2 at a time and waits.
- **Open:**
  - **Faithfulness** is still the weakest measure: most of the remaining failures are news-only claims stated without "খবর অনুযায়ী".
  - **Missing points:** many questions expect more points than a 180-word answer holds. Guide authors should review `must_include`.
  - **Rate limit on the live bot:** the same 20-a-minute limit applies to it. Set `LLM_FALLBACK_MODEL` on Render.
  - **Saudi guide:** two prices for a bought "fit" result (Tk 20,000-30,000 at l.825, Tk 30,000-80,000 at l.269).

## 2026-12-04 · Employer check: automation routes researched for all 48 countries · agent for Angkon-Dutta-Joy

- **Done:** seven research agents covered the 48 countries in `company-verification.xlsx` (Gulf, Middle East and Africa, Southeast Asia, East and South Asia, Europe, Americas and Oceania) plus the sources that cover many countries (BMET letters, GLEIF, OpenCorporates, paid services, visa checks). Each route was tested live with a real company, the site's terms were quoted, and each country was given a tier, from free official API down to fallback only. `automation-research.md` is the summary and the order of work; it replaces section 2 of `automation-plan.md`.
  - **Free and working:**
    - **No key:** Singapore, Ireland, Cyprus, Romania (by tax code), Japan (bulk), Canada, Australia, New York and Texas.
    - **Key or IP registration first:** the UK (Companies House key, planned), Taiwan (register our server's IP) and Thailand (by number; blocked from Bangladesh).
  - **Free after approval:** Denmark, Greece, New Zealand, Austria (through a partner).
  - **Paid only:**
    - Saudi Arabia: Wathq, from SAR 5,000, and a Saudi ID holder must open the account.
    - South Africa: CIPC.
    - Malaysia: SSM, price on enquiry.
  - **Official search with no CAPTCHA:** Brunei, Cambodia, Maldives, Jordan, Bahrain, Nepal, Kyrgyzstan, Fiji, Germany (60 an hour).
  - **Guided self-check (CAPTCHA):** Saudi Arabia (free route), Kuwait, Oman, Malaysia, Dubai, Indonesia, Mauritius, China, Italy, Hungary, Portugal, Spain.
  - **Fallback only:** Qatar, the UAE federal register, Lebanon, Iraq, Iran, Egypt, Algeria, India.
- **Where:** `company-verification/automation-research.md`, `company-verification/research/` (one notes file per region, plus the brief). Test downloads and sample BMET letters stayed outside the repo (some letters list workers' passport numbers).
- **Checked by:** live tests by each agent on 4 Dec 2026, from Bangladesh and US servers. Not yet re-tested from the bot's host (Render, Singapore), and not yet checked by an independent agent.
- **Tried and dropped:**
  - **Second sources:** GLEIF found 1 of 16 real employers from the letters. OpenCorporates has no data for Saudi Arabia, Qatar, Kuwait, Oman or Jordan. Didit's Gulf data is not from the national registers.
- **Open:**
  - **Data:** BMET stopped posting permission letters after 10 Dec 2025; someone must ask BMET or OEP for the data.
  - **Testing:** re-test every "blocked from here" site from Render.
  - **Decisions:** Wathq and a Saudi partner; SSM's price; whether to reuse session tokens from public pages (Abu Dhabi TAMM, Sri Lanka).
  - **Sheet updates:** Nepal and Kyrgyzstan were wrong in the sheet; update it.
  - **Not checked:** Firecrawl credits ran out midway, so a few pages are unchecked (listed in the file).

## 2026-12-04 · Bot AI step: contents-then-read instead of search, prompt caching, Bangla-only answers · agent for FiazAbrar

- **Done:** first runs of the AI step with a real OpenRouter key (Claude Sonnet 5.5 for answers, Haiku 5.5 for memory).
  - **No keyword search.** The AI tool `search_guides` is gone. The system prompt now carries the contents lists of the shared guides (about 4,300 tokens) and of the chosen country (1k to 3k tokens); the model picks sections by heading and opens up to 6 at once with `read_sections`. `list_guide_sections` remains for switching country.
  - **Prompt caching** (OpenRouter's documented Anthropic setup): a 1-hour cache point after the fixed part of the prompt, shared by everyone, plus automatic 5-minute caching for each conversation and its tool steps. Measured cost per answer went from about $0.10 to $0.03–0.04 once the fixed part is cached.
  - **Answers always in Bangla script**, whatever the person writes in (`prompts/system.md`, Language).
  - **Reply cap** raised from 900 to 1,500 output tokens: Bangla answers were cut off mid-line at 900.
  - **`docs/AI.md`**: OpenRouter account and spend checks, models and prices, how an answer is found, caching, measured costs, limits, settings.
- **Where:** `navigator-bot/src/ai/`, `prompts/system.md`, `docs/AI.md`, `README.md`, `.env.example`, `src/config.ts`, `test/ai/ai.test.ts`; branch `bot-ai`.
- **Checked by:** lint, type check, 186 tests; about 10 real questions through the web chat and a test script, with OpenRouter's reported cost and cache tokens per answer. The 41-question eval has not been run yet.
- **Tried and dropped:** a 1-hour cache on everything cost more ($0.054 against $0.041 an answer), because every tool step writes new text at 2x; kept 1 hour only for the shared fixed part.
- **Open:** answer quality needs tuning through dogfooding; the fixed texts (welcome, errors) still follow the message's script, so Banglish users get them in English; `evals/questions.csv` `search_words` is left from the search design; Haiku's memory update failed once with "No output generated" (not yet looked into).

## 2026-12-02 · Employer check: fixes from two independent code reviews · agent for Angkon-Dutta-Joy

- **Done:** two independent developer-agent reviews of the employer check (first 6.5/10, then 7.5/10 on the fixed code). Every finding is fixed except those under Open.
  - **Wrong "found and active" (the worst case):**
    - A real number with a partly different typed name ("Orange Recruitment" for ORANGE) is now "couldn't confirm: different name".
    - A completely different name is a red flag.
    - A number checked with no name, or a name with a one-letter slip, now tells the person to compare the registered name word for word.
    - A name alone counts as "found" only with one exact match among all the register's results. A one-letter slip, several matches, or results cut off after the first page give "couldn't confirm".
    - The match score now reflects how close the spelling is.
    - One-letter words and digits now count ("Groupe A" ≠ "Groupe B", "Trading 2" ≠ "Trading 3"). A lone bracketed letter such as Brunei's "(B)" is still dropped.
    - Dotted abbreviations are joined into one word, and Gulf legal forms were added (KSC, QSC, SAOG, SPC, WLL, PJSC…).
    - Acronyms are shown but never matched as names.
  - **Wrong red flag:** a company that hid its details (no name, or a register publication status other than published) is now "couldn't confirm", by number alone and with a typed name.
  - **One person switching the check off for everyone:**
    - A refused query (HTTP 4xx) no longer pauses the register.
    - Names under 3 letters, or that read like sentences, are asked again and never sent.
    - A check the register couldn't answer doesn't use up the person's daily limit.
    - Each register has a daily budget, and a call that would wait over 3 s is refused at once.
    - Replies over 2 MB are refused.
  - **The flow:**
    - A question mid-check (or a second answer that doesn't fit) ends the check, and the message is answered as usual.
    - "cancel" works inside a short phrase, but "stop" only as the whole message ("One Stop Trading" is a name).
    - When several messages arrive together, the last line is taken as the name.
    - The saved step, country and language are validated.
    - The check state is cleared only after the result, so a restart repeats the check rather than losing it.
  - **Masking:**
    - Card-length numbers (13+ digits) are never kept, even when their check digit is valid.
    - A number cut out of a longer run (a pasted phone number) is not read as a company number.
    - The bot asks for the 9-digit SIREN.
  - **Other:**
    - The French register's reply is validated with zod.
    - The register's terms are enforced at runtime.
    - The cache key uses the number in its standard form.
    - Invisible and direction-changing characters are removed from registry text.
    - `verify_log` records each source's version.
  - **New `.github/workflows/verify-health.yml`:** a daily live check (07:30 Bangladesh time). The known company must come back active with every status value understood; a failure opens or updates a GitHub issue.
- **Where:** `navigator-bot/src/verify/`, `src/conversation/check-flow.ts`, `pipeline.ts`, `guard/guard.ts`, `.github/workflows/verify-health.yml`, README. Tests: `test/verify/review-fixes.test.ts` (one test per finding), plus additions to the other test files and to `match-eval.csv`.
- **Checked by:** 221 tests pass (35 new); type-check and lint are clean on `src/` and `test/`. Live runs: `verify:health` passes, "Orange Recruitment" with Orange's number gives "couldn't confirm", and "Oranges" gives found plus the spelling reminder.
- **Tried and dropped:** keeping SIRET (14 digits) out of masking. It is the same length as a payment card, so the bot asks for the SIREN instead.
- **Open:**
  - **Trade names:** sign names and the bracketed trade name of sole traders are not yet matched (review N5). Today such a name gives "couldn't confirm" or a mismatch warning, never "found".
  - **Hidden-company fixture:** it is modelled on the register's empty record. A real non-published company's reply is still to capture.
  - **Daily budget:** it lives in memory and resets when the server restarts.
  - **Health check:** it tests the number path only.
  - **Number masking exception:** it changes nothing for France (a SIREN never looked like a personal number). It is kept for Brunei, Japanese and Korean numbers.

## 2026-12-02 · Employer check in the bot, first slice (France) · agent for Angkon-Dutta-Joy

- **Done:** `navigator-bot` can now check an employer in an official business register. It is off unless `EMPLOYER_CHECK=on`. The work follows `company-verification/build-plan.md` (version 2, written after an independent review).
  - **The checker** (`src/verify/`): a shared contract, with one file per register. It runs over plain HTTP with a list of allowed hosts, a per-register pace, one retry and a circuit breaker.
  - **Name matching:** names are cleaned, legal forms kept as a separate feature, and similar words compared with Jaro–Winkler.
  - **Verdicts** follow fixed rules: a red flag only for a closed company, a number not in the register, or a number belonging to a different name; "couldn't confirm" for a name not found or several candidates; "couldn't check" when a register fails. Failures are never cached.
  - **Answers** come from fixed Bangla and English templates. They link to the register, give the date and quote its status words, never say "safe", and always say the check doesn't prove the job is real.
  - **First register:** France, through the government's open company API (no key; terms read on data.gouv.fr).
  - **The bot flow** (`src/conversation/check-flow.ts`): "check company" or "কোম্পানি যাচাই" asks country → number (or "no") → name, with the state kept in the database. It sends "checking…" first on WhatsApp and Telegram, keeps the language the check started in, and has a 10-a-day limit per person (`GUARD_CHECKS_PER_DAY`).
  - **Masking:** a valid company number is kept out of personal-number masking only while the bot is asking for the number. Without this, the bot erased Brunei, Japanese and Korean company numbers as passport or NID numbers.
  - **Anonymous log:** a new `verify_log` table (no user key; kept 12 months) and the `users.check_flow` column, in migration `0001_employer_check`.
  - **Docs:** README, `.env.example`, `docs/PRIVACY.md` and `web/privacy.html` updated.
- **Where:** `navigator-bot/src/verify/`, `src/conversation/check-flow.ts`, and small changes in `pipeline.ts`, `safeguards.ts`, `channels/handler.ts`, `app.ts`, `config.ts`, `guard/guard.ts`, `memory/store.ts` and `db/schema.ts`. Tests are in `test/verify/` and `test/conversation/check-flow.test.ts`. The plan is in `company-verification/build-plan.md`.
- **Checked by:**
  - **Tests:** 186 pass, 81 of them new. They cover:
    - the contract every register must pass;
    - a labelled name-matching set (`match-eval.csv`, 32 pairs, including real BMET-letter employers and spelling slips);
    - verdicts on saved replies;
    - the bot flow end to end.
  - **Static checks:** type-check is clean, and lint is clean on `src/` and `test/`.
  - **Live runs:** `npm run verify:health` passes. Live checks found Orange as active, Thomas Cook Voyages as closed, and Peugeot's number typed with the name "Orange" as a mismatch.
- **Tried and dropped:**
  - **An AI tool for the check:** the bot has no AI key yet, and fixed answers can't be talked into a wrong verdict.
  - **Holding the UK sponsor register in memory:** too large for the free plan. It goes into Postgres in the UK step.
  - **Brunei before its registry has replied:** its search service is not documented as public, so the registry should be asked first.
  - **One labelled pair** ("Al Tanfeeziah" vs "Altanfeeziah") stays "possible": cautious is right for a name-only check.
- **Open:**
  - **UK:** the sponsor register (no key needed); Companies House waits for a free API key, which the user must register for.
  - **Brunei:** after an email to its registry.
  - **Health checks:** a nightly GitHub Actions health check, and health results that switch a register off automatically (Postgres).
  - **BMET letters:** comparing with BMET letters once the letter table exists.
  - **Wording:** the user should approve the answer wording before `EMPLOYER_CHECK` is turned on in production.
  - **Windows line endings:** on Windows, `npm run lint` also reports line-ending differences in 8 untouched files (CRLF working copies). CI on Linux is unaffected.

## 2026-12-02 · Company check sheet: official registries for 48 countries; automation plan · agent for Angkon-Dutta-Joy

- **Done:**
  - New `company-verification/company-verification.xlsx` with four tabs:
    - **Company check:** for each of the 21 country docs and 27 other destinations, the official business registry search link, access, search fields, what it shows, the labour-ministry employer check where one exists, and notes on the company searched and the date.
    - **How to check:** the method agreed with the user: check the registry and the labour list, then match the employer's name, number and city against the BMET permission letter.
    - **Letter test:** 8 employers from real BMET letters; 7 found and matched (Brunei 3, Cambodia 2, Singapore, Japan), and the UAE one not found.
    - **No public search:** fallback steps and the Bangladesh labour-wing contact for the 20 countries without a usable search.
  - `note.md`: a short summary, plus rules to keep in mind when building the bot.
  - `automation-plan.md`: a draft plan to automate employer checks, starting with the 21 country docs.
  - Also in this commit, at the user's request: the BRAC IT WhatsApp setup tutorial (`navigator-bot/docs/BRAC-IT-WhatsApp-Setup-Tutorial.*`, `bracit-setup.html`, `setup-guide-img/`) is removed. It was deleted locally before this work.
- **Where:** `company-verification/`; `navigator-bot/docs/` (deletions).
- **Checked by:**
  - Every registry link was opened and searched with a real company. Blocked sites were retried in the browser.
  - Four independent checker agents then re-checked all 48 rows: 1 row was wrong (Qatar access) and 22 had minor issues, all fixed. Their scores were 7, 7.5, 8 and 8 out of 10.
  - Result: 22 rows verified, 10 partial, 16 blocked.
- **Tried and dropped:**
  - Firecrawl: its daily credits ran out mid-pass.
  - Spain's BOE BORME search covers only companies that published a notice, so it is kept as a second link, not the main one.
  - Dubai's licence and directory searches return nothing even for big names.
- **Open:**
  - **Blocked countries:** 16 are still not verified (CAPTCHA, login, or blocked outside the country), including Saudi Arabia, Kuwait, Oman, Jordan and Malaysia. The Saudi and Malaysia letter tests need a person to type the CAPTCHA.
  - **Wrong country in `agencies/activity.csv`:** 3 Brunei letters are filed under Jordan, South Korea and UAE.
  - **Automation plan:** decisions listed in its section 7.

## 2026-11-24 · Bot reads indented Need to know blocks; open questions kept out of search and previews · agent for Angkon-Dutta-Joy

- **Done:** the bot missed every `> **Need to know**` block indented under a numbered step (449 of 1,977 in the guides): their questions reached the AI as plain text without the "never state as fact" label. `src/kb/parse.ts` now finds them (sections flagged with open questions 1,487 → 1,686; raw blocks left 256 → 0; section count unchanged at 3,633). Open questions no longer match a search or appear in a test-mode preview, where the AI-only label "OPEN QUESTIONS (not confirmed…)" was being shown to people; the AI still gets them in full through `read_section`.
- **Where:** `navigator-bot/src/kb/parse.ts`, `src/kb/index.ts`, tests in `test/kb/`. The rules file is not touched because pull request #17 moves `KB-STRUCTURE.md` into `CLAUDE.md` ("What the bot reads"); once it merges, its open-questions rule should say a block indented under a numbered step counts too.
- **Checked by:** 105 tests pass (3 new); `npm run eval` unchanged (test mode 21/38, AI search 35/38); `npm run kb:check` against `main` passes.
- **Tried and dropped:** retuning search ranking (BM25 length weight b = 0.75/0.5/0.3, heading boost 4/2/1) so the Saudi Wafid section beats "Medical treatment visa" for a Bangla medical question: no setting changed the eval for the better (one was worse) and none put Wafid first. The cause is word matching, not tuning; the AI path already finds Wafid for this question.
- **Open:** test mode still lists "Medical treatment visa" first for "সৌদিতে মেডিকেল কিভাবে করব?".

## 2026-11-24 · Bot eval set corrected; Bangla and Banglish search words · agent for Angkon-Dutta-Joy

- **Done:** `evals/questions.csv`: 8 out-of-date expected sections updated to the current headings and 4 expected answers that the guides now contradict rewritten (Malaysia Q02 and Q09, Saudi PDO Q17, house-driver price Q37); new `search_words` column with the English keywords a model would send, written blind to the answers. `evals/run.ts`: splits several expected sections on `;`, no longer counts a parent section as a hit, and reports test mode (top 3) and the AI's search (top 8 per query) per language. New `src/kb/synonyms.ts`: Bangla (with case endings) and Banglish words also search for the English words the guides use, and Banglish filler words are ignored. Result on the 38 questions with a section: test mode 14 → 21 (Bangla 3 → 10, English 9 → 10, Banglish 2 → 1); AI search words 35/38 before and after.
- **Where:** `navigator-bot/` (`evals/`, `src/kb/`, `src/conversation/answerer.ts`, README); research and plan in this session (industry RAG practice, Bangla retrieval, peer migrant bots, an independent review).
- **Checked by:** `npm run eval` before and after each change; 102 tests pass (5 new); type-check; lint on the changed files. An independent agent audited every expected section against the current `doc.md` headings.
- **Tried and dropped:** typo tolerance (English 10 → 8, fixed no typos); searching the shared guides in test mode (English 10 → 3, general sections crowd out the country's); adding embeddings now (the AI's English keywords already find 35 of 38, so deferred until pilot data shows misses).
- **Open:** connect OpenRouter and compare models on the eval; the authors should review the 41 questions (`reviewer_ok` is empty); Banglish Q10 now shows a visit-visa "Cost" section first in test mode.

## 2026-11-24 · Official-source research on the docs built from news; agency-flag check · agent for FiazAbrar

- **Done:** the official research pass CLAUDE.md requires on the six country docs and three global docs first built from Prothom Alo: about 1,280 facts from official sources (US 127, Canada 155, UK 220, India 107, Lebanon 96, Greece 96, money 126, services 127, other destinations 230), Need-to-know questions answered where official pages answer them, news claims replaced where official sources differ. Also: the 23 Nov articles checked for agency flags (one new row, Lamisa Enterprise); the Illegal routes doc's US visa-bond section and the FAQ's PKB loan lines aligned with the official pages; plans.md records the one-file-per-doc restructure.
- **Where:** the nine doc folders, `agencies/`, `global/illegal-routes`, `global/faq`; trace in `passes/2026-11-24-official-research/` (briefs, checker verdicts, agency-flag outputs, `PAGES-TO-DOWNLOAD.md`).
- **Checked by:** an independent check of every new or changed sentence, including that each official quote is in its saved page, each official source is official, and OCR'd or scanned text matches the image; 102 fixes applied.
- **Tried and dropped:** treating a third party's copy of an official page as official (AILA's copy of the State Department notice is now marked unofficial); deleting true statements that lacked a fact (the fact was logged from the saved source instead).
- **Open:** about 30 pages blocked automated reading (`PAGES-TO-DOWNLOAD.md`; the most important are Bangladesh Bank's skills-loan circular, the live State Department pages and BMET's country statistics). Some quotes were retyped from scanned PDFs and checked by eye. The one-file-per-doc restructure waits for the wider repo restructure.

## 2026-11-24 · Navigator bot rebuilt in TypeScript on Chat SDK and AI SDK · agent for Angkon-Dutta-Joy

- **Done:** the bot in `navigator-bot/` is rewritten in TypeScript (Node 26 LTS) on Vercel's open-source Chat SDK (WhatsApp, Telegram and web adapters, Postgres state) and AI SDK (OpenRouter), as agreed with Abrar on 23 Nov ("don't reinvent the wheel"). Everything the Python bot did is kept: guide discovery and parsing, citation markers, open questions, safe swap, GitHub sync, the pull-request check, abuse limits and budgets, web chat with Turnstile, Telegram commands, test-mode replies. New: memory in the style of Claude Code (profile card, running summary, token-budgeted recent messages), retention of 90 days for messages and 12 months for the profile (was 30 days), a privacy notice in the first reply, fixed messages in Bangla and English, phone/NID/passport/card numbers removed before storage, a restart inbox so no reply is lost, Sentry alerts, the AI step with read-only tools and a number check (switched on by `OPENROUTER_API_KEY`), and an eval runner. The Python code is removed.
- **Where:** `navigator-bot/` (README, `.env.example`, `docs/PRIVACY.md`, `docs/bracit-setup.html` updated), `KB-STRUCTURE.md` (country names now in `src/kb/countries.ts`; a deliberate rename is confirmed with `KB_ACCEPT_COMMIT`), `.github/workflows/bot-ci.yml` (new: lint, type-check, tests, Docker build) and `bot-kb-check.yml` (now Node).
- **Checked by:** 86 automated tests (unit, embedded Postgres, end to end: a signed WhatsApp message answered once despite a repeat delivery, Telegram /start, web session and streamed answer, cross-site refusal; AI layer with a mock model). Parity: the TypeScript parser gives the same 29 guides and 3,573 sections as the Python one, text identical. The PR check passes against `main`. Web chat tried in a browser. Not yet: live WhatsApp and Telegram with real tokens, the Docker image on a server, a real AI model.
- **Tried and dropped:** pnpm (its installer is broken on the PC; npm comes with Node); rewriting the web page in React (the existing page is reviewed, accessible and small; it was moved to TypeScript instead, about 10 KB of script); a guessed default AI model (LLM_MODEL must be set with the key).
- **Open:** live test on the PC, then Phase B deploy (Neon, Render, Turnstile, UptimeRobot, Meta webhook switch). The AI step waits for an OpenRouter key and the model comparison. BRAC IT's answers in `docs/bracit-setup.html` part 15.

## 2026-11-23 · Bot reads every guide automatically; structure rules and a pull-request check · agent for Angkon-Dutta-Joy

- **Done:** the navigator bot now finds every folder with a `doc.md` by itself (countries under `countries/`, everything else shared), so new guides and countries such as `global/` and the UK, US, Canada, Greece, India and Lebanon need no bot change. Added `KB-STRUCTURE.md` (what the bot reads), a pointer to it in CLAUDE.md, and the pull-request check `.github/workflows/bot-kb-check.yml`, which fails if a guide on `main` would disappear, lose more than half of its sections (when it has 20 or more), or have no text. The live bot applies the same rule before swapping in a new index and otherwise keeps the last good one.
- **Where:** `KB-STRUCTURE.md`, `CLAUDE.md`, `.github/workflows/bot-kb-check.yml`, `navigator-bot/`.
- **Checked by:** the check run against `main` (29 guides, all readable); a deliberately broken copy (Saudi folder deleted, Qatar cut to 4 sections) was refused and the old index kept; a fresh server start pulled all 29 guides from GitHub in 12 seconds.
- **Tried and dropped:** a fixed list of guide folders in the bot (it silently missed `global/` when the cross-country doc was split).
- **Open:** a deliberate rename or deletion of a guide needs `python -m app.kb_index --force` on the server after merge; tell the bot team first.

## 2026-11-23 · Prothom Alo archive into the global docs; three new global docs · agent for FiazAbrar

- **Done:** about 2,115 new facts in the global docs: Illegal routes (465), FAQ (188), Departure bottlenecks (181), Dalal scams (116), and three new docs, Sending money home (428), Services for migrants and their families (357) and Other destinations (380, 24 countries). `questions.md` synced. The article-by-article coverage ledger added to the dataset: 1,904 stories, none unaccounted for.
- **Where:** `global/`; `datasets/prothom-alo-migration/coverage/ledger.csv`; trace in `passes/2026-11-23-prothom-alo-global/`. README, CLAUDE.md and the navigator bot list the new docs.
- **Checked by:** an independent final check of every new or changed sentence in all seven docs, including the FAQ against the fuller docs; 98 fixes applied. Conflicts settled from sources and recorded in each `notes.md`.
- **Tried and dropped:** putting remittance and service articles into the FAQ (too many; they got their own docs); a few cross-references that pointed to headings in another doc as if they were local (fixed in the final check).
- **Open:** the three new docs cite news only. PKB's language-loan page (pkb.gov.bd blocks automated reading) would settle whether Bangladesh Bank's 9% skills loan replaced PKB's 11% language loan. The 1,495 rejected stories with a single weak migration keyword were not checked.

## 2026-11-23 · Prothom Alo archive into the country docs · agent for FiazAbrar

- **Done:** about 1,960 new facts from Prothom Alo (2024 to Nov 2026) in 15 existing country docs (largest: Italy 416, UAE 185, Japan 115) and six new first-version docs built from the reporting: United States (221), Canada (167), United Kingdom (163), India (141), Lebanon (89), Greece (88). `questions.md` synced for every changed doc.
- **Where:** `countries/`; trace in `passes/2026-11-23-prothom-alo-countries/` (briefs, ledgers, checker verdicts, scripts); METHOD.md section 12 (the simplified process).
- **Checked by:** an independent final check of every new or changed sentence in all 21 docs; 245 fixes applied. Conflicts settled from sources and recorded in each `notes.md` (for example Kuwait nurse pay and experience settled on BOESL's circular; Oman's September 2023 departures on BMET's count; women need no mahram for Umrah, per Saudi Arabia's Hajj minister).
- **Tried and dropped:** the five-step draft, check, log, write and check pipeline of the earlier passes (too many hand-offs; replaced by section 12); leaving source conflicts for a human (Abrar asked that agents settle them).
- **Open:** the six new docs have no official sources yet; their "Need to know" bullets are the research list. PKB's loan page (pkb.gov.bd) blocks automated reading and would settle whether the 9% skills loan replaced the 11% language loan.

## 2026-11-23 · Work log started · agent for FiazAbrar

- **Done:** this file, with entries back-filled from the commit history and pull requests #1 to #10; a rule in CLAUDE.md that every change adds an entry; a pull-request check that enforces it.
- **Where:** `LOG.md`, `CLAUDE.md` ("Work log"), `.github/workflows/log-check.yml`, `tools/check_log.py`.
- **Checked by:** the check script run against this branch and against a branch with a doc change and no log entry.
- **Open:** the back-filled entries before 22 Nov are summaries of commit messages; collaborators can correct or add to their own.

## 2026-11-23 · Prothom Alo archive as an open dataset · agent for FiazAbrar

- **Done:** `datasets/prothom-alo-migration/`: all 27,907 stories the migration searches returned (1 Jan 2024 to 22 Nov 2026, full text, compressed), the 1,787 flagged as migration-related, the extractions (8,542 facts, 184 scam cases, 262 agency flags) and the harvester and filter scripts, with a README for every file and field.
- **Where:** pull request #10 (open).
- **Tried and dropped:** keeping the archive private; Abrar decided to publish it in full, since the pages are public.
- **Open:** a coverage ledger (which pass used each article, or why not) to be added when the current passes finish.

## 2026-11-23 · Cross-country doc split into four global docs · agent for FiazAbrar

- **Done:** `cross-country/` became `global/faq`, `global/dalal-scams`, `global/departure` and `global/illegal-routes`, one per part of the old doc; no sentence rewritten; facts and sources follow the doc that cites them; 26 cross-references rewritten to name the other doc. README, CLAUDE.md and the navigator bot updated.
- **Where:** pull request #9 (open); trace in `passes/2026-11-23-global-modules-split/`.
- **Checked by:** each doc builds with no citation errors; every source file of the old folder accounted for.

## 2026-11-23 · Method written down; open questions synced · agent for FiazAbrar

- **Done:** `METHOD.md` (how docs are researched, written and verified, sections 1 to 11) and `passes/` (briefs, drafts, checks and scripts of each archive pass, with a fact-prefix register); 104 new open questions added to the `questions.md` files.
- **Where:** pull requests #6 and #8 (merged).

## 2026-11-23 · Malaysia and Saudi Arabia: the rest of the Prothom Alo reporting · agent for FiazAbrar

- **Done:** 912 claims drafted from the archive, 901 cited (prefixes MP, SP, CQ); 70 fixes from the final check applied; Saudi attestation rule corrected (one-worker letters exempt since 22 Dec 2024); Malaysia medical instruction updated to the 19 Nov position.
- **Where:** pull request #7 (merged); `passes/2026-11-23-prothom-alo-malaysia-saudi/`.
- **Checked by:** independent claim check, then a sentence-by-sentence final check.
- **Tried and dropped:** a separate claim-check stage before writing; dropped later as it duplicated the final check.

## 2026-11-23 · Agency red flags from the archive · agent for FiazAbrar

- **Done:** 70 new press-flag rows (prefix PF) in `agencies/flags-press.csv`; RL numbers matched only when printed, exact, or backed by owner, address or official action; other matches listed as unconfirmed.
- **Where:** pull request #5 (merged); `passes/2026-11-23-prothom-alo-agency-flags/`.

## 2026-11-22 to 23 · Prothom Alo scam and harm cases · agent for FiazAbrar

- **Done:** scam sections of the cross-country doc from 184 case reports (pull request #3: 106 claims), then every remaining scam and harm case (pull request #4: 987 claims, 978 cited, 128 fixes from the final check).
- **Where:** pull requests #3 and #4 (merged); `passes/2026-11-22-prothom-alo-scams-1/`, `passes/2026-11-23-prothom-alo-scams-2/`.
- **Tried and dropped:** the first pass used only about 48 of 111 cases; Abrar asked for full coverage, and every case was then used.

## 2026-11-22 · Prothom Alo archive harvested and extracted · agent for FiazAbrar

- **Done:** 27,907 stories from Prothom Alo's public search API (2024 to 22 Nov 2026); 1,787 flagged by a rule-based filter; 1,597 read in full by AI readers (1,394 relevant, 8,542 facts).
- **Where:** `passes/2026-11-22-prothom-alo-harvest-and-extraction/`; the data itself in pull request #10.
- **Tried and dropped:** harvesting from 2009 (too much for the value; restarted from 2024); one keyword pass (Bangla search matches whole words only, so a second pass with 245 inflected forms and a third for Bangladeshis abroad were added); reading only parts of articles (replaced by full reads).

## 2026-11-22 · Navigator bot · Angkon-Dutta-Joy

- **Done:** `navigator-bot/`, a WhatsApp bot that answers from this knowledge base, then Telegram too; six contradictions found by the bot's prompt test fixed in Saudi Arabia and the cross-country doc.
- **Tried and dropped:** cloud-hosting work committed by mistake and reverted.

## 2026-11-19 · South Korea, Japan, Brunei, cross-country doc · bsaisl4

- **Done:** new docs for South Korea, Japan and Brunei; the cross-country doc (FAQ, dalal scams, departure bottlenecks, illegal routes).

## 2026-11-17 · Reverification · Angkon-Dutta-Joy

- **Done:** a reverification pass over the knowledge base.

## 2026-11-10 to 14 · Italy, Kyrgyzstan, Cambodia, Singapore, Oman, Jordan · Angkon-Dutta-Joy, bsaisl4

- **Done:** Italy (14 research agents, 1,657 facts, 449 sources, then 162 facts from team-saved official files), Kyrgyzstan (1,098 facts, 313 sources) and Cambodia (1,347 facts), each checked to zero failures over several rounds with a coverage audit (Angkon-Dutta-Joy); Singapore, Oman and Jordan, with plain-language "Start here" sections for Singapore and Oman (bsaisl4).
- **Open:** pull request #2 (bring Jordan, Singapore and Oman in line with the repo norms) is still open.

## 2026-11-08 to 09 · Qatar, UAE, Maldives, Kuwait; clarity rewrite · Angkon-Dutta-Joy, FiazAbrar

- **Done:** Qatar, UAE, Maldives (1,120 facts, 337 sources, checked to zero failures in four rounds) and Kuwait (1,557 facts, 432 sources); a three-step clarity rewrite of the early docs (338 to 214 to 128 failures, then each section fixed and checked).

## 2026-11-07 to 08 · Rules, build and agency list · FiazAbrar

- **Done:** one shared CLAUDE.md and toolset; the five-part Background; "form follows function"; Need to know as its own block; numbered headings with fixed links; specific cross-references the build links; superscript citations and a Contents list; the agency list (179 most active agencies with cited red flags, then v2 with the visa-sale chain); open-questions files per country.

## 2026-11-06 to 07 · Repository started · FiazAbrar, Angkon-Dutta-Joy

- **Done:** method, the Saudi Arabia doc and shared sources (FiazAbrar); Malaysia (Angkon-Dutta-Joy, pull request #1).
