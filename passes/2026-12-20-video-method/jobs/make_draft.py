"""Joins the video facts cited in global/jobs/doc.md and the second-reading notes (kb-harvest notes/*.ok.jsonl)
that bear on the guide's jobs into one draft list. Run from this folder. Writes claims-draft.csv."""
import csv, json, glob, re, os, collections
R = '../../../'
J = R + 'global/jobs/'
F = {r['id']: r for r in csv.DictReader(open(J + 'facts.csv'))}
SRC = {r['name']: r for r in csv.DictReader(open(J + 'sources.csv'))}
# section of first citation
part, sec = {}, None
for line in open(J + 'doc.md'):
    if line.startswith('## ') or line.startswith('### '): sec = line.strip('# \n')
    for i in re.findall(r'\b([A-Z]{2}\d{4})\b', line): part.setdefault(i, sec)
vidpart = collections.defaultdict(collections.Counter)
out = []
for i, s in part.items():
    r = F.get(i)
    if not r or not r['saved_file'].startswith('yt-'): continue
    vid = r['saved_file'][3:-3]; vidpart[vid][s] += 1
    m = re.search(r't=(\d+)', r['url'])
    out.append(dict(source='fact ' + i, video=vid, time_s=m.group(1) if m else '', claim=r['claim'], quote=r['quote'], part=s, nkind='', ngain=''))
# notes
KEY = [  # (country regex, job regex, part)
 (r'Saudi', r'load|unload', 'What happens to people on a load-unload visa'),
 (r'Saudi|not said', r'house worker|housemaid|domestic', 'Women in private homes in Saudi Arabia'),
 (r'Saudi', r'household|house driver|amel manzil', 'Men on the household visa (amel manzil, আমেল মঞ্জিল)'),
 (r'Singapore', r'construct|building|shipyard|site', 'Building work in Singapore'),
 (r'Saudi', r'clean', 'Cleaning work in Saudi Arabia'),
 (r'Kuwait|Qatar', r'clean', 'Cleaning in Kuwait and Qatar'),
 (r'Saudi', r'warehouse|pack|supermarket|shop|petrol', 'Warehouse, packing and shop-floor work in Saudi Arabia'),
 (r'Kuwait', r'driver', 'Driving in Kuwait'),
 (r'Qatar', r'driver', 'Driving in Qatar'),
 (r'Saudi|UAE|Dubai', r'delivery|rider', 'Riding for a food app: targets, fines and crashes in Saudi Arabia and the UAE'),
 (r'Maldives', r'', 'Working in the Maldives'),
 (r'Jordan', r'garment|sew|tailor', 'Sewing in a factory in Jordan'),
 (r'Saudi', r'herd|farm|camel|goat|sheep', "A herder's day in Saudi Arabia"),
 (r'Kuwait', r'weld', 'A welder in Kuwait'),
]
for f in sorted(glob.glob('/Users/rarba/Programming/brac/bits-migration/kb-harvest/passes/2026-12-17-jobs-study/harvest/notes/*.ok.jsonl')):
    for n, l in enumerate(open(f), 1):
        d = json.loads(l)
        p = None
        if d['id'] in vidpart: p = vidpart[d['id']].most_common(1)[0][0]
        elif d.get('kind') in ('own', 'saw'):
            for c, j, s in KEY:
                if re.search(c, d.get('country', '') or '') and re.search(j, d.get('job', '') or '', re.I): p = s; break
        if not p: continue
        out.append(dict(source='note %s:%d' % (os.path.basename(f).split('.')[0], n), video=d['id'], time_s=d.get('s', ''), claim=d['c'], quote=d['q'],
                        who=d.get('who', ''), part=p, nkind=d.get('kind', ''), ngain=d.get('gain', ''), when=d.get('when', '')))
V = {}
for p in glob.glob(R + 'passes/2026-12-17-jobs-study/roads/*/videos.csv'):
    for r in csv.DictReader(open(p)): V.setdefault(r['id'], r)
out.sort(key=lambda r: (r['part'], V.get(r['video'], {}).get('channel', 'zz'), r['video'], int(float(r['time_s'] or 0))))
cols = ['claim_id', 'part', 'video', 'channel', 'date', 'speaker', 'time_s', 'source', 'claim', 'quote', 'nkind', 'ngain', 'when']
with open('claims-draft.csv', 'w', newline='') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader()
    for k, r in enumerate(out, 1):
        v = V.get(r['video'], {}); s = SRC.get('yt-' + r['video'], {})
        r.update(claim_id='C%04d' % k, channel=v.get('channel') or s.get('publisher', '?').replace(' (YouTube)', ''), date=v.get('date') or s.get('page_date', ''), speaker=r.get('who') or '')
        w.writerow(r)
print(len(out)); c = collections.Counter((r['part'], r['source'][:4]) for r in out)
for p in sorted({r['part'] for r in out}): print(c[(p, 'fact')], c[(p, 'note')], p)
