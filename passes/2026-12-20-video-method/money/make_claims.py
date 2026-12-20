"""Build claims.csv for the money guide: one row per video fact (HM yt-* rows and the new MV rows), classified by hand below."""
import csv, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
G = os.path.join(ROOT, "global", "money")
facts = {r["id"]: r for r in csv.DictReader(open(os.path.join(G, "facts.csv"), encoding="utf-8"))}
src = {r["name"]: r for r in csv.DictReader(open(os.path.join(G, "sources.csv"), encoding="utf-8"))}
doc = open(os.path.join(G, "doc.md"), encoding="utf-8").read()

CH = {"8vBnBSTwiPY": "The Business Standard", "2tKA_oiOsPg": "News Flash 71", "aq6RCNjkyYs": "RIFAT OVI- Life Talks",
      "Q53bPeOJlB0": "Kebria RJ", "BN_0B6LOW7U": "Amin Agro", "mFbR3gL98rQ": "Prothom News", "Cerlam3ixkk": "Traveler Mijan",
      "Sr0DhXcNAoE": "Rj Nirob", "WwWL8PVXCUA": "Bangladesh Legal Support Program", "feU5SUOzAxI": "Arif Jahan.1",
      "imD44sAA5YA": "hasan tech probashi", "W-GGlpCI3Mw": "NEWS24", "HoEzxNk9Dss": "Tareq im tv", "n4ve888Vu9k": "Khamar BD",
      "-JmVNAs4z4I": "Star News", "comments-house-money": "YouTube comments (Prothom News, RJ Nirob)"}

WHO = {
 "mtb-md-tbs": "Managing director of Mutual Trust Bank, on The Business Standard's programme",
 "2tKA_oiOsPg-a5d2": "Man who wanted a Tk 3 lakh PKB loan to go to Saudi Arabia (News Flash 71)",
 "pkb-engineer-rifatul": "Mohammad Rifatul Islam, assistant engineer at Probashi Kallyan Bank, filming live",
 "pabna-electrician": "Electrician from Atghoria, Pabna; Saudi Arabia 2002 to about 2022 on a free visa; runs Saudi 360 Life Style",
 "fulbaria-noman": "Abdullah Al Noman, Borbila, Fulbaria, Mymensingh; eight months abroad; now raises and sells quail",
 "amin-agro-presenter": "Mohammad Nurul Amin, presenter of the farm channel Amin Agro",
 "bhola-mosharraf": "Mosharraf Hossain, Lalmohan, Bhola; about 9 years Oman and 8 Kuwait; back 2026",
 "bhola-relative-prothomnews": "Man speaking for Mosharraf in Prothom News's report (a neighbour or relative; not named)",
 "bhola-local-representative": "Local elected representative in Lalmohan, Bhola",
 "prothom-news-reporter": "Reporter of Prothom News (MS Shuvo)",
 "korea-hafiz-shop": "Hafiz (the title says Abir), South Korea 2009 to 2013; family shop's manager took the money; now in debt",
 "sirajganj-alim": "Alim, from Sirajganj, eight years in Malaysia; one side of a divorce",
 "lawyer-zakir-hossain": "Advocate Mohammad Zakir Hossain, Bangladesh Legal Support Program",
 "arif-jahan-presenter": "Arif Jahan, a Bangladeshi abroad who makes videos on saving",
 "hasan-tech-probashi-presenter": "Presenter of hasan tech probashi, who makes videos on sending money home",
 "dmp-cyber-dc-news24": "Deputy commissioner, police Cyber and Special Crime division (News24)",
 "imo-father-mansur-ali": "Mohammad Mansur Ali, father of a man in Italy whose imo was taken over",
 "tareq-presenter": "Presenter of Tareq im tv, a Bangladeshi in Saudi Arabia",
 "khamar-bd-presenter": "Presenter of the farm channel Khamar BD",
 "korea-sohel-farm": "Sohel, Mora village, Boalmari, Faridpur; South Korea from 2008 (study, then business); dairy farm since 2019",
 "comment-own-account-man": "Viewer who had worked abroad (comment)",
 "comment-wife-two-accounts": "Wife of a man abroad (comment)",
 "comment-oman-12yr": "Viewer, 12 years in Oman (comment)",
}

