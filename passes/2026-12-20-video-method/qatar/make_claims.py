"""Build claims.csv for the Qatar guide from claims-draft.csv, facts.csv and the hand calls below.
Run from kb-germany: python3 passes/2026-12-20-video-method/qatar/make_claims.py"""
import csv, re, os
ROOT = os.getcwd(); P = ROOT + '/passes/2026-12-20-video-method/qatar/'; C = ROOT + '/countries/qatar/'
draft = list(csv.DictReader(open(P + 'claims-draft.csv', encoding='utf-8')))
facts = {r['id']: r for r in csv.DictReader(open(C + 'facts.csv', encoding='utf-8'))}
doc = open(C + 'doc.md', encoding='utf-8').read()
cited = set(re.findall(r'[A-Z]{1,2}\d{4}', doc))

# person, who, gain, seller_evidence per video (as the video shows the speaker)
K_DANGER = ('k-danger2-presenter', 'The Bangladeshi in Qatar who makes the channel K Danger2', 'contact',
            'Description (seller-signs.csv, qatar-other): "join Whatsapp group link.https://chat.whatsapp.com/..."; a group invite, no paid offer seen; "paid promotion" flag has no saved words')
INFORY = ('infory-presenter', 'The Bangladeshi in Qatar who makes the channel Infory; changed company himself (k2tNrVL8A4o 3:44)', 'none', '')
JOHIRUL26 = ('johirul-network-presenter-2026', 'Johirul, Bangladeshi in Qatar who makes Johirul Network; in July 2026 says he works in a garden for a company (upSiN58nP6g 2:11)', 'none',
             'None in these videos. The unnamed house driver on the same channel in August 2025 (B0HP0wYs0GI, jobs id johirul-house-driver-qatar) passes on visas; not shown to be the same man, so not merged')
RAKIB = ('rakib-khan-tgal', 'Rakib Khan, who sends people abroad (tGal; RAKIB ON CAMERA)', 'sells',
         'W2O7vfKGFSE [0:37] "আমাদের টি গোল্ড থেকে গিভওয়ে হিসেবে একজনকে বিনা খরচে দেশে বাইরে পাঠাবো" (fact VQ0010); jobs claims: JXcKts9TKwg [0:53] "ফায়াজ ইন্টারন্যাশনাল, আরএল ২৮২৪, অফিস এড্রেস"')
SRP = ('srp-a2z-company-owner', 'Bangladeshi who runs a company in Qatar that takes on workers changing employer (SRP A2Z)', 'sells',
       '0uPpreS0aUo [1:52] "আপনি আমার সাথে বা যেই কোম্পানিতে যারা এভাবে কাজ করে তাদের কাছে চেঞ্জ হওয়ার জন্য বলছে" (fact VQ0011); FJQYmCggtko [2:31] Selim "আমার কোম্পানিরই লোক"')
