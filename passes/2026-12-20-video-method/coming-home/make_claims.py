"""Write claims.csv for global/coming-home: every video fact (saved_file yt-*) plus claims added from transcripts.
Kinds, people and gains were set by hand after reading each transcript. Run from this folder."""
import csv, os, re
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "global", "coming-home")
facts = {r["id"]: r for r in csv.DictReader(open(os.path.join(G, "facts.csv"), encoding="utf-8"))}

def head(v):
    p = os.path.join(G, "sources", f"yt-{v}.md")
    h = {}
    for line in open(p, encoding="utf-8").read().split("## Transcript")[0].splitlines():
        m = re.match(r"- (\w+): (.*)", line)
        if m: h[m.group(1)] = m.group(2).strip()
    return h

# person id -> (who, gain, seller_evidence)
SHAKTI = 'Shakti Foundation\'s own film (title "Shakti Krishi"); [2:27] "শক্তি ফাউন্ডেশন থেকে পুঁজি নিয়ে খামার আরো বড় করেছেন তারা" (they took capital from Shakti Foundation)'
P = {
 "suhel-boalmari": ("Suhel, dairy farmer, Mora, Boalmari, Faridpur; went to South Korea to study in 2008 and ran a business there; farm at home from 2019, run by a manager; home 7 August 2026", "none", ""),
 "khamar-bd-presenter": ("Presenter of Khamar BD, retelling the farmer's land purchase", "views", ""),
 "manik-molla-keraniganj": ("Manik Molla, Hazratpur, Keraniganj; driver in Saudi Arabia 1993-2002, Bahrain 16 months from 2004", "none", ""),
 "misir-ali-singapore-returnee": ("Misir Ali, dairy farmer; five years on building sites in Singapore, home in the early 2000s; farm begun 14-15 years before June 2019", "none", ""),
 "delwar-rangpur": ("Delwar Hossain, tea stall at Sat Matha crossing, Rangpur; 10-12 years abroad (Saudi Arabia per DBC's voiceover)", "none", ""),
 "noman-fulbaria": ("Abdullah Al Noman, quail farm, Borobila, Fulbaria, Mymensingh; eight months abroad (country not said)", "sells", 'Amin Agro [21:57] "যাদের কোয়েল পাখির বাচ্চা লাগবে, ভাইয়ের ভাইয়ের নাম্বার স্ক্রিনে দেওয়া থাকবে" (number on screen for anyone who wants chicks); [3:54] "বাইরে সেলে করতেছেন"'),
 "di93qtAfWqY-cfac": ("Kamrul Hasan, Barai Bhikra, Manikganj Sadar; 28 years in Saudi Arabia from December 1993; dairy begun about 2022", "none", ""),
 "manikganj-malaysia-dairy": ("Dairy farmer in Manikganj; eight or nine years in Malaysia, went for Tk 60,000; about 50 cattle seven years after coming home", "none", ""),
 "atik-ullah-rupganj": ("Atik Ullah, cattle farm, Innal, Rupganj, Narayanganj; long in Saudi Arabia", "none", ""),
 "abul-bashar-dhaka": ("Hafez Abul Basar, dairy, Begunbari, Sabujbagh, Dhaka; four years in a shop job in Saudi Arabia; cows since 2008", "sells", 'PSP Bangla tv [7:53]-[8:15]: asked how buyers of his bulls ("এই সারগুলো ক্রয় করে") can reach him, he gives his phone number and address'),
 "faruk-barura": ("Faruk Hossain, vegetable grower, Sharfati, Barura, Cumilla, back from abroad; GTV feature titled as a crorepati farmer", "none", ""),
 "gtv-reporter": ("GTV News reporter's voiceover", "views", ""),
 "nazrul-companiganj": ("Nazrul Islam Manik, KN Agro, Companiganj, Noakhali; tried 4-5 years to reach Italy and never left", "none", ""),
 "protidiner-reporter": ("Protidiner Bangladesh reporter's voiceover", "views", ""),
 "billal-ashuganj": ("Billal Mia, layer farm and biogas, Dakshin Tarua, Sharifpur, Ashuganj, Brahmanbaria; back from abroad", "none", ""),
 "monir-cng": ("Monir, CNG driver who films himself; back from Kuwait only per the channel name and title", "views", ""),
 "sumon-ghatail": ("Sumon, dairy farmer, Darial, Ghatail, Tangail; worked in Singapore; filmed by Shakti Foundation, which lent the couple money", "sells (customer)", SHAKTI),
 "sumi-ghatail": ("Sumi, Sumon's wife, runs the farm, Ghatail, Tangail; filmed by Shakti Foundation, which lent the couple money", "sells (customer)", SHAKTI),
 "shakti-film": ("Voiceover of Shakti Foundation's film", "sells", SHAKTI),
 "ullapara-mother": ("Mother of Shamim Sarkar (abroad, Malaysia), keeps the family's animals, Ullapara, Sirajganj", "none", ""),
 "Q53bPeOJlB0-e044": ("Electrician from Pabna, Saudi Arabia 2002-2022, now makes videos full time (guest on Kebria RJ)", "none", ""),
 "hafiz-korea": ("Hafiz (the title calls him Abir), South Korea 2009-2013, then a cosmetics shop in Dhaka for 12.5 years; filmed by Traveler Mijan", "none", ""),
 "aziz-katiadi": ("M A Aziz, returnee who films in Katiadi, Kishoreganj (M A Aziz Vlogs)", "views", ""),
 "satkahon-presenter": ("Saiful Rajib, presenter of Channel Satkahon, reading RAISE's leaflet", "views", ""),
 "alamin-brac": ("Alamin, about 12 years abroad, in BRAC's own film of its Prottasha project", "none", ""),
 "raise-commenter-closed": ("Anonymous commenter under a RAISE video, about 2025-12", "none", ""),
 "raise-commenter-paid": ("Anonymous commenter under a RAISE video, about 2026-04", "none", ""),
 "raise-commenters-waiting": ("Several anonymous commenters under a RAISE video, about 2024-12 to 2026-09", "none", ""),
 "pkb-saudi-commenter": ("Anonymous commenter under a RAISE video, about 2026-05", "none", ""),
}
VID = {"n4ve888Vu9k": "suhel-boalmari", "8RZL-pkAfmY": "manik-molla-keraniganj", "uALc65Ri5hI": "misir-ali-singapore-returnee",
       "sT9Xb2iTrNI": "delwar-rangpur", "BN_0B6LOW7U": "noman-fulbaria", "di93qtAfWqY": "di93qtAfWqY-cfac",
       "xJadyw2Kboo": "manikganj-malaysia-dairy", "1kB0Nv0RmrY": "atik-ullah-rupganj", "db6Z20WEEM8": "abul-bashar-dhaka",
       "6U5hpSmZxzw": "faruk-barura", "4xgdjiQom5s": "nazrul-companiganj", "kCNpvZqhWOw": "billal-ashuganj",
       "M2Nwcs3PDo4": "monir-cng", "g9XUNAzs1WQ": "sumon-ghatail", "f4DRdCYdWR0": "ullapara-mother",
       "Q53bPeOJlB0": "Q53bPeOJlB0-e044", "Cerlam3ixkk": "hafiz-korea", "ZZnrmHxuLjQ": "aziz-katiadi",
       "wABC7_S9oAg": "satkahon-presenter", "tI3nwyvDlOM": "alamin-brac"}

