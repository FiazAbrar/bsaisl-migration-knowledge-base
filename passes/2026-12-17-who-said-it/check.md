# Check of "who said it" (25 guides)

18 December 2026. Independent check of commit 63d3b041 on branch who-said-it. No guide was edited.

## Error rate

Sample: 120 changed places, 14 with a problem (11.7%; 95% range about 7 to 19%).

| What is wrong | In the sample | Share | 95% range |
|---|---|---|---|
| A. Wrong or unsupported speaker, or the sentence says something else | 3 | 2.5% | 0.9 to 7% |
| B. The bracket makes the channel's owner look like the speaker | 5 | 4.2% | 1.8 to 9% |
| C. Hard to read | 2 | 1.7% | 0.5 to 6% |
| D. Small: month missing, or a fact a little stronger than the source (2 of the 4 were there before the rewrite) | 4 | 3.3% | 1.3 to 8% |

A and B together, the ones that can put words in the wrong mouth: 8 of 120, 6.7% (3 to 13%). Weighted for the small guides being over-sampled, 8.5%.

**How the sample was drawn.** A "place" here is one sentence or table cell in a `doc.md` that differs between main (921737a0) and HEAD. My split gives 816 (the log counts about 740). Comparing with main leaves out the new offices section and the Qatar 90 days. Random seed 20261218. First two places from each guide, but Singapore and Dalal scams have only one changed place each, so one each. The other 72 at random from the rest. A few drawn sentences changed only because the sentence beside them did; they count as correct.

**Also checked: every place that names an agency, company or person together with something bad.** I read all 816 places and picked 100 (14 were also in the sample). "Something bad" includes "sells visas", "advertises", "may be selling" and "don't believe". The choice of these 100 is my judgment.

**What was compared.** For each: the claim and quote in `facts.csv`, the saved transcript, and the row in `videos.csv`. I opened the opening, the cited minute, or searched for the words that show who speaks, in all 145 video transcripts behind these places. I did not read every transcript from start to end, and I did not listen to any video. Sex rests on how people are addressed in the transcript and on `videos.csv`.

**Channel and month, by script, on all 816 places, not only the sample.** Every channel and month in a bracket was compared with the saved file's header. No wrong channel and no wrong month was found. One bracket has a year but no month (D1).

**What held up.** No agency or company is accused of something its source doesn't show. Taalash on Chip Hong Insee and Sok Hang Group, Khan Jobs, Eurozone Travel Agency, the Ekhon TV report on Mongolia and the Cyber Life case all match. Numbers and "he thinks" wording were kept, except where listed below.

## A. Wrong or unsupported speaker

**A1. One man shown as two sources. `countries/qatar/doc.md` 368, 369, 371, 414**

- Now: "A man who sends workers abroad and runs the channel Rakib On Camera said in December 2025 ..." and, in the next bullet, "The man who runs the channel tGal, who also sends workers abroad, says a person sending a visa may use an approval in another job's name ..."
- Source: both are Rakib Khan. `yt-zhScBAcYaWc` (tGal, September 2023): "আমি রাকিব খান ফ্রম টিগল". `yt-W2O7vfKGFSE` (Rakib On Camera, December 2025): "রাকিব খান ফ্রম রাকিব অন ক্যামেরা", and he speaks of "our" tGal giveaway. Before the rewrite the guide rightly said "The same man says". The rewrite broke it.
- Correct, 368: "Rakib Khan, who sends workers abroad, said on his channel Rakib On Camera (December 2025) that men with titles like accountant do building labour [YT0011]."
- Correct, 369: "Rakib Khan also says a person sending a visa may use an approval in another job's name because he has none for the real one (on his other channel, tGal, September 2023) [YT0015]."
- Correct, 371: "Rakib Khan says police can fine, jail or send home someone found in other work [YT0012]; we couldn't confirm this for a man working for his own sponsor."
- Correct, 414: "Rakib Khan, who sends workers abroad, says cancelling after the medical costs money (tGal, September 2023) [YT0016]."
- The same man is "the licensed recruiter who runs tGal" in Germany 1409, "Agency advert (tGal)" in Jobs 287 and "the man who runs Rakib On Camera" in FAQ 320. Those are right, but use his name there too.

