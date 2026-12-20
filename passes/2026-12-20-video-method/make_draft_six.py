"""Joins the video facts cited in six guides (Italy, Greece, UK, Canada, US, South Korea) and the second-reading
notes (kb-harvest notes/*.ok.jsonl) for their countries into passes/2026-12-20-video-method/<guide>/claims-draft.csv,
and copies each doc.md to doc-before.md there. Run from the repository root."""
import csv, json, glob, re, os, shutil, collections
P = 'passes/2026-12-20-video-method/'
NOTES = '/Users/rarba/Programming/brac/bits-migration/kb-harvest/passes/2026-12-17-jobs-study/harvest/notes/'
GUIDES = {'italy': ['Italy'], 'greece': ['Greece'], 'united-kingdom': ['United Kingdom'], 'canada': ['Canada'],
          'united-states': ['United States', 'USA'], 'south-korea': ['South Korea']}
ID = {'italy': 'IT', 'greece': 'GR', 'united-kingdom': 'UK', 'canada': 'CA', 'united-states': 'US', 'south-korea': 'KR'}
TR = {os.path.basename(f)[:-3]: f for f in glob.glob('passes/2026-12-17-jobs-study/roads/*/transcripts/*.md')}
notes = collections.defaultdict(list)
for f in sorted(glob.glob(NOTES + '*.ok.jsonl')):
    for k, l in enumerate(open(f), 1):
        d = json.loads(l); notes[d.get('country')].append((os.path.basename(f).split('.')[0], k, d))
for g, countries in GUIDES.items():
    G = 'countries/%s/' % g; os.makedirs(P + g, exist_ok=True)
    if not os.path.exists(P + g + '/doc-before.md'): shutil.copy(G + 'doc.md', P + g + '/doc-before.md')
    F = {r['id']: r for r in csv.DictReader(open(G + 'facts.csv'))}
    S = {r['name']: r for r in csv.DictReader(open(G + 'sources.csv'))}
    sec, where = None, collections.defaultdict(set)
    for n, l in enumerate(open(G + 'doc.md'), 1):
        if l.startswith('#'): sec = l.strip('# \n')
        for i in re.findall(r'\b[A-Z]{1,3}\d{4}\b', l):
            if i in F and F[i]['saved_file'].startswith('yt-'): where[i].add((n, sec))
    out = []
    for i, locs in where.items():
        r = F[i]; vid = r['saved_file'][3:-3]; m = re.search(r't=(\d+)', r['url'])
        out.append(dict(source='fact ' + i, video=vid, time_s=m.group(1) if m else '', claim=r['claim'], quote=r['quote'],
                        doc_lines=';'.join(str(n) for n, _ in sorted(locs)), section=sorted(locs)[0][1]))
    for c in countries:
        for pack, k, d in notes.get(c, []):
            out.append(dict(source='note %s:%d' % (pack, k), video=d['id'], time_s=d.get('s', ''), claim=d['c'], quote=d['q'],
                            speaker=d.get('who', ''), note_kind=d.get('kind', ''), note_gain=d.get('gain', ''), note_when=d.get('when', ''),
                            note_doubt=d.get('doubt', ''), note_use=d.get('use', ''), repeats=d.get('repeats', ''), job=d.get('job', ''), topic=d.get('topic', '')))
    def chan(v):
        s = S.get('yt-' + v); return (s['publisher'].replace(' (YouTube)', ''), s['page_date']) if s else ('', '')
    out.sort(key=lambda r: (r['video'], int(float(r['time_s'] or 0))))
    cols = ['claim_id', 'video', 'channel', 'date', 'transcript', 'speaker', 'time_s', 'source', 'doc_lines', 'section', 'claim', 'quote',
            'note_kind', 'note_gain', 'note_when', 'note_doubt', 'note_use', 'repeats', 'job', 'topic']
    with open(P + g + '/claims-draft.csv', 'w', newline='') as fh:
        w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader()
        for n, r in enumerate(out, 1):
            c, d = chan(r['video'])
            t = G + 'sources/yt-%s.md' % r['video']
            r.update(claim_id='%s%04d' % (ID[g], n), channel=c, date=d,
                     transcript=t if os.path.exists(t) else TR.get(r['video'], 'MISSING'))
            w.writerow(r)
    print(g, len(out), collections.Counter(r['source'][:4] for r in out), 'missing transcripts', sum(r['transcript'] == 'MISSING' for r in out))
