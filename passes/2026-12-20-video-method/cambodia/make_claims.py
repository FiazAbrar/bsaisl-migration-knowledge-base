"""Build claims.csv for the Cambodia guide from claims-draft.csv, one row per draft row (plus split rows).
Every row was read against its transcript by hand; the choices are written out below. No API is called."""
import csv, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "..")
DOC = os.path.join(ROOT, "countries", "cambodia", "doc.md")
FACTS = os.path.join(ROOT, "countries", "cambodia", "facts.csv")

CH = {"L52Ey_9tH5E": ("Eagle Tv Online", "2026-01-06"), "17eHWSigreE": ("Jamuna TV", "2026-09-03"),
      "BZJTe5o0xww": ("Jamuna TV", "2026-09-03"), "Lan74N8mqxM": ("Jamuna TV", "2026-07-31"),
      "LodUg1qOOCU": ("Kaler Kantho", "2026-05-24"), "AcK3R8h_-VY": ("Probash24", "2026-12-13"),
      "_2mITgAutYQ": ("Shishir Sikto UNCUT", "2026-08-30"), "BGzsYL6SzD4": ("Taalash (Independent TV)", "2026-03-06"),
      "_jJn89636gM": ("The Daily Star", "2023-01-24")}

W = {  # who, per person id
 "kh-jamuna-relatives-man": "Unnamed man who went to Cambodia on 14 December 2025 with his younger sister's husband, through a man from Gazipur; sold to a compound, then held by the broker's men; home by 3 September 2026 (Jamuna TV, also in its airport report of the same day)",
 "tofayel-ahmed-sirajganj": "Tofayel Ahmed, 26, of Sirajganj; went through Puspita Overseas; held in a Sihanoukville scam centre 1 month 27 days; home 14 June 2026 (Jamuna TV July 2026, Probash24 December 2026)",
 "nur-hossain-dhamrai": "Nur Hossain, shopkeeper of Dhamrai, Dhaka; went for a restaurant job; home after about two months, by May 2026 (Kaler Kantho)",
 "kh-jamuna-airport-paid-man": "Unnamed man among the 38 brought home from Cambodia on 3 September 2026, speaking at Dhaka airport (Jamuna TV); says the man he paid was from his own neighbourhood in Gopalganj",
 "kh-jamuna-airport-unclear": "Unnamed returnee at Dhaka airport, 3 September 2026 (Jamuna TV); the transcript doesn't show which of the men speaks",
 "sohag-molla-family": "Family of Sohag Molla, 20, of Shailkupa, Jhenaidah, who went to Cambodia in about May 2025 and died there on 1 January 2026; his mother speaks, with the report's narration (Eagle TV)",
 "eagle-tv-reporter": "Eagle TV reporter's narration, Shailkupa, January 2026",
 "jamuna-tv-reporter": "Jamuna TV reporter's narration, Dhaka airport, 3 September 2026",
 "dailystar-2022-men": "Young men back from Cambodian scam compounds in 2022, unnamed and not told apart in The Daily Star's film (January 2023); filed as one person, so they count once",
 "dailystar-father": "Father of a young man held in Cambodia in 2022, whose agent was a Bangladeshi he names (The Daily Star, January 2023)",
 "taalash-itv": "ITV Taalash investigation narration and the team's own checks (episode 300, March 2026)",
 "taalash-hridoy": "Shafiqul Islam Hridoy, of Dhaka, went for a computer-operator job; sold to a scam centre (Taalash, March 2026; year he went not stated)",
 "taalash-rajbari-bogura-men": "Al Amin and Zahid Sheikh of Rajbari and Sanowar of Bogura, filed as one because the film doesn't show which speaks (Taalash, March 2026; went 2025)",
 "taalash-canada-man": "Unnamed man promised Canada, held nine months in Cambodia (Taalash, March 2026)",
 "taalash-mamun-pirojpur": "Mamun of Pirojpur, went through Al Jamir Overseas, sent home after 23 days (Taalash, March 2026)",
 "taalash-brother-of-24": "Brother of one of 24 workers sent on Sok Hang Group papers after BMET's 27 August (2025) approval, on the phone to Taalash",
 "sohag-howlader-pattaya": "Sohag Howlader, owner of Nurjahan Pattaya Restaurant and Guest House, about 20 years in Pattaya, Thailand",
}