**A2. The man who advertises visas is hidden. `global/jobs/doc.md` 219, 227, 244**

- Now: "says a man who has had one since 2018 (Bp Shojib Khan, November 2024)"; "a man on a municipality visa (Bp Shojib Khan, July 2024)"; "a man on a municipality visa since 2018 (Bp Shojib Khan, July 2024)". Lines 22, 46 and 47 of the same guide speak of "the man who runs the channel Bp Shojib Khan", who "advertises Saudi visas", as if he were someone else.
- Source: in `yt-jcRLUaWzYJ8` the man on the municipality visa says his old subscribers already know he is on it ("যারা আমার পুরনো সাবস্ক্রাইবার, তারা কিন্তু ঠিকই জানেন"), and in `yt-zxCVmrfZJ_U` he speaks as the channel's owner. So he is the one who runs it.
- Correct, 227: "But the visa costs Tk 8 to 9 lakh, says the man who runs the channel Bp Shojib Khan, who has been on this visa since 2018 and also advertises Saudi visas (November 2024) [JB0018]."
- Correct, 219: "... the man who runs Bp Shojib Khan, on a municipality visa (July 2024) ..."
- Correct, 244: "At the municipality workers pay SR 500 a year, says the man who runs Bp Shojib Khan, on this visa since 2018 (July 2024) [JB0012]."

**A3. It reads as if a broker said it. `countries/canada/doc.md` 176**

- Now: "Brokers in Toronto offer to take newcomers to the United States, one of them told Deepto News in March 2024 [YT0026]."
- Source: `yt-WVe6Wx13Rvw`. The speaker is a newcomer, three months in Canada, complaining about brokers. "One of them" points to the brokers.
- Correct: "Brokers in Toronto offer to take newcomers to the United States, a man three months in Canada told Deepto News (filmed in March 2024) [YT0026]."

**A4. "A trainer" isn't shown. `countries/saudi-arabia/doc.md` 882, 895**

- Now: "a trainer for the test said in May 2026 (Pordeshe Ami)"; "The trainer of Pordeshe Ami (May 2026) said".
- Source: `yt-hsSRi-QX6fg`. He never says he trains anyone. He tells people who can afford it to go and get training, and others to watch his videos. In August 2026 the speaker on the same channel (`yt-VDZ7V41nPB4`) says he came to Saudi Arabia and searched two months for work (Jobs 29). "Trainer" comes from our own list.
- Correct, 882: "the man who runs Pordeshe Ami, who makes videos about this test, said in May 2026 that ..."
- Correct, 895: "The man who runs Pordeshe Ami (May 2026) said the account stays blocked ..."

**A5. A named man is called "a visa seller" against his own words. `global/jobs/doc.md` 22, 38, 43**

- Now: "says Sajib, a visa seller who films there" (22, 38); "The sum of Sajib, a visa seller in Saudi Arabia" (43); and line 22 says all three men "sell visas or advertise them".
- Source: in `yt-rnZ42e19m88`, the video behind line 43, he says "ভিসার কোনো ব্যবসা আমি করি না" (I do no business in visas), that he took three visas because men close to him asked, and that he takes no percentage. Our notes (`roads/saudi-loaders/channels.csv`) say the description of one other video offers free visas without work, by WhatsApp. So there is a ground, but neither video cited shows it, and the guide doesn't say he denies it. Before the rewrite it was "one seller", with no name.
- Correct, 22: "says Sajib, who films there and has brought men over on visas (his channel Sajib, December 2024)". Same words in 38.
- Correct, 22, second sentence: "say three people who film there, all with something to gain from visas: ..."
- Correct, 43: "The sum of Sajib, who lives in Saudi Arabia, on his own channel in December 2024, for three visas he got for men close to him (he says he doesn't trade in visas; a description under another of his videos offers them):"

