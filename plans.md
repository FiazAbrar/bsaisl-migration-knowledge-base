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

The bot only reads and writes text: it answers a photo or PDF with "please send text". People going abroad deal in papers (visas, demand letters, contracts, BMET permission letters, complaint letters), so the bot should take documents in and give documents back.

**Reading what people send.** Someone sends a photo or PDF of a visa, job offer, contract or demand letter; the bot reads it and runs the offer check it already does for text: the price against the legal maximum, the visa type, who issued it, what papers are missing, and how to verify each point with the issuer. This is part 3 of the 3 December plan (document fraud flags, plus guidance to verify with the issuing authority). The answering model (Claude Sonnet) reads images and PDFs itself, and WhatsApp and Telegram deliver them to the bot.

**Giving documents back.** For example a filled complaint letter to BMET, or a one-page PDF of the person's own path (steps, costs, contacts). A PDF suits WhatsApp and Telegram and opens on a cheap phone without an account; a Google Doc needs a Google account and the app.

Suggested order: reading documents first, because it serves a part already promised; documents back once we know which letters and forms people actually have to prepare.

To decide first:

- Privacy: these documents carry passport numbers, names and photos. Read once and never store? What the person is told before sending, and what `docs/PRIVACY.md` must say.
- Which documents to support first, and what the guides say about each (the warning signs and how to verify) so the bot answers from the guides, not from the model.
- Which letters or forms people really struggle with (ask in the agency-manager meeting and returnee interviews) before building any document output.
- Cost: an image or PDF adds input tokens to every answer that carries it.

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
