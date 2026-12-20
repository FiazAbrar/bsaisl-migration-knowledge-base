# Second reading: take out the gold

**Hard rule: no paid API.** Read and write yourself.

We transcribed 1,085 videos by Bangladeshis about working abroad, and kept about three things from each. Read your pack again, every word, and write down what we left behind. A bot will use your notes to tell someone "a barber who went to Oman said this", and the best go into the guides.

**You are after what only someone who was there knows:** what they really paid, earned, spent and sent home, with the sum; a working day, hour by hour; how they found the job and who helped; what surprised them; what they wish they had known; a trick used on them and how they noticed; what they did when it went wrong, and how it ended; how to do a task there, step by step; bosses, rooms, food, weather, loneliness; the words people use there; what separates those who do well from those who don't; what they tell someone thinking of coming.

**Leave out** greetings, general praise, what anyone knows, and what is listed as ALREADY KEPT (unless you can add to it).

**Each note is one line of JSON** in `harvest/notes/<pack>.jsonl`:

    {"id":"vm6fR0-ToV4","who":"Jannat, carer in a care home in Japan, woman","q":"5 to 25 words copied exactly from the pack","c":"what it says, in plain English, with numbers, currency and year if said","country":"Japan","job":"care worker","topic":"workday","kind":"own","gain":"none","when":"2025","where":"","repeats":false,"doubt":"","use":3}

- `q` must stand in the transcript letter for letter, in one piece: copy, don't mend the spelling. A time like [3:30] inside it is fine.
- `who`: only what the video shows. Don't guess a name, a job or a sex. The channel's owner isn't always the speaker.
- `topic`: cost, pay, spending, workday, finding work, papers, scam, trouble, housing, food, health, family, feelings, language, law, money home, coming home, how to, advice.
- `kind`: what sort of claim it is. `own` = it happened to the speaker; `saw` = the speaker saw it happen to others at first hand; `heard` = hearsay, what others told them; `opinion` = their judgement or advice; `official` = they read out or show an official rule, page or paper. A sweeping line ("nobody gets IT jobs") is `opinion` unless they give their own case, and then the note says only their own case.
- `gain`: what the speaker gets if you believe them, if the video shows it: `sells` (visas, courses, agency work, a service), `none`, or `unclear`.
- `when`: when it happened, if they say ("2019", "last month", "before Covid"), not the video's date. Empty if not said.
- `where`: the city or country it is about, if not the speaker's own (a worker in Dubai speaking of Saudi Arabia: "Saudi Arabia, heard in Dubai").
- `repeats`: true when they repeat someone else's claim, such as a broker's pitch, an advert or a rumour, even to mock it. The note then says whose claim it is.
- `doubt`: anything that makes the note weaker: a number you're not sure you heard right, lakh or thousand unclear, a month or a year, pay before or after deductions or overtime, garbled audio, an AI voice, a scripted or staged look, a reupload of someone else's video, a group's "we", a WhatsApp number or "contact me" that makes him a seller. Empty if none.
- `use`: 3 = would change what someone does or pays; 2 = helps them prepare or picture it; 1 = colour.
- The same person may appear in other videos and channels: write his name in `who` when the video gives it, so he isn't counted as several people.
- Never put children, or a victim who could be recognised, in `who`; a private person accused of a crime is named only as the video names him, as his accuser's word.
- One thing per note. Keep a sum together in one note. Never add, guess or soften. Garbled there? Leave it out.
- If the speaker sells visas or courses, say so in `who`.
- Private people's phone numbers stay out.
- Most videos hold 5 to 25 such things; a thin one may hold none. Don't pad.

Append as you go, video by video, so nothing is lost. Then run `python3 scripts/harvest_check.py harvest/notes/<pack>.jsonl` and fix what fails. No paid API, no web. Don't commit, and touch no other file.
