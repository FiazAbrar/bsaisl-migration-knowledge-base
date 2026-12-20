# Other destinations: weighing what people say on video

The method of `METHOD-videos.md` (revised 20 December 2026) applied to `global/other-destinations/doc.md`, 20 December 2026. No paid API.

- `make_draft.py`: joins the 518 video-fact citations of the guide (by country) and 716 second-reading notes for its countries (kb-harvest `notes/*.ok.jsonl`) into `claims-draft.csv`, in eight groups (A Portugal; B Russia, Belarus, Mongolia; C Cyprus, Malta; D Western Balkans; E Romania, Bulgaria; F Fiji, Mauritius, Seychelles; G the rest and "In one minute"; H Spain, France). 26 transcripts the notes needed were copied into `sources/` first.
- `BRIEF.md`: the brief each of eight readers followed.
- `classified-<letter>.csv`, merged in `claims.csv`: 1,234 claims, 225 people. Kind: 376 own, 127 saw, 314 heard, 372 opinion, 45 official. Gain: 555 views, 440 none, 121 sells, 13 a seller's customer, 105 contact. Verdicts: 83 right, 15 partly right, 8 wrong, 4 out of date, 12 against the law, 2 against official advice, 149 can't settle, 61 no official fact; the rest had nothing to check.
- `creators-<letter>.csv`, merged in `creators.csv`: one row per person. Few have three checkable claims, so most have no score.
- `sections-<letter>.md` and `splice.py`: each reader's new text, spliced into doc.md by heading. New facts VA to VH (201), all quote-checked by `facts.py`.
- `changes-<letter>.md`: each reader's counts, telling pairs and what they noticed. `before-after.md`: the eight most telling. `doc-before.md`: the old text.

Sentence count (script, doc-before against doc): 472 reworded, 202 added, 40 gone; the ones gone are our own advice or conclusions, or merged into a reworded sentence. Two uncited lines of our own advice were cut by the coordinator (Malta "Ask the company directly…", Portugal "Speak to the owner yourself…"). CQ0150's claim was reworded: the video gives a "suppose" example, not a case.

## Left open

- No second reader has checked the kinds, verdicts and trust labels; a sample check is due before merge.
- RQ0113 says "factory workers"; the speaker may mean seasonal and factory workers (the text now says both).
- The three "Nazmul" channels may be one man; kept as three.
- Wrong against official counts: Time to Travel Bangla (sends workers to Laos) said sending had stopped while 692 were cleared that September; a Probashi kallyan tv presenter said nobody went to Iraq while 68 were cleared in 2024; TecH SaimoN's EUR 960 take-home (law: EUR 818.80); Eurozone Travel Agency 0 of 3 right.
