"""Build claims.csv for the Kuwait guide from claims-draft.csv, the new VK facts and the hand classification below.
Run from kb-germany: python3 passes/2026-12-20-video-method/kuwait/make_claims.py"""
import csv, os, re
ROOT = os.getcwd(); P = ROOT + '/passes/2026-12-20-video-method/kuwait/'; C = ROOT + '/countries/kuwait/'
facts = {r['id']: r for r in csv.DictReader(open(C + 'facts.csv', encoding='utf-8'))}
doc = open(C + 'doc.md', encoding='utf-8').read()
cited = set(re.findall(r'[A-Z]{1,3}\d{4}', doc))
draft = list(csv.DictReader(open(P + 'claims-draft.csv', encoding='utf-8')))

CH = {}  # video -> (channel, date)
for r in draft: CH[r['video']] = (r['channel'].strip(), r['date'])
CH['50VrGstxgeE'] = ('BD Jahangir Vlog', '20261012')

JAHANGIR_EV = 'Description of BD Jahangir Vlog videos (seller-signs.csv, kuwait-other): "Message করুন আমি সময় পেলেই রিপ্লাই দেওয়ার চেষ্টা করবো ইনশাআল্লাহ! আমাদের অফিসিয়াল ফেসবুক পেজে যুক্ত হন" (invites messages; no visa or job offered in the saved words)'
MONIR_EV = 'OjvF0RLPM9s 10:00: "আমার ডিসক্রিপশনে আমার পেজের লিংক দেওয়া আছে যারা আমার সাথে যোগাযোগ করতে চান" (invites contact; no offer seen)'
PEOPLE = {  # person: (who, gain, seller_evidence, when)
 'alamin-cleaner-kuwait': ('Mohammad Alamin from Chandpur, hospital cleaner about 10 months in Kuwait', 'none', '', '2023-2024'),
 'riyad-cleaner-kuwait': ('Riyad from Jamalpur, hospital cleaner 10 months in Kuwait', 'none', '', '2023-2024'),
 'rahmat-ali-cleaner-kuwait': ("Rahmat Ali from Brahmanbaria, doctor's messenger on a cleaning-company visa, 11 months in Kuwait", 'none', '', '2023-2024'),
 'abdul-hakim-cleaner-kuwait': ('Abdul Hakim from Madarganj, Jamalpur, hospital cleaner two years in Kuwait', 'none', '', '2023-2025'),
 'sarail-cleaner-kuwait': ('Cleaner from Sarail, Brahmanbaria, two years two months in Kuwait', 'none', '', '2024-2026'),
 'sohel-rana-cleaner-kuwait': ('Sohel Rana from Puthia, Rajshahi, cleaner on a government contract, three months in Kuwait', 'none', '', '2025'),
 'kuwait-cleaner-8lakh-120kd': ('Cleaner three months in Kuwait, first of four newcomers', 'none', '', '2025'),
 'gafargaon-cleaner-kuwait': ('Cleaner from Gafargaon, Mymensingh, three months in Kuwait', 'none', '', '2025'),
 'sohan-cleaner-kuwait': ('Mohammad Sohan from Narsingdi, cleaner three months in Kuwait', 'none', '', '2025'),
 'rakibul-cleaner-kuwait': ('Rakibul Islam from Phulbaria, Mymensingh, cleaner three months in Kuwait', 'none', '', '2025'),
 'ismail-cleaner-kuwait': ('Ismail, cleaner in a government office for a cleaning company, runs NK Ismail Vlogs', 'views', 'LeesMO3Yy0c 3:33: "amar channel-ta jodi notun hoye thaken obossoi subscribe kore pashe thakben" (his own channel)', '2024-2026'),
 'nipa-cleaner-kuwait': ('Nipa from Dinajpur Sadar, woman cleaner a year and a half in Kuwait', 'contact', 'PXZ1twE__8I 5:57: "বাট কেউ যদি আসতে চায় সেই ক্ষেত্রে হয়তোবা আমি আমি আমার মারফতে আপনাকে জানাইতে পারবো।"; 5:33 "আমার লিংকটাও দেওয়া থাকবে, সবাই আমাকে ফলো করবেন"', '2025-2026'),
 'chandpur-helper-kuwait': ('Restaurant helper at the dough counter, from Hajiganj, Chandpur, six months in Kuwait', 'none', '', '2024'),
 'welder-kishoreganj-kuwait-2026': ('Welder from Kishoreganj, seven months in Kuwait', 'none', '', '2026'),
 'khadem-guard-kuwait-2026': ('Security guard two and a half years in Kuwait on a khadem (house) visa', 'none', '', '2023-2026'),
 'abdul-salam-kuwait': ('Abdul Salam from Rangunia, Chattogram, tradesman on a khadem visa, two years four months in Kuwait', 'none', '', '2024-2026'),
 'raihan-kuwait': ('Raihan from Fatikchhari, Chattogram, salesman on a soun ahli visa, a year and a half in Kuwait', 'none', '', '2025-2026'),
 'bd-jahangir-filmer-kuwait': ('Presenter of BD Jahangir Vlog, lives in Kuwait', 'contact', JAHANGIR_EV, ''),
 'monir-mirza-eid-kuwait': ('Monir Mirza Eid, YouTuber in Kuwait', 'contact', MONIR_EV, ''),
 'laksam-man-kuwait-2017': ('One of two men in Kuwait since 2017 (from Laksam and Sirajganj), one now in a ministry', 'none', '', ''),
 'monzur-hossain-bhuiyan': ('Monzur Hossain Bhuiyan, Bangladeshi businessman in Kuwait since 1991', 'none', '', ''),
 'voice-of-probashi-presenter': ('Presenter of Voice Of Probashi', 'views', '', ''),
 'asikul-kuwait': ('Asikul, Bangladeshi in Kuwait, presenter of Life in Kuwait with Asikul', 'views', '', ''),
 'tushar-mia-16-presenter': ('Man who runs Tushar Mia 16, in Kuwait', 'contact', 'qvmunt_tOkA 0:47: "যাদের পার্সোনালি অনেক কিছু জানার ইচ্ছে থাকবে বা আসার ইচ্ছে থাকবে আমাকে কমেন্ট করে জানাবেন বা আমার সাথে যোগাযোগ করবেন"', ''),
 'bd-ambassador-kuwait': ("Bangladesh's ambassador in Kuwait", 'none', '', ''),
 'bd-embassy-kuwait': ('Bangladesh Embassy in Kuwait (ambassador on Channel 24)', 'none', '', ''),
 'jamuna-kuwait-reporter': ('Jamuna TV report from Kuwait', 'none', '', ''),
 'aimgulf': ('AimGulf, a Gulf job site', 'views', '1XXayvycewo 2:00: "New jobs get posted daily on aimgulf.com, so you can apply directly"; 4:10 on screen: "100% Free for Job Seekers" (promotes its own site; no fee asked)', ''),
 'giva-talks': ('Presenter of Giva talks, in Kuwait', 'none', '', ''),
 'palaboy-ofw': ('Palaboy OFW, Filipino in Kuwait', 'none', '', ''),
 'planetgoa': ('Presenter of Planetgoa, Indian in Kuwait', 'none', '', ''),
 'singhspeakskw': ('Singhspeakskw, a company user of PAM\'s site', 'none', '', ''),
 'rajeev-oommen': ('Rajeev Oommen, Malayali in Kuwait', 'views', '', ''),
 'kuwait-information-driver': ('Bangladeshi who runs KUWAIT INfORMATION, a company driver in Kuwait', 'views', '', ''),
 'bijoylifekuwait': ('BijoyLifeKuwait, Bangladeshi in Kuwait', 'contact', 'PRR0lR0P8Io 0:00: "আপনারা আমার সাথে যোগাযোগ করুন। আপনাদের ভিসার কপি আমাকে পাঠান আমি আপনাদেরকে অনলাইনে চেক দিয়ে দিব।"', ''),
 'ashik-drama-zone-presenter': ('Presenter of Ashik Drama-zone', 'views', '', ''),
 'marafie-striker-kuwait-2019': ('Older striking worker of the Marafie company', 'none', '', '2012-2019'),
 'kuwait-school-cleaner-striker-2022': ('Striking school cleaner in footage shared by KUWAIT Vlogger', 'none', '', '2021-2022'),
 'masala-magic-reporter': ('Masala Magic, Hindi news channel', 'views', '', ''),
 'jahangir-50vr-medical-man': ('Man in Kuwait declared medically unfit repeatedly (BD Jahangir Vlog)', 'none', '', ''),
 'unknown': ('', '', '', ''),
}
VIDEO_PERSON = {'1XXayvycewo': 'aimgulf', 'H8bl2Tz3HJ4': 'ashik-drama-zone-presenter', '12kDui-a7Ms': 'abdul-hakim-cleaner-kuwait',
 '4a7BsFO2j3M': 'bd-jahangir-filmer-kuwait', 'IEjY5P4owSA': 'laksam-man-kuwait-2017', 'cqnatKcE7ms': 'welder-kishoreganj-kuwait-2026',
 'vyXp_jRGQqQ': 'sarail-cleaner-kuwait', 'zTeMfThCSWw': 'khadem-guard-kuwait-2026', 'PRR0lR0P8Io': 'bijoylifekuwait', 'qXX_O0F1LJo': 'bd-embassy-kuwait',
 'jAsb3E5rFMU': 'giva-talks', '0itlHICgNIw': 'bd-ambassador-kuwait', '9bZMQE2ci_E': 'kuwait-information-driver', 'Pp923JYf0Sg': 'kuwait-information-driver',
 'zGSa_dDe3AU': 'kuwait-school-cleaner-striker-2022', 'L7PciTgDE3g': 'asikul-kuwait', 'FPuqqwT2Td0': 'sohel-rana-cleaner-kuwait', 'PXZ1twE__8I': 'nipa-cleaner-kuwait',
 'iFeITDd04PE': 'chandpur-helper-kuwait', 'LeesMO3Yy0c': 'ismail-cleaner-kuwait', 'mMR3CE_pxwY': 'palaboy-ofw', 'rlK_0jjKpIA': 'planetgoa',
 'ahb65bTd2O8': 'marafie-striker-kuwait-2019', '53jrTI-Q9i4': 'rahmat-ali-cleaner-kuwait', 'o3WUJhzLNjc': 'rajeev-oommen', '382dsCUA9FM': 'singhspeakskw',
 'vA41y4jfM0k': 'monzur-hossain-bhuiyan', 'qvmunt_tOkA': 'tushar-mia-16-presenter', 'JCpbXdFV_5M': 'voice-of-probashi-presenter', 'nWJBbP2OG6Y': 'masala-magic-reporter',
 'iqerLe4-DSg': 'alamin-cleaner-kuwait', 'OjvF0RLPM9s': 'kuwait-cleaner-8lakh-120kd', '50VrGstxgeE': 'abdul-salam-kuwait'}

