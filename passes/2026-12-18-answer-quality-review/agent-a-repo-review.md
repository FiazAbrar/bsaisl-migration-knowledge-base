# Independent review: navigator-bot answer quality (agent A, 18 Dec 2026)

Read-only review of the working tree (including uncommitted changes in `src/ai/`), judged against the two chats in `chats.md`. I ran no bot and called no model; I ran one local script that only loads the guides to measure the prompt size. Chat 1 is dated 17 Dec, so it may predate some of today's checks in `leading.ts`. Chat 2 is the latest version, so I lean on it for claims about the current code.

## The short version

The bot's knowledge layer is sound. Answers come only from opened sections, the source line is checked against what was opened, and the Oman reply led with the closure and its date. That is the most valuable thing either chat says. Most of the quality problems are self-inflicted by how instructions are layered. A 290-line system prompt (about 8,200 words of rules) sits on top of about 40,700 words of tables of contents and summaries. Four different "before you write" reminders are chosen by regexes over the user's text and the bot's own past replies. Up to four full retries can follow, then an edit call with a regex-generated change list. These layers contradict each other, and the regexes misfire. The model also sees the whole conversation (no summary until 30,000 tokens), so the repetition is not memory loss. The bot remembers what it said; the instructions push it to say it again.

## Evidence: the 10 qualities

| | |
|---|---|
| Natural conversation | Fails. Two replies open with a non-sequitur: "আগে যে তালিকা দিয়েছি, সেটাই ঠিক আছে।" (Oman, legal-status question) and "এখন যে তালিকাটি পেয়েছেন, সেটাই ঠিক আছে।" (Saudi turn 4). The word guide shows up as narration about 9 times in the Oman chat: "কতদিন লাগে, গাইডে সেটা লেখা নেই", "গাইড বলছে", "তা গাইডে নিশ্চিত নয়". |
| Context retention | Fails. The Oman living-costs reply repeats, word for word, the wage lines from turn 1 ("90 রিয়ালের কথা আছে… (2021 সালের খবর অনুযায়ী)… 25,000 থেকে 35,000 টাকা"). The closure is repeated in turns 2 and 4 ("17 ডিসেম্বর 2026-এর তথ্য অনুযায়ী ওমানে নতুন কাজের ভিসা এখনো বন্ধ"). Saudi turn 3 asks "আপনার পাসপোর্ট কি আছে?" again after turn 2 asked it. |
| Intent understanding | Partly. "desertion report ki?" got a good definition. But "koto taka beton… on average?" got a paragraph that opens "বেতনের কথায়, বৈধ সর্বোচ্চ খরচ পুরুষদের জন্য 1,00,780 টাকা", which is a cost, not a wage. |
| Accuracy and trust | One real error. The Oman guide's Wafid figure is news-only ("should cost no more than Tk 8,500 to 9,000 (news report)", section 1992). Oman turn 2 says "Wafid মেডিকেল (সরকারি সীমা 8,500 থেকে 9,000 টাকা)", which turns a news figure into an official cap. The Saudi chat says the opposite: "Wafid কেন্দ্রের পরীক্ষার টাকা সরকার ঠিক করেনি". |
| Empathy | Neutral. There were no emotional cues in these chats. The forced questions read as interrogation, not care: "আপনি কি এমন কোনো কাজের কথা ভাবছেন, যেখানে চুক্তি শেষ হওয়ার আগে ছেড়ে দেওয়ার সম্ভাবনা আছে?" |
| Conversational flow | Fails. All 10 AI replies end in a question, several of them irrelevant or already answered. After the person asked what documents they need to go to Oman, the bot asked "আপনি কি ওমানে কোনো নিয়োগকর্তার সঙ্গে কাজ করছেন, নাকি এখনো যাওয়ার আগে ভাবছেন?". That is also two questions joined by নাকি, which `oneQuestion()` does not catch. |
| Actionable guidance | Mixed. The Saudi papers list (turn 3) is complete and separates what the agency submits: "এগুলো এজেন্সি জমা দেয়, আপনার নয়". The desertion reply gives a free self-check. But Saudi turn 2 sends a person who never named a district to Dhaka: "ঢাকায় Probashi Kallyan Bhaban, 71-72 Eskaton Garden… ফোন 02-55138684". |
| Conciseness | Fails on several replies. Saudi turn 2 packs NID, phone, bKash, the URL, "Tk 200, চার্জসহ Tk 202" (said twice), the slip, the address and the phone into one paragraph. Oman turn 1 has four "(… সালের খবর অনুযায়ী)" markers in one paragraph. |
| Consistency | Fails. The same "1 থেকে 3 মাস" has no news marker in Saudi turn 3 and has one in turn 4. The Wafid fee is described as official in one chat and not official in the other. Saudi turn 1 says to start the police clearance now ("পাসপোর্ট আর পুলিশ ক্লিয়ারেন্সের কাজ ধরতে পারেন"), against the bot's own rule that it waits for a job offer. |
| Personalization | Weak. "ami 3 bochor office e cleaner er kaj kori" got "তিন বছর অফিসে ক্লিনিং করা আপনার কাজে লাগবে", with nothing on what that experience changes (the Takamol test, pay). The bot assumes things the person never said: "যে চাকরির প্রস্তাব পেয়েছেন…" (Oman, living costs), and the Dhaka office above. It replied in Bangla to three fully English questions. |

