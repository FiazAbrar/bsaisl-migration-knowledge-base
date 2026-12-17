import sys,os,re,json,io,contextlib,argparse
L=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[L,os.path.abspath('../../tools')]
import facts
from data import DEMO,TTC
bn=str.maketrans('০১২৩৪৫৬৭৮৯','0123456789'); dig=lambda s:re.sub(r'\D','',s.translate(bn))
C=json.load(open(L+'/courses.json',encoding='utf-8'))
TXT={n:open(f'sources/{n}.txt',encoding='utf-8').read().splitlines() for n in('bmet-demo-list-pdf','bmet-ttc-list-2026-10')}
def quote(name,phone):
    if phone=='none': return 'kaiumbgttc@gmail.com'
    if phone.startswith('email'): return phone[6:]
    for n,l in enumerate(TXT[name]):
        for m in re.finditer(r'[০-৯0-9][০-৯0-9\-/ ]*',l):
            if dig(phone) in dig(m.group(0)):
                for back in (9,25,60,200):
                    q=l[max(0,m.start()-back):m.end()].strip()
                    if len(facts.norm(q))>=12: return q
                return TXT[name][n-1]+' '+l.strip()
    raise SystemExit('no quote '+phone)
def add(**k):
    d=dict(prefix='LO',visa=None,field=None,value=None,note=None,at=None,no_quote_check=False,quote=''); d.update(k)
    b=io.StringIO()
    with contextlib.redirect_stdout(b): facts.add(argparse.Namespace(**d))
    return b.getvalue().strip()
demo=[l.split('|') for l in DEMO.strip().splitlines()]; ttc=[l.split('|') for l in TTC.strip().splitlines()]
rd='Address read by eye from the page image: the Bangla text layer is garbled.'
blocks={}
for n,d,div,addr,ph in demo:
    i=add(name='bmet-demo-list-pdf',claim=f'DEMO {d}: {addr}; phone {ph} (no. {n} in the list)',quote=quote('bmet-demo-list-pdf',ph.split(', ')[-1]),page_date='2026-09-10',status='verified',note=rd)
    blocks.setdefault(div,[]).append([d,[f'- **{d}**',f'  - District office (DEMO): {addr}; {ph} [{i}].']])
where={d:b for bs in blocks.values() for d,b in bs}
for n,name,d,addr,ph,_ in ttc:
    i=add(name='bmet-ttc-list-2026-10',claim=f'{name}, {d}: {addr}; {ph} (no. {n} in the list)',quote=quote('bmet-ttc-list-2026-10',ph.split(', ')[-1]),page_date='2026-10-11',status='verified',note=rd)
    if ph=='none': ph="BMET's list has no working contact, so ask the district office"
    c,pg,cnt=C[n]; s=f'  - {name}: {addr}; {ph} [{i}].' if addr!=d else f'  - {name}: {ph} [{i}].'
    if c:
        j=add(name='bmet-trades-by-ttc-pdf',claim=f'{name}, {d}, admitted people July 2024 to June 2025 to: '+', '.join(f'{k} ({cnt[k]})' for k in c),page_date='undated',status='possibly-outdated',no_quote_check=True,note='Our sums by trade from the table, p. '+', '.join(map(str,pg))+'. Computer, design, batik, beauty and food-processing courses left out.')
        s+=f' Courses: {", ".join(c)} [{j}].'
    where[d].append(s)
