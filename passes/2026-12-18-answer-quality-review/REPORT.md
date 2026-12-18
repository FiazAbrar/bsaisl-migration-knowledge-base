# Bot answer quality: final review (18 December 2026)

Review only. No code, prompt, setting or database was changed, nothing was committed, and no model API was called for this pass.

**Files in this folder**
- `REPORT.md`: this report.
- `behaviour-spec.md`: proposed system prompt, memory and retrieval guidelines, response rules and regression tests.
- `chats.md`: the two chats reviewed.
- `my-diagnosis.md`: the primary audit notes.
- `agent-a-repo-review.md` and `agent-b-outside-research.md`: the independent reports.

## Executive summary

The guides are sound and the bot rarely invents facts. What makes it less useful is how it is steered. Five layers of instructions sit on top of the model, each added to fix one bad answer, and they now conflict and misfire:
- an 8,249-word system prompt;
- prompt reminders;
- four kinds of reminder returned with the guide text;
- about 15 word-matching checks;
- a second "edit" call.

The result is replies that:
- repeat themselves;
- answer the wrong question;
- assume things the person never said;
- read like a research log;
- ignore the person's language;
- take 15 to 37 seconds.

The fix is not more rules. It is fewer, clearer ones, plus a small record of what the person said and what the bot already told them, and a test set to measure each change.

**What was reviewed**
- **Oman chat:** 18 Dec, 5 questions, current local code.
- **Saudi chat:** 17 Dec, 4 questions. It ran on code from before the cost, police-clearance and district fixes made later that day. Those fixes are local, uncommitted and only partly tested.
- **Not reviewed:** the live bot on Render, which is older still.

## 1. Validated findings

Every quote was checked against `chats.md`. Every file and line was opened. Every link was opened. Each finding says whether its cause is **confirmed** (seen in code, logs or data) or **likely** (the rule text matches the behaviour, but no controlled test has been run).

1. **A canned reply to the wrong question.**
   - *What happened:* "What happens to my legal status if I get laid off…" got "আগে যে তালিকা দিয়েছি, সেটাই ঠিক আছে।" (Oman 4).
   - *Cause, confirmed:*
     - `asksForIt` (`src/ai/leading.ts:67-71`) treats any "what"/"ki" question as a request.
     - `hasTheList` (`leading.ts:190-192`) stays true for every message after any 5-bullet reply.
     - Together they send the reminder at `src/ai/tools.ts:157-160` ("Say in a few words that the list stands").
   - This was added on 17 Dec by the primary auditor's own change.
2. **The same facts are repeated.**
   - *What happened:*
     - "ভিসা বন্ধ" comes back in Oman 1, 2 and 4, with the "17 ডিসেম্বর 2026" date in 1 and 4.
     - The 90-rial and Tk 25,000–35,000 wage lines in Oman 3 repeat Oman 1.
   - *Cause, likely:* `prompts/system.md:140` says route status, real prices and warnings "never wait for a follow-up". That overrides the anti-repetition rule at `system.md:130`. Memory has no record of what was told (`src/ai/memory.ts:17-35`).
3. **The wrong answer to the question asked.**
   - *What happened:* "koto taka beton pawa jay" got "বেতনের কথায়, বৈধ সর্বোচ্চ খরচ … 1,00,780 টাকা" before any pay figure (Oman 1).
   - *Cause, likely:* `system.md:141` ("never give an official price on its own") and the money rule added to `tools.ts` on 17 Dec pull money questions towards costs.
4. **Assumes facts the person never gave.**
   - *What happened:*
     - "যে চাকরির প্রস্তাব পেয়েছেন…" (Oman 3; no offer was mentioned).
     - The Dhaka DEMO office, for someone who never named a district (Saudi 2).
   - *Cause:*
     - Dhaka, confirmed: the model opened the Dhaka offices section itself. A later local guard (`tools.ts:319-321`) covers only the `district` parameter, not this path.
     - The offer, hypothesis: nothing makes the model check the profile before assuming.
