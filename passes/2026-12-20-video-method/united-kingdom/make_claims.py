"""Build claims.csv for the United Kingdom guide from claims-draft.csv, classified by hand below.
Each draft row was read against its transcript (about a minute either side). Run from this folder."""
import csv, os

HERE = os.path.dirname(os.path.abspath(__file__))
COLS = "claim_id,video,channel,date,time_s,source,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,note,seller_evidence,counts".split(",")

TRIP_SELL = ('Description of GDFt8FR225w: "WhatsApp us today for free counseling" and "Apply Now" (seller-signs.csv); '
             'in speech at 23:17: "এনরোল হওয়ার পরে আমরা যাতে আমাদের কমিশনটা আমরা ক্লেইম করতে পারি" (paid by the university\'s commission once the student enrols)')

P = {  # person id, who
 "sol": ("bbtv-uk-solicitor", "Bangladeshi solicitor in Britain, unnamed, quoted by BB TV"),
 "bbw": ("bbtv-sylhet-woman-2023", "Young woman from Sylhet, unnamed, came to London late 2023 by a 'contract marriage'; her words read out by BB TV"),
 "onti": ("onti-london", "Onti, came to London for a master's with her husband Ashik as dependant, about 2022"),
 "tv3n": ("tv3-bangla", "Presenter (Nashid) of a TV3 Bangla London programme, 2021"),
 "taj": ("taj-solicitor-tv3", "Taj, solicitor, guest on a TV3 Bangla London programme, 2021"),
 "ukg": ("uk-knowledge-guru-presenter", "Presenter of UK Knowledge Guru, reading out GOV.UK rules"),
 "bas": ("basanta-tripploy", "Basanta, student-visa consultant at Tripploy Study Abroad, Dhaka"),
 "saj": ("sajal-birmingham", "Sajal, Bangladeshi student with a restaurant job in Birmingham, 2026"),
 "eka": ("eka-uk", "Eka, came to the UK at 19 for a bachelor's in 2021; on a Graduate visa in 2025-2026"),
 "har": ("harika-knowledge-buddy", "Harika, presenter of Your Knowledge Buddy, not Bangladeshi"),
 "tau": ("tausif-mrkhan", "Tausif, international study adviser in the UK, interviewed by MR Khan"),
 "bl": ("bangali-londoner-presenter", "Presenter of Bangali Londoner, about 17 years in London"),
 "sha": ("shahan-chowdhury-tower-hamlets", "Shahan Ahmed Chowdhury, adviser to the Tower Hamlets Care Association, London, 2023"),
 "hm": ("honest-migrant-narrator", "Narrator of The Honest Migrant, a Bangla channel on migration fraud"),
 "ab": ("ab-news-legal-commentator", "Legal commentator on AB News (UK), unnamed, 2023"),
 "shz": ("shahzeb-desi-boy", "Shahzeb, who makes Urdu videos in the UK (Desi Boy in UK)"),
 "tv3a": ("tv3-adviser-2026-06-13", "Immigration adviser on the TV3 Bangla call-in show of 13 June 2026, unnamed"),
 "naz": ("nazmul-london", "Nazmul, new Bangladeshi student in London, came February 2025"),
 "ho": ("uk-home-office", "UK Home Office, official video"),
 "sel": ("selim-tv3-adviser", "Selim, immigration adviser on the TV3 Bangla call-in show of 17 June 2026"),
 "hos": ("hossain-desh-bidesh", "Hossain, presenter of Desh Bidesh TV, in London, 2022"),
 "asif": ("asif-tv3-presenter", "Asif, presenter of a TV3 Bangla programme, London, 2023"),
 "saim": ("barrister-saim", "Barrister Saim, UK lawyer on a TV3 Bangla programme, July 2023"),
 "cw": ("tv3-caller-6131-woman", "Woman on a 6131 (nursing auxiliary) visa since April 2025, with husband and son; sponsor lost its licence in May 2026; caller to TV3 Bangla"),
 "cm": ("tv3-caller-6131-man", "Man on a nursing-related visa with dependants (code heard as 'টি ওয়ান', likely 6131); sponsor revoked, no 60-day letter yet; caller to TV3 Bangla, June 2026"),
}

