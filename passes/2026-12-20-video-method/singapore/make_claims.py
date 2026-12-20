"""Builds claims.csv from claims-draft.csv: person, who, kind, gain, when, road, seller evidence and count tags,
checked by hand against the transcripts (20 December 2026). Rows with a letter suffix (G0016b) are the guide's new
VY facts, each a claim the draft had no row for. Run from the repository root."""
import csv, os
D = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(open(os.path.join(D, 'claims-draft.csv'), encoding='utf-8')))
PERSON = {
 '84WZK7nmrUQ': 'amader-khobor-24-presenter', 'fx46tJtUxLQ': 'amader-khobor-24-presenter',
 'FcQKyMoX180': 'tuhin-singapore-supply', 'MTy-WFmhYRk': 'tuhin-singapore-supply', 'PuGjn3t-8ho': 'tuhin-singapore-supply',
 'oVRdN51KR5Y': 'tuhin-singapore-supply', 'BGaZC6lxuvQ': 'business-in-singapore-presenter', '2n7Z5vXC5ho': 'cna-singapore-report',
 'jCShLssG4rk': 'healing-heart-counsellor', 'GPbBsBzL8I0': 'hellovisa-worker-singapore-2014', 'Chdv49idtUg': 'jamuna-tv-report',
 '7CrXRkc9uaM': 'lifeinsg-presenter', 'am3nGXbKWP0': 'lifeinsg-presenter', 'Q41C4Qbhbo4': 'Q41C4Qbhbo4-32b0',
 'LsKi6oAZ1rI': 'mr-multitech-presenter', 'foyj1dVMVfc': 'shakil-door-installer-singapore', 'XBUkvOCcaHY': 'ripon-shipyard-singapore',
 'uALc65Ri5hI': 'misir-ali-singapore-returnee', '6zFwK4-oG6o': 'nazmul-great', 'c8QgLjo696w': 'ned-help-presenter',
 '8DcrGuhG2cw': 'neel-official-presenter', 'OxGiso4JAe4': 'mom-singapore', '8NHyy81mt2E': 'omar-faruque-shipon',
 'Z264f_Hhz7Q': 'sohel-prime607', 'IMbkhprEPoU': 'sgcareerbangla-presenter', 'Q2yq96f-hPc': 'shah-paran-centre-owner',
 'Sb1ScC_ewuk': 'siraj-vlog-singapore', 'gBEZ3lNP3r4': 'siraj-vlog-singapore', 'jmuX0UUq5Jk': 'islam-mahbub-singapore-2016',
 'u7G9FFW38Lw': 'twc2-advice-video', 'ecuHzweXghY': 'steelfixer-monfort-singapore', 'taJq9Q2NMLA': 'tasin-joy-vlogger',
 'OgNM8r-_ugU': 'technical-tauhid', '1Bn5RCG2y6U': 'rubel-travel-with-rubel', 'lglhJ7kDmoc': 'walajabad-tamizha-presenter',
 'LfY1fJv-yag': 'rajbari-newcomer-singapore-2024', 'y_d9HG3i_wc': 'younus-sami-vlogger',
 '89PI7egaCpM': 'nuruzzaman-singapore', 'M7Qf-QRO41s': 'nuruzzaman-singapore', 'aaXy0GuxovE': 'nuruzzaman-singapore',
 'cpW9NYXztYw': 'nuruzzaman-singapore', 'h4O3hpwZJeo': 'nuruzzaman-singapore'}