**What it does well, plainly.** The Oman first reply puts the closure, the date it was checked, the exceptions and a pay-nobody warning first. The bot never invented a phone number or a website in either chat. The source lines are real sections. The police-clearance fee change is given with both amounts and the date. The desertion answer explains an unfamiliar term in plain words.

## 1. System prompt and response strategy

### Weaknesses and root causes

**1a. A regex picks the wrong reminder, and that reminder produces "the list stands" (highest impact, a bug).** The legal-status question goes through these checks:
- `asksForIt()` (`leading.ts:67-71`) returns true for any message with "what" or "ki" once the road has been shown and there is no money word.
- `roadShown()` (`leading.ts:14-16`) is true once any bot reply contained ক্লিয়ারেন্স and ফ্লাইট. Oman turn 1 did.
- `hasTheList()` (`leading.ts:190-192`) is true once any bot reply had 5 or more bullets. Oman turn 1 had 7.

So `tools.ts:401` sets `asked`, and `tools.ts:449` returns `askedFor(true)`. That reminder tells the model: "Say in a few words that the list stands" (`tools.ts:159`). It also overrides the model's own `they_are` label, skips the matching cases (`tools.ts:436-438`), and sends a paperwork-and-money prompt to a question about legal status. "desertion report ki?" follows the same path. The model happened to ignore it there.

**1b. Five instruction layers that disagree.** The layers are:
1. `system.md`: about 8,200 words of rules.
2. Two reminders injected next to the messages (`prompt.ts:91-100`).
3. One of four tool-result reminders: `BEFORE_YOU_WRITE`, `guideThem` with `FIRST_REPLY`, `guideThem` with `NEXT_STEP`, or `askedFor` (`tools.ts:100-192`).
4. Up to four full regenerations: no text, `CUT_OFF`, `NOTHING_OPENED`, `NO_ROAD`, and the number retry (`answerer.ts:240-321`).
5. An editor call with regex-generated change lists (`answerer.ts:322-354`, `leading.ts:116-245`).

Concrete conflicts between them:
- **Dates.** `system.md:45` says that when people ask how to go, give the status without a date. `system.md:140` says always give the status with its date. `guideThem` says no "তথ্য অনুযায়ী" (`tools.ts:176`).
- **Questions.** `BEFORE_YOU_WRITE` item 6 asks a question "only if its answer would change your advice" (`tools.ts:116`). But `FIRST_REPLY` (`tools.ts:140`), `NEXT_STEP` (`tools.ts:146`) and `askedFor` (`tools.ts:167`) always require one. That is why all 10 replies end in a question.
- **How much to give.** `system.md:95` says give everything they ask for, whole. `system.md:143` says give the first two or three steps and then offer numbered choices.
- **Saying what isn't covered.** `system.md:49` says to state in one line what the guides don't cover. `system.md:162` says not to keep saying "গাইড বলে". `BEFORE_YOU_WRITE` repeatedly says "If you are about to say the guide has no…". The model lands on "গাইডে নেই" in nearly every Oman reply.
- **Open questions.** `system.md:41` allows "You may say the point isn't confirmed yet". With no limit, Oman turns 2 and 3 each say "এখনো নিশ্চিত নয়" two or three times, which is noise to a migrant.

The code comments say why the layers exist: "the model kept passing them on however it was told not to" (`leading.ts:3-4`). Each failure got another layer. Haiku, reading about 60,000 or more tokens of instructions and tables of contents, follows fewer of them, and the next failure gets another layer.

**1c. Language.** `system.md:116` and `pipeline.ts:100-102` force Bangla unless the person explicitly asks for English. Three fully English questions in a row got Bangla answers.

**1d. Edits fail silently.** An edit that adds a number, or that loses a bullet, is dropped without any record (`answerer.ts:341-346`). The trace (`answerer.ts:360-367`) does not say which reminder was used, which edits were asked for, or whether they were applied. So nobody can tell from logs why Saudi turn 1 kept the age limit and the early police clearance, both of which `notAskedFor` flags (`leading.ts:218-223`). The same goes for why Saudi turn 4 left out the agency charge, which `chargeLeftOut` targets (`leading.ts:184-187`).

### Recommendations (ranked)

