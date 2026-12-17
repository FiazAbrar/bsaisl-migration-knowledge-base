import json,re,sys,collections,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from data import DEMO,TTC
bn=str.maketrans('০১২৩৪৫৬৭৮৯','0123456789'); S='sources/'
dig=lambda s:re.sub(r'\D','',s.translate(bn))
dt=open(S+'bmet-demo-list-pdf.txt',encoding='utf-8',errors='replace').read(); tt=open(S+'bmet-ttc-list-2026-10.txt',encoding='utf-8').read()
def phones(s): return [p.strip() for p in s.split(',')]
def find(txt,p):
    "the phone as the PDF's own text has it, or None"
    d=dig(p)
    for m in re.finditer(r'[০-৯0-9][০-৯0-9\-/ ]*',txt):
        if d in dig(m.group(0)): return m.group(0).strip()
    if p.startswith('02-') and False: pass
demo=[l.split('|') for l in DEMO.strip().splitlines()]; ttc=[l.split('|') for l in TTC.strip().splitlines()]
assert len(demo)==64 and len(ttc)==110, (len(demo),len(ttc))
bad=[]
for r,txt in [(r,dt) for r in demo]+[(r,tt) for r in ttc]:
    for p in phones(r[4]):
        if p=='none': continue
        if p.startswith('email'):
            if p[6:] not in txt: bad.append((r[0],r[1],p))
        elif not find(txt,p): bad.append((r[0],r[1],p))
print('phones not in the PDF text:',bad)
# a number printed for two offices
c=collections.defaultdict(list)
for r in ttc:
    for p in phones(r[4]):
      if p!='none': c[dig(p) or p].append(r[1]+' '+r[2])
print('shared by two centres:',[(k,v) for k,v in c.items() if len(v)>1])
D={r[1] for r in demo}; print('district typos:',[r[2] for r in ttc if r[2] not in D], 'no centre:',[d for d in D if d not in {r[2] for r in ttc}])
rows=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rows.json'),encoding='utf-8'))
by=collections.defaultdict(list)
for r in rows: by[r['centre'].split(' | ')[0]].append(r)
used=set(n for r in ttc for n in r[5].split(';') if n)
print('names not found:',[n for n in used if n not in by],'left over:',[n for n in by if n not in used])
SKIP={'computer/design','batik','beauty care','garment quality and supervision','pre-departure','food processing','NCLEX (nursing exam) preparation'}
out={}
for r in ttc:
    t=collections.Counter();pg=set()
    for n in r[5].split(';'):
        seen=set()
        for x in by.get(n,[]):
            k=(x['trade'],tuple(x['a']),x['com'])
            if k in seen: continue
            seen.add(k)
            if x['a'][2]: pg.add(x['page'])
            if x['a'][2] and x['cls'] not in SKIP and x['cls'][0]!='?': t[x['cls']]+=x['a'][2]
    # Corrections from the check against the page images (passes/2026-12-17-bot-answers/PASS.md)
    if r[0]=='69': t=collections.Counter({k:v for k,v in t.items() if k in('car repair','electrical work','electronics and phone repair','welding')})  # rows with no centre name between its two blocks
    if r[0]=='50': t.pop('machine shop (lathe, CNC)',None)  # 'MPS' is mobile phone servicing
    if r[0]=='5': t.pop('electrical work',None)  # only testing of people who already have the skill
    if r[0]=='12': t['Cantonese with housekeeping']=66
    if r[0]=='17': t['hospitality']=t.pop('housekeeping')
    if r[0]=='9': t['solar electrical work']=t.pop('electrical work')
    if r[0]=='15': t['general mechanics']=t.pop('machine shop (lathe, CNC)')
    for k,v,p in (('5',78,1),('6',84,1),('3',75,13),('4',47,2)):
        if r[0]==k: t['diploma in marine technology or shipbuilding']=v; pg.add(p)
    out[r[0]]=([k for k,_ in t.most_common()],sorted(pg),dict(t))
print('no courses:',[r[1]+' '+r[2] for r in ttc if not out[r[0]][0]])
# what led to work abroad
g=collections.defaultdict(lambda:[0,0,set()]);seen={}
for x in rows:
    if x['centre'].startswith('TTC Manikganj'): seen[(x['centre'],x['trade'],tuple(x['a']),x['com'])]=x   # printed twice, the second time complete
man=list(seen.values())
for x in [x for x in rows if not x['centre'].startswith('TTC Manikganj')]+man:
    if x['abroad'] is None or not any(x['a']): continue
    v=g[x['cls']]; v[0]+=sum(a or 0 for a in x['a']); v[1]+=x['abroad']; v[2].add(x['centre'].split(' | ')[0])
tot=[sum(v[0] for v in g.values()),sum(v[1] for v in g.values())]; print('all',tot,tot[1]/tot[0])
for k,v in sorted(g.items(),key=lambda z:-z[1][1]/max(1,z[1][0])):
    if v[0]>=1500: print(k,v[0],v[1],f'{100*v[1]/v[0]:.1f}',len(v[2]))
json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'courses.json'),'w',encoding='utf-8'))
