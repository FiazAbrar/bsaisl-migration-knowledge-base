# Brief: how far can we automate the employer check, country by country?

## Context
BRAC IT's Migration Navigator bot (WhatsApp/Telegram/web, TypeScript, Node, hosted on Render free plan in Singapore,
plain HTTP only today, no browser) helps Bangladeshi workers going abroad. One feature: the person gives the
destination country, the employer's name and (if they have it) its registration number, and the bot checks the
employer in that country's OFFICIAL business registry, and, where one exists, the labour ministry's list of
employers allowed to hire foreign workers. France is built (recherche-entreprises.api.gouv.fr, no key). The UK is
planned (Companies House API + Home Office sponsor register CSV). Every other country is not yet researched for
automation; a manual sheet (registry links, tested by hand on 1 Dec 2026) exists:
- `C:\Users\User\AppData\Local\Temp\claude\5ee8ef9b8b5d71a1\f69abd3d-6304-4c7d-bdb1-30beaa772a18\scratchpad\sheet1.json`
  (one object per country; columns A Country, B Registry name + link, C Access, D Search by, E What it shows,
  F Labour check, G Notes). Read your countries' rows FIRST and start from them.
- `...\scratchpad\sheet4.json`: the "No public search" tab (fallbacks).
- Background docs: `C:\Users\User\Desktop\Github\bsaisl-migration-knowledge-base\company-verification\automation-plan.md`
  and `build-plan.md` (read sections 1, 4 and 5 of build-plan.md for the contract each source must fill).

## Hard rules
- No CAPTCHA solving, no CAPTCHA services, no borrowed logins, no national-ID logins. Never break a site's terms.
- Send only company names/numbers to any site. Never anything about a person.
- Do not fabricate. Every endpoint, rate limit, price and terms quote must come from a page or a live test you did
  in this session. Write "unknown" or "not tested" otherwise. Quote terms text exactly (short quotes).
- Test live wherever possible: curl (Bash tool, Git Bash) or WebFetch; for blocked/JS sites try the Firecrawl tools
  (mcp__eddf3a50-1e42-4552-85fb-a82384137507__firecrawl_scrape / firecrawl_search; load with ToolSearch if deferred).
  For JS apps, look for the JSON/XHR endpoint the page itself calls (read the page's JS bundle or network calls).
  Search with a well-known real company (a bank, telecom or the company already named in the sheet). Note the date.
- Keep request volume tiny (a handful per site). Use a plain user-agent.
- Note that our server is outside the country: if a site refuses foreign connections, say so (and whether it is
  geo-blocking or general blocking, if you can tell).

## For each country, find
1. **Best route**, one tier:
   - A = official API or official bulk/open-data download (free or free key);
   - A$ = official paid API (give the price and who can sign up; can a foreign NGO?);
   - B = plain HTTP JSON/HTML endpoint behind the official public search, no CAPTCHA, no login;
   - C = works only in a real browser (JS challenge, Cloudflare, etc.) but no CAPTCHA/login;
   - D = CAPTCHA on every search → guided self-check (person does it, sends a screenshot);
   - E = login/national ID/blocked/broken → fallback only.
2. Exact endpoint / download URL, an example request, and what your live test returned (company, number,
   status, date). Response format (JSON/HTML/CSV), pagination.
3. Search by: number / name / both; local-script only? Number format (with an example) and any check digit.
4. Status values the registry uses (raw words), and which mean closed / in liquidation / struck off.
5. Key or registration needed, cost, rate limit, size of bulk files and update frequency.
6. Terms of use: URL + exact quote on automated access / reuse / scraping; verdict allowed / unclear / forbidden.
7. Labour list (employers licensed to hire foreign workers): exists? official link? machine-readable? Test it.
8. Second sources: is the country covered by an official national open-data portal, GLEIF LEI (api.gleif.org),
   or OpenCorporates? (Just say yes/no + how good; don't deep-dive aggregators unless that is your assignment.)
9. Risks and anything that changes the tier (geo-block, Cloudflare, unstable site, only local script).
10. If tier D/E: is there ANY lawful route (paid API, open data, data-sharing request, in-country partner,
    in-region hosting)? Name it concretely.

## Output
Write your full findings to `...\scratchpad\research\<your-group>.md` (path given in your task), one H2 per
country in the order above, with the tier on the first line ("**Tier: B**"). End with a short table-free summary
list: country → tier → one-line route. Then reply to me with only that summary list (≤ 25 lines) plus anything
surprising. Be thorough: try hard before declaring a site D or E (look for hidden JSON endpoints, mobile-app APIs
documented publicly, open-data portals, the registry's own "API" or "developers" page).
