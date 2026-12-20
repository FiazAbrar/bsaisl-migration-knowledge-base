"""Join claims-draft.csv with the four readers' rows (rows-a..d.csv) into claims.csv. No API."""
import csv
draft = {r['claim_id']: r for r in csv.DictReader(open('claims-draft.csv', encoding='utf-8'))}
rows = []
for f in 'abcd':
    rows += list(csv.DictReader(open(f'rows-{f}.csv', encoding='utf-8')))
COLS = "claim_id,video,channel,date,source,cited,second,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,note,seller_evidence,counts".split(',')
# extra rows added by the coordinator after reading
EXTRA = [dict(claim_id='J0002b', second='0', person='abdexplores-host', who='Abdexplores channel host, Bangladeshi about four years in Japan, came as a student, now on a job visa', kind='own', gain='views', when='about 2022 to 2026', road='student', job='', topic='own story', repeats='', doubt='transcript has two timestamps only (0:00, 10:00); words are in the opening',
    claim='The host came to Japan as a student about four years before April 2026; his student life is over and he is now on a job visa', quote='যদিও সে এখনো স্টুডেন্ট, কিন্তু আমার স্টুডেন্ট লাইফ অলরেডি শেষ হয়ে গেছে',
    note='Intro: two Bangladeshi brothers four years in Japan; how they lived as students and now on job visas. No cost, debt, pay or rent of his own given.', seller_evidence='')]
COUNTS = {
 'J0002b': 'jp-own;jp-students', 'J0009b': 'jp-own;jp-students', 'J0117': 'jp-own;jp-students',
 'J0196': 'jp-own;jp-students;jp-students-pay', 'J0171': 'jp-own;jp-students', 'J0201': 'jp-own;jp-students',
 'J0026': 'jp-own', 'J0222': 'jp-own',
}
out = []
for r in rows + EXTRA:
    base = r['claim_id'].rstrip('bcd') if r['claim_id'] not in draft else r['claim_id']
    d = draft[base]
    o = {c: r.get(c, '') for c in COLS}
    for c in ('video', 'channel', 'source', 'cited'):
        o[c] = d[c]
    o['date'] = f"{d['date'][:4]}-{d['date'][4:6]}-{d['date'][6:]}"
    if not o['second']: o['second'] = d['second']
    if o['video'] == 'pmZtFPei0OI':
        o['gain'] = 'none'
        o['seller_evidence'] = 'No offer in this February 2025 video; he says in 0D6jWezIUfw (September 2026, 0:56) he opened his agency seven or eight months before, so it probably did not exist yet.'
    if o['person'] == 'sharif-tokyo-student': o['person'] = 'sharif-tokyo'
    o['counts'] = COUNTS.get(o['claim_id'], '')
    out.append(o)
def key(o):
    cid = o['claim_id']; return (int(cid[1:5]), cid[5:])
out.sort(key=key)
assert set(draft) <= {o['claim_id'] for o in out}, set(draft) - {o['claim_id'] for o in out}
with open('claims.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, COLS); w.writeheader(); w.writerows(out)
print(len(out), 'rows')