# fact -> (kind, when, topic, note, counts, person override)
K = {
 "HM0055": ("own", "2019", "business from abroad", "", "", None),
 "HM0056": ("own", "2019 to December 2025", "business from abroad", "His own reckoning; the manager isn't heard", "", None),
 "HM0057": ("own", "2019-2025", "business from abroad", "His side only", "", None),
 "HM0058": ("own", "2019-2025", "business from abroad", "His side only", "", None),
 "HM0059": ("opinion", "", "business from abroad", "", "", None),
 "HM0060": ("opinion", "", "business from abroad", "", "", None),
 "HM0061": ("heard", "bought 2010-11", "land", "Presenter retells what the farmer told him", "", "khamar-bd-presenter"),
 "HM0062": ("own", "autumn 2026", "dairy", "Price at filming; video November 2026", "", None),
 "HM0063": ("opinion", "", "dairy", "General line about sellers, no case named", "", None),
 "HM0064": ("own", "1993-2002; 2004-05", "first business", "", "", None),
 "HM0065": ("own", "to 2009", "first business", "", "ch-told", None),
 "HM0066": ("own", "after 2009", "first business", "", "", None),
 "HM0067": ("own", "after 2009 (ran 4-5 years)", "first business", "", "", None),
 "HM0068": ("own", "", "first business", "", "", None),
 "HM0069": ("own", "early 2000s", "first business", "", "ch-told", None),
 "HM0070": ("own", "early 2000s", "first business", "", "", None),
 "HM0071": ("own", "about 2004-05 to 2019", "what worked", "", "ch-well-start;ch-well-small", None),
 "HM0072": ("opinion", "", "what worked", "Income part is VH0002", "", None),
 "HM0073": ("opinion", "", "going or staying", "", "", None),
 "HM0116": ("opinion", "", "going or staying", "", "", None),
 "HM0134": ("opinion", "", "going or staying", "", "", None),
 "HM0074": ("own", "about 2013-2024", "first business", "Voiceover: Saudi Arabia; he says only abroad", "ch-told", None),
 "HM0075": ("own", "about 2024", "what worked", "", "ch-well-start;ch-well-small", None),
 "HM0076": ("own", "late 2024", "what worked", "He says Tk 1.2 lakh; voiceover says at least Tk 1 lakh", "", None),
 "HM0077": ("own", "date not said", "lost abroad", "", "ch-told", None),
 "HM0078": ("own", "date not said", "what worked", "Total Tk 39,000 said at 5:52", "ch-well-start;ch-well-small", None),
 "HM0079": ("own", "date not said", "what worked", "", "", None),
 "HM0080": ("own", "February 2023, a year after he began", "dairy", "Not yet in profit when filmed; he calls the outgoings investing", "ch-told", None),
 "HM0081": ("own", "2022-23", "dairy", "His plan", "", None),
 "HM0132": ("own", "2022-23", "dairy", "", "", None),
 "HM0082": ("own", "before going", "why go", "", "", None),
 "HM0083": ("own", "8-9 years in Malaysia, then about 7 years at home", "dairy", "", "ch-told;ch-well-start;ch-well-big", None),
 "HM0084": ("own", "years before", "poultry", "", "", None),
 "HM0085": ("own", "2025", "dairy", "", "", None),
 "HM0086": ("opinion", "", "start small", "", "", None),
 "HM0087": ("own", "Eid 2019", "bulls", "", "ch-told", None),
 "HM0088": ("own", "2016", "bulls", "", "ch-well-start;ch-well-big", None),
 "HM0130": ("own", "2016-17", "bulls", "", "", None),
 "HM0089": ("own", "2008-2019", "dairy", "", "ch-told;ch-well-start;ch-well-small", None),
 "HM0090": ("opinion", "", "start small", "Sells bulls from his farm", "", None),
 "HM0091": ("opinion", "", "going or staying", "Old claim misread the Tk 4-5 lakh as farm capital; it is the cost of going abroad", "", None),
 "HM0092": ("own", "about 2010-2015", "never left", "", "ch-told", None),
 "HM0093": ("saw", "2015-2023", "never left", "Four-cow start told by the voiceover and the livestock officer (VH0022), who knows the farm; filed under the man counted. His own \"first with 10\" is the start of fattening in 2017", "ch-well-start;ch-well-mid", "nazrul-companiganj"),
 "HM0094": ("own", "2017-2023", "never left", "Ten bulls is the start of fattening in 2017, not of the farm", "", None),
 "HM0131": ("own", "2023", "never left", "", "", None),
 "HM0138": ("heard", "2023", "never left", "Voiceover", "", "protidiner-reporter"),
 "HM0095": ("own", "2012; biogas since 2023", "what worked", "DBC feature", "ch-told", None),
 "HM0096": ("own", "a day filmed, video June 2022", "CNG", "Kuwait only in channel name and title", "ch-told", None),
 "HM0097": ("own", "2019", "family runs it", "", "ch-told;ch-well-start;ch-well-small", None),
 "HM0098": ("own", "2025", "family runs it", "", "", None),
 "HM0099": ("opinion", "", "family runs it", "Speaker at 3:37 is not named; the voiceover at 3:25 gives the view as Sumi's", "", "sumi-ghatail"),
 "HM0100": ("own", "2019", "family runs it", "She keeps the animals (own); her son's plan is what he tells her", "ch-told", None),
 "HM0101": ("own", "about 2018-19", "family runs it", "", "", None),
 "HM0119": ("own", "before 2019", "family runs it", "", "", None),
 "HM0102": ("own", "2002-2004", "second time", "", "ch-told", None),
 "HM0103": ("own", "later stays, to 2022", "second time", "", "", None),
 "HM0104": ("own", "2014-2018; home December 2022", "second time", "", "", None),
 "HM0133": ("own", "2026", "second time", "", "", None),
 "HM0105": ("opinion", "", "keep a part", "", "", None),
 "HM0106": ("own", "about 2013-2025", "first business", "", "ch-told", None),
 "HM0129": ("own", "about 2013-2025", "first business", "", "", None),
 "HM0107": ("saw", "paid March 2025", "RAISE", "The filmer says when they were called; the men say 'we got it'", "", None),
 "HM0108": ("own", "2024-25", "RAISE", "He says he handed in his papers first", "", None),
 "HM0135": ("heard", "", "RAISE", "", "", None),
 "HM0109": ("official", "2023", "RAISE", "Reads RAISE's leaflet aloud; cite the leaflet where possible", "", None),
 "HM0110": ("own", "before June 2021", "BRAC help", "BRAC's own film of its project", "ch-told", None),
 "HM0111": ("own", "about 2025-12", "RAISE", "Comment date is YouTube's rough age", "", "raise-commenter-closed"),
 "HM0112": ("own", "about 2026-04", "RAISE", "", "", "raise-commenter-paid"),
 "HM0113": ("own", "about 2024-12 to 2026-09", "RAISE", "Several anonymous comments; not counted", "", "raise-commenters-waiting"),
 "HM0114": ("own", "about 2026-05", "PKB loan", "", "", "pkb-saudi-commenter"),
 "VH0001": ("own", "2026", "dairy", "", "", None),
 "VH0002": ("own", "2019", "what worked", "", "", None),
 "VH0003": ("opinion", "", "vegetables", "Speaker not named", "", "gtv-reporter"),
 "VH0004": ("opinion", "", "vegetables", "Speaker not named on screen; talks of him as সে; a reckoning, not his accounts", "", "gtv-reporter"),
 "VH0005": ("own", "2009-2013", "first business", "", "", None),
 "VH0006": ("own", "2009-2013", "first business", "", "", None),
 "VH0007": ("own", "2019", "seller", "Seller evidence", "", None),
 "VH0008": ("own", "2019", "what worked", "", "ch-well-start", None),
 "VH0009": ("heard", "", "family runs it", "Lender's voiceover", "", "shakti-film"),
 "VH0010": ("heard", "", "family runs it", "Voiceover", "", "shakti-film"),
 "VH0011": ("own", "about 2009-10", "why go", "", "", None),
 "VH0012": ("saw", "2025", "RAISE", "", "", None),
 "VH0013": ("own", "2024", "what worked", "", "ch-told", None),
 "VH0014": ("own", "about 2009-2014", "first business", "", "", None),
 "VH0015": ("heard", "", "seller", "Presenter of Amin Agro; seller evidence", "", None),
 "VH0016": ("heard", "", "seller", "Presenter's words; seller evidence", "", None),
 "VH0017": ("heard", "2025", "vegetables", "Voiceover", "", "gtv-reporter"),
 "VH0019": ("own", "2019", "business from abroad", "", "", None),
 "VH0020": ("own", "2009-2013", "first business", "", "", None),
 "VH0021": ("own", "about 2013", "first business", "", "", None),
 "VH0022": ("saw", "2015", "never left", "Livestock officer", "", "protidiner-reporter"),
 "VH0018": ("heard", "2025", "vegetables", "Voiceover reporting what Faruk says", "", "gtv-reporter"),
}
# claims added from transcripts, not facts: (video, person, kind, when, topic, claim, quote, second, counts)
T = [
 ("n4ve888Vu9k", "suhel-boalmari", "own", "2019-2026", "business from abroad", "He says that after the losses he did not give up and now aims for 100 cows", "আমার খামার নিয়ে আমার শুরুই যখন করছি, আমার লস গেছে তখন আমি পিছপা হয়নি কিন্তু", "26:02", "ch-told"),
 ("xJadyw2Kboo", "manikganj-malaysia-dairy", "own", "after coming home", "start small", "He started with ten, learned, and now does the treatment himself", "ছোট কইরা পড়লে যেমন আমি 10 টা গরু নিয়া করলাম", "10:51", ""),
 ("4xgdjiQom5s", "nazrul-companiganj", "own", "2023", "never left", "He says about ten people work on his farm", "মোটামুটি 10 জন লোক আমাদের খামারে কাজ করে", "0:01", "ch-told"),
 ("1kB0Nv0RmrY", "atik-ullah-rupganj", "own", "2019", "bulls", "He says he has made a profit and will keep cattle for 10-15 more years", "আমার ভাইজান ইনশাল্লাহ লাভ হইছে", "3:46", ""),
 ("g9XUNAzs1WQ", "sumon-ghatail", "own", "2019", "family runs it", "He bought two cows, made it three, then went back abroad and left them with his wife", "দুইটা গরু উঠাইয়া পরে দেখলাম যে না মোটামুটিভাবে চলে", "0:40", "ch-well-start;ch-well-small"),
 ("f4DRdCYdWR0", "ullapara-mother", "heard", "2019", "family runs it", "She says her son abroad tells her he will look after the farm himself: 'this is my job'", "এইডাই আমার চাকরি", "2:39", ""),
 ("Cerlam3ixkk", "hafiz-korea", "own", "2026", "first business", "He now earns Tk 500 to 1,000 a day walking 15 to 20 km, and has Tk 20 lakh of debt", "এখন বর্তমানে আমি ২০ লক্ষ টাকার ঋণ আছে", "5:13", ""),
 ("M2Nwcs3PDo4", "monir-cng", "own", "video June 2022", "CNG", "He left home at 9 and counted at 4 in the afternoon", "তাইলে ৯টা বাজে বাসা থেকে বাইর হইছি, এখন বাজে বিকাল ৪টা", "1:21", ""),
 ("ZZnrmHxuLjQ", "aziz-katiadi", "saw", "2025", "RAISE", "One of the two men says they got it", "আমরা পাইছি যেহেতু এটা অবশ্যই পাওয়া যায়", "2:50", ""),
]

