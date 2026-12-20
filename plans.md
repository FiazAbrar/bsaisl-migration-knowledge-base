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
