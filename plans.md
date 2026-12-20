# Plans

Work we've decided to think through before starting.

## The bot's answers (agreed 17 Dec 2026, not started)

What the bot knows is now ahead of how it answers. Three pieces of work, in this order:

**1. Short instructions.** `navigator-bot/prompts/system.md` has grown to about 6,000 words. Write a version of about 500 from what must stay: facts only from the guides, say when we don't know, danger comes first, no fake papers or illegal routes, never recommend an agency or call an offer safe, never ask for ID numbers, keep rules for one group to that group. The rest is how to talk like someone who cares. What the long version did on 17 December:
   - always giving the legal maximum, the real cost and the warnings made every answer open with a pile of figures;
   - checking an offer against every warning sign gave a man who had already paid Tk 2 lakh an audit of the offer before any help with his money;
   - "send 1 for this, 2 for that" ended the answer like a phone menu;
   - a source line on every answer added a long list of guide headings.

   A shorter version won't stop it opening the wrong part, so test the old and new side by side before changing anything.

**2. Ten real questions, read by a person.** Pick 10 from YouTube comments, from people thinking about it, already paid, about to fly and already there. Put the old and new answers on one page. The project lead reads them and says which sounds like someone who cares. Write down what a great answer to each looks like. No automatic scores. Thirty questions are in `passes/2026-12-17-jobs-study/roads/saudi-loaders/questions-V.csv`; more can be collected from the other roads.

**3. People who are already halfway in.** Nearly all of those 30 questions come from people who have the visa, have paid or are about to fly, and the seller is often an uncle or a cousin. The guides are mostly about before you pay. Work out the best answer to: can I still back out, how do I get my money back, what do I settle before the flight, how do I say no to my own uncle. Some of it is in the guides already ("If an agency, broker or relative takes your money") and the bot didn't find it.

Also wanted, not started: better memory of each person, with an existing framework, not our own.

## Web search: optimise later (noted 21 Dec 2026, options, not decisions)

The bot's web search is OpenRouter's server tool on Exa, capped small so requests stay under 100k tokens (`navigator-bot/src/ai/web-search.ts`). Things to weigh once there are more real answers:

- **Engine.** Exa (capped pages, $0.007 a search) or Anthropic's native search ($0.01, page dates, better citations, but about 25k tokens a search in the 21 Dec test, which pushed requests past 200k). One switch in `models.ts`.
- **Our own search tool.** A client tool whose results get ids in our own citation system (like guide facts), so each web fact is marked by the model at its sentence, with a date, instead of placed at the paragraph the provider points to.
- **Coverage.** How well each engine finds Bangla pages and .gov.bd sites (some block automated access); whether to steer queries to official sites and national papers.
- **When to search.** Every question that touches something that can change, or only some; whether code should start a search for status and ban questions.
- **Result size against cost.** Pages and characters a search, searches a request, and what that does to tokens, price and answer quality.

## Write each Bangladesh-side step once

The same Bangladesh-side procedures appear in every country doc, written separately each time: OEP registration, TTC training, the medical check, police clearance, pre-departure orientation (PDO), BMET clearance and the smart card, PKB loans, the Wage Earners' Welfare Board, complaints to BMET and the Ministry, and coming home. They have already drifted apart: the Saudi doc said the smart card is free while Malaysia gave Tk 250 from BMET's newer charter. Every new country multiplies the risk.

