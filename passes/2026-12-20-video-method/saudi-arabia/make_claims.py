"""claims-draft.csv -> claims.csv: kind, gain and a person id for every claim.
The 262 guide facts are classified here by hand (FACTS below, read against the transcripts);
the 688 notes keep the kind and gain the second reading gave them. Run from kb-germany."""
import csv, re, collections, hashlib
P = 'passes/2026-12-20-video-method/saudi-arabia/'
# id or id range -> (person, kind, gain, road, note)
F = {}
def put(ids, person, kind, gain, road='', note=''):
    for i in ids.split():
        if '-' in i:
            a, b = i.split('-'); pre = re.match(r'[A-Z]+', a).group(0)
            for n in range(int(a[len(pre):]), int(b[len(pre):]) + 1):
                F['%s%04d' % (pre, n)] = (person, kind, gain, road, note)
        else:
            F[i] = (person, kind, gain, road, note)
BBT = 'basic-bangla-tech-presenter'
put('RB0040-RB0042', BBT, 'opinion', 'sells', 'process', 'Visa dealer (source list); how agencies work, not his own case')
put('RA0022', 'tob-free-visa-driver', 'own', 'views', 'free visa', 'Worker interviewed by a news channel')
put('RA0023 RA0024 RA0025', 'tob-presenter', 'heard', 'views', 'free visa', 'News explainer; no named source on video')
put('RA0026', 'ujjal-free-visa-worker', 'own', 'views', 'free visa', 'His own iqama cost')
put('RA0027 RA0028', 'ujjal-free-visa-worker', 'opinion', 'views', 'free visa', '"often", "on average": general')
put('RB0032', BBT, 'official', 'sells', 'process', 'Reads a BMET rule')
put('RB0033', BBT, 'opinion', 'sells', 'process')
put('RB0043-RB0047', 'tareq-presenter', 'opinion', 'none', 'process', 'General lines about agencies')
put('RB0020-RB0026 RB0028-RB0031', 'tgal-agency-staff', 'opinion', 'sells', 'process', 'Staff of Fayaz International, a Dhaka agency')
put('RB0027', 'tgal-agency-staff', 'saw', 'sells', 'load-unload', 'His agency\'s own workers')
for i in ['SV%04d' % n for n in range(1, 147)]:
    F.setdefault(i, ('', 'official', 'views', 'portal how-to', 'Shown on screen or a step on an official portal'))
put('SV0022 SV0028', 'sv-own', 'own', 'none', 'portal how-to', 'His own account or bank')
put('SV0034 SV0035 SV0036 SV0146', BBT, 'opinion', 'sells', 'change employer', '"half and half": his estimate')
put('SV0045 SV0046 SV0051-SV0056', 'shahin-nazmul', 'own', 'none', 'final exit permit', 'Their own requests')
put('SV0067', 'saudi-tech-presenter', 'opinion', 'views', 'skill test')
put('SV0072-SV0075', 'pordeshe-ami-presenter', 'opinion', 'views', 'skill test', 'Makes videos teaching the test; tells viewers to train if they can')
put('SV0076', 'tareq-presenter', 'heard', 'none', 'free visa')
put('SV0094-SV0097', 'elias-agency-owner', 'opinion', 'sells', 'process', 'Owner of Elias Travels, a travel agency')
put('SV0118 SV0120', 'tareq-presenter', 'own', 'none', 'leave', 'His own refusal, on screen')
put('SV0119', 'tareq-presenter', 'opinion', 'none', 'leave', 'Says it happened every time for himself and others; shows one')
put('SV0121 SV0026 SV0027', 'tareq-presenter', 'opinion', 'none', 'portal how-to')
put('SV0122-SV0126 SV0143', 'bin-mishal-agency-owner', 'opinion', 'sells', 'final exit permit', 'Travel agency owner; offers visas in another video')
put('WK0007 WK0008 WK0024 WK0026', 'bagher-nati', 'own', 'none', 'unpaid wages')
put('WK0009 WK0010 WK0011 WK0023 WK0025', 'bagher-nati', 'heard', 'none', 'unpaid wages', 'His friend\'s and two restaurant men\'s cases, told by him')
put('YT0070', BBT, 'heard', 'sells', 'free visa')
put('YT0071', BBT, 'opinion', 'sells', 'free visa', '"one or two in a hundred": his guess')
put('YT0077 YT0078', 'bin-mishal-agency-owner', 'opinion', 'sells', 'deportation')
put('YT0042', 'shojib-desert-neighbour', 'saw', 'views', 'herding')
put('YT0043', 'shojib-desert-neighbour', 'heard', 'views', 'herding')
put('YT0038-YT0041', 'satkahon-desert-man', 'own', 'none', 'herding')
put('YT0015', 'fardin-restaurant', 'own', 'none', 'restaurant')
put('YT0016-YT0019', 'fardin-restaurant', 'opinion', 'none', 'restaurant', '"usually": general')
put('WK0021 WK0022', 'gaffar-scaffolder', 'own', 'views', 'building')
put('WK0013-WK0016', 'gulf-knowledge-indian', 'own', 'views', 'building', 'An Indian worker, not Bangladeshi')
put('WK0017', 'hasan-house-driver', 'own', 'views', 'house driver')
put('YT0011 YT0012 YT0013', 'imrul-restaurant-men', 'own', 'views', 'restaurant')
put('YT0014', 'imrul-restaurant-men', 'heard', 'views', 'free visa')
put('YT0086 YT0087', 'sijan-rider', 'opinion', 'views', 'delivery')
put('YT0053 YT0054', 'krj-barber', 'own', 'none', 'barber')
put('YT0055-YT0060', 'krj-barber', 'opinion', 'none', 'barber', 'General lines from a barber two years there; channel links Amazon gear only')
put('WK0018-WK0020 WK0031 WK0032', 'musa-labourer', 'own', 'views', 'building')
put('YT0020-YT0024', 'mamun-pump-company-man', 'own', 'none', 'petrol pump')
put('YT0025-YT0028 YT0120', 'mamun-pump-household-visa-man', 'own', 'none', 'petrol pump')
put('YT0061', 'robin-presenter', 'opinion', 'views', 'barber')
put('YT0066-YT0069 YT0072-YT0076', 'rittik-presenter', 'opinion', 'views', 'general', 'Presenter; "his guess" on 90 of 100')
put('YT0079-YT0082 YT0119 YT0123', 'rtv-deported-man', 'own', 'none', 'huroob')
put('YT0083-YT0085', 'rtv-unpaid-man', 'own', 'none', 'unpaid wages')
put('YT0044-YT0046', 'shahed-plasterer', 'own', 'views', 'building')
put('YT0047 YT0048', 'shahed-plasterer', 'opinion', 'views', 'building')
put('YT0001-YT0009 YT0107 YT0118 WK0001-WK0004 WK0027-WK0029', 'sabbir-restaurant', 'own', 'none', 'restaurant')
put('YT0010', 'sabbir-restaurant', 'opinion', 'none', 'general', '"many people I see"')
put('WK0005 WK0006', 'shuvo-worker', 'own', 'none', 'spending')
put('YT0062-YT0065', 'sojib-presenter', 'opinion', 'views', 'house driver', 'Presenter on house driving; not shown driving himself')
put('YT0049-YT0052', 'somrat-presenter', 'opinion', 'views', 'building')
put('YT0029-YT0033 YT0035 YT0037 YT0108 YT0117', 'maskara-herder', 'own', 'none', 'herding')
put('YT0034 YT0036', 'maskara-herder', 'opinion', 'none', 'herding')

