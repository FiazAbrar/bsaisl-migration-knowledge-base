# How much migration knowledge it takes to read the records

Angle: what a raw lookup result means only to someone who knows the corridor, and whether our bot (Claude Sonnet with the knowledge base and `read_sections`) gets that meaning without help. Judged by the owner's update: does it make our bot's answers more correct?

Sources read: `countries/saudi-arabia/doc.md` (Who the sponsor is; How a job reaches you; Step 1 Before you pay, relative's visa; Steps 2, 7; Scams; Avoid a "free visa"), `countries/malaysia/doc.md` (The quota; Company/agent/free visa; Processing agency; The cap; Step 3; Step 5; Scams), `countries/qatar/doc.md` (What the visa says; Who sells; Why a genuine visa can still be bad; Free visa; Step 5; Scams), `countries/united-arab-emirates/doc.md` (Chain; Free/partner/company visa; Clearance data; Step 5; Scams), `global/dalal-scams/doc.md` (all scam sections), `agencies/doc.md` (How to use; How counted; Who is behind; red flags), `navigator-bot/prompts/system.md`, `navigator-bot/src/ai/prompt.ts`, `../../eval-results.md`, `../v2/30-design.md`. Official URLs below are as the KB cites them; I did not refetch them.

## Evidence: how the bot meets the KB today

- The bot's prompt holds the shared guides' contents lists and the chosen country's contents list; section text arrives only when the bot calls `read_sections` (`src/ai/prompt.ts` lines 29-85; `prompts/system.md` line 33). The four country docs read here are 42,500-70,000 words each.
- The prompt already names the warning classes in general words: "a sponsor who is a person rather than a company", visit visa sold as a job, "free visa", "the trade the guide links to scams", fee against the legal maximum, women domestic workers who should pay nothing (`system.md` lines 96-97, 109-110).
- Eval (`eval-results.md`): 12/12 on made-up Saudi papers, 8/8 scams caught, each run once, papers written by the prompt's author. It noticed a company number starting 10 where the guide says 7. No case fed the bot a raw official record (visa enquiry page, MyIMMs status, OEP row). So how well it reads records is untested.

So the bot knows the classes. The open question is whether it recognises that a raw value belongs to a class, and opens the section that says so.

## Interpretations a generic model would get wrong from raw records

Column "Carry": **F** = a fixed field, normalisation or per-country/per-type `means`/`does_not_show`/`could_mean` line can carry it, written once from the KB; **K** = needs reasoning over the KB plus what the person said; **N** = no record touches it.

| # | Raw record | Wrong or missed reading | Source | Carry |
|---|---|---|---|---|
| 1 | Saudi visa, sponsor a person (ID/iqama number, not a 7-prefix unified number), occupation house driver/domestic | "Work visa found, fine." Means a household visa: domestic-worker law, outside the Labour Law, work only for that household; the classic free visa | SA Who the sponsor is [C0131, SK0001, SH0024]; ksavisa.sa/track-application | F: `sponsor_kind: company/establishment/household` from number format and occupation. The 1/2 prefix for Saudi ID/iqama is my own knowledge, not in the KB; needs a source |
| 2 | Saudi occupation عامل عادي (amel adi) or load-unload | Reads as an ordinary labourer job. KB: new free visas are issued under these because load-unload needs no skill test | SA relative's visa [RA0028, RB0045] | F (occupation table with citation) |
| 3 | Saudi passport search → nothing | Read as fake. Before the agency files the MOFA, a passport search shows nothing | SA relative's visa item 1 [RB0023, SI0006] | F (`could_mean` per country and identifier) |
| 4 | Company number 10xxxxxxxx | Accepted. Unified number (starts with 7) replaced CR | SA Step 1 [A0123] | F (`needs_input` hint) |
| 5 | ZATCA VAT lookup: not found | Read as shell company. Firms under SAR 375,000 revenue needn't register | SA Step 1 [CV0011]; zatca.gov.sa TaxpayerLookup | F (`could_mean`) |
| 6 | Qatar MOI Visa Inquiry: "Valid To Use" | Read as a real job. MOI shows a visa sold as a free visa as genuine too | QA Why a genuine visa can still be bad [W0062, QH0025]; fees2.moi.gov.qa/moipay/visa/inquiry | F (`does_not_show`) |
| 7 | Qatar statuses "Ready To Print", "Under Outside Process", "Requested Visa Not Found" | Mistranslated; "not found" read as fake (may mean not processed yet) | QA Step 5 [N0035, N0036] | F (status map) |
| 8 | Qatar trade gardener/farm worker, offer says driver | Minor mismatch. A barred trade can never get a Qatar driving licence; the list isn't published | QA What the visa says [QM0012-14] | F detects (`occupation_differs`); consequence K |
| 9 | Malaysia MyIMMs LULUS / TANGGUH / BATAL | Malay codes; LULUS read as a job waiting. Quotas are approved on paper eligibility (100 asked for 10 needed); A-to-B workers can't tell | MY Step 3 [W0065]; The quota [YE0013]; The trap [RE0017-20] | Codes F; ghost job K/N |
| 10 | OEP agency Active for a Malaysia job | Read as allowed. Only BOESL and 25 processing agencies file Malaysia visas; others are associates needing an NOC | MY Processing agency [Z0145-9] | F if the FWCMS list is loaded into `check_agency` |
| 11 | OEP row "Cancelled", validity 2028 | Read as valid by date | QA Scams [A0031] | F (status wins over date; already in O1 design) |
| 12 | OEP Active | Read as trustworthy. Active agencies include ACC-case and arrested owners | agencies How to use item 1 | F (`does_not_show`; press already in O1) |
| 13 | No BMET permission letter for this employer | Read as fraud. Saudi single visas rarely have letters; letters cover well under a tenth of departures; list stops 10 Dec 2025; no 2026 Malaysia letters | agencies How counted [P0001]; MY Step 1 item 6 [G0030] | F (`does_not_show` per country) |
| 14 | Letter found, agency on it ≠ agency taking money | Ignored. Licence renting / file processing; the licence holder got ~Tk 20,000 of Tk 4-5 lakh and recovery is weak | agencies Who is behind; SA relative's visa item 6 [RD0007-11] | Detect F (`compare_with`); meaning K |
| 15 | UAE ICP residency "Investor/Partner" | Read as better than a labour visa. Allows work only for own licence; jail and deportation cases | UAE Free/partner/company [N0107-10] | F (type `means`) |
| 16 | UAE MOHRE work permit in your name | Read as yours. Employer may switch it to another worker within 6 months, twice | UAE Step 3 The trap [W0069] | F (`does_not_show`) |
| 17 | UAE title "Manager"/"Accountant" for a labour job | Read as a bonus. Title mismatch can get the visa cancelled | UAE Clearance data [N0055] | Detect F; meaning F (reason text per country) |
| 18 | UAE visa "Cancelled" | Person offered paid reinstatement. Only the UAE government reactivates | UAE Scams 3 [N0053, XD0004] | F |
| 19 | Australian visa check shows granted (417/651) | Read as genuine. Not open to Bangladeshi passports; rings use the correction facility | dalal-scams Proof that is not proof [FV0171-2] | F (`open_to_bangladeshis` per subclass), if an AU source is added |
| 20 | Domestic-worker visa, any fee | Small fee accepted. She should pay nothing; the household pays the recruiter (SA cap SR 11,750; QA QR 14,000) | SA Women [SM0035, SP0008]; QA Domestic route [W0105] | F (type `means`); fee asked K |
| 21 | Fee paid vs cap | Tk 4.8 lakh looks normal (it is the market rate). Cap depends on corridor, letter, route: Saudi letters Tk 50,000-58,610, UAE Tk 1,07,780, Malaysia Tk 1,54,000 announced, status unclear | agencies item 2 [A0112]; UAE In one minute [MA0009]; MY The cap [MP0459] | K (no fee field in O1) |
| 22 | All records clean (Russia army, Cambodia, Malaysia no-job) | "Verified." Records can't show it | dalal-scams When all are real | K (corridor alerts, press) |

## Share of the guides' scams O1 alone leaves to the bot's own knowledge

I listed 42 distinct scam patterns across the six guides (dalal-scams sections, plus each country's Scams list, deduplicated). Count, unweighted, my classification:

- 7 (17%) O1 as drafted both detects and explains: forged visa, visit visa sold as work, shell company, unlicensed or cancelled agency, flagged agency, fake Malaysian pass, UAE paid reinstatement.
- 4 more (to 26%) with fixed fields from the table: household sponsor (1), Australian ineligible subclass (19), Malaysia non-processing agency (10), domestic worker charged (20).
- 4 (10%) O1 detects a difference but the meaning needs the KB: free visa from a real company, title/trade mismatch, agency on papers ≠ recruiter, "visa stuck, pay more" against a record status.
- 6 (14%) need KB reasoning with little or no record: fee over cap, ghost jobs/labour-supply/A-to-B, women trafficked as domestic workers, all-real-papers corridors, Sabah jobs, "embassy fee".
- 21 (50%) no record touches: staged payments, personal bKash, passport kept, medical and skills-test rackets, smart-card sale, loans, fake ads and sites, hundi, flight via a third country, stamp paper and cheques, refunds, sub-agents, QVC/Tasheer slip brokers, contract substitution (except UAE MOHRE offer), and others.

So O1 alone leaves about 74% of patterns (64% without the fixed-field additions counted) to the bot. Weighted by harm the share is higher: the commonest losses (no iqama/no work, over 90% of BMET's 2025 complaints, agencies `doc.md` [AE0047]; overcharging) sit in the K and N rows. Opinion: this is no argument for reasoning inside the API, because the bot already holds the KB and the prompt already names those classes. The gap the API can close is the F rows: turning a raw value into the class the bot knows to reason about.

## Opinion: what this means for our bot

- The K and N items are the bot's job either way; the paper eval suggests it does them when the right section is open. Putting a second AI inside the API (O2/O3/O4) would re-read the same KB with less of the person's story.
- The F items are where the bot is most likely to fail: the knowledge is in a section it opens only if it already suspects the class. Arabic occupations, Malay status codes, ID-number formats and "Cancelled with a 2028 date" don't trigger that suspicion. Code mapping is more reliable than hoping for a `read_sections` call, and costs nothing per check.
- Better than O1-O5 alone: **O1 + KB-keyed fields**: `sponsor_kind`, normalised status, occupation and type annotations, per-country `could_mean`/`does_not_show`, each carrying `see: [guide section ids]` so the bot opens the right section in one step. Written from the KB, cited, versioned with it.

Ranking for our bot: 1) O1 + KB-keyed fields and section pointers; 2) O1 as drafted (works, but relies on the bot spotting the classes in raw values); 3) O5 (helps input, not interpretation); 4) O3 (adds a model where a table does better); 5) O2/O4 (duplicate the bot's own reasoning, add a second loop).

What would change my mind: a record-reading eval (real visa enquiry pages, MyIMMs, OEP rows, 3-5 runs each) where Sonnet with plain O1 results opens the right sections and gets the F items right more than ~95% of the time, which would make the extra fields unnecessary; or one where it fails K items even with pointers, which would argue for an `assess` tool after all.
