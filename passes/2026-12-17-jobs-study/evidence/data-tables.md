# Tables and sources for data.md

## Datasets side by side

| Dataset | Job abroad asked? | Pay asked? | Promised or contract pay? | Hours / deductions? | Who is covered | Who is left out | Size | Raw data |
|---|---|---|---|---|---|---|---|---|
| BMET clearances (Overseas Employment Platform report) | Job label on the clearance, not the job done | No | No | No | People cleared to leave | Irregular and some visit-visa workers; what happens after departure | About 1.0 to 1.3 million a year, 2022-2025 | Counts are public from 21 June 2022, free; no person-level data |
| Cost of Migration Survey 2020 | **No.** "Skills type" appears to come from BMET records | Yes: usual, first 3 months, month 12 | Yes, contract pay | Both | On BMET's list, left 2015-2018 | Not on the list; left later | 8,000 households, 80 sub-districts | Possibly at the bureau's on-site lab; not confirmed |
| Labour Force Survey 2022 (2023 and 2024 publish the same tables) | **No** (2022 form) | Yes: usual, first 3 months, month 12 | No | No | Households with a worker who left in the last 4 years | Whole households abroad | 30,816 households a quarter; number of migrants not stated | As above |
| Socio-Economic and Demographic Survey 2023 | **Only** worker / professional / housekeeper | No | No | No | Household members abroad 6+ months; returnees of last 5 years | Whole households abroad | About 301,000 households planned | As above |
| Household Income and Expenditure Survey 2022 | "Occupation" asked; unclear if abroad | Money sent only | No | No | Members who migrated in last 5 years | Whole households abroad | 14,400 households | As above |
| World Bank returnee survey 2018/19 | **Yes**, full job history | Yes | Yes, expected pay (recalled) | Not confirmed | Returned after 2009; rural and semi-urban | Cities; still abroad; left after 2019 | 5,000 households | Not in the public library; ask |
| Malaysia lottery study 2018 | Yes (plantation scheme) | Yes | No | Hours | Applicants to the 2013 government scheme | Everyone else | 3,512 interviews | Deposit listed at openICPSR project 174281; page refused automated reading |
| ILO returnee profile 2013-14 | Yes, by trade | Not checked | Not checked | Not checked | Returnees at two airports with 2+ years abroad | Short stays, early returns | 1,200, by availability | Not found |
| BIHS 2018-19 | Migration module exists; questions not seen | Not seen | Not seen | Not seen | Household panel | Not checked | Not checked | Harvard Dataverse, free after a name-and-email form |
| BEMS 2019 | Trip file; questions not seen | Not seen | Not seen | Not seen | South-west Bangladesh | Rest of the country | About 4,000 households | ICPSR, described as public-use |

"As above": the bureau's lab page covers its censuses and surveys in general. I could not open the catalogue to confirm each one.

## Cost of Migration Survey 2020: contract pay and received pay (Tk a month)

These are different groups of people. Contract figures come only from the roughly 24% who had one.

| Country | In the contract | First 3 months, received |
|---|---|---|
| Saudi Arabia | 26,180 | 23,644 |
| Oman | 27,017 | 20,974 |
| Malaysia | 29,723 | 25,379 |
| Qatar | 29,174 | 24,287 |
| Singapore | 46,895 | 39,613 |
| All | 29,855 | 25,270 |

The received column is wages before benefits are added and deductions taken off, so it differs from the earnings table in `data.md`.

Printing inconsistencies in the same report: the summary gives average earnings as Tk 25,693 and men's as Tk 24,673; the results table gives the overall average as Tk 23,693. Press reports repeat both. An average of 25,693 can't sit above both men (24,673) and women (18,033), so 23,693 is the one to use (it also matches the weighted average of the two).

## Labour Force Survey 2022 by quarter: average monthly earnings (Tk)

