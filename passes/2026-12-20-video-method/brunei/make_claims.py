"""Build claims.csv from claims-draft.csv with hand classification (20 Dec 2026). No API."""
import csv, os
HERE = os.path.dirname(os.path.abspath(__file__))
COLS = "claim_id,video,channel,date,source,cited,second,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,note,seller_evidence,counts".split(",")

ARIF = ("arif-bdarif-brunei", "Arif, Bangladeshi about five years in Brunei by February 2023 (from about 2018), who runs BdArif Bruneii; says he is now 'in business' there, business not named", "views")
SHER = ("mfb-sherpur-worker", "Bangladeshi from Sherpur, about three and a half years in Brunei, met at the national mosque by the Man From Bangladesh channel; never says his own job, pay or what he paid", "none")
MFBP = ("mfb-presenter", "Presenter of Man From Bangladesh, a visitor to Brunei for five or six days on a visit visa", "views")
RATAN = ("ratan-brunei-driver", "Ratan, Bangladeshi driver 12 years in Brunei who drove the Man From Bangladesh presenter around for hire and gave his number", "sells")
NOYAN = ("noyanroshni-presenter", "The man who runs NoyanRoshni, a channel about Brunei; passes on what a friend at a local Brunei agency told him; doesn't say his own job", "contact")
HAS = ("hasibur-brunei", "Hasibur Rahman, construction worker in Brunei paid by the day, own channel Probashi Hasibur; a relative by marriage (Sohag) brought him", "contact")
SUM = ("sumon-khan-brunei", "Sumon Khan, in Brunei from about 2015 for seven or eight years (construction, then oil and gas), back in Bangladesh by 2024; own channel", "views")
VDN = ("vdn-jobs-presenter", "Presenter of VDN Jobs, an Indian channel", "sells")
SHA = ("probashi-shahin-presenter", "Presenter of the Probashi Shahin channel, who speaks of living in Romania, not Brunei", "views")
JR = ("jamuna-boesl", "Jamuna TV reporter (Rabbi Siddiqui)", "none")
JV = ("boesl-victims", "Applicants to BOESL for Brunei cheated through a fake link (Jamuna TV); same id as the dalal-scams pass", "none")

HAS_EV = "7Nc1h_zmpsk 2:28: 'সেই ক্ষেত্রে আমার সাথে যোগাযোগ করতে পারেন, ইনশাল্লাহ আমি চেষ্টা করব' and 2:38 'ডিসক্রিপশন বক্সে আমার WhatsApp নাম্বার দিয়ে দেবো'; opens with 'যারা বিদেশে আসতে চাচ্ছেন কোন মাধ্যম পাচ্ছেন না' (0:08). Offers to try to help people come; no price or paid offer said, so contact, not sells."
RATAN_EV = "V2yNrb-al9Q 9:10: 'পার ডে ৬০ ডলার, ৭০ ডলার, ৮০ ডলার হয়' (car hire per day), 8:58 the presenter: 'আপনি যদি থাকতে চান, উনি সেই সাপোর্টে দিতে পারবে', 9:19 phone number given. Sells car hire and hotel help to visitors, not jobs or visas."
NOYAN_EV = "gqkwVPYRocY 4:23: 'যাদের হোয়াটসঅ্যাপ করেন বা কল দেন, আমার যদি না পান কল বা এসএসএমএস দিয়ে রাখবেন'. Invites messages; no offer seen."
VDN_EV = "xXRumdu5dds 181s: 'WhatsApp पर कांटेक्ट करके कुछ चार्जेस यहां पर लगते हैं प्रोसेसिंग के लिए' (charges for checking a visa on WhatsApp)."

