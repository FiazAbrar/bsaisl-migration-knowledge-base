"""Find every country+label that at least doubled or halved within two months (500+ at one end). Full months only."""
import csv,collections,os
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=collections.defaultdict(collections.Counter); months=set()
for r in csv.DictReader(open(P+'/clearances.csv')):
  if r['month']=='2026-12': continue
  S[(r['country'],r['job_label'])][r['month']]+=int(r['workers_cleared']); months.add(r['month'])
M=sorted(months); C=collections.defaultdict(collections.Counter)
for (c,l),x in S.items(): C[c].update(x)
out=[]
for k,x in S.items():
  v=[x.get(m,0) for m in M]; ev=[]
  for i in range(len(M)):
    for d in (1,2):
      if i+d<len(M):
        a,b=v[i],v[i+d]
        if max(a,b)>=500 and (b>=2*a or a>=2*b): ev.append((i,i+d,a,b))
  # merge overlapping windows going the same way into one episode, keep the biggest step in it
  ev.sort(); ep=[]
  for e in ev:
    up=e[3]>e[2]
    for q in ep:
      if q['up']==up and e[0]<=q['end']:
        q['end']=max(q['end'],e[1])
        if abs(e[3]-e[2])>abs(q['b'][3]-q['b'][2]): q['b']=e
        break
    else: ep.append({'up':up,'end':e[1],'b':e})
  for q in ep:
    i,j,a,b=q['b']; out.append((k[0],k[1],M[i],M[j],a,b,b-a,C[k[0]][M[i]],C[k[0]][M[j]]))
out.sort(key=lambda r:-abs(r[6]))
w=csv.writer(open(P+'/jumps.csv','w')); w.writerow('country job_label month_from month_to cleared_from cleared_to change country_total_from country_total_to'.split()); w.writerows(out)
print(len(out),len({(r[0],r[1]) for r in out}))
for i,r in enumerate(out[:45],1): print(i,*r,sep=' | ')
