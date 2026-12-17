import pymupdf,json,re,sys,collections
sys.stdout.reconfigure(encoding='utf-8')
d=pymupdf.open('trades.pdf')
def num(s):
    m=re.match(r'^\s*(\d+)',(s or '').replace(',','')); return int(m.group(1)) if m else None
T=[('Korean language',r'kor[ei]|koriun'),('Japanese language',r'japan|jft|n4|n5'),('Cantonese with housekeeping',r'canton'),('German language',r'german'),('English language',r'english'),
('NCLEX (nursing exam) preparation','nclex'),('pre-departure','pdo|pre ?- ?departure'),
('crane, forklift and road roller',r'crane|forklift|road roller|heavy equip'),
('caregiving',r'care ?giv'),('housekeeping',r'hous[ei]n?g? ?keep|hotel|hospitality'),
('cooking, baking and food service',r'food (&|and) bev|cook|bak[ae]r|baking|food and beverage'),('food processing',r'food|fruit'),
('motorcycle repair',r'motor ?cycle'),
('driving',r'driv|desh ?-? ?bidesh|dasbedas|draving'),
('car repair',r'auto ?-?me?ch|auto ?mobil|automotive|automative|autmech|auto mach|auto cach|auto mec|auto ma'),
('welding',r'well?d'),('plumbing and pipe fitting',r'plumb|ship piping'),
('computer/design',r'comput|coputer|graph|grap|web des|digital|it sup|^it$|^gd$|cad(?! ?cam)|ui des|ssc special batch$|^csc'),
('tiles and marble',r'tiles and'),('scaffolding','scaf'),
('masonry and rod binding',r'mason|masion|masnory|massion|massonry|maosnry|massonary|civil con|rod bind|^sbf'),
('carpentry',r'carpent|wood w'),
('AC and fridge repair',r'refr[ie]g|\brac|^rc$|air ?-?cond'),
('electrical work',r'electrical|^eim|elictrical|solar|\bplc'),
('electronics and phone repair',r'electron|mobile'),
('machine shop (lathe, CNC)',r'machine ?shop|machine tools|cnc|^msp|^mps|general mech|fitter'),
('tailoring',r'tailo?a?r|dress|tdm'),
('sewing machine operation',r'sew|swe?ing|smo|garment|germent|knit|pattern'),
('garment quality and supervision',r'qcm|quality|mid ?-?l|management'),
('beauty care','beaut|skin'),('batik','batik|dying|screen')]
def cls(t):
    t=t.lower()
    for k,p in T:
        if re.search(p,t): return k
    return '?'+t
def celltext(p,b):
    if not b: return ''
    out=[]
    for bl in p.get_text('dict',clip=pymupdf.Rect(b))['blocks']:
        for l in bl.get('lines',[]): out.append(''.join(s['text'] for s in l['spans']))
    return re.sub(r'\s+',' ',' '.join(out)).strip()
rows=[];cur=None
for p in d:
    for t in p.find_tables().tables:
        ex=t.extract()
        for ri,row in enumerate(t.rows):
            e=[(c or '').replace('\n',' ').strip() for c in ex[ri]]
            if e[0]=='Division': continue
            if any(x.lower().startswith('total') for x in e[:4]): continue
            if e[2]: cur=celltext(p,row.cells[2])+' | '+e[1]
            tr=celltext(p,row.cells[3]) if e[3] else ''
            if not tr or tr.lower()=='total': continue
            rows.append(dict(page=p.number+1,centre=cur,trade=tr,cls=cls(tr),a=[num(e[6]),num(e[9]),num(e[12])],abroad=num(e[15]),home=num(e[16]),com=e[18]))
json.dump(rows,open('rows.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print(len(rows)); print('UNCLASSED',collections.Counter(r['cls'] for r in rows if r['cls'][0]=='?'))
g=collections.defaultdict(lambda:[0,0,0,set()])
for r in rows:
    if r['abroad'] is None: continue
    x=g[r['cls']]; x[0]+=sum(v or 0 for v in r['a']); x[1]+=r['abroad']; x[2]+=r['home'] or 0; x[3].add(r['centre'])
for k,v in sorted(g.items(),key=lambda z:-z[1][0]): print(f"{k:34} admitted {v[0]:6} abroad {v[1]:5} {100*v[1]/max(1,v[0]):.1f}% home {v[2]} centres {len(v[3])}")
print(sorted(set(r['centre'] for r in rows)))
for k in ('AC and fridge repair','computer/design','driving','food processing'): print(k,sorted(set(r['trade'] for r in rows if r['cls']==k))[:90])
