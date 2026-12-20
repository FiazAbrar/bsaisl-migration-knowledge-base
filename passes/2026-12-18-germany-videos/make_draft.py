"""Joins the Germany video facts (countries/germany/facts.csv, saved_file yt-*) and the
second-reading notes (kb-harvest .../notes/*.ok.jsonl, country Germany) into one draft list.
Run from the repository root. Writes passes/2026-12-18-germany-videos/claims-draft.csv."""
import csv, json, glob, re, collections
V = {r['id']: r for r in csv.DictReader(open('passes/2026-12-17-jobs-study/roads/germany/videos.csv'))}
out = []
for r in csv.DictReader(open('countries/germany/facts.csv')):
    if not r['saved_file'].startswith('yt-'):
        continue
    vid = r['saved_file'][3:-3]
    m = re.search(r't=(\d+)', r['url'])
    out.append(dict(source='fact ' + r['id'], video=vid, time_s=m.group(1) if m else '', claim=r['claim'], quote=r['quote']))
NOTES = '/Users/rarba/Programming/brac/bits-migration/kb-harvest/passes/2026-12-17-jobs-study/harvest/notes/'
for f in sorted(glob.glob(NOTES + '*.ok.jsonl')):
    for i, l in enumerate(open(f)):
        d = json.loads(l)
        if d.get('country') != 'Germany':
            continue
        out.append(dict(source='note %s:%d' % (f.split('/')[-1].split('.')[0], i + 1), video=d['id'], time_s=d.get('s', ''),
                        claim=d['c'], quote=d['q'], who=d.get('who', '')))
out.sort(key=lambda r: (V.get(r['video'], {}).get('channel', 'zz'), r['video'], int(r['time_s'] or 0)))
cols = ['claim_id', 'video', 'channel', 'date', 'speaker', 'time_s', 'source', 'claim', 'quote']
with open('passes/2026-12-18-germany-videos/claims-draft.csv', 'w', newline='') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader()
    for n, r in enumerate(out, 1):
        v = V.get(r['video'], {})
        r.update(claim_id='C%03d' % n, channel=v.get('channel', '?'), date=v.get('date', ''), speaker=r.get('who') or '')
        w.writerow(r)
print(len(out))
print(collections.Counter(V.get(r['video'], {}).get('channel', '?') for r in out).most_common())
print(collections.Counter(r['video'] for r in out if r['video'] not in V))