## B. The bracket makes the channel's owner look like the speaker

The guides put the channel in brackets right after the person. When the channel is a person's name and the speaker is a guest, the reader takes the guest for the owner: "A Bangladeshi nursing trainee in Stuttgart ... (Asif Rahaman, April 2025)". Elsewhere in the same guide Asif Rahaman is "a graduate in Stuttgart". I count 25 such places on 10 channels; 5 were in the sample. The facts are right. The fix is the same everywhere: "told the channel X" instead of the bare bracket.

| File and line | Now | Who really speaks | Correct |
|---|---|---|---|
| germany 242 (sample) | A Bangladeshi who leads a computing team there says (Mostafiz, September 2026) he has hired nobody | A guest; Mostafiz is the host | A Bangladeshi who leads a computing team there told the channel Mostafiz (September 2026) that he has hired nobody in four years [GV0108]. |
| germany 878 | said in September 2026 (Mostafiz) that he had hired nobody | The same guest | told the channel Mostafiz in September 2026 that he had hired nobody ... |
| germany 591 | says a man with experience of this training (Mostafiz, May 2026) | A guest, Sujon; "a man with experience" is also vague | says a man who knows this training, talking to the channel Mostafiz (May 2026) |
| germany 616 (sample) | A Bangladeshi nursing trainee in Stuttgart had a contract a week after passing B1 (Asif Rahaman, April 2025) | One of two guests of Asif Rahaman | A Bangladeshi nursing trainee in Stuttgart told the channel Asif Rahaman (April 2025) he had a contract a week after passing B1 [GV0072]. |
| germany 636, 721, 737 | (Asif Rahaman, April 2025) | The same two guests | (two guests on the channel Asif Rahaman, April 2025) |
| other-destinations 764 (sample) | The other was refused after about half a year (Mahmudul Hassan, January 2026). | A guest, not the owner. As it stands the guide says a named man was refused asylum. | The other told the channel Mahmudul Hassan (January 2026) he was refused after about half a year. |
| other-destinations 739 | A Bangladeshi in France who was refused says ... (Mahmudul Hassan, January 2026) | The same guest | A Bangladeshi in France who was refused told the channel Mahmudul Hassan (January 2026) that almost nobody from Bangladesh gets it, as far as he knows [FQ0075, FQ0167]. |
| jobs 338 (sample) | A company driver who came 8 or 9 months before he was filmed in June 2026 (Monir Mirza Eid) | A driver interviewed by Monir Mirza Eid | A company driver, 8 or 9 months in Kuwait when the channel Monir Mirza Eid filmed him in June 2026 [JL0091], said ... |
| jobs 349 (sample), 347 | a house driver of six years said in May 2024 (Monir Mirza Eid) | Another driver he interviewed | a house driver of six years told the channel Monir Mirza Eid in May 2024 that ... |
| kuwait 220, 221, 227 | (Monir Mirza Eid, November 2025), (September 2026) | Cleaners he interviewed | (filmed by Monir Mirza Eid, November 2025), and the same in 221 |
| malaysia 682, 686, 698 | A furniture-factory worker ... (Tazuddin Hawlader, September 2025) | Workers he interviewed | (interviewed by Tazuddin Hawlader, September 2025), and October 2025 in 686 and 698 |
| jobs 33 | A worker three months in Saudi Arabia (Bp Shojib Khan, December 2026) | A McDonald's worker he filmed | A worker three months in Saudi Arabia, filmed by Bp Shojib Khan (December 2026), paid Tk 4.5 lakh ... |
| jobs 175 | a worker 21 days in Singapore Tk 10 lakh in 2024 (Younus Ahmed Sami, August 2024) | A worker he stopped and asked | a worker 21 days in Singapore, filmed by Younus Ahmed Sami (August 2024), Tk 10 lakh |
| other-destinations 529, 568 | a man who studied there for about a year (Jack Sargey, August 2026) | A guest, Soyel | a man who studied there for about a year told the channel Jack Sargey (August 2026) ... |
| other-destinations 1103 | A building site in Nadi (Boni Amin, December 2024) | A worker Boni Amin interviewed | A building worker in Nadi, asked by Boni Amin (December 2024) |
| other-destinations 938, 965 | said a Bangladeshi restaurant owner ... (Shishir Sikto UNCUT, August 2026) | A guest, the restaurant's owner | said a Bangladeshi restaurant owner ... to the channel Shishir Sikto UNCUT (August 2026) |