1. **Fix the reminder routing now.** Use `askedFor` only when this message itself matches papers or "everything at once" (`PAPERS` or `ALL_OF_IT`). Otherwise trust the model's `they_are` label. Set `hasTheList` only when the current message asks for the rest of a list. Delete "Say in a few words that the list stands" and the matching editor instruction (`leading.ts:162`). No added latency or cost.
2. **Make the closing question earned, and enforce it in code.** Remove the mandatory "Then one question" from `FIRST_REPLY`, `NEXT_STEP` and `askedFor`. After generation, drop a final question that repeats an earlier bot question, or one the profile already answers. Extend `oneQuestion()` to catch নাকি. No latency cost.
3. **Replace the five layers with one spec plus a small per-turn plan.** Rewrite `system.md` as one coherent behaviour spec of about 2,500 words. The per-turn reminder then becomes a few lines computed from explicit state (see memory, below): mode, what is already told, what is still unknown. Re-run the existing eval CSVs (`navigator-bot/evals/results/`) after each cut. Shorter instructions also mean less prefill and lower latency.
4. **Never mention "the guide" to the user.** Allow at most one "not confirmed" per reply, and only when it changes what the person does. A cheap code check: count গাইড in the body and edit if there are two or more.
5. **Language.** If two consecutive messages are entirely English sentences, answer in English, or ask once. It is a code check and costs nothing.
6. **Log the routing.** Put `theyAre`, the reminder variant, every retry reason, and every edit requested, applied or rejected into the trace. Without this, evals can't tell a prompt failure from a guard failure.

## 2. Conversation memory

### Weaknesses and root causes

**2a. The model sees everything, so repetition is not forgetting.** `HISTORY_TOKENS = 30_000` (`models.ts:27`), and `buildContext` keeps up to 40 recent turns (`context.ts:12, 43-51`). Every earlier reply is in the messages (`answerer.ts:230-236`). The repeats come from rules that require re-stating things: status, real prices and warnings "never wait for a follow-up" (`system.md:140`). The rule against repeating ("Don't give again a step, figure…", `system.md:130`) is a soft rule competing with hard ones.

**2b. There is no record of what has been told or where the person is in the process.** `profileSchema` (`memory.ts:17-35`) stores destination, job, a coarse `stage`, money paid, agency, sex, worries and language. It has nothing for:
- district;
- whether the person is in Bangladesh or abroad;
- passport;
- OEP registration;
- experience;
- what the bot has already said.

`PROFILE_INSTRUCTIONS` says "add only what they said about themselves" (`memory.ts:38-42`), so the bot's own statements are never recorded. The running summary that does keep "what the bot told them" (`memory.ts:44-47`) only runs on overflow (`memory.ts:84`), which in practice means never in short chats. So code infers the same state with regexes over bot text: `roadShown`, `hasTheList` and `womenTold` (`leading.ts:14-16, 93-96, 190-192`). These are brittle, as 1a showed.

**2c. Wrong assumptions get in through retrieval.** The guard against the model inventing a district works (`tools.ts:319-321`), but it only covers the `district` parameter. In Saudi turn 2 the model opened the services guide's "Offices and training centres in Dhaka division" directly with `read_sections` (it is in that reply's source line) and gave a Dhaka office. Nothing stops "যে চাকরির প্রস্তাব পেয়েছেন" either.

**2d. A small race.** The profile update runs after the reply, deferred (`pipeline.ts:298-303`). A quick second WhatsApp message builds its context (`pipeline.ts:275`) before the update finishes. The risk is low given 15-48 s answers, but it is real for bursts of messages.

### Recommendations (ranked)

1. **Add a journey state and an "already told" record to the profile,** updated by the same deferred call that already runs every turn. The fields would be:
   - `district`, `inBangladesh`, `passport`, `oepRegistered` and `experience`;
   - `told`: status with its date, papers list, agency charge, wages, the Wafid fee, and the questions already asked.

   Render it in `prompt.ts:106-109` as two short blocks: "You know" and "You already told them (don't repeat; refer back)". Derive `roadShown`, `hasTheList` and `womenTold` from it instead of regexes. This adds no latency. The cost rises slightly, from a few more output tokens in the existing Haiku call. This is the single best fix for repetition, wrong questions and the routing bug.
2. **Block assumptions in code.** In `read_sections`, refuse or skip district-office sections unless a district is in the state or in the person's words, using the same test as `nearThem`. Add an editor check for phrases that presume an offer or a location the state doesn't hold.
3. **Point back instead of re-stating.** Have the prompt say that if something is in `told`, give a back-reference of at most five words. Keep `system.md:130`'s exception for "don't pay yet".
4. **Close the race** by awaiting the previous profile update, with a short timeout, before building the context.

## 3. Knowledge and retrieval

### Weaknesses and root causes