cols = "claim_id,video,channel,date,source,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,second,note,seller_evidence,counts".split(",")
out = []
n = 0
def secs(url):
    m = re.search(r"t=(\d+)s", url)
    if not m: return ""
    s = int(m.group(1)); return f"{s//60}:{s%60:02d}"
for fid, f in facts.items():
    if not f["saved_file"].startswith("yt-"): continue
    v = f["saved_file"][3:-3]
    kind, when, topic, note, counts, pov = K[fid]
    if v == "comments-raise":
        vid, ch, date = "comments-raise", "comments under a RAISE video", ""
        person = pov
    else:
        h = head(v); vid, ch, date = v, h.get("channel", ""), h.get("published", "")
        person = pov or VID[v]
    who, gain, sev = P[person]
    n += 1
    out.append(dict(claim_id=f"VH{n:03d}", video=vid, channel=ch, date=date, source=f"fact {fid}", person=person, who=who,
                    kind=kind, gain=gain, when=when, road="coming home", job="", topic=topic, repeats="", doubt="",
                    claim=f["claim"], quote=f["quote"], second=secs(f["url"]), note=note, seller_evidence=sev, counts=counts))
for v, person, kind, when, topic, claim, quote, sec, counts in T:
    h = head(v); who, gain, sev = P[person]
    n += 1
    out.append(dict(claim_id=f"VH{n:03d}", video=v, channel=h.get("channel", ""), date=h.get("published", ""), source="transcript",
                    person=person, who=who, kind=kind, gain=gain, when=when, road="coming home", job="", topic=topic, repeats="",
                    doubt="", claim=claim, quote=quote, second=sec, note="", seller_evidence=sev, counts=counts))
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "claims.csv"), "w", newline="", encoding="utf-8") as fo:
    w = csv.DictWriter(fo, fieldnames=cols); w.writeheader(); w.writerows(out)
from collections import Counter
print(len(out), Counter(r["kind"] for r in out), Counter(r["gain"] for r in out))