# fact id -> (person or None for video default, kind, counts, note)
F = {
 'GV0023': (None, 'heard', '', 'Fee claim from a transcript alone: moved to a Need to know (hard line 2)'),
 'GV0024': (None, 'heard', '', 'Told as AimGulf\'s words in the doc'), 'GV0025': (None, 'heard', '', 'Told as AimGulf\'s words in the doc'),
 'GV0007': (None, 'official', '', 'Shows Sahel screens'), 'GV0008': (None, 'official', '', 'Shows Sahel screens'), 'GV0009': (None, 'official', '', ''),
 'GV0010': (None, 'official', '', ''), 'GV0011': (None, 'official', '', ''), 'GV0016': (None, 'official', '', 'Shows Sahel'), 'GV0017': (None, 'official', '', 'Shows Sahel'),
 'GV0026': (None, 'official', '', ''), 'GV0027': (None, 'official', '', "Shows PAM's site"), 'GV0020': (None, 'heard', '', "A friend's friend's case"), 'GV0021': (None, 'opinion', '', ''),
 'GV0002': (None, 'official', '', "Shows MOI's page"), 'GV0003': (None, 'official', '', 'No real visa tried'), 'GV0004': (None, 'heard', '', ''),
 'GV0028': (None, 'heard', '', 'General line by a company driver'), 'GV0029': (None, 'official', '', ''), 'GV0031': (None, 'official', '', ''),
 'GV0005': (None, 'own', '', 'His own offer to check visa copies; told in the doc as a scam warning'),
 'WK0018': (None, 'official', '', ''), 'WK0019': (None, 'official', '', ''), 'WK0020': (None, 'official', '', ''), 'WK0021': (None, 'official', '', ''),
 'WK0024': (None, 'official', '', ''), 'WK0025': (None, 'official', '', ''),
 'YT0112': (None, 'official', '', ''), 'YT0100': (None, 'opinion', '', ''), 'YT0101': (None, 'heard', '', ''),
 'YT0067': (None, 'heard', '', 'Two men speak together; filed under one id, not counted'), 'YT0069': (None, 'heard', '', 'General claim, not their own deduction'), 'YT0070': (None, 'opinion', '', ''),
 'YT0076': (None, 'opinion', '', 'Presenter\'s estimate, not his pay'), 'YT0077': (None, 'opinion', '', ''), 'YT0078': (None, 'opinion', '', ''), 'YT0079': (None, 'opinion', '', ''),
 'YT0116': (None, 'opinion', '', ''), 'YT0117': (None, 'opinion', '', ''), 'YT0118': (None, 'opinion', '', ''),
 'YT0053': (None, 'heard', '', 'A viewer\'s message read out'), 'YT0055': (None, 'opinion', '', ''), 'YT0113': (None, 'opinion', '', ''), 'YT0114': (None, 'opinion', '', ''),
 'YT0032': (None, 'opinion', '', ''),
 'YT0036': (None, 'own', '', ''), 'YT0038': (None, 'own', '', 'His own KD 150, with a general line'), 'YT0039': (None, 'heard', '', 'He pays no rent himself'), 'YT0040': (None, 'opinion', '', ''),
 'YT0060': (None, 'heard', '', ''), 'YT0063': (None, 'heard', '', ''),
 'YT0097': (None, 'heard', '', 'What a woman pays now; not her own cost'),
 'YT0002': ('alamin-cleaner-kuwait', 'own', '', ''), 'YT0115': ('alamin-cleaner-kuwait', 'own', '', ''),
 'YT0043': ('alamin-cleaner-kuwait', 'own', 'kw-told', 'Speaker is Alamin (0:08), 7 lakh at 0:19'),
 'YT0008': ('alamin-cleaner-kuwait', 'heard', '', 'What the company will ask; speaker lines unlabelled, Alamin or Riyad'), 'YT0010': ('alamin-cleaner-kuwait', 'opinion', '', ''),
 'YT0044': ('riyad-cleaner-kuwait', 'own', 'kw-cleaners-sent', 'Riyad at 2:17; jobs-kwc-sent does not count him'),
 'YT0045': (None, 'own', 'kw-told', ''), 'YT0048': (None, 'own', '', ''),
 'YT0087': (None, 'own', 'kw-told', ''), 'YT0089': (None, 'own', '', ''), 'YT0090': (None, 'own', 'kw-cleaners-sent', ''), 'YT0091': (None, 'own', '', 'What he was told before coming'), 'YT0092': (None, 'opinion', '', ''),
 'YT0011': (None, 'own', '', ''),
 'YT0018': ('kuwait-cleaner-8lakh-120kd', 'own', 'kw-told;kw-newcomers', ''), 'YT0019': ('kuwait-cleaner-8lakh-120kd', 'own', '', ''), 'YT0020': ('kuwait-cleaner-8lakh-120kd', 'own', '', ''),
 'YT0021': ('kuwait-cleaner-8lakh-120kd', 'own', '', ''), 'YT0107': ('kuwait-cleaner-8lakh-120kd', 'own', '', ''),
 'YT0023': ('gafargaon-cleaner-kuwait', 'own', 'kw-told;kw-newcomers', ''), 'YT0024': ('gafargaon-cleaner-kuwait', 'own', '', 'At 2:03 "they said 90"; at 5:10 the broker had said about 120'),
 'YT0025': ('sohan-cleaner-kuwait', 'own', 'kw-told;kw-newcomers', ''), 'YT0026': ('sohan-cleaner-kuwait', 'own', '', 'Sohan answers; the presenter asks all four'),
 'WK0001': (None, 'own', 'kw-told', ''), 'WK0002': (None, 'own', '', ''), 'WK0003': (None, 'heard', '', 'Speaker not clear; told in the doc as "it was said"'),
 'WK0004': (None, 'own', '', ''), 'WK0026': (None, 'own', 'kw-cleaners-years', ''),
 'WK0005': (None, 'own', 'kw-told', ''), 'WK0006': (None, 'own', 'kw-cleaners-sent', ''), 'WK0007': (None, 'own', '', ''), 'WK0027': (None, 'own', '', ''), 'WK0028': (None, 'opinion', '', ''),
 'WK0008': (None, 'own', '', ''), 'WK0009': (None, 'own', 'kw-told', ''), 'WK0010': (None, 'own', '', ''), 'WK0023': (None, 'own', '', ''), 'WK0029': (None, 'own', '', ''),
 'WK0011': (None, 'saw', '', 'A cook in his restaurant'), 'WK0012': (None, 'saw', '', ''),
 'WK0013': (None, 'own', 'kw-told', ''), 'WK0014': (None, 'own', '', ''), 'WK0015': (None, 'own', '', ''), 'WK0016': (None, 'own', '', ''), 'WK0017': (None, 'own', '', ''),
 # new VK facts
 'VK0001': ('riyad-cleaner-kuwait', 'own', 'kw-told', ''), 'VK0002': ('riyad-cleaner-kuwait', 'own', '', ''), 'VK0003': ('riyad-cleaner-kuwait', 'own', 'kw-cleaners-years', ''),
 'VK0004': (None, 'own', '', ''), 'VK0005': (None, 'own', '', ''), 'VK0006': (None, 'own', 'kw-cleaners-years', ''), 'VK0007': (None, 'own', '', ''),
 'VK0008': ('bd-jahangir-filmer-kuwait', 'opinion', '', ''),
 'VK0009': (None, 'own', 'kw-told', ''), 'VK0010': (None, 'own', '', ''), 'VK0011': (None, 'own', '', ''), 'VK0012': (None, 'heard', '', 'What brokers tell people in general'), 'VK0013': (None, 'own', 'kw-cleaners-sent', ''),
 'VK0014': ('gafargaon-cleaner-kuwait', 'own', '', ''), 'VK0015': ('gafargaon-cleaner-kuwait', 'own', '', ''),
 'VK0016': ('rakibul-cleaner-kuwait', 'own', 'kw-told;kw-newcomers', ''), 'VK0017': ('rakibul-cleaner-kuwait', 'own', '', ''),
 'VK0018': ('monir-mirza-eid-kuwait', 'opinion', '', ''), 'VK0039': ('monir-mirza-eid-kuwait', 'opinion', '', ''),
 'VK0019': (None, 'own', '', ''), 'VK0020': (None, 'own', 'kw-told', ''), 'VK0021': (None, 'own', '', ''), 'VK0022': (None, 'own', '', 'Her offer; label in the doc'),
 'VK0023': (None, 'own', 'kw-told', ''), 'VK0024': (None, 'own', '', ''), 'VK0025': (None, 'own', '', ''), 'VK0026': (None, 'own', '', ''),
 'VK0027': ('abdul-salam-kuwait', 'own', '', ''), 'VK0028': ('abdul-salam-kuwait', 'own', 'kw-told', 'Presenter\'s words, which he confirms; captions: "আমি আসছি প্রায় 12 13 লাখ টাকা খরচ হইছে আমার ... খাদেম ভিসায়"'),
 'VK0029': ('abdul-salam-kuwait', 'own', '', ''), 'VK0030': ('abdul-salam-kuwait', 'own', '', ''), 'VK0031': ('abdul-salam-kuwait', 'own', '', ''),
 'VK0032': ('raihan-kuwait', 'own', '', "Said by Abdul Salam beside him; Raihan's own 'আমার টোটাল আড়াই লাখ টাকা' in the captions"),
 'VK0033': ('raihan-kuwait', 'own', '', ''), 'VK0034': ('raihan-kuwait', 'own', 'kw-told', ''), 'VK0035': ('raihan-kuwait', 'own', '', 'Presenter\'s question; at 0:58 "এটা আমার আঙ্কেল"'),
 'VK0036': (None, 'own', '', 'Seller evidence for AimGulf'), 'VK0037': (None, 'own', '', 'Seller evidence for Tushar Mia 16'),
 'VK0038': ('kuwait-cleaner-8lakh-120kd', 'own', '', ''), 'VK0040': (None, 'heard', '', 'Name of the guest'),
}
# notes kept, with person overrides and kind fixes: claim_id -> (person or None, kind or None)
NOTE_PERSON = {'K0040': 'bd-jahangir-filmer-kuwait', 'K0041': 'raihan-kuwait', 'K0042': 'jahangir-50vr-medical-man', 'K0083': 'bd-jahangir-filmer-kuwait',
 'K0095': 'bd-jahangir-filmer-kuwait', 'K0113': 'bd-embassy-kuwait', 'K0130': 'jamuna-kuwait-reporter', 'K0133': 'jamuna-kuwait-reporter', 'K0163': 'monir-mirza-eid-kuwait',
 'K0181': 'gafargaon-cleaner-kuwait', 'K0182': 'gafargaon-cleaner-kuwait', 'K0183': 'monir-mirza-eid-kuwait', 'K0184': 'monir-mirza-eid-kuwait', 'K0185': 'rakibul-cleaner-kuwait',
 'K0255': 'alamin-cleaner-kuwait'}
