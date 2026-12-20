"""Writes creators-C.csv: one row per person in classified-C.csv. Run from this folder."""
import csv, collections
R = list(csv.DictReader(open('classified-C.csv', encoding='utf-8')))
P = collections.OrderedDict()
for r in R: P.setdefault(r['person'], []).append(r)
REASON = {
 'nuruzzaman-singapore': "Most of what the guide's Singapore part said came from him. Own case: sent home after his first year, back in the same company, trouble in his second year. 38 of his claims are heard or opinion; his two checkable rules are right or partly right (2028 change; 40-day transfer window). Overtime 'most give two hours' (Jan 2025) against 'hundreds give none' (Aug 2026). His case yes, his rates as his view.",
 'tuhin-singapore-supply': "Own supply-company case (S$16 + 2, lorry at 4:30, S$100 a month deductions); 3 of 3 checked pay sums right (S$468, overtime 1.5x, S$175). Sells nothing seen.",
 'johirul-house-driver-qatar': "House driver who says at [5:41] that he himself passes on house-driver visas ('those like me who do this dalali'). 2 checked right (QR 1,000 minimum respected; recruiter may not charge), 1 can't settle (wage 'from the government'). Sells the very step he talks about (the visa): his price lines told only as his claim.",
 'patuakhali-house-driver-kuwait': "Six years a house driver; says at [2:00]-[2:13] visas pass through men like him and he can take Tk 4 or 5 lakh. 1 checked: KD 80 for newcomers, out of date since the KD 150 minimum. Sells visas: price lines only as his claim.",
 'travelling-vlog-house-driver-qatar': "Qatar house driver; licence steps told in general, not his own licence. 1 wrong (residence card cost and who pays), 1 against the law (no change of employer in year one), 1 can't settle. Invites WhatsApp messages; no paid offer seen.",
 'nahid-driver-kuwait': "Own road cleaner to driver (Tk 8 lakh about 2016, licence after six years, KD 1,000 for it). Says 'eight hours' then 'KD 150 for 16 hours' in one interview. 2 checked (1 right, 1 can't settle): no score.",
 'ranga-lifestyle-narrator': "Scripted narration with no own case: unusable for numbers.",
}
cols = ['person','channels','claims','own','saw','heard','opinion','official','checked','right','partly_right','wrong','out_of_date','against_law','sells','trust','reason']
with open('creators-C.csv','w',newline='',encoding='utf-8') as fh:
    w = csv.DictWriter(fh, cols); w.writeheader()
    for p, rs in P.items():
        k = collections.Counter(r['kind'] for r in rs); v = collections.Counter(r['verdict'] for r in rs)
        checked = sum(v[x] for x in ('right','partly right','wrong','out of date','against the law','against official advice'))
        g = {r['gain'] for r in rs}; ev = next((r['gain_evidence'] for r in rs if r['gain_evidence'] and not r['gain_evidence'].startswith('no seller')), '')
        sells = ('visas: ' + ev) if 'sells' in g else ('invites messages, nothing paid seen: ' + ev if 'contact' in g else 'nothing seen (' + '/'.join(sorted(g)) + ')')
        if p == 'ranga-lifestyle-narrator': trust = 'unusable'
        elif checked < 3: trust = 'no score'
        elif v['wrong'] or 'sells' in g: trust = 'low'
        elif v['right'] == checked: trust = 'high'
        else: trust = 'medium'
        reason = REASON.get(p) or f"{k['own']} own, {k['saw']} saw, {k['heard']} heard, {k['opinion']} opinion of {len(rs)}; {checked} checked ({v['right']} right). Claims judged one by one."
        w.writerow(dict(person=p, channels='; '.join(sorted({r['channel'] for r in rs})), claims=len(rs), own=k['own'], saw=k['saw'], heard=k['heard'], opinion=k['opinion'], official=k['official'], checked=checked, right=v['right'], partly_right=v['partly right'], wrong=v['wrong'], out_of_date=v['out of date'], against_law=v['against the law'], sells=sells, trust=trust, reason=reason))
print(len(P))