# fact -> (person, kind, gain, when, note, counts)
C = {
 "HM0004": ("mtb-md-tbs", "official", "none", "2024-12", "A banker explaining the new Bangladesh Bank rule; the 3, 6 and 12 months are also in The Daily Star (HM0078)", ""),
 "HM0005": ("mtb-md-tbs", "official", "none", "2024-12", "", ""),
 "HM0006": ("2tKA_oiOsPg-a5d2", "own", "none", "2025", "Speaks in anger; 'they take Tk 12,000' told as what he was asked", ""),
 "HM0007": ("2tKA_oiOsPg-a5d2", "own", "none", "2025", "He says he has no officer to sign, so he isn't getting the loan", ""),
 "HM0008": ("pkb-engineer-rifatul", "saw", "none", "2025-10", "Works at PKB and defends it; shows the files on camera", ""),
 "HM0009": ("pkb-engineer-rifatul", "heard", "none", "2025-10", "What one borrower told him; agency not named", ""),
 "HM0010": ("pkb-engineer-rifatul", "opinion", "none", "", "Advice from bank staff", ""),
 "HM0011": ("pabna-electrician", "own", "none", "before 2002", "His father's land", ""),
 "HM0012": ("pabna-electrician", "own", "none", "before 2002", "", ""),
 "HM0013": ("pabna-electrician", "own", "none", "2002", "Tk 1.04 lakh visa, Tk 1.4 lakh in all", ""),
 "HM0014": ("pabna-electrician", "heard", "none", "2002-2006", "His sister told him when he came home", ""),
 "HM0015": ("pabna-electrician", "opinion", "none", "", "Advice resting on his own case", ""),
 "HM0016": ("fulbaria-noman", "own", "sells", "", "Story year not given (told July 2026)", ""),
 "HM0017": ("bhola-mosharraf", "own", "none", "2009-2026", "Prothom News reports about Tk 6 crore; he says 5.5. His side only", "mn-lost-at-home"),
 "HM0018": ("bhola-relative-prothomnews", "heard", "none", "2026", "Relays what Mosharraf said to his family", ""),
 "HM0019": ("bhola-mosharraf", "own", "none", "2026", "Reported as his claim", ""),
 "HM0020": ("bhola-mosharraf", "own", "none", "", "", ""),
 "HM0021": ("korea-hafiz-shop", "own", "none", "2009-2013", "", "mn-lost-at-home"),
 "HM0022": ("korea-hafiz-shop", "heard", "none", "", "A colleague's case, 'as far as I know'", ""),
 "HM0023": ("korea-hafiz-shop", "opinion", "none", "", "", ""),
 "HM0024": ("korea-hafiz-shop", "own", "none", "2026", "", ""),
 "HM0025": ("sirajganj-alim", "own", "none", "", "One side of a divorce; a viewer tells it differently", "mn-lost-at-home"),
 "HM0026": ("sirajganj-alim", "own", "none", "", "Bank statements for Tk 95 lakh given to the court", "mn-lost-bank"),
 "HM0027": ("lawyer-zakir-hossain", "opinion", "contact", "", "A legal view from a transcript alone: set as his view, with a Need to know", ""),
 "HM0028": ("lawyer-zakir-hossain", "opinion", "contact", "", "", ""),
 "HM0029": ("lawyer-zakir-hossain", "opinion", "contact", "", "", ""),
 "HM0030": ("lawyer-zakir-hossain", "opinion", "contact", "", "Section 420/406 case: his view", ""),
 "HM0031": ("arif-jahan-presenter", "opinion", "views", "", "", ""),
 "HM0032": ("arif-jahan-presenter", "opinion", "views", "", "", ""),
 "HM0033": ("arif-jahan-presenter", "opinion", "views", "", "", ""),
 "HM0034": ("hasan-tech-probashi-presenter", "heard", "views", "2025", "A man from his area told him; screenshot shown", ""),
 "HM0035": ("hasan-tech-probashi-presenter", "heard", "views", "2025", "", ""),
 "HM0036": ("hasan-tech-probashi-presenter", "heard", "views", "2025", "", ""),
 "HM0037": ("hasan-tech-probashi-presenter", "heard", "views", "2025", "Transcript says SR 6,000, YouTube's captions SR 4,000", ""),
 "HM0038": ("hasan-tech-probashi-presenter", "heard", "views", "2025-06", "General fact with no source given", ""),
 "HM0086": ("hasan-tech-probashi-presenter", "heard", "views", "2025", "", ""),
 "HM0039": ("dmp-cyber-dc-news24", "official", "none", "2021-06", "Police advice", ""),
 "HM0050": ("tareq-presenter", "opinion", "views", "", "His own sum; uses Tk 65,000 for the Authority's Tk 62,330 (OM0064). Description read on portals-saudi: no seller signs", ""),
 "HM0051": ("khamar-bd-presenter", "heard", "none", "2010-2026", "What Sohel told him. The channel says nothing is for sale in this video", ""),
 "HM0052": ("bhola-mosharraf", "own", "none", "2026", "Same man on a second channel", ""),
 "HM0054": ("sirajganj-alim", "own", "none", "", "", ""),
 "HM0055": ("bhola-mosharraf", "own", "none", "2026", "", ""),
 "HM0056": ("comment-own-account-man", "own", "none", "", "Comment, about November 2026", "mn-comments-well"),
 "HM0057": ("comment-wife-two-accounts", "own", "none", "", "Comment, about October 2026", "mn-comments-well"),
 "HM0058": ("comment-oman-12yr", "own", "none", "", "Comment, about November 2026", ""),
 "HM0082": ("bhola-mosharraf", "own", "none", "2026", "", ""),
 "HM0083": ("bhola-local-representative", "saw", "none", "2026", "", ""),
 "HM0084": ("sirajganj-alim", "own", "none", "", "", ""),
 "HM0085": ("sirajganj-alim", "own", "none", "", "", ""),
 "MV0001": ("pabna-electrician", "own", "none", "2002-2005", "", ""),
 "MV0002": ("pabna-electrician", "own", "none", "2002-2005", "", ""),
 "MV0003": ("pabna-electrician", "own", "none", "2002-2006", "", ""),
 "MV0004": ("korea-hafiz-shop", "own", "none", "2009-2013", "", ""),
 "MV0005": ("korea-hafiz-shop", "own", "none", "2013-2026", "", ""),
 "MV0006": ("korea-hafiz-shop", "own", "none", "2026", "", ""),
 "MV0007": ("korea-hafiz-shop", "own", "none", "2026", "", ""),
 "MV0008": ("korea-hafiz-shop", "own", "none", "2026", "", ""),
 "MV0009": ("korea-hafiz-shop", "own", "none", "2026", "At 4:51 he says Tk 700 to 800 for 10 to 12 hours", ""),
 "MV0010": ("korea-hafiz-shop", "opinion", "none", "", "", ""),
 "MV0011": ("khamar-bd-presenter", "heard", "none", "2008", "Presenter's introduction of his guest", ""),
 "MV0012": ("korea-sohel-farm", "own", "none", "2019", "", ""),
 "MV0013": ("korea-sohel-farm", "own", "none", "2019-2025", "", "mn-lost-at-home"),
 "MV0014": ("korea-sohel-farm", "own", "none", "2019-2025", "", ""),
 "MV0015": ("korea-sohel-farm", "own", "none", "2019-2025", "", ""),
 "MV0016": ("korea-sohel-farm", "own", "none", "2019-2025", "", ""),
 "MV0017": ("korea-sohel-farm", "own", "none", "2019-2025", "", ""),
 "MV0018": ("korea-sohel-farm", "opinion", "none", "", "", ""),
 "MV0019": ("bhola-mosharraf", "own", "none", "", "Report's narration of his account", ""),
 "MV0020": ("bhola-mosharraf", "own", "none", "2009-2026", "", "mn-lost-bank"),
 "MV0021": ("bhola-mosharraf", "own", "none", "", "Garbled line; not cited in the doc", ""),
 "MV0022": ("bhola-mosharraf", "own", "none", "2026-07", "", ""),
 "MV0023": ("prothom-news-reporter", "heard", "none", "2026", "An allegation the report received", ""),
 "MV0024": ("lawyer-zakir-hossain", "own", "contact", "", "Who he is", ""),
 "MV0025": ("pkb-engineer-rifatul", "own", "none", "2025-10", "Who he is", ""),
 "MV0026": ("pkb-engineer-rifatul", "saw", "none", "2025-10", "", ""),
 "MV0027": ("fulbaria-noman", "own", "sells", "", "Who he is", ""),
 "MV0028": ("fulbaria-noman", "own", "sells", "", "", ""),
 "MV0029": ("fulbaria-noman", "own", "sells", "", "", ""),
 "MV0030": ("amin-agro-presenter", "saw", "none", "2026", "Seller evidence for Noman", ""),
 "MV0031": ("korea-hafiz-shop", "own", "none", "", "The host's name for him; the title says Abir", ""),
 "MV0032": ("sirajganj-alim", "own", "none", "", "Who he is", ""),
 "MV0033": ("imo-father-mansur-ali", "own", "none", "2021", "", ""),
 "MV0034": ("imo-father-mansur-ali", "own", "none", "2021", "", ""),
}
SELLER = {
 "fulbaria-noman": "Amin Agro, BN_0B6LOW7U [3:54], presenter: \"এখন আপনি নিজেই বাচ্চা উৎপাদন করতেছেন ... পাশাপাশি হচ্ছে বাইরে সেলে করতেছেন আপনি\" (he breeds quail chicks and sells them outside). His loss story is not a sales pitch.",
 "lawyer-zakir-hossain": "WwWL8PVXCUA end of video: \"অবশ্যই আপনারা আমাদেরকে নক করতে পারেন, অবশ্যই আমরা আপনাদেরকে অ্যানসারটা পাঠিয়ে দেবো\" and [0:24] victims \"ফোন দিয়ে যান বা আমাদের কাছে এসে মিট করছে\". Invites contact; no fee or paid offer seen, so contact, not sells.",
}

