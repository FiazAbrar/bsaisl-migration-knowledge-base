"""Turns claims-draft.csv into claims.csv for the Malaysia guide (video method, 20 December 2026).
Every draft row is kept, same claim_id. Video defaults (channel, speaker, gain, seller evidence) come first;
row overrides after them, each set by hand after reading the transcript around the quoted second.
Run from the repository root:  python3 passes/2026-12-20-video-method/malaysia/build_claims.py"""
import csv, os

HERE = os.path.dirname(os.path.abspath(__file__))
COLS = ['claim_id', 'video', 'channel', 'date', 'source', 'cited', 'second', 'person', 'who', 'kind', 'gain', 'when',
        'road', 'job', 'topic', 'repeats', 'doubt', 'claim', 'quote', 'note', 'seller_evidence', 'counts']

# video -> defaults
V = {
 'SwYOFAvRHic': dict(channel='Nazifa Nehal overseas limited', date='2025-12', person='nazifa-nehal-agency',
     who='Speaker on the channel of Nazifa Nehal Overseas Limited, a Dhaka recruiting agency (handle @minternationalrl)',
     gain='sells', road='calling visa', kind='opinion',
     seller_evidence='Transcript excerpt 2 (saved re-yt-nazifa-calling-visa-companies.md): "যদি ভালো কোম্পানিতে যেতে চান ভালো ভিসা পেতে চান ডিরেক্ট কোম্পানির ভিসা ... যে বেতন বলব সেই বেতন যেই কোম্পানি বলব সেই কোম্পানি" (the agency offering its own direct-company visas); saved header: "a Dhaka recruiting agency\'s channel"',
     note='Transcript is excerpts (Firecrawl), no times; date from "11 months ago" on 8 Nov 2026'),
 'y8fvEaGjMXo': dict(person='arj-travel', who='Mohammad Mehdi Hasan of ARJ Tours & Travels, a travel agency that resells visa quotas',
     gain='sells', road='cost', seller_evidence='[12:14] he describes buying a few quotas from an agency and reselling each (note rest06:107); dalal-scams pass files him as arj-travel, sells'),
 'gC8WKj3MCZ0': dict(person='adnan3-script-voice', who='Voice-over on Adnan3.0, a channel about Malaysia; read from a script', gain='views',
     road='work and pay', doubt='Read from a script, nothing of its own (jobs-study videos.csv); unusable for numbers'),
 'pffN_bjaA1Y': dict(person='adnan3-supermarket-worker', who='Speaker on Adnan3.0: a supermarket worker 12 years in Malaysia who traded livestock at home before',
     gain='views', road='work and pay', doubt='Transcript in Latin letters and partly garbled, no times; says the RM2,000 basic starts June 2026 (not confirmed)'),
 'dPGFZuXMI60': dict(person='al-qays-presenter', who='Presenter of Al QAYS INTERNATIONAL, retelling what a restaurant worker held about seven months in a Malaysian jail told him',
     gain='views', road='detention', kind='heard', doubt='Retold, not the worker\'s own voice'),
 'IEjY5P4owSA': dict(person='bd-jahangir-kuwait-man', who='A man in Kuwait since 2017 (Laksam, Cumilla), on BD Jahangir Vlog, speaking of a neighbour in Malaysia',
     gain='none', road='cost', kind='heard'),
 'MSNLstgyd3s': dict(person='bipul-malaysia', who='Bipul, a Bangladeshi worker in Malaysia, own channel Bipul bd vlogs', gain='views', road='work and pay'),
 'blmmVCVq-ww': dict(person='bipul-malaysia', who='Bipul, a Bangladeshi worker in Malaysia, own channel Bipul bd vlogs', gain='views', road='living costs'),
 'fRRHCv_k_u4': dict(person='satkahon-deportee-1', who='Man deported from Malaysia, filmed at Dhaka airport by Channel Satkahon, October 2025', gain='none',
     road='detention', when='2025'),
 'Ue8JmaIp-iw': dict(person='eman-khan', who='Eman Khan, a Bangladeshi presenter in Malaysia, talking in a roadside restaurant', gain='views', road='work and pay'),
 'tmX-LvBmaOY': dict(person='hridoy-presenter', who='Hridoy, presenter of Explore With Hridoy, in Malaysia since 2017', gain='views', road='renewal', kind='opinion', when='2022',
     doubt='2022 advice to newcomers; later videos and official sources contradict "renewal costs you nothing"'),
 'uLgcs5Oor8A': dict(person='mafizul-family-store', who='Mafizul, supermarket worker at Family Store in Malaysia, arrived 7 January 2023 on a calling visa, own channel', gain='views',
     road='work and pay', kind='own', when='2023'),
 'F4qZVi4jutg': dict(person='ezzul-erfan', who='Ezzul Erfan, a Malaysian YouTuber speaking in Malay', gain='views', road='injury'),
 'QPlPnIkdFmw': dict(person='itv-boesl-report', who='Independent TV news report quoting the managing director of BOESL', gain='none', road='cost', kind='official'),
 'G-g3GEgDwps': dict(person='j-for-jamal', who='Jamal (J For Jamal), a Bangladeshi in Malaysia who makes how-to videos and says he takes no money', gain='views', road='medical'),
 'GMvpy4EAVyY': dict(person='j-for-jamal', who='Jamal (J For Jamal), a Bangladeshi in Malaysia, showing the Merchantrade app on screen', gain='views', road='remittance', kind='own', when='2026-11'),
 'IiTQhEMqZz4': dict(person='jfj-raid-worker', who='A Bangladeshi worker caught in a workplace raid and held about two weeks, interviewed by J For Jamal (March 2025)', gain='none',
     road='detention', kind='own'),
 'RZb8CTaXlqc': dict(person='j-for-jamal', who='Jamal (J For Jamal), explaining immigration detention from what returned men told him', gain='views', road='detention', kind='heard',
     doubt='Heard from returned men; says himself it may be wrong'),
 'SzgqD1qiQWM': dict(person='j-for-jamal', who='Jamal (J For Jamal), who talks to people back from immigration detention', gain='views', road='detention', kind='heard'),
 'vJWLF1qLAoM': dict(person='j-for-jamal', who='Jamal (J For Jamal), filmed outside an Immigration office helping a man go home; says he takes no money', gain='views',
     road='going home', kind='saw', when='2026-10'),
 '2WN7E5QmZOQ': dict(person='ja-mohon-interviewer', who='Mohon, the interviewer on JA MOHON, who has lived in Malaysia', gain='views', road='cost', kind='opinion'),
 'VT_OU_qHfDc': dict(person='shanto-nsk', who='Shanto, worker at the NSK supermarket in Kuala Lumpur, questioned at work by Mishu (Jalan Misu)', gain='none',
     road='work and pay', kind='own', when='2026', note='Filmed by August 2026; his year of arrival is not given'),
 'meMJ8dwVcXo': dict(person='k-danger2', who='Presenter of K Danger2, who says he is a Bangladeshi working abroad', gain='contact', road='cost', kind='opinion', when='2026-11',
     seller_evidence='Description: "join Whatsapp group link.https://chat.whatsapp.com/EranHPf5AmZKCo4TqEQwVb" (seller-signs.csv); invites to a group, no paid offer seen'),
 'ZYibyhWjFqM': dict(person='kibria-rony', who='Kibria Rony, who says he and a friend process Malaysia visas only for relatives, and speaks of "our agency"', gain='sells',
     road='papers and checks', kind='own', when='2026-11',
     seller_evidence='[transcript] "সর্বপ্রথম আমাদের এজেন্সি মালয়েশিয়ার প্রথম কলিংগের ফ্লাইট দেবে" (our agency will give the first calling flight) and "আমি আমার ফ্রেন্ড আছে ... এই কাজগুলো হয়তোবা করে থাকি ... আত্মীয়স্বজনেরই ... ভিসা" (he and a friend process visas for relatives)'),
 'Q41C4Qbhbo4': dict(person='Q41C4Qbhbo4-32b0', who='M A Bashar Mukul, Bangladeshi EPS worker in South Korea', gain='views', road='other country', kind='opinion'),
 'FW_GltbF3gQ': dict(person='milon-ahmed', who='Milon Ahmed, a Bangladeshi in Malaysia, showing the ePass check on screen', gain='views', road='papers and checks', kind='own', when='2026-11'),
 'wvhsKOuSD1U': dict(person='mir-tricks-bd', who='Mir Tricks Bd, a how-to channel', gain='views', road='papers and checks', kind='own', when='2023'),
 'N9TspiOBZTI': dict(person='mohammad-khokon', who='Mohammad Khokon, a Bangladeshi living in Malaysia for some years, own channel', gain='views', road='blacklist', kind='opinion', when='2026-11'),
 '0uGrIdsCCCQ': dict(person='nextstep-international', who='NextStep International, a recruiting agency\'s channel', gain='contact', road='papers and checks', kind='opinion',
     seller_evidence='[5:27] "কোনো ধাপে আটকে গেলে ... যোগাযোগ করুন নেক্সট স্টেপ ইন্টারন্যাশনালে" (if stuck, contact NextStep International); no priced offer seen'),
 '_WPIWzWl-8U': dict(person='pabna-father', who='A father from Pabna whose son went missing in Malaysia in 2019, in a Pabna Barta report', gain='none', road='missing', kind='own'),
 '0BsRm0Ju3_w': dict(person='point-news-presenter', who='Point News Bangla presenter, a general news channel, reading a script', gain='views', road='work and pay', kind='opinion',
     doubt='Reads a script; gives the old RM1,500 minimum (out of date)'),
 'S_4whseK3AA': dict(person='probash24-doctor', who='A doctor at a medical centre for Malaysia-bound workers, interviewed by Probash24', gain='none', road='medical'),
 '5HlyWQvY-XE': dict(person='rabbi-hasan-shuvo', who='Rabbi Hasan Shuvo, who says he is neither an agency nor a broker, showing a check on screen', gain='views', road='medical', kind='own', when='2026-09'),
 'HFsQJZdcOs8': dict(person='rabbi-hasan-shuvo', who='Rabbi Hasan Shuvo, who says he is neither an agency nor a broker', gain='views', road='papers and checks', kind='own', when='2026-11'),
 'xGQk87p64Tc': dict(person='rakib-on-camera', who='Rakib Khan (RAKIB ON CAMERA), an information channel that says it sells no visas', gain='views', road='calling visa', kind='opinion', when='2026-11'),
 '0I5o5WFLfTc': dict(person='ramjan-malaysia-palm', who='Ramjan, worker on a palm plantation in Malaysia, own channel Ramjan Official Vlog', gain='none', road='work and pay', kind='own', when='2022'),
 '0mjbrD1nQBY': dict(person='ratul-explore', who='Ratul Explore, a how-to channel, showing FWCMS on screen', gain='views', road='medical', kind='own', when='2026-11'),
 'Mxr7m_MdglA': dict(person='somoy-tv-report', who='Somoy TV news report, 22 November 2026', gain='none', road='cost', kind='heard', when='2026-11'),
 '9vQzWqriSuA': dict(person='saje-sembang', who='Saje Sembang, a Malaysian YouTuber speaking in Malay to workers', gain='views', road='complaints', kind='opinion', when='2020'),
 '3NbsnVIm0E0': dict(person='shafiq-hossain', who='Shafiq Hossain, a Bangladeshi worker in Malaysia, showing a check on screen', gain='views', road='papers and checks', kind='own', when='2026-10'),
 'CbJQLiHTnuw': dict(person='shafiq-hossain', who='Shafiq Hossain, a Bangladeshi worker in Malaysia, showing a check on screen', gain='views', road='papers and checks', kind='own', when='2026-10'),
 'xJadyw2Kboo': dict(person='sona-mia-manikganj', who='Sona Mia, home from eight or nine years in Malaysia, now farms in Manikganj (Swadesh Agro)', gain='none', road='coming home', kind='own'),
 'LDkTkdBsLAg': dict(person='ttc-teacher', who='A teacher at a training centre speaking to a pre-departure class (TTC Training channel)', gain='none', road='medical', kind='opinion', when='2026-11'),
 'domCZGGjGk4': dict(person='tazuddin-hawlader', who='Tazuddin Hawlader, a Bangladeshi presenter in Malaysia', gain='views', road='palm', kind='opinion', when='2025-12'),
 'dtIh6awFrlw': dict(person='tazuddin-factory-2yrs', who='Factory worker about two years in Malaysia (since about 2023), interviewed by Tazuddin Hawlader, October 2025', gain='none',
     road='work and pay', kind='own'),
 'qNqsl-Tsggk': dict(person='ainuddin-thakurgaon', who='Mohammad Ainuddin of Ranisankail, Thakurgaon, furniture-factory worker who arrived 5 February 2024 on a 2023 calling, interviewed by Tazuddin Hawlader, September 2025',
     gain='none', road='cost', kind='own'),
 'ZDr3nfQmR1A': dict(person='tazuddin-hawlader', who='Tazuddin Hawlader, presenter, at a construction site, passing on what he says workers told him', gain='views', road='construction', kind='heard',
     when='2026-10', doubt='Opening of transcript unreadable'),
 'KLItYyZrPys': dict(person='travel-sector-nazmul', who='Nazmul Islam (Travel Sector channel), showing FWCMS on screen', gain='views', road='papers and checks', kind='own', when='2026-11'),
 'AHCRIHzGZxo': dict(person='unseen-africa-kl-renewal', who='Bangladeshi worker in Kuala Lumpur on what he calls a kind of free visa, construction category, asked by the travel presenter of Unseen AFRICA (August 2026)',
     gain='none', road='renewal', kind='own', when='2026'),
 '8fFz6mAFB8w': dict(person='voice-of-prince-worker', who='A worker going home on a travel pass, filmed by Voice Of Prince, December 2026', gain='none', road='going home', kind='own', when='2026-12'),
 'JR4gaPPHxaY': dict(person='yasir-vlog', who='Yasir (Yasir Vlog), back in Bangladesh from Malaysia', gain='views', road='blacklist', kind='own', when='2024'),
 'htuAJeOjkZY': dict(person='probas-tv-student-2016', who='Bangladeshi diploma student held 12 days by Immigration in Kuala Lumpur in August 2016, on Probas tv (2020)', gain='none',
     road='detention', kind='own', when='2016'),
 'S9tkb8EfyNI': dict(person='probash-tathya-pm', who='Probash Tathya Kendra channel, showing the prime minister\'s speech at the send-off', gain='none', road='cost', kind='official', when='2026-11'),
 'aAYSfW8qLMk': dict(person='probashi-barta', who='Villager who runs Probashi Barta', gain='none', road='cost'),
 'INCSuELaTYw': dict(person='probashi-bhai-saab-kl-hotel', who='Bangladeshi from Lakshmipur working at a five-star hotel in Kuala Lumpur through an agent since December 2022, own channel Probashi Bhai Saab',
     gain='views', road='work and pay', kind='own', when='2025'),
 'Qmk0bo5hUfw': dict(person='manik-shah-factory', who='Manik Shah, factory operator in Malaysia, own channel', gain='views', road='work and pay', kind='own', when='2024'),
 'vEUI_tK19-M': dict(person='monir-calling-2023', who='Monir, a new company worker in Malaysia on the 2023 calling, own channel', gain='views', road='work and pay', kind='own', when='2023'),
 'Ir-G6yBtPao': dict(person='malaysia-khobor-reporter', who='Ruhul Amin Kirti, Bangladeshi reporter in Malaysia, reading a report (Malaysia Khobor)', gain='views', road='compensation', kind='heard', when='2019',
     doubt='Old, read from a newspaper, badly garbled'),
}

