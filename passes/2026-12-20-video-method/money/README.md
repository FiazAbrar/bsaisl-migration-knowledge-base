# Sending money home: weighing the videos

The method in `METHOD-videos.md` applied to `global/money/doc.md`, 20 December 2026. No paid API, no subagents.

- `doc-before.md`: the doc at HEAD (it equalled the working file when the pass began).
- `make_claims.py` and `claims.csv`: every video fact in `global/money/facts.csv` (the 49 HM rows from `yt-*` files and 34 new MV rows), classified by hand in the script after reading each transcript once.
- `rewrite.py`, `rewrite2.py`: the exact text replacements made in the doc.
- `counts.tsv`: where each count appears. `changed.py`: counts the changed sentences.
- `before-after.md`: the 5 most telling changes.

## Claims

83 claims from 23 people (16 videos and one set of comments).

- By kind: own 50, heard 13, opinion 13, saw 4, official 3.
- By gain: none 64, views 10, contact 5, sells 4.
- Sellers: Abdullah Al Noman (Amin Agro) breeds and sells quail chicks, said on camera at 3:54; his loss story isn't a sales pitch, and the doc says what he sells. Advocate Mohammad Zakir Hossain asks viewers to contact him (`contact`, no fee or paid offer seen); the doc says so.
- People kept under ids used by other passes: `2tKA_oiOsPg-a5d2` and `hasan-tech-probashi-presenter` and `tareq-presenter` (Saudi). The Pabna electrician was `pabna-electrician` in dalal-scams and `Q53bPeOJlB0-e044` in Saudi (and coming-home); this pass uses `pabna-electrician` and appended the alias line `Q53bPeOJlB0-e044,pabna-electrician`.

## Counts (from `tools/video_counts.py`)

- `mn-lost-at-home`: 4 (bhola-mosharraf, korea-hafiz-shop, korea-sohel-farm, sirajganj-alim)
- `mn-lost-bank`: 2 (bhola-mosharraf, sirajganj-alim)
- `mn-comments-well`: 2 (two viewers' comments)

## Sentences changed

61 sentences in doc.md are not word for word in doc-before.md (`changed.py`). Headings unchanged. `facts.py cited doc.md` finds no missing fact.

What changed: each case now names the person, place and year where the video gives them (Mosharraf Hossain of Lalmohan, Bhola; Hafiz, South Korea 2009 to 2013; Alim from Sirajganj; Abdullah Al Noman of Fulbaria; Sohel of Boalmari; Mohammad Rifatul Islam of PKB; Mohammad Mansur Ali); "they all say the same thing" became a count; our own lessons from the false-app case and two conclusions ("So this isn't about who is good or bad", "If you hide the savings, they find out") were cut or turned into what the case shows; advice is now said as the speaker's own (Arif Jahan, the lawyer, Hafiz, the PKB engineer, the Pabna electrician); the Khamar BD farm-manager case was added from a video already in the sources.

## Left open

- The fake-TapTap man's deposit is SR 6,000 in our transcript and SR 4,000 in YouTube's captions; the doc keeps 6,000 (noted in claims.csv).
- MV0021 (Mosharraf's statements for two of nine years) is logged but not cited: the line is garbled.
- Two facts carry a time a few seconds before the quoted words (MV0014 at 3:29, words at 3:41; MV0018 at 24:31, words at 24:46).
- `global/money/sources/_fetchlog.csv` had no rows for the 15 `yt-*` transcripts already in sources.csv, so `facts.py add` refused them; rows were appended (name, URL, access date from sources.csv).
- The money-back road is about getting money back from agencies and fits the Dalal scams guide, not this one; the hundi and bKash videos in other roads (Kyrgyzstan hundi warning, BOESL bKash link) are general warnings or already in other guides, so none was added.
- The 3, 6 and 12 months of loan classification have an independent source (HM0078); "overdue the day after" rests on the Mutual Trust Bank managing director alone and stays attributed to him.
- No second reader has checked this pass.
