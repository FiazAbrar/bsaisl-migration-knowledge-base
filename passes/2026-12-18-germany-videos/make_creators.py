"""Counts each speaker's track record from claims.csv and joins the seller evidence and trust
notes written by hand (SELLS, TRUST below). One row per person, not per channel (METHOD-videos.md 6).
Checkable verdicts: right, partly right, wrong, out of date, against the law, against official advice.
"can't settle" and "no official fact" are not checkable. Run from this folder. Writes creators.csv."""
import csv, collections
rows = list(csv.DictReader(open('claims.csv')))
# seller evidence: what is sold, and where it is said (video and second, or description text)
SELLS = {
 'rakibul-onpoint': 'paid application services: "হ্যাঁ আমার কিছু সার্ভিস আছে" (yes, I have some services), BjHhk8BoMQc about 10:00 (times estimated)',
 'imtiaz-haque-mkhaque': 'prepares students for applications: "আমার যে স্টুডেন্ট গুলা ক্যারিয়ার প্রিপেয়ার" (the students I prepare), 76cyfZy11OE 31:16',
 'life360-host': 'German courses: "আমাদের যে জার্মান ল্যাঙ্গুয়েজ কোর্স আছে" (our German course), s3tlPCFS1nw 6:45; "আমাদের যে নাম্বারগুলো আছে সেখানে হোয়াটসঅ্যাপ করতেছেন" (people WhatsApp our numbers), z8IpIP3yZNc about 0:30',
 'tuhin-oc-engineer-2025': 'customer of the host\'s German course: "এরপরে আপনার থেকে কোর্স কিনলাম" (then I bought the course from you), 5CWpMNaOqek 3:09',
 'aimgenius-hotel-man': 'German courses at the channel\'s school: "আমাদের সাথে জার্মান ল্যাঙ্গুয়েজ শিখতে পারবেন ... আমাদেরকে নক করতে পারেন" (learn German with us, contact us), aquq2WGYxz8 4:03-4:29',
 'khadija-usedom-2026': 'on the course seller\'s channel: "ভর্তি হতে হোয়াটসঅ্যাপ করুন" (WhatsApp to enrol), _HOlnYah1mw 3:18',
 'bindu-cristiano-bachelor-2026': 'contact only, nothing sold seen: invites questions on Facebook, WhatsApp or Instagram, e1Ch3IQDa6U 11:02',
 'rakib-khan-tgal': 'recruiting agency: says he holds a recruiting licence, sKULa9EvWA0',
}
TRUST = {
 'rokon-masters-2026': ('high', 'Own costs, work and waits, item by item; 8 of 9 checked right (uni-assist EUR 70, official 75); sells nothing; generalises in 3 of 47 claims.'),
 'asif-rahaman-stuttgart-2023': ('medium', '5 of 8 checked right, 1 partly (mini-job "no social contributions"), 1 out of date, 1 wrong (radio fee split). His EUR 863 budget uses the under-30 health price though he says he pays EUR 260-270: use his figures as his, with that caveat. Sells nothing.'),
 'ishraq-yasin-chowdhury-pflege-2025': ('high', 'Nursing trainee on Asif Rahaman\'s channel; 3 of 3 checked right; own case; sells nothing (Asif links his Facebook page).'),
 'sajjadur-trainee-2024': ('medium', 'His own costs and pay: 4 of 5 checked right, 1 out of date. But 16 of 37 claims are opinion and 9 hearsay, and his nursing lines rest on 15 hours in a care home and phone calls; not a nursing trainee. Own figures yes, sweeping lines no.'),
 'tuhin-oc-engineer-2025': ('medium', '5 of 5 checked right, own case, but a customer of the host\'s German course, filmed on the seller\'s channel: told as one customer\'s case, never the only source for a pattern.'),
 'satwiki-das-india': ('medium', '7 of 7 checked right, but she is in India and her embassy and translator steps don\'t fit Bangladesh; she leaves out that only the Federal Employment Agency could recruit nurses from Bangladesh. Use the official sources; her only for practical detail.'),
 'bristy-baker-presenter': ('medium', '3 of 3 checked right, but all 8 claims are general advice from 2023 and the amounts are out of date; no own case, so each claim is judged as heard.'),
 'rakibul-onpoint': ('low', 'Sells application services and talks about applying: low by the seller rule. 11 of 13 checkable right, 1 partly, 1 wrong (students and spouses can\'t fly together, which he contradicted himself nine days earlier); 1 can\'t settle. No own case (0 of 24). Never the only source for a sentence.'),
 'imtiaz-haque-mkhaque': ('low', 'Prepares students for applications and talks about applying: low by the seller rule. All 12 checked claims right, mostly read from the portal and embassy list; 2 of 22 from his own case. Use the official page; him only for practical detail.'),
 'life360-host': ('low', 'Sells German courses; 4 of 6 checked right, 2 wrong: the Opportunity Card points route needs no qualification, he said, and Tk 16-17 lakh blocked in October 2026, where the rule is about Tk 19 lakh. His channel gives three waits for one case (title 45 days, the man nine months, the host 15).'),
 'mithila-traveller-presenter': ('low', '2 of 3 checked right; says a volunteer certificate qualifies for nursing training, which the law does not say; no own case; unsure of her own facts.'),
 'nurse-cosmos-presenter': ('low', '1 wrong (B1 for the nurse licence; the rule is B2) and 2 that present an unlawful agency charge as normal (only the employer may pay for a training placement; only the Federal Employment Agency may recruit nurses from Bangladesh). Not used.'),
}
CHECK = ['right', 'partly right', 'wrong', 'out of date', 'against the law', 'against official advice']
P = collections.defaultdict(list)
for r in rows:
    for p in r['person'].split(';'):
        P[p.strip()].append(r)
cols = ['person','channel','claims','own','saw','heard','opinion','official','checked','right','partly_right','wrong','out_of_date','against_law_or_advice','cant_settle','sells','opinion_share','trust','reason']
out = []
for p, rs in sorted(P.items(), key=lambda x: -len(x[1])):
    k = collections.Counter(r['kind'] for r in rs); v = collections.Counter(r['verdict'] for r in rs)
    chk = sum(v[c] for c in CHECK)
    gains = {r['gain'] for r in rs}
    sells = SELLS.get(p, 'nothing seen' if gains <= {'views', 'none'} else 'see claims')
    t = TRUST.get(p) or (('no score', 'fewer than three checkable claims; judged claim by claim') if chk < 3 else ('?', '?'))
    out.append(dict(person=p, channel='; '.join(sorted({r['channel'].strip() for r in rs})), claims=len(rs),
        own=k['own'], saw=k['saw'], heard=k['heard'], opinion=k['opinion'], official=k['official'],
        checked=chk, right=v['right'], partly_right=v['partly right'], wrong=v['wrong'], out_of_date=v['out of date'],
        against_law_or_advice=v['against the law'] + v['against official advice'], cant_settle=v["can't settle"],
        sells=sells, opinion_share='%d%%' % round(100 * k['opinion'] / len(rs)), trust=t[0], reason=t[1]))
with open('creators.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, cols); w.writeheader(); w.writerows(out)
for o in out: print(o['person'], o['checked'], o['trust'])
