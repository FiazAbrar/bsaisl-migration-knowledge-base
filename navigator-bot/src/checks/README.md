# Checks: is this company real, is this visa real

Everything the bot does to check an employer or a visa against an official source. The research behind it
(which registers and visa pages exist, which a program may use, CAPTCHAs, paid access) is in
`verification/` at the root of the repository.

| Folder       | What it holds                                                                                                                                                                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `company/`   | The employer check: each country's official company register (`sources/`), matching names and numbers (`core/`), the catalogue of what can be checked where (`catalog.ts`), the verdict and its wording. A command-line tool: `npm run verify`. |
| `visa/`      | The visa check: each country's official visa or work-permit check (`sources/`), its catalogue, the verdict, and reading a screenshot of a check a person did themselves.                                                                        |
| `documents/` | Reading a photo or PDF of a paper (a visa, a contract, a register's result) and checking it.                                                                                                                                                    |
| `chat/`      | The checks as a conversation in the bot (WhatsApp, Telegram, the web page), and the list of every destination a person may name (`countries.ts`).                                                                                               |
| `api/`       | The checks as an HTTP API for other services (`/api/v1/...`), its keys, and `/api/v1/coverage`: what each check can do in each destination.                                                                                                     |

How a check starts: from set words ("check visa", "কোম্পানি যাচাই"), or from the AI, which understands the wish
in any words and calls `start_check` (`src/ai/tools.ts`) with the country and company name; the check then takes
over. Either way it first looks at what can be done for that country, and says at once when nothing can.

Rules that hold for every check:

- `company/` and `visa/` import nothing from the rest of the bot (logging is passed in), so either can become its own service.
- A result is worded by fixed templates, never by the AI: a person may decide whether to pay lakhs of taka on it.
- Advice in a template says how (where, what to bring, cost, time), taken from the catalogues or the guides, or it is left out: no "take your time", no bare "ask the embassy" or "contact BMET". "Don't pay" and "don't hand over your passport" stay.
- The worst mistake is a false "valid". A site that fails or changed is "couldn't check", never "not found".
- A person's own details (a visa or permit number, a name) go only to the official site, and are never stored, cached or logged.
- The bot never solves a CAPTCHA. Where one stands in the way, the person checks the official page and sends a screenshot.
- One official site's whole search stops after 25 s (company) or 30 s (visa): a person is waiting.