cols = ["claim_id", "fact", "video", "channel", "date", "person", "who", "kind", "gain", "seller_evidence", "when",
        "claim", "quote", "second", "note", "counts", "in_doc"]
out = []
yt = [f for f in facts.values() if f["saved_file"].startswith("yt-")]
missing = [f["id"] for f in yt if f["id"] not in C]
assert not missing, missing
for i, f in enumerate(sorted(yt, key=lambda x: x["id"]), 1):
    name = f["saved_file"].rsplit(".", 1)[0]
    vid = name[3:]
    person, kind, gain, when, note, counts = C[f["id"]]
    m = re.search(r"[&?]t=(\d+)s", f["url"])
    sec = f"{int(m.group(1))//60}:{int(m.group(1))%60:02d}" if m else ""
    out.append({"claim_id": f"mn{i:03d}", "fact": f["id"], "video": vid, "channel": CH[vid],
                "date": src.get(name, {}).get("page_date", f["page_date"]), "person": person, "who": WHO[person],
                "kind": kind, "gain": gain, "seller_evidence": SELLER.get(person, "") if gain in ("sells", "contact") else "",
                "when": when, "claim": f["claim"], "quote": f["quote"], "second": sec,
                "note": "; ".join(x for x in (note, f["note"]) if x), "counts": counts,
                "in_doc": "yes" if f"{f['id']}" in doc else "no"})
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "claims.csv"), "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=cols)
    w.writeheader()
    w.writerows(out)
print(len(out), "claims")