| | Q1 | Q2 | Q3 | Q4 |
|---|---|---|---|---|
| All | 23,439 | 25,808 | 26,064 | 29,377 |
| Saudi Arabia | 21,240 | 25,721 | 27,189 | 25,679 |
| Malaysia | 21,291 | 27,305 | 32,544 | 34,150 |
| Qatar | 20,846 | 21,988 | 27,686 | 32,607 |
| Oman | 19,009 | 22,870 | 22,672 | 22,959 |
| Singapore | 35,538 | 33,132 | 28,630 | 55,133 |

## Cost and months to earn it back

| | 2020 survey | 2022 | 2023 | 2024 |
|---|---|---|---|---|
| Average cost (Tk) | 416,789 | 381,967 | 417,425 | 463,450 |
| Average monthly earnings (Tk) | 23,693 | 26,172 | 35,649 | 42,599 |
| Months of pay | 17.6 | 14.6 | 11.7 | 10.9 |

"Months of pay" assumes every taka earned goes to the debt. Nobody can do that, so real recovery takes longer.

## Sources

BBS and BMET files sit on the government file store: `https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/` followed by the path shown.

1. BMET, overseas employment by country and year, to May 2025. https://bmet.gov.bd/pages/static-pages/6922de24933eb65569e1887f (read)
2. BMET-hosted paper, "Bangladesh Expatriate Workers and their Contribution to National Development". `office-bmet/2024/12/aa9a8b4bb4cb49d58c4b77f95db98763.pdf` (classification section read)
3. BMET-hosted paper, "Migration Scenario: Nature, Patterns and Trends". `office-bmet/2024/12/c0e7bfc423e04e7d89525966728c7b9d.pdf` (skill section read)
4. BBS, Cost of Migration Survey 2020. `office-bbs/2024/12/b5f9f81267c846639043204495c06943.pdf` (methodology, main English chapters, questionnaire)
5. The Business Standard, 18 December 2023. https://www.tbsnews.net/bangladesh/migration/skilled-labour-migration-bangladesh-rises-759570 (read through a summary tool)
6. BMET annual report 2021-22, section 3.5. `office-bmet/2024/12/62ce4034bb594b3d9dc1d58e96d1b3d9.pdf`
7. BMET annual report 2022-23, section 3.5 and performance indicators 1.1.1 and 1.1.6. `office-bmet/2024/12/ad8be6e8c85541a6a14230e0ffa5a160.pdf`
8. World Bank, Institutional assessment of Bangladesh migration system. https://documents1.worldbank.org/curated/en/446181539106128109/pdf/Institutional-assessment-of-Bangladesh-migration-system.pdf (relevant sections read)
9. The Business Standard on OKUP's "A Critical Assessment of Remittance Drain". https://www.tbsnews.net/node/1264361 (news summary only)
10. BBS, Labour Force Survey 2022, chapter 15, tables 65-68, questionnaire section 14. `office-bbs/2024/12/4ef9b287ba364d66b332c02b19745875.pdf`
11. BBS, Labour Force Survey 2023, chapter 15. `office-bbs/2026/6/6dfd6e64-9886-4169-a11a-3805ddbfd111.pdf`
12. BBS, Labour Force Survey 2024, chapter 15. `office-bbs/2026/6/1ea6c3c0-db53-4fea-90e8-da4be96125da.pdf`
13. Yearly average exchange rates from Focus Economics. https://www.focus-economics.com/country-indicator/bangladesh/exchange-rate/ (search extract only)
14. BBS, Report on Socio-Economic and Demographic Survey 2023, sampling, chapter 6, questionnaire modules 11-12. `office-bbs/2026/4/ab294617-988e-4afd-ad84-edc58abde8bb.pdf`
15. BBS, HIES 2022 questionnaire, section 8C. `office-bbs/2024/12/e8933bf0061446e2884ac9bb97171aaa.pdf`; report `office-bbs/2024/12/22b6e770f6a84cd9a48ff636ae506818.pdf`
16. World Bank, Toward Safer and More Productive Migration for South Asia, box 4.1, figures 1.3, 1.4 and 4.6. https://documents1.worldbank.org/curated/en/903161585816440273/pdf/Towards-Safer-and-More-Productive-Migration-for-South-Asia.pdf
17. World Bank working paper 9930, data section and note 10. https://documents1.worldbank.org/curated/en/493361644263971771/pdf/Capital-Markets-Temporary-Migration-and-Entrepreneurship-Evidence-from-Bangladesh.pdf
18. Returns to International Migration: Evidence from a Bangladesh-Malaysia Visa Lottery, 2023. https://economics.yale.edu/sites/default/files/2023-10/mobarak-et-al-2023-returns-to-international-migration-evidence-from-a-bangladesh-malaysia-visa-lottery.pdf (design and earnings sections read)
19. ILO, The Homecoming, 2015. https://www.ilo.org/publications/homecoming-profiling-returning-migrant-workers-bangladesh
20. Dhaka Tribune on OKUP's arbitration study. https://www.dhakatribune.com/bangladesh/laws-rights/425738/study-migrant-workers-recover-12-15%25-of-costs (news summary only)
21. RMMRU and SDC, Social Cost of Migration, section 1.7. https://www.rmmru.org/newsite/wp-content/uploads/2024/03/Social-Cost-of-Migration-Elderlies-and-Siblings1.pdf
22. https://microdata.worldbank.org/catalog/2938 and https://microdata.worldbank.org/catalog/2944 (catalogue entries, full country lists checked)
23. BIHS https://doi.org/10.7910/DVN/NXKLZJ (file list seen); BEMS https://www.icpsr.umich.edu/web/ICPSR/studies/38846 (search extract only)
24. ILO, Assessment of Labour Migration Statistics, Saudi Arabia. https://www.ilo.org/media/569621/download (relevant sections read)
25. BBS microdata lab page, updated 17 October 2026, linked from https://bbs.gov.bd (read)
26. Dhaka Tribune, December 2025. https://www.dhakatribune.com/bangladesh/398843/iom-and-bbs-join-hands-to-strengthen-national (read through a summary tool)
27. Overseas Employment Platform, Country Clearance report. https://www.oep.gov.bd/reports/country-clearance (page and filters opened; the counts were pulled by the author of `demand.md`, not by me)