## C. Hard to read

**C1. `countries/kuwait/doc.md` 220 (sample).** Two brackets hold three videos for three men, and the reader can't tell which is whose.
- Now: "two hospital cleaners and a doctor's messenger paid Tk 7 lakh (Probashi Bangla Vlog, June 2024, two videos; BD Jahangir Vlog, August 2025) [YT0043, YT0045, YT0087] and another cleaner Tk 9 lakh (BD Jahangir Vlog, April 2026) [YT0011]."
- Correct: "a hospital cleaner and a doctor's messenger told Probashi Bangla Vlog in June 2024 they paid Tk 7 lakh [YT0043, YT0045]. Another hospital cleaner told BD Jahangir Vlog the same in August 2025 [YT0087]. A cleaner he filmed in April 2026 paid Tk 9 lakh [YT0011]."

**C2. `countries/lebanon/doc.md` 117 (sample), 118.** "The man of RafiKings" and "the man of Miras official" aren't natural English, and they come six times in two lines.
- Correct, 117: "Two Bangladeshis who live there and make videos give it. One (RafiKings, August 2026) calls it the Embassy's rate, the other (Miras official, January 2024) the lowest pay [YT0004, YT0010]. ... The first says the company gives the room free; the second says only about half do (April 2024) [YT0005, YT0073]."
- The same "the man of X" stands in japan 340 (Mirza no Nikki), oman 235 (Batagashi official), qatar 371 and 389, jobs 47 and other-destinations 1219. Write "the man who runs X".

**C3. `global/jobs/doc.md` 22.** 61 words, two brackets and a list inside one sentence ("Saudi Arabia stopped giving visas for plain ... (August 2024)"). Split it after "took its place", then: "Three people who film there say so: ...".

**C4. `global/jobs/doc.md` 246 and 304.** The man of Toufik Alahi Official is "the presenter" in one and "the visa seller" in the other. The 2025 video (`yt-sE0gIuJHxf8`) does offer visa processing through his office in Bangladesh. In 246 write: "says the man who runs Toufik Alahi Official, in Saudi Arabia, who also sells visas (September 2023)".

## D. Small

**D1. `global/other-destinations/doc.md` 1294 (sample).** The month is missing. Now "(AR ASHIK VLOGS, 2025)". The video is of 19 May 2025. Correct: "(AR ASHIK VLOGS, May 2025)".

**D2. `global/other-destinations/doc.md` 42 (sample; also in the old text).** "Two Bangladeshi students there say many pay their way by moving to a cheap college". Only Zihad says most do (FQ0194). The other says it can work only for those who move (FQ0193). Correct: "Zihad, two years in Australia, says most students move to a cheaper college (Travel With Zihad, August 2026) [FQ0194]. A student ten months there says paying your own way works only for those who move (Bangladeshi Migrant in Australia, March 2026) [FQ0193]."

**D3. `global/departure/doc.md` 140 (sample).** "a teacher at a government training centre". The rewrite added "government"; before it said "a training-centre teacher". The transcript (`yt-LDkTkdBsLAg`) shows a teacher with a pre-departure class. That the centre is a government one is our guess from the class and the channel's name. Correct: "as a teacher at a training centre tells a class ...", as line 162 already says.

**D4. `global/services/doc.md` 490 and `global/faq/doc.md` 459 (sample; also in the old text).** "Aslam waited 12 to 13 working days". He says what it takes ("আপনার উঠতে গেলে ১২ থেকে ১৩ কার্যদিবস সময় লাগে"), not what he himself waited. Correct: "Aslam, who got his loan in April 2026, says it takes 12 to 13 working days from applying to the money [PV0006]."