# claim_id: (person key, kind, gain, when, road, counts, note, doubt)
C = {
 "UK0001": ("sol","saw","none","before 2025","marriage","","Brought in as WV0015. His own clients' cases, so saw; no number given.",""),
 "UK0002": ("bbw","own","none","late 2023","marriage","","Her words read out by the presenter; she is not named or shown.",""),
 "UK0003": ("onti","own","none","about 2022","student","","",""),
 "UK0004": ("onti","own","none","about 2022","student","","Brought in as WV0008.",""),
 "UK0005": ("onti","own","none","about 2022","student","","Brought in as WV0006 and WV0007.","Transcript has no timestamps before 10:00"),
 "UK0006": ("onti","own","none","about 2022","student","","",""),
 "UK0007": ("onti","own","none","about 2022","student","","",""),
 "UK0008": ("onti","own","none","about 2022","student","uk-students-fees-work","Her husband's hours paid her fees; her own household's case.",""),
 "UK0009": ("onti","own","none","about 2022","student","uk-students;uk-students-findwork","'About 2022' is inferred: her husband has been four years at his company by May 2026, and she came when a master's student could still bring a spouse.",""),
 "UK0010": ("onti","own","none","2026","student","","Brought in as WV0009.",""),
 "UK0011": ("tv3n","opinion","none","2021","student","","Person id as in dalal-scams/claims.csv for the same video.",""),
 "UK0012": ("taj","opinion","none","2021","visit","","The second reading says Taj Solicitors advertises in the same show; no words or description saved, so no seller label.",""),
 "UK0013": ("taj","opinion","none","2021","visit","","",""),
 "UK0014": ("taj","opinion","none","2021","student","","Sweeping, no case given.",""),
 "UK0015": ("taj","opinion","none","2021","student","","",""),
 "UK0016": ("ukg","official","contact","2026","seasonal","","Reads GOV.UK out; cite GOV.UK itself. Gain: a WhatsApp channel link in the description (seller-signs.csv).",""),
 "UK0017": ("ukg","official","contact","2026","seasonal","","",""),
 "UK0018": ("ukg","official","contact","2026","seasonal","","",""),
 "UK0019": ("bas","saw","sells","2026","student","","His own firm's students at the University of Greenwich, last intake. Brought in as WV0001-WV0003.",""),
 "UK0020": ("bas","opinion","sells","2026","student","","General line on what universities used to do.",""),
 "UK0021": ("bas","opinion","sells","2026","student","","",""),
 "UK0022": ("bas","opinion","sells","2026","student","","A seller's fee range; tuition is set by universities, so it carries weight only as his estimate.",""),
 "UK0023": ("bas","opinion","sells","2026","student","","The exchange rate he used on the day.",""),
 "UK0024": ("bas","official","sells","2026","student","","He reads out the health surcharge; cite GOV.UK.",""),
 "UK0025": ("bas","opinion","sells","2026","student","","Advice to pay for priority service; not used.",""),
 "UK0026": ("bas","opinion","sells","2026","student","","",""),
 "UK0027": ("bas","own","sells","2026","student","","His own firm's terms, in his own words.",""),
 "UK0028": ("saj","own","none","2026","student","uk-students","",""),
 "UK0029": ("saj","own","none","2026","student","","",""),
 "UK0030": ("saj","own","none","2026","student","","",""),
 "UK0031": ("saj","own","none","2026","student","","",""),
 "UK0032": ("saj","own","none","2026","student","","The £580 is in YouTube's captions; the transcript reads 510.",""),
 "UK0033": ("saj","opinion","none","2026","student","","His estimate, tax included.",""),
 "UK0034": ("saj","opinion","none","2026","student","","His estimate for London.",""),
 "UK0035": ("eka","opinion","none","","student","","",""),
 "UK0036": ("eka","opinion","none","2025","student","","General estimate, not her own fees.",""),
 "UK0037": ("eka","heard","none","","student","","She says brokers and solicitors do this; no case shown. 99.9% is a figure of speech.",""),
 "UK0038": ("eka","opinion","none","","student","","",""),
 "UK0039": ("eka","opinion","none","","work","","A general warning, not her own case.",""),
 "UK0040": ("eka","opinion","none","","asylum","","",""),
 "UK0041": ("har","heard","none","2026","work","","Presenter's summary of a GOV.UK change. The 'paid promotion' flag in seller-signs.csv has no offer in its saved words.",""),
 "UK0042": ("har","heard","none","2026","work","","",""),
 "UK0043": ("har","heard","none","2026","work","","",""),
 "UK0044": ("har","heard","none","2026","work","","",""),
 "UK0045": ("tau","opinion","contact","2025","student","","Recruits students; description gives WhatsApp and Facebook (seller-signs.csv, MR Khan). No paid offer seen in the saved words.",""),
 "UK0046": ("tau","opinion","contact","2025","student","","",""),
 "UK0047": ("tau","opinion","contact","2025","student","","",""),
 "UK0048": ("bl","opinion","none","2026","work","","",""),
 "UK0049": ("bl","opinion","none","2026","work","","His own tax arithmetic, checkable.",""),
 "UK0050": ("bl","opinion","none","2026","work","","",""),
 "UK0051": ("bl","opinion","none","2026","work","","",""),
 "UK0052": ("bl","opinion","none","2026","work","","",""),
 "UK0053": ("bl","opinion","none","2026","student","","Tells students to do delivery work, which is self-employed and barred to students.",""),
 "UK0054": ("bl","opinion","none","2026","student","","70 to 80% is his guess.",""),
 "UK0055": ("eka","own","none","2021","student","uk-students;uk-students-findwork","",""),
 "UK0056": ("eka","own","none","2021 to 2024","student","uk-students-fees-work","Family paid the first year; she paid the rest from work.",""),
 "UK0057": ("eka","own","none","2021 to 2024","student","","",""),
 "UK0058": ("eka","own","none","2021","student","","",""),
 "UK0059": ("eka","opinion","none","","student","","",""),
 "UK0060": ("eka","opinion","none","","student","","Her example fee, not what she paid.",""),
 "UK0061": ("sha","opinion","none","2023","care","","",""),
 "UK0062": ("sha","opinion","none","2023","care","","'We identified': his association's view, no named case.",""),
 "UK0063": ("sha","opinion","none","2023","care","","Brought in as WV0020. 2023 rules.",""),
 "UK0064": ("hm","opinion","none","2026","student","","Advice and checks, not a case. Person id as in other-destinations/claims.csv.",""),
 "UK0065": ("hm","opinion","none","2026","student","","",""),
 "UK0066": ("hm","opinion","none","2026","student","","",""),
 "UK0067": ("hm","opinion","none","2026","student","","",""),
 "UK0068": ("hm","opinion","none","2026","student","","",""),
 "UK0069": ("hm","opinion","none","2026","student","","",""),
 "UK0070": ("hm","heard","none","2026","student","","Home Office actions; cite GOV.UK.",""),
 "UK0071": ("hm","heard","none","2026","student","","Rule summarised; the lawyer's case is second-hand.",""),
 "UK0072": ("hm","opinion","none","2026","student","","",""),
 "UK0073": ("hm","opinion","none","2026","student","","",""),
 "UK0074": ("ab","opinion","none","2023","care","","2023 rules.",""),
 "UK0075": ("ab","opinion","none","2023","care","","Against GOV.UK: the extra 20 hours need the main job to continue.",""),
 "UK0076": ("ab","opinion","none","2023","care","","",""),
 "UK0077": ("ab","opinion","none","2023","asylum","","",""),
 "UK0078": ("shz","heard","none","2026","work","","",""),
 "UK0079": ("shz","opinion","none","2026","work","","",""),
 "UK0080": ("shz","opinion","none","2026","work","","",""),
 "UK0081": ("shz","opinion","none","2026","work","","",""),
 "UK0082": ("shz","opinion","none","2026","work","","",""),
 "UK0083": ("shz","opinion","none","2026","work","","",""),
 "UK0084": ("shz","opinion","none","2026","work","","",""),
 "UK0085": ("shz","opinion","none","2026","work","","A message template he suggests.",""),
 "UK0086": ("shz","opinion","none","2026","work","","",""),
 "UK0087": ("tv3a","opinion","none","2026","care","","",""),
 "UK0088": ("tv3a","heard","none","2026","care","","Says what care companies did; no named firm.",""),
 "UK0089": ("tv3a","opinion","none","2026","care","","",""),
 "UK0090": ("naz","own","none","2025","student","uk-students;uk-students-findwork","",""),
 "UK0091": ("naz","own","none","2025","student","","",""),
 "UK0092": ("naz","opinion","none","2025","student","","He also calls work by reference 'a lie' just before.",""),
 "UK0093": ("naz","own","none","2025","student","","Brought in as WV0010 and WV0011. 20 or 30 km is his guess.",""),
 "UK0094": ("ho","official","none","2026","student","","",""),
 "UK0095": ("ho","official","none","2026","student","","",""),
 "UK0096": ("ho","official","none","2026","student","","",""),
 "UK0097": ("ho","official","none","2026","student","","",""),
 "UK0098": ("sel","opinion","contact","2026","care","","One adviser's reading of the rules.",""),
 "UK0099": ("sel","opinion","contact","2026","care","","",""),
 "UK0100": ("sel","opinion","contact","2026","care","","",""),
 "UK0101": ("hos","opinion","none","2022","restaurant","","2022, no hours given.",""),
 "UK0102": ("hos","opinion","none","2022","restaurant","","",""),
 "UK0103": ("hos","opinion","none","2022","restaurant","","",""),
 "UK0104": ("asif","heard","none","2023","care","","What clients told the programme; he names none.",""),
 "UK0105": ("saim","heard","none","2023","care","","Told to him by someone close to him; not his own sight of the case.",""),
 "UK0106": ("saim","heard","none","2023","care","","",""),
 "UK0107": ("saim","heard","none","2023","care","","General line; 'tax and NI money' handed over to the company, as he puts it.",""),
 "UK0108": ("saim","opinion","none","2023","care","","General line about many students and migrants, not the two or three he knew.",""),
 "UK0109": ("saim","opinion","none","2023","care","","Brought in as WV0018.",""),
 "UK0110": ("saim","opinion","none","2023","care","","",""),
}