Destination table:

- Saudi census, 2.12 million: https://gulfmigration.grc.net/saudi-arabia-non-saudi-population-by-country-of-citizenship-and-sex-selected-countries-2022/ (search extract)
- Saudi private-sector workers, 1,748,060: https://gulfmigration.grc.net/saudi-arabia-workers-employed-in-the-private-sector-by-country-of-citizenship-2022/ (read through a summary tool; the page says the source has no description of how it was made)
- UAE: ILO profile, https://www.ilo.org/media/569656/download (relevant sections read; written around 2021-22)
- Qatar: ILO profile, https://www.ilo.org/media/569646/download (searched for nationality; March 2022)
- Kuwait: https://kuwaittimes.com/article/48524/kuwait/other-news/household-workers-account-for-26-of-kuwait-expat-labor-force/ ; official tables at https://lmis.csb.gov.kw (opened, not searched through). The ILO profile lists pay and top-10 nationality among its variables, so a manual look may give Bangladeshi pay: https://www.ilo.org/media/569626/download
- Oman: https://www.omanobserver.om/article/1172727/business/economy/omans-expat-workforce-rises-slightly-to-181-million-in-may ; ILO profile https://www.ilo.org/media/569636/download
- Malaysia: https://www.thestar.com.my/news/nation/2025/08/26/bangladeshis-make-up-37-of-malaysia039s-foreign-workforce-says-home-ministry (search extract)
- Singapore: https://www.mom.gov.sg/newsroom/press-releases/2025/0821-migrant-worker-experience-and-employer-survey-2024 (search extract)
- South Korea: https://kostat.go.kr/ansk/file/2025_Survey_Immigrants.pdf (leaflet read); wage bands https://www.asiae.co.kr/en/article/2025031814481348107 (search extract)
