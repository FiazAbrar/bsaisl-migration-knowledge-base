# Working abroad from Bangladesh

When people in Bangladesh want to work abroad, much of what they hear comes from someone who earns money if they go. We are collecting what is true in one place: what it costs, what the job pays, how to tell a false visa from a real one, what to do when something goes wrong abroad, how to send money home, and how to come back. A bot called Probash (প্রবাস) answers from it in Bangla, by text or voice.

This is the work of the BRAC Student AI Solutions Lab (BSAISL), where undergraduate engineers and their mentors work on real problems at BRAC. BRAC IT funds and runs it.

## What it does

A man is asked for Tk 6 lakh to go to Fiji for construction work. He asks Probash whether he should go. Part of its answer, put into English:

> Don't say yes today at Tk 6 lakh. The High Commission puts the whole cost of going to Fiji at Tk 2 to 2.5 lakh, and never more than Tk 2.75 lakh. You are being asked for more than double.
>
> Ask for the number of the permit letter, and check it yourself at immihub.immigration.gov.fj, under Permit Letter Verification.
>
> Do you know a building trade, and how many years have you done it?

Those figures are in [our part on Fiji](global/other-destinations/README.md#fiji), each with a link to the page it came from. Probash has no public address yet. Its code is in [navigator-bot](navigator-bot/).

## The guides

**By subject:** [how going abroad really works: every party, step and cut](global/how-it-works/), [which job and which country](global/jobs/), [brokers' tricks and getting money back](global/dalal-scams/), [recruiting agencies](agencies/), [skills and training](global/skills/), [passport, medical, clearance and airport](global/departure/), [women going abroad](global/women/), [money](global/money/), [loans, the Welfare Board and emergencies](global/services/), [coming home](global/coming-home/), [illegal routes and how they end](global/illegal-routes/), [common questions](global/faq/)

**Gulf and Middle East:** [Saudi Arabia](countries/saudi-arabia/), [United Arab Emirates](countries/united-arab-emirates/), [Qatar](countries/qatar/), [Kuwait](countries/kuwait/), [Oman](countries/oman/), [Jordan](countries/jordan/), [Lebanon](countries/lebanon/)

**Asia:** [Malaysia](countries/malaysia/), [Singapore](countries/singapore/), [Maldives](countries/maldives/), [Japan](countries/japan/), [South Korea](countries/south-korea/), [Brunei](countries/brunei/), [Cambodia](countries/cambodia/), [India](countries/india/), [Kyrgyzstan](countries/kyrgyzstan/)

**Europe and North America:** [Italy](countries/italy/), [Greece](countries/greece/), [Germany](countries/germany/), [United Kingdom](countries/united-kingdom/), [United States](countries/united-states/), [Canada](countries/canada/)

**Everywhere else:** about 40 more countries, from Fiji to Romania, in [other destinations](global/other-destinations/)

Each guide is also there as a Word file, in the same folder.

## Can you trust it?

Every guide is built from laws, government sites, newspapers, studies and about 1,100 YouTube videos, many of them people telling their own story. The small number after a sentence opens its source: **[12]** is official, **[N12]** is a newspaper, study, NGO or video. We keep a copy of each source and the exact words we relied on.

What to be careful about:

- AI did most of the research, writing and checking. Few people who have made the journey have read it yet.
- We haven't rung the phone numbers to check them.
- Videos show what can happen, not how often. So a sentence that rests on videos says who is speaking (their own story, something they saw, something they heard), says "most" or "many" only with a count of the people behind it, and names anyone who sells visas, courses or services. How this is done: [METHOD-videos.md](METHOD-videos.md).
- In December 2026, readers who had not done the work checked a random sample of about 600 of those sentences against the videos: about 3 in 100 were wrong or said more than the speaker did. Those were fixed; others like them remain.
- Rules and prices change. Check with BMET or the embassy before anyone pays.
- Where we don't know, the guide says **Need to know**.

## How you can help

If you have worked abroad, run a recruiting agency, or help migrants at an embassy or an NGO, pick the guide you know best and read one part. Tell us what is wrong, or answer one of the questions marked **Need to know**.

[Open an issue](https://github.com/FiazAbrar/bsaisl-migration-knowledge-base/issues/new) and name the guide and the sentence. Bangla is fine. This page is public, so leave out names, phone numbers and passport numbers.

## Working on it

In each guide's folder, edit only `doc.md`. The README and the Word file are built from it, `facts.csv` holds the proof for each fact, and `sources/` holds the saved pages. Start with [CLAUDE.md](CLAUDE.md) for the rules and [METHOD.md](METHOD.md) for how a guide is researched and checked. Read [KB-STRUCTURE.md](KB-STRUCTURE.md) before you rename or move anything, because the bot depends on it. [LOG.md](LOG.md) records every change.