The idea: write each procedure once, in a shared folder with its own facts and sources, and have the build insert it into every country doc, followed by a short country-specific part (what's different for that country). Fixing a fee then fixes it everywhere.

To decide first:

- Which procedures are truly identical across countries, and which only look alike (clearance papers, fees and the medical differ by destination).
- How a country doc shows the shared text: inserted in full, so each doc still stands alone, or summarised with a link.
- How shared facts and citations work with each country's own reference list.
- Who owns the shared procedures once fellows are working on separate countries.

## Answer the open questions

Each country has a `questions.md` listing every "Need to know" in its doc (Saudi Arabia 219, Malaysia 290, Qatar 334). Desk research can't answer most of them: the answers sit in offices, behind logins, in insiders' experience or in unpublished data.

The idea:

1. Triage every question by priority (does it block a common decision?) and by who can answer it (an office, a portal, an insider, a Right to Information request, or nobody, so cut it). Merge the Bangladesh-side questions shared across countries.
2. Turn each list into something an insider can answer quickly, for example by stating our current best answer and asking them to confirm or correct it.
3. Answer by channel: calls and visits to offices with scripts, portal walk-throughs with screenshots, insider sessions of about 20 questions each, and Right to Information requests to BMET and the Ministry.
4. Save every answer as a source (call note, screenshot, interview note, RTI reply) so it can be cited like any other fact; an insider's answer gets its own citation type.
5. Track every question in one place: priority, channel, owner, status, answer.

To decide first: who makes the calls and walk-throughs, whether insider answers can be cited and how, which insiders we can reach (BRAC's Migration Programme first?), where the tracker lives, and how much must land before 3 December.

## Bot: documents in and out

People going abroad deal in papers (visas, demand letters, contracts, BMET permission letters, complaint letters), so the bot takes documents in and could give documents back.

**Reading what people send (in use since 20 Dec 2026).** A photo, screenshot or PDF sent on the web page, WhatsApp or Telegram goes to the answering model as part of the person's message, with their caption and the conversation (LOG.md, 20 Dec). The file is never stored; the history keeps "[Sent a photo]" or "[Sent a PDF]". The older fixed document check (`navigator-bot/src/checks/documents/`) now runs only for the company and visa checks' screenshot steps and `POST /api/v1/document`. Open: not yet tried on real phone photos of real papers; a phone number read off a paper isn't checked.

Still true on current code from the 6 Dec review of the fixed checks (`passes/2026-12-06-bot-review/` on the closed PR #19 branch `bot-ai`; rechecked 21 Dec):
- A closed company is hidden when the typed name differs from the register's: `src/checks/company/service.ts` returns "couldn't confirm" on a name mismatch before it looks at the status.
- Any HTTP 400 from the Belarus register counts as "no such company", a red flag (`src/checks/company/sources/by-grp.ts`).
- In the fixed document check (`src/checks/documents/assess.ts`, behind `/api/v1/document`): every taka line on a paper is added up, so a receipt's "Total" line counts twice against the fee cap; a paper naming only the Bangladeshi agency gets the agency checked as the employer.

**Giving documents back: paused since 18 Dec 2026, waiting for Abrar.** For example a filled complaint letter to BMET, or a one-page PDF of the person's own path (steps, costs, contacts). A PDF suits WhatsApp and Telegram and opens on a cheap phone without an account.

**What people have to prepare, from the guides (4 Dec).** All 29 guides then on main were read for every document a worker or family must write, fill in, sign or get made: 1,497 mentions, merged into 100 kinds of document (`passes/2026-12-04-bot-documents/merged.md`, with the raw lists by region). Two kinds matter for the bot:

- **Letters the bot could draft** (32 kinds), in the person's own words. Most common, with the number of guides that need it and whether a guide gives wording:
  - Complaint to BMET (Bureau of Manpower, Employment and Training) about an agency or broker: 20 guides; sample in Kuwait (Scams).
  - Family's application to bring a body home or bury abroad: 16; sample in Malaysia (If a worker dies).
  - Request to the Bangladesh embassy's labour wing: 12; templates in Saudi Arabia, UAE, Maldives, Cambodia.
  - Complaint to the Ministry of Expatriates' Welfare: 10; samples in Malaysia.
  - Written wage demand to the employer: 8; full wording in Maldives and Italy.
  - Wage Earners' Welfare Board application for unpaid wages: 5; templates in Saudi Arabia and UAE.
  - Needed but with no wording in any guide yet: Welfare Board legal help (18 guides), police or court case in Bangladesh (16), guardian's no-objection letter for women (13), resignation or notice to the employer (12).
- **Official forms the bot can only walk people through** (63 kinds): OEP (Overseas Employment Platform) registration, PKB (Probashi Kallyan Bank) loans, police clearance, visa and student applications, Travel Permits, Welfare Board membership and grants. The bot gives the steps and what to bring, not the form.

To decide when documents back resumes: which letters first (the six with wording in a guide are the easy start), PDF or plain text to copy, and privacy (a drafted letter carries the person's name, passport number and employer: made on request and never stored, as with reading; what `docs/PRIVACY.md` must add).

## Check a recruiting agency (idea, not built)

A `check_agency` lookup: given an RL licence number or name from a paper or a message, return the agency's licence record from BMET's list (`data/oep-agency-list-2026-10-28.csv`: 2,859 agencies, status, expiry, address, phone) and its BMET permission letters (`agencies/activity.csv`: job orders by country and date, posted until December 2025), with the dates of both files. It would sit next to the company check in `navigator-bot/src/checks/` (an `agency/` folder importing nothing from the rest of the bot, worded by fixed templates like `company/`), and the answering model could call it as a tool when a paper or message names an agency. Rules: compare the name too, since an RL number printed on a paper can belong to another agency; an active licence only means the agency may recruit, not that it is honest; a cancelled or expired licence is a warning sign; never rate or recommend. The licence list needs refreshing from oep.gov.bd to stay useful. A version was built on 7 Dec on the closed PR #22 (branch `bot-agentic`, `src/agencies/registry.ts`) and can be a starting point.

## Repo size

The repo is about 940 MB and grows with every country, mostly from saved sources (pages and PDFs kept as evidence). Everything ever pushed stays in history, so deleting files later doesn't shrink it. Options to decide before it gets much bigger: Git LFS for PDFs, or keeping saved sources outside the repo with a checksum list in it.

## Repo restructure (agreed 24 Nov 2026, to do after the official research PR)

One file per doc instead of `doc.md` plus a built `README.md`:
- `README.md` becomes the hand-edited source (what `doc.md` is now), so GitHub shows it on opening the folder.
- Citations stay as fact ids (`[F0343]`), stable for the bot and for review.
- `build.py` writes a generated "Sources" block at the bottom of `README.md`, between marker lines, listing each fact id with its source, date and link, and makes each `[F0343]` a link to its line there; nobody edits that block by hand.
- The `.docx` keeps the numbered footnotes for reading and printing.
- The navigator bot reads `README.md` and skips the generated block.
- Migration: delete the built `README.md` in all doc folders, rename `doc.md` to `README.md`, rebuild; update `build.py`, `navigator-bot/app/kb_index.py`, CLAUDE.md, METHOD.md, PROMPT.md and the agent briefs.
Why: half the merge conflicts were in built README files; one file removes "which do I edit"; diffs show only real changes.
More restructuring items will be added here before the work starts.
