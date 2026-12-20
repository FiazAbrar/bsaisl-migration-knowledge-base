# Italy videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/italy/doc.md`, 20 December 2026. No paid API.

- `make_claims.py` and `claims.csv`: 283 claims. The draft's 243 rows (96 cited facts, 147 second-reading notes) were each read against the transcript around the cited second; 40 rows (IT0244 on) are the facts brought in as WV0001 to WV0040.
- `counts.tsv`: the count phrases in the guide. `changed.txt`: lines of the new doc.md that changed. `before-after.md`: the 5 most telling changes.
- One transcript copied in and registered: `sources/yt-hXo6tcmYJ5Q.md` (ATN Bangla News, a family visa stolen by a broker). `yt-jrKnZdvTXkc` was in sources.csv but not in `_fetchlog.csv`; a fetchlog row was added so facts could be logged.

## Claims, people, kinds, gains

- 39 people. Kinds: 112 own, 7 saw, 33 heard, 96 opinion, 35 official (portal screens shown, a news site reading the circular, the Embassy official in Rome).
- Gains: 9 rows `sells` (Oliur360, which offers CVs and application help by WhatsApp; Wonder IT, which processes Italian visas; Nazmul The Great, an agency advert), each with the words saved; 2 `contact` (the vineyard overseer asks job-seekers to comment); the rest `views` or `none`.
- Not `sells`, though earlier labels said so: Amiopari ("premium series", no price seen), the Bangladesh Legal Support Program lawyer (no offer in the transcript), ST Shariful Zone, Global Bhasha School, Robin Ali.

## Counts (from `tools/video_counts.py`)

- it-own, 11 people who told their own Italy story: Riyad Islam, Shoeb, Simu, Naim Khan, Rana Sikder (family visa), Swapan, Rasel, the Sk's World man, Amir, two protesters (Sylhet 2023 file; Embassy, July 2025). Not counted: the vineyard worker (video looks rehearsed), the DBC News man (reporter's narration of the family's account), Abir Raihan's contact (told to Abir).
- it-irregular, 3: Swapan (Croatia), Rasel and the Sk's World man (Libya). Missing: anyone caught or sent back who spoke for himself.
- it-workvisa, 1: Naim Khan (2022). Missing, and said in the guide: anyone on a 2025 or 2026 work visa telling what happened after landing.
- it-sums, 2: Swapan and Riyad Islam gave their own money figures.

## Changed sentences

About 65 sentences changed or added, on the 28 lines in `changed.txt`: the whole "What people who went say" part, "What people really pay" (Amir), room and food, the pre-filling step (Stranieri d'Italia named), the nulla osta checks (Travels Tech BD, GoSettly, Ashraful Islam Lalon named), the ATN family case in Scams, and the Prenota Facile booking (the "50 to 60 euros" became "50 to 60 in his words": he says "rupees").

Removed, on purpose: the "Goes well / Goes badly" sums (built on our guesses and one-off figures), "We think one thing matters most..." (our view), "Don't accept that." (our advice from one case). Every fact in them stays elsewhere in the part (pay, room and food, debt, farm days). No true detail was dropped. New: Riyad Islam's first jobs, Shoeb's CV round, Simu's work around a child, Swapan's route, cost and night queue at the police station, Rasel's rescue and quarantine, the Sk's World man's week-promise and the 27 or 28 sent back, the Sylhet protester, Naim Khan's own visa, and the ATN family case.

## Left open

- Kinds and labels were not checked by a second reader.
- `nazmul-great` (dalal-scams) and `nazmul-presenter` (other-destinations) are the same man: needs a people-aliases.csv line.
- `italy-family` (from dalal-scams) covers Rana Sikder and his child together.
- Portal and form how-tos shown on screen (ALI, Prenota Facile, the post-office kit) were left as they were, attributed.
- The DBC News man is still unnamed in the guide, as before, to protect the family.

Fixed after the check (`check.md`): Rana Sikder joined it-own (he tells his own family-visa case on ATN; 10 -> 11); the Sylhet protester's line now says "their passports" (voices may be two men; doubt noted on IT0277); the Skr Europe man "says welders know the trade better than he does", with "likely" no room or food; "a real visa" became "reaching Italy on a farm visa"; GoSettly's "person who applied" is now the employer or relative in Italy; the ATN case gained the 31 January airport call, the arrest, the seizure and court return, and the "handover to police" stamp (WV0041-WV0044); Naim Khan's active intermediary (WV0045) and the DBC case's Noakhali broker (WV0046) restored; Prenota Facile line reworded ("rupees", currency unclear). Fetchlog row added for yt-i4CXkc-P0o0.
