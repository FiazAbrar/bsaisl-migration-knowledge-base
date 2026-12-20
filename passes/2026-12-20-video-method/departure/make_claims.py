"""Write claims.csv for global/departure: every yt- fact, classified by hand below, plus transcript claims.
Run from the repo root: python3 passes/2026-12-20-video-method/departure/make_claims.py"""
import csv, re, unicodedata
G = 'global/departure/'
F = {r['id']: r for r in csv.DictReader(open(G + 'facts.csv', encoding='utf-8'))}
S = {r['name']: r for r in csv.DictReader(open(G + 'sources.csv', encoding='utf-8'))}

def sec(url):
    m = re.search(r'[&?]t=(\d+)', url or '')
    if not m: return ''
    t = int(m.group(1)); return '%d:%02d' % (t // 60, t % 60)

SELL_TGAL = "sources.csv: channel of Fayaz International, a Dhaka recruiting agency; transcript header: description gives the office of Fayaz International, Banani, Dhaka (as in the Saudi pass, S0018-S0029)."
SELL_TIBD = "yt-3pNnKLPrv-M [7:50]: \"মিডিল ইস্টের ফ্যামিলি ভিজিট, ওমরা, হজ এবং যেকোনো ভিসা প্রসেসিং সংক্রান্ত কাজের জন্য আমাদের চ্যানেলে যোগাযোগ করবেন\" (fact VX0002)"
SELL_AKTER = "yt-CIGzhx2jkbc [4:13]-[4:26]: \"শুধুমাত্র হেলথ ইন্সুরেন্স নিয়ে কিছু হালকা পাতলা কাজ করতেছি\" ... \"এই নাম্বারে শুধুমাত্র হোয়াটসঅ্যাপে আপনারা হেলথ ইন্সুরেন্স লিখে মেসেজ দেবেন\" (fact VX0009)"
SELL_RING = "yt-YOcc8uZZGqk [0:12]: the ring sends people abroad on fake visas by deals with airport officials (\"বিমানবন্দরের কর্মকর্তাদের সাথে চুক্তি করে মানুষকে পশ্চিমা বিভিন্ন দেশে পাঠিয়ে দেয়\"); filmed after the arrests, so no offer in this video"
SELL_TUTUL = "yt-_49LtfahuMg [2:34]: \"এয়ারপোর্ট কন্টাক্টের মাধ্যমে ইউরোপে কর্মী নিয়োগ করেন তারা\" (his firm sells this)"

P = {  # person: (who, gain, seller_evidence, note)
 'tgal-agency-staff': ('Presenter of tGal, staff of the Dhaka recruiting agency Fayaz International', 'sells', SELL_TGAL, 'Same person id as the Saudi pass'),
 'bokhtiar-tech-presenter': ('Presenter of BOKHTIAR TECH, screen recording of pcc.police.gov.bd, November 2026', 'views', '', 'At 0:36 he tells viewers one account can serve "your customers": he speaks to shop operators; no offer of his own seen, so no seller mark'),
 'techno-mahin-channel': ('Techno Mahin ("Boosting Agency TN"), scripted tutorial voice over epassport.gov.bd screens, November 2026', 'views', '', 'Scripted voice-over; reads the portal warnings'),
 'farabi-bhai-presenter': ('Presenter of Farabi Bhai, screen recording of his own correction application, June 2026', 'views', '', 'Links in description only'),
 'travel-industry-bd-presenter': ('Presenter of Travel Industry BD | Voice of IK, screen recording of wafid.com, March 2026', 'sells', SELL_TIBD, 'Sells visa processing'),
 'probash24-medical-spokesman': ("Spokesman of a Malaysia medical centre, to Probash24, November 2026", 'none', '', 'Describes his own centre\'s practice; the centre is paid for the medical, but no offer in the video'),
 'ttc-training-teacher': ('Teacher at a training centre speaking to a pre-departure class, mostly Malaysia-bound, November 2026', 'contact', '', 'Offers to check visas for those who contact them (8:12); no fee named'),
 'dhakapost-offload-man': ('Mohammad Sayeed, offloaded at Shahjalal on his first try for Dubai (Dhaka Post, Feb 2021)', 'none', '', ''),
 'dhakapost-chattogram-man': ('Traveller who left from Chattogram airport for Dubai, almost certainly Borhan (pseudonym) of the article (Dhaka Post, Feb 2021)', 'none', '', ''),
 'dhakapost-30k-man': ('Jalal, who left from Shah Amanat airport, Chattogram, for Dubai (Dhaka Post, Feb 2021)', 'none', '', ''),
 'dhakapost-2021': ('Dhaka Post reporter / voice-over, Feb 2021', 'none', '', ''),
 'dhakapost-travel-agent': ('Travel agency official phoned by Dhaka Post posing as a traveller, Feb 2021', 'sells', 'yt-1RHj06yySvA [4:44]: "এই পুলিশের সাথে তো আমার কন্টাক্ট আছেই" ... [5:03] refund within a week if the traveller comes back', 'Sells the contract'),
 'police-hq-2021': ("Police headquarters' assistant inspector general (media), Md Sohel Rana, to Dhaka Post, Feb 2021", 'none', '', ''),
 'akter-hossain-uae': ('Akter Hossain, Bangladeshi in the UAE, runs Aktar89 Official, Oct 2020', 'sells', SELL_AKTER, 'Sells health insurance for visit-visa travellers'),
 'pinoy-bangla-vlogger': ('Bangladeshi in the Philippines who runs Pinoy Bangla Vlog, Oct 2023', 'contact', '', 'Ends "if you need anything, I will help as I can" (10:00); no paid offer seen'),
 'jamuna-ring-member-2022': ('Member of a fake-visa ring, in a Jamuna TV report on its arrest, July 2022', 'sells', SELL_RING, ''),
 'dhaka-db-2022': ('Detective police on the fake-visa ring (Jamuna TV), July 2022', 'none', '', 'Same id as the dalal-scams pass'),
 'channel24-2026': ('Channel 24 reporter (Samrat Hossain), July 2026', 'none', '', 'Same id as the dalal-scams pass'),
 'madaripur-man': ('Sakib of Madaripur, who paid Trust and Network for Belarus (Channel 24, July 2026)', 'none', '', 'Same id as the dalal-scams pass; the 2:14-2:27 words are one speaker, filed there under two ids (madaripur-man, madaripur-family)'),
 'madaripur-family': ("Sakib's side (Channel 24, July 2026)", 'none', '', 'Same id as the dalal-scams pass'),
 'trust-network-owner': ('Tutul, owner of Trust and Network (Channel 24, July 2026)', 'sells', SELL_TUTUL, ''),
 'rtv-serbia-student': ('Abhijit Ghosh, second-year honours student (Rtv, Sept 2026)', 'none', '', 'Same id as the dalal-scams pass'),
 'rtv-serbia-second': ('Second man in the Rtv report on forged Serbia visas, Sept 2026', 'none', '', 'Same id as the dalal-scams pass'),
 'rtv-serbia': ('Rtv reporters (Walid Siddiqui), Sept 2026', 'none', '', 'Same id as the dalal-scams pass'),
 'bmet-officer': ('BMET officer (Rtv), Sept 2026', 'none', '', 'Same id as the dalal-scams pass'),
}
# fact: person, kind, when, topic, counts, doubt
C = {
 'D0132': ('tgal-agency-staff', 'opinion', '', 'stamping', '', ''),
 'PV0002': ('bokhtiar-tech-presenter', 'opinion', '', 'police clearance', '', ''),
 'PV0003': ('bokhtiar-tech-presenter', 'official', '2026-11', 'police clearance', '', 'Payment page on screen'),
 'PV0004': ('bokhtiar-tech-presenter', 'official', '2026-11', 'police clearance', '', 'Amount read from the payment screen'),
 'PV0005': ('bokhtiar-tech-presenter', 'own', '2026-11', 'police clearance', '', ''),
 'PV0006': ('bokhtiar-tech-presenter', 'heard', '', 'police clearance', '', 'Character certificate is his addition, no source'),
 'PV0007': ('bokhtiar-tech-presenter', 'heard', '', 'police clearance', '', 'General line'),
 'PV0008': ('bokhtiar-tech-presenter', 'opinion', '', 'police clearance', '', 'Title promises 7 days; no case given'),
 'PV0016': ('techno-mahin-channel', 'official', '2026-11', 'passport', '', 'Portal screen'),
 'PV0017': ('techno-mahin-channel', 'official', '2026-11', 'passport', '', 'Reads the portal warning'),
 'PV0018': ('techno-mahin-channel', 'heard', '2026-11-02', 'passport brokers', '', 'News told with no source in a scripted voice-over; numbers not used'),
 'PV0019': ('techno-mahin-channel', 'heard', '', 'passport', '', ''),
 'PV0020': ('farabi-bhai-presenter', 'own', '2026-06', 'passport', '', 'His own Dhaka application offered dates'),
 'PV0021': ('farabi-bhai-presenter', 'heard', '', 'passport', '', 'General line'),
 'PV0022': ('farabi-bhai-presenter', 'official', '2026-06', 'passport correction', '', 'Portal screen'),
 'PV0023': ('farabi-bhai-presenter', 'heard', '', 'passport correction', '', 'Backed by official PV0054'),
 'PV0024': ('farabi-bhai-presenter', 'official', '2026-06', 'passport correction', '', 'Form shown on screen'),
 'PV0025': ('farabi-bhai-presenter', 'heard', '', 'passport correction', '', '"অনেক সময় চেয়ে বসে থাকে": general'),
 'PV0026': ('farabi-bhai-presenter', 'heard', '', 'passport correction', '', ''),
 'PV0028': ('travel-industry-bd-presenter', 'official', '2026-03', 'gulf medical', '', 'Wafid payment screen'),
 'PV0029': ('travel-industry-bd-presenter', 'official', '2026-03', 'gulf medical', '', 'Wafid form'),
 'PV0030': ('travel-industry-bd-presenter', 'heard', '2026-03', 'gulf medical', '', 'Fee from a seller; official ceiling D0160'),
 'PV0031': ('travel-industry-bd-presenter', 'heard', '', 'gulf medical', '', 'Wafid says up to 26 days (D0097)'),
 'PV0032': ('probash24-medical-spokesman', 'own', '2026-11', 'malaysia medical', '', ''),
 'PV0033': ('probash24-medical-spokesman', 'own', '2026-11', 'malaysia medical', '', ''),
 'PV0034': ('probash24-medical-spokesman', 'own', '2026-11', 'malaysia medical', '', ''),
 'PV0035': ('ttc-training-teacher', 'heard', '', 'malaysia medical', '', 'Rule told with no source'),
 'PV0041': ('bokhtiar-tech-presenter', 'official', '2026-11', 'police clearance', '', 'Portal screen'),
 'PV0042': ('farabi-bhai-presenter', 'official', '2026-06', 'passport', '', 'Portal screen'),
 'PV0043': ('farabi-bhai-presenter', 'official', '2026-06', 'passport', '', 'Portal screen'),
 'PV0044': ('farabi-bhai-presenter', 'official', '2026-06', 'passport', '', 'Portal warning on screen'),
 'PV0045': ('techno-mahin-channel', 'heard', '', 'passport', '', ''),
 'PV0052': ('ttc-training-teacher', 'opinion', '', 'medical', '', 'Advice'),
 'PV0057': ('techno-mahin-channel', 'official', '2026-11', 'passport', '', 'Reads the portal warning'),
 'PV0058': ('farabi-bhai-presenter', 'heard', '', 'passport correction', '', 'Says it is in "their rules"; cites none'),
 'SC0001': ('dhakapost-chattogram-man', 'own', '2020-01-01 per the article (second try); first try before that', 'airport contract', 'dep-contract-paid', 'Almost certainly Borhan (pseudonym) of the Dhaka Post article; D0084 (Tk 45,000 more after the offload) is the same person'),
 'SC0002': ('dhakapost-chattogram-man', 'own', '2020-01-01 per the article', 'airport contract', '', 'Video says Tk 1.2 lakh plus Tk 5,000; the article (D0084, same person) says Tk 45,000 more after the offload, so 1.2 lakh may be his total'),
 'SC0003': ('police-hq-2021', 'official', '2021-02', 'airport contract', '', ''),
 'SC0004': ('akter-hossain-uae', 'heard', '2020-10', 'airport contract', '', 'People asking him report what agencies told them'),
 'SC0005': ('pinoy-bangla-vlogger', 'opinion', '', 'airport contract', '', 'General; no longer cited, replaced by VX0016'),
 'SC0006': ('pinoy-bangla-vlogger', 'heard', 'before 2023-10', 'airport contract', '', 'Messages from two people'),
 'SC0007': ('pinoy-bangla-vlogger', 'heard', 'before 2023-10', 'airport contract', '', 'A man he knows, still in Bangladesh: told, not seen'),
 'SC0008': ('pinoy-bangla-vlogger', 'opinion', '', 'airport contract', '', 'No source'),
 'SC0009': ('jamuna-ring-member-2022', 'own', 'before 2022-07', 'airport contract', '', 'His ring\'s rate; garbled "ঘণ্টা" probably "contract"'),
 'SC0010': ('dhaka-db-2022', 'official', '2022-07', 'airport contract', '', ''),
 'SC0011': ('trust-network-owner', 'own', '2026-07', 'airport contract', '', 'About his own firm'),
 'SC0012': ('channel24-2026', 'saw', 'about 2026-06', 'airport contract', '', ''),
 'SC0013': ('dhakapost-30k-man', 'own', 'about 2021-01 ("এই গত মাসে" in a Feb 2021 video)', 'airport contract', 'dep-contract-paid', 'Jalal in the Dhaka Post article (VX0018), left from Shah Amanat airport for Dubai'),
 'SC0014': ('dhakapost-chattogram-man', 'own', '2020-01-01 per the article', 'airport contract', '', ''),
 'SC0015': ('channel24-2026', 'saw', '2026', 'airport contract', '', ''),
 'SC0016': ('madaripur-man', 'own', 'about 2026-06', 'airport contract', '', ''),
 'SC0017': ('madaripur-family', 'own', 'about 2026-06', 'airport contract', '', ''),
 'VX0001': ('ttc-training-teacher', 'opinion', '', 'medical', '', ''),
 'VX0002': ('travel-industry-bd-presenter', 'opinion', '', 'seller', '', 'Seller evidence'),
 'VX0003': ('rtv-serbia', 'saw', '2026', 'fake clearance', '', ''),
 'VX0004': ('rtv-serbia', 'saw', '2026', 'fake clearance', '', 'Voice-over on Abhijit\'s case; he speaks of his family'),
 'VX0005': ('rtv-serbia', 'saw', '2026', 'fake clearance', '', ''),
 'VX0006': ('rtv-serbia', 'saw', '2026-09', 'fake clearance', '', ''),
 'VX0007': ('rtv-serbia-second', 'own', '2026', 'fake clearance', '', ''),
 'VX0008': ('bmet-officer', 'official', '2026-09', 'fake clearance', '', ''),
 'VX0009': ('akter-hossain-uae', 'opinion', '', 'seller', '', 'Seller evidence'),
 'VX0010': ('dhakapost-30k-man', 'own', 'about 2021-01', 'airport contract', '', ''),
 'VX0011': ('dhakapost-offload-man', 'own', '2020-12-04', 'airport contract', 'dep-contract-paid', 'Mohammad Sayeed of the article; offloaded 6 Nov 2020, flew 4 Dec 2020 on Emirates after a "high level contact"; same man as D0085'),
 'VX0012': ('channel24-2026', 'saw', '2026', 'airport contract', '', ''),
 'VX0013': ('channel24-2026', 'saw', '2026-07', 'airport contract', '', ''),
 'VX0014': ('channel24-2026', 'saw', 'about 2026-06', 'airport contract', '', ''),
 'VX0015': ('madaripur-man', 'own', 'about 2026-06', 'airport contract', '', ''),
 'VX0016': ('pinoy-bangla-vlogger', 'heard', 'before 2023-10', 'airport contract', '', ''),
 'VX0017': ('dhaka-db-2022', 'official', '2022-07', 'airport contract', '', 'Voice-over of the arrest'),
}
# The Chattogram man is counted through SC0001 (he paid for a contract). Claims added from transcripts, not cited in the doc:
T = [
 ('1RHj06yySvA', 'dhakapost-2021', 'heard', '2021-02', 'airport contract', '', 'Voice-over: travellers say only those who pay immigration police through a broker can go on a tourist visa; the contract has become compulsory', 'প্রবাসীরা বলছেন, এয়ারপোর্ট কন্ট্রাক্ট বর্তমানে বাধ্যতামূলক হয়ে গেছে।', '2:24'),
 ('1RHj06yySvA', 'dhakapost-travel-agent', 'opinion', '2021-02', 'airport contract', '', 'A travel agency official, phoned by Dhaka Post as a would-be traveller, says he has a contact with the police and will refund within a week if the traveller comes back', 'এই পুলিশের সাথে তো আমার কন্টাক্ট আছেই', '4:44'),
 ('1RHj06yySvA', 'dhakapost-chattogram-man', 'own', '2020-01-01 per the article', 'airport contract', '', 'With the Tk 80,000 contract he was asked many questions about his family; with the second, none', 'বাট যখন 1 লাখ মুছে টাকা দিয়ে কন্টাক্ট করছে তখন কিছুই জিজ্ঞেস করে নাই।', '4:11'),
 ('ol-LvZTehQ8', 'pinoy-bangla-vlogger', 'heard', 'before 2023-10', 'airport contract', '', 'A man who reached the Philippines two days earlier says a woman immigration officer tore his ticket; he lifted the offload by paying SB, airport staff and police', 'এক মহিলা ইমিগ্রেশন অফিসার তার টিকিট ছিড়া ফালাইছে', '2:23'),
 ('ol-LvZTehQ8', 'pinoy-bangla-vlogger', 'opinion', '', 'airport contract', '', 'Some days 50 or 60 or more new tourists are turned back', 'এক এক সম 50 টা 60 টা আরো অনেক বেশি লোকের এখান থেকে ফিরাই দিচ্ছে।', '2:49'),
 ('YOcc8uZZGqk', 'jamuna-ring-member-2022', 'opinion', '', 'airport contract', '', 'Nothing gets done without a contract; on a visit visa to any country nobody gets through without one: "the rule of Dhaka airport"', 'কন্টাক্ট ছাড়া কোনো কাজ হয় না।', '1:33'),
 ('YOcc8uZZGqk', 'jamuna-ring-member-2022', 'own', 'before 2022-07', 'airport contract', '', 'Italy airport was Tk 3.5 lakh', 'আর ইতালি এয়ারপোর্টে ছিল সাড়ে তিন লাখ টাকা', '1:19'),
 ('CIGzhx2jkbc', 'akter-hossain-uae', 'opinion', '', 'airport contract', '', 'Asks officials and ministers to stop the harassment; tells people to write on social media', 'প্লিজ আপনারা আর হয়রানি করেন না', '2:46'),
 ('S_4whseK3AA', 'probash24-medical-spokesman', 'own', '2026-11', 'malaysia medical', '', 'Missing limbs or fingers or a broken bone found at the physical test means unfit', 'কারো আঙুল না থাকে, হাত না থাকে, পা না থাকে বা কোনো হাড় ভাঙা থাকে', '0:37'),
 ('S_4whseK3AA', 'probash24-medical-spokesman', 'opinion', '2026-11', 'malaysia medical', '', 'Agencies spread rumours such as drinking coconut water; doctors say no such thing', 'ডাবের পানি খেতে ডক্টররা বলছেন না', '1:33'),
 ('HGAfXQKP4t4', 'farabi-bhai-presenter', 'heard', '', 'passport correction', '', 'A student also needs a certificate from school or university, a government employee an NOC', 'আপনি সরকারি চাকরিজীবী হইলে আপনি পাসপোর্ট করতেছেন বা কারেকশন করতেছেন এনওসি লাগবে', '13:13'),
 ('LDkTkdBsLAg', 'ttc-training-teacher', 'opinion', '2026-11', 'process', '', 'Pay only after checking the visa online; contact them and they will check it', 'কেউ যদি না পারেন, তাহলে আমাদের সাথে যোগাযোগ করবেন।', '8:12'),
 ('_49LtfahuMg', 'channel24-2026', 'saw', '2026-07', 'airport contract', '', 'Voice-over: travel agencies are directly tied to trafficking in the name of airport contract', 'এয়ারপোর্ট কন্ট্রাক্টর নামের সরাসরি মানব পাচারের সাথে যুক্ত বিভিন্ন ট্রাভেল এজেন্সি', '0:10'),
]
VID = {}
for n, s in S.items():
    if n.startswith('yt-'):
        VID[n] = s
cols = 'claim_id,video,channel,date,source,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,second,note,seller_evidence,counts'.split(',')
out = []
def vinfo(saved):
    name = saved.split(';')[0].rsplit('.', 1)[0]
    s = VID.get(name, {})
    h = open(G + 'sources/' + name + '.md', encoding='utf-8').read()[:800]
    m = re.search(r'watch\?v=([\w-]{11})', h)
    return (m.group(1) if m else name[3:]), s.get('publisher', '').replace(' (YouTube)', ''), s.get('page_date', '')
n = 0
for fid, f in F.items():
    if not f['saved_file'].startswith('yt-'): continue
    person, kind, when, topic, counts, note2 = C[fid]
    who, gain, sev, note = P[person]
    vid, ch, dt = vinfo(f['saved_file'])
    n += 1
    out.append(dict(claim_id='dep%03d' % n, video=vid, channel=ch, date=dt, source='fact ' + fid, person=person, who=who, kind=kind,
                    gain=gain, when=when, road='departure', job='', topic=topic, repeats='', doubt='', claim=f['claim'], quote=f['quote'],
                    second=sec(f['url']), note='; '.join(x for x in (note, note2) if x), seller_evidence=sev, counts=counts))
for vid, person, kind, when, topic, counts, claim, quote, second in T:
    who, gain, sev, note = P[person]
    s = VID['yt-' + vid]
    nz = lambda x: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', x).replace('\u200c', '').replace('\u200d', ''))
    assert nz(quote) in nz(open(G + 'sources/yt-' + vid + '.md', encoding='utf-8').read()), quote
    n += 1
    out.append(dict(claim_id='dep%03d' % n, video=vid, channel=s['publisher'].replace(' (YouTube)', ''), date=s['page_date'], source='transcript',
                    person=person, who=who, kind=kind, gain=gain, when=when, road='departure', job='', topic=topic, repeats='', doubt='',
                    claim=claim, quote=quote, second=second, note=note, seller_evidence=sev, counts=counts))
with open('passes/2026-12-20-video-method/departure/claims.csv', 'w', encoding='utf-8', newline='') as fh:
    w = csv.DictWriter(fh, fieldnames=cols); w.writeheader(); w.writerows(out)
from collections import Counter
print(len(out), Counter(r['kind'] for r in out), Counter(r['gain'] for r in out))