NOTE_KIND = {'K0081': 'own', 'K0094': 'own', 'K0180': 'own', 'K0182': 'own', 'K0216': 'own', 'K0021': 'own', 'K0024': 'own', 'K0025': 'own', 'K0026': 'own',
 'K0038': 'own', 'K0041': 'own', 'K0093': 'own', 'K0165': 'own', 'K0166': 'own', 'K0217': 'own', 'K0218': 'own', 'K0237': 'own', 'K0255': 'own',
 'K0070': 'own', 'K0071': 'own', 'K0072': 'own', 'K0204': 'own', 'K0205': 'own', 'K0181': 'own', 'K0042': 'own'}
DROP_VIDEOS = {'8_J3psf-Y-g', 'Un4eB-3aoUw', 'mqFnMlTVMZA', 'NxwEnTkknFI', 'TO-tyDnOKgk', 'V_bJr7KiRQQ', '6zFwK4-oG6o', 'jd41jLcnqLU', 'mFbR3gL98rQ', '1TCKMc9O11o',
 'O5r2b6yUMx0', 'JKbYyXc5qA0', '0gjl1vJZhAc', 'aAaKjO1i_iA', 'Hxe7k5IO1wg', 'L0GRdR_fIUU', 'k9VDTmPK1Xs'}
