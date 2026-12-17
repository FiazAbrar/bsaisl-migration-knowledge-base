# Germany guide: brief for everyone writing a part

Read `CLAUDE.md` at the top of this repository in full first. It sets the format and the quality bar. Today is 17 December 2026. This file says what is different here.

**Who it is for.** A person in Bangladesh thinking about Germany, often a second-language reader, and a chatbot that answers from this guide. The government's own count cleared only 18 people for work in Germany in 2026, and never more than 33 in a year. So the real roads are study, skilled work, vocational training (Ausbildung), the Opportunity Card (Chancenkarte) and family. Write for someone doing it alone, without an agency.

**How to write.** Plain words, short sentences, "you". Numbered steps for what a person does, with how: where exactly, what to bring, what to type, the cost in euros and taka, how long, what you get back. Explain every German word the first time, with the German in brackets. Short bullets are welcome. Tables only where several things are compared on the same points. No dashes as punctuation, no drama, no lecture. Put the year on figures that change every year, and use the 2026 figure (and the 2027 one if it is already published).

**Evidence.**
- Work from `countries/germany/`. Save every page with `python3 ../../tools/fetch.py <url> <name>`, register it with `python3 ../../tools/facts.py source ...`, log each fact with `python3 ../../tools/facts.py add --prefix <yours> ...`, and cite the id it prints, like `[GS0012]`. Use only your own prefix. Every sentence that states a fact has an id. A quote must be copied exactly from the saved text copy.
- Official first: make-it-in-germany.com, the German embassy in Dhaka (dhaka.diplo.de), auswaertiges-amt.de, bamf.de, gesetze-im-internet.de, arbeitsagentur.de, anabin/ZAB (kmk.org), anerkennung-in-deutschland.de, daad.de, study-in-germany.de, zoll.de, destatis.de, deutsche-rentenversicherung.de. Then the Bangladesh side (probashi.gov.bd, bmet.gov.bd, boesl.gov.bd, oep.gov.bd). Then Bangla and German news and NGOs.
- Laws changed often in 2023 to 2026. Check the date on every page, look for anything newer, and say so in your report when two official pages disagree. Never write from memory.
- If a site refuses automated reading, don't work around it. List it.
- Don't put any project name, personal name or email in a web request.
- Never commit. Don't edit `LOG.md`, `doc.md` or anyone else's draft.

**Output.** Write your part to `passes/2026-12-17-germany/drafts/<your letter>.md`, starting at the heading level given, with ids in place and **Need to know** blocks for real gaps only. Exact heading names matter, because other parts point to them. End by rereading your draft as the migrant: can I do every step from this page alone?

**Final message, under 350 words:** what would surprise someone who knows Germany, what you are least sure of, conflicts between official pages, pages that refused, and anything another part must know.

## Who writes what

| Letter | Headings (## unless said) | Prefix |
|---|---|---|
| A | `## Work visa: skilled worker (degree or recognised training)`, `## Work visa: EU Blue Card`, `## Work visa: IT specialist or experienced worker without a recognised degree`, `## Getting your qualification recognised` | GA |
| B | `## Opportunity Card (Chancenkarte): come to look for a job`, `## Vocational training (Ausbildung)`, `## Nursing and care work`, `## Jobs you can't get a visa for, and fake German work visas` | GB |
| C | `## Student visa`, with language courses, studienkolleg, working while studying, and staying after graduation | GC |
| D | `## Visit visa (Schengen)`, `## Bringing your family`, `## Changing visa type`, `## Settling for good and becoming German`, `## Having a child in Germany`, `## Asylum`, `## Irregular routes and staying without papers` | GD |
| E | `## Life and work in Germany: your rights` (arrival and registration, pay and tax, health insurance, rent, bank and SIM, hours and leave, not being paid, losing the job, injury, what can get you jailed or deported, help), `## Sending money home`, `## If a worker dies, is hurt or goes home for good`, `## Contacts` | GE |
| F | `## Leaving Bangladesh` (passport, police clearance, certificates and the foreign ministry's attestation, whether you need BMET clearance, PDO, loans, the airport), and for the Background: numbers, history, government talks and **what the government's count of 18 is missing** | GF |
| V | What people say on YouTube: findings, and short passages other parts can use | GV |
