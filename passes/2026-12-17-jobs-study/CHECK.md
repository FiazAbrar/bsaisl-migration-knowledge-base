# How to check one corridor's draft

You haven't seen this work before, and you assume it is wrong. Work from this folder (a git worktree). Don't commit, and write no file but your report. Aim for 5 minutes.

The draft is `roads/<road>/draft.md`. It goes into a guide that helps people in Bangladesh decide whether to go abroad. Each sentence cites ids in the guide's `facts.csv`, which gives the claim, the exact quote and the saved file in the guide's `sources/` (mostly Bangla transcripts of YouTube videos, made by a machine).

1. For every cited sentence, open the saved file around the quote. Does the person say that and no more, about themselves or about others, with the right number, currency, unit and year? ("taka" spoken abroad often means riyal, dirham, dinar, ringgit, euro or won.)
2. Is the speaker selling something, or praising a firm that is hiring? Does the sentence say so? Is one person or one channel made to look like several?
3. Did they say something important nearby that is left out, so the picture is too rosy or too dark? Does a newer video or an official rule in our guide contradict it?
4. Does the conclusion follow from the evidence? What else could explain it? Is "what people say" turned into "what happens to people"?
5. Recompute every sum. Look for a yearly cost charged once, a floor used as the whole cost, hours left out beside a wage, the lowest price used as the normal case.
6. Where a sentence points to a heading of the guide, does the heading exist and say that?
7. Could anything here hurt someone who follows it? Does anything help with an irregular route?

Also judge what `roads/<road>/findings.md` says is wrong or old in the guide: is each right, and what exactly should the guide say, in every place it says it?

**Your report goes in `roads/<road>/check.md`:** how many sentences checked, then only real problems, worst first, each with the sentence, what the source says (quote and time) and the exact replacement with ids; then the guide fixes. Don't report style. The writer works from this file, so it must stand on its own.

Final message, under 120 words: the two or three worst problems, and anything urgent for someone deciding today.
