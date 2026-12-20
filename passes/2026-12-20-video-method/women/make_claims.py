"""Build claims.csv for the women guide's video facts (classified by hand below). Run from the repo root."""
import csv, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
G = os.path.join(ROOT, "global", "women")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "claims.csv")
facts = {r["id"]: r for r in csv.DictReader(open(os.path.join(G, "facts.csv"), encoding="utf-8"))}
srcs = {r["name"]: r for r in csv.DictReader(open(os.path.join(G, "sources.csv"), encoding="utf-8"))}

# person ids reuse the Saudi pass ids where it counted the same woman (sa-house-women), else jobs ids.
ARJU = ("sS7S2WicXN8-4191", "Arju, house worker ten years with one Saudi family, own channel Probashi Meye Arju")
SHOPNA = ("t9igwvTWi4s-b6a8", "Shopna, house worker caring for her kafil's elderly parents in Saudi Arabia, own channel Angel shopna")
SANJ = ("fTCUZNQFCOY-3c50", "Sanjida, house worker for a teacher in Saudi Arabia, own channel Sanjida vlog sorna")
SHAM = ("KN7epg4Twbo-shamina", "Shamina, back from eight months in a Saudi house (Probash Barta Channel)")
PBC2 = ("KN7epg4Twbo-second-woman", "Second woman back from a Saudi house (Probash Barta Channel)")
PA = ("aFAgEyfTK4Q-aa9a", "Woman back from 11 months in a Saudi house (Prothom Alo)")
LIKEE = ("OU1k6cSuTZM-aa9a", "Woman back from Saudi house work, eight months pregnant (Channel Satkahon)")
NAJMA = ("hgxh0iEpOKk-9886", "Najma, went to a Saudi house in 2013 (Deshe-Probashe)")
JAM = ("jamuna-2021-saudi-mother", "Woman back from a Saudi house with a baby born in jail (Jamuna TV)")
FAIS = ("faisal-vlog-101-presenter", "Faisal, Bangladeshi in Saudi Arabia who runs FAISAL VLOG 101 and says he does all kinds of Saudi work")
HT = ("hello-tourist-jordan", "Man who runs Hello Tourist, Bangladeshi in Jordan who sews outside the factories")
NAR = ("narail-woman-jordan", "Sewing worker from Narail, one year in a Jordan garment factory (Somota Global Vlogs)")
OKR = ("okup-returnee-jordan-rickshaw", "Woman back from a Jordan house, nine months' pay kept, bought a rickshaw (OKUP film)")
OKD = ("okup-returnee", "Woman back from abroad, beaten and jailed, bought ducks (OKUP film)")
OKC = ("okup-returnee-cow", "Woman back from house work, made to do three houses' work instead of one (OKUP film)")
OKL = ("okup-returnee-lebanon", "Woman who went to Lebanon at 13, later Saudi Arabia, now keeps a shop (OKUP film)")
PAT = ("patharghata-woman-jordan", "Woman back from four years in a Jordan garment factory (Patharghata News)")
GL = ("gaatw-lebanon-returnee-2012", "Woman back from a Lebanese house, sold her house to go (GAATW, 2012)")
OM = ("probashtime-oman-woman-2020", "House worker in Oman, lost in the street (Probash Time, live call 2020)")
SH = ("shariful-hasan-brac", "Shariful Hasan, head of BRAC's migration programme")
G1 = ("gaatw-2012-woman-1", "Woman back from a house of 17 people in Lebanon (I Am a Migrant, GAATW)")
G2 = ("gaatw-2012-woman-2", "Woman back from a house in Muscat, Oman (I Am a Migrant, GAATW)")
G3 = ("gaatw-2012-woman-3", "Woman back from abroad who built a house (I Am a Migrant, GAATW)")

V, S, C = "views", "sells", "contact"
FAIS_EV = "[6:11] \"আমি সৌদি আরবের সব কাজ করে থাকি। আমার স্ক্রিনে নাম্বারে যোগাযোগ করবেন\" (I do all kinds of Saudi work; contact the number on screen)"
VIBE_EV = "[0:13] \"আমি আছি হাবিবুর রহমান, মক্কা মদিনা ট্রাভেলস থেকে। আমাদের সাথে যোগাযোগ করার জন্য স্ক্রিনে দেওয়া ফোন নাম্বারে ফোন করুন\" (Habibur Rahman of Makka Madina Travels; call the number on screen)"
SH_EV = "[48:12] asks for the woman's and her family's numbers so BRAC can write for her (invites contact; no fee)"

