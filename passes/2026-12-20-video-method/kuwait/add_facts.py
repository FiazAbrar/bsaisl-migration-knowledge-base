"""Add the Kuwait video-method facts (prefix VK) to countries/kuwait/facts.csv.
Run from kb-germany: python3 passes/2026-12-20-video-method/kuwait/add_facts.py
Each line of new-facts.tsv: key<TAB>video<TAB>m:ss<TAB>claim<TAB>quote. Prints key -> id and appends to facts-done.tsv.
A transcript not yet in countries/kuwait/sources/ is copied there from the jobs study and registered."""
import csv, os, re, shutil, subprocess, sys
ROOT = os.getcwd(); P = ROOT + '/passes/2026-12-20-video-method/kuwait/'; C = ROOT + '/countries/kuwait/'
EXTRA = {'50VrGstxgeE': 'passes/2026-12-17-jobs-study/roads/kuwait-drivers/transcripts/50VrGstxgeE.md'}
done = {l.split('\t')[0] for l in open(P + 'facts-done.tsv', encoding='utf-8')} if os.path.exists(P + 'facts-done.tsv') else set()
srcs = {r['name'] for r in csv.DictReader(open(C + 'sources.csv', encoding='utf-8'))}
log = {r['name'] for r in csv.DictReader(open(C + 'sources/_fetchlog.csv', encoding='utf-8'))}
out_f = open(P + 'facts-done.tsv', 'a', encoding='utf-8')
for line in open(P + 'new-facts.tsv', encoding='utf-8'):
    if not line.strip() or line.startswith('#'): continue
    key, vid, at, claim, quote = line.rstrip('\n').split('\t')
    if key in done: continue
    name = 'yt-' + vid; dst = C + 'sources/' + name + '.md'
    if not os.path.exists(dst):
        shutil.copy(ROOT + '/' + EXTRA[vid], dst)
    head = open(dst, encoding='utf-8').read().split('\n')[:12]
    meta = dict(m.groups() for m in (re.match(r'- (\w+): (.*)', l) for l in head) if m)
    pub = meta.get('published', '')
    date = '%s-%s-%s' % (pub[:4], pub[4:6], pub[6:8])
    if name not in log:
        with open(C + 'sources/_fetchlog.csv', 'a', encoding='utf-8', newline='') as f:
            f.write('%s,https://www.youtube.com/watch?v=%s,2026-12-20,,,transcribe.py,%s.md\r\n' % (name, vid, name))
        log.add(name)
    if name not in srcs:
        subprocess.run(['python3', '../../tools/facts.py', 'source', '--name', name, '--publisher', meta.get('channel', '?').strip() + ' (YouTube)',
                        '--title', meta.get('title', vid), '--official', 'no', '--page-date', date], cwd=C, check=True)
        srcs.add(name)
    r = subprocess.run(['python3', '../../tools/facts.py', 'add', '--prefix', 'VK', '--name', name, '--claim', claim, '--quote', quote,
                        '--page-date', date, '--status', 'unofficial', '--at', at, '--note', 'video-method pass 2026-12-20'],
                       cwd=C, capture_output=True, text=True)
    fid = r.stdout.strip().split('\n')[-1] if r.returncode == 0 else 'FAIL ' + (r.stderr.strip() or r.stdout.strip())[-300:]
    print(key, fid)
    if r.returncode == 0: out_f.write('%s\t%s\t%s\n' % (key, fid, claim))
