"""raw/*.json -> clearances.csv (month,country,job_label,sex,workers_cleared) and labels.csv, with checks."""
import json,csv,glob,os,collections,sys,html
fix=lambda x:' '.join(html.unescape(x).split())
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,P+'/scripts')
from label_groups import group
D=collections.defaultdict(lambda: collections.Counter())
for f in sorted(glob.glob(P+'/raw/2*.json')):
  m,n=os.path.basename(f)[:7],os.path.basename(f)[8:-5]
  if m<'2022-07': continue   # June 2022 was fetched too but is outside the brief
  for r in json.load(open(f))['rows']:
    k=(m,fix(r['country_name'] or '(no country)'),fix(r['category_name'] or '(no label)'))
    D[k][n]+=int(r['total_employee'])
out=[];bad=0
for k,c in sorted(D.items()):
  u=c['all']-c['male']-c['female']
  if u<0: bad+=1; print('NEG',k,dict(c))
  for s,v in (('male',c['male']),('female',c['female']),('not stated',u)):
    if v>0: out.append((*k,s,v))
w=csv.writer(open(P+'/clearances.csv','w')); w.writerow('month country job_label sex workers_cleared'.split()); w.writerows(out)
lab=collections.Counter()
for k,c in D.items(): lab[k[2]]+=c['all']
w=csv.writer(open(P+'/labels.csv','w')); w.writerow('label group sure why'.split())
for l,_ in lab.most_common(): w.writerow((l,*group(l)))
print('rows',len(out),'labels',len(lab),'negatives',bad,'total',sum(lab.values()))
# yearly check
E={}
for r in csv.DictReader(open(P+'/../evidence/demand-clearances.csv')):
  k=(r['year'],fix(r['country']),fix(r['job_label'])); E[k]=E.get(k,0)+int(r['workers_cleared'])
Y=collections.Counter()
for k,c in D.items(): Y[(k[0][:4],k[1],k[2])]+=c['all']
for y in ('2023','2024','2025','2026'):
  ks={k for k in list(Y)+list(E) if k[0]==y}
  diff=[(k,Y.get(k,0),E.get(k,0)) for k in ks if Y.get(k,0)!=E.get(k,0)]
  print(y,'months',sum(Y[k] for k in ks),'yearly file',sum(E.get(k,0) for k in ks),'cells that differ',len(diff),sorted(diff,key=lambda x:-abs(x[1]-x[2]))[:5])
