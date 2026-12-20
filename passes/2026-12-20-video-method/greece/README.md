# Greece videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/greece/doc.md`, 20 December 2026. No paid API.

- `make_claims.py` and `claims.csv`: 137 claims (the 134 draft rows read against the transcripts about a minute either side, plus 3 split rows: GR0132a, GR0133a, GR0095a). Built by `python3 passes/2026-12-20-video-method/greece/make_claims.py` from the repo root.
- `counts.tsv`: the 2 counts the guide uses. `changed.txt`: doc lines changed or added. `before-after.md`: 5 changes.
- New facts WV0001 to WV0018 in `countries/greece/facts.csv`, all from transcripts already in the guide's `sources/`. `sources/_fetchlog.csv` got a row for yt-iAuO1v9-miY (registered in sources.csv but missing from the log, so facts.py refused it).

## Claims

- 26 people ids across 23 videos. Kinds: own 26, saw 5, heard 60, opinion 40, official 6. Gains: none 76, views 55, sells 6 (Asia Adventure Pvt Ltd, with its own words saved).
- Deshi Bhai On Fire / On Blue Fire: seller-signs.csv flags "offers a visa or job; agency", but the saved words are only page links, so `views`, not `sells`. He names three agencies in a held-back video.
- Held-back videos (route story, misuse of an Indian visa, unchecked pay lists, a wrong "nobody is flown home"): classified, not used in the guide.

## Counts (people, from `tools/video_counts.py`)

- `gr-own`, 4: dbc-stranded-men (one id for the unnamed men), hasan-in-europe, hb-bhanga-strawberry, hb-rajbari-strawberry. Missing: anyone on the farm visa whose job was real; anyone who came home; women; pickers who weren't paid.
- `gr-farm-pay`, 2: hasan-in-europe (olives, EUR 55, 2024) and hb-crew-speaker (strawberries, EUR 35-40, 2025). The crew speaker isn't shown and may be the Rajbari or Bhanga man, so he is left out of `gr-own`; the pay count is 2 either way.

## Changed sentences

About 60 sentences changed or added, 33 lines (`changed.txt`), mostly in What people who went say. Removed, as our own view or advice drawn from one case: "We think most of the rest goes to middlemen"; "We think you would get no receipt ..."; the "What decides it" view; "Compare land and workers ... a bad sign"; "When to pay: before the visa, only the official fees, yourself ... Agree in writing that most of the money waits ... If they refuse, don't go. Never borrow the whole price". Each is replaced by a named person's advice (MrShifat, Golpatwari, the DBC men) or a count. No true fact was removed; seller labels were added (Asia Adventure sells Indian visas and file handling).

Added from notes: the Bhanga man (no card, three years without going home; foreman lends money; no pay for missed days), Hasan's own pay, the foreman's EUR 60 cut and his EUR 60 advice, the crop calendar, Monir's hiring by home district, MrShifat's refund-clause and agency advice, Golpatwari's quota and loan points, the Bappy Eu Vlog loan warning, the DBC men's advice, and detention food on the islands (Prothom Alo).

## Left open

- The two sums in What is left are our own model with our guesses (ticket, room, work days); inputs are now attributed. They aren't people's cases; no visa worker on video gave a full case to replace them.
- The DBC complaint count: our transcript says at least 30, YouTube's captions 23; the guide keeps "more than 20".
- Kinds and labels not checked by a second reader yet.

Fixed after the check (`check.md`, 20 December): Monir's hiring line is an illustration, not his own case (role-play at 0:19, "এইভাবেই লোক কাজ নেয়" at 2:50), so GR0095a is now `opinion` and `gr-own` is 4. Hasan's crop calendar now runs to October, with his point that twelve months' work is possible (WV0019, WV0020; label "No one crop lasts all year"). The strawberry pay is set against the minimum from April 2026, dated after he spoke; "about EUR 36 for seven hours" is gone. The crew speaker is no longer "filmed at work". Fixed too: the intro's list of who else speaks, the EUR 5 comparison for sewing shops, the room and kettles, Sabbaz "and asks" and "nobody fined", the detention line (nine people, "some", no "often", no guessed island), and the under-1% figure given to Prothom Alo, not the ambassador. Point 3 of Before you pay now rests on the DBC men's advice (WV0016), with a Need to know on reaching last season's workers.