WHO = {
 'amader-khobor-24-presenter': 'Presenter of Amader Khobor 24 TV, a Bangla explainer channel for workers in Singapore; tells MOM rules in his words, shows no page',
 'tuhin-singapore-supply': 'Tuhin (Bs Tuhin), Bangladeshi worker in Singapore; first came through a training centre and was sent to a supply company',
 'business-in-singapore-presenter': 'Presenter of Business In Singapore, English how-to channel on Singapore companies',
 'cna-singapore-report': 'CNA (Singapore broadcaster) news report',
 'healing-heart-counsellor': 'James Simon Das, counsellor at Healing Heart, Dhaka, which offers paid online counselling',
 'hellovisa-worker-singapore-2014': 'Bangladeshi worker in Singapore who took the test in Bangladesh in 2014 (channel Hello Visa BD)',
 'jamuna-tv-report': 'Jamuna TV news report, workers filmed at the agency',
 'lifeinsg-presenter': 'Presenter of Life in Singapore (MR), a Bangladeshi living in Singapore; gives no own case',
 'Q41C4Qbhbo4-32b0': 'M A Bashar Mukul, Bangladeshi EPS worker in South Korea',
 'mr-multitech-presenter': 'MR Multitech Info, how-to channel showing the SGWorkPass app',
 'shakil-door-installer-singapore': 'Shakil from Kapasia, Gazipur, door installer in Singapore since 7 November 2022 (MX Saidur Rahman)',
 'saidur-rahman-singapore': "Saidur Rahman (MX SAIDUR RAHMAN), Shakil's workmate in Singapore, who films",
 'ripon-shipyard-singapore': 'Ripon, Bangladeshi shipyard worker and activist, 14 years in Singapore (interviewed by Max Chernov)',
 'misir-ali-singapore-returnee': 'Misir Ali, home after about five years of building work in Singapore, now a dairy farmer (NZ TV BANGLA)',
 'nazmul-great': 'Nazmul The Great, YouTuber advertising an agency (BD Tour and Travels)',
 'ned-help-presenter': 'Ned HELP, English how-to channel', 'neel-official-presenter': 'Presenter of Neel Official, a channel on migrants\' benefits',
 'mom-singapore': "Singapore's Ministry of Manpower", 'omar-faruque-shipon': 'Omar Faruque Shipon, Bangladeshi worker in Singapore with a YouTube channel',
 'sohel-prime607': 'Sohel, a Bangladeshi in Singapore (channel Prime607)', 'sgcareerbangla-presenter': 'Presenter of SGCareerBangla, a channel on construction work in Singapore',
 'shah-paran-centre-owner': 'Owner of Shah Paran Singapore Training Centre, Bangladesh', 'siraj-vlog-singapore': 'Siraj (Siraj vlog), Bangladeshi worker in Singapore',
 'islam-mahbub-singapore-2016': 'Islam Mahbub, injured Bangladeshi worker in Singapore (TWC2 Media, 2016)',
 'twc2-advice-video': 'TWC2 (Transient Workers Count Too, Singapore workers\' charity), Bangla advice video, 2018',
 'steelfixer-monfort-singapore': 'Bangladeshi steel-fixing and casting worker at a supply company, came untested about 2023 (interviewed by TasiN joy)',
 'tasin-joy-vlogger': 'Tasin Joy (TasiN joy), Bangladeshi worker and vlogger in Singapore; no own test story',
 'technical-tauhid': 'Technical Tauhid, how-to channel; checks his brother\'s Singapore IPA on MOM\'s page',
 'tauhid-brother-singapore-ipa': "Technical Tauhid's brother, about to go to Singapore in 2026; his IPA shown by Tauhid",
 'rubel-travel-with-rubel': 'Rubel (Travel With Rubel), YouTuber on work visas',
 'walajabad-tamizha-presenter': 'WALAJABAD TAMIZHA, Tamil-language channel on Singapore (not Bangladeshi)',
 'rajbari-newcomer-singapore-2024': 'A 20-year-old from Rajbari, 21 days in Singapore, came untested (interviewed by Younus Ahmed Sami)',
 'younus-sami-vlogger': 'Younus Ahmed Sami, Bangladeshi worker and vlogger in Singapore',
 'nuruzzaman-singapore': 'Mohammad Nuruzzaman (nuruzzaman bd), Bangladeshi worker in Singapore who makes videos; sent home after his first year, then back'}
ROAD = {'84WZK7nmrUQ': 'change employer', 'fx46tJtUxLQ': 'IPA', 'Sb1ScC_ewuk': 'money home', 'gBEZ3lNP3r4': 'change employer',
        'u7G9FFW38Lw': 'salary claim', '2n7Z5vXC5ho': 'salary claim', 'OgNM8r-_ugU': 'IPA', 'XBUkvOCcaHY': 'shipyard',
        '8DcrGuhG2cw': 'services', 'OxGiso4JAe4': 'work pass', 'lglhJ7kDmoc': 'complaints', 'jmuX0UUq5Jk': 'construction',
        'Q41C4Qbhbo4': 'korea'}