# row overrides: claim_id -> dict
O = {}
def o(cid, **k): O.setdefault(cid, {}).update(k)

# Nazifa Nehal agency (SwYOFAvRHic)
o('M0005', kind='heard', doubt='No case shown')
o('M0006', kind='heard')
o('M0007', kind='opinion', topic='word', note='The word people use; not a claim of fact')
# ARJ
o('M0008', kind='own', when='2026')
o('M0009', kind='own', when='2026-12')
# Adnan3.0 script
o('M0010', kind='heard'); o('M0011', kind='heard')
# Adnan3.0 supermarket worker
for c in ['M0012','M0013','M0014','M0015','M0016','M0017','M0020']: o(c, kind='opinion')
o('M0013', note='His own costs given as a general guide; amounts are his estimate')
o('M0014', note='His own payback sum, on an assumed RM2,000 basic and 30 hours of overtime')
o('M0018', kind='own'); o('M0019', kind='own')
o('M0020', kind='heard')
# Al Qays
for c in ['M0021','M0022','M0023','M0024','M0025','M0026','M0027']: o(c, kind='heard', when='2024' if c in ('M0021','M0022') else '')
o('M0023', kind='opinion')
# BD Jahangir
o('M0028', when='2026', note='A neighbour\'s case, told second hand')
# Bipul
o('M0029', kind='own', when='2026-11', counts='my-workers;my-senthome')
o('M0030', kind='heard', when='2026-11')
o('M0031', kind='opinion', when='2026-11'); o('M0032', kind='opinion', when='2026-11'); o('M0033', kind='opinion', when='2026-11')
o('M0034', kind='opinion', when='2025-05', note='A worked budget for any worker, not his own bill')
o('M0035', kind='opinion', when='2025-05', note='A worked budget for any worker, not his own bill')
for c in ['M0036','M0037','M0038']: o(c, kind='opinion', when='2025-05')
# Satkahon
o('M0039', kind='own', counts='my-detained')
o('M0040', kind='own')
o('M0041', kind='opinion')
o('M0042', person='satkahon-deportee-2', who='Second man deported from Malaysia, filmed at Dhaka airport by Channel Satkahon, October 2025', kind='own',
  counts='my-detained;my-detained-valid')
