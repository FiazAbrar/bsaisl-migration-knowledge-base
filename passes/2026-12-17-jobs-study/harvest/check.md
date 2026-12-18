# Check of the second-reading notes

## How the sample was drawn

120 notes from `harvest/notes/pack0N.ok.jsonl`, 15 per pack, using Python `random.seed(20261218)`. In each pack 8 were drawn from the use-3 notes and 7 from the rest. The sample came out at 88 use-3, 29 use-2 and 3 use-1. For each note I read the transcript from 120 seconds before the quote's second to 120 seconds after it. A few notes needed the whole transcript, because a whole-video segment carries `s=0` or the claim draws on a later passage. Script and sample list: `/tmp/chk/draw.py` and `/tmp/chk/sample.json` (temporary files).

## Error rate

- **Wrong fact** (the claim says something the speaker doesn't say): 5 of 120, **4%**.
- **Leaves out something that changes the meaning**, or adds advice the speaker didn't give: 4 more. Together that is **9 of 120, 7.5%**.
- Two numbers I couldn't locate in the window and haven't counted as errors: P5:70 ("27 lei" for a double order) and the detail in P6:147 noted below.
- The notes are reliable on currency, lakh against thousand, and dates. Hearsay is nearly always marked ("he says", "he reckons", "as far as he knows"). The `who` field almost always holds up. The exception is P4:37, where it isn't `who` that goes wrong but the claim.

## Wrong notes

**pack04 line 169** (ul0sled2Bbs, use 3). Transcript: he explains the 10-day written-request rule, then tries the self-request in Absher on screen. It is refused every time ("your occupation doesn't allow self-issue"). He says it doesn't really work for ordinary jobs, and that the real route is the labour office or the sponsor. The note keeps only the rule, and no other note from this video mentions the refusal. Corrected: *The law lets you ask Absher for your own leave or exit if the sponsor ignores a written request for 10 days, but when he tried it for his occupation (ordinary labourer) Absher refused every time. In practice take the written request to the labour office or work it out with the sponsor.*

**pack04 line 136** (ikPGmF7oBh4, use 3). Transcript: Tk 50,000 on the first day, then "1 lakh" handed over, then "Karim took 1.5 lakh", and she adds it up herself: "so 2.5 lakh". Everything together, with medical and passport, came to Tk 3.65 lakh. The note lists three payments that add up to 3 lakh, against her own 2.5 lakh. The money went to the broker's family (Majnu, his father Karim), not plainly "the neighbour". Corrected: *She paid the broker's family Tk 2.5 lakh in parts (she mentions 50,000, 1 lakh and 1.5 lakh, and adds them up to 2.5 lakh herself). With medical, passport and other costs it came to Tk 3.65 lakh, part borrowed at interest.*

**pack04 line 37** (BEnbYRE0huk, use 3). Transcript: send a CV and cover letter, they phone and interview you about construction, and if they are satisfied they hire you. I found nothing about showing Singapore papers or about the company then applying for his LMIA. Corrected: *He sent a CV and cover letter to companies. They phoned and interviewed him about building work, and hired him once satisfied.*

**pack06 line 147** (_jJn89636gM, use 3). Transcript (8:00–8:16): push-ups and holding on elbows and toes for 5 to 15 minutes, which left him with spine trouble. Elsewhere, beatings until the hands bled, and electric shocks. "Hands and mouth taped" isn't in the window. Corrected: drop the taping unless it is found elsewhere in the video.

**pack01 line 106** (1kB0Nv0RmrY, use 3). Transcript: he will go round the market and the villages to see whether households have bulls to fatten for about eight months. Cattle bought from traders who bring them from far away don't do well. When buying he looks for a red coat and good horns, ears and tail. These are grown bulls for Eid, not calves, and it is his plan, not his habit. Corrected: *He plans to buy bulls for Eid fattening from village households, not traders, whose cattle come from far away and do badly. He looks for a red coat and good horns, ears and tail.*

## Notes that leave something out or add advice

**pack04 line 47** (CjB6RMRUD08). It says the offer is safer from the company's own domain. Right after this the speaker says a website and domain prove nothing, because a small firm can make one, and tells people to trust big chains. P4:48 carries this. A bot quoting line 47 alone would mislead, so merge the two notes.

**pack04 line 165** (nDrYKR6qh3c). "GOSI is 2%, so SR 8 on 400." The speaker goes straight on: also check how many Saudis are registered on the establishment and at what wage, because their share is split among the workers, so a larger charge can be real. P4:166 carries this. On its own, line 165 tells a worker to refuse what may be a legitimate charge, so merge the two.

**pack06 line 138** (PrHcUc92jzM). "He moved from firm to firm to earn more." He could only do it because his boss gave him a release letter each time, as subcontracted labour. P6:139 carries this. On its own, line 138 reads as "just switch employers", so merge the two.

**pack03 line 142** (NTpWTay-HT8). "Compare the two" is the note-taker's advice. He only says the pay is in the offer letter and the hours and pay are on the visa. Drop the phrase. A milder point: "Ask for the offer letter before agreeing" also turns his description into an instruction.

## Notes that hold up but sit close to the line

- P1:95 ("a building trade pays best") is a little stronger than his "the value of the work is much better".
- P1:4 correctly says the currency isn't clear.

## Flags

85 notes are flagged in `flags.csv` (one flag per note):

- **irregular (42):** working or living without papers, or before a residence card, and where police don't check; using someone else's papers or a car in someone else's name; renting delivery app accounts (Saudi Arabia, France); cash-in-hand or night jobs beyond student limits; someone else sitting the pre-departure course; a broker getting people through an operator test; the Libya and Tunisia route how-tos (tourist visa through Dubai, an inner tube in place of a life jacket); the irregular route to the US; working hidden while illegal in Saudi Arabia; "outside kafeel" work; outside income on top of the salary.
- **private (32):** a named private person in trouble. Examples: Rasel, Amena and her son Anwar, Rajon (and Igor and Julia, named in P5:77), Shipa, Rana Sikder, Tanvir Hossain, Tofail/Tofayel, Islam Mahbub, Abdul Gani, Monisha, Rashida, and Sayem working without a permit.
- **names-agency (4):** Jabal-e-Noor, RS International and TRS (P5:76), Sinopec (P5:89), KTNT (P6:17), Puspita Overseas (P6:129).
- **seller (7):** the quail farmer who sells birds (P1:120), the "Hello Visa BD" channel's cost notes (P6:11–16), and the vlogger offering to place viewers (P6:55).

The calls on "private" are mine. I left out people who are the public face of their own channel (Arju, Jharna, Tareq).

## Corrections made (18 Dec 2026)

All edits are in `notes/pack0N.jsonl`; `harvest_check.py` was then rerun on packs 1, 3, 4 and 6 (all lines pass). Line numbers above are the old `.ok` numbers.

- pack01 106: calves changed to bulls for Eid fattening, and stated as his plan.
- pack03 142: dropped the added advice ("Ask for the offer letter before agreeing", "Compare the two"); now only what he says.
- pack04 37: dropped "showed his Singapore papers" and "the company applied for his LMIA".
- pack04 47: merged with old 48 (a website or domain proves nothing; trust big chains' official email); old 48 deleted.
- pack04 136: sum corrected to Tk 2.5 lakh to the broker's family, as she totals it, Tk 3.65 lakh in all.
- pack04 165: merged with old 166 (check the Saudi employees' GOSI share); old 166 deleted.
- pack04 169: now says Absher refused every try for his occupation, and points to the labour office or sponsor.
- pack06 138: merged with old 139 (he could move only with his boss's letter each time); old 139 deleted.
- pack06 147: "hands and mouth taped" removed; beatings and electric shocks kept.

The deletions shift line numbers in packs 4 and 6. `flags.csv` has been renumbered to the new `.ok` lines, and every row was checked against its video id.
