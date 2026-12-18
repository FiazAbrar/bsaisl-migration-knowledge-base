# My diagnosis (written before reading the agents' reports)

Evidence: `chats.md` (Saudi chat of 17 Dec, Oman chat of 18 Dec). Code as in the working tree on 18 Dec 2026 (uncommitted changes included).

## What goes wrong, with the cause

1. **A canned opener on an unrelated question (Oman, reply 4).** Asked "What happens to my legal status if I get laid off…", the bot opened "আগে যে তালিকা দিয়েছি, সেটাই ঠিক আছে।"
   - Cause: `hasTheList` (`src/ai/leading.ts:190`) is true for every later message once any earlier reply had 5 bullets, and `asksForIt` (`leading.ts:67-71`) treats any question with "what" as "asked for something". So the tool reminder `askedFor(true)` (`src/ai/tools.ts:157-160`) told the model "they already have the list of papers… say the list stands".
   - My own patch from the day before, built for one case (the Saudi "send everything" message).

2. **The same status line is repeated every turn.** "ওমানে এখন সাধারণ কাজের জন্য বাংলাদেশিদের নতুন ভিসা বন্ধ" (reply 1), "এখন সাধারণ কাজের ভিসা বন্ধ" (reply 2), "17 ডিসেম্বর 2026-এর তথ্য অনুযায়ী ওমানে নতুন কাজের ভিসা এখনো বন্ধ" (reply 4) appears in replies 1, 2 and 4.
   - Cause: `prompts/system.md:140` says "always keep whether the route is open, with its date". The exception, "once you have said one, you don't need to say it again", is at the end of a long line and is weaker than "always". Nothing tracks what has been said: the profile (`src/ai/memory.ts:17-35`) holds facts about the person, never what the bot already told them.

3. **The wrong answer to the salary question (Oman, reply 1).** Under "বেতনের কথায়" it gave the legal recruitment maximum (Tk 1,00,780) and what people pay, before any pay figure.
   - Cause: `system.md:141` "Never give an official, legal or announced price on its own…", plus yesterday's `tools.ts` money rule ("Never give the small fees without it"). Two cost rules pull the reply towards costs whenever money is mentioned.

4. **It sounds like a research log.** Examples: "(2019 সালের হিসাব)", "(2021 সালের খবর অনুযায়ী)", "(2023 সালের খবর অনুযায়ী)" in one paragraph; "গাইডে নেই", "গাইড অনুযায়ী", "এখনো নিশ্চিত নয়" in replies 2, 3, 4 and 5.
   - Cause: `system.md:45` keep every date; `:47` and `:261` every sentence using a news claim keeps the marker; `:41` you may say a point isn't confirmed. Each is right alone. Together they put the evidence trail into the answer, against CLAUDE.md's own rule for the guides: "A guide, not a research log".
   - `system.md:162` asks it not to start lines with "গাইড বলে", which shows the problem was seen before and patched with another rule.

5. **It assumes facts the person never gave (Oman, reply 3).** "যে চাকরির প্রস্তাব পেয়েছেন, তাতে…": the person never mentioned an offer.
   - Cause: not proven. The profile has a `stage` field, but nothing in the prompt makes the model check it before assuming. The many rules about offers (`src/ai/tools.ts:190` "When an offer… comes up, look at that first", and others) may prime it.

6. **English questions get Bangla answers.** This is a deliberate choice: `system.md:172` says every reply is in Bangla script unless they asked for English, and `src/conversation/language.ts` switches only on an explicit request.
   - It's a product decision (low-literacy users), not a bug, but it feels wrong to someone who typed in English.
   - Recommendation: reply in the script of the person's last message, unless the profile says otherwise.

7. **Replies are slow (15-37 s) and cost 2-4 cents each.**
   - Cause: about 60k fixed tokens per reply, including `system.md` at 8,249 words and the contents lists of all country guides; 2-3 model steps (`answerer.ts`); a possible regeneration; then a second "edit" call (`answerer.ts:322-353`).

8. **The rules pile up and fight.** There are four layers of instruction:
   - the system prompt (290 lines);
   - per-reply reminders in the tool result (`tools.ts`: FIRST_REPLY, NEXT_STEP, askedFor, BEFORE_YOU_WRITE, VOICE);
   - word-matching checks on the draft (`leading.ts`: about 15 regexes);
   - an edit call that rewrites the reply.

   Each was added for one failure. They contradict each other: `system.md:140` keeps dates, while `leading.ts` NEWS strips them for people starting out. And they misfire on wording they weren't built for (item 1, English questions). This is the main root cause: symptoms were patched one at a time.

## What works and should stay

- Answers come only from opened guide sections, with a source line, plus a number check (`src/ai/numbers.ts`). In two chats, no number appeared that the guides don't have.
- Real-cost honesty: the legal cap is set against what people pay, and the scam warnings are concrete.
- Practical "how" detail: web addresses, fees, offices by district.
- The profile and summary design (`src/conversation/context.ts`) is sound. It's missing one field: what the bot has already told the person.

## Ideas to test against the agents' findings

- Rewrite and shrink the system prompt: one persona, a short list of core rules, examples. Make the reply strategy an explicit decision: what do they really want, what do they already know, and what is the one next thing.
- Add a "told" list to memory, such as status told, papers list given, costs given, so the bot never repeats them.
- Move the source detail (years, news, "not confirmed") out of the sentence. Say it once, briefly, only where it changes what the person does.
- Retire most regex checks and the edit call once the prompt carries the rules, to save about 30% of time and cost. Keep only the hard safety checks: numbers and sources.

## Checking the agents (after they reported)

- Code reviewer: confirmed in code (`leading.ts:67-71, 190-192`, `tools.ts:116, 157-160`, `kb/parse.ts:47-59`, Oman fact R0086 is `source_type: news`). One error: it said `system.md:45` and `:140` disagree on dates; both keep the date.
- Research agent: opened every page cited in REPORT.md. Corrected:
  - GOV.UK's 76%→90% is accuracy from data work and models. Clarifying questions raised the answer rate to 88%.
  - Signpost's 52%→77% was over a six-month test; human review of every answer was the decision afterwards, because it still failed one in four.
  - "The edit call doubles latency" is not measured.
  - The OpenAI personalization page shows a structured state with precedence rules; "stated vs inferred" was not confirmed.
  - The NYC article confirms illegal advice, not "no sources".