o('M0043', person='satkahon-brac-officer', who='Officer of BRAC\'s migration programme at Dhaka airport, Channel Satkahon, October 2025', kind='heard',
  note='What the 34 returnees told him')
# Eman Khan
o('M0044', kind='heard', when='2026-10', note='What workers at one roadside restaurant told him; no worker speaks on camera with a sum')
o('M0045', kind='opinion', when='2026-10'); o('M0046', kind='opinion', when='2026-10'); o('M0047', kind='opinion', when='2026-10')
# Mafizul
o('M0052', when='2023-01', counts='my-workers')
o('M0053', when='2023-01')
o('M0054', when='2023-01', counts='my-promised;my-promised-got')
o('M0055', when='2023-01')
# Ezzul, ITV, J For Jamal how-to
o('M0056', kind='opinion'); o('M0057', kind='official', when='2026-11')
o('M0058', kind='own', when='2025')
o('M0072', kind='opinion')
# raid worker
o('M0073', when='', counts='my-detained;my-detained-valid', note='Video March 2025; year of the raid not given')
o('M0076', kind='opinion')
o('M0077', kind='opinion')
o('M0079', counts='my-detained')
o('M0081', person='j-for-jamal', who='Jamal (J For Jamal), a Bangladeshi in Malaysia, once in the defence forces', kind='own', when='2025-03')
# RZb8 J For Jamal
o('M0082', kind='opinion'); o('M0083', kind='heard'); o('M0084', kind='heard'); o('M0085', kind='heard')
o('M0087', kind='opinion'); o('M0091', kind='heard'); o('M0092', kind='heard')
# SzgqD1 J For Jamal
o('M0094', kind='heard', when='2026-07'); o('M0095', kind='saw', note='A man he spoke to; told second hand by the presenter', when='')
o('M0096', kind='opinion'); o('M0097', kind='heard'); o('M0098', kind='heard')
# vJWL J For Jamal
o('M0112', kind='heard'); o('M0113', kind='heard', doubt='No case shown; no Immigration page found offering this')
o('M0114', kind='own', note='His own claim about himself; not checked')
o('M0115', kind='own')
o('M0116', kind='opinion')
o('M0117', kind='opinion')
# Mohon
o('M0122', when='')
# Shanto / Mishu
o('M0123', counts='my-workers;my-paid', note='Year of arrival not given')
o('M0124', kind='own'); o('M0125', kind='own', counts='my-pay;my-pay-ot')
o('M0126', person='jalan-misu-mishu', who='Mishu, the Bangladeshi video maker in Kuala Lumpur who runs Jalan Misu, adding up Shanto\'s pay', kind='saw',
  doubt='The RM2,800 to 2,900 is the filmer\'s sum ([7:33] and [11:33]), said in the worker\'s presence; Shanto gave RM1,700 basic, 4 hours\' overtime at RM12.25')
