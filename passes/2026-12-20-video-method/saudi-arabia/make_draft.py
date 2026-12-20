"""Joins the Saudi guide's video facts (countries/saudi-arabia/facts.csv, YouTube urls) and the
second-reading notes about Saudi Arabia (kb-harvest .../notes/*.ok.jsonl) into claims-draft.csv.
Run from the repository root (kb-germany)."""
import csv, json, glob, re, os, collections
ROOT = os.getcwd()
HARV = '/Users/rarba/Programming/brac/bits-migration/kb-harvest/'
T = {}
for pat in [ROOT + '/countries/saudi-arabia/sources/yt-*.md', ROOT + '/passes/2026-12-17-jobs-study/roads/*/transcripts/*.md',
            HARV + 'passes/2026-12-17-jobs-study/roads/*/transcripts/*.md', HARV + 'global/*/sources/yt-*.md',
            HARV + 'countries/*/sources/yt-*.md']:
    for f in glob.glob(pat):
        vid = os.path.basename(f)[:-3]
        vid = vid[3:] if vid.startswith('yt-') else vid
        T.setdefault(vid, f)
def meta(vid):
    f = T.get(vid)
    m = {}
    if f:
        for l in open(f, encoding='utf-8').read().split('\n')[:12]:
            mm = re.match(r'- (\w+): (.*)', l)
            if mm: m[mm.group(1)] = mm.group(2)
    return m
out = []
for r in csv.DictReader(open(ROOT + '/countries/saudi-arabia/facts.csv', encoding='utf-8')):
    m = re.search(r'(?:v=|youtu\.be/)([\w-]{11})', r['url'])
    if not m: continue
    t = re.search(r'[?&]t=(\d+)', r['url'])
    out.append(dict(source='fact ' + r['id'], video=m.group(1), time_s=t.group(1) if t else '', claim=r['claim'], quote=r['quote'], who='', kind='', gain='', when='', job='', topic=''))
for f in sorted(glob.glob(HARV + 'passes/2026-12-17-jobs-study/harvest/notes/*.ok.jsonl')):
    for i, l in enumerate(open(f, encoding='utf-8')):
        d = json.loads(l)
        if 'saudi' not in (d.get('country', '') + ' ' + d.get('where', '')).lower(): continue
        out.append(dict(source='note %s:%d' % (os.path.basename(f).split('.')[0], i + 1), video=d['id'], time_s=d.get('s', ''),
                        claim=d['c'], quote=d['q'], who=d.get('who', ''), kind=d.get('kind', ''), gain=d.get('gain', ''),
                        when=d.get('when', ''), job=d.get('job', ''), topic=d.get('topic', ''), doubt=d.get('doubt', ''), repeats=d.get('repeats', '')))
for r in out:
    m = meta(r['video']); r.update(channel=m.get('channel', '?'), date=m.get('published', ''), transcript=os.path.relpath(T[r['video']], ROOT) if r['video'] in T else '')
out.sort(key=lambda r: (r['channel'], r['video'], r['source']))
cols = ['claim_id', 'video', 'channel', 'date', 'source', 'who', 'kind', 'gain', 'when', 'job', 'topic', 'repeats', 'doubt', 'claim', 'quote', 'transcript']
with open(ROOT + '/passes/2026-12-20-video-method/saudi-arabia/claims-draft.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader()
    for n, r in enumerate(out, 1):
        r['claim_id'] = 'S%04d' % n; w.writerow(r)
print(len(out), 'claims;', sum(1 for r in out if not r['transcript']), 'without transcript;', len(set(r['video'] for r in out)), 'videos')
print(collections.Counter(r['channel'] for r in out).most_common(25))