5. **Reads like a research log.**
   - *What happened:*
     - In the Oman chat: "খবর অনুযায়ী" 8 times, "সালের" 8 times, "গাইডে" 6 times, "নিশ্চিত নয়" 5 times.
     - One paragraph of Oman 1 has three year stamps (2019, 2021, 2023).
   - *Cause, likely:* `system.md:45` (keep every date), `:47` and `:261` (a news marker on every sentence) and `:41` (you may say a point isn't confirmed). Together they push the evidence trail into the answer.
6. **A news figure presented as official.**
   - *What happened:* "সরকারি সীমা 8,500 থেকে 9,000 টাকা" (Oman 2).
   - *Cause, confirmed:*
     - The figure is Oman fact R0086, `source_type: news` (a Daily Star report).
     - The Oman guide's first-steps item 4 cites it together with the official Wafid FAQ [R0092, R0086].
     - `citationMarker` (`src/kb/parse.ts:47-59`) drops the news mark when any source in the sentence is official.
7. **Every reply ends with a question, some irrelevant.**
   - *What happened:* all 9 AI replies end in a question. Oman 5 asks a would-be migrant whether they already work for an employer in Oman. Oman 2 asks "…ঋণ লাগবে, নাকি নিজের টাকায়…".
   - *Cause, likely:* `tools.ts:116` says ask "only if its answer would change your advice". But `tools.ts:140`, `:146` and `system.md:97` ("one question in each reply") require one.
8. **English questions get Bangla replies.**
   - *What happened:* three questions fully in English (Oman 2, 3 and 4) got Bangla replies.
   - *Cause, confirmed:* this is by design. `system.md:116` and `src/conversation/pipeline.ts:100-102` reply in Bangla unless English was explicitly chosen.
9. **Slow.**
   - *What happened:* 15 to 37 seconds per Oman reply. GOV.UK Chat averages 10.7 s, and its users still wanted faster.
   - *Cause, confirmed from the local logs:*
     - Each reply's main call reads about 205,000 input tokens over 2 steps, mostly cached.
     - The edit call, when it runs (3 of 5 Oman replies), took 9 to 17 seconds: 25% to 59% of the reply time.
     - Replies without an edit took 15 and 24 seconds.
10. **Saudi-only problems, fixed locally after that chat** (fixes uncommitted and only partly tested):
    - It told the person to start the police clearance now, though the guide says to wait for a job offer.
    - The age limit was given unasked.
    - "Everything together" left out the agency's charge.
    - The welfare fee and insurance were described as the agency's cost.

**What works and must be kept**
- Answers come only from opened guide sections; no phone number or website was invented in either chat.
- The source line is rebuilt from what was opened (`src/ai/source-line.ts:78-87`).
- The legal cap is set against real cost.
- Concrete "how" detail: web addresses, fees, steps.
- Oman 1 led with the closure and "pay nobody".
- Oman 5 gave a clear, practical explanation of a desertion report and how to appeal it.

## 2. Where the audits disagreed

- **Dates.** Agent A said `system.md:45` and `:140` contradict each other. **Primary audit:** they don't; both keep the date. The real problem is repetition.
- **Oman's Wafid figure.** Agent A called it a guide error. **Primary audit:** mostly a bot error, because the marker logic drops "news" from mixed sentences. The guide team could still split item 4 so the cost has its own citation.
- **The edit call.** Agent B said it "roughly doubles latency". **Measured:** 25% to 59% of reply time on the 3 replies where it ran, so close for those replies but not for all.
- **GOV.UK figures.** Agent B tied the rise from 76% to 90% accuracy to clarifying questions. **The source says:** accuracy rose through data work and better models; clarifying questions raised the *answer rate* to 88%.
- **IRC Signpost.** Agent B said 52% to 77% "with human review of every answer". **The source says:** 52% to 77% over a six-month test. Human review of every answer was the decision afterwards, because it still failed about one answer in four.
- **Memory pattern.** Agent B said OpenAI's personalization cookbook marks facts "stated or inferred". **Confirmed only:** a structured state object injected every turn, with precedence rules. The stated/inferred split is our own proposal.
- **Main root cause.** Both agents reached the primary audit's conclusion (layered rules) without seeing it.

## 3. The 10 qualities

Scores: 1 is poor, 5 is excellent. They are judgements, made by reading every reply against the guide.

| Quality | Saudi | Oman | Evidence |
|---|---|---|---|
| Naturalness | 3 | 2 | Saudi is polite; Oman is stamped with years, "গাইডে নেই" and "(খবর অনুযায়ী)" |
| Context retention | 3 | 2 | Saudi 4 didn't repeat the list; Oman repeats status and wages, and "list stands" misfires |
| Intent understanding | 4 | 2 | Saudi papers list was answered at once; Oman salary got the cost cap, and the laid-off question got the list |
| Factual accuracy | 3 | 3 | Few errors, but each matters: police clearance timing (Saudi), news shown as official (Oman) |
| Empathy | 3 | 2 | Saudi valued their 3 years of experience; Oman never acknowledges the person, and its questions sound like a form |
| Flow | 3 | 2 | A forced closing question every time; Oman 5's question doesn't fit |
| Actionability | 4 | 3 | Saudi gives the web address, fee and office; Oman's route is closed, but Oman 5 is concrete |
| Conciseness | 3 | 2 | Saudi replies are 96–273 words; Oman 135–328, with repeats |
| Consistency | 3 | 2 | Wafid "should not exceed" (Saudi) against "সরকারি সীমা" (Oman) |
| Personalization | 3 | 2 | Saudi used their trade but assumed Dhaka; Oman replied in Bangla to English and assumed an offer |

**Each reply in one line**
- Saudi 1: a good map of the way, with two unasked facts (age, low pay) and the police clearance told too early.
- Saudi 2: a good registration how-to, with an assumed Dhaka office.
- Saudi 3: a complete, useful list, missing the photos and the passport fee.
- Saudi 4: short and doesn't repeat, but leaves out the largest cost and misattributes two fees.
- Oman 1: the right first fact (closed), then the wrong answer on pay and a research-log tone.
- Oman 2: a useful split of who pays what, but a news figure called official and a two-option question.
- Oman 3: honest that monthly costs aren't known, but repeats the wage lines and assumes an offer.
- Oman 4: correct facts after a wrong opener and a repeated status line.
- Oman 5: the best reply, clear and actionable, with an irrelevant closing question.

**As whole conversations**
- **Saudi** moves forward: way, then first step, then papers, then summary. It falls short only on facts.
- **Oman** doesn't build. Each reply restarts from the closure and the same wage figures, so the person learns less per message as the chat goes on.

## 4. Improvements by area

Each recommendation gives the problem, the solution, where it belongs, the benefit, the effort, and the effect on time and cost.

### A. System prompt

1. **Intent first.**
   - *Problem:* money words pull every answer towards costs (Finding 3); regex routing overrides the model's judgement (Finding 1).
   - *Solution:* one short routine before every reply: what do they want, what do they already know, what is the one most useful thing now. Delete the regex routing (`asksForIt`, `hasTheList`, `wantsAll`, `answersUs`).
   - *Where:* the prompt and `tools.ts`; delete from `leading.ts`.
   - *Benefit:* fixes Findings 1 and 3. Effort: low. Time and cost: neutral to slightly faster.
2. **Language matching.**
   - *Problem:* Finding 8.
   - *Solution:* code detects the script of the latest message (Bangla, Banglish or English) and puts "Reply in X" into the prompt. Anthropic recommends setting the language in the system prompt rather than leaving the model to infer it.
   - *Where:* `pipeline.ts` and `prompt.ts`.
   - *Benefit:* fixes Finding 8. Effort: low. Time and cost: none.
3. **Personality and empathy.**
   - *Problem:* tone comes from a long list of bans, and empathy is missing in Oman.
   - *Solution:* one persona (a BRAC help-desk officer) described in a few positive lines, plus six short example chats, including one that acknowledges a worry in a single clause. Anthropic's prompting guide favours clear instructions with examples.
   - *Where:* `system.md`.
   - *Benefit:* naturalness and empathy. Effort: medium. Time and cost: slightly lower (shorter prompt).
4. **Length that fits the question.**
   - *Problem:* there are fixed word caps in many places, and the edit call enforces them.
   - *Solution:* the routine decides the length: a fact is a few lines, a "how" is a step with its details, and a list only for papers or numbers. Drop the word-count edits.
   - *Where:* `system.md`; remove `listChanges` and the length part of `notAskedFor` in `leading.ts`.
   - *Benefit:* conciseness. Effort: low. Time and cost: faster (fewer edits).
5. **Preventing repetition.**
   - *Problem:* Finding 2.
   - *Solution:* remove "never wait for a follow-up" from `system.md:140`; keep `:130`; back it with the "told" list (B2).
   - *Where:* `system.md` and the memory card.
   - *Benefit:* fixes Finding 2 and shortens replies. Effort: low. Time and cost: none.
6. **Handling uncertainty.**
   - *Problem:* Finding 5.
   - *Solution:*
     - Say a route's status and its check date once per chat.
     - Give a fee change with its date.
     - Mark a news-only figure once, in plain words ("শ্রমিকরা বলছেন", "খবরে এসেছে").
     - Say "not known" only when it changes what they do.
   - *Where:* `system.md:41-47` and `:261`.
   - *Benefit:* trust and naturalness. Effort: low. Time and cost: none.
7. **Choosing the follow-up question.**
   - *Problem:* Finding 7.
   - *Solution:* ask only when a missing fact would change the advice (country, job, offer, district for an office), and only one. Otherwise end with the next step. GOV.UK reports that clarifying questions for ambiguous questions raised its answer rate to 88%; research on multi-turn chats found models "make assumptions in early turns" and don't recover.
   - *Where:* `tools.ts:140` and `:146`, `system.md:97`.
   - *Benefit:* flow. Effort: low. Time and cost: none.

### B. Conversation memory

1. **Short-term context.**
   - *Problem:* none found. The model sees up to 40 turns and 30,000 tokens (`context.ts:12`, `models.ts:27`).
   - *Solution:* keep as is.
2. **What was already answered.**
   - *Problem:* Finding 2.
   - *Solution:* add `told` to the profile: short topic tags (status, papers list, costs, pay, changing employer, desertion), filled in by the update call that already runs after each reply.
   - *Where:* `memory.ts:17-42`, shown in `prompt.ts`.
   - *Benefit:* fixes Finding 2. Effort: low. Time: none (runs after the reply). Cost: a fraction of a cent.
3. **What they said versus what was guessed.**
   - *Problem:* Finding 4.
   - *Solution:*
     - Record only what the person stated.
     - Add `district`, `hasPassport`, `oepRegistered`, `hasOffer` and `experience`.
     - Add one rule: never assume what isn't there; ask if it matters.
     - Delete the word-matching state guesses (`roadShown`, `hasTheList`).
   - *Where:* `memory.ts`, `prompt.ts`, `leading.ts`.
   - *Benefit:* fixes Finding 4 and part of Finding 1. Effort: low to medium. Time and cost: as B2.
4. **Conversation stage.**
   - *Problem:* `stage` exists in the profile but nothing uses it.
   - *Solution:* show it on the card, and let it replace the "starting/asking" regex modes.
   - *Where:* `prompt.ts`, `tools.ts`.
   - *Benefit:* removes a fragile layer. Effort: medium. Time and cost: none.
5. **Worries not yet resolved.**
   - *Problem:* `worries` exists, but the bot doesn't check it.
   - *Solution:* the card shows open worries, and the routine asks "does this reply leave one of them open?"
   - *Benefit:* empathy and context. Effort: low. Time and cost: none.
6. **Summaries.**
   - *Problem:* the summary runs only when the history overflows (`memory.ts:84`). That is fine for short chats.
   - *Solution:* use fixed headings (situation, told, open worries), so long chats keep the same state the card holds.
   - *Benefit:* consistency in long chats. Effort: low. Time and cost: none for short chats.

### C. Knowledge and retrieval

1. **How credible each source is.**
   - *Problem:* Finding 6.
   - *Solution:* mark news per clause, not per sentence. When a sentence mixes official and news citations, the guide team splits it.
   - *Where:* `kb/parse.ts:47-59` and the guides.
   - *Benefit:* fixes Finding 6 everywhere. Effort: low to medium. Time and cost: none.
2. **Freshness.**
   - *Problem:* dates are scattered through answers.
   - *Solution:* one status line per country with its check date, in the fixed prompt, said once.
   - *Where:* the build of the prompt contents.
   - *Benefit:* trust and less repetition. Effort: low. Time and cost: none.
3. **Relevant retrieval and a smaller prompt.**
   - *Problem:* about 100,000 input tokens per step, including the contents of all 31 guides.
   - *Solution:* send the full contents of the active country and the shared guides only, plus one line per other country.
   - *Where:* `prompt.ts`.
   - *Benefit:* speed. Effort: medium. Time: faster per step, plus one extra step when someone switches country. Cost: lower.
4. **Checking citations and numbers.**
   - *Problem:* the number check accepts a number found anywhere in a very large text pool, regardless of its unit (`numbers.ts:94-97`).
   - *Solution:* check each number against the sections cited for that reply, with its unit.
   - *Where:* `numbers.ts`, `answerer.ts`.
   - *Benefit:* fewer wrong figures. Effort: medium. Time and cost: none, unless it triggers a retry.
5. **Contradictions.**
   - *Problem:* Saudi and Oman phrase the same Wafid figure differently.
   - *Solution:* shared facts (Wafid, OEP, police clearance fees) come from one global section that country guides point to, and the test set checks that the answers agree.
   - *Where:* the guides and the test set.
   - *Benefit:* consistency. Effort: medium, for the guide team.
6. **Stopping unsupported claims.**
   - *Problem:* the edit call can try to add facts (checks block them), and the model can stretch a rule across jobs.
   - *Solution:* remove the edit call once the new prompt holds. Keep the hard code checks: numbers, sources, open questions.
   - *Benefit:* fewer moving parts. Effort: low after A1–A7. Time: 9–17 s saved where an edit ran. Cost: lower.
7. **Legal and time-sensitive information.**
   - *Problem:* closures, fees with change dates, amnesties.
   - *Solution:*
     - Keep the open-questions rule.
     - Fees carry their change date.
     - A closure is said once, with its check date.
     - Name a law's decree number only when the person needs to cite it.
   - *Where:* `system.md`.
   - *Benefit:* trust. Effort: low.

## 5. Before and after

Each improved reply uses only facts from the guide section named. Nothing is invented.

**Oman 1.** "oman e jete ekjon bangladeshi nagoriker ki ki documents lagbe? abong sekhane koto taka beton pawa jay on average?"

- *Original (excerpt):* "বেতনের কথায়, বৈধ সর্বোচ্চ খরচ পুরুষদের জন্য 1,00,780 টাকা (2019 সালের হিসাব)। কিন্তু মানুষ বাস্তবে দেয় 1.8 থেকে 3.5 লাখ টাকা (2023 সালের খবর অনুযায়ী)। … 90 রিয়াল … (2021 সালের খবর অনুযায়ী)।"
- *What was wrong:* the cost cap answered a pay question, there are three year stamps, and the paper list is a 7-bullet block.
- *Improved:*
  > ওমানে এখন বাংলাদেশিদের নতুন ভিসা বন্ধ, তাই কেউ "ওমান খোলা" বলে টাকা চাইলে দেবেন না। খুললে প্রথম কাজগুলো হলো: employee.oep.gov.bd-তে OEP নিবন্ধন, 5 বছরের ই-পাসপোর্ট (4,025 টাকা), Wafid মেডিকেল, আর যাওয়ার আগে 3 দিনের ওরিয়েন্টেশন ও BMET ছাড়পত্র।
  >
  > বেতন: ওমানের ন্যূনতম মজুরি বিদেশিদের জন্য নয়, চুক্তিতে যা লেখা সেটাই আপনার বেতন। বাংলাদেশের সঙ্গে চুক্তিতে মাসে 90 রিয়াল ধরা আছে, কিন্তু তা কড়াভাবে মানা হয় না। শ্রমিকরা বলছেন, আগে যাঁরা মাসে 40,000 টাকার বেশি পেতেন, এখন অনেকে 25,000 থেকে 35,000 টাকা পান।
  >
  > আপনি কোন কাজ করেন?
- *Sources:* Oman guide › Start here › If your category is open: first steps; Background › Is it open now, and who can go? › Status; Background › What you pay, and what you earn and keep (What the job pays).
- *Why it's better:* pay answers the pay question, one plain "workers say" replaces three stamps, the steps are in a sentence, and the question is one that changes the advice.

**Oman 4.** "What happens to my legal status if I get laid off, resign, or need to switch employers?"

- *Original (excerpt):* "আগে যে তালিকা দিয়েছি, সেটাই ঠিক আছে। … 17 ডিসেম্বর 2026-এর তথ্য অনুযায়ী ওমানে নতুন কাজের ভিসা এখনো বন্ধ।"
- *What was wrong:* a canned opener, the status repeated, Bangla for an English question, and a closing question about a hypothetical.
- *Improved:*
  > Once your contract has ended or been terminated, you can move to another employer licensed to recruit without your old employer's NOC; the Ministry of Labour (MOL) still has to approve it. Before the contract ends, you need your employer's agreement, and some employers demand an illegal "release fee" for it.
  >
  > The move costs RO 5 for the MOL transfer and RO 20 for the Royal Oman Police change of sponsor. To resign, you can apply online on MOL's website, up to 30 days ahead.
  >
  > Don't simply stop going to work: after 7 days' absence, the employer can file a desertion report.
- *Sources:* Oman guide › Work visa: company worker › Changing employer or leaving (No permission needed at the end of the contract; How the transfer is done; Resigning); Background › What ties you to the employer.
- *Why it's better:* it answers all three parts, in English, with the costs and the one danger, and repeats nothing already said.

**Oman 3.** "What are the real living, housing, and healthcare costs?" (the ending only)

- *Original:* "যে চাকরির প্রস্তাব পেয়েছেন, তাতে খাওয়া আর থাকার কথা লেখা আছে কি না…?"
- *What was wrong:* it invents an offer, and the reply above repeats the Oman 1 wage lines.
- *Improved ending:*
  > When you get an offer, send me what it says about pay, food and housing, and I'll work out what you'd have left each month.
- *Why it's better:* there's no false assumption, and it gives a concrete next use of the bot. No new facts.

**Saudi 2.** "ami 3 bochor office e cleaner er kaj kori"

- *Original (excerpt):* "…ঢাকায় Probashi Kallyan Bhaban, 71-72 Eskaton Garden, Ramna-র DEMO অফিসে আঙুলের ছাপ দিতে হবে…"
- *What was wrong:* it gives an office for a district the person never named.
- *Improved:*
  > অফিসে তিন বছর ক্লিনিংয়ের অভিজ্ঞতা এই কাজে কাজে লাগবে। প্রথম ধাপ OEP নিবন্ধন: Google Chrome-এ employee.oep.gov.bd/employee/login-with-otp খুলে NID-তে যেমন আছে হুবহু সেভাবে তথ্য দিতে হবে; লাগবে NID, ওই নম্বরের মোবাইল ফোন, আর bKash বা Nagad-এ 202 টাকা (ফি 200, চার্জসহ 202)। এরপর রেজিস্ট্রেশন স্লিপের দুই কপি নিয়ে নিজের জেলার কর্মসংস্থান অফিসে (DEMO) আঙুলের ছাপ দিতে হয়।
  >
  > আপনি কোন জেলায় থাকেন? তাহলে সেই অফিসের ঠিকানা দিতে পারব।
- *Sources:* Saudi guide › Work visa: company worker › Step 1: Find a real job › While you look: register on OEP and learn a trade.
- *Why it's better:* the same how-to, but the question asks for the one fact the next step needs, instead of guessing it.

**Saudi 4.** "ekhon eksathe shob info den"

- *Original (excerpt):* "…এজেন্সি ভিসার আবেদন করে আর BMET ছাড়পত্রের কাগজ জমা দেয়, যেখানে Tk 300 স্ট্যাম্প, Tk 5,500 ওয়েলফেয়ার বোর্ড ফি, Tk 1,000 বিমা … লাগে।" There is no word of the agency's charge.
- *What was wrong:* the largest cost is missing, and the welfare fee and insurance sound like the agency's cost.
- *Improved:*
  > যে তালিকা পেয়েছেন সেটাই ঠিক আছে। এখন পাসপোর্টটা করে রাখতে পারেন; পুলিশ ক্লিয়ারেন্স সত্যিকারের চাকরির প্রস্তাব পেলে করবেন, কারণ এজেন্সিগুলোর কথায় সেটা 6 মাস পর্যন্তই চলে।
  >
  > আপনার নিজের সরকারি ও কাগজপত্রের খরচ প্রায় 19,800 টাকা (21 ডিসেম্বর থেকে প্রায় 20,000); এর মধ্যে মেডিকেল, পুলিশ ক্লিয়ারেন্স, কল্যাণ বোর্ডের 5,500 আর বিমার 1,000 টাকা আছে। পাসপোর্ট (4,025 টাকা) আর দক্ষতা পরীক্ষা (USD 85) আলাদা। এজেন্সি আইনত মোট 1.65 লাখ টাকার বেশি নিতে পারে না, কিন্তু খবরে এসেছে একজন পুরুষ সাধারণত 4 থেকে 5 লাখ টাকা দেন, বেশিরভাগ ধার করে।
- *Sources:* Saudi guide › Work visa: company worker › Who pays what, and The legal maximum and what people really pay; Step 6: Give the agency your papers for the visa; Background › In one minute.
- *Why it's better:* the person sees what is theirs to pay, what the agency may legally take, and what people really pay, without the list repeated. Each news-sourced point is marked in plain words.

## 6. Priority

Ordered so each step solves several problems, and none adds a word-matching rule or an extra model call.

| # | Change | Files or parts | Fixes | Effort | Speed | Cost | Depends on |
|---|---|---|---|---|---|---|---|
| 1 | Delete the regex routing (`asksForIt`, `hasTheList`, `wantsAll`) and the "list stands" text; make the closing question optional | `leading.ts`, `tools.ts`, `answerer.ts` | Findings 1, 7 | Low | Neutral | None | Nothing |
| 2 | Reply language from the script of the latest message | `pipeline.ts`, `prompt.ts`, `system.md:116` | Finding 8 | Low | None | None | Your decision (see open questions) |
| 3 | News mark per clause; split mixed guide sentences | `kb/parse.ts`, guides | Finding 6 | Low–medium | None | None | Nothing |
| 4 | Test set: about 30 conversations, graded by a different model against a checklist, plus a person reading a sample | new `evals/` | Measures everything after this | Medium | None | About $3–4 per run | Your OK on spend |
| 5 | Memory card: stated facts, stage, `told`, open worries; never assume | `memory.ts`, `prompt.ts` | Findings 2, 4, part of 1 | Low–medium | None | Under 1 cent a reply | 4, to measure |
| 6 | Rewrite `system.md` (about 1,500 words: persona, routine, hard rules, 6 examples) and one reminder instead of four | `system.md`, `tools.ts` | Findings 2, 3, 5, 7; naturalness, empathy | Medium | Slightly faster | Slightly lower | 4, 5 |
| 7 | Remove the edit call and most of `leading.ts` once 6 holds on the test set | `answerer.ts`, `leading.ts` | Finding 9; fewer misfires | Low | 9–17 s saved where an edit ran | Lower | 6 passing 4 |
| 8 | Smaller fixed prompt: active country only | `prompt.ts` | Finding 9 | Medium | Faster per step | Lower | 4 |
| 9 | Number check against cited sections, with units | `numbers.ts`, `answerer.ts` | Accuracy | Medium | None | None | Nothing |

Items 1 and 3 cost nothing and can go first. Item 4 should come before items 5–8, so each change is measured instead of judged from one chat.

## 7. Open questions

- Should English questions get English replies? Many users read Bangla better even when they type English letters. This is a product choice for you.
- Is one extra tool step when someone changes country (item 8) worth the speed gain? It needs measuring.
- Should we try Anthropic's `search_result` citation blocks? They aren't confirmed to work through OpenRouter; check before planning on them.
- The Saudi fixes from 17 Dec (costs, police clearance timing, district) are local and only partly tested. Should they be kept, or replaced by items 5–6?