## Left over: "one man", "a man says" and the like

I searched all country and global guides for these words in sentences citing a `yt-` source. One real leftover:

- `global/jobs/doc.md` 88: "Two women on video were paid between SR 800 and SR 1,200 [JH0001, JH0002, JH0006]." Correct: "Arju, a house worker there for over ten years (Probashi Meye Arju, November 2026), was paid SR 1,000, later SR 1,200 [JH0001, JH0002]. A woman who had come home got SR 800, then SR 1,200 (Ei probash, January 2023) [JH0006]." Keep the taka figures.

The others that matched say who it is in the sentence before or after (Canada 154, Malaysia 680, United States 159, Other destinations 1483, 1569, 1637), or the "one man" comes from a news report, not a video.

## Not an error, but against the new rule on naming

The rule says to name agencies for what a source shows. Two places stay vague where the video gives the name. Both need a look at the licence number first.

- `countries/cambodia/doc.md` 264: "An agency owner promised it". The man on Jamuna TV (`yt-Lan74N8mqxM`) says it was the owner of Puspita Overseas. The guide already lists Puspita Overseas (RL-2648) at 91 and 322.
- `global/other-destinations/doc.md` 1940: "its Dhaka agency". Ekhon TV (`yt-db3SqfrYZ8E`) names M/s Sterling International Limited, and the employer, LB Platinum Line.

## Second sample

18 December 2026, on commit 237eadbb, after the fixes above. No guide was edited.

**Error rate: 6 of 120 places, 5.0% (95% range 2 to 10%).** The first sample had 11.7%.

| What is wrong | Places | Share | First sample |
|---|---|---|---|
| The reader can take the wrong person as the speaker, or isn't told who he is | 2 | 1.7% | 6.7%, together with the row below |
| A job isn't shown by the video | 1 | 0.8% | |
| The fact is not what the source says | 3 | 2.5% | 2 places |

No wrong name and no wrong sex was found. Of the 58 drawn places of the kind "interviewed by X" or "told X" (41 of them among the roughly 133 reworded in this commit), one has a problem (2a), and in all of them the guest and the host are the right way round.

**How it was drawn.** 826 places now differ from main. I took out every place of the first sample, also where its wording had changed since, which left 700. New seed, 77120261. First two from each of 23 guides (Singapore and Dalal scams have one changed place each, and both were in the first sample). The other 74: two thirds from places worded "interviewed by", "told", "filmed by" and the like, one third from the rest. That kind is therefore over-sampled; weighted back to all 700 places the rate is about 6.6%. Each place was compared with its claim and quote, the opening of the transcript and the text around the quote. No transcript was read in full, except Ekhon TV's on Mongolia, most of which I read.

### The two newly named agencies

**2b. Starling International (RL-2400), `global/other-destinations/doc.md` 1940. It is the right agency, but the sentence says more than the video.**

- Now: "In November 2025 an Ekhon TV reporter could find no real office for a Mongolian employer, LB Platinum Line, or for its Dhaka agency, Starling International (RL-2400), though BMET had allowed 290 men."
- Right agency: the video gives the name, the address (Pritam Zaman Tower, Purana Paltan) and the managing director, Samin Khan. BMET's and BAIRA's entries for RL-2400 have the same address and the same man.
- What the video shows (`yt-db3SqfrYZ8E`, 1:43 to 2:09): the reporter found no trace of the agency at that address. He then reached the managing director by phone, who said he would give the new address and hung up, and later wrote that he was outside Dhaka. So the agency answered and said it had moved. The guide leaves that out. On the Mongolian employer the report does say it has no real office.
- Correct: "In November 2025 Ekhon TV reported that a Mongolian employer, LB Platinum Line, has no real office, though BMET had allowed 290 men to go to it [XQ0203]. Its reporter didn't find the Dhaka agency, Starling International (RL-2400), at its address in Purana Paltan. The managing director said by phone he would give the new address, and hung up [XQ0204]."