rates=add(name='bmet-trades-by-ttc-pdf',claim="Of people admitted July 2022 to June 2025, those shown as 'Employed (Abroad)': plumbing 722 of 4,352 (17%); welding 2,433 of 14,965 (16%); driving 5,946 of 43,042 (14%); masonry 618 of 4,629 (13%); electrical 3,982 of 31,750 (13%); car repair 1,336 of 11,902 (11%); AC and fridge repair 1,429 of 12,946 (11%); Korean 506 of 5,169 (10%); electronics and phone repair 985 of 12,882 (8%); sewing machine about 7%; computer and design 2,882 of 49,755 (6%); tailoring 283 of 7,976 (4%); all courses 33,317 of 255,837 (13%)",quote='Running Trade/Course',page_date='undated',status='possibly-outdated',note='Our sums over all 36 pages, recomputed by a second checker. Rows with no figure for work abroad are left out (about 47,800 people admitted). The table does not say how people were traced. Known faults in it: Kapasia repeats Manikganj figures, Jhenaidah repeats Kushtia rows, some Jashore rows repeat Noakhali.')
house=add(name='bmet-trades-by-ttc-pdf',claim="Housekeeping, admitted July 2022 to June 2025 and 'Employed (Abroad)': Mohila TTC Dhaka 335 of 9,319 (4%); all other centres 7,677 of 9,015 (85%)",quote='Running Trade/Course',page_date='undated',status='possibly-outdated',note='Our sums. One average (43%) would describe neither.')
jap=add(name='bmet-trades-by-ttc-pdf',claim="Japanese, admitted July 2022 to June 2025 and 'Employed (Abroad)': TTC Manikganj's IM Japan technical intern course 555 of 555; all other Japanese courses 577 of 3,975 (15%)",quote='Running Trade/Course',page_date='undated',status='possibly-outdated',note='Our sums.')
left=add(name='bmet-trades-by-ttc-pdf',claim='The table lists each centre\'s courses with people admitted, people who passed, and people employed abroad and in Bangladesh, July 2022 to June 2025',quote='Running Trade/Course',page_date='undated',status='possibly-outdated')
out=f'''### Government offices and training centres near you

Every district has a DEMO (District Employment and Manpower Office, BMET's local office) and at least one government training centre: a TTC (Technical Training Centre) or an IMT (Institute of Marine Technology). What the DEMO does: see "How do I register on OEP?" and "How do I check my visa is real?" in the Frequently asked questions about going abroad doc. How to apply for a course: see "How do I join a TTC course?" in the same doc.

**Call before you travel.** The numbers are from the lists BMET updated on 10 September and 11 October 2026, and many are the mobile of the officer in charge, who can be moved. Where only a town is given, BMET prints no more than that. Storeys are counted from the ground, so the 2nd storey is one flight up. "Courses" are the main ones each centre took people into between July 2024 and June 2025, not a promise that one is open now [{left}]; computer, design, beauty, batik and food-processing courses are left out, and a centre with no courses named here had none in BMET's table. Ask three things:

- when the next batch of that course starts, and what it costs;
- whether there is a stipend;
- how many people from the last batch are working abroad, and in which country.

#### How many from each course got work abroad

A course is not a job. Of the people BMET's centres took in from July 2022 to June 2025, BMET's table shows this many employed abroad (our sums, rounded) [{rates}]:

- **Plumbing:** about 17 of every 100 who took the course.
- **Welding:** about 16 of every 100 who took the course.
- **Driving:** about 14 of every 100 who took the course.
- **Masonry; electrical work:** about 13 of every 100 who took each course.
- **Car repair; AC and fridge repair:** about 11 of every 100 who took each course.
- **Korean:** about 10 of every 100 who took the course.
- **Electronics and phone repair:** about 8 of every 100 who took the course.
- **Sewing machine operation:** about 7 of every 100 who took the course.
- **Computer and design:** about 6 of every 100 who took the course.
- **Tailoring:** about 4 of every 100 who took the course.
- **Japanese:** about 15 of every 100, leaving out the IM Japan technical intern course at TTC Manikganj, where all 555 went [{jap}].
- **Housekeeping:** 4 of every 100 at the Mohila TTC in Dhaka, about 85 of every 100 at the other centres together [{house}]. Women going to the Middle East for domestic work must take this course (see "What is the housekeeping course?" in the Frequently asked questions about going abroad doc).

Treat these as rough. Centres differ widely, and the table doesn't say whether people went to a job in the trade they learned [{left}].

> **Need to know**
> - Does a TTC help its trainees find a job abroad, or only give the certificate?

'''
for div,bs in blocks.items():
    out+=f'#### Offices and training centres in {div} division\n\n'+'\n'.join('\n'.join(b) for _,b in bs)+'\n\n'
s=open('doc.md',encoding='utf-8',newline='').read(); nl='\r\n' if '\r\n' in s else '\n'; s=s.replace('\r\n','\n')
a='### The Probashi card\n'; assert s.count(a)==1; s=s.replace(a,out+a)
open('doc.md','w',encoding='utf-8',newline='').write(s.replace('\n',nl)); print(len(out.split()),'words')
