"""Build claims.csv for the Oman guide from claims-draft.csv plus the VO facts added in this pass.
Run from kb-germany: python3 passes/2026-12-20-video-method/oman/make_claims.py
Classification by hand below (person, who, kind, gain, when, topic, seller_evidence, counts, note), read against each transcript."""
import csv, re, os
ROOT = os.getcwd(); P = ROOT + '/passes/2026-12-20-video-method/oman/'; C = ROOT + '/countries/oman/'
facts = {r['id']: r for r in csv.DictReader(open(C + 'facts.csv', encoding='utf-8'))}
doc = open(C + 'doc.md', encoding='utf-8').read()
draft = list(csv.DictReader(open(P + 'claims-draft.csv', encoding='utf-8')))
ZC_EV = 'Transcript 2:19-2:23: "আর যদি চান আপনারা আমাদের মাধ্যমে ওমানের ভিসা চেক দিতে পারেন। WhatsApp নাম্বারে যোগাযোগ করুন" (have the check done through us; contact on WhatsApp). No price stated, so contact, not sells.'
W = {  # who labels
 'bat': 'Batagashi official, a travel channel filming on a farm in Oman', 'easy': 'Easy life vlog, Bangladeshi filming beside a supermarket in Oman, going by friends who work there',
 'kd': 'The man who runs K Danger2, working in the Gulf', 'kash': 'Kashif Ahmed Zaeem, video maker in Oman on work matters',
 'gard': 'Gardener in a date garden near Ibri, ten years in Oman, four with this sponsor (on MR.Mahfuz)', 'mah': 'Mahfuz Rahman, mall worker in Ibri who runs MR.Mahfuz',
 'uncle': "Mahfuz's maternal uncle in Oman, who has arranged visas before", 'rony': 'Mohammad Rony Miah, Bangladeshi in Oman, filming the MOL portal',
 'hab': 'Habiba, Bangladeshi house worker in Oman 1 year 5 months (Probash Time)', 'pt': 'Probash Time news report', 'p24': 'Probashi 24 narrated script',
 'amena': 'Mother of a young man sent to Oman in January 2020 through a neighbour (RK News24)', 'seraj': 'Farm worker from Cumilla on a Bangladeshi-owned farm in Oman (Shykh Seraj, Channel i)',
 'talk': 'Presenter of Talk ik, a channel for Bangladeshis in Oman', 'twu': 'Tech With Urdu, helper channel in Oman (portal screens)', 'twuv': 'Presenter of Tech With Urdu Vlogs, in Oman',
 'vt': 'Indian worker who took Althawat Holding LLC to the labour court in Ruwi (Voicetak job info)', 'wah': 'Waheed Informative & Tech Channel (ROP app screens)',
 'zc': 'Zero Chinta Life, Bangladeshi channel showing the ROP visa check', 'ctg': 'Presenter of Chattala Somoy TV who asked several Sanad centres', 'pa': 'Presenter of Probashir Awaz, in Oman',
 'gani': 'Abdul Gani, cleaner in Oman 2017 to 2025, home ill (DBC News)', 'gaf': 'Cleaner from Gafargaon, Mymensingh, five months in Oman before Kuwait (Monir Mirza Eid)',
 'three': 'Three Dhaka-district men who paid for Oman visas (Jamuna TV 360 Degree)', 'bmet': "BMET's Oman desk at Probashi Kallyan Bhaban, as shown by Jamuna TV",
}
# fact id: (person, whokey, kind, gain, when, topic, counts, note)
F = {
 'YT0039': ('batagashi-presenter','bat','opinion','views','','pay','','General figure, not his own pay; he is a travel channel (VO0020)'),
 'YT0040': ('batagashi-presenter','bat','opinion','views','','pay','',''),
 'VO0020': ('batagashi-presenter','bat','own','views','2026','who','',''),
 'YT0029': ('easylife-presenter','easy','heard','none','','pay','','From friends at the supermarket'),
 'YT0030': ('easylife-presenter','easy','heard','none','','hours','',''), 'YT0031': ('easylife-presenter','easy','heard','none','','hours','',''),
 'YT0032': ('easylife-presenter','easy','heard','none','','food','',''),
 'YT0027': ('kdanger2-presenter','kd','opinion','none','','pay','','His sum, not a case'),
 'GV0029': ('kashif-zaeem','kash','heard','none','2026','wps','','Example is hypothetical; no case named'),
 'YT0035': ('mahfuz-gardener','gard','own','none','about 2021','pay','om-told;om-pay;om-steady','First month with this sponsor; four years with him'),
 'YT0036': ('mahfuz-gardener','gard','own','none','2025','pay','',''), 'YT0037': ('mahfuz-gardener','gard','own','none','2025','hours','',''),
 'YT0065': ('mahfuz-gardener','gard','opinion','none','2025','pay','','What new garden workers get, not his own'),
 'YT0066': ('mahfuz-ibri-mall','mah','opinion','views','2025','hours','','Mahfuz summing up garden work'),
 'YT0015': ('mahfuz-uncle-oman','uncle','opinion','none','2025','cost','','His costing of one visa while visas were closed; no offer seen'),
 'YT0016': ('mahfuz-ibri-mall','mah','opinion','views','2025','cost','','Not his own case'), 'YT0067': ('mahfuz-ibri-mall','mah','opinion','views','2025','cost','',''),
 'YT0017': ('mahfuz-ibri-mall','mah','opinion','views','2025','free visa','',''), 'YT0019': ('mahfuz-ibri-mall','mah','opinion','views','2025','advice','',''),
 'YT0033': ('mahfuz-ibri-mall','mah','own','views','2025','pay','om-told;om-pay;om-steady',''), 'YT0034': ('mahfuz-ibri-mall','mah','own','views','2025','hours','',''),
 'VO0019': ('mahfuz-ibri-mall','mah','own','views','2025','pay','',''),
 'YT0044': ('habiba-housemaid-oman','hab','own','none','2024','pay','om-pay',''), 'YT0045': ('habiba-housemaid-oman','hab','own','none','2025','pay','',''),
 'YT0046': ('habiba-housemaid-oman','hab','own','none','2025','conditions','',''), 'VO0014': ('habiba-housemaid-oman','hab','own','none','2025','who','om-told',''),
 'VO0015': ('habiba-housemaid-oman','hab','own','none','2024 to 2025','employer','om-steady',''), 'VO0016': ('habiba-housemaid-oman','hab','own','none','2025','money home','',''),
 'YT0007': ('probash-time-news','pt','heard','views','2026','status','',''), 'YT0008': ('probash-time-news','pt','own','views','2026','status','','The video carries an advert for flats'),
 'YT0041': ('probashi24-narrator','p24','opinion','views','2026','pay','',''),
 'YT0052': ('amena-anwar-mother','amena','own','none','2020','cost','om-told;om-cost','She paid; told in January 2023'),
 'YT0054': ('amena-anwar-mother','amena','heard','none','2020','brokers','','Her son\'s experience as he told her'),
 'YT0055': ('amena-anwar-mother','amena','own','none','2020 to 2023','refund','',''), 'YT0068': ('amena-anwar-mother','amena','heard','none','2020','brokers','',''),
 'VO0017': ('amena-anwar-mother','amena','saw','none','2020','came home','om-left',''),
 'YT0056': ('seraj-farmworker-cumilla','seraj','own','none','2015 to 2022','farm','om-told;om-steady',''),
 'YT0025': ('talkik-presenter','talk','heard','views','2022','free visa','','Messages sent to him'), 'YT0022': ('talkik-presenter','talk','heard','views','2023','free visa','','Messages sent to him'),
 'YT0023': ('talkik-presenter','talk','heard','views','2023','free visa','',''), 'YT0024': ('talkik-presenter','talk','opinion','views','2023','advice','',''),
 'YT0047': ('talkik-presenter','talk','heard','views','2026','renewal','','Going by Omani news reports (VO0018)'), 'VO0018': ('talkik-presenter','talk','heard','views','2026','renewal','',''),
 'GV0004': ('techwithurdu-presenter','twu','official','none','2025','portal','',''), 'GV0005': ('techwithurdu-presenter','twu','official','none','2025','portal','',''),
 'GV0006': ('techwithurdu-presenter','twu','official','none','2025','portal','',''),
 'GV0021': ('techwithurdu-vlogs-presenter','twuv','heard','none','2026','transfer','',''), 'GV0022': ('techwithurdu-vlogs-presenter','twuv','heard','none','2026','transfer','',''),
 'GV0023': ('techwithurdu-vlogs-presenter','twuv','heard','none','2026','status','',''), 'GV0033': ('techwithurdu-vlogs-presenter','twuv','heard','none','2026','transfer','',''),
 'GV0027': ('waheed-presenter','wah','official','none','2026','portal','',''), 'GV0028': ('waheed-presenter','wah','official','none','2026','portal','',''),
 'GV0024': ('zerochinta-presenter','zc','official','contact','2026','visa check','',''), 'GV0025': ('zerochinta-presenter','zc','official','contact','2026','visa check','',''),
 'GV0026': ('zerochinta-presenter','zc','opinion','contact','2026','visa check','',''), 'VO0013': ('zerochinta-presenter','zc','own','contact','2026','visa check','',''),
 'YT0049': ('chattala-presenter','ctg','heard','none','2024','card fine','',''),
 'YT0009': ('probashir-awaz-presenter','pa','opinion','views','2026','status','','No source given'), 'VO0021': ('amena-anwar-mother','amena','own','none','2020','cost','',''), 'VO0022': ('mahfuz-gardener','gard','own','none','2025','who','',''), 'VO0023': ('seraj-farmworker-cumilla','seraj','own','none','2023','who','',''),
 'YT0010': ('probashir-awaz-presenter','pa','heard','views','2026','transfer','','A rule; backed in the doc by E0223 and KC0080'),
 'VO0001': ('abdul-gani-cleaner-oman','gani','own','none','2017','who','om-told',''), 'VO0002': ('abdul-gani-cleaner-oman','gani','own','none','2025','health','',''),
 'VO0003': ('abdul-gani-cleaner-oman','gani','own','none','2025','came home','om-left',''), 'VO0004': ('abdul-gani-cleaner-oman','gani','own','none','2025','health','',''),
 'VO0005': ('gafargaon-cleaner-kuwait','gaf','own','none','','who','om-told','Year not said; told in November 2025'), 'VO0006': ('gafargaon-cleaner-kuwait','gaf','own','none','','pay','om-pay',''),
 'VO0007': ('gafargaon-cleaner-kuwait','gaf','own','none','','left','om-left',''), 'VO0008': ('gafargaon-cleaner-kuwait','gaf','opinion','none','','left','',''),
 'VO0009': ('oman-three','three','own','none','2018','cost','','Paid and never left; reporter\'s narration of their case'), 'VO0010': ('oman-three','three','own','none','2018','visa check','',''),
 'VO0012': ('oman-three','three','own','none','2018','fake visa','',''), 'VO0011': ('bmet-oman-desk-2018','bmet','official','none','2018','fake visa','',''),
}
for i in range(12, 18): F['GV%04d' % i] = ('rony-miah-oman','rony','official','none','2026','portal','','Portal screens')
for i in range(1, 11): F['WK%04d' % i] = ('voicetak-oman-worker','vt','own','none','2023','labour case','','')
F['WK0006'] = ('voicetak-oman-worker','vt','saw','none','2023','pay','','Pay of men on a basic RO 60 at his company')
F['WK0008'] = ('voicetak-oman-worker','vt','saw','none','2023','labour case','',"His friend's case")
F['WK0001'] = F['WK0001'][:6] + ('om-told','')
F['WK0003'] = F['WK0003'][:6] + ('om-left','')
cited = set(re.findall(r'\b(?:YT|GV|WK|VO)\d{4}\b', doc))
yt = {fid for fid, r in facts.items() if 'youtube.com' in r['url'] or 'youtu.be' in r['url']}
missing = sorted((cited & yt) - set(F)); assert not missing, missing
# notes kept: they bear on a sentence or carry evidence
NOTES = {'O0230': ('zerochinta-presenter','zc','own','contact','2026','visa check','','Seller evidence for VO0013'),
         'O0177': ('talkik-presenter','talk','heard','views','2026','renewal','','Behind YT0047 and VO0018'),
         'O0044': ('kashif-zaeem','kash','opinion','none','2026','wps','','His example behind GV0029 is hypothetical'),
         'O0006': ('batagashi-presenter','bat','opinion','views','','farm work','','Describes the work, not his own'),
         'O0151': ('amena-anwar-mother','amena','own','none','2020','cost','','Tk 2.5 lakh of the Tk 3.65 lakh went to the broker\'s family'),
         'O0024': ('easylife-presenter','easy','heard','none','','pay','','Supermarket pay ceiling, from friends; not used'),
         'O0141': ('probashi24-narrator','p24','opinion','views','2026','farm visas','',''),
         'O0062': ('mahfuz-ibri-mall','mah','opinion','views','2025','pay','','Speaker label in transcript unclear; YT0065 used instead')}
