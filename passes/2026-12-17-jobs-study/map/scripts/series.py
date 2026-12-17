import csv,collections,sys
S=collections.defaultdict(collections.Counter)
for r in csv.DictReader(open('clearances.csv')):
  if r['country']==sys.argv[1]: S[r['job_label']][r['month']]+=int(r['workers_cleared']); S['TOTAL'][r['month']]+=int(r['workers_cleared'])
a,b=sys.argv[2],sys.argv[3]; M=sorted({m for x in S.values() for m in x if a<=m<=b}); n=int(sys.argv[4])
print('label',*[m[2:] for m in M],sep='|')
for l in sorted(S,key=lambda l:-sum(S[l][m] for m in M))[:n]: print(l[:34],*[S[l][m] for m in M],sep='|')
