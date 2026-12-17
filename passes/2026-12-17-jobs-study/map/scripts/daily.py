"""Daily slices around the July 2025 label change. Same rules: one at a time, 2 s apart."""
import subprocess,json,time,sys,os,datetime as D
a,b=[D.date.fromisoformat(x) for x in sys.argv[1:3]]
while a<=b:
  f=f'raw/daily/{a}.json'
  if not os.path.exists(f):
    r=subprocess.run(['curl','-sS','-m','120','-G','-H','X-Requested-With: XMLHttpRequest','-H','Accept: application/json','https://www.oep.gov.bd/reports/country-clearance']+sum((['-d',x] for x in ['draw=1','start=0','length=5000',f'approval_date_from={a}',f'approval_date_to={a}','gender_id=','all_skills=1']),[]),capture_output=True,text=True)
    p=json.loads(r.stdout)['payload']; assert len(p['data'])==p['recordsTotal']; json.dump(p,open(f,'w')); time.sleep(2)
  d=json.load(open(f))['data']; g=lambda c,l:sum(x['total_employee'] for x in d if (c is None or x['country_name']==c) and x['category_name']==l)
  o=lambda l:sum(x['total_employee'] for x in d if x['country_name']!='Saudi Arabia' and x['category_name']==l)
  print(a,a.strftime('%a'),'all',sum(x['total_employee'] for x in d),'| Saudi Worker',g('Saudi Arabia','Worker'),'loaders',g('Saudi Arabia','Loading Unloading Labour'),'casual',g('Saudi Arabia','A Casual Worker'),'| elsewhere Worker',o('Worker'),'Labour',o('Labour'),'casual',o('A Casual Worker'),'| Sing Worker',g('Singapore','Worker'),'Builder',g('Singapore','A Builder'))
  a+=D.timedelta(1)
