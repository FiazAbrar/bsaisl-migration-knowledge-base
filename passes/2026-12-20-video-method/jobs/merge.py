"""Merges the four readers' classified-X.csv into claims.csv and creators-X.csv into creators.csv. Run from this folder."""
import csv, collections
def merge(pat, out, key=None):
    rows, cols = [], []
    for x in 'ABCD':
        for r in csv.DictReader(open(pat % x, encoding='utf-8')):
            r['reader'] = x; rows.append(r)
            for c in r:
                if c not in cols: cols.append(c)
    with open(out, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, cols); w.writeheader(); w.writerows(rows)
    return rows
C = merge('classified-%s.csv', 'claims.csv')
P = merge('creators-%s.csv', 'creators.csv')
print(len(C), collections.Counter(r['kind'] for r in C), collections.Counter(r['gain'] for r in C))
print(collections.Counter(r.get('verdict', '') for r in C))
ppl = {r['person'] for r in C if r['kind'] in ('own', 'saw')}
print('first-hand people', len(ppl), 'all people', len({r['person'] for r in C}))
print(collections.Counter(r.get('trust', '') for r in P))