EXTRA = [  # rows not in the draft: facts now cited
 ("UK0111","i7PP7oKWiuU","TV3 Bangla","2026-06-13","50","fact YT0072","cw","own","none","2025 to 2026","care","uk-callers",
  "Her sponsor lost its licence the month before she called; she is on 6131 and still working for it.","প্লাস আমার লাস্ট মান্থে আমার ওই কেয়ার লাইসেন্সটা ইভোক হয়ে গেছে।"),
 ("UK0112","ubb1MAmruQQ","TV3 Bangla","2026-06-17","47","fact YT0075","cm","own","none","2026","care","uk-callers",
  "His sponsor (6131 nursing-related) was revoked; no 60-day letter yet; no genuine new sponsor found; looking at a student visa; has dependants.","কোন পারমিটও আসলে আমি পাচ্ছিলাম না জেনুইন না, আমার সাথে ডিপেন্ডেন্ট আছেন।"),
 ("UK0113","1h8t5-c94hY","BB TV","2025-02-04","0","fact WV0013","bbw","own","none","late 2023","marriage","",
  "She had no relatives in London and lived with the man.","আমার লন্ডনে কোনো আত্মীয়-স্বজন ছিল না"),
 ("UK0114","1h8t5-c94hY","BB TV","2025-02-04","0","fact WV0014","bbw","own","none","2024","marriage","",
  "He left for another city and cut contact; unable to pay rent or food, she was forced onto the street.","বাধ্য হয়ে আমাকে রাস্তায় নামতে হয়েছে"),
 ("UK0115","GDFt8FR225w","Tripploy Study Abroad","2026-08-01","1233","fact WV0004","bas","saw","sells","September 2026","student","",
  "Not every university wants the full year's fee from master's students, but in the September 2026 intake Greenwich did.","সেপ্টেম্বর ইনটেকে আমি দেখেছি যে গ্রিনিশ ইউনিভার্সিটি তারা মাস্টার্সে কিন্তু ফুল এরে টিউশন ফিজ চাচ্ছে"),
 ("UK0116","GDFt8FR225w","Tripploy Study Abroad","2026-08-01","293","fact WV0005","bas","own","sells","2026","student","",
  "His name, Basanta, as students address him.","বসন্ত ভাইয়া"),
 ("UK0117","P4xdjKzNWfo","2A NEWS","2023-07-15","0","fact WV0019","sha","own","none","2023","care","",
  "His name and role.","আমার নাম শাহান আহমেদ চৌধুরী"),
 ("UK0118","jOD-qd-zI7s","Nazmul Vlog","2025-03-26","140","fact WV0012","naz","own","none","2025","student","",
  "One place asked him to send his CV by email.","এক জায়গা থেকে আমাকে একটা মেইল করতে বলছে"),
 ("UK0119","zSzic4hkLes","TV3 Bangla","2023-07-10","69","fact WV0016","asif","official","none","2023","care","",
  "The presenter names his guest, Barrister Saim.","আমি ব্যরিস্টার সাইমের সাথে একটু আলোচনা করব"),
 ("UK0120","zSzic4hkLes","TV3 Bangla","2023-07-10","102","fact WV0017","saim","own","none","2023","care","",
  "Two or three people close to him, not clients, came to him recently.","আমি খুব সাম্প্রতিক দু থেকে তিনজন, যারা আমার সাথে ব্যক্তিগতভাবে ক্লোজ"),
 ("UK0121","ubb1MAmruQQ","TV3 Bangla","2026-06-17","32","fact WV0021","cm","own","none","2026","care","",
  "The caller had consulted Selim about two months before.","এই সেলিম ভাই আপনার প্রায় দুই মাস আগে একটা অ্যাপয়েন্টমেন্ট নিয়েছিলাম"),
 ("UK0122","HHCmNjIiuX4","UK with SAJAL","2026-08-08","35","fact YT0060","saj","own","none","2026","student","",
  "He pays £300 a month for his room in Birmingham.","সেইটা হলো বাসা ভাড়া দেই আমি ৩০০ পাউন্ড"),
 ("UK0123","H_dSW6jowiM","Eka's Travel Diary","2025-09-28","501","fact YT0051","eka","opinion","none","","work","",
  "Someone who bought sponsorship must still find the tax, £700 to £800, with no work from the sponsor.","ট্যাক্স আসবে আপনার 700, 800।"),
]