# claim_id: (person, kind, gain, when, road, topic, doubt, note, counts[, new second, new quote, new claim])
S = {
 "K0001": ("sohag-molla-family", "own", "none", "2025", "scam", "cost", "Figure from the report's narration of the family's account", "Family spent Tk 8 lakh, borrowed; the broker promised Tk 1.5 lakh a month and took Tk 5-8 lakh from families (narration). Brought in as VY0013", "kh-people;kh-relative;kh-paid"),
 "K0002": ("sohag-molla-family", "heard", "none", "2025", "scam", "abuse", "Mother repeats what she was told", "Locked in a dark room, not fed 10-15 days: she was told this", ""),
 "K0003": ("eagle-tv-reporter", "heard", "views", "2025-2026", "scam", "abuse", "Narration; the cousin's own words are not in the transcript", "Cousin Ibrahim went on the same flight and came home two days before the report, badly tortured", ""),
 "K0004": ("kh-jamuna-relatives-man", "own", "none", "December 2025", "scam", "recruitment", "", "", "kh-people;kh-own-story"),
 "K0005": ("kh-jamuna-relatives-man", "own", "none", "January 2026", "scam", "passport", "", "", ""),
 "K0006": ("kh-jamuna-relatives-man", "own", "none", "2026", "scam", "getting out", "", "", ""),
 "K0007": ("kh-jamuna-relatives-man", "own", "none", "2026", "scam", "getting out", "", "", ""),
 "K0008": ("kh-jamuna-relatives-man", "own", "none", "2026", "scam", "getting out", "", "", ""),
 "K0009": ("kh-jamuna-relatives-man", "heard", "none", "5 August 2026", "scam", "arrest", "He was held in the house; the two-year sentences are what he says", "", ""),
 "K0010": ("kh-jamuna-relatives-man", "own", "none", "December 2025", "scam", "recruitment", "", "", "kh-typing"),
 "K0011": ("kh-jamuna-relatives-man", "own", "none", "early January 2026", "scam", "getting out", "Date worked out from his dates (left 14 December 2025, about 15 days in the compound)", "", "kh-scam"),
 "K0012": ("kh-jamuna-relatives-man", "own", "none", "December 2025", "scam", "work inside", "", "Compound run by Chinese bosses; many Bangladeshi, Pakistani and Indian workers", "kh-scam"),
 "K0013": ("kh-jamuna-relatives-man", "own", "none", "December 2025", "scam", "sold", "The compound's word; the broker denied it", "Brought in as VY0011", "kh-price"),
 "K0014": ("kh-jamuna-relatives-man", "own", "none", "2026", "scam", "going home", "Account cut off before the end", "Brought in as VY0012", ""),
 "K0015": ("kh-jamuna-airport-paid-man", "own", "none", "2026", "scam", "cost", "", "Brought in as VY0009, VY0010", "kh-people;kh-own-story;kh-paid"),
 "K0016": ("kh-jamuna-airport-unclear", "own", "none", "2026", "scam", "abuse", "Speaker not shown; may be the paid man or the relatives' man, so not counted", "", ""),
 "K0017": ("jamuna-tv-reporter", "heard", "views", "2025-2026", "scam", "numbers", "News figure, source not given", "", ""),
 "K0018": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "departure", "", "", "kh-people;kh-own-story"),
 "K0019": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "sold", "", "", "kh-scam"),
 "K0020": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "agency", "His account of the agency owner's words; the agency is not heard", "", ""),
 "K0021": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "cost", "His accusation against Puspita Overseas, not tested. Tk 7 lakh here; Tk 7.7 lakh on Probash24 (K0031)", "Brought in as VY0001", "kh-paid"),
 "K0022": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "visa", "", "Brought in as VY0002", ""),
 "K0023": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "recruitment", "", "Brought in as VY0003", "kh-typing"),
 "K0024": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "work inside", "", "", ""),
 "K0025": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "work inside", "", "", ""),
 "K0026": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "who handles", "", "", ""),
 "K0027": ("nur-hossain-dhamrai", "own", "none", "2026", "ordinary job", "cost", "Tk 6 lakh is in the report's narration of his case", "", "kh-people;kh-own-story;kh-paid;kh-ordinary-job"),
 "K0028": ("nur-hossain-dhamrai", "own", "none", "2026", "ordinary job", "pay", "", "", ""),
 "K0029": ("nur-hossain-dhamrai", "own", "none", "2026", "ordinary job", "debt", "", "", ""),
 "K0030": ("nur-hossain-dhamrai", "own", "none", "2026", "ordinary job", "debt", "", "Brought in as VY0024", ""),
 "K0031": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "cost", "Same man as on Jamuna TV (Lan74N8mqxM): Sirajganj, Saudi wish, friend, two men, 1 month 27 days. Tk 7.7 lakh here, Tk 7 lakh there", "Brought in as VY0004", "", "1:42"),
 "K0032": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "recruitment", "", "", "", "2:30"),
 "K0033": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "work inside", "", "", "", "3:12"),
 "K0034": ("tofayel-ahmed-sirajganj", "saw", "none", "2026", "scam", "work inside", "", "", "", "3:31"),
 "K0035": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "abuse", "", "Brought in as VY0005", "", "2:49"),
 "K0036": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "getting out", "", "Brought in as VY0006", "", "4:04"),
 "K0037": ("tofayel-ahmed-sirajganj", "own", "none", "2026", "scam", "getting out", "", "Brought in as VY0007", "", "5:00"),
 "K0038": ("sohag-howlader-pattaya", "heard", "none", "2026", "irregular", "airport", "Not his own case; no count; 'maximum' is his word", "", ""),
 "K0039": ("taalash-itv", "official", "views", "2025", "scam", "employer", "From the clearance papers as the programme reads them", "", ""),
 "K0040": ("taalash-itv", "heard", "views", "2025", "scam", "employer", "The victims' word as narrated; the companies were not heard", "", ""),
 "K0041": ("taalash-itv", "saw", "views", "2025-2026", "scam", "employer", "The team's own map search", "", ""),
 "K0042": ("taalash-itv", "saw", "views", "2025-2026", "scam", "demand letter", "The team's own test call", "The man who answered is a seller of demand letters", ""),
 "K0043": ("taalash-mamun-pirojpur", "own", "none", "2025", "scam", "sent home", "", "", "kh-people;kh-own-story;kh-paid"),
 "K0044": ("taalash-itv", "heard", "views", "2025", "scam", "sent home", "Narration; the forced video statement is shown", "", ""),
 "K0045": ("taalash-rajbari-bogura-men", "own", "none", "2025", "scam", "cost", "Narration of their case; three men under one id", "", "kh-people;kh-own-story;kh-paid"),
 "K0046": ("taalash-rajbari-bogura-men", "opinion", "none", "2025", "scam", "work", "Sweeping line", "", ""),
 "K0047": ("taalash-hridoy", "own", "none", "", "scam", "visa", "Narration over his account; year not stated", "", ""),
 "K0048": ("taalash-hridoy", "own", "none", "", "scam", "sold", "Names as the programme gives them", "Brought in as VY0016, VY0017", "kh-people;kh-own-story;kh-scam;kh-price"),
 "K0049": ("taalash-canada-man", "own", "none", "", "scam", "sold", "'গান হারিয়ে ফেলি' read as hearing (কান) lost; garbled word. Nine months is the narration's", "Brought in as VY0018", "kh-people;kh-own-story;kh-scam;kh-price"),
 "K0050": ("taalash-itv", "heard", "views", "", "scam", "middlemen", "Investigation's allegation", "", ""),
 "K0051": ("taalash-itv", "saw", "views", "", "scam", "advert", "Advert shown on screen; link to the broker is the programme's", "", ""),
 "K0052": ("taalash-itv", "heard", "views", "", "scam", "agency", "Investigation; Masud Mia admits on the phone that the man was sold on", "", ""),
 "K0053": ("taalash-itv", "opinion", "views", "", "scam", "airport", "Programme's general line", "", ""),
 "K0054": ("taalash-itv", "heard", "views", "2025", "scam", "embassy", "Investigation's allegation; he did not answer", "", ""),
 "K0055": ("taalash-itv", "heard", "views", "2025", "scam", "numbers", "Data as reported by the programme, not shown", "", ""),
 "K0056": ("taalash-itv", "heard", "views", "2025", "scam", "agency", "Investigation's allegation; some owners blame a syndicate", "", ""),
 "K0057": ("taalash-itv", "saw", "views", "2025", "scam", "agency", "Filmed confrontation", "", ""),
 "K0058": ("taalash-brother-of-24", "saw", "none", "2025", "scam", "sent home", "Others finding scam work is what he was told", "Brought in as VY0020", "kh-people;kh-relative"),
 "K0059": ("dailystar-2022-men", "own", "none", "2022", "scam", "getting out", "", "The man named him Jewel Rana", ""),
 "K0060": ("dailystar-2022-men", "own", "none", "2022", "scam", "getting out", "", "", ""),
 "K0061": ("dailystar-father", "own", "none", "11 August 2022", "scam", "family", "", "", "kh-people;kh-relative"),
 "K0062": ("dailystar-2022-men", "own", "none", "2022", "scam", "embassy", "", "", ""),
 "K0063": ("dailystar-2022-men", "own", "none", "2022", "scam", "embassy", "", "", ""),
 "K0064": ("dailystar-2022-men", "own", "none", "2022", "scam", "embassy", "'We' of the held men", "", ""),
 "K0065": ("dailystar-2022-men", "own", "none", "2022", "scam", "embassy", "His word only; he offered money first (VY0022)", "", ""),
 "K0066": ("dailystar-2022-men", "heard", "none", "2022", "scam", "papers", "What his mother was told", "", ""),
 "K0067": ("dailystar-2022-men", "own", "none", "2022", "scam", "work inside", "", "Brought in as VY0023", "kh-people;kh-own-story;kh-scam"),
 "K0068": ("dailystar-2022-men", "own", "none", "2022", "scam", "work inside", "", "", ""),
 "K0069": ("dailystar-2022-men", "heard", "none", "2022", "scam", "middlemen", "How the network works, as he understood it inside", "", ""),
 "K0070": ("dailystar-2022-men", "heard", "none", "2022", "scam", "recruitment", "The brokers' offer as he reports it", "", ""),
 "K0071": ("dailystar-2022-men", "own", "none", "2022", "scam", "work inside", "", "", ""),
 "K0072": ("dailystar-2022-men", "own", "none", "2022", "scam", "abuse", "", "", ""),
 "K0073": ("dailystar-2022-men", "own", "none", "2022", "scam", "abuse", "Group 'we'", "", ""),
 "K0074": ("dailystar-2022-men", "own", "none", "2022", "scam", "embassy", "", "", ""),
 "K0075": ("dailystar-2022-men", "own", "none", "2022", "scam", "embassy", "", "", ""),
 "K0076": ("dailystar-father", "own", "none", "2022", "scam", "family", "", "Brought in as VY0021", ""),
}
SPLITS = {
 "K0002": ("K0002b", "sohag-molla-family", "own", "none", "2025", "scam", "family", "", "", "",
           "His mother says that when she asked the man who took him to give her son light, he said light had to be bought with money, and later that ICU treatment would cost Tk 4.5 lakh.",
           "টাকা দিয়ে আলো কিনে নিতে হবে"),
 "K0063": ("K0063b", "dailystar-2022-men", "heard", "none", "2022", "scam", "papers", "His mother's trips, as he tells them", "", "",
           "His mother went between the union council, the upazila office and the birth registration office for the certificate.",
           "মারে দিলাম প্রত্যয়নপত্রের জন্য টিএনও অফিসে কাছে পাঠাইলাম"),
 "K0072": ("K0072b", "dailystar-2022-men", "heard", "none", "2022", "scam", "abuse", "The worst-treated man he saw; told, not shown", "", "",
           "Others in the film say men were beaten and given electric shocks.",
           "অনেকে ইলেকট্রিক শর্ট দিতো"),
 "K0075": ("K0075b", "dailystar-2022-men", "heard", "none", "2022", "scam", "embassy", "General fact with no source", "", "",
           "There is no Bangladesh embassy in Cambodia; the one in Bangkok covers it.",
           "কম্বোডিয়াতে বাংলাদেশের কোনো এম্বাসি নেই"),
}
SELLER = {"K0042": "The man who answered the number on Sok Hang Group's paper (Truecaller: 'Faruk bhai Cambodia') offered a demand letter: 'ওই ৩০-৪০ হাজার টাকা মতো লাগতে পারে' (9:33) and said the embassy contact was theirs too: 'হ্যাঁ সবই সবই আমাদের' (9:37). He sells; Taalash doesn't."}
QUOTEFIX = {"K0001": "ধার দেনা করে ৮ লক্ষ টাকা খরচ করে", "K0002": "অন্ধকার ঘরে আটকা থুয়ে দিছিল", "K0003": "চরম নির্যাতনের শিকার হয়ে কোন রকম জীবন নিয়ে গত পরশু সে দেশে ফিরে",
            "K0016": "আমাদের পাসপোর্ট ভিসা করে দেয় নাই, ওয়ার্ক পারমিট করে দেয় নাই", "K0043": "আমার ৫ লাখ টাকা একদম জলে গেছে",
            "K0061": "আমার একটা ফসলের জমি বন্ধক রেখে টাকাটা আমি দিয়ে দেই", "K0048": "তিন হাত আমি বদল হয়ে গেছি"}
