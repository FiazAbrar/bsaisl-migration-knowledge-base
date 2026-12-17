# How to do one road, start to finish

**Hard rule: no paid API** (OpenRouter or any other) unless the job can't be done without it and Abrar has said yes to that run and its price. Read, sort, check and write yourself.

For the person or agent given one road. The question: if someone like me takes this road, what really happens? Read `SOURCING.md` too; both bind you. Work from this folder. Don't commit. Don't edit any `doc.md`, `LOG.md`, `roads/roads.csv` or `roads/searches.csv`.

1. **Wait for the transcripts** in `roads/<road>/transcripts/` (`.done` appears when all are in). Read every one in full. They are Bangla, made by a machine.
2. **Read our country guide's parts on this work first** (pay, price, rules, who qualifies, what ties you to the employer), so you bring only what is new or what disagrees. Official rules win over a speaker.
3. **Check who is selling:** `python3 scripts/seller_check.py` reads descriptions (hashtag hits are noise). A seller's claim is worded as a seller's. A claim that makes the road look better than it is, from anyone who gains by it, stays out. Someone praising a company that is hiring is selling.
4. **See who is missing** (who failed, came home, wasn't paid; sellers; women; the biggest job name in the counts) and do ONE more round: at most 4 searches with `yt-dlp --flat-playlist --print "%(id)s | %(duration_string)s | %(view_count)s | %(channel)s | %(title)s" "ytsearch12:<Bangla words>"`, then transcribe at most 6 more with `python3 scripts/transcribe.py <road> <ids>`. Cost is fine. No more than that.
5. **Register sources:** `cd ../../global/jobs && python3 register_videos.py`. Log facts with `--at`. Use only the fact prefix you were given.
6. **Write `roads/<road>/`:** `findings.md` (up to 1,000 words: one line per video on who speaks and what it is worth; who is missing; where speakers disagree with each other or the guide), `videos.csv`, `searches.csv` (`words` of any search you ran), `draft.md` (450 to 650 words, ids in place, a `###` heading), and `sums.md` (goes well, goes badly; every input cited; say which are guesses).
7. **Before you finish, reread your own draft against these.** Checkers found every one of them last time:
   - One person quoted many times as if they were many people. Name them once ("the video maker") and keep to it.
   - A yearly cost (the residence card, the work permit) charged once in a sum that runs for years. If it is more than what is left, the debt is never paid.
   - The lowest price ever heard used as the normal good case. Use a recent, ordinary one.
   - Long hours left out beside a wage. Give the hours with the pay.
   - A cost given as a floor used as if it were the whole cost.
   - The newest video contradicting an older one, unnoticed. Sort by date.
   - A hard part left out, so getting help or getting paid looks easy.
   - Advice that is dangerous if followed, such as walking out with no word on the absence report.
   - Our survey figures left out beside a speaker's number.

Final message, under 350 words: the draft's main points, what would surprise someone who lives this, what you are least sure of, and anything in a country guide that looks wrong.
