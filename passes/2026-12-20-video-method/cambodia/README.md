# Cambodia videos: weighing what people say

The method in `METHOD-videos.md` applied to `countries/cambodia/doc.md`, 20 December 2026. No paid API.

- `claims-draft.csv` (76 rows: 30 video facts, 23 of them cited, and 46 second-reading notes) -> `make_claims.py` -> `claims.csv` (80 claims: 4 rows split where a speaker mixed his own case with something he was told). Every row was read against its transcript; seconds and quotes were corrected where they didn't match (the Probash24 rows had seconds past the video's end).
- 24 facts brought in (VY0001 to VY0024), with three transcripts copied into the guide's `sources/` and registered: `yt-L52Ey_9tH5E` (Eagle TV), `yt-BZJTe5o0xww` (Jamuna TV), `yt-AcK3R8h_-VY` (Probash24).
- `counts.tsv`: 8 counts, all passing `tools/video_counts.py`. `changed.tsv`: 49 changed or new sentences (7 with a count). `before-after.md`: the 5 most telling changes.

## First-hand people counted

17 person ids in claims.csv; 11 people counted (`kh-people`; 12 before pass 2, which refiled the brother on the phone to Taalash as `heard`, since he was in Bangladesh). The Daily Star's unnamed men of 2022 are one id, and the three Rajbari and Bogura men in Taalash one id, because the films don't show which of them speaks (as Independent TV's returnees in the Saudi pass). Tofayel Ahmed on Jamuna TV and Probash24 is one id. The man on Jamuna TV's 3 September film is the same as the speaker in its airport report that day (same words on the seven arrested), one id.

| Road | People | Who is missing |
|---|---|---|
| Scam compounds | 5 held (2 said they were given typing first; 3 told their price: USD 5,000 a head, 3,200, 20,000) | anyone who went in 2026 through BMET clearance and came home without being held |
| Sent home or never placed | Mamun (23 days), the Rajbari and Bogura men (a brother sent back at the airport is told only second-hand, by phone) | the employers named on their clearances |
| Ordinary job | 1 (Nur Hossain, Tk 25,000 a month instead of Tk 60,000, eating house closed) | anyone paid the promised pay; anyone on a BMET letter's construction job |
| Family telling it | 2 (Sohag Molla's family, a father) | |
| Paid to go | 6 of the 11, Tk 4.5 lakh plus USD 1,000 to Tk 8 lakh | women; anyone who paid only the BMET cap |

## Left open

- No second reader yet. Riskiest calls: K0016 (an airport speaker not shown, left out of counts); news narration of a named person's own case filed as `own` (as the Saudi pass did for Times of Bangladesh), which puts Nur Hossain's Tk 6 lakh, Sohag Molla's family's Tk 8 lakh and the Rajbari men's Tk 4.5 to 5 lakh in the paid count.
- Eagle TV's transcript has a single timestamp (0:00), so its rows carry second 0.
- The Daily Star's Sirajganj man in the guide (N0124, S0023: Pushpita Overseas, Tk 7 lakh, July 2026) is very likely Tofayel too; that is a news article, not a video, so it isn't in claims.csv, and the guide still tells it separately under The Bangladeshi agencies.
- Taalash's allegations against named officials and agency owners (K0050 to K0057) stay out of the guide, as before.
- No seller speaks in these videos. The one seller label is the man who answered Sok Hang Group's number and offered demand letters (K0042, evidence saved).
