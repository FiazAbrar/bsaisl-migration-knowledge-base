# Devil's advocate: two tools, one tool, or something else

Question: should the standalone API be exactly `check_visa` and `check_company`? I worked from eight caller situations and the code that runs checks today (`navigator-bot/src/ai/check-tools.ts`, `src/visa/catalog.ts`, `src/agencies/registry.ts`). Three designs are compared:

- **2T**: `check_visa(country, details)` and `check_company(country, name/number)`, with Bangladeshi agencies as `check_company("bd", …)`.
- **V**: one `verify` tool taking text and a file. Our agent reads the input and picks the checks.
- **R**: one tool per kind of official record, named the way callers ask (proposed below).

Each situation counts calls, ambiguity points (the calling model has to guess which tool or which field) and failure points (where a wrong or empty answer is likely).

## The eight situations

**1. Photo of a Saudi visa.** The Saudi tracker needs the 10-digit visa number and the passport number (`SA_TRACKER.needs`).
- 2T: the caller's model reads the photo and calls `check_visa("sa", {visa_number, passport_number})`. That is 1 call, plus an optional `check_company` on the sponsor. Ambiguity: 0. Failures: the caller misreads a digit (so the result must echo `searched_for`); the passport number isn't on the visa, so the call comes back `needs_input`; the sponsor's company register needs a Nafath login, so it becomes a person's step.
- V: 1 call. File transport is still unsolved (a model can't put bytes into tool arguments), and our OCR becomes another failure point.
- R: same as 2T.

**2. Offer letter naming an employer, an agency and a visa number.**
- 2T: 3 parallel calls: visa, employer, and agency as `check_company("bd")`. Ambiguity: 1. The model has to know that an agency is a "company" in Bangladesh. The tool description can say so, but the result vocabulary ("registered, active") still describes the wrong thing (see 7). Failures: the visa call needs the passport number, which an offer letter rarely shows. The most valuable signal is the join: does the visa's sponsor equal the offer's employer, and does the agency hold a permission letter for that employer? (The Saudi "free visa" warning depends on it.) In 2T that join is left to the caller.
- V: 1 call with no ambiguity, and we do the join. But that means extracting claims, choosing checks and judging fit, which is the judgement the owner moved out of the product. It also brings back the prompt-injection-into-browser surface from 02-adversarial #3.
- R: 3 calls, ambiguity 0. The join becomes a plain string comparison for the caller, provided each result returns the fields to compare: sponsor name and number, occupation, and the employers named in the permission letters.

**3. A typed company name only.** Example: "Is Al Noor Trading real?"
- 2T: `check_company` requires a country. The model has to guess both the country and whether this is the agency in Bangladesh or the employer abroad. Ambiguity: 2. Failure: a wrong guess gives `not_found`, which a caller will read as "fake" (02-adversarial #6). That is the worst failure on the list, because it can make a genuine worker drop a real job.
- V: 1 call. The guess still happens, but hidden inside our agent.
- R: ambiguity 1, and it is a question the person can answer ("the agency here, or the company abroad?"). The tool descriptions make that question obvious.

**4. A Malaysian calling visa.** `MY_PRA` and `MY_EVISA` are automatic, but the Malaysian check is keyed on the employer's company number plus the application number (catalog `automation.next`).
- 2T: 1 to 2 calls. Ambiguity: 1. A visa check that takes a company number blurs the visa/company line: should the model send the ROC number to `check_visa` or to `check_company`? Failure: `details` is free-form and the fields differ by country, so the first call often bounces as `needs_input`.
- V: 1 call.
- R: same as 2T, but `needs_input` lists the exact fields for that country, so the bounce costs no browser run.

**5. A Qatar company behind a Qatar ID login.**
- 2T, V and R all take 2 calls: the first returns a person's step and a token, and days later the same tool is called again with the token and a screenshot. Ambiguity: 0. Failures, the same in all three designs: token expiry, a person with no QID who can't do the step, and an unverified screenshot. The design choice doesn't matter here.

**6. A BMET smart card or emigration clearance.** BMET (Bureau of Manpower, Employment and Training) issues emigration clearance on a smart card. It links the worker, the visa, the employer and the agency, and it gates PKB loans and the worker air fare (Saudi doc, Step 8).
- 2T: the paper isn't a visa (Bangladesh issues it, not the destination) and isn't a company. A model will try `check_visa("bd", …)` or `check_company("bd", …)`. Ambiguity: 2. Failure: either call returns `not_found` or an error that looks like a negative finding.
- V: 1 call, but no source exists behind it either. I found no clearance lookup in the catalogs, and none has been researched. So V answers "can't check" after spending an LLM call.
- R: no tool until a source is confirmed, so there is nothing to misroute. Permission letters belong with the agency (`registry.ts` keys them by agency). Note that `activity.csv` holds date, country, workers and jobs, and no visa numbers. So "find the permission letter for this visa number" is not possible with today's data, whichever design is used.

**7. "Is my agency licensed?"**
- 2T: 1 call. Ambiguity: 1. The model has to map "licensed agency" onto "is this company registered and active". Failure: wrong vocabulary. A BMET RL licence is a recruiting licence, not company registration. Bangladesh's company register is RJSC (the Registrar of Joint Stock Companies). If RJSC is ever added, `check_company("bd")` has two meanings. The fixed "what this doesn't prove" text also differs. For an agency it is "may recruit, not honest" (the current `check_agency` description). For an employer it is "the firm exists, not that this job does". One tool would need both, switched on country.
- V: 1 call, ambiguity 0.
- R: `check_agency`, 1 call, ambiguity 0. It is today's tool, with its own wording.

**8. A bank checking a loan applicant's visa.**
- 2T: 1 call to `check_visa`. The bank will also want the smart card (PKB lends only after it), and no tool covers that. The bank also wants a record it can file, while 02-adversarial #1 says no result may be presentable to a third party. And it is a third party typing someone else's passport number, which raises consent. Ambiguity: 0. Failure: policy, not routing.
- V: same issues, plus a `message_for_person` the bank doesn't need.
- R: same as 2T. Handle it per key: an institution key with a `purpose`, consent attested, and an audit copy kept by the bank, never by us.

## Tally

| | Calls (sum over 8) | Ambiguity points | Likely false negatives from misrouting |
|---|---|---|---|
| 2T | about 13 | 7 (situations 2, 3x2, 4, 6x2, 7) | 3 (situations 3, 6, 7) |
| V | 8 | 0 visible, about 4 hidden inside our agent | 3 hidden, and the caller can't see them |
| R | about 13 | 2 (situations 3, 4), both answerable by the person | 0 |

Call count barely matters. Callers run the lookups in parallel, and each costs a browser run whatever the design. What decides it is the ambiguity and misrouting columns.

## Do callers think in visa and company?

No. They think in papers ("this visa", "this offer letter", "my smart card") and in questions ("is the agency licensed?", "is the company real?"). An offer letter spans three records. A smart card is a fourth thing. "Agency" is its own concept to every Bangladeshi caller, and to BMET.

The split that holds up is neither papers nor our data sources. It is **who issued the record**:
- the destination government's permission to enter or work (visa, work permit, calling visa, IPA, e-visa);
- the destination company register;
- Bangladesh's regulator (BMET agency licence and permission letters, and later clearance).

That matches how callers ask (one paper usually means one issuer) and how results must be worded (each issuer has its own "doesn't prove" line). A paper-shaped API (`check_offer_letter`) would force us to read papers and judge the joins, which turns it back into V.

## Is "Document Verification API" misleading?

Yes, twice over. Nothing in the product reads a document: the caller extracts the numbers. And "verification" is the word 02-adversarial #1 tells us never to use: a broker's screenshot reading "Document Verification API: found" works as a certificate. The product looks up official records and reports what they show. Names that fit: "Official Records Lookup API" or "Migration Records Check API". Avoid "verify", "verification" and "document" in the product name, the tool names and the field values.

## Verdict: other, three record tools

```
check_visa(country, fields)     destination visa / work permit / calling visa / IPA records
check_employer(country, name|number)   destination company register (foreign employers only)
check_agency(rl_number|name)    Bangladesh: BMET recruiting licence + permission letters
get_check_result(check_id)      read handle for runs over ~50 s (not a fourth check)
```

Design rules that make the list work:
- Every tool's `needs_input` names the exact fields for that country, before any browser run. That removes most of the failures in situations 1 and 4.
- Every result carries `searched_for`, `source`, `checked_at`, `data_as_of` and a fixed `does_not_show` line for that issuer. It also returns the fields a caller needs for the join (sponsor name and number, occupation, the employer and country in each permission letter), so the caller can judge fit without us judging it.
- `check_employer` refuses `country: "bd"` with a recoverable error pointing to `check_agency`. That closes the misroute in situation 7.
- A tool exists only when an official source stands behind it. Add `check_emigration_clearance` only once a BMET or OEP (Overseas Employment Platform) clearance lookup is confirmed. Until then, no tool, so there is nothing to misroute.

What 2T gets right and R keeps: there is no judgement inside, the caller owns the risk call, each tool is narrow enough to describe in a few lines, and the person's step stays "the same tool again with a token".

## The strongest argument against my verdict

**The join is the product, and only V does it.** The two frauds that matter most pass every single-record check. One is a real visa with no real job (the azad or free visa). The other is a licensed agency selling a visa for an employer it holds no permission letter for. Each record comes back clean. The scam only shows when sponsor, offer employer and agency letters are compared, and a typical caller is a small NGO bot on a cheap model that won't do that comparison. It will relay "visa found, agency licensed" as "safe". That is exactly the broker-certification harm in 02-adversarial #1 and #4, and R makes it easier, because each clean result looks authoritative on its own. V puts the comparison inside, where we control it.

My answer: the owner moved judgement to the caller, and a comparison of three fields isn't a judgement. If callers prove unable to do it, the fix is a fourth read-only tool, `compare_records(check_ids[])`. It returns field-by-field `same | different | not_on_record` with no risk verdict. That is still not V.

A smaller counter-argument: an agency legally is a company, and the owner chose two tools. If the owner keeps 2T, the least it needs is a `register` field in every result (`bmet_rl_licence` or `company_register`), wording that switches on it, and the description line "Bangladeshi recruiting agencies: use country bd". Even then, situation 7's vocabulary problem and situation 3's misrouting remain.
