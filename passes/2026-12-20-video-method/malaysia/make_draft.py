"""Joins this guide's video facts (countries/<guide>/facts.csv, YouTube urls) and the second-reading notes
about the country (kb-harvest .../notes/*.ok.jsonl) into claims-draft.csv. Run from the repository root (kb-germany):
  python3 passes/2026-12-20-video-method/<guide>/make_draft.py"""
import csv, json, glob, re, os, collections
GUIDE = os.path.basename(os.path.dirname(os.path.abspath(__file__)))
KEY = {'malaysia': 'malaysia', 'singapore': 'singapore', 'brunei': 'brunei', 'cambodia': 'cambodia', 'japan': 'japan'}[GUIDE]
PFX = {'malaysia': 'M', 'singapore': 'G', 'brunei': 'B', 'cambodia': 'K', 'japan': 'J'}[GUIDE]
ROOT = os.getcwd()
HARV = '/Users/rarba/Programming/brac/bits-migration/kb-harvest/'
T = {}
for pat in [ROOT + '/countries/%s/sources/yt-*.md' % GUIDE, ROOT + '/passes/2026-12-17-jobs-study/roads/*/transcripts/*.md',
            HARV + 'passes/2026-12-17-jobs-study/roads/*/transcripts/*.md', ROOT + '/global/*/sources/yt-*.md',
            ROOT + '/countries/*/sources/yt-*.md']:
    for f in glob.glob(pat):
        vid = os.path.basename(f)[:-3]
        vid = vid[3:] if vid.startswith('yt-') else vid
        T.setdefault(vid, f)
def meta(vid):
    m = {}
    if vid in T:
        for l in open(T[vid], encoding='utf-8').read().split('\n')[:12]:
            mm = re.match(r'- (\w+): (.*)', l)
            if mm: m[mm.group(1)] = mm.group(2)
    return m
doc = open(ROOT + '/countries/%s/doc.md' % GUIDE, encoding='utf-8').read()
cited = set(re.findall(r'\b[A-Z]{1,3}\d{4}\b', doc))
out = []
for r in csv.DictReader(open(ROOT + '/countries/%s/facts.csv' % GUIDE, encoding='utf-8')):
    m = re.search(r'(?:v=|youtu\.be/|shorts/)([\w-]{11})', r['url'])
    if not m: continue
    t = re.search(r'[?&#]t=(\d+)', r['url'])
    out.append(dict(source='fact ' + r['id'], cited='yes' if r['id'] in cited else 'no', video=m.group(1), second=t.group(1) if t else '',
                    claim=r['claim'], quote=r['quote']))
for f in sorted(glob.glob(HARV + 'passes/2026-12-17-jobs-study/harvest/notes/*.ok.jsonl')):
    for i, l in enumerate(open(f, encoding='utf-8')):
        d = json.loads(l)
        if KEY not in (d.get('country', '') + ' ' + d.get('where', '')).lower(): continue
        out.append(dict(source='note %s:%d' % (os.path.basename(f).split('.')[0], i + 1), cited='', video=d['id'], second=d.get('s', ''),
                        claim=d['c'], quote=d['q'], who=d.get('who', ''), kind=d.get('kind', ''), gain=d.get('gain', ''),
                        when=d.get('when', ''), job=d.get('job', ''), topic=d.get('topic', ''), doubt=d.get('doubt', ''),
                        repeats='yes' if d.get('repeats') else ''))
for r in out:
    m = meta(r['video']); r.update(channel=m.get('channel', '?'), date=m.get('published', ''),
                                   transcript=os.path.relpath(T[r['video']], ROOT) if r['video'] in T else '')
out.sort(key=lambda r: (r['channel'], r['video'], r['source']))
cols = ['claim_id', 'video', 'channel', 'date', 'source', 'cited', 'second', 'who', 'kind', 'gain', 'when', 'job', 'topic',
        'repeats', 'doubt', 'claim', 'quote', 'transcript']
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'claims-draft.csv'), 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader()
    for n, r in enumerate(out, 1):
        r['claim_id'] = '%s%04d' % (PFX, n); w.writerow(r)
print(GUIDE, len(out), 'claims;', sum(1 for r in out if r['cited'] == 'yes'), 'cited facts;',
      sum(1 for r in out if not r['transcript']), 'without transcript;', len(set(r['video'] for r in out)), 'videos')