o('M0127', kind='own'); o('M0128', kind='own'); o('M0129', kind='own'); o('M0130', kind='own')
o('M0131', kind='own'); o('M0132', kind='opinion'); o('M0133', kind='own'); o('M0134', kind='opinion')
o('M0135', kind='own', doubt='He says RM12.25 an hour at [7:32]; Mishu says RM12.40 at [11:39]')
o('M0136', kind='own')
o('M0137', person='jalan-misu-mishu', who='Mishu, the Bangladeshi video maker in Kuala Lumpur who runs Jalan Misu', kind='saw', gain='views')
o('M0138', person='jalan-misu-mishu', who='Mishu, the Bangladeshi video maker in Kuala Lumpur who runs Jalan Misu', kind='own', gain='views')
# K Danger2
o('M0140', kind='opinion'); o('M0141', kind='opinion'); o('M0139', kind='heard')
# Kibria Rony
o('M0150', kind='own', when='', doubt='Year he went to Panasonic not given')
o('M0151', kind='opinion'); o('M0152', kind='own')
# Bashar
o('M0153', when='2022')
# Milon
o('M0157', kind='own')
# Mir Tricks
# Khokon
o('M0159', kind='heard'); o('M0160', kind='heard'); o('M0161', kind='heard')
# NextStep
o('M0168', kind='opinion'); o('M0169', kind='opinion'); o('M0170', kind='opinion')
o('M0171', kind='official', note='Names the official pages')
# Pabna father
o('M0173', when='2018 to 2019'); o('M0174', when='2019 to 2023'); o('M0175', when='2019')
# Point News
o('M0176', when='2026'); o('M0177', when='2026'); o('M0178', when='2026')
# Probash24 doctor
o('M0179', kind='opinion', when='2026-11'); o('M0180', kind='official', when='2026-11')
# Rabbi Hasan Shuvo
o('M0183', kind='opinion'); o('M0186', kind='opinion')
# Rakib
# Ramjan palm
o('M0192', counts='my-workers', quote='এই যে দেখুন এখানে বিভিন্ন রকমের ওষুধপত্র আছে', second='356')
o('M0194', kind='saw'); o('M0195', kind='saw')
# Ratul
o('M0196', when='2026-11')
# Somoy TV
o('M0198', person='somoy-bijoy-mondal', who='Bijoy Mondal, in Dhaka for his Malaysia medical, on Somoy TV (November 2026)', kind='own',
  counts='my-2026-deal', note='Paid Tk 7.5 lakh; did not know the agency')
