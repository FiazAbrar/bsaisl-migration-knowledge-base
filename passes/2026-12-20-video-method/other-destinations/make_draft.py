"""Joins the video facts cited in global/other-destinations/doc.md and the second-reading notes
(kb-harvest notes/*.ok.jsonl) for this guide's countries into claims-draft.csv, one group per reader.
Run from the repository root."""
import csv, json, glob, re, collections, os
G = 'global/other-destinations/'
OUT = 'passes/2026-12-20-video-method/other-destinations/'
F = {r['id']: r for r in csv.DictReader(open(G + 'facts.csv'))}
S = {r['name']: r for r in csv.DictReader(open(G + 'sources.csv'))}
GROUPS = {'A': ['Portugal'], 'H': ['Spain', 'France'], 'B': ['Russia', 'Belarus', 'Mongolia'], 'C': ['Cyprus', 'Malta'],
          'D': ['Serbia', 'North Macedonia', 'Croatia', 'Bosnia and Herzegovina', 'Slovenia', 'Kosovo, Albania and Montenegro'],
          'E': ['Romania', 'Bulgaria'], 'F': ['Seychelles', 'Fiji', 'Mauritius'],
          'G': ['In one minute', 'Australia', 'Ireland', 'Iraq', 'Iran', 'Austria', 'Hungary', 'Taiwan', 'New Zealand', 'Denmark',
                'Bahrain', 'South Africa', 'Egypt', 'Thailand', 'Laos', 'Vietnam', 'China', 'Sri Lanka', 'Nepal', 'Hong Kong',
                'Indonesia', 'Algeria', 'Germany']}
grp = {c: g for g, cs in GROUPS.items() for c in cs}
sec, where, lines = None, collections.defaultdict(set), {}
for n, l in enumerate(open(G + 'doc.md'), 1):
    if l.startswith('## '): sec = l[3:].strip(); lines.setdefault(sec, [n, n])
    if sec: lines[sec][1] = n
    for i in re.findall(r'\b[A-Z]{1,2}\d{4}\b', l):
        if i in F and F[i]['saved_file'].startswith('yt-'): where[i].add(sec)
out = []
for i, secs in where.items():
    r = F[i]; vid = r['saved_file'][3:-3]; m = re.search(r't=(\d+)', r['url'])
    for s in secs:
        out.append(dict(group=grp[s], country=s, source='fact ' + i, video=vid, time_s=m.group(1) if m else '', claim=r['claim'], quote=r['quote']))
NOTES = '/Users/rarba/Programming/brac/bits-migration/kb-harvest/passes/2026-12-17-jobs-study/harvest/notes/'
alias = {'Kosovo': 'Kosovo, Albania and Montenegro', 'Albania': 'Kosovo, Albania and Montenegro', 'Montenegro': 'Kosovo, Albania and Montenegro', 'Bosnia': 'Bosnia and Herzegovina'}
for f in sorted(glob.glob(NOTES + '*.ok.jsonl')):
    for k, l in enumerate(open(f), 1):
        d = json.loads(l); c = alias.get(d.get('country'), d.get('country'))
        if c not in grp or c == 'Germany': continue
        out.append(dict(group=grp[c], country=c, source='note %s:%d' % (os.path.basename(f).split('.')[0], k), video=d['id'], time_s=d.get('s', ''),
                        claim=d['c'], quote=d['q'], speaker=d.get('who', ''), note_kind=d.get('kind', ''), note_gain=d.get('gain', ''),
                        note_when=d.get('when', ''), note_doubt=d.get('doubt', ''), note_use=d.get('use', ''), repeats=d.get('repeats', '')))
def chan(v):
    s = S.get('yt-' + v); return (s['publisher'].replace(' (YouTube)', ''), s['page_date']) if s else ('', '')
out.sort(key=lambda r: (r['group'], r['country'], chan(r['video'])[0] or 'zz', r['video'], int(float(r['time_s'] or 0))))
cols = ['claim_id', 'group', 'country', 'video', 'in_sources', 'channel', 'date', 'speaker', 'time_s', 'source', 'claim', 'quote',
        'note_kind', 'note_gain', 'note_when', 'note_doubt', 'note_use', 'repeats']
with open(OUT + 'claims-draft.csv', 'w', newline='') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader()
    for n, r in enumerate(out, 1):
        c, d = chan(r['video'])
        r.update(claim_id='C%04d' % n, channel=c, date=d, in_sources='yes' if c else 'no'); w.writerow(r)
print(len(out)); print(collections.Counter((r['group'], r['source'][:4]) for r in out))
print({s: lines[s] for s in lines})
print('notes on videos not in sources', sum(1 for r in out if r['source'].startswith('note') and not chan(r['video'])[0]))