# fact: (person tuple, kind, gain, when, note, counts, seller_evidence)
K = {
 "WM0001": (ARJU, "own", V, "about 2016-2022", "five or six years on a sofa", "wm-women;wm-women-saudi-house", ""),
 "WM0002": (ARJU, "own", V, "by 2026", "", "", ""),
 "WM0003": (ARJU, "own", V, "2026", "says taka for riyal; the extra work is in the madam's flat upstairs", "", ""),
 "WM0004": (ARJU, "own", V, "2026", "", "wm-key", ""),
 "WM0005": (ARJU, "opinion", V, "2026", "a worry about the future", "", ""),
 "WM0006": (ARJU, "own", V, "2026", "", "", ""),
 "WM0007": (ARJU, "own", V, "2026", "", "", ""),
 "WM0008": (ARJU, "own", V, "2026", "her own practice, [17:55]-[18:28]; split row WM0008b holds her general line", "", ""),
 "WM0298": (ARJU, "own", V, "2026", "", "", ""),
 "WM0299": (ARJU, "saw", V, "during her stay", "the three left the madam's flat upstairs, not Arju's own floor", "", ""),
 "WM0300": (ARJU, "own", V, "2026", "", "", ""),
 "WV0001": (ARJU, "own", V, "during her stay", "", "", ""),
 "WV0008": (SHOPNA, "own", V, "2023", "", "", ""),
 "WM0009": (SHOPNA, "own", V, "before August 2023", "says taka; context riyal", "", ""),
 "WV0003": (SHOPNA, "own", V, "before August 2023", "", "", ""),
 "WM0010": (SHOPNA, "own", V, "her first months, before August 2023", "", "wm-women;wm-women-saudi-house;wm-more-houses", ""),
 "WM0011": (SHOPNA, "own", V, "before August 2023", "", "wm-more-houses-stopped", ""),
 "WM0012": (SHOPNA, "own", V, "2023", "she credits her own work and manner (opinion at [2:32])", "", ""),
 "WM0013": (("9TbzGwcI9ko-sabina", "Sabina, at a training centre going back to Saudi Arabia (BBC Bangla)"), "own", "none", "two stays before 2019", "", "wm-women;wm-women-saudi-house", ""),
 "WM0014": (("9TbzGwcI9ko-trainee-mother", "Mother at a training centre about to go to Saudi Arabia (BBC Bangla)"), "own", "none", "2019", "her own reason for going; split row WM0014b holds the line about husbands", "", ""),
 "WM0015": (("9TbzGwcI9ko-trainee-mother", "Mother at a training centre about to go to Saudi Arabia (BBC Bangla)"), "opinion", "none", "2019", "", "", ""),
 "WM0016": (("9TbzGwcI9ko-advocate", "A person who works with women migrants, in BBC Bangla's report (introduced at [2:56] as one of those who work with women workers)"), "opinion", "none", "2019", "speaker not named; doc no longer calls the speaker a trainer", "", ""),
 "WM0192": (("9TbzGwcI9ko-dalia", "Dalia Akter, back from Saudi Arabia disabled (BBC Bangla)"), "own", "none", "before November 2019", "reporter's narration of her case, with her own words at [0:14]", "wm-women;wm-women-saudi-house", ""),
 "WM0205": (("bbc-2019-reporter", "BBC Bangla reporter at a training centre"), "heard", "none", "2019", "general line about the women at the centre", "", ""),
 "WM0017": (("wRJgVjv9Q58-ab03", "Zharna, house worker in Saudi Arabia, own channel Zharna Vlogs"), "own", V, "before 2022", "not cited in the doc", "", ""),
 "WM0018": (SHAM, "own", "none", "before May 2018", "", "wm-women;wm-women-saudi-house", ""),
 "WM0019": (SHAM, "own", "none", "before May 2018", "", "", ""),
 "WM0020": (SHAM, "own", "none", "before May 2018", "", "", ""),
 "WM0021": (SHAM, "own", "none", "before May 2018", "", "", ""),
 "WM0022": (SHAM, "own", "none", "before May 2018", "", "", ""),
 "WM0195": (SHAM, "own", "none", "before May 2018", "", "", ""),
 "WM0207": (SHAM, "own", "none", "before May 2018", "", "", ""),
 "WM0023": (PBC2, "own", "none", "before May 2018", "the broker (dalal) said it", "wm-women;wm-women-saudi-house", ""),
 "WM0024": (PBC2, "own", "none", "before May 2018", "", "", ""),
 "WM0025": (LIKEE, "own", "none", "2019-2023", "went 2019 ([0:57])", "wm-women;wm-women-saudi-house", ""),
 "WM0026": (LIKEE, "own", "none", "2023", "", "", ""),
 "WV0007": (LIKEE, "own", "none", "2023", "", "", ""),
 "WM0027": (LIKEE, "heard", "none", "2023", "what people told her; her own choice not to go to the embassy rests on it", "", ""),
 "WM0028": (LIKEE, "own", "none", "2023", "", "", ""),
 "WM0029": (LIKEE, "opinion", "none", "2023", "", "", ""),
 "WM0030": (SANJ, "own", V, "2024", "not cited in the doc", "", ""),
 "WM0031": (SANJ, "own", V, "2024", "", "wm-women;wm-women-saudi-house", ""),
 "WM0032": (SANJ, "opinion", V, "2024", "", "", ""),
 "WM0033": (PA, "own", "none", "2018", "", "wm-women;wm-women-saudi-house", ""),
 "WM0034": (PA, "own", "none", "2018", "", "", ""),
 "WM0193": (PA, "own", "none", "2018", "", "", ""),
 "WV0009": (FAIS, "own", S, "", "seller evidence: his own offer", "", FAIS_EV),
 "WM0035": (FAIS, "opinion", S, "", "advice to women who phone him", "", FAIS_EV),
 "WM0293": (FAIS, "heard", S, "", "a claim about the police, no source", "", FAIS_EV),
 "WM0294": (FAIS, "opinion", S, "", "", "", FAIS_EV),
 "WM0295": (FAIS, "heard", S, "about April 2025", "a woman told him by phone", "", FAIS_EV),
 "WM0036": (("vibe-international-travels-presenter", "Habibur Rahman of Makka Madina Travels, on the channel VIBE INTERNATIONAL TRAVELS"), "opinion", S, "", "a seller's own offer", "", VIBE_EV),
 "WM0037": (("vibe-international-travels-presenter", "Habibur Rahman of Makka Madina Travels, on the channel VIBE INTERNATIONAL TRAVELS"), "heard", S, "", "a seller's general line about middlemen", "", VIBE_EV),
 "WM0038": (NAR, "own", "none", "2023-2024", "Ashulia pay at [1:05]", "wm-women", ""),
 "WM0039": (NAR, "own", "none", "2024", "", "", ""),
 "WM0040": (NAR, "own", "none", "2024", "", "", ""),
 "WM0041": (NAR, "own", "none", "2024", "", "", ""),
 "WM0042": (NAR, "own", "none", "2023-2024", "", "", ""),
 "WM0310": (("somota-global-vlogs-host", "Man who runs Somota Global Vlogs, in Jordan"), "opinion", V, "", "no paid offer seen in this video", "", ""),
 "WM0043": (HT, "heard", V, "2026", "general line; he says he talked with many workers", "", ""),
 "WM0044": (HT, "opinion", V, "2026", "a rule as he states it; Jordan guide has the official rule", "", ""),
 "WM0045": (HT, "opinion", V, "2026", "", "", ""),
 "WM0178": (HT, "saw", V, "2023", "what he sees in the factories", "", ""),
 "WM0179": (HT, "saw", V, "2023", "JD 50 said as taka; the visa line is his view of a rule, kept as his words plus a Need to know", "", ""),
 "WM0046": (("rv-woman-firemount-2019", "Sewing operator back from Firemount Textiles, Mauritius (Reporter Voice BD)"), "own", "none", "about 2019-2022", "her allegation; no company answer", "wm-women", ""),
 "WM0047": (("rv-woman-firemount-2019", "Sewing operator back from Firemount Textiles, Mauritius (Reporter Voice BD)"), "saw", "none", "about 2019-2022", "what she says was done to women there", "", ""),
 "WM0183": (("rv-woman-firemount-2019", "Sewing operator back from Firemount Textiles, Mauritius (Reporter Voice BD)"), "own", "none", "about 2019", "reporter's narration", "", ""),
 "WV0005": (("rv-woman-firemount-2019", "Sewing operator back from Firemount Textiles, Mauritius (Reporter Voice BD)"), "own", "none", "about 2019", "reporter's narration", "", ""),
 "WM0048": (OKR, "own", "none", "before 2022", "", "wm-women", ""),
 "WM0050": (OKR, "own", "none", "2022", "", "", ""),
 "WM0308": (OKR, "own", "none", "2022", "", "", ""),
 "WM0049": (OKD, "own", "none", "2022", "", "wm-women", ""),
 "WV0004": (OKD, "own", "none", "2022", "", "", ""),
 "WM0051": (OKL, "own", "none", "2022", "", "", ""),
 "WM0054": (OKL, "opinion", "none", "2022", "advice", "", ""),
 "WM0055": (OKL, "own", "none", "years before 2022", "went to Lebanon at 13, 17 years there, then Saudi Arabia with 22-hour days", "wm-women;wm-women-saudi-house", ""),
 "WM0052": (OKC, "own", "none", "2022", "the ear treatment and training are hers; the old claim 'training helped as much as the money' was not said", "", ""),
 "WM0053": (OKC, "own", "none", "before 2022", "country not said", "wm-women;wm-more-houses", ""),
 "WM0056": (("okup-volunteer-3ComQdTgaV0", "OKUP volunteer in a village (OKUP film)"), "opinion", "none", "2022", "not cited in the doc", "", ""),
 "WM0057": (("3ComQdTgaV0-stayed-woman", "Woman who chose not to go after OKUP's training (OKUP film)"), "own", "none", "2022", "did not go abroad, so not in wm-women", "", ""),
 "WM0058": (PAT, "own", "none", "before April 2020", "", "wm-women", ""),
 "WM0059": (PAT, "own", "none", "2020", "", "", ""),
 "WM0060": (PAT, "own", "none", "before 2020", "not cited in the doc", "", ""),
 "WM0061": (GL, "own", "none", "before 2012", "", "wm-women", ""),
 "WM0070": (GL, "own", "none", "2012", "", "", ""),
 "WM0296": (GL, "own", "none", "before 2012", "", "", ""),
 "WM0062": (("monisha-hongkong", "Monisha, four years in house work in Hong Kong (Love Guru Studio)"), "own", V, "2021-2025", "storyteller's channel", "wm-women", ""),
 "WM0063": (OM, "own", "none", "2020", "", "wm-women", ""),
 "WM0064": (OM, "own", "none", "2020", "", "", ""),
 "WM0206": (OM, "own", "none", "2020", "", "", ""),
 "WM0302": (OM, "own", "none", "2020", "", "", ""),
 "WM0065": (SH, "opinion", C, "2020", "general line", "", SH_EV),
 "WM0066": (SH, "heard", C, "2020", "general line", "", SH_EV),
 "WM0067": (SH, "own", C, "2020", "what his own programme does", "", SH_EV),
 "WM0068": (("nasir-uddin-researcher", "Major Nasir Uddin Ahmed (retired), researcher on migration (Probash Time)"), "opinion", "none", "2020", "", "", ""),
 "WM0069": (("dt-jordan-returnee-2018", "Woman back from a Jordan house (Dhaka Tribune)"), "own", "none", "before June 2018", "", "wm-women", ""),
 "WM0165": (NAJMA, "own", "none", "2013", "", "wm-women;wm-women-saudi-house", ""),
 "WM0166": (NAJMA, "own", "none", "2013", "", "", ""),
 "WM0167": (NAJMA, "own", "none", "2013", "not cited in the doc", "", ""),
 "WM0168": (NAJMA, "own", "none", "after 2013, told 2026", "", "", ""),
 "WM0169": (G2, "own", "none", "before 2012", "several women give reasons; the debt quote is hers; not cited", "", ""),
 "WM0173": (G2, "own", "none", "before 2012", "", "wm-women", ""),
 "WM0170": (G1, "own", "none", "before 2012", "", "wm-women", ""),
 "WM0171": (G1, "own", "none", "before 2012", "", "", ""),
 "WV0002": (G1, "own", "none", "before 2012", "", "wm-more-houses", ""),
 "WM0172": (G1, "own", "none", "before 2012", "speaker not shown; pay in dollars fits her Lebanese house, so filed under woman-1", "", ""),
 "WM0309": (G1, "own", "none", "before 2012", "same as WM0172", "", ""),
 "WM0174": (G1, "own", "none", "before 2012", "jobs pass files the words under woman-1", "", ""),
 "WM0175": (G1, "opinion", "none", "2012", "", "", ""),
 "WM0176": (G3, "own", "none", "before 2012", "", "wm-women", ""),
 "WM0177": (("sadia-dubai", "Sadia, learning support assistant in a Dubai school, own channel"), "own", V, "2024", "", "wm-women", ""),
 "WM0180": (("gaatw-2012-woman-airport", "Woman back after three months' work and three in custody (GAATW, Chapter 2)"), "own", "none", "before 2012", "", "wm-women", ""),
 "WM0181": (("gaatw-2012-ch2-women", "Several returned women answering together (GAATW, Chapter 2)"), "own", "none", "before 2012", "a group answer, not one person; not counted", "", ""),
 "WM0182": (("dbd-news-presenter", "Presenter of DBD News Bangla"), "heard", V, "2026", "names no source; not cited", "", ""),
 "WM0185": (JAM, "own", "none", "about 2019-2021", "reporter's narration and her words", "wm-women;wm-women-saudi-house", ""),
 "WM0198": (JAM, "own", "none", "about 2020", "", "", ""),
 "WV0006": (JAM, "own", "none", "about 2019", "", "", ""),
 "WM0186": (("brac-spokesperson-jamuna", "BRAC spokesperson in Jamuna TV's report"), "own", "none", "2021", "BRAC on its own service", "", ""),
 "WM0187": (("al-b-international-rep", "Person from the agency Al B International (Jamuna TV)"), "opinion", "none", "2021", "a denial", "", ""),
 "WM0188": (("jharna-moslim-qatar", "Jharna, house worker in Qatar, own channel JHARNA MOSLIM VLOG"), "own", V, "2024", "not cited in the doc", "", ""),
 "WM0189": (("jharna-moslim-qatar", "Jharna, house worker in Qatar, own channel JHARNA MOSLIM VLOG"), "opinion", V, "2024", "not cited in the doc", "", ""),
 "WM0194": (("rehana-dubai", "Rehana, house worker in Dubai, own channel Rehanas Lifestyles & vlogs"), "own", V, "2023", "", "wm-women", ""),
 "WM0301": (("rehana-dubai", "Rehana, house worker in Dubai, own channel Rehanas Lifestyles & vlogs"), "own", V, "2023", "her video's title", "", ""),
 "WM0285": (("explore-with-akash-presenter", "Man who runs Explore With Akash, filming at Keraniganj TTC"), "heard", V, "July 2026", "a fee read at one centre; the doc gives it as what was asked there, not as the fee", "", ""),
}
EXTRA = {
 "WM0008b": ("WM0008", ARJU, "opinion", V, "2026", "her general line: with Arabs you can't work with your mouth shut", "", ""),
 "WM0014b": ("WM0014", ("9TbzGwcI9ko-trainee-mother", "Mother at a training centre about to go to Saudi Arabia (BBC Bangla)"), "opinion", "none", "2019", "heard of the abuse; 'don't our husbands beat us too?'", "", ""),
}
cols = ["claim_id", "fact", "video", "channel", "date", "person", "who", "kind", "gain", "seller_evidence", "when",
        "claim", "quote", "second", "note", "counts"]
