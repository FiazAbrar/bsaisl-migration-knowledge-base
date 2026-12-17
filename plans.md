# Plans

Work we've decided to think through before starting.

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

## Bot: documents in and out, not only text

People going abroad deal in papers (visas, demand letters, contracts, BMET permission letters, complaint letters), so the bot should take documents in and give documents back.

**Reading what people send: built (5 to 6 Dec, Angkon; LOG.md).** On WhatsApp and Telegram a person can send a photo, screenshot or PDF of a job offer, contract, visa, BMET permission letter, receipt or company-register result. A vision model (Claude Haiku) copies what is on it into fixed fields; fixed checks then give a risk level and the reasons (fee to a personal account, visit visa offered for work, edits, passport kept by the employer, no receipt), and the employer is looked up in the official register where possible. Also as `POST /api/v1/document`. Files are not stored. Still open, from LOG.md:
- Not yet tried on real phone photos of real documents or a real BMET permission letter.
- Fee cap and working-hours rules exist for Saudi Arabia only; other countries need theirs from their guides.
- The web chat has no upload button.

**Giving documents back: not started.** For example a filled complaint letter to BMET, or a one-page PDF of the person's own path (steps, costs, contacts). A PDF suits WhatsApp and Telegram and opens on a cheap phone without an account; a Google Doc needs a Google account and the app.

**What people have to prepare, from the guides.** All 29 guides were read for every document a worker or family must write, fill in, sign or get made: 1,497 mentions, merged into 100 kinds of document (full list with guide sections: `passes/2026-12-04-bot-documents/merged.md`). Two kinds matter for the bot:

- **Letters the bot can draft** (32 kinds), written in the person's own words from what they tell it. Most common, with the number of guides that need it and whether a guide already gives wording:
  - Complaint to BMET about an agency or broker: 20 guides; sample in Kuwait (Scams).
  - Family's application to bring a body home or bury abroad: 16; sample in Malaysia (If a worker dies).
  - Request to the Bangladesh embassy's labour wing: 12; templates in Saudi Arabia, UAE, Maldives, Cambodia.
  - Complaint to the Ministry of Expatriates' Welfare: 10; samples in Malaysia.
  - Written wage demand to the employer: 8; full wording in Maldives and Italy.
  - Welfare Board application for unpaid wages: 5; templates in Saudi Arabia and UAE.
  - Needed but with no wording in any guide yet: application to the Welfare Board for legal help (18 guides), police or court case in Bangladesh (16), guardian's no-objection letter for women (13), resignation or notice to the employer (12).
- **Official forms the bot can only walk people through** (63 kinds): OEP registration, PKB loans, police clearance, visa and student applications, Travel Permits, Welfare Board membership and grants. These are filled on the official site or paper; the bot can give the steps and a checklist of what to bring, not the form.

Suggested start for documents back: the six letters above that already have wording in a guide, since the bot can draft them from guide text. The four without wording need the guides to gain it first.

To decide first, for documents back:

- Privacy: a drafted letter carries the person's name, passport number and employer. Make it on request and never store it, as the reading side does? What `docs/PRIVACY.md` must add.
- Which letters first (suggested above), and the format: PDF, or plain text the person copies.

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
