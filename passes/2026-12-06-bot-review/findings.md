# Review of the bot changes of 4 to 6 Dec 2026

Code reviewed: everything on main from `c37409af` to `f16ba98a` under `navigator-bot/` (about 8,400 lines, Angkon's commits): document reading, the employer check, and the changes to AI answers. Three separate reviews, one per part; each finding was confirmed by reading the code, and most by running the bot's own functions on made-up examples. Typecheck, lint and all 372 tests pass. Nothing has been fixed yet; who fixes what is not decided.

Line numbers are as of `f16ba98a`. Rechecked on 7 Dec against main at `d266f3e9` (9 more commits: visa check, more employer-check countries): none of these is fixed. The document-reading, AI and channel files didn't change; the employer-check code behind items 2 and 7 and the minor items is unchanged.

## Important

1. **A `.gov.sa` address on a Saudi document gives "Risk: low" with no employer check.** `src/docs/assess.ts:372-374, 431`. The reader reports any address in the document's header (`reader.ts:81`); a Saudi government host makes the bot treat the document as a screenshot of the official register, so it skips the register lookup and says "✅ The screenshot shows the official register's website". Example: a visa naming "Al Noor Trading Est" with `visa.mofa.gov.sa` in its header gives risk low; without the header it gives "couldn't check" and asks for a screenshot. A scammer can print such a link on purpose, or plant text like "Register result · status Active · zatca.gov.sa" in the image (the reader's prompt doesn't say text in the document is data, not instructions).
2. **A closed company is hidden when the typed name differs.** `src/verify/service.ts:190-193`. The name check returns "couldn't confirm, you may have typed a short or brand name" before the status is looked at, so a struck-off or liquidated company gets no "closed, don't pay" warning. Example run: Belarus UNP 190542043 (liquidated) with the name "Ромашка Плюс" gave `cannot_confirm / number_name_mismatch`.
3. **A document naming only the Bangladeshi recruiting agency is checked as if the agency were the employer.** `src/docs/assess.ts:313-316` (`mainCompany` falls back to the first company of any role). The "employer's name missing" warning is suppressed, and the person is asked to search the destination's register for the Bangladeshi agency. Common, since many job offers come on agency letterhead.
4. **The fee-cap check adds up every taka line.** `src/docs/assess.ts:472-480`. An itemised receipt with a "Total" line, or several instalments of one fee, is counted twice. Example: Tk 1,00,000 visa + Tk 50,000 ticket + Tk 1,50,000 total gives "🚩 Tk 3,00,000, maximum Tk 1,65,000", risk high.
5. **Stickers are read as documents.** `src/channels/handler.ts:47-63`. WhatsApp and Telegram deliver static stickers as WebP images; each costs a vision call and one of the person's 10 daily checks, and gets a "Risk: unknown" reply. Fix: skip attachments named `sticker`. (From the review; not run.)
6. **The number check is weaker for grouped numbers.** `src/ai/numbers.ts:21-35`. A number written in groups ("800 247 0125", "920 001 234") is now split, and each 3-4 digit part only has to appear somewhere in the opened text. Example run: with "8001000125" in the guide, the answer "800 247 0125" flagged only "247"; "৯২০ ০০১ ২৩৪" passed. Numeric dates like "2026-11-15" reduce to "2026", so a wrong day or month passes. Before this change both were checked whole.
7. **Any HTTP 400 from the Belarus register means "no such company" and a red flag.** `src/verify/sources/by-grp.ts:106`. The reply body ("Нет данных по запросу") isn't read, so a changed parameter or a firewall's 400 tells the worker "no company with this number, don't pay".

## Minor

Document reading:
- "Housemaid" isn't recognised as house work (`assess.ts:250`, `\bhouse\b` and `\bmaid\b` don't match inside the word), so 14 hours a day gets only an overtime warning, not the red flag the 10-hour rule (D0004) means to give.
- The Saudi rules rest on weak facts: the Tk 1,65,000 cap is A0013, a news fact with status `lead`; D0004 is `possibly-outdated`. The guide says a woman going as a domestic worker pays nothing (D0059), but the bot applies the Tk 1.65 lakh cap to house workers too.
- `/api/v1/document` returns some of the model's free text unmasked (`verify-api.ts:79-81`: `payments[].purpose`, `companies[].city`, `job.title`), and the API caption reaches the model without `maskPersonal`. The commit says free text is never returned.
- A misread screenshot (`nothing_shown`) ends the evidence session (`flow.ts:135`), so a clearer second screenshot is never compared.
- `/api/v1/document` cost isn't counted against any budget (`verify-api.ts:362`); its limit is an in-memory quota per key, reset on restart. In chat, a read that fails after the model ran isn't costed and the check is refunded (`flow.ts:142-145`). PDFs have no page cap (cheap on Haiku, about $0.40 a document on a Sonnet-class model). `maxRetries: 2` can send an image three times.
- Several photos sent together: only the first is read (`handler.ts:77-80`). After a restart a file message is replayed as its caption only (`app.ts:190`). On WhatsApp a file over 25 MB says "couldn't read", not "too large".

Employer check:
- Belarus searches by number only, but a name-only check says "the register didn't answer, try again later" (`service.ts:114-121`, `check-flow.ts:286-288`), and the check is refunded, so it can be retried endlessly.
- A name-only search can red-flag a closed company with the same name when an active one with a near spelling is also in the results (`service.ts:166-169, 194-196`); likely on Singapore's register, where names are reused.
- Unmapped statuses (Maldives "Struck Off" or "Dissolved", Belarus "inactive taxpayer over 12 months", Belarus `dlikv`) get "the register doesn't show this company's status" while the status line quotes the status (`sources/mv-mbr.ts:71`, `answer.ts`).
- At the name step, a company name starting with a question word ("Can Tho Seafood", "Which…") is taken as a new question, and one starting with "Check Company" restarts the check (`check-flow.ts:236, 271`).

AI answers:
- When the model returns no text and the retry runs, the first call's cost is not counted against the daily budget (`answerer.ts:180-186, 103-107`). If the number-check retry returns no text, the person gets the error message although a usable first answer existed (`answerer.ts:116`).
- The prompt always says photos and PDFs work (`prompts/system.md:13`), even with `DOC_READING=off`, when a photo then gets "please send text".
- `docs/AI.md:57-59` and `README.md:48-49, 87` still say the fixed texts follow the message's script; with AI on they are now always Bangla (`pipeline.ts:80`).
- `evals/questions-audit-2026-12-04.md:3` points to `questions.fixed.csv`, which doesn't exist; the file is `evals/questions.csv`.

## Checked and fine

- Document files are never stored or logged, including on error paths; history keeps only "[Sent a document: kind; risk level]".
- The employer check bypasses no CAPTCHA or login; register text is cleaned before it reaches a message; API keys are hashed and compared in constant time; timeouts and server errors give "couldn't check", never "not found".
- The AI design is unchanged: no keyword search, contents lists plus `read_sections`, Bangla answers, both cache points, number check still on (weaker, item 6).