**3a. News figures lose their marker or become "official".** `parse.ts` marks news-only sentences well (`citationMarker`, `parse.ts:48-60`). But the marker survives only if the model copies it, and nothing in code checks it. Two problems feed this:
- **Missing marker in the guide itself.** The Oman "Start here" section repeats the Wafid figure without its news citation. Section 1963, item 4, reads "the whole medical should cost no more than Tk 8,500 to 9,000 (Step 5)", with no marker, while section 1992 has "(news report)". That is a guide error, and it fed Oman turn 1's unmarked line.
- **Model relabelling.** Oman turn 2's "সরকারি সীমা" is the model turning the figure into an official cap.

**3b. The number check is weak.** `unsupportedNumbers` accepts any digit string found anywhere in the haystack, including as a substring of the digits of all sources joined together (`numbers.ts:94-97`). The haystack is every opened section, plus the 6,822-word country summaries, plus every earlier turn (`answerer.ts:291-296`). Common figures (200, 500, 1,000, 8,500) almost always pass. The check never looks at the unit, the item the figure belongs to, or whether it is official, so it cannot catch 3a.

**3c. Latency and cost come mostly from the design.** The replies took 15-48 s and cost $0.021-0.044 each. The fixed system prompt is about 244,000 characters (about 40,700 words: all 31 guides' tables of contents over 3,995 sections, plus the summaries). I measured this by loading the guides with `systemPromptParts`. It is cached (`answerer.ts:218-229`), which is good for cost, but it is still read, as prefill, on every tool step. Haiku thinks about 2,000 tokens a step (`models.ts:18`). Each retry is a full regeneration with tools, and the edit is one more call. The 48.3 s reply was Saudi turn 4, the "everything" path, the one most likely to hit retries and an edit.

**3d. Retrieval by heading-name heuristics.** `papers.ts` and `costsOf` find content by matching heading strings such as `/ > Who pays what/` and `/The cap|The Bangladesh maximum…/` (`papers.ts:68-79`). This works only where a country doc uses those exact headings. If a doc phrases them differently, the agency charge silently goes missing. That is a likely cause of Saudi turn 4 having no "লাখ" figure, though it may instead have been a rejected edit (1d).

**3e. Uncertainty is presented as clutter.** Marking each claim correctly ("(2023 সালের খবর অনুযায়ী)" four times in one paragraph) is honest but unreadable for this audience. `system.md:47` already allows one "খবর অনুযায়ী:" lead-in to cover a list. Open questions are surfaced as repeated "এখনো নিশ্চিত নয়".

**Done well.** Answering only from opened sections. The source line is rebuilt from the ids actually opened (`source-line.ts:78-87`). Retries put the note in the instructions, not as a fake conversation turn (`answerer.ts:49-64`). Status lines carry their check date. The KB reloads every 15 minutes.

### Recommendations (ranked)

1. **Enforce the news marker in code.** From `session.seen`, build a map from each figure to whether its sentence is news-only. If a reply sentence uses a news-only figure without (খবর অনুযায়ী), or calls it সরকারি or সীমা, put it in the edit list. This costs nothing extra when it doesn't fire, and one edit call when it does. On the KB side, add a check that "Start here" and "In one minute" sections keep the citations of the facts they repeat.
2. **Tighten the number check.** Match whole tokens, not digit substrings. Pair each amount with its currency word. Leave the country summaries out of the haystack unless the reply names that country. No latency cost.
3. **Shrink the fixed prompt.** Replace the 6,822 words of summaries with one status line per country (open or shut, the check date, the main route), and keep the full summary behind the tool. List H2 and H3 headings only for countries not in the profile, with full contents for the active country and the shared guides. Expect lower prefill time on every step. The cost is an extra tool step (about 3-6 s) only when the person changes country. Measure it with the eval CSVs.
4. **Cut retries.** Most retries exist to enforce rules the prompt states anyway. Once 1b is fixed, turn `NO_ROAD` and `NOTHING_OPENED` into edit-list items, or drop them, and log how often each fires. Each retry avoided saves a full 10-25 s turn.
5. **Add one uncertainty marker per paragraph,** using the lead-in form, and at most one "not confirmed" per reply.
6. **Detect costs and papers from structured fields, not headings.** `facts.csv` already has visa, field and value columns (see the repo's CLAUDE.md). Use them for the legal cap and the real price instead of matching heading strings.

## Latency and cost summary of the recommendations

- **Free:** routing fix, question rule, language rule, trace logging, number-check tightening, assumption block. The marker check costs nothing unless it fires.
- **Slight cost rise, no latency:** the journey state and "told" record (more output from the existing deferred Haiku call).
- **Latency down:** a smaller fixed prompt, a single shorter spec, and fewer retries. Together these are the realistic path from 30-48 s to the low 20s on Haiku, with the trade-off of an extra tool step when the country changes.