MEX = ('mexcreationtv-presenter', 'Presenter of MEXCREATIONTV, a man in Qatar who makes advice videos, not Bangladeshi', 'none', '')
V = {
 'vbGto0BbQgQ': ('abdul-razaq-ansari-qatar', 'Abdul Razaq Ansari, Hindi-speaking man in Qatar, filming the NAS site', 'none', ''),
 'q6LR_bfkrmU': ('abdul-razaq-ansari-qatar', 'Abdul Razaq Ansari, Hindi-speaking man in Qatar', 'none', ''),
 'EDXTtIpKHLY': ('faisal-ahmad-qatar', 'Faisal Ahmad, a Bangladeshi in Qatar, filming Metrash', 'none', ''),
 'Nrj9cb9kBCs': ('gulf-desk-hindi-narrator', 'Narrator of Gulf Desk Hindi, an Indian news-style channel', 'views', ''),
 'Bmce8ZrqHg0': ('nepali-metro-cleaner-doha', 'Nepali cleaner on the Doha metro, interviewed by Gulf2Europe Consultantcy', 'none', 'The channel calls itself a consultancy; no offer in the saved transcript or description, so no seller label'),
 '7Tn27XZhGlM': ('shakil-qatar-compound', 'Shakil, Bangladeshi maintenance man at a villa compound in Qatar, covering a guard\'s night shifts (his channel I\'m Shakil)', 'views', ''),
 'KteGIj5uR8k': ('billal-labour-office-qatar', 'Billal, Bangladeshi worker in Qatar who went to the Sanaiya labour office himself (Information billal)', 'none', ''),
 '9R39qXIfmAA': INFORY, 'NGvmtRHAcqY': INFORY, 'f-2McE5zk50': INFORY, 'k2tNrVL8A4o': INFORY,
 'PGvwz0swqMo': ('jaldi-se-sikh-lo-presenter', 'Indian presenter of Jaldi se sikh lo, filming MOI\'s visa page', 'none', ''),
 '6dRNspCkC-o': JOHIRUL26, 'GZ8X8jrimrI': JOHIRUL26, 'upSiN58nP6g': JOHIRUL26,
 '3Sy59PvssHw': K_DANGER, 'UwhnYaQkN2g': K_DANGER, 'rF4tz6jI8Ek': K_DANGER,
 'tsamQLMNbY0': ('k-danger2-site-worker', 'Bangladeshi worker on a government site in Qatar, on K Danger2', 'none', ''),
 'ZkLKYrITWlE': ('khan-jobs-agency', 'KHAN Jobs, a Dhaka agency selling Qatar free visas', 'sells',
                 'ZkLKYrITWlE [0:00] "কাতারে আমরা ফ্রি ভিসা দিতে পারতেছি"; description (seller-signs.csv): "Migratory Services(RL-1871)"'),
 '2OahVR1zJ0g': MEX, 'icVzZWHrWn4': MEX, 'Ku-l62EBCDU': MEX,
 'GhxxCqg_-2M': ('mango-public-presenter', 'Presenter of Mango public, filming the new Metrash', 'none', ''),
 '8DcrGuhG2cw': ('neel-official-presenter', 'Presenter of Neel Official, reading the Welfare Board rules', 'none', ''),
 'PGX0_xiqvFo': ('russell-qatar-filmer', 'Russell, a Bangladeshi who films in Qatar (Panda Mystery Lab), walking into a labour camp', 'none', ''),
 'wyjRX2JWkNg': ('probashi-media-bangla-presenter', 'Bangladeshi who makes Probashi media Bangla in Qatar', 'none', ''),
 'iQT0YfPeOFw': ('probashi-raihan-presenter', 'Bangladeshi who makes Probashi_Raihan, filming on a building site in Qatar', 'none', ''),
 'C_5691uaTP4': ('qatar-bd-tips-presenter', 'Bangladeshi in Qatar who makes Qatar BD Tips, filming the Ooredoo Money app', 'none', ''),
 'coqq_aJavn4': ('qatar-probash-kotha-presenter', 'Bangladeshi in Qatar who makes Qatar Probash কথা, filming MOL\'s site', 'none', ''),
 'W2O7vfKGFSE': RAKIB, 'zhScBAcYaWc': RAKIB,
 '0uPpreS0aUo': SRP, 'FJQYmCggtko': SRP,
 'ySu3V4kg5kc': ('belal-qatar', 'Belal, a Bangladeshi in Qatar (STORIES BY BELAL)', 'none', ''),
 'NZpApMiENxY': ('madan-nepali-guard-qatar', 'Madan, Nepali guard two months at a villa compound in Qatar, his first job abroad, filmed by Samar007 Vlogs', 'none', ''),
 'qkZ5I5EcFjc': ('sahabuddin-coffee-qatar', 'Sahabuddin, from Kolkata, India, a coffee shop worker in Qatar about a year, filmed by Samar007 Vlogs', 'none', ''),
 'HVse0zjYpvA': ('shafikur-view-presenter', 'Bangladeshi who works in a shop in Qatar and makes Shafikur view', 'contact',
                 'HVse0zjYpvA [0:16]-[0:28] asks drivers with an old Qatar licence to contact him: a customer of his shop needs a driver; "কোনো টাকা লাগবে না" (fact VQ0012)'),
 'bheiQf8UH5c': ('sulaiman-insights-presenter', 'Sulaiman, a Bangladeshi in Qatar (Sulaiman Insights)', 'none', ''),
 'vG4-yRigeu8': ('sulaiman-insights-presenter', 'Sulaiman, a Bangladeshi in Qatar (Sulaiman Insights), filming Ooredoo Money', 'none', ''),
 '7m5aNjEiH_0': ('sunil-sharma-qatar-camp', 'Sunil Sharma, Hindi-speaking worker living in a labour camp in Qatar\'s Industrial Area', 'none', ''),
 '2mqYWaQU7-Y': ('tech-solution-tyeub', 'Tech Solution By TYEUB, a silent screen recording', 'none', ''),
 'e-pU7143PMA': ('arun-sah-qatar-camp', 'Arun Sah, Nepali worker filming his own company camp in Doha', 'none', ''),
 'SHt33BjE_20': ('channel24-qatar-worker-2023', 'Unnamed Bangladeshi worker in Qatar whose company closed, in a Channel 24 report', 'none', ''),
 '17RYNWIyLiI': ('jharna-house-worker-qatar', 'Jharna, Bangladeshi house worker in Qatar who films herself', 'none', ''),
 '7HXeZhF-HiY': ('shipa-ahmed-riyadh', 'Shipa Ahmed, Bangladeshi woman, earlier at a Lulu supermarket in Qatar, then in a Riyadh house, told after coming home (Probash Khabor)', 'none', ''),
 'B0HP0wYs0GI': ('johirul-house-driver-qatar', 'Unnamed Bangladeshi house driver in Qatar on Johirul Network, who passes on house-driver visas himself', 'sells',
                 'jobs claims: B0HP0wYs0GI [5:41] "আমার মতো যারা এই দালালি করবে, অথবা আমার মতো যারা আপনাকে ভিসা দিবে"'),
 'CoswNkbjRnE': ('travelling-vlog-house-driver-qatar', 'Bangladeshi house driver for a Qatari family (Travelling Vlog Uk Gulf)', 'contact', 'jobs claims: DllMVUHSKPg [1:49] men write to him on WhatsApp; no paid offer seen'),
 'DllMVUHSKPg': ('travelling-vlog-house-driver-qatar', 'Bangladeshi house driver for a Qatari family (Travelling Vlog Uk Gulf)', 'contact', 'jobs claims: DllMVUHSKPg [1:49] men write to him on WhatsApp; no paid offer seen'),
 'FZXnYiv0mDk': ('shakil-rider-qatar', 'Shakil, Bangladeshi food-delivery rider in Qatar (Shakil কাতার প্রবাসী)', 'views', ''),
 'euHQYKb0fDs': ('shakil-rider-qatar', 'Shakil, Bangladeshi food-delivery rider in Qatar (Shakil কাতার প্রবাসী)', 'views', ''),
 '8j5vaqTsVsw': ('ranga-lifestyle-narrator', 'Man who makes videos about Qatar house-driver visas (Ranga Lifestyle)', 'none', ''),
 'jd41jLcnqLU': ('online-helpdesk-presenter', 'Online Helpdesk, how-to channel', 'none', ''),
 'gCSIHtt2YGI': ('desh-tv-qatar-applicants', 'People waiting at a suspended agency in Dhaka, filmed by Desh TV', 'none', ''),
 'UkLITqQpQOU': ('hasi-ar-probash-presenter', 'Presenter of হাসি আর প্রবাস, who says he is not an agent', 'none', ''),
 'gVqmFcWayZs': ('shahin360-presenter', 'Shahin, a Bangladeshi in Qatar (Shahin360)', 'none', ''),
 'JHARNA': None,
}
PERSON = {'YT0058': ('selim-qatar-wage-case', 'Selim, Bangladeshi worker in Qatar who sued for his wages; now on the SRP A2Z owner\'s company ID (2:31)', 'none', ''),
          'VQ0003': ('channel24-qatar-official-2023', 'Unnamed official speaking in the Channel 24 report', 'none', '')}
