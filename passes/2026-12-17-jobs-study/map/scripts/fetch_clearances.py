"""Save the government's clearance counts month by month. One request at a time, 2 s apart.
Stops on any refusal, non-JSON answer or three slow answers in a row. Safe to rerun: saved months are skipped."""
import json,os,subprocess,sys,time,calendar
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL='https://www.oep.gov.bd/reports/country-clearance'
END='2026-12-16'
slow=0
for y in range(2022,2027):
  for m in range(1,13):
    if (y,m)<(2022,6): continue
    a=f'{y}-{m:02d}-01'; b=min(f'{y}-{m:02d}-{calendar.monthrange(y,m)[1]}',END)
    for g,n in (('','all'),('1','male'),('2','female')):
      f=f'{P}/raw/{y}-{m:02d}-{n}.json'
      if os.path.exists(f): continue
      rows=[];start=0;t0=time.time()
      while True:
        r=subprocess.run(['curl','-sS','-m','120','-G','-H','X-Requested-With: XMLHttpRequest','-H','Accept: application/json',URL]+
          sum((['-d',x] for x in ['draw=1',f'start={start}','length=5000',f'approval_date_from={a}',f'approval_date_to={b}',f'gender_id={g}','all_skills=1']),[])+['-w','\n%{http_code} %{time_total}'],capture_output=True,text=True)
        body,_,st=r.stdout.rpartition('\n'); code,sec=(st.split()+['',''])[:2]
        if code!='200': sys.exit(f'STOP {a} {n} http={code} {r.stderr[:200]}')
        try: p=json.loads(body)['payload']
        except Exception: sys.exit(f'STOP {a} {n} not JSON: {body[:100]}')
        rows+=p['data']; slow=slow+1 if float(sec)>30 else 0
        if slow>=3: sys.exit('STOP site is slow')
        time.sleep(2)
        if len(rows)>=p['recordsTotal'] or not p['data']: break
        start=len(rows)
      s=sum(int(r['total_employee']) for r in rows)
      print(a,b,n,len(rows),p['recordsTotal'],s,p['totalEmployee'],sec,'' if s==int(p['totalEmployee']) else 'MISMATCH',flush=True)
      json.dump({'from':a,'to':b,'sex':n,'total':p['totalEmployee'],'rows':rows},open(f,'w'))
    if (y,m)==(2026,12): break
print('DONE')
