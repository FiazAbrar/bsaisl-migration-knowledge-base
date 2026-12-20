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
