"""Bring the transcript behind a note into countries/saudi-arabia/sources/ and add the note as a fact.
Usage (from kb-germany): python3 passes/.../add_notes.py picks.tsv   (lines: claim_id<TAB>claim text for facts.csv)
Prints claim_id -> new fact id, and appends the pairs to picks-done.tsv."""
import csv, sys, os, re, shutil, subprocess
ROOT = os.getcwd(); P = ROOT + '/passes/2026-12-20-video-method/saudi-arabia/'; C = ROOT + '/countries/saudi-arabia/'
claims = {r['claim_id']: r for r in csv.DictReader(open(P + 'claims-draft.csv', encoding='utf-8'))}
srcs = {r['name'] for r in csv.DictReader(open(C + 'sources.csv', encoding='utf-8'))}
log = {r['name'] for r in csv.DictReader(open(C + 'sources/_fetchlog.csv', encoding='utf-8'))}
done = open(P + 'picks-done.tsv', 'a', encoding='utf-8')
for line in open(sys.argv[1], encoding='utf-8'):
    if not line.strip(): continue
    cid, claim = line.rstrip('\n').split('\t')
    r = claims[cid]; vid = r['video']; name = 'yt-' + vid
    dst = C + 'sources/' + name + '.md'
    if not os.path.exists(dst):
        shutil.copy(ROOT + '/' + r['transcript'], dst)
    head = open(dst, encoding='utf-8').read().split('\n')[:12]
    meta = dict(m.groups() for m in (re.match(r'- (\w+): (.*)', l) for l in head) if m)
    pub = meta.get('published', '')
    date = '%s-%s-%s' % (pub[:4], pub[4:6], pub[6:8]) if len(pub) == 8 else 'undated'
    if name not in log:
        with open(C + 'sources/_fetchlog.csv', 'a', encoding='utf-8', newline='') as f:
            f.write('%s,https://www.youtube.com/watch?v=%s,2026-12-20,,,transcribe.py,%s.md\r\n' % (name, vid, name))
        log.add(name)
    if name not in srcs:
        subprocess.run(['python3', '../../tools/facts.py', 'source', '--name', name, '--publisher', meta.get('channel', '?') + ' (YouTube)',
                        '--title', meta.get('title', vid), '--official', 'no', '--page-date', date], cwd=C, check=True)
        srcs.add(name)
    out = subprocess.run(['python3', '../../tools/facts.py', 'add', '--prefix', 'VM', '--name', name, '--claim', claim, '--quote', r['quote'],
                          '--page-date', date, '--status', 'unofficial', '--note', 'Second-reading note ' + r['source'][5:] + '; kind ' + r['kind']],
                         cwd=C, capture_output=True, text=True)
    fid = out.stdout.strip().split('\n')[-1] if out.returncode == 0 else 'FAIL ' + out.stderr.strip()[-200:]
    print(cid, fid); done.write('%s\t%s\t%s\n' % (cid, fid, claim))