DROP_NOTES = {'K0062', 'K0043'}

def tsec(url):
    m = re.search(r't=(\d+)s', url or ''); return m.group(1) if m else ''

COLS = 'claim_id,video,channel,date,second,source,person,who,kind,gain,when,topic,claim,quote,seller_evidence,counts,note'.split(',')
out = []
for r in draft:
    src = r['source']; vid = r['video']
    if src.startswith('fact'):
        fid = src[5:]
        if fid not in cited: continue
        person, kind, counts, note = F[fid]
    else:
        if vid in DROP_VIDEOS or r['claim_id'] in DROP_NOTES: continue
        person = NOTE_PERSON.get(r['claim_id']); kind = NOTE_KIND.get(r['claim_id'], r['kind'] or 'heard'); counts = ''; note = 'note kept: bears on a guide sentence or person; kind checked for own rows only'
    person = person or VIDEO_PERSON[vid]
    who, gain, ev, when = PEOPLE[person]
    out.append(dict(claim_id=r['claim_id'], video=vid, channel=r['channel'].strip(), date=r['date'], second=r['second'], source=src, person=person, who=who,
                    kind=kind, gain=gain, when=when if kind in ('own', 'saw') else '', topic=r.get('topic', ''), claim=r['claim'], quote=r['quote'],
                    seller_evidence=ev, counts=counts, note=note))
n = 0
for fid in sorted(k for k in F if k.startswith('VK')):
    if fid not in cited and fid not in ('VK0036', 'VK0037'): continue
    f = facts[fid]; vid = f['saved_file'].replace('yt-', '').replace('.md', '')
    person, kind, counts, note = F[fid]; person = person or VIDEO_PERSON[vid]
    who, gain, ev, when = PEOPLE[person]; ch, date = CH[vid]; n += 1
    out.append(dict(claim_id='KV%03d' % n, video=vid, channel=ch, date=date, second=tsec(f['url']), source='fact ' + fid, person=person, who=who,
                    kind=kind, gain=gain, when=when if kind in ('own', 'saw') else '', topic='', claim=f['claim'], quote=f['quote'],
                    seller_evidence=ev, counts=counts, note=note))
missing = [k for k in F if k not in cited and k not in ('VK0036', 'VK0037')]
with open(P + 'claims.csv', 'w', encoding='utf-8', newline='') as fh:
    w = csv.DictWriter(fh, COLS); w.writeheader(); w.writerows(out)
print(len(out), 'rows; classified but not cited:', missing)
uncl = [x for x in cited if x in facts and 'yt-' in facts[x]['saved_file'] and x not in F]
print('cited video facts not classified:', uncl)
