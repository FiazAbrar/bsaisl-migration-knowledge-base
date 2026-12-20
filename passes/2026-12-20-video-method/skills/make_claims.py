"""Build passes/2026-12-20-video-method/skills/claims.csv from global/skills/facts.csv (every yt- fact), classified by hand below."""
import csv, re, os
ROOT = "/Users/rarba/Programming/brac/bits-migration/kb-germany"
G = os.path.join(ROOT, "global/skills")
OUT = os.path.join(ROOT, "passes/2026-12-20-video-method/skills/claims.csv")
src = {r["name"]: r for r in csv.DictReader(open(os.path.join(G, "sources.csv")))}

# video -> (default person, who, gain, seller_evidence)
V = {
 "J1JRrwbMUdY": ("J1JRrwbMUdY-ed8b", "Mohammad Hasan from Bikrampur, welder in Saudi Arabia four or five years, podcast guest", "none", ""),
 "130ps9g2X3I": ("saudi-electric-work-presenter", "Ariful Islam, Bangladeshi electrician in Saudi Arabia who teaches on his own channel", "views", ""),
 "Io4AneZEwUw": ("saudi-electric-work-presenter", "Ariful Islam, Bangladeshi electrician in Saudi Arabia who teaches on his own channel", "views", ""),
 "0z4BfjPfbzc": ("0z4BfjPfbzc-2477", "AC duct fitter from Kachua, Chandpur, in Saudi Arabia since 2021 on a free visa", "none", ""),
 "aQ6aU-FiHdQ": ("aQ6aU-FiHdQ-pakistani-pipe", "Pakistani pipe worker on a Saudi house site, interviewed by the Bangladeshi vlogger of Mamun On The Go-Bangla", "none", ""),
 "sxo0VaG7zMM": ("global-welder-bangladesh", "Bangladeshi welder abroad who runs Global Welder Bangladesh and plans to open a training centre", "views",
                 "Plans only, no paid offer yet: 'ছোট্ট করে একটা ট্রেনিং সেন্টার দিব' [4:51]; 'আমার সেন্টার থেকে ছাত্র কাজ শিখে কম টাকায় যাতে বিদেশ যেতে পারে' [5:11]. Not marked sells; the doc says he plans a centre."),
 "nJJy1e95uUQ": ("chaarcha-narrator", "Narrator of Chaarcha's report on Safe Scan Technical Training Centre, Narayanganj", "none", ""),
 "3oS0h8wfO0k": ("as-sunnah-sdi-staff", "Staff of As-Sunnah Foundation's Skill Development Institute, to Times Today", "sells",
                 "'10 হাজার টাকা হলো তাদের ভর্তি ফি বাবদ' [3:18]: the institute's own course, on offer for a Tk 10,000 fee"),
 "y_d9HG3i_wc": ("younus-ahmed-sami", "Bangladeshi worker in Singapore who runs the channel Younus Ahmed Sami", "views", ""),
 "tsamQLMNbY0": ("k-danger2-presenter", "Bangladeshi worker in Qatar who runs the channel K Danger2", "contact",
                 "Description: 'Whatsapp group link.https://chat.whatsapp.com/EranHPf5AmZKCo4TqEQwVb' (jobs-study roads/skills/seller-signs.csv). Invites contact only; no paid offer seen."),
 "6GcXpifBa3c": ("voice-of-rokon-narrator", "Narrator of Voice Of Rokon's video on BKTTC's plumbing course", "views", ""),
 "RDVgKRq8O2U": ("titu-dinajpur", "Man who sat the Dinajpur TTC driving admission test in September 2025 and runs Village life With Titu; repairs fridges for a living", "views", ""),
 "THXpsAxl-OE": ("bdjobs-brtc-applicant", "Man who went through the BRTC free driving course selection, on the channel bd.jobs", "views", ""),
 "jJDI9ytJr00": ("bus-terminal-bd-presenter", "Man who sat admission tests at the Bangladesh-German TTC on 22 June 2026 and runs Bus Terminal BD", "views", ""),
 "OzEQbyhDH3g": ("ekhon-tv-reporter", "Ekhon TV reporter on Feni TTC", "none", ""),
 "M_HUXOCWy74": ("somoy-tv-reporter", "Somoy TV reporter at the Dinajpur women's craft and farm training centre", "none", ""),
 "Z0py2FIXrr4": ("channel-24-presenter", "Channel 24 report on the Saudi skill test at Khulna TTC", "none", ""),
 "JeGw1xneORA": ("naim-pordeshe-ami", "Shahidul Islam Naim, took the Takamol loading and unloading test at BKTTC, runs Pordeshe Ami", "views", ""),
 "GH9JRuJtdck": ("GH9JRuJtdck-9393", "Trainer at an AC and fridge training centre, playing the examiner in a mock interview with a trainee", "sells",
                 "SK0011: the trainee says 'এখানে স্যার ট্রেনিং এর জন্য আসছি' [0:21], AC-fridge training at this centre; the trainer is the centre's staff"),
 "Es161w9EqWs": ("5min-jobcircular-presenter", "Presenter of 5 Minutes Job Circular touring BKTTC's Jordan sewing test rooms", "views", ""),
 "QdBBr91b1cg": ("tbs-caregiver-reporter", "The Business Standard's report on caregiver training", "none", ""),
 "Nm7LmShmOLE": ("jms-study-center-presenter", "Presenter of the channel JMS Study Center", "views", ""),
 "iRHt6MJ-3YQ": ("ttc-and-electronics-presenter", "Presenter of the channel Ttc and Electronics", "views", ""),
 "sDj5wMb8EpQ": ("im-japan-delegate", "IM Japan's delegate speaking at Manikganj TTC, to ATN Bangla", "none", ""),
 "oKcOmKEZyqM": ("oKcOmKEZyqM-1415", "Zakir from Bhanga, Faridpur, tile layer turned welder in Saudi Arabia, 15 months there in September 2025, free visa", "none", ""),
 "BDK9JGBMTJo": ("BDK9JGBMTJo-714e", "Tile layer from Sakhipur, Tangail, in Riyadh, six years tiling in Libya before", "none", ""),
 "Ip-5YX57qqk": ("new-life-welding-centre", "New Life Welding Training Center's own advert", "sells",
                 "'আমাদের ট্রেনিং সেন্টারে আপনি ৫০ হাজার টাকা খরচ করে ট্রেনিং নিলে' [1:05]; 'আমাদের নিচে দেওয়া নাম্বারে ফোন করেন' [1:16]"),
 "7P32MqK-v-8": ("explore-with-akash", "Vlogger who filmed the way to the women's enrolment office at Keraniganj TTC", "views", ""),
 "nsHBR7CEB20": ("manik-miah-official-presenter", "Manik Miah, worker in Saudi Arabia, own channel", "none", ""),
 "rkuo12among": ("asun-jiban-gori-presenter", "Bangladeshi vlogger in Riyadh showing car workshops", "sells",
                 "'আর যদি কাজ না পান আমাদের সাথে যোগাযোগ করেন, ইনশাল্লাহ কাজের ব্যবস্থা হয়ে যাবো' [4:30]: offers to arrange work"),
}
# fact -> (kind, when, counts, note, person override, who override, gain override, evidence override)
K = {
 "TR0057": ("own", "about 2019 to 2021", "", ""), "TR0058": ("own", "about 2021 or 2022", "", "'taka' is riyal; basic 'about 2550' unclear"),
 "TR0059": ("opinion", "", "", ""), "TR0060": ("opinion", "2026", "", "His reckoning of others' pay, not his own"),
 "TR0061": ("own", "2026", "", ""), "TR0062": ("opinion", "", "", "Advice"), "TR0063": ("heard", "", "", "General line about centres; no case named"),
 "TR0064": ("opinion", "", "", ""), "TR0065": ("opinion", "", "", ""), "TR0185": ("opinion", "", "", ""),
 "SK0001": ("opinion", "2026", "", "His reckoning; free visa = working outside sponsor"), "SK0002": ("own", "2026", "", "Identity"),
 "TR0066": ("opinion", "2024", "", "Addressed to viewers; general"), "TR0067": ("opinion", "2024", "", ""), "TR0068": ("opinion", "2024", "", ""),
 "TR0069": ("heard", "2024", "", "General site rates, no source"), "TR0070": ("heard", "2024", "", "General site rates, no source"),
 "TR0071": ("own", "2024 or before", "", "One beginner he taught"), "TR0142": ("opinion", "2023", "", ""), "TR0143": ("opinion", "2023", "", ""),
 "SK0009": ("own", "2023", "", "Identity"),
 "TR0072": ("own", "before 2021", "sk-saudi-trade-stories", ""), "TR0073": ("own", "2021 to 2025", "sk-saudi-pay-gap", "Day rate as helper then as fitter"),
 "TR0074": ("own", "2025", "", ""), "TR0075": ("own", "2021", "", ""), "TR0076": ("own", "2025", "", ""), "TR0077": ("opinion", "", "", ""),
 "SK0006": ("own", "2021", "", ""), "SK0007": ("own", "", "", "Identity"),
 "TR0078": ("saw", "2021", "sk-saudi-pay-gap", "Rates on his own crew (Urdu, 12:49)"), "TR0079": ("saw", "2021", "", ""), "TR0202": ("saw", "2021", "", ""),
 "TR0080": ("heard", "2026", "", "General price claim"), "TR0081": ("heard", "2026", "", ""), "TR0082": ("heard", "2026", "", "How centres work, no case named"),
 "TR0083": ("opinion", "2026", "", ""), "TR0084": ("heard", "2026", "", ""), "TR0085": ("heard", "2026", "", "A message he says he got"),
 "TR0086": ("opinion", "2026", "", "Plan for his own future"), "TR0190": ("opinion", "2026", "", "Plan for his own future"),
 "TR0087": ("heard", "2026", "", "Centre's fee as the reporter gives it"),
 "TR0088": ("saw", "2026", "", "Seller's claim about his own students", "safe-scan-staff", "Someone at Safe Scan Technical Training Centre, Narayanganj", "sells",
            "Narrator [4:09]: 'বেসিক থেকে অ্যাডভান্স পর্যায়ে প্রশিক্ষণ নিতে খরচ হয় ২৫ থেকে ৩৫ হাজার টাকা' (the centre sells the course)"),
 "TR0089": ("own", "2026", "", "Institution's own course"), "TR0090": ("own", "2026", "", ""), "TR0198": ("own", "2026", "", ""), "TR0199": ("own", "2026", "", ""),
 "TR0091": ("opinion", "2025", "", "'মনে হয়' (I think)"),
 "TR0092": ("heard", "2026", "", "What an excavator driver told him"), "SK0003": ("opinion", "2026", "", "A 'guarantee'"),
 "TR0093": ("opinion", "2025", "", "Promise by the narrator"),
 "TR0094": ("own", "2025", "", "", "rokon-plumbing-trainee-1", "BKTTC plumbing trainee (Voice Of Rokon)", "none", ""),
 "TR0095": ("opinion", "2025", "", "Plan for his own future", "rokon-plumbing-trainee-2", "Another BKTTC plumbing trainee (Voice Of Rokon)", "none", ""),
 "TR0096": ("saw", "2025", "", "Crowd he saw"), "TR0097": ("own", "2025", "", ""), "TR0098": ("heard", "2025", "", ""), "TR0196": ("own", "2025", "", "What the panel told him"),
 "TR0099": ("own", "2026", "", ""), "TR0100": ("heard", "2026", "", "Course structure stated generally"), "TR0101": ("heard", "2026", "", ""), "TR0102": ("own", "2026", "", ""),
 "TR0103": ("own", "2026-06-22", "", ""), "TR0104": ("saw", "2026-06-22", "", ""),
 "TR0105": ("heard", "2024", "", "Not cited in the doc"), "TR0106": ("saw", "2025", "", "Reporter's own visit"),
 "TR0107": ("heard", "2026", "", "Allegation reported"), "TR0108": ("heard", "2026-11-15", "", ""),
 "TR0186": ("official", "2026", "", "Reads the compliance report"), "TR0187": ("official", "2026", "", "Reads the compliance report"), "TR0188": ("official", "2026", "", "Reads the compliance report"),
 "TR0189": ("opinion", "2026", "", "Denial", "khulna-ttc-principal", "Principal of Khulna TTC, to Channel 24", "none", ""),
 "TR0109": ("own", "2025", "", ""), "TR0110": ("own", "2025", "", ""), "TR0111": ("own", "2025", "", ""), "TR0112": ("own", "2025", "", "Steps he followed"),
 "TR0113": ("own", "2025", "", ""), "TR0156": ("own", "2025", "", ""), "TR0157": ("own", "2025", "", "Form he read"), "SK0010": ("own", "2025", "", "Identity"),
 "TR0114": ("own", "2024", "", "Staged mock interview"), "TR0115": ("own", "2024", "", "Staged mock interview"),
 "SK0011": ("own", "2024", "", "Seller evidence for the trainer", "GH9JRuJtdck-trainee", "Trainee from Sirajganj in the mock interview", "none", ""),
 "TR0116": ("saw", "2023", "", ""), "TR0117": ("saw", "2023", "", ""), "TR0195": ("saw", "2023", "", ""),
 "TR0118": ("heard", "2026", "", ""), "TR0119": ("heard", "2026", "", "Report's figure for Bhorosha Care"),
 "TR0120": ("opinion", "2026", "", "", "bhorosha-head", "Head of Bhorosha Care institute, Mirpur, Dhaka", "sells",
            "Report [2:41]: 'গেল পাঁচ বছরে 352 জনকে চাকরি দিয়েছে ভরসা কেয়ার' (the institute trains carers and places them in jobs)"),
 "TR0121": ("heard", "2026", "", "Someone in the report says so"), "TR0194": ("heard", "2026", "", ""),
 "TR0122": ("heard", "2025", "", "No centre named"), "TR0193": ("heard", "2025", "", "No centre named"),
 "TR0191": ("official", "2022 or 2025", "", "Reads a notice; year 2022 in transcript, 2025 in captions"), "TR0192": ("official", "2022 or 2025", "", ""),
 "SK0013": ("official", "2022 or 2025", "", "Closing date conflict, see facts.csv note"),
 "TR0123": ("heard", "2025", "", "Rule from a channel; BKTTC's notice TR0041 backs it"), "TR0124": ("heard", "2025", "", ""),
 "TR0125": ("own", "2026", "", "His organisation's figure"), "TR0126": ("own", "2026", "", ""), "TR0127": ("own", "2026", "", ""),
 "TR0128": ("own", "2024 to 2025", "sk-saudi-trade-stories", ""), "TR0129": ("own", "2024 to 2025", "", ""),
 "TR0130": ("own", "2024 to 2025", "sk-saudi-pay-gap", "Hourly pay as helper then as welder"), "TR0131": ("own", "2024 to 2025", "", ""),
 "TR0132": ("own", "2024", "", ""), "TR0133": ("own", "2024", "", ""), "TR0134": ("opinion", "", "", ""), "TR0135": ("own", "2024", "", ""),
 "TR0136": ("heard", "2025", "", "General: 'বহুত আছে'"), "TR0200": ("opinion", "", "", ""), "TR0201": ("own", "2024 to 2025", "", ""),
 "SK0004": ("own", "2025", "", ""), "SK0005": ("own", "", "", "Identity"), "SK0012": ("own", "2024", "", ""),
 "TR0137": ("own", "before 2021", "sk-saudi-trade-stories", ""), "TR0138": ("opinion", "2021", "", ""),
 "TR0139": ("heard", "2021", "", "General rates; speaker labels unreliable"), "TR0140": ("heard", "2021", "", "General rates; speaker labels unreliable"),
 "TR0141": ("own", "2021", "sk-saudi-pay-gap", "His own monthly take as tiler"), "TR0183": ("own", "2021", "", ""),
 "TR0184": ("saw", "2021", "sk-saudi-pay-gap", "His own helper's pay"), "SK0008": ("own", "", "", "Identity"),
 "TR0144": ("opinion", "2024", "", "Seller's promise"), "TR0145": ("opinion", "2024", "", "Seller's promise"),
 "TR0146": ("heard", "2026", "", "Fee as he gives it; no official fee list found"), "TR0147": ("heard", "2026", "", ""), "TR0197": ("saw", "2026", "", ""),
 "TR0148": ("opinion", "2021", "", ""), "TR0149": ("opinion", "2021", "", "Advice"), "TR0150": ("heard", "2021", "", "Word meaning"),
 "TR0151": ("heard", "2021", "", "Word meaning"), "TR0152": ("opinion", "2021", "", ""),
 "TR0153": ("opinion", "2023", "", "Not cited in the doc"),
}
doc = open(os.path.join(G, "doc.md")).read()
rows = []
for r in csv.DictReader(open(os.path.join(G, "facts.csv"))):
    if not r["saved_file"].startswith("yt-"):
        continue
    vid = r["saved_file"][3:-3]
    person, who, gain, ev = V[vid]
    k = K[r["id"]]
    kind, when, counts, note = k[:4]
    if len(k) > 4:
        person, who, gain, ev = k[4], k[5], k[6], k[7]
    m = re.search(r"[?&]t=(\d+)s", r["url"]); sec = int(m.group(1)) if m else None
    s = src["yt-" + vid]
    rows.append({"claim_id": "SKC" + r["id"], "fact": r["id"], "video": vid,
                 "channel": s["publisher"].replace(" (YouTube)", ""), "date": s["page_date"], "person": person, "who": who,
                 "kind": kind, "gain": gain, "seller_evidence": ev, "when": when, "claim": r["claim"], "quote": r["quote"],
                 "second": f"{sec//60}:{sec%60:02d}" if sec is not None else "", "note": note,
                 "cited": "yes" if f"{r['id']}" in doc else "no", "counts": counts})
with open(OUT, "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(len(rows))