COMMENT = {'YT0017': 'comment-civil-engineer-title', 'YT0018': 'comment-development-manager-title', 'YT0026': 'comment-sts-broker-viewer'}

# kind, when, topic, counts, note per fact (only the facts the doc cites)
F = {
 'GV0021': ('official', '', 'NAS account', '', 'Screen recording of nas.gov.qa'),
 'GV0022': ('official', '', 'NAS account', '', 'Screen'),
 'GV0023': ('official', '', 'NAS account', '', 'Warning shown on screen'),
 'GV0010': ('official', '', 'travel ban', '', 'Screen of Metrash'),
 'GV0011': ('official', '', 'travel ban', '', 'Screen'),
 'GV0033': ('heard', '', 'absconding report', '', 'Channel narration, no source given'),
 'GV0034': ('heard', '', 'absconding report', '', 'Channel narration, no source given'),
 'GV0035': ('heard', '', 'absconding report', '', ''),
 'WK0012': ('own', '2023', 'pay', 'qa-told;qa-pay', ''),
 'WK0013': ('own', '2023', 'pay', '', ''),
 'WK0017': ('own', '2023', 'hours', '', ''),
 'WK0018': ('own', '2023', 'hours', '', ''),
 'WK0006': ('saw', '2025', 'guard pay', '', 'The guards\' pay at his compound, not his own; he is a maintenance man covering a guard'),
 'WK0007': ('saw', '2025', 'guard hours', '', ''),
 'WK0008': ('saw', '2025', 'guard days off', '', ''),
 'WK0015': ('opinion', '2025', 'guard work', '', ''),
 'WK0016': ('heard', '2025', 'guard pay', '', 'General line, no case shown'),
 'GV0026': ('heard', '', 'labour office', '', ''),
 'GV0027': ('opinion', '', 'labour office', '', 'Advice from his own visit'),
 'GV0028': ('own', 'before March 2026', 'labour office', '', ''),
 'GV0029': ('own', 'before March 2026', 'labour office', 'qa-told;qa-told-bd', 'His own case: company would not release him (0:52 "আমার মুদি ছাড়তেছিল না")'),
 'YT0033': ('heard', '', 'free visa costs', '', 'Transcript body says ২৫০০ থেকে ৩০০০ (2:02); YouTube captions say 2500 থেকে 3500; the doc gives both'),
 'YT0034': ('heard', '', 'free visa', '', '"Once you give 1,800 they keep updating it all year" (2:39): one payment a year or monthly is unclear'),
 'YT0035': ('heard', '', 'free visa costs', '', ''),
 'YT0036': ('opinion', '', 'free visa', '', ''),
 'YT0037': ('heard', '', 'free visa', '', ''),
 'YT0070': ('heard', '', 'car washer', '', 'The presenter retells what a car washer at Doha Festival City told him; the washer is not on camera'),
 'YT0080': ('heard', '', 'car washer', '', 'Retold'),
 'YT0081': ('heard', '', 'car washer', '', 'Retold'),
 'YT0082': ('heard', '', 'car washer', '', 'Retold'),
 'GV0003': ('opinion', '', 'visa title', '', ''),
 'GV0004': ('opinion', '', 'visa title', '', ''),
 'GV0005': ('official', '', 'visa printout', '', 'A printed visa on screen'),
 'YT0051': ('heard', '', 'changing employer', '', 'From what the labour office tells people (0:46)'),
 'YT0052': ('opinion', '', 'changing employer', '', ''),
 'VQ0008': ('own', '2025', 'changing employer', 'qa-told;qa-told-bd', ''),
 'GV0001': ('official', '', 'visa check', '', 'Screen of MOI Visa Inquiry'),
 'GV0002': ('official', '', 'visa check', '', 'Screen'),
 'YT0047': ('heard', '', 'changing employer', '', 'General line, no case shown'),
 'YT0048': ('heard', '', 'changing employer', '', 'Fee with no source given; the doc says he does not say who gets it'),
 'YT0045': ('opinion', '', 'free visa', '', ''),
 'YT0041': ('opinion', '', 'free visa', '', ''),
 'YT0042': ('opinion', '', 'free visa', '', ''),
 'YT0043': ('opinion', '', 'free visa', '', 'Sweeping line'),
 'YT0089': ('opinion', '', 'free visa', '', ''),
 'YT0068': ('heard', '', 'visa status', '', '"আমি জেনেছিলাম" (1:23): learned, source not named'),
 'YT0090': ('heard', '', 'visa status', '', ''),
 'YT0064': ('opinion', '', 'hours', '', ''),
 'YT0065': ('opinion', '', 'overtime', '', ''),
 'YT0066': ('opinion', '', 'hours', '', ''),
 'YT0085': ('opinion', '', 'pay', '', ''),
 'VQ0009': ('opinion', '', 'what is left', '', 'Gives no pay of his own'),
 'YT0067': ('opinion', '', 'supermarket pay', '', ''),
 'YT0086': ('opinion', '', 'supermarket hours', '', ''),
 'YT0029': ('own', '2026', 'free visa sale', '', 'The agency\'s own offer'),
 'GV0012': ('official', '', 'travel ban', '', 'Screen'),
 'GV0013': ('official', '', 'travel ban', '', 'Screen'),
 'GV0014': ('opinion', '', 'travel ban scam', '', ''),
 'GV0037': ('heard', '', 'changing employer', '', ''),
 'GV0038': ('heard', '', 'changing employer', '', ''),
 'GV0039': ('heard', '', 'changing employer', '', ''),
 'GV0040': ('heard', '', 'changing employer', '', ''),
 'GV0024': ('official', '', 'Metrash', '', 'Screen'),
 'GV0025': ('heard', '', 'Metrash', '', ''),
 'PV0003': ('official', '', 'Welfare Board', '', 'Reads the rule; the doc also cites the official page'),
 'WK0001': ('saw', '2025', 'room', 'qa-room', 'Visiting a camp, not his own room'),
 'WK0002': ('saw', '2025', 'room', '', ''),
 'WK0003': ('saw', '2025', 'room', '', ''),
 'YT0079': ('opinion', '2022', 'absconding report', '', ''),
 'YT0060': ('opinion', '', 'building pay', '', 'Going rate, not his own pay'),
 'YT0061': ('opinion', '', 'building pay', '', 'Going rate'),
 'YT0062': ('opinion', '', 'building pay', '', 'Going rate'),
 'GV0046': ('official', '', 'remittance', '', 'Screen of the app'),
 'GV0047': ('official', '', 'remittance', '', 'Screen'),
 'GV0006': ('official', '', 'contract', '', 'Screen'), 'GV0007': ('official', '', 'contract', '', 'Screen'),
 'GV0008': ('official', '', 'contract', '', 'Screen'), 'GV0009': ('opinion', '', 'contract', '', ''),
 'YT0011': ('opinion', '', 'visa title', '', 'A pictured case ("আপনার প্রফেশন হচ্ছে একাউন্টেন্ট আর আপনি কি করতেছেন? কনস্ট্রাকশন লেবারের কাজ"), not a person he names'),
 'YT0012': ('opinion', '', 'visa title', '', ''),
 'YT0013': ('heard', '2025', 'free visa', '', 'People he met; no one on camera'),
 'YT0015': ('opinion', '', 'visa title', '', ''),
 'YT0016': ('opinion', '', 'visa title', '', ''),
 'VQ0010': ('own', '2025', 'seller', '', 'Seller evidence'),
 'YT0017': ('own', '', 'visa title', '', 'YouTube comment, not checked; not counted'),
 'YT0018': ('own', '', 'visa title', '', 'YouTube comment, not checked; not counted'),
 'YT0026': ('own', '2026', 'STS broker', '', 'YouTube comment, not checked; not counted'),
 'YT0055': ('heard', '', 'changing employer', '', '"বহুত লোক" (8:01): general line'),
 'YT0056': ('opinion', '', 'changing employer', '', ''),
 'VQ0011': ('own', '2021', 'seller', '', 'Seller evidence'),
 'YT0058': ('own', 'about 2020 to 2022', 'wage case', 'qa-told;qa-told-bd', 'Selim on camera (2:02)'),
 'YT0059': ('saw', 'about 2020 to 2022', 'wage case', '', 'His worker Selim'),
 'GV0036': ('heard', '', 'changing employer', '', ''),
 'GV0041': ('heard', '', 'domestic worker', '', ''),
 'WK0009': ('own', '2024', 'pay', 'qa-told;qa-pay', ''),
 'WK0010': ('own', '2024', 'hours', '', ''),
 'WK0011': ('own', '2024', 'what is left', 'qa-keep', ''),
 'WK0014': ('own', '2024', 'overtime', '', ''),
 'VQ0013': ('own', '2024', 'how he got the job', '', ''),
 'YT0072': ('own', 'about 2022', 'pay', 'qa-told;qa-pay', ''),
 'YT0073': ('own', '2022 to 2023', 'hours', '', ''),
 'YT0074': ('own', '2023', 'what is left', 'qa-keep', ''),
 'YT0075': ('own', 'about 2022', 'visa cost', '', ''),
 'YT0087': ('own', '2023', 'pay', '', ''),
 'YT0088': ('own', 'about 2022', 'how he got the job', '', ''),
 'YT0076': ('heard', '', 'house visa cost', '', 'General line'),
 'VQ0012': ('own', '2023', 'seller', '', 'Contact evidence'),
 'GV0032': ('opinion', '', 'complaint', '', ''),
 'GV0043': ('official', '', 'remittance', '', 'Screen'), 'GV0044': ('official', '', 'remittance', '', 'Screen'),
 'GV0045': ('official', '', 'remittance', '', 'Fee shown in the app'),
 'WK0004': ('own', '2026', 'room', 'qa-told;qa-room', ''),
 'WK0005': ('own', '2026', 'room', '', ''),
 'GV0020': ('official', '', 'case search', '', 'Screen'),
 'VQ0001': ('own', 'January 2023', 'room', 'qa-told;qa-room', ''),
 'VQ0002': ('own', '2023', 'company closed', 'qa-told;qa-told-bd', ''),
 'VQ0003': ('official', '2023', 'embassy help', '', 'An official in the report (unnamed)'),
 'VQ0004': ('own', '2024', 'house work', 'qa-told;qa-told-bd', ''),
 'VQ0005': ('own', 'before 2024', 'supermarket', 'qa-told;qa-told-bd', ''),
 'VQ0006': ('own', 'before 2024', 'injury', '', ''),
 'VQ0007': ('own', 'before 2024', 'employer', '', ''),
}
# note rows kept (claim_id -> kind, counts, quote override, second override, note)
NOTES = {
 'Q0031': ('own', 'qa-told;qa-told-bd', 'আমার মূলত ডিউটি হচ্ছে মানে অন্য কোন কিছু মানে মেইনটেনেন্সের কাজে আমি মূলত ডিউটি করি', '31', 'His own job; the doc cites WK0006 for him'),
 'Q0097': ('own', 'qa-told;qa-told-bd', None, None, 'Counted in the Jobs guide too (jobs-qa-told)'),
 'Q0252': ('own', 'qa-told;qa-told-bd', None, None, 'Counted in the Jobs guide too (jobs-qa-told)'),
 'Q0232': ('own', 'qa-told;qa-told-bd', None, None, 'Counted in the Jobs guide too (jobs-qa-told)'),
 'Q0058': ('heard', '', None, None, 'Car washer, retold'),
 'Q0059': ('heard', '', None, None, 'Car washer, retold'),
 'Q0154': ('opinion', '', None, None, 'Where free-visa men live; not in the doc'),
 'Q0196': ('saw', '', None, None, 'Selim\'s case as his employer tells it'),
 'Q0211': ('own', '', None, None, 'Now fact VQ0013'),
}
COLS = 'claim_id,video,channel,date,second,source,person,who,kind,gain,when,topic,claim,quote,seller_evidence,counts,note'.split(',')
out = []; seen = set()
def row(cid, d, src, kind, when, topic, claim, quote, counts, note, second):
    vid = d['video']; pv = V[vid]
    person, who, gain, ev = pv
    if src.startswith('fact ') and src[5:] in PERSON:
        person, who, gain, ev = PERSON[src[5:]]
    if src.startswith('fact ') and src[5:] in COMMENT:
        person, who, gain, ev = COMMENT[src[5:]], 'YouTube commenter under ' + vid, 'none', ''
    out.append(dict(claim_id=cid, video=vid, channel=d['channel'], date=d['date'], second=second, source=src, person=person, who=who,
                    kind=kind, gain=gain, when=when, topic=topic, claim=claim, quote=quote, seller_evidence=ev, counts=counts, note=note))
