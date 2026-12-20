# Full check: Saudi Arabia (countries/saudi-arabia)

Every sentence of doc.md that differs from saudi-arabia/doc-before.md: 87 (split at sentence ends; table rows and list items count as sentences; this includes the uncommitted ZR additions on house-work women). Two checkers took 44 and 43. Each read the cited facts.csv and claims.csv rows and the transcript at the cited second, compared the passage with doc-before.md, and took counts from tools/video_counts.py. I re-read the transcripts myself for the Arzu pay split, the five-houses woman, the BBC 2026 woman, the OKUP film, the Real Life Ujjal faida line, the Khaborer Kagoj source (RD0006) and the Times of Bangladesh case.

Result: 87 checked. 56 OK, 15 MINOR, 16 ERROR. Every ERROR is fixed, and every MINOR except S46. One suggestion was not taken (see the end).

## Errors by type

- Wrong kind, where a general line or the going rate was told as his own case (4): the scaffolder's SR 1,200-1,300 is the going rate; Sabbir's "almost SR 2,000" is anyone's; the herder's three hard months are advice to newcomers; the Times of Bangladesh case is told by a narrator, not the man.
- Wrong count or contradiction (3): "16 of the 18 filmed by others came home" should be all 18, since Fatima and Sabina came home too. "None gave his own pay" (drivers) was wrong, because Kamrul gave SR 2,000. "None who said what he paid" was wrong, because Kamrul said about Tk 2.5 lakh.
- True detail lost (3): "a Bangladeshi in Saudi Arabia" was dropped from the Sojib Vlog 11 presenter in three places. A second named man (Rikab Hossain) was left out of the Times of Bangladesh case.
- Seller label missing, with the evidence already saved (2): Basic Bangla Tech, "আমি এটা দায়িত্ব নিয়ে বলি আমরা কিন্তু ভিসার কাজ করি" ("I say this with responsibility: we do visa work"), in yt-basicbanglatech-demand-letter-2025.md.
- Wrong figure basis (2): the SR 10,000-12,000 is the whole yearly iqama cost, not the faida. Arzu's SR 1,700 is SR 1,200 plus SR 500 from a second job upstairs, and only the first rose when she threatened to leave.
- Year range (1): the free-visa men run 2020 to 2026, not 2021. Musa came in about 2020.
- Stronger than the source (1): "who send home the most". Only Zakir and the duct fitter gave a figure.

## MINOR (15)

- Somrat Official is filmed as a cleaner, so the doc now says he gave no building pay of his own.
- The Probash Time man worked in eight places, so "seven cities" became "cities from Tabuk to Riyadh".
- Zakir: as a helper, then a little more as a welder, 15 months in.
- Emon's SR 400 is the pay he gives for those who come.
- The street cleaner's SR 600 is as the man filming quoted him.
- Bp Shojib Khan's 2018 story is from July 2024.
- The Noon rider is himself through a supplier.
- The supermarket worker: five years, 12-hour days, June 2022.
- Rittik In KSA (S46): the old text said "from there". The transcript doesn't say where he is, so the line was left as is.
- Elias: "most such firms" have no real business, not "some".
- RD0006 is a ministry joint secretary to Khaborer Kagoj, November 2024.
- Tareq: sponsors "try to take" SR 100-200 "from many".
- Labour office: book an appointment and it calls the sponsor; the doc no longer says "go together".
- Fatima: 100 to 190 women.
- Five-houses woman: none of the about SR 2,200 her employers paid the agency reached her.
- BBC 2026 woman: promised office work, forced into sex work, sent home pregnant.
- OKUP woman: the film is on Sahos Mostafiz. OKUP helped her, but nothing shows it made the film.
- "COMPLETED" wording.
- Outside the list: "got this refusal every time he tried" (Tareq, Absher).

## Fixes outside doc.md

- facts.csv:
  - New: RA0044 (Rikab Hossain) and VM0082 (Arzu's two jobs).
  - Claims reworded: WK0021, WK0029, RA0022, RA0027, VM0010, VM0016, ZR0009.
- claims.csv:
  - S0234, S0614, S0769 and S0209 set to `opinion`.
  - S0004 `who` set to Insan, told by the narrator.
  - New row S0956 (Rikab), counted in sa-freevisa-men (now 12) and sa-freevisa-nojob (now 5).
  - All 53 basic-bangla-tech-presenter rows: gain `sells`, with the saved seller evidence. creators.csv was changed to match.
- counts.tsv:
  - The free-visa phrase changed to "whose story was told".
  - The house-women phrases changed to "Still there when filmed", "and all {n} filmed", "had come home".
  - The Saudi "16 of the 18" row was dropped.
- people-aliases.csv: the Somrat presenter's three ids were merged. No count changed.
- tools/video_counts.py: all 294 phrases match. build.py ran. facts.py cited shows no MISSING. PDF deleted.

## Not taken

The checker suggested naming the Pordeshe Ami man (Md. Shahidul Islam Naim, who sat the Takamol loaders' test in Dhaka, December 2025, from global/jobs/sources/yt-JeGw1xneORA.md). That would mean copying a source across guides. It is an addition, not a fix, so it is left for a later pass.

The jobs guide line "Fatima, Sabina and the 16 who came home" (sa-house-women-back) is correct as worded and was not touched.