o('M0199', kind='heard', note='The reporter\'s line; no count given')
o('M0200', kind='official', note='The reporter reads the ministry\'s figure')
o('M0201', person='somoy-minister', who='The expatriates\' welfare minister, on Somoy TV (November 2026)', kind='official')
o('M0202', person='somoy-rangpur-man', who='A man from Rangpur waiting for his Malaysia medical in Dhaka, on Somoy TV (November 2026)', kind='own',
  counts='my-2026-deal')
o('M0203', person='somoy-agency-speaker', who='A speaker for recruiting agencies registered for Malaysia, on Somoy TV', kind='opinion', gain='sells',
  seller_evidence='[1:03] reporter: "এফডব্লিউসিএমএসএ নিবন্ধিত বেসরকারি রিক্রুটিং এজেন্সি মালিকরা আশ্বাস করছেন" (the registered agency owners assure ...): he speaks for agencies that sell the service')
# Saje
# Shafiq
# Sona Mia
o('M0209', when='about 2010', doubt='Year worked out from the years he gives'); o('M0210', kind='opinion')
# TTC teacher
o('M0215', kind='heard')
# Tazuddin palm
o('M0219', kind='opinion'); o('M0220', kind='opinion')
o('M0221', kind='heard'); o('M0222', kind='opinion'); o('M0223', kind='heard', doubt='RM6,000 to 7,000 on contract is unsupported (jobs-study)')
# factory worker 2 yrs
o('M0224', when='2023 to 2025', counts='my-workers;my-pay;my-pay-basic;my-promised')
o('M0225', kind='opinion', when='2025-10')
o('M0226', kind='opinion')
o('M0227', when='2025-10', counts='my-senthome')
o('M0228', when='2025-10')
o('M0229', when='2023')
o('M0230', when='2023')
o('M0231', when='2025-10')
o('M0232', person='tazuddin-hawlader', who='Tazuddin Hawlader, a Bangladeshi presenter in Malaysia', kind='opinion', gain='views')
# Ainuddin
o('M0233', when='2024-02', counts='my-workers')
o('M0234', when='2023')
o('M0235', when='2023')
o('M0236', when='2023')
o('M0237', when='2023 to 2024', counts='my-paid')
o('M0238', when='2024-02')
o('M0239', when='2024', counts='my-promised;my-promised-got')
o('M0240', when='2025-09'); o('M0241', when='2025-09', counts='my-pay;my-pay-basic')
o('M0242', when='2025-09'); o('M0243', when='2025-09')
o('M0244', when='2023'); o('M0245', when='2023'); o('M0246', when='2023'); o('M0247', when='2025-09')
o('M0248', when='2024'); o('M0249', when='2025-09')
o('M0250', kind='opinion'); o('M0251', kind='opinion'); o('M0252', when='2023')
# Tazuddin construction
o('M0253', kind='heard'); o('M0254', kind='heard'); o('M0255', kind='heard')
# Travel Sector
o('M0258', kind='opinion'); o('M0259', kind='official')
# Unseen Africa
o('M0260', counts='my-workers', when='2026-08')
o('M0261', person='unseen-africa-coxsbazar-helper', who='Man from Cox\'s Bazar, 15 years in Malaysia, who helps stranded workers, asked by Unseen AFRICA (August 2026)', kind='heard')
o('M0262', person='unseen-africa-coxsbazar-helper', who='Man from Cox\'s Bazar, 15 years in Malaysia, who helps stranded workers, asked by Unseen AFRICA (August 2026)', kind='heard')
o('M0263', person='unseen-africa-coxsbazar-helper', who='Man from Cox\'s Bazar, 15 years in Malaysia, who helps stranded workers, asked by Unseen AFRICA (August 2026)', kind='opinion')
o('M0264', person='unseen-africa-kl-construction', who='Construction worker about three years in Kuala Lumpur, asked by Unseen AFRICA (August 2026)', kind='own', when='2023 to 2026',
  counts='my-workers')
