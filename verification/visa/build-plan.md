# Visa check: build plan

What the bot's visa check does, how it is built, and what each of the 15 destinations needs before it can be
checked automatically. The code is in `navigator-bot/src/checks/visa/` (how to run it: `navigator-bot/README.md`,
"Visa check"). Status table: `automation-status-2026-12-06.jpg`.

## What it does

A person sends **check visa** (or **ভিসা যাচাই**) in the chat, or an app calls `POST /api/v1/visa/verify`. The
bot finds the country and works in one of three ways:

- **Automatic:** the bot searches the official site with the details the person gives, and answers valid, red
  flag, couldn't confirm or couldn't check.
- **Guided:** only a person can use the official check (a CAPTCHA, a login, or the site's terms). The bot gives
  the page, what to type, what a good and a bad result look like, and why it can't check for them. Then it asks
  for a screenshot of the result and checks the website, the status, the visa type, the expiry and (if known) the
  last 4 characters of the number.
- **Fallback:** there is no official online check a worker can use. The bot says what to do instead.

## Rules

1. **Never a false "valid".** Valid needs the official site to find the record, a status we know means approved
   or issued, and no expiry date in the past. A status we can't read is "couldn't confirm"; a site that fails is
   "couldn't check", never "not found".
2. **No AI words a result.** Every answer comes from fixed Bangla/English templates (`src/checks/visa/answer.ts`). The
   AI only transcribes a screenshot into fixed fields.
3. **Never "safe".** Every answer names the official check, links to it, gives the date and says the check
   doesn't prove the job is real.
4. **A red flag says what to do:** don't pay, don't hand over the passport, call BMET, the Probashi helpline or
   the embassy's labour wing.
5. **Never bypass a CAPTCHA.** Same rule as the employer check.
6. **A source is used only once its terms are reviewed** (`terms.reviewedOn`, `automationAllowed`). Until then
   its country is guided on the same page.
7. **Privacy.** The details go only to the official site and are never saved or logged: the chat history keeps
   a one-line note, the cache key is a SHA-256 hash, the screenshot goes only to the AI provider and is never
   stored, and the AI is told never to copy names or passport numbers.
8. **Limits.** Each check and each screenshot counts against `GUARD_CHECKS_PER_DAY` (shared with the employer
   check). Each source has its own pace (one search every 2 s) and daily budget, and pauses itself after
   repeated failures.

## The 15 countries

**Automatic**

- **Malaysia** (`my-imms`): Immigration's foreign worker application status page, by the employer's company
  number and the application number. Statuses BARU, LULUS, BAYAR, CETAK, TOLAK, BATAL, TANGGUH, each explained in
  Bangla. No CAPTCHA or login; the privacy and security policies don't forbid it. **On.**
- **Maldives** (`mv-xpat`): the Xpat work permit check, by permit number and first name. Built and parsed against
  the live page. **On** since 6 December 2026 by project decision, although the Xpat Terms of Use forbid
  republishing its material: permission is to be asked from the Department of Foreign Labour, and the source is
  switched off (`automationAllowed: false`) if it objects. The country then falls back to the guided steps.

**Guided** (official page, steps and a screenshot check)

- **Saudi Arabia:** KSA Visa tracker (ksavisa.sa) before travel; HRSD's worker inquiry after arrival.
- **Qatar:** Interior Ministry visa inquiry.
- **UAE:** GDRFA Dubai status inquiry, ICP file validity, MOHRE work permit inquiry.
- **Singapore:** MOM work pass enquiry; ICA.
- **Kyrgyzstan:** the e-visa portal.
- **Cambodia:** the e-visa portal.
- **South Korea:** KVAC visa tracker and the EPS site.
- **Oman:** ROP e-visa tracker.

**Fallback** (what to do instead)

- **Kuwait:** the employment visa's status is only in the sponsor's login.
- **Jordan:** the Interior Ministry portal needs an account.
- **Brunei:** no e-visa; the High Commission's attestation is the only check.
- **Italy:** no nulla osta lookup; the VFS form needs an emailed code.
- **Japan:** no COE or visa lookup.

Every country also gets BMET's free visa check (89/2 Kakrail, Dhaka, or the district DEMO, in about 3 working
days) and "don't pay before the visa is checked".

## What is needed to make more countries automatic

- **Maldives:** already on; ask the Department of Foreign Labour for its written OK (its terms forbid reuse).
- **Malaysia:** tell Immigration (JIM) the bot uses the page, one search per person's request; switch off if it
  objects.
- **Saudi Arabia, Qatar, UAE, Singapore:** access to BMET's own visa check, or an agreement with each country's ministry (Foreign Ministry, Interior Ministry, ICP/GDRFA, MOM).
- **Kyrgyzstan:** permission from the Foreign Ministry's e-visa office. **Cambodia:** from the E-Visa Office.
- **South Korea:** test the KVAC tracker (no CAPTCHA seen) and read VFS's terms.
- **Oman:** none open; an employment visa's status is in the sponsor's login.
- **Kuwait, Jordan, Brunei, Italy, Japan:** no public check exists. The realistic routes are BMET's visa check
  and the embassies' labour wings; an API from either would cover all five.
- **For every automatic source:** one consented real test (a worker's real application or permit, with their
  OK) to see what a found record looks like. The "found" fixtures are made up; the parsers fail safe (an
  unknown layout is "couldn't confirm" or "couldn't check", never "valid").

## Adding a source

1. Probe the official page with made-up details only. Note CAPTCHA, login, tokens and the not-found reply.
2. Read the terms; record them in the manifest (`terms`).
3. Write `src/checks/visa/sources/<country>-<site>.ts`: the manifest (fields with `find` and `normalise`, status map,
   hosts, pace) and `search`. Add it to `src/checks/visa/sources.ts`.
4. Save the real not-found reply in `navigator-bot/test/checks/visa/fixtures/` and add tests.
5. Set the country's catalogue entry to `automatic` (it stays guided until the source's terms allow it).