for d in draft:
    src = d['source']
    if src.startswith('fact '):
        fid = src[5:]
        if fid not in cited: continue
        if fid not in F: raise SystemExit('no call for ' + fid)
        k, w, t, c, n = F[fid]; f = facts[fid]
        row(d['claim_id'], d, src, k, w, t, f['claim'], f['quote'], c, n, d['second']); seen.add(fid)
    elif d['claim_id'] in NOTES:
        k, c, q, s, n = NOTES[d['claim_id']]
        row(d['claim_id'], d, src, k, d['when'], d['topic'], d['claim'], q or d['quote'], c, n, s or d['second'])
# facts cited in the doc but not in the draft (new VQ facts, and facts newly cited)
vid_of = lambda f: re.search(r'v=([\w-]+)', f['url']).group(1)
n = 0
for fid in sorted(F):
    if fid in seen or fid not in cited: continue
    f = facts[fid]; vid = vid_of(f); n += 1
    d = {'video': vid, 'channel': V[vid][1].split('(')[-1].rstrip(')') if False else '', 'date': f['page_date'].replace('-', '')}
    pub = [l for l in open(C + 'sources/' + f['saved_file'], encoding='utf-8').read().split('\n')[:12] if l.startswith('- channel:')]
    d['channel'] = pub[0][11:] if pub else ''
    m = re.search(r't=(\d+)s', f['url']); sec = m.group(1) if m else ''
    k, w, t, c, note = F[fid]
    row('QN%03d' % n, d, 'fact ' + fid, k, w, t, f['claim'], f['quote'], c, note, sec)
missing = [x for x in cited if re.match(r'(YT|GV|WK|VQ|PV)\d{4}$', x) and x not in seen and x not in F]
with open(P + 'claims.csv', 'w', encoding='utf-8', newline='') as fo:
    w = csv.DictWriter(fo, COLS); w.writeheader(); w.writerows(out)
print(len(out), 'rows; uncalled video-like ids cited:', missing)