o('M0265', kind='own'); o('M0266', kind='heard'); o('M0267', kind='own')
o('M0268', person='unseen-africa-coxsbazar-helper', who='Man from Cox\'s Bazar, 15 years in Malaysia, who helps stranded workers, asked by Unseen AFRICA (August 2026)', kind='saw', when='2026')
o('M0269', person='unseen-africa-coxsbazar-helper', who='Man from Cox\'s Bazar, 15 years in Malaysia, who helps stranded workers, asked by Unseen AFRICA (August 2026)', kind='own')
o('M0270', person='unseen-africa-imran-chef', who='Imran, chef in Kuala Lumpur since April 2006, asked by Unseen AFRICA (August 2026)', kind='own', when='2026')
o('M0271', person='unseen-africa-kl-construction', who='Construction worker about three years in Kuala Lumpur, asked by Unseen AFRICA (August 2026)', kind='own')
o('M0272', person='unseen-africa-presenter', who='The Bangladeshi travel presenter of Unseen AFRICA, visiting Kuala Lumpur', kind='own', gain='views', when='2026-08')
o('M0273', person='unseen-africa-presenter', who='The Bangladeshi travel presenter of Unseen AFRICA, visiting Kuala Lumpur', kind='own', gain='views', when='2026-08')
# Voice of Prince
o('M0280', person='voice-of-prince', who='Voice Of Prince, a YouTuber in Malaysia who helps people with the travel pass', kind='heard', gain='views')
o('M0276', kind='own'); o('M0277', kind='heard'); o('M0278', kind='opinion'); o('M0279', kind='opinion')
# Yasir
o('M0281', when='2024'); o('M0282', when='2024'); o('M0284', kind='heard')
# student 2016
o('M0285', counts='my-detained;my-detained-valid')
o('M0292', kind='heard')
o('M0293', kind='opinion')
# PM
# Probashi Barta
o('M0296', kind='opinion', when='2026-11'); o('M0297', kind='saw', when='2021')
# hotel worker
o('M0298', when='2025-08'); o('M0299', when='2025-08'); o('M0300', when='2025-08')
o('M0301', when='2025-08', counts='my-workers;my-pay;my-pay-ot')
o('M0302', kind='heard', when='2025-08'); o('M0303', when='2025-08')
o('M0304', kind='heard'); o('M0306', kind='heard'); o('M0309', kind='heard'); o('M0311', kind='opinion'); o('M0312', kind='opinion')
o('M0313', kind='own'); o('M0314', when='2022-12'); o('M0315', kind='own')
# Manik
o('M0316', counts='my-workers;my-pay;my-pay-ot'); o('M0320', kind='opinion')
o('M0321', note='The RM4,000-plus for a full month of overtime is about other people, not him')
# Monir
o('M0322', when='2023-10', counts='my-workers;my-pay;my-pay-basic')
o('M0323', when='2023-10')
o('M0324', when='2023', counts='my-paid')
o('M0325', kind='opinion', when='2023-10')
o('M0326', when='2023-10')
# reporter
o('M0329', kind='official')