rows = []
def row(cid, fid, p, kind, gain, when, note, counts, ev):
    f = facts[fid]; name = f["saved_file"].rsplit(".", 1)[0]; s = srcs.get(name, {})
    vid = name[3:]; sec = re.search(r"t=(\d+)", f["url"]); sec = int(sec.group(1)) if sec else 0
    rows.append({"claim_id": cid, "fact": fid, "video": vid, "channel": s.get("publisher", "").replace(" (YouTube)", ""),
                 "date": f["page_date"], "person": p[0], "who": p[1], "kind": kind, "gain": gain, "seller_evidence": ev,
                 "when": when, "claim": f["claim"], "quote": f["quote"], "second": f"{sec//60}:{sec%60:02d}",
                 "note": note, "counts": counts})
yt = [i for i, f in facts.items() if f["saved_file"].startswith("yt-")]
missing = [i for i in yt if i not in K]
assert not missing, missing
for i in sorted(yt):
    p, kind, gain, when, note, counts, ev = K[i]
    row(i, i, p, kind, gain, when, note, counts, ev)
for cid, (fid, p, kind, gain, when, note, counts, ev) in EXTRA.items():
    row(cid, fid, p, kind, gain, when, note, counts, ev)
rows.sort(key=lambda r: r["claim_id"])
with open(OUT, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=cols); w.writeheader(); w.writerows(rows)
print(len(rows), "claims")