# claim_id: (kind, gain, when, counts, note, seller_evidence, doubt, person override)
O = {
 'G0001': ('opinion', 'views', '2026', '', 'Advice, not his own case', '', '', ''),
 'G0002': ('opinion', 'views', '2026', '', 'Advice', '', '', ''),
 'G0003': ('heard', 'views', '2026', '', '', '', '', ''), 'G0004': ('heard', 'views', '2026', '', '', '', '', ''),
 'G0005': ('heard', 'views', '2026', '', 'MOM procedure told in his words', '', 'channel paraphrases MOM; no page shown', ''),
 'G0006': ('opinion', 'views', '2026', '', '', '', '', ''),
 'G0007': ('heard', 'views', '2026', '', '', '', '', ''), 'G0008': ('heard', 'views', '2026', '', '', '', '', ''),
 'G0009': ('opinion', 'views', '2026', '', '', '', '', ''), 'G0010': ('opinion', 'views', '2026', '', '', '', '', ''),
 'G0016': ('own', 'none', '2022 or before', '', '', '', 'company names may be mis-transcribed', ''),
 'G0017': ('own', 'none', 'his first job, before 2022', 'jobs-sg-start', 'S$16 basic plus S$2 allowance, not S$18 basic', '', '', ''),
 'G0018': ('own', 'none', 'his first job, before 2022', '', '', '', '', ''),
 'G0024': ('official', 'views', '2024', '', 'Shows ACRA BizFile; no paid offer heard in the video', '', 'video is about choosing a business name', ''),
 'G0025': ('saw', 'none', '2026-06', '', 'News report', '', '', ''), 'G0026': ('official', 'none', '2026-06', '', 'MOM statement read by CNA', '', '', 'mom-singapore'),
 'G0027': ('saw', 'none', '2026-06', '', 'Camera shows the box', '', '', ''),
 'G0028': ('heard', 'none', '2026-06', '', "Company's own account", '', '', 'kpa-engineering'),
 'G0029': ('official', 'none', '2026-06', '', '', '', '', 'mom-singapore'),
 'G0030': ('heard', 'sells', '', '', 'One client told of by a seller', 'jCShLssG4rk: "আমাদের কাউন্সলরদের সাথে একটি টাইম সেট করে সেশন নিতে পারছে" (counselling sessions offered); Healing Heart sells online counselling', '', ''),
 'G0031': ('own', 'none', '2014', '', '', '', 'channel named Hello Visa BD; no offer seen in this video', ''),
 'G0032': ('own', 'none', '2014', 'jobs-sg-told;jobs-sg-cost', '', '', 'channel named Hello Visa BD; no offer seen in this video', ''),
 'G0033': ('heard', 'none', '2023', '', 'Admission prices from viewers\' comments', '', '', ''),
 'G0034': ('saw', 'none', '2014', '', '', '', '', ''), 'G0035': ('opinion', 'none', '2023', '', 'Estimate for a newcomer, not his pay', '', '', ''),
 'G0036': ('opinion', 'none', '2023', '', '', '', '', ''),
 'G0037': ('saw', 'none', '2021-12', '', 'News report', '', 'agency denies', ''),
 'G0044': ('opinion', 'none', '', '', '', '', '', ''), 'G0045': ('official', 'none', '2026-08', '', 'MOM\'s own video', '', '', ''),
 'G0046': ('official', 'views', '2022', '', 'Shows the app', '', '', ''), 'G0047': ('official', 'views', '2022', '', '', '', '', ''),
 'G0048': ('official', 'views', '2022', '', '', '', '', ''),
 'G0049': ('opinion', 'none', '2026', '', '', '', "'taka' used for dollars", ''),
 'G0050': ('own', 'none', '2022 to 2026', '', '', '', '', ''),
 'G0051': ('opinion', 'none', '2026', '', 'He says "as far as I know"', '', '', ''),
 'G0052': ('opinion', 'none', '2026', '', '', '', '', 'saidur-rahman-singapore'),
 'G0053': ('heard', 'none', '2026', '', '', '', 'rule stated without source', 'saidur-rahman-singapore'),
 'G0054': ('opinion', 'none', '2026', '', '', '', '', 'saidur-rahman-singapore'),
 'G0055': ('own', 'none', '2024-10', 'jobs-sg-told', '', '', '', ''),
 'G0056': ('own', 'none', '2024-10', '', '', '', '', ''), 'G0057': ('own', 'none', '2024-10', '', '', '', '', ''),
 'G0058': ('own', 'none', '2024-10', '', '', '', '', ''),
 'G0059': ('own', 'none', '2024-10', '', 'He says 16 to 20 in a room in most dormitories, his among them', '', '', ''),
 'G0060': ('own', 'none', '2024-10', '', '', '', '', ''),
 'G0062': ('heard', 'none', '2024', '', '', '', '', ''), 'G0063': ('heard', 'none', '2024', '', '', '', '', ''),
 'G0075': ('own', 'none', 'about 2013 to 2018', 'jobs-sg-told', '', '', 'two plus two years renewed but he says about five in all', ''),
 'G0076': ('opinion', 'sells', '2026-01', '', '', '6zFwK4-oG6o: title "এই এজেন্সি রোমানিয়ার ভিসা দিচ্ছে" and "তাদের সাথে কিভাবে যোগাযোগ করবেন" (advert for BD Tour and Travels; dalal-scams pass labels him sells)', '', ''),
 'G0077': ('official', 'views', '2026', '', 'Shows MOM page', '', '', ''), 'G0078': ('official', 'views', '2026', '', '', '', '', ''),
 'G0079': ('heard', 'views', '2026-03', '', 'Rule from a video; no WEWB page says it', '', 'no official source found', ''),
 'G0080': ('heard', 'none', '2022', '', 'A worker he knows; told second-hand', '', '', ''),
 'G0086': ('opinion', 'sells', '2023', '', '', 'Q2yq96f-hPc channel name "SHAH PARAN SINGAPORE TRAINING CENTRE"; at 0:09 "আমাদের এখানে আমরা হাফ টাইম ট্রেনিং করাই" (he runs the training)', '', ''),
 'G0087': ('opinion', 'sells', '2023', '', '', 'as G0086', '', ''),
 'G0088': ('official', 'none', '2026-08', '', 'Shows the DBS app screens', '', '', ''), 'G0089': ('own', 'none', '2026-08', '', 'What his app showed', '', '', ''),
 'G0090': ('heard', 'none', '2026-08', '', '', '', '', ''), 'G0091': ('opinion', 'none', '2026-08', '', '', '', '', ''),
 'G0092': ('official', 'none', '2026-08', '', 'App message shown', '', '', ''), 'G0093': ('own', 'none', '2026-08-02', '', '', '', '', ''),
 'G0094': ('own', 'none', '2026-08', '', 'His own limit', '', '', ''), 'G0095': ('official', 'none', '2026-08', '', 'App text', '', '', ''),
 'G0102': ('own', 'none', '2026-05', '', '', '', '', ''), 'G0103': ('own', 'none', '2026-06', '', '', '', '', ''),
 'G0104': ('opinion', 'none', '2026', '', 'His reading; matches MOM 40 to 21 days', '', '', ''),
 'G0105': ('heard', 'none', '2026', '', 'He says most companies', '', '', ''), 'G0106': ('opinion', 'none', '2026', '', '', '', '', ''),
 'G0107': ('heard', 'none', '2026', '', '', '', '', ''), 'G0108': ('opinion', 'none', '2026', '', '', '', '', ''),
 'G0109': ('opinion', 'none', '2026', '', '', '', '', ''), 'G0110': ('own', 'none', '2026-06', '', 'What the new company told him would happen', '', '', ''),
 'G0111': ('opinion', 'none', '2026', '', '', '', 'his reading of the rules', ''),
 'G0118': ('own', 'none', 'before 2016', '', '', '', 'speaker labels swapped; the S$700 a month and S$8,000 a year are said by the TWC2 interviewer and accepted', ''),
 'G0119': ('own', 'none', 'before 2016', '', '', '', 'broken English', ''),
 'G0120': ('heard', 'none', '2018', '', 'NGO advice, independent of employer and agent', '', 'rules as of 2018', ''),
 'G0121': ('heard', 'none', '2018', '', '', '', 'rules as of 2018', ''), 'G0122': ('opinion', 'none', '2018', '', '', '', '', ''),
 'G0123': ('opinion', 'none', '2018', '', '', '', '', ''), 'G0124': ('heard', 'none', '2018', '', '', '', 'as of 2018', ''),
 'G0125': ('heard', 'none', '2018', '', '', '', 'as of 2018', ''),
 'G0130': ('own', 'none', 'about 2024 to 2025', '', '', '', '', ''), 'G0131': ('own', 'none', 'about 2024 to 2025', '', '', '', '', ''),
 'G0132': ('own', 'none', '2025', '', '', '', 'the vlogger beside him says S$100 for 30 days', ''),
 'G0133': ('own', 'none', 'about 2024', '', '', '', '', ''), 'G0134': ('saw', 'none', 'about 2023 to 2025', '', '', '', '', ''),
 'G0137': ('official', 'none', '2026-05', '', 'Shows MOM page', '', '', ''), 'G0138': ('official', 'none', '2026-05', '', '', '', '', ''),
 'G0139': ('official', 'none', '2026-05', '', '', '', '', ''), 'G0140': ('official', 'none', '2026-05', '', '', '', '', ''),
 'G0141': ('saw', 'none', '2026-04', 'jobs-sg-told;jobs-sg-start', 'The basic printed on the IPA, not pay received', '', 'brother not yet gone', 'tauhid-brother-singapore-ipa'),
 'G0142': ('opinion', 'views', '2025', '', '', '', 'Old "sells work visas" label: no offer words found in this transcript; dropped', ''),
 'G0143': ('opinion', 'views', '2025', '', '', '', 'as G0142', ''), 'G0144': ('opinion', 'views', '2025', '', '', '', 'as G0142', ''),
 'G0151': ('own', 'none', '2024-08', '', '', '', 'speaker labels muddled; "PCM ... supply" may be the interviewer\'s words', ''),
 'G0152': ('opinion', 'none', '2024-08', '', '', '', '', 'younus-sami-vlogger'),
 'G0153': ('opinion', 'none', '2025', '', '', '', '', 'younus-sami-vlogger'), 'G0154': ('opinion', 'none', '2025', '', '', '', '', 'younus-sami-vlogger'),
 'G0155': ('opinion', 'none', '2025', '', '', '', '', 'younus-sami-vlogger'),
 'G0159': ('own', 'none', 'his first year, before 2025', 'jobs-sg-told;jobs-sg-senthome', '', '', '', ''),
}
NEW = [  # (claim_id, after, fact, second, kind, counts, claim, quote, when, person)
 ('G0016b', 'G0016', 'VY0019', 125, 'own', 'jobs-sg-told;jobs-sg-tested;sg-supply', 'Tuhin: when he first came, through a training centre, he was sent to a supply company', 'আমাকে এরকম একটি সাপ্লাই কোম্পানিতে পাঠাইছিল', 'before 2022', ''),
 ('G0020b', 'G0020', 'VY0022', 268, 'own', '', 'Tuhin: the supply company took about S$100 a month for washing, laundry and some rent', 'প্রায় 100 ডলার এরা কেটে নেয় প্রতি মাসে', 'before 2022', ''),
 ('G0021b', 'G0021', 'VY0023', 312, 'opinion', '', 'Tuhin: there is no way to tell from the IPA that a company is a supply company', 'আইপি দেখে চেনার কোনো উপায় নেই', '2022', ''),
 ('G0032b', 'G0032', 'VY0010', 99, 'own', 'jobs-sg-tested', 'He sat the test in Bangladesh in 2014 in a group of 30; 9 passed', '২০১৪ সালে তখন আমরা পরীক্ষা দিছিলাম ৩০ জনে', '2014', ''),
 ('G0049b', 'G0049', 'VY0006', 355, 'heard', '', 'Skills tests in Bangladesh are off for now (September 2026)', 'বাংলাদেশে এখন স্কিল অফ আছে আপাতত', '2026-09', ''),
 ('G0050b', 'G0050', 'VY0024', 1, 'own', 'jobs-sg-told;jobs-sg-start', 'Shakil: his basic was S$22 a day when he came', 'বাইশ টাকা বেসিক ছিল', '2022-11', ''),
 ('G0050c', 'G0050', 'VY0025', 100, 'own', '', 'Shakil came on 7 November 2022', '২০২২ এর নভেম্বরের ৭ তারিখে আসছি', '2022-11-07', ''),
 ('G0114b', 'G0114', 'VY0003', 189, 'opinion', '', 'Most companies press workers to sign the renewal paper six weeks to two months early', 'বেশিরভাগ কোম্পানিগুলো ফোর্স করে দেড় মাস বা দুই মাস আগে থেকেই উনারা ওই পেপার নিয়ে আসে', '2026', ''),
 ('G0130b', 'G0130', 'VY0011', 291, 'own', 'jobs-sg-told;jobs-sg-cost', 'The trip cost him Tk 9.5 lakh in all', 'তখন আমার টোটাল সিঙ্গাপুর আসতে সাড়ে নয় লক্ষ টাকা খরচ পড়ছিলো', 'about 2023', ''),
 ('G0130c', 'G0130', 'VY0015', 153, 'own', '', 'His company applied for his skills test after 16 months; he passed', 'আমার ১৬ মাস রানিং থাকতে আমার কোম্পানি এপ্লাই করছে', 'about 2024 to 2025', ''),
 ('G0130d', 'G0130', 'VY0016', 320, 'own', '', 'His company took S$300 a month for five months, S$1,500, for the test', '৩০০ ডলার করে পাঁচ মাস আমার ১৫০০ ডলার', 'about 2024 to 2025', ''),
 ('G0132b', 'G0132', 'VY0012', 177, 'own', 'sg-supply', 'His company is a supply company; he does rebar and casting work', 'আমার কোম্পানিটা সাপ্লাই কোম্পানি', '2025', ''),
 ('G0132c', 'G0132', 'VY0013', 181, 'own', '', 'S$1,100 to 1,200 a month when he works the full month', 'যদি একমাস কাজ করতে পারি, তাহলে আমার স্যালারি ১১০০, সাড়ে ১১০০, ১২০০ টাকা স্যালারি আসে', '2025', ''),
 ('G0141b', 'G0141', 'VY0002', 180, 'official', '', 'The company applied for his brother\'s IPA on 24 April 2026 (shown on the IPA)', 'সেটি এখানে সবার উপরে দেখতে পাচ্ছেন 24 এপ্রিল 2026', '2026-04-24', 'technical-tauhid'),
 ('G0151b', 'G0151', 'VY0017', 8, 'own', 'jobs-sg-told;jobs-sg-cost', 'He paid Tk 10 lakh to come untested', 'কত টাকা লাগছে 10 লাখ 10 লাখ', '2024', ''),
 ('G0151c', 'G0151', 'VY0018', 13, 'own', 'jobs-sg-start', 'His basic is S$18 a day', '21 দিন হইছে 18 টাকা', '2024-08', ''),
 ('G0169b', 'G0169', 'VY0007', 55, 'heard', '', 'The main training centres have no places and most sub-centres have shut; from people who messaged him (VY0008)', 'বর্তমানে মেইনটেনিং সেন্টারই কুঠায় নাই ভাই', '2026-10', ''),
]
FACT_OF = {'G0032': 'VY0009', 'G0017': 'VY0020', 'G0018': 'VY0021', 'G0132': 'VY0014', 'G0159': 'VY0026', 'G0075': 'VY0027, VY0028',
           'G0118': 'VY0029, VY0030', 'G0119': 'VY0031, VY0032', 'G0141': 'VY0001', 'G0114': 'VY0004', 'G0115': 'VY0005'}
