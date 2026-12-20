"""Build claims.csv for the Kyrgyzstan guide's video facts (classified by hand below). Run from this folder."""
import csv, os
G = "../../../countries/kyrgyzstan/facts.csv"
facts = {r["id"]: r for r in csv.DictReader(open(G, newline="", encoding="utf-8")) if r["saved_file"].startswith("yt-")}
VID = {
 "LsVvPdd0ZCc": ("AMI BANGLADESHI", "2026-10-20"), "dcyni4ElGFg": ("AMI BANGLADESHI", "2026-07-19"),
 "ZPXQf3-9ets": ("AMI BANGLADESHI", "2026-06-26"), "qezeO-4KTHA": ("Kg Safu 07", "2026-04-20"),
 "Tz0BPBGxU9s": ("Kg Safu 07", "2026-10-16"), "LLq-URvF3Hc": ("ATN News", "2024-05-19"),
 "MX1boY5fAXk": ("Visa Point", "2025-08-05"),
}
P = {
 "ami": ("ami-bangladeshi-presenter", "Bangladeshi in Kyrgyzstan who runs the channel Ami Bangladeshi (name not given)"),
 "apr": ("kgsafu-worker-apr2026", "Bangladeshi garment worker in Kyrgyzstan, unnamed, interviewed by Kg Safu 07, April 2026"),
 "ala": ("kgsafu-alamin", "Alamin, Bangladeshi garment worker in Bishkek, one year there, interviewed by Kg Safu 07, October 2026"),
 "host": ("kgsafu-presenter", "Presenter of Kg Safu 07, a Bangladeshi in Bishkek"),
 "atnr": ("atn-news-reporter-kg2024", "ATN News reporter (Dhaka), May 2024"),
 "atnw": ("atn-kg-farmworker-2024", "The Bangladeshi men in a village near Bishkek filmed by ATN News, May 2024; voices at 1:36 and 2:17 may be two men, counted as one"),
 "vp": ("visa-point-saiful", "Mohammad Saiful Islam, presenter of the Visa Point channel"),
}
AMI_EV = "No offer of a visa, job or paid help in the three transcripts; [6:29] 'আমার নাম্বার সবার কাছে আছে' and he invites voice messages: contact only"
KG_EV = "Tz0BPBGxU9s [6:47] Alamin: 'অবশ্যই তাদেরকে ভালো তথ্য দেওয়ার চেষ্টা করব, সাহায্য করার চেষ্টা করব'; [7:23] refuses to give his number ('নাম্বার দিলে আমাকে তো দালাল মনে করবে'); [7:34] presenter: 'আপনারা সবাই আমার সাথে যোগাযোগ করতে পারেন'. No fee or sale: contact only"
VP_EV = "Screen read: 'CALL: [phone removed]' (seller-signs.csv portals-europe: phone or WhatsApp). No offer in the speech: contact only"
# fact: (person, kind, gain, when, topic, doubt, note, counts)
C = {
 "YT0003": ("ami", "heard", "contact", "2026-10-19", "status", "", "General fact with no source; he lives there", ""),
 "YT0004": ("ami", "opinion", "contact", "2026-10", "status", "", "", ""),
 "YT0005": ("ami", "heard", "contact", "2026-10", "scams", "", "People send him screenshots and calls; he names no one", ""),
 "YT0006": ("ami", "opinion", "contact", "2026-10", "money", "", "No count", ""),
 "YT0007": ("ami", "heard", "contact", "2026-10", "status", "No source given", "", ""),
 "YT0008": ("ami", "opinion", "contact", "2026-07", "undocumented", "", "Not cited in the doc", ""),
 "YT0009": ("ami", "heard", "contact", "2026-07", "undocumented", "", "Viewers' question; not cited", ""),
 "YT0010": ("ami", "own", "contact", "2026-06", "amnesty", "", "He checked the dates with the visa centre himself", ""),
 "YT0011": ("ami", "official", "contact", "2026-06", "amnesty", "", "Reads 24.kg's report of the government's announcement; not cited", ""),
 "YT0012": ("apr", "opinion", "none", "2026-04", "pay", "80 in 100 is his guess", "General line; his own part is VK0002", ""),
 "YT0013": ("apr", "opinion", "none", "2026-04", "pay", "", "Told in the second person, general", ""),
 "YT0014": ("apr", "opinion", "none", "2026-04", "pay", "", "General, 'maximum places'", ""),
 "YT0015": ("apr", "opinion", "none", "2026-04", "pay", "", "Starting pay in general; not his own pay", ""),
 "YT0016": ("apr", "opinion", "none", "2026-04", "work", "", "General; VK0007 ties it to his own work", ""),
 "YT0017": ("apr", "opinion", "none", "2026-04", "pay", "", "", ""),
 "YT0018": ("apr", "opinion", "none", "2026-04", "advice", "", "", ""),
 "YT0019": ("apr", "heard", "none", "2026-04", "food", "", "", ""),
 "YT0020": ("ala", "own", "contact", "2025-10 to 2026-10", "pay", "", "His own factory", "kg-workers"),
 "YT0021": ("ala", "opinion", "contact", "2026-10", "pay", "", "Starting pay in general; not his own pay", ""),
 "YT0022": ("ala", "opinion", "contact", "2026-10", "employer tie", "", "'My visa is in my boss's name' is own; the case and police part is general", ""),
 "YT0023": ("ala", "own", "contact", "2026-10", "renewal", "", "", ""),
 "YT0024": ("atnr", "saw", "views", "about 2022 to 2024", "trafficking", "Reporter says two years; a man says one year (VK0010)", "News report", ""),
 "YT0025": ("atnw", "own", "none", "2024", "trafficking", "", "", "kg-workers"),
 "YT0026": ("atnw", "own", "none", "2024", "pay", "", "", "kg-workers-unpaid"),
 "YT0027": ("atnr", "saw", "views", "2024", "housing", "", "", ""),
 "YT0028": ("host", "opinion", "contact", "2026-10", "pay", "Speaker labels missing; host and Alamin together", "Nobody says he earns it", ""),
 "EV0001": ("vp", "official", "contact", "2025-08", "visa check", "", "Shows the official site on screen", ""),
 "EV0002": ("vp", "official", "contact", "2025-08", "visa check", "", "", ""),
 "EV0003": ("vp", "opinion", "contact", "2025-08", "visa check", "", "His reading of what a wrong address means", ""),
 "VK0001": ("ami", "heard", "contact", "2026-10", "scams", "", "", ""),
 "VK0002": ("apr", "own", "none", "2026-04", "pay", "He says 'we'; he gives no month or sum of his own", "", "kg-workers;kg-workers-unpaid"),
 "VK0003": ("ala", "heard", "contact", "2026-10", "pay", "", "", ""),
 "VK0004": ("ala", "opinion", "contact", "2026-10", "help offer", "", "Offer of information and help; no fee named", ""),
 "VK0005": ("ala", "own", "contact", "2026-10", "help offer", "", "", ""),
 "VK0006": ("apr", "opinion", "none", "2026-04", "pay", "", "", ""),
 "VK0007": ("apr", "own", "none", "2026-04", "work", "", "", ""),
 "VK0008": ("atnr", "saw", "views", "2024", "trafficking", "", "", ""),
 "VK0009": ("atnr", "saw", "views", "2024", "trafficking", "", "Reporter's narration", ""),
 "VK0010": ("atnw", "own", "none", "about 2023 to 2024", "trafficking", "Speaker unclear: may be a second man", "", ""),
 "VK0011": ("atnw", "own", "none", "about 2023", "cost", "Speaker unclear: may be a second man", "", ""),
 "VK0012": ("ala", "opinion", "contact", "2026-10", "pay", "", "Not his own pay", ""),
 "VK0013": ("host", "opinion", "contact", "2026-10", "undocumented", "", "", ""),
 "VK0017": ("ami", "own", "contact", "2026-06", "amnesty", "", "Checked the 15-to-15 date with the visa office", ""),
 "VK0014": ("ami", "own", "contact", "2026-06", "amnesty", "", "", ""),
 "VK0015": ("ami", "saw", "contact", "2026-06", "amnesty", "", "", ""),
 "VK0016": ("ala", "heard", "contact", "2026-10", "renewal", "", "General rule from a worker; not a legal source", ""),
}
ROAD = {"apr": "garment", "ala": "garment", "atnw": "garment visa, farm work"}
cols = "claim_id,video,channel,date,source,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,second,note,seller_evidence,counts".split(",")
with open("claims.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=cols)
    w.writeheader()
    for i, fid in enumerate(sorted(C, key=lambda x: (x[:2] != "YT", x[:2] != "EV", x)), 1):
        r = facts[fid]
        p, kind, gain, when, topic, doubt, note, counts = C[fid]
        vid = r["saved_file"][3:-3]
        sec = int(r["url"].split("t=")[1].rstrip("s"))
        ev = {"ami": AMI_EV, "ala": KG_EV, "host": KG_EV, "vp": VP_EV}.get(p, "")
        w.writerow(dict(claim_id=f"VK-C{i:03d}", video=vid, channel=VID[vid][0], date=VID[vid][1], source=f"fact {fid}",
                        person=P[p][0], who=P[p][1], kind=kind, gain=gain, when=when, road="kyrgyzstan " + ROAD.get(p, ""),
                        job="garment" if p in ROAD else "", topic=topic, repeats="", doubt=doubt, claim=r["claim"],
                        quote=r["quote"], second=f"{sec//60}:{sec%60:02d}", note=note, seller_evidence=ev, counts=counts))
print(len(C))