def road_of(job, claim):
    s = (job + ' ' + claim).lower()
    for k, ws in [('house work (women)', ['house worker', 'household worker', 'domestic worker', 'housemaid', 'maid']),
                  ('house driver', ['house driver', 'family driver', 'driver']),
                  ('cleaning', ['clean']), ('load-unload', ['load', 'labourer', 'amel', 'helper']),
                  ('warehouse and shops', ['warehouse', 'supermarket', 'shop worker', 'packing', 'pack', 'hypermarket']),
                  ('herding', ['herd', 'shepherd', 'camel', 'goat']), ('delivery', ['delivery', 'courier', 'rider']),
                  ('building', ['scaffold', 'mason', 'plaster', 'tile', 'electric', 'plumb', 'weld', 'construction', 'building']),
                  ('restaurant', ['restaurant', 'kitchen', 'cook']), ('petrol pump', ['petrol']), ('barber', ['barber'])]:
        if any(w in s for w in ws): return k
    return 'general'
def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:30]
out = []
for r in csv.DictReader(open(P + 'claims-draft.csv', encoding='utf-8')):
    if r['source'].startswith('fact'):
        fid = r['source'][5:]
        person, kind, gain, road, note = F[fid]
        if not person: person = slug(r['channel']) + '-presenter'
        r.update(person=person, kind=kind, gain=gain, road=road, note=note)
    else:
        who = r['who'].lower()
        if any(w in who for w in ['presenter', 'host', 'channel', 'runs', 'youtuber', 'vlogger', 'seller', 'agent ']):
            person = slug(r['channel']) + '-presenter'
        else:
            person = r['video'] + '-' + hashlib.md5(slug(r['who'][:40]).encode()).hexdigest()[:4]
        if r['gain'] == 'unclear': r['gain'] = 'views'
        r.update(person=person, road=road_of(r['job'], r['who']), note='')
    out.append(r)
cols = ['claim_id', 'video', 'channel', 'date', 'source', 'person', 'who', 'kind', 'gain', 'when', 'road', 'job', 'topic', 'repeats', 'doubt', 'claim', 'quote', 'note']
with open(P + 'claims.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, cols, extrasaction='ignore'); w.writeheader(); w.writerows(out)
print(len(out), collections.Counter(r['kind'] for r in out), collections.Counter(r['gain'] for r in out))
firsthand = collections.defaultdict(set)
for r in out:
    if r['kind'] in ('own', 'saw'): firsthand[r['road']].add(r['person'])
for k, v in sorted(firsthand.items(), key=lambda x: -len(x[1])): print(k, len(v))
print('people', len(set(r['person'] for r in out)))
