# Second reading: take out the gold

We transcribed 1,085 videos by Bangladeshis about working abroad, and kept about three things from each. Read your pack again, every word, and write down what we left behind. A bot will use your notes to tell someone "a barber who went to Oman said this", and the best go into the guides.

**You are after what only someone who was there knows:** what they really paid, earned, spent and sent home, with the sum; a working day, hour by hour; how they found the job and who helped; what surprised them; what they wish they had known; a trick used on them and how they noticed; what they did when it went wrong, and how it ended; how to do a task there, step by step; bosses, rooms, food, weather, loneliness; the words people use there; what separates those who do well from those who don't; what they tell someone thinking of coming.

**Leave out** greetings, general praise, what anyone knows, and what is listed as ALREADY KEPT (unless you can add to it).

**Each note is one line of JSON** in `harvest/notes/<pack>.jsonl`:

    {"id":"vm6fR0-ToV4","who":"Jannat, carer in a care home in Japan, woman","q":"5 to 25 words copied exactly from the pack","c":"what it says, in plain English, with numbers, currency and year if said","country":"Japan","job":"care worker","topic":"workday","use":3}

- `q` must stand in the transcript letter for letter, in one piece: copy, don't mend the spelling. A time like [3:30] inside it is fine.
- `who`: only what the video shows. Don't guess a name, a job or a sex. The channel's owner isn't always the speaker.
- `topic`: cost, pay, spending, workday, finding work, papers, scam, trouble, housing, food, health, family, feelings, language, law, money home, coming home, how to, advice.
- `use`: 3 = would change what someone does or pays; 2 = helps them prepare or picture it; 1 = colour.
- One thing per note. Keep a sum together in one note. Never add, guess or soften. Garbled there? Leave it out.
- If the speaker sells visas or courses, say so in `who`.
- Private people's phone numbers stay out.
- Most videos hold 5 to 25 such things; a thin one may hold none. Don't pad.

Append as you go, video by video, so nothing is lost. Then run `python3 scripts/harvest_check.py harvest/notes/<pack>.jsonl` and fix what fails. No paid API, no web. Don't commit, and touch no other file.