SECFIX = {"K0043": "415", "K0061": "569", "K0048": "144"}
SPLITSEC = {"K0063b": "721", "K0072b": "461"}

def sec(s):
    if ":" in s:
        m, x = s.split(":"); return str(int(m) * 60 + int(x))
    return s

doc = open(DOC, encoding="utf-8").read()
cited = set(re.findall(r"[A-Z]{1,2}\d{4}", " ".join(re.findall(r"\[([^\]]+)\]", doc))))
facts = {r["id"]: r for r in csv.DictReader(open(FACTS, encoding="utf-8"))}
draft = list(csv.DictReader(open(os.path.join(HERE, "claims-draft.csv"), encoding="utf-8")))
COLS = "claim_id,video,channel,date,source,cited,second,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,note,seller_evidence,counts".split(",")
out = []
for d in draft:
    cid = d["claim_id"]
    s = S[cid]
    person, kind, gain, when, road, topic, doubt, note, counts = s[:9]
    second = sec(s[9]) if len(s) > 9 else SECFIX.get(cid, d["second"])
    ch, date = CH[d["video"]]
    src = d["source"]
    if src.startswith("fact "):
        c = "yes" if src[5:] in cited else "no"
    else:
        vy = re.findall(r"VY\d{4}", note)
        c = ("as " + ", ".join(vy) + (" (cited)" if any(v in cited for v in vy) else " (not cited)")) if vy else "no"
    if d["video"] == "L52Ey_9tH5E":
        doubt = (doubt + "; " if doubt else "") + "Transcript has one timestamp (0:00) for the whole film"
    if d["video"] == "_jJn89636gM" and person == "dailystar-2022-men":
        doubt = (doubt + "; " if doubt else "") + "Unnamed men not told apart: one id"
    row = dict(claim_id=cid, video=d["video"], channel=ch, date=date, source=src, cited=c, second=second,
               person=person, who=W[person], kind=kind, gain=gain, when=when, road=road, job="", topic=topic,
               repeats=d["repeats"], doubt=doubt, claim=d["claim"], quote=QUOTEFIX.get(cid, d["quote"]), note=note,
               seller_evidence=SELLER.get(cid, ""), counts=counts)
    out.append(row)
    if cid in SPLITS:
        sp = SPLITS[cid]
        out.append(dict(row, claim_id=sp[0], person=sp[1], who=W[sp[1]], kind=sp[2], gain=sp[3], when=sp[4], road=sp[5],
                        topic=sp[6], doubt=sp[7] + ("; Transcript has one timestamp (0:00) for the whole film" if d["video"] == "L52Ey_9tH5E" else ""),
                        note=sp[8], counts=sp[9], claim=sp[10], quote=sp[11], source=src + " (split)",
                        second=SPLITSEC.get(sp[0], row['second']), cited=("as VY0014, VY0015" + (" (cited)" if "VY0014" in cited else " (not cited)")) if cid == "K0002" else "no"))
with open(os.path.join(HERE, "claims.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=COLS); w.writeheader(); w.writerows(out)
print(len(draft), "draft rows ->", len(out), "claims")