bydraft = {r['source'][5:]: r for r in draft if r['source'].startswith('fact ')}
cols = 'claim_id,video,channel,date,second,source,person,who,kind,gain,when,topic,claim,quote,seller_evidence,counts,note'.split(',')
out = []
def vid_of(url):
    m = re.search(r'(?:v=|youtu\.be/)([\w-]{11})', url); return m.group(1)
def sec_of(url):
    m = re.search(r'[?&]t=(\d+)', url); return m.group(1) if m else ''
for fid in sorted(cited & yt, key=lambda x: (facts[x]['saved_file'], x)):
    f = facts[fid]; person, wk, kind, gain, when, topic, counts, note = F[fid]
    d = bydraft.get(fid, {})
    meta = {}
    for l in open(C + 'sources/' + f['saved_file'], encoding='utf-8').read().split('\n')[:8]:
        m = re.match(r'- (\w+): (.*)', l)
        if m: meta[m.group(1)] = m.group(2).strip()
    out.append(dict(claim_id=d.get('claim_id', 'N-' + fid), video=vid_of(f['url']), channel=meta.get('channel', ''), date=meta.get('published', ''),
                    second=sec_of(f['url']), source='fact ' + fid, person=person, who=W[wk], kind=kind, gain=gain, when=when, topic=topic,
                    claim=f['claim'], quote=f['quote'], seller_evidence=ZC_EV if gain == 'contact' else '', counts=counts, note=note))
for r in draft:
    if r['claim_id'] in NOTES:
        person, wk, kind, gain, when, topic, counts, note = NOTES[r['claim_id']]
        out.append(dict(claim_id=r['claim_id'], video=r['video'], channel=r['channel'], date=r['date'], second=r['second'], source=r['source'], person=person,
                        who=W[wk], kind=kind, gain=gain, when=when, topic=topic, claim=r['claim'], quote=r['quote'],
                        seller_evidence=ZC_EV if gain == 'contact' else '', counts=counts, note=note))
with open(P + 'claims.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, cols); w.writeheader(); w.writerows(out)
print(len(out), 'rows;', sum(1 for r in out if r['counts']), 'tagged')