**2a. Puspita Overseas (RL-2648), `countries/cambodia/doc.md` 264. The video shows it, but the sentence can be read wrongly.**

- Now: "The owner of Puspita Overseas (RL-2648) promised it when a worker sent through that agency refused to go on, he told Jamuna TV (July 2026)." "He" can be the owner, and "go on" doesn't say with what.
- Source (`yt-Lan74N8mqxM`, 3:30 to 3:57): the worker says he signed for Tk 7 lakh at Puspita Overseas, told its owner he would not work in a scam centre, and was told to keep working and would be sent to a European country later. The licence number isn't in the video. It comes from BMET's list, where the only agency I found with this name is RL-2648.
- Correct: "A worker sent by Puspita Overseas (RL-2648) told Jamuna TV (July 2026) that he refused to work in the scam centre. He says the agency's owner told him to keep working, and promised to send him to Europe later [YT0028]."

### The other four

**2c. `global/other-destinations/doc.md` 1637. The host is "another man".**
- Now: "Another man in the same video says his group got out on its papers alone, in under an hour [BQ0147]."
- Source (`yt-XHrIpcpzA5I`): it is Sultan, who runs the channel and asks the questions.
- Correct: "Sultan, who runs the channel, says his own group got out on its papers alone, in 40 to 50 minutes [BQ0147]."

**2d. `countries/united-states/doc.md` 146. General prices told as a named man's own life. The old text had it too, without his name.**
- Now: "Sayem Emon, a Bangladeshi student in Alabama (his own channel, April 2025), lives on USD 350 to 500 a month in a shared home, and pays USD 10,000 to 12,000 a year for classes."
- Source (`yt-yWG6fN3RoSw`, 1:05 to 1:29): he says a student there can manage on 300 to 350 without a car and 350 to 500 with one, and that fees near him are 10,000 to 12,000. He doesn't say what he himself spends or pays.
- Correct: "Sayem Emon, a Bangladeshi student in Alabama (his own channel, April 2025), says a student there can live on USD 300 to 350 a month in a shared home, or 350 to 500 with a car, and that classes cost USD 10,000 to 12,000 a year [YT0043, YT0011]."

**2e. `global/other-destinations/doc.md` 359. "Sells visa files" isn't in the video.**
- Now: "Even the man who sells visa files on the channel Moon Raj Chowdhury says nothing moves without a real job offer (October 2026)."
- Source (`yt-4P4Su6lawWs`): he explains how to apply and sells nothing in it. Our notes (`roads/spain-france/seller-signs.csv`) say the description gives a WhatsApp number and a team, "MRC Fly". I missed this in the first check.
- Correct: "Even the man who runs the channel Moon Raj Chowdhury, and gives a WhatsApp number for his visa team under the video, says nothing moves without a real job offer (October 2026) [FQ0033]."

**2f. `global/other-destinations/doc.md` 92. A limit was dropped. The old text had it too.**
- Now: "A student ten months in Australia ... and Zihad ... say the same: a job can pay for a room and food, not for a university's whole fee."
- Source (`yt-kRroqUdL5Qc`, 1:37): the first student speaks only of the top ("level one") universities, and says living and fees together can't be paid there.
- Correct: "A student ten months in Australia says a job can't pay both living and fees at the top universities (interviewed by the channel Bangladeshi Migrant in Australia, March 2026) [FQ0100]. Zihad, a student two years there, says a job can pay your living or part of the fee, not the whole fee (Travel With Zihad, August 2026) [FQ0101]."

### Seen on the way, not in the sample

- `countries/canada/doc.md` 139: "tells it on his channel Sayem's World (May and August 2025)". The fact that he had to find the job after he came (YT0060) is from another channel, CANADA info by BD Bhai, which interviewed him in May 2025. Correct: "tells it on his channel Sayem's World (May and August 2025) and to the channel CANADA info by BD Bhai (May 2025)."
- In the first check I wrote "Sterling" for the Mongolia agency, after the sound. BMET's spelling is Starling.
