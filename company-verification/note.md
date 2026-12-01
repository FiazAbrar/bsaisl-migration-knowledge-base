# Company check: note

Short note on `company-verification.xlsx` (checked 1 Dec 2026).

## How migrants check an employer today

- They ask the dalal (broker) or the agency, who often profit from the job; relatives abroad, who only know their own employer; or Google and Facebook, where a nice page proves nothing and a real name can be copied onto a fake offer.
- Few check the BMET permission letter or OEP (the Overseas Employment Platform). Most have never heard of the official registries, which are in foreign languages.

## The method (how to check)

1. Check twice: the official business registry, plus the labour-ministry list of employers allowed to hire foreign workers, where one exists (for example, the UK sponsor register).
2. Compare the registry result with the BMET permission letter: same employer name, number and city. A mismatch is a red flag.
3. Prefer the company number to the name. Only Saudi letters carry what looks like a registry number; elsewhere, get the number from the agency.
4. Later, the bot can do the lookup: the person sends a photo of the offer, and the bot returns "found / active / not found" in Bangla.

## What the sheet has

- **Company check:** one row per country (21 country docs plus 27 other destinations). For each: the official registry link, access (free, login, CAPTCHA), search fields, what it shows, the labour check where one exists, and notes with the company searched and the date.
- **How to check:** the method as steps.
- **Letter test:** 8 employers from real BMET letters. 7 were found and matched (Brunei, Cambodia, Singapore, Japan); the UAE one was not. Saudi Arabia and Malaysia are pending a CAPTCHA a person must type.
- **No public search:** for the 20 countries without a usable search, what to do instead, with the Bangladesh embassy labour-wing contact.

## How it was made

- Six agents found and tested each registry with a well-known company. Blocked sites were retried in the browser.
- Four separate agents then re-checked every row. Their fixes are in: 1 row wrong (Qatar access), minor issues in 22 rows.
- Score: 7/10.

## What's hard

- 20 countries have no usable public search. These include the Gulf (Saudi Arabia, the UAE, Qatar, Kuwait, Oman, Jordan) and Malaysia. The cause is a CAPTCHA, a national-ID login, a broken search, or a site that refuses foreign connections.
- Some registries search by number only or in the local script only (Japanese, Nepali, Arabic, Greek). Some are paid or sit behind Cloudflare checks.
- Letters have spelling slips, and Brunei letters put "NEGARA" (Malay for "country") in the city field.
- A registry hit doesn't prove the job is real: a real company's name can be used without its knowledge.
- Links change, so the sheet goes stale.

## Keep in mind when building the bot

**The rules**
- Always do both checks: the registry, then the labour list where one exists. Then match name, number and city against the BMET permission letter.
- Prefer the number to the name. If the letter has no number, the bot asks the person to get the employer's registration number from the agency.
- Never say "safe" or "the job is real". A registry hit only shows the company exists, and a real company's name can be put on a fake offer. Say exactly what was checked and what was found.

**Reading what the person sends**
- Letters and offers arrive as photos, often scans mixing Bangla and English, so reading them will be imperfect. Show the name and number read back, and ask the person to confirm before searching.
- Allow for spelling slips: search part of the name and match loosely ("Pekasa" in a letter was "Perkasa" in the registry).
- Some registries need the local script (Japanese, Nepali, Arabic, Greek). Brunei letters put "NEGARA" in the city field.

**Answering**
- Reply in short Bangla (or Banglish), with one of four outcomes:
  - found and active;
  - found but closed (Dissolved / Struck Off / Ceased = red flag);
  - not found;
  - couldn't check.
- When several similar names come back, show them and ask which one, instead of guessing.
- Always give the official link and the date checked, so the person can see it for themselves.
- On a mismatch or red flag, say what to do next: don't pay, then contact BMET, Probashi 16135 and the embassy labour wing (contacts in the No public search tab and the country docs).
- For countries with no usable search, say so plainly and give the fallback from the No public search tab. Never pretend a check was done.

**Doing the lookups**
- Don't bypass CAPTCHAs, use other people's logins, or break site terms (Delaware bans automated searching). Use official APIs where they exist (UK, France, Taiwan, Romania). Respect rate limits (Germany: about 60 searches an hour).
- Sites go down and links move. Handle errors as "couldn't check", and re-test every link monthly.
- Don't recommend or rate agencies without outside evidence (the project rule).

**Privacy**
- A company lookup needs only company data. Never send a person's passport number, name or phone to an outside site.
- Keep photos only as long as needed. Never commit migrant data to the repo.
- Visa-status checks (later) need passport and visa numbers: ask for consent and expect CAPTCHAs and one-time codes.

**Testing**
- Use real employers from BMET letters as the test set, plus fake names, closed companies and misspellings.
- Track how often the bot's answer matches a manual check.

## Next steps

- Ask partners in each country (embassy labour wings, NGOs, returnees) to test the blocked sites from inside the country. Have a person type CAPTCHAs for the Saudi, Oman, Kuwait and Malaysia tests.
- Use official APIs where they exist (UK, France, Taiwan, Romania). Consider paid access (such as Saudi Arabia's Wathq) only if it's worth the cost.
- Re-test every link monthly, automatically.
- Add a short Bangla "how to check" guide per country, with screenshots.
- Later: visa-status checks, and linking the sheet to BMET's permission-letter data.
