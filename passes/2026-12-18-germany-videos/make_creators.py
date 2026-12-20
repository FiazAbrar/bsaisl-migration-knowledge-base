"""Counts each channel's track record from claims.csv and joins the trust notes written by hand
(TRUST below). Run from this folder. Writes creators.csv."""
import csv, collections
rows = list(csv.DictReader(open('claims.csv')))
SELLS = {
 'Aim Genius - Ausbildung in Germany': 'German courses (the trainee and the hotel worker on it work for or with the school)',
 'Life360 Germany': 'German courses; the engineer interviewed is a customer',
 'Rakibul on Point': 'paid application services ("I have some services")',
 'Mk Haque': 'prepares students for applications; business email',
 'Bindu Cristiano': 'nothing sold seen; invites WhatsApp and Facebook messages',
 'tGal': 'licensed recruiting agency',
}
TRUST = {
 'Rokon on the Road': ('high', 'Own costs, work and waits, item by item; 8 of 9 checked figures right (uni-assist EUR 70, not 75); sells nothing; generalises in 2 of 47 claims.'),
 'Asif Rahaman': ('high', 'His own budget and his interviewees\' own cases; 9 of 12 checked right, 1 out of date, 2 wrong (radio fee split, "10% tax" on training pay). His EUR 863 budget uses the under-30 insurance price though he says he pays EUR 260-270: use his figures as his, not as a rule.'),
 'Mk Haque': ('medium', 'All 12 checked claims right, mostly read from the portal and embassy list; but he prepares students for a living and rarely speaks from his own case (2 of 22). Use the official page; him only for practical detail.'),
 'Rakibul on Point': ('medium', '13 of 14 checked right, but sells application services, speaks from no own case (0 of 24) and contradicted himself on students and spouses flying together within nine days. Never the only source for a sentence.'),
 'Life360 Germany': ('low (host) / high (interviewee)', 'The host sells German courses, got the Opportunity Card points route wrong (no degree needed, he said), and his channel gives three waits for one case (title 45 days, the man nine months, the host 15). The engineer he interviews: 5 of 5 checked right, own case; told as one customer\'s case.'),
 'Sajjadur Rahman': ('medium', 'His own costs and pay: 4 of 5 checked right, 1 out of date. But 16 of 37 claims are opinion and 9 hearsay, and his nursing lines rest on 15 hours in a care home and phone calls; not a nursing trainee. Own figures yes, sweeping lines no.'),
 'Bindu Cristiano': ('high', 'Own bill for a 2026 bachelor\'s student; 2 of 3 checked right (blocked sum), uni-assist sum EUR 15 off; invites messages but nothing sold seen.'),
 'Bengal to Germany': ('low for Bangladesh', '6 of 7 checked right, but she is in India and her embassy steps don\'t fit Bangladesh; she leaves out that only the Federal Employment Agency could recruit nurses from Bangladesh.'),
 'Bristy & Baker Vlogs': ('medium', '3 of 3 checked right, but all 8 claims are general advice from 2023 and the amounts are out of date.'),
 'Mithila Traveller': ('low', '2 of 3 checked right; says a volunteer certificate qualifies for nursing training, which the law does not say; no own case; unsure of her own facts.'),
 'Aim Genius - Ausbildung in Germany': ('low', 'Sells German courses; 0 of 3 checked right (B2 for nursing, deduction rates, EUR 13 below the minimum wage). Own cases of its staff and customers usable only as one person\'s case.'),
 'Nurse Cosmos': ('low', '0 of 3 checked right: presents an agency fee charged to the trainee as normal (void in German law) and agency routes for nurses while only the Federal Employment Agency could recruit. Not used.'),
}
C = collections.defaultdict(list)
for r in rows: C[r['channel']].append(r)
cols = ['channel','people','claims','own','saw','heard','opinion','official','checked','right','wrong','out_of_date','sells','opinion_share','trust','reason']
out = []
for ch, rs in sorted(C.items(), key=lambda x: -len(x[1])):
    k = collections.Counter(r['kind'] for r in rs); v = collections.Counter(r['verdict'] for r in rs)
    chk = v['right'] + v['wrong'] + v['out of date']
    people = sorted({p for r in rs for p in r['person'].split(';')})
    t = TRUST.get(ch, ('no score', 'fewer than three claims an official source can check; judged claim by claim') if chk < 3 else ('?', '?'))
    out.append(dict(channel=ch, people='; '.join(people), claims=len(rs), own=k['own'], saw=k['saw'], heard=k['heard'], opinion=k['opinion'], official=k['official'],
        checked=chk, right=v['right'], wrong=v['wrong'], out_of_date=v['out of date'], sells=SELLS.get(ch, 'nothing seen' if all(r['gain'] != 'sells' for r in rs) else 'see claims'),
        opinion_share='%d%%' % round(100 * k['opinion'] / len(rs)), trust=t[0], reason=t[1]))
with open('creators.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, cols); w.writeheader(); w.writerows(out)
for o in out: print(o['channel'], o['checked'], o['trust'])
