"""Join a guide's video facts (YouTube urls in countries/<c>/facts.csv) and the second-reading notes about that
country (kb-harvest .../notes/*.ok.jsonl) into passes/2026-12-20-video-method/<c>/claims-draft.csv, with the
transcript path for each video. Also copies doc.md to doc-before.md (once).
Run from kb-germany: python3 passes/2026-12-20-video-method/_gulf5/make_draft.py <guide-folder>"""
import csv, json, glob, re, os, sys, shutil, collections
ROOT = os.getcwd(); C = sys.argv[1]
KEYS = {'kuwait': ['kuwait'], 'qatar': ['qatar', 'doha'], 'oman': ['oman', 'muscat'], 'lebanon': ['leban', 'beirut'],
        'united-arab-emirates': ['uae', 'emirates', 'dubai', 'abu dhabi', 'sharjah', 'ajman']}[C]
ROADS = {'kuwait': ['kuwait-drivers', 'kuwait-other'], 'qatar': ['qatar-drivers', 'qatar-other'], 'oman': ['oman'],
         'lebanon': ['lebanon-iraq'], 'united-arab-emirates': ['uae']}[C]
HARV = '/Users/rarba/Programming/brac/bits-migration/kb-harvest/'
P = ROOT + '/passes/2026-12-20-video-method/' + C + '/'
os.makedirs(P, exist_ok=True)
if not os.path.exists(P + 'doc-before.md'):
    shutil.copy(ROOT + '/countries/' + C + '/doc.md', P + 'doc-before.md')
T = {}
pats = [ROOT + '/countries/' + C + '/sources/yt-*.md'] + [ROOT + '/passes/2026-12-17-jobs-study/roads/%s/transcripts/*.md' % r for r in ROADS] + \
       [ROOT + '/passes/2026-12-17-jobs-study/roads/*/transcripts/*.md', HARV + 'passes/2026-12-17-jobs-study/roads/*/transcripts/*.md',
        HARV + 'global/*/sources/yt-*.md', HARV + 'countries/*/sources/yt-*.md']
for pat in pats:
    for f in sorted(glob.glob(pat)):
        vid = os.path.basename(f)[:-3]; vid = vid[3:] if vid.startswith('yt-') else vid
        T.setdefault(vid, f)
def meta(vid):
    m = {}
    if vid in T:
        for l in open(T[vid], encoding='utf-8').read().split('\n')[:12]:
            mm = re.match(r'- (\w+): (.*)', l)
            if mm: m[mm.group(1)] = mm.group(2).strip()
    return m
doc = open(ROOT + '/countries/' + C + '/doc.md', encoding='utf-8').read()
out = []
for r in csv.DictReader(open(ROOT + '/countries/' + C + '/facts.csv', encoding='utf-8')):
    m = re.search(r'(?:v=|youtu\.be/)([\w-]{11})', r['url'])
    if not m: continue
    t = re.search(r'[?&]t=(\d+)', r['url'])
    cited = 'yes' if re.search(r'\b%s\b' % re.escape(r['id']), doc) else 'no'
    out.append(dict(source='fact ' + r['id'], cited_in_doc=cited, video=m.group(1), second=t.group(1) if t else '', claim=r['claim'], quote=r['quote']))
for f in sorted(glob.glob(HARV + 'passes/2026-12-17-jobs-study/harvest/notes/*.ok.jsonl')):
    for i, l in enumerate(open(f, encoding='utf-8')):
        d = json.loads(l)
        s = (d.get('country', '') + ' ' + d.get('where', '')).lower()
        if not any(re.search(r'\b' + k, s) for k in KEYS): continue
        out.append(dict(source='note %s:%d' % (os.path.basename(f).split('.')[0], i + 1), cited_in_doc='', video=d['id'], second=d.get('s', ''),
                        claim=d['c'], quote=d['q'], who=d.get('who', ''), kind=d.get('kind', ''), gain=d.get('gain', ''),
                        when=d.get('when', ''), job=d.get('job', ''), topic=d.get('topic', ''), doubt=d.get('doubt', ''), repeats=d.get('repeats', '')))
for r in out:
    m = meta(r['video']); r.update(channel=m.get('channel', '?'), date=m.get('published', ''),
                                   transcript=os.path.relpath(T[r['video']], ROOT) if r['video'] in T else '')
out.sort(key=lambda r: (r['channel'], r['video'], r['source']))
cols = ['claim_id', 'video', 'channel', 'date', 'second', 'source', 'cited_in_doc', 'who', 'kind', 'gain', 'when', 'job', 'topic', 'repeats', 'doubt', 'claim', 'quote', 'transcript']
with open(P + 'claims-draft.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader()
    for n, r in enumerate(out, 1):
        r['claim_id'] = '%s%04d' % ({'kuwait': 'K', 'qatar': 'Q', 'oman': 'O', 'lebanon': 'L', 'united-arab-emirates': 'U'}[C], n); w.writerow(r)
print(C, len(out), 'claims;', sum(1 for r in out if r['source'].startswith('fact')), 'facts;', sum(1 for r in out if not r['transcript']), 'without transcript;', len(set(r['video'] for r in out)), 'videos')