cols = ['claim_id', 'video', 'channel', 'date', 'source', 'cited', 'second', 'person', 'who', 'kind', 'gain', 'when', 'road', 'job', 'topic',
        'repeats', 'doubt', 'claim', 'quote', 'note', 'seller_evidence', 'counts']
out = []
for r in rows:
    cid = r['claim_id']; v = r['video']
    k = O.get(cid)
    person = (k[7] if k and k[7] else PERSON[v])
    d = dict(claim_id=cid, video=v, channel=r['channel'].strip(), date=r['date'], source=r['source'], cited=r['cited'], second=r['second'],
             person=person, who=WHO.get(person, r['who']), kind=(k[0] if k else r['kind']), gain=(k[1] if k else (r['gain'] if r['gain'] != 'unclear' else 'none')),
             when=(k[2] if k else r['when']), road=ROAD.get(v, 'construction' if person in WHO else ''), job=r['job'], topic=r['topic'],
             repeats=r['repeats'], doubt=((k[6] if k else '') or r['doubt']), claim=r['claim'], quote=r['quote'],
             note=(k[4] if k else ''), seller_evidence=(k[5] if k else ''), counts=(k[3] if k else ''))
    if cid in FACT_OF:
        d['note'] = (d['note'] + '; ' if d['note'] else '') + 'brought in as ' + FACT_OF[cid]
        d['cited'] = 'yes'
    if d['gain'] == 'sells' and not d['seller_evidence']:
        d['gain'] = 'views'; d['note'] = (d['note'] + '; ' if d['note'] else '') + 'seller label dropped: no saved offer words'
    out.append(d)
    for n in [x for x in NEW if x[1] == cid]:
        nid, _, fact, sec, kind, counts, claim, quote, when, pov = n
        p = pov or person
        out.append(dict(d, claim_id=nid, source='fact ' + fact, cited='yes', second=sec, person=p, who=WHO.get(p, d['who']), kind=kind,
                        gain='none', when=when, claim=claim, quote=quote, note='new fact in the guide', seller_evidence='', counts=counts,
                        doubt=d['doubt'] if nid.startswith('G0151') else ''))
with open(os.path.join(D, 'claims.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, cols); w.writeheader(); w.writerows(out)
print(len(rows), 'draft rows,', len(out), 'claims rows,', len({o['person'] for o in out}), 'people')