# notes brought into the guide as facts (VY), 20 December 2026
for cid, f in {'M0248':'VY0002','M0131':'VY0003, VY0004','M0135':'VY0005','M0324':'VY0006','M0229':'VY0007','M0230':'VY0008',
               'M0054':'VY0009','M0145':'VY0010','M0014':'VY0011','M0039':'VY0012, VY0013','M0042':'VY0014','M0043':'VY0015',
               'M0285':'VY0016, VY0023','M0293':'VY0017','M0268':'VY0018','M0314':'VY0019','M0202':'VY0021'}.items():
    O.setdefault(cid, {})['note'] = ((O.get(cid, {}).get('note', '') + '; ') if O.get(cid, {}).get('note') else '') + 'Cited in the guide as ' + f
o('M0233', note='Name and place cited as VY0001'); o('M0198', note='Paid Tk 7.5 lakh; did not know the agency. Name cited as VY0022')

o('M0187', second='178', note='Quote spans [2:58] to [3:02] in the saved transcript')

def main():
    rows = list(csv.DictReader(open(os.path.join(HERE, 'claims-draft.csv'), encoding='utf-8')))
    out = []
    for r in rows:
        v = V.get(r['video'], {})
        n = {c: '' for c in COLS}
        for c in ('claim_id', 'video', 'source', 'cited', 'second', 'claim', 'quote', 'job', 'topic', 'repeats', 'doubt', 'when'):
            n[c] = r.get(c, '')
        n['channel'] = r['channel'] if r['channel'] != '?' else ''
        n['date'] = r['date']
        # draft values first (notes carry a first guess), then video defaults, then row overrides
        n['who'] = r.get('who') or ''
        n['kind'] = r.get('kind') or ''
        n['gain'] = r.get('gain') or ''
        for k, val in v.items():
            if k in ('who', 'person', 'gain', 'channel', 'date', 'road', 'seller_evidence', 'note'):
                n[k] = val
            elif k in ('kind', 'when', 'doubt') and not n[k]:
                n[k] = val
            elif k in ('kind',):
                pass
        if v.get('kind') and r['source'].startswith('fact'):
            n['kind'] = v['kind']
        if r['source'].startswith('fact') and not n['second']:
            n['second'] = ''
        if n['repeats'] in ('False', 'false'):
            n['repeats'] = ''
        if n['gain'] == 'unclear':
            n['gain'] = v.get('gain', 'none')
        for k, val in O.get(r['claim_id'], {}).items():
            n[k] = val
        if not n['kind']:
            n['kind'] = 'opinion'
        out.append(n)
    with open(os.path.join(HERE, 'claims.csv'), 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, COLS)
        w.writeheader()
        w.writerows(out)
    print(len(out), 'claims;', len({r['person'] for r in out}), 'people')

if __name__ == '__main__':
    main()
