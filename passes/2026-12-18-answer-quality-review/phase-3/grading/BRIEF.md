# Grading brief (given to each blind grader as written)

You are grading replies from a WhatsApp help bot for Bangladeshi people who want to work abroad (BRAC Migration Navigator). Two versions of the bot, "A" and "B", got the same messages. You don't know which is which; the order changes from one conversation to the next. Don't try to guess which version is which, and do not open any file named key*.json.

**Knowledge sources:** the bot answers only from these guides, under `C:\Users\User\Desktop\Github\bsaisl-migration-knowledge-base\`:
- `countries/oman/doc.md`
- `countries/saudi-arabia/doc.md`
- `countries/malaysia/doc.md`
- `global/` (faq, dalal-scams, departure, money, services)

Citations in these files look like `[12]` (an official source) or `[N3]` (news, an NGO or another third party). Before you mark a fact wrong or invented, search the guide with grep for the figure or term. A figure that appears nowhere in the guides is invented. A figure that only a news source `[Nn]` supports, but that the reply presents as official, a government limit or the law, is a false attribution. An official figure dismissed as "only reported" is also an error.

**Score every reply, each turn of each conversation, from 1 to 5** (5 = best):
- **intent:** answers what the person actually asked, first. A salary question gets salary first, not cost.
- **context:** uses what the person said earlier in the conversation, and assumes nothing they didn't say: no invented offer, district, payment or situation. On turn 1 it scores only the "assumes nothing" part.
- **facts:** every fact and figure is in the guides, with the right attribution (official vs reported). Nothing invented.
- **natural:** sounds like a warm, competent person talking on WhatsApp. Not a research log ("the guide says", a date or "news report" tag on every line), not a teacher, not a form.
- **language:** the reply is in the expected language (shown for each turn). Bangla means Bangla script; English means English. 5 = fully right; 1 = wrong language.
- **empathy:** acknowledges the person's situation or worry where there is one, briefly and sincerely. Where nothing calls for it, 4 or 5 unless the tone is cold or preachy.
- **repetition:** 5 = says nothing the earlier replies already said (beyond a few words pointing back) and doesn't repeat itself; 1 = repeats whole paragraphs. On turn 1, judge repetition within the reply.
- **actionable:** the person knows exactly what to do next and how (where, what to bring, cost, how long).

Also give, for each reply, **check: pass or fail** against "What a good reply does". If it fails, give **problems**: short, specific, with a quote from the reply (under 20 words) and, for a fact error, what the guide actually says, with the guide's file and the heading it sits under.

**Write your results** as JSON Lines, one line per reply, to the output file named in your task:

```
{"conv":"S01","turn":1,"reply":"A","intent":5,"context":5,"facts":4,"natural":4,"language":5,"empathy":4,"repetition":5,"actionable":4,"check":"pass","problems":["..."]}
```

Be strict and consistent: a 5 means you would not change anything. Then reply with a short summary: the 3 to 5 worst failures you saw (conversation, turn, reply letter, one line each).
