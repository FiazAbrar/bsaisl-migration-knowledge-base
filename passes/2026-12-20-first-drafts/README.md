# First drafts right (20 Dec 2026)

Aim: a reply to someone finding their way should pass the code checks as first written, so it needn't be written again or edited while the person waits, and can then be shown live on the web like other replies.

Baseline, from the Phase 4 log of 18 Dec (`../2026-12-18-answer-quality-review/phase-4/raw/`, 41 replies): 9 edited by a second call (9 of about 10 replies to people finding their way), 3 written again for leaving out the way, 3 for numbers or for opening nothing.

- `questions.json`: 6 conversations, 10 messages, all from people finding their way; not used in any earlier test.
- `redo-rate.mjs`: counts redos and their reasons from the bot's log ("Reply checked" lines). No model calls.

To run (paid, about $0.40; needs a yes first): start a local web-only copy on port 8011 with its log saved to a file, play `questions.json` with `../2026-12-18-answer-quality-review/phase-4/run.mjs`, then `node redo-rate.mjs <server.log>`.

## Result (run 1, 20 Dec, $0.40, Haiku 5.5; `raw/`)

10 replies, all to people finding their way: 7 redone (7 edited, 1 of them also written again), 3 sent as first written. Before: about 9 of 10 edited, 3 of 41 written again.

Why (a reply can have several): dates, years or news words 6; too long 4; "the guide has nothing on their job" 2; registering not explained 2; orders 2; bullets 1; registering called free 1; the rule for women added 1; the way left out 1. Gone: the police clearance, two questions in one reply.

Not rare, so live text stays off for people starting out.

Seen in the replies:
- B4 t2, "shob eksathe bolen, khoroch shoho", was taken as someone starting, and the reply opens with "first do this: register on OEP" before any cost, and never gives the agency's charge. Cause, fixed the same day without a model call: the money word "khoroch" stopped "everything at once" from counting as a request, and the list already given wasn't found because saved lists are numbered, not "•". Not yet replayed through the model.
- B2 t2 came out of the edit at 191 words with broken Bangla ("সেখানে থেকে যান", "চাপে নিতে পারেন"): four changes in one edit.
- B1 t2 still has a count of people and a date after the edit.

The log kept only the first 48 letters of each change, so it doesn't show which sentences of the first drafts were caught; it now keeps 400.

## Result (run 2, 20 Dec, $0.31, same 10 messages, after the "everything at once" fix; `raw2/`)

10 replies: 8 edited, none written again, 2 sent as first written. No better than run 1 (7 of 10): telling the model what is checked does not get its first drafts through.

The log now shows the sentences caught. Dates and news words (4 replies) were the model's own doing, not a strict check: "9 নভেম্বর 2026-এর তথ্য অনুযায়ী … খোলা", "বন্ধ বলে খবরে এসেছে", "নভেম্বরের তথ্য অনুযায়ী", "তথ্য 18 ডিসেম্বর 2026 পর্যন্ত যাচাই করা", "2020 সালের 1,65,000 টাকা". The prompt asks for exactly these everywhere else (news said as reported, an "as of" date as তথ্য অনুযায়ী) and forbids them only for someone starting out; the model follows the general rule. Too long: 3; orders: 2; one each for two questions, the rule for women, the police clearance, a list given twice, a price.

Seen in the replies:
- B4 t2 ("shob eksathe bolen, khoroch shoho") is now taken as a request: no list again, the order, their own costs and the agency's charge. It took 47.7 s and says "গাইডে তা লেখা নেই" twice.
- B3 t1, asked in English, came out of the edit in Bangla, 166 words, with a raw "**উৎস:**" line: the editor changed the language. The change it was given has a Bangla word in it ("এখন").
- B2 t2: the edit was asked to add the rule for women and the reply has none; it also keeps a count of people and a date.
- B3 t2: the model is told 130 words, but the check asks for 110 once another change is needed.

## Which edits were needed (both runs, no model calls; `sort-edits.mjs`)

Each redone reply is sorted by its reasons. Needed: a reason whose miss could cost the person money, a step or the whole way (prices to a beginner, the way or registering left out, registering called free, a police clearance too early, a rule for women, the agency's charge, a missing paper, a list given twice). Cosmetic: wording, length or form (a date or news word, too long, orders, two questions, bullets, "the guide has nothing").

20 replies: 5 sent as written, 6 edits needed, 9 cosmetic only. So 9 of the 15 edits (60%) only polished a reply that was usable as written.

Limits: the sort is by the reason code fired, not by reading each first draft, and run 1's log kept only the start of each reason. "A date or news word" is counted cosmetic, but one such edit (B1 t2) left a count of people and a date in anyway. In one needed edit (run 2, Kuwait) the rule for women was asked for and not added.
