# Measurement 2, batch F: global/other-destinations

This is an independent measurement made after the full check. Nothing was fixed, no guide file was edited, and no paid API was used.

## How the sample was drawn

- A sentence counts as changed if it is in doc.md but not word for word in other-destinations/doc-before.md. Sentences were split the same way as in sample_six.py.
- The draw was uniform with no weights. Seed: random.seed(20261222 + 0), since this was the only guide in the batch (index 0).
- 791 sentences had changed or were new. 60 were drawn, as the brief asked for this large guide. The brief's estimate was about 690.
- Script and samples: bot-sessions/tmp/measure2F/draw.py and sample-1.md to sample-5.md. Items O01 to O60 are in line order.
- Five subagent checkers took 12 items each. For each item they ran `facts.py cited`, read the transcript or source at the cited point, checked claims.csv and counts.tsv (video_counts.py agrees for od-cy-north, od-cy-republic, od-sc, od-by and od-hr), and compared with doc-before.md.
- Verdicts follow check.md: ERROR, MINOR (wording or precision only, or a fault the change didn't cause), or OK.

| Guide | Changed | Drawn | OK | MINOR | ERROR | Error rate |
|---|---|---|---|---|---|---|
| global/other-destinations | 791 | 60 | 50 | 9 | 1 | 1.7% (1/60) |

One error in 60 gives a 95% Clopper-Pearson interval of about 0.04% to 8.9%. The sample is consistent with the 1% target but too small to show it is met.

## Error

**O23 (line under "You pay for a job and get only a way in", France): a true detail was lost.**
- Sentence: "An employer in France who hires a worker from outside Europe must first get a work permit … [PF0001]."
- The sentence itself is correct. Service-public F2728 says "doit préalablement obtenir une autorisation de travail".
- The fault: the sentence replaced the bullet's only action line from doc-before.md line 770: "Pay nothing before you have a contract from a company you have spoken to yourself, and a French work visa in your own passport." A grep for "Pay nothing before" and "spoken to yourself" finds that advice nowhere in doc.md.
- Correct version: keep the PF0001 sentence and put the advice back after it.

## Minor (not counted as errors)

- **O10 (line 349, Spain riders).** "This is illegal too" is cited only to FQ0117, which supports the second half: the rider saw riders go unpaid. The legality claim needs FQ0004, which is cited elsewhere in the guide. This was already in doc-before line 342, so the change didn't cause it. Fix: "This is illegal too [FQ0004], and he says…". Strictly read, this is an unsupported citation, so it could be counted as an error. The checker rated it MINOR because it predates the change.
- **O14 (Northern Cyprus).** "Everything first-hand about the north comes from three men… and one man sent back" is too broad. A farm worker's first-hand account in Cyprus Mail (October 2024) is also used (CQ0066, CQ0067). Fix: "Everything first-hand on video about the north…". The count itself is right.
- **O21 (line 662, Malta summary bullet).** "EUR 33 for the bus from January 2027" drops "a month" and the condition "workers in Malta under five years". The full detail survives at line 656, so nothing was lost from the guide.
- **O25 (Portugal, Europe Guide By A.R).** "At least two months": the speaker says both "minimum two months" and "done within two months" (u_cyS59YEx4 2:31). Fix: "about two months".
- **O26 (Boni Mirza).** The sentence leaves out that she is now part of the interviewer's project, and that the restaurant is "our" plan, not hers alone (b7Z8nXO6ZUg 4:54, 5:02).
- **O38 (line 1401, Nazmul The Great).** "Says he names agencies in his videos" [KC0013] is one-sided. At xjC98pXHVgU 4:32 he says they have "more or less stopped" naming agencies. At 5:34 he says they still name some, and at 5:53 that they do no visa work. Fix: "says he has mostly stopped naming agencies but still names some, and does no visa work himself". This is borderline: it could be read as a claim stronger than the source.
- **O41 (line 1411, Bulgaria summary bullet).** "The company Raju works with gives both [room and food]" states Raju's word as fact. Raju brings workers, so his gain is that he sells. The neighbouring bullets say "Raju says", and the full paragraph at line 1405 attributes it to him. Fix: "Raju says the company he works with gives both".
- **O45 (Romania, Eurozone Travel Agency).** The sentence drops "once the visa comes" and "or a cheque for it", and gives the deposit as going to "it" rather than to whichever agency sends you (y1RhUzqb674 3:37–3:45). The wording is the same as doc-before line 1529, so the change didn't cause it.
- **O54 (Belarus/Russia group of five).** "One had to go home" reads as final. The speaker adds that the company promised to bring him back within two months (t-PWou4wxmI 7:53–8:03, claims C0268). This was not in doc-before either.

## OK (50)

O01 to O09, O11 to O13, O15 to O20, O22, O24, O27 to O37, O39, O40, O42 to O44, O46 to O53, and O55 to O60.