# claim_id: (who-tuple, kind, when, road, job, topic, doubt, claim (None = keep), quote (None = keep), second (None = keep), note, counts)
C = {
"B0001": (ARIF, "opinion", "", "", "", "finding work", "", "Arif says newcomers may sit one or two months without work at first, and tells them not to worry (February 2023)", None, None, "General line; his own case is B0001b", ""),
"B0001b": (ARIF, "own", "on arrival, about 2018", "", "", "finding work", "", "Sitting without work for the first month or two happened to Arif too when he came (fact VY0002)", "আমাদেরও এরকম হইছে, আমারও", "361", "Split from B0001: his own case", "bn-workers"),
"B0002": (ARIF, "own", "his first two years, about 2018 to 2020", "", "", "pay", "", None, None, None, "Own case; general line that newcomers can only earn the basic is his opinion", "bn-workers"),
"B0003": (ARIF, "heard", "2023", "", "", "finding work", "transcript garbled at this point", None, None, None, "General; a caller told him the day before that newcomers on a supply company were not taken on by any firm and put in a small tin room (4:45), also heard", ""),
"B0004": (ARIF, "opinion", "", "", "", "housing", "", None, None, None, "Why companies house workers at the site: his view; his own wooden room is B0004b", ""),
"B0004b": (ARIF, "own", "about 2018 to 2023", "", "", "housing", "", "Arif lived in a wooden room at the site while working for a big company; at Falau the rooms were big steel rooms with AC (facts VY0003, VY0004)", "আমি বড় এক কোম্পানিতে কাজ করছি, কাঠের ঘরে ছিলাম", "319", "Split from B0004", ""),
"B0005": (ARIF, "opinion", "2023", "", "construction labourer", "pay", "worked example at Tk 80 a dollar; a 30-day month assumes Sunday work", None, None, None, "His sum, not his pay; he says the basic is BND 20 'now' (1:29)", ""),
"B0006": (ARIF, "heard", "2023", "", "", "pay", "from people he talks to in business; overtime figure garbled ('900, 1000 taka')", None, None, None, "", ""),
"B0007": (ARIF, "own", "his first two years, about 2018 to 2020", "", "", "finding work", "", None, None, None, "Own; 'matters most on a supply company' is his opinion", ""),
"B0008": (ARIF, "heard", "", "", "", "housing", "", "Arif says small supply companies keep workers at the site on a generator, with no mains power; houses rented away from the site have power (February 2023)", None, None, "His own rooms are B0004b; the draft's 'saw' covered the Falau rooms only", ""),
"B0009": (JV, "own", "2026, reported September 2026", "", "", "scam", "Transcript gives Tk 11,050, YouTube captions Tk 1,150; number not used", None, None, None, "Same speaker as dalal-scams SC0091 (boesl-victims)", "bn-boesl"),
"B0010": (JR, "saw", "2026, reported September 2026", "", "", "scam", "group figures from the reporter's narration", "The Jamuna TV report says victims of the fake BOESL Brunei link lost Tk 10,000, 50,000 or 90,000 each, and they ask how their details on BOESL's own site reached the fraudsters", None, None, "Reporter's summary; the 17,000 / 25,000 / 84,000 are the victim's (B0010b)", ""),
"B0010b": (JV, "saw", "2026, reported September 2026", "", "", "scam", "", "A victim says the men with him lost Tk 17,000, 25,000 and up to 84,000, and the message came to the number he gave BOESL", "ওনাদের একজনের ১৭,০০০, ২৫,০০০, একজন ভাইয়া আছে ৮৪,০০০ টাকা পর্যন্ত নিয়ে গেছে", "142", "Split from B0010", ""),
"B0011": (SHER, "heard", "2026", "", "construction labourer", "pay", "not his own pay", None, None, None, "", ""),
"B0012": (SHER, "heard", "2026", "", "construction labourer", "pay", "'আমার হাজিরাও বন্ধ' (my day's pay stops too) may be his own case, but he never says where he works", None, None, None, "", ""),
"B0013": (SHER, "opinion", "2026", "", "", "living costs", "", None, None, None, "His estimate of the floor; room 'is the company's' is general", ""),
"B0014": (SHER, "heard", "2026", "", "", "cost", "'তারপরেও বলে' (still they say); at 4:58 he says 5 or 6 lakh", None, None, None, "", ""),
"B0015": (RATAN, "heard", "2026", "", "", "cost", "no case of his own", "Ratan, a driver 12 years in Brunei, says brokers take Tk 2.5 to 4 lakh when two or three brokers are involved (January 2026)", None, None, "", ""),
"B0016": (RATAN, "opinion", "2026", "", "", "cost", "", None, None, None, "", ""),
"B0017": (SHER, "heard", "2026", "", "construction labourer", "pay", "not his own pay", None, None, None, "", ""),
"B0018": (RATAN, "opinion", "2026", "", "", "cost", "", None, None, None, "", ""),
"B0019": (SHER, "opinion", "2026", "", "construction worker", "pay", "", None, None, None, "Merges B0011, B0012, B0013, B0017", ""),
"B0020": (MFBP, "saw", "January 2026 or just before", "", "", "law", "speaker uncertain: the 'I met one yesterday' line is probably the presenter (the cigarette lines that follow are his), possibly the Sherpur man", "The presenter met a Bangladeshi who says he has worked illegally in a graveyard for eight years; people come in through Malaysia and from Singapore; the presenter warns that being caught brings hard punishment and even smoking in the wrong place a fine", None, None, "The warning is opinion (B0020 kept as saw for the meeting only)", ""),
"B0021": (RATAN, "opinion", "2026", "", "", "feelings", "the 'little entertainment' line is the presenter's, agreed by the driver", None, None, None, "", ""),
"B0022": (NOYAN, "heard", "2024", "", "", "papers", "", None, None, None, "From a friend at a Brunei agency", ""),
"B0023": (NOYAN, "heard", "2024", "", "", "papers", "", None, None, None, "", ""),
"B0024": (NOYAN, "heard", "2024", "", "", "papers", "", None, None, None, "", ""),
"B0025": (NOYAN, "heard", "2024", "", "", "papers", "", None, None, None, "", ""),
"B0026": (NOYAN, "heard", "2024", "", "", "papers", "", None, None, None, "", ""),
"B0027": (NOYAN, "heard", "2024", "", "", "papers", "", None, None, None, "", ""),
"B0028": (NOYAN, "heard", "2024", "", "", "papers", "", None, None, None, "", ""),
"B0029": (HAS, "own", "2026 (pay day filmed; uploaded 9 October 2026)", "", "construction worker", "pay", "", None, None, None, "Pay slip on screen", "bn-workers;bn-workers-pay"),
"B0030": (HAS, "own", "2026 (uploaded 9 October 2026)", "", "construction worker", "money home", "", None, None, None, "", ""),
"B0031": (HAS, "own", "2026 (uploaded 9 October 2026)", "", "construction worker", "money home", "", None, None, None, "", ""),
"B0032": (HAS, "own", "2026 (uploaded 9 October 2026)", "", "construction worker", "money home", "name of the remittance shop unclear in the audio", None, None, None, "", ""),
"B0033": (HAS, "heard", "2026", "", "construction worker", "pay", "speaks of companies to 'you', not of his own pay", None, None, None, "", ""),
"B0034": (HAS, "heard", "2026", "", "construction worker", "cost", "speaks to 'you', doesn't say he paid them himself", "The same worker says the worker pays for the medical and the insurance himself (April 2026); he doesn't say what he paid", None, None, "The old doc line said he paid them himself: not in the video", ""),
"B0035": (HAS, "heard", "2026", "", "construction worker", "leave", "", None, None, None, "", ""),
"B0036": (HAS, "heard", "2026", "", "construction worker", "workdays", "", None, None, None, "", ""),
"B0037": (HAS, "opinion", "2026", "", "construction worker", "living costs", "'নরমালি' (normally): his estimate", None, None, None, "", ""),
"B0038": (HAS, "own", "2026", "", "", "contact", "", None, None, None, "What he gains, not a fact about Brunei", ""),
"B0039": (HAS, "heard", "2026", "", "construction worker", "housing", "", None, None, None, "", ""),
"B0040": (HAS, "opinion", "2026", "", "construction worker", "advice", "", None, None, None, "", ""),
"B0041": (SUM, "own", "2024 (interview on the 10th, a puja holiday: October 2024)", "", "construction worker", "BOESL", "", None, None, None, "", "bn-boesl"),
"B0042": (SUM, "own", "October 2024", "", "construction worker", "BOESL", "", None, None, None, "", ""),
"B0043": (SUM, "own", "October 2024", "", "construction worker", "BOESL", "'সেটা আর হইলো না' is about the priority or on-the-spot selection he hoped for; he went expecting rejection; final result not given", "Sumon Khan, seven or eight years in Brunei before, hoped for priority or selection at the BOESL interview for that; it didn't happen, and nobody asked for proof of his years (facts VY0005, VY0006). The video doesn't give a final result.", "তো সেটা আর হইলো কই, সেটা আর তো আর হইলো না", None, "The old claim 'wasn't picked' says more than the video", ""),
"B0044": (SUM, "opinion", "October 2024", "", "", "BOESL", "says he was 95% sure before going, from what earlier applicants told him", None, None, None, "", ""),
"B0045": (SUM, "own", "about 2015", "", "construction worker", "skills", "", None, None, None, "", ""),
"B0046": (SUM, "own", "October 2024", "", "construction worker", "BOESL", "went in expecting rejection; result only implied", None, None, None, "", ""),
"B0047": (SUM, "own", "October 2024", "", "construction worker", "BOESL", "'priority' is what he read in the notice; notice wording not shown", None, None, None, "", ""),
"B0048": (SUM, "own", "October 2024", "", "construction worker", "BOESL", "", None, None, None, "", ""),
"B0049": (SUM, "own", "about 2017 onwards", "", "construction and oil and gas", "pay", "", "Sumon Khan moved from company to company to raise his pay; he could because his Malay boss gave him a letter each time, so he joined big companies as supplied labour or a subcontractor (fact VY0008)", "আমার বস ছিল এক মালায়ু, সে আমাকে লেটার দিলে আমি ম্যানপাওয়ার সাপ্লাই কিংবা সাবকন হিসেবে বিভিন্ন বড় বড় কোম্পানিতে জয়েন করতে পারতাম", None, "Own part; the general line is B0049b", ""),
"B0049b": (SUM, "heard", "", "", "", "pay", "", "Sumon Khan says pay mostly stays put unless you change company, and some people have worked 15 to 20 years in one company without a raise (fact VY0009)", "এমনও আছে ১৫-২০ বছর যাবত একই কোম্পানি দিয়ে কাজ করে কোন কোন স্যালারি বাড়ছে না", "660", "Split from B0049", ""),
"B0050": (SUM, "opinion", "", "", "construction worker", "workday", "", None, None, None, "General line from his own years; that he himself did every kind of work is in B0051", ""),
"B0051": (SUM, "own", "2015 to 2017", "", "construction worker", "finding work", "", None, None, None, "", "bn-workers"),
"B0052": (VDN, "opinion", "2026", "", "", "scam", "Indian channel, Hindi; a seller of visa checks", None, None, None, "", ""),
"B0053": (SHA, "heard", "2026", "", "", "cost", "calls Brunei a European country; speaks of Romania as where he is; no source", None, None, None, "", ""),
"B0054": (SHA, "heard", "2026", "", "construction worker", "finding work", "he calls Brunei a European country; no source for his figures", None, None, None, "", ""),
}
EV = {"hasibur-brunei": HAS_EV, "ratan-brunei-driver": RATAN_EV, "noyanroshni-presenter": NOYAN_EV, "vdn-jobs-presenter": VDN_EV}

draft = list(csv.DictReader(open(os.path.join(HERE, "claims-draft.csv"), encoding="utf-8")))
byid = {r["claim_id"]: r for r in draft}
out = []
order = []
for r in draft:
    order.append(r["claim_id"])
    for s in ("b",):
        if r["claim_id"] + s in C:
            order.append(r["claim_id"] + s)
for cid in order:
    base = byid.get(cid) or byid[cid[:-1]]
    (pid, who, gain), kind, when, road, job, topic, doubt, claim, quote, second, note, counts = C[cid]
    row = {k: base.get(k, "") for k in COLS}
    row.update(claim_id=cid, person=pid, who=who, kind=kind, gain=gain, when=when, road=road, job=job or base.get("job", ""),
               topic=topic, doubt=doubt, note=note, counts=counts, seller_evidence=EV.get(pid, ""))
    if cid not in byid:
        row["source"] = base["source"] + " (split)"
    if claim: row["claim"] = claim
    if quote: row["quote"] = quote
    if second: row["second"] = second
    row["repeats"] = ""
    out.append(row)
assert set(byid) <= {r["claim_id"] for r in out}
with open(os.path.join(HERE, "claims.csv"), "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=COLS)
    w.writeheader(); w.writerows(out)
print(len(out), "rows")