def main():
    out = []
    with open(os.path.join(HERE, "claims-draft.csv"), newline="", encoding="utf-8") as f:
        for d in csv.DictReader(f):
            k, kind, gain, when, road, counts, note, doubt = C[d["claim_id"]]
            pid, who = P[k]
            if d["video"] == "5dbW7RY7nv8":
                d["channel"], d["date"] = "TV3 Bangla", "2021-12-14"
            out.append({
                "claim_id": d["claim_id"], "video": d["video"], "channel": d["channel"], "date": d["date"],
                "time_s": d["time_s"], "source": d["source"], "person": pid, "who": who, "kind": kind, "gain": gain,
                "when": when, "road": road, "job": d.get("job", ""), "topic": d.get("topic", ""),
                "repeats": d.get("repeats", ""), "doubt": doubt or d.get("note_doubt", ""), "claim": d["claim"],
                "quote": d["quote"], "note": note, "seller_evidence": TRIP_SELL if gain == "sells" else "",
                "counts": counts})
    for (cid, vid, ch, date, t, src, k, kind, gain, when, road, counts, claim, quote) in EXTRA:
        pid, who = P[k]
        out.append({"claim_id": cid, "video": vid, "channel": ch, "date": date, "time_s": t, "source": src,
                    "person": pid, "who": who, "kind": kind, "gain": gain, "when": when, "road": road, "job": "",
                    "topic": "", "repeats": "", "doubt": "", "claim": claim, "quote": quote, "note": "",
                    "seller_evidence": TRIP_SELL if gain == "sells" else "", "counts": counts})
    for r in out:
        if r["gain"] == "contact" and r["person"] == "uk-knowledge-guru-presenter":
            r["seller_evidence"] = 'Description of 7xxcTiUyLKA: "Join our WhatsApp Channel" (seller-signs.csv); no paid offer seen'
        if r["gain"] == "contact" and r["person"] == "selim-tv3-adviser":
            r["seller_evidence"] = 'Caller at 0:32 of ubb1MAmruQQ: "আপনার প্রায় দুই মাস আগে একটা অ্যাপয়েন্টমেন্ট নিয়েছিলাম" (he takes clients); no paid offer seen'
        if r["gain"] == "contact" and r["person"] == "tausif-mrkhan":
            r["seller_evidence"] = 'Description of K4sOo7S7GaA: "WhatsApp: [number] Stay tuned for more study abroad updates" (seller-signs.csv); no paid offer seen'
    with open(os.path.join(HERE, "claims.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COLS)
        w.writeheader()
        w.writerows(out)
    print(len(out), "claims,", len({r["person"] for r in out}), "people")

if __name__ == "__main__":
    main()
