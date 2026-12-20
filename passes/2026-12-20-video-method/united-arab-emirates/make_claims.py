import csv,re,os
ROOT='/Users/rarba/Programming/brac/bits-migration/kb-germany'
P=ROOT+'/passes/2026-12-20-video-method/united-arab-emirates/'
C=ROOT+'/countries/united-arab-emirates/'
draft=list(csv.DictReader(open(P+'claims-draft.csv',encoding='utf-8')))
facts={r['id']:r for r in csv.DictReader(open(C+'facts.csv',encoding='utf-8'))}
doc=open(C+'doc.md',encoding='utf-8').read()
cited=set(re.findall(r'\b[A-Z]{1,3}\d{4}\b',doc))
EMON_EV="[12:28]-[12:39] 'বা যদি কেউ ওরকম না থাকে পরিচিত না থাকলে আপনি আমার সাথেও যোগাযোগ করতে পারেন। আমি ডাইরেক্ট বাংলাদেশের নাম্বারটা এখানে শেয়ার করে দিতেছি' (phone number for people with no one to bring them; no price seen)"
V={ # video: person, who, gain, seller_evidence
'SCuwMCFLY_k':('aktar89-presenter','Aktar, Bangladeshi in the UAE who runs AKTAR89 and Aktar89 Official','sells',"Aktar89 Official, CIGzhx2jkbc [4:26]: 'যদি কারো আরজেন্ট কোনো হেলথ ইন্সুরেন্সের প্রয়োজন হয় ... এই নাম্বারে শুধুমাত্র হোয়াটসঅ্যাপে আপনারা হেলথ ইন্সুরেন্স লিখে মেসেজ দেবেন' (sells health insurance to visit-visa travellers, October 2020; fact VU0001)"),
'CIGzhx2jkbc':('aktar89-presenter','Aktar (Akhtar Hossain), Bangladeshi in the UAE who runs Aktar89 Official','sells',"[4:26] 'এই নাম্বারে শুধুমাত্র হোয়াটসঅ্যাপে আপনারা হেলথ ইন্সুরেন্স লিখে মেসেজ দেবেন'"),
'v_kKlGj0ILU':('arif-rupnagar','Arif, Bangladeshi video maker in the UAE (ARIF RUPNAGAR)','views',''),
'u0yatgEJnBM':('abdul-hakim-typing-dubai','Abdul Hakim, Bangladeshi at a typing agency in Dubai','sells',"[2:48]-[3:03] 'আর যদি আপনি আমাদের মাধ্যমে আসেন ... আমাদের মাধ্যমে আসলেও আমরা, একইভাবেই ২৩০ দিরহাম রাখব'; [3:14] 'আমাদের সাথে যদি যোগাযোগ করেন'"),
'7NWLoX1Ob2k':('absar-by-edit-presenter','Bangladeshi presenter of Absar By Edit','views',''),
'jPKuktnpzlU':('arrange-job-presenter','Hindi-speaking man in Abu Dhabi (Arrange Job)','views',''),
'DMtq7INadL0':('crazy-vlogs-india-worker','Indian worker in Dubai who resigned in October 2026 (Crazy Vlogs India)','views',''),
'uDNc4uDM12w':('dxb-info-presenter','Hindi-Urdu speaking man in Dubai (DXB info)','views',''),
'65iRemT_gYk':('daily-news-dubai-presenter','Mohammad Zaheer Akhtar, Urdu-Hindi presenter of Daily News Dubai','sells',"NQ3K6TxJ3UY [2:50]-[3:21] 'Yeh main ne apne staff ka number share kar diya hai ... Free mein nahi hoga, paise lagte hain ... Uski fees hum charge karte hain 320 se 350 ke darmiyan mein' (fact VU0003)"),
'NQ3K6TxJ3UY':('daily-news-dubai-presenter','Mohammad Zaheer Akhtar, Urdu-Hindi presenter of Daily News Dubai','sells',"[2:50]-[3:21] 'Yeh main ne apne staff ka number share kar diya hai ... Free mein nahi hoga, paise lagte hain ... Uski fees hum charge karte hain 320 se 350 ke darmiyan mein'"),
'qKyvuJxKcGw':('daily-news-dubai-presenter','Mohammad Zaheer Akhtar, presenter of Daily News Dubai','sells',"NQ3K6TxJ3UY [3:21] 'Uski fees hum charge karte hain 320 se 350 ke darmiyan mein' (same channel)"),
'ho3M4kMRrCM':('dubai-sky-seller','Abu Bakar Siddique, who runs Dubai Sky','sells',"[0:20] 'हम इंशाअल्लाह गारंटी के साथ आपकी लेबर एब्सकॉन्डिंग रिमूव करके देंगे'; [0:33] 'आप मेरे WhatsApp नंबर पर मैसेज कर सकते हैं'"),
'fKGlt5jugQM':('ekhon-tv-masud-alam','Masud Alam, Ekhon TV reporter','none',''),
'eEAf2PSaqY4':('emon-uae','Emon UAE, YouTuber in Dubai who gives a phone number in Bangladesh','contact',EMON_EV),
'xTK2YlmWG18':('emon-uae','Emon UAE, YouTuber in Dubai','views',''),
'yT-d-S9ATYk':('arshad-khan-full-time-help','Arshad Khan, Indian who applies for UAE visas for others (Full time help)','none',"[1:31]-[1:37] 'humne kuch kareeb 20 visa apply kiya tha Dubai ke liye' (he applies visas for others; no offer to viewers seen)"),
'5WNlrmuZ4s8':('jaasbin-dubai-guard','Jaasbin Gu Rong, Hindi-speaking security guard in Dubai','views',''),
'yY6kDuI0KZA':('mbd-bangla-visa-typist','Bangladeshi in the UAE who handles visa applications (M BD Bangla Vlog)','views',''),
'bcb7xAWDSl8':('morad-dubai-rider','Morad, Bangladeshi food-delivery rider in Dubai (MD MORAD Vlogs)','views',''),
'a_rdq-eNmag':('mark-explains-presenter','English explainer channel Mark Explains','views',''),
'933V2XDFPys':('mashum-billah-dubai','Mashum Billah, Bangladeshi with a small business (tailoring) in Dubai','views',''),
's6RBwgCK-KU':('mashum-billah-dubai','Mashum Billah, Bangladeshi with a small business (tailoring) in Dubai','views',''),
'oVLGywczJyk':('robiul-hasan-uae','Mr. Robiul Hasan, Bangladeshi worker in the UAE','views',''),
'B_Tmtijmd7Q':('shakib-dubai-rider','Shakib, delivery rider in Dubai (Nurul Absar Vlog)','views',''),
'2hj-j5qTX3Q':('nextstep-dubai-presenter','Presenter of NextStep International, in Dubai','contact',"[7:35] 'আর যদি আরো কিছু জানার থাকে, তাহলে আমাকে মেসেজ দিবেন বা কমেন্ট করবেন কমেন্ট বক্সে' (invites messages; no paid offer seen)"),
'4fn207FX2eM':('oumar-malik-presenter','Oumar Malik, Indian helper channel on money transfers','views',''),
'uBlleaRYTaI':('shakil-parents-ltd','Shakil, Bangladeshi in the UAE on a high-profession visa (PARENTS Ltd)','views',''),
'yHl-OjKgYZU':('rashed-uae','Mohammad Rashedul Islam, Bangladeshi in Abu Dhabi and Dubai (RASHED UAE)','views',''),
'buBkkQEMC_0':('rohul-amin-uae','Ruhul Amin, Bangladeshi video maker in Dubai (RK ROHUL AMIN UAE)','views',''),
'2tG22xJwGhQ':('rana-carpenter-dubai-2023','Rana, Bangladeshi carpenter and video maker in Dubai (Rana vlogs & tips)','views',''),
'_rcc89JOwcY':('suman-nepali-guard-uae','Suman Shrestha, Nepali security guard at a school in the UAE','views',''),
'VSf7-_4_Roc':('sumon-from-dubai-presenter','Sumon, Bangladeshi presenter in Dubai (Sumon From Dubai)','views',''),
'_vpNvyI8O70':('zerolife-presenter','Bangladeshi in Dubai (Zerolife 0.0yt)','views',''),
'vCuKTECYj14':('dharmendra-labourer-dubai-2026','Dharmendra Maurya, Indian labourer at Noor al Sahara, Dubai (gulf labor life)','views',''),
'sXEs1W_j5Cs':('probash-somadan-guard','Bangladeshi security guard in Dubai (probash somadan)','views',''),
'xFX-Rmz42fA':('sohel-khan-vlogs-presenter','Bangladeshi in the UAE who runs sohel khan vlogs','views',''),
'u9yCwGAGr_s':('bhromonpoth-narrator','Narrator of the Bhromonpoth channel','views',''),
}
# fact: kind, when, counts, topic, note
F={
'YT0057':('heard','2019','','visit visa',''),
'YT0011':('own','2026','uae-own','renewal',''),
'YT0012':('own','2026','','renewal',''),
'YT0013':('own','2026','uae-refused','renewal','Worker refused renewal at stamping'),
'YT0014':('heard','2024-2026','','renewal','Arif summarises what the worker told him'),
'YT0015':('heard','2026','','renewal','Arif summarises'),
'YT0016':('own','2026','uae-own;uae-renewed','renewal','Second worker, renewed'),
'YT0017':('heard','2026','','renewal','Colleagues at his company; not seen by us'),
'GV0025':('opinion','','','leaving','procedure he sells'),
'GV0026':('opinion','','','leaving',''),
'GV0027':('opinion','','','leaving',''),
'GV0028':('opinion','','','leaving',''),
'GV0045':('opinion','','','leaving',''),
'GV0048':('opinion','','','leaving',''),
'GV0001':('official','','','visa check','shows the ICP page on screen'),
'GV0002':('official','','','visa check','shows the ICP page on screen'),
'GV0003':('heard','2026','','visa cancelled on leave','people from his village'),
'GV0018':('opinion','','','complaint','explains the phone complaint'),
'GV0019':('own','2026','','complaint','the upload limit message appeared on his screen'),
'GV0020':('opinion','','','complaint',''),
'GV0042':('own','2026','uae-own','complaint',''),
'GV0043':('own','2026','','complaint',''),
'GV0044':('opinion','','','complaint',''),
'GV0021':('opinion','','','complaint',''),
'GV0022':('opinion','','','complaint',''),
'GV0023':('opinion','','','complaint',''),
'GV0024':('opinion','','','complaint',''),
'GV0014':('official','2024','','work permit check','shows MOHRE status screen, example from 2024'),
'GV0015':('opinion','','','work permit check',''),
'GV0034':('opinion','','','travel ban',''),
'GV0033':('opinion','','','travel ban',''),
'GV0035':('own','','','scam','his own offer'),
'GV0036':('own','','','scam','his own terms'),
'WK0011':('heard','','','guard pay','general line, not his own pay'),
'WK0012':('heard','','','guard pay',''),
'WK0013':('heard','','','guard',''),
'WK0023':('heard','','','guard',''),
'WK0024':('heard','','','guard',''),
'GV0007':('official','','','work permit check','shows the QR scan opening the MOHRE offer'),
'GV0008':('opinion','','','work permit check',''),
'GV0009':('own','2026','uae-own','scam','visas he applied for'),
'GV0010':('opinion','','','scam',''),
'GV0049':('own','2026','','scam',''),
'WK0008':('own','2024','uae-own;uae-pay-own','guard pay',''),
'WK0009':('own','2024','','guard pay',''),
'WK0010':('saw','2024','','guard pay','other guards in his rooms'),
'YT0001':('own','2026','uae-own','status','what his own visa-typing system shows'),
'YT0002':('own','2026','','status',''),
'YT0003':('opinion','','','status',''),
'YT0026':('own','2025','uae-own','rider',''),
'YT0027':('opinion','','','rider pay','general line for a new rider'),
'YT0029':('own','2025','','rider',''),
'GV0011':('official','','','complaint','reads the MOHRE screen'),
'GV0012':('official','','','complaint','reads the MOHRE screen'),
'GV0013':('official','','','complaint','reads the MOHRE screen'),
'YT0040':('heard','2024','','cleaner pay','told to Mashum by the cleaner'),
'YT0041':('heard','2024','','cleaner pay',''),
'YT0042':('heard','2024','','cleaner pay',''),
'YT0061':('heard','2024','','cleaner pay',''),
'YT0025':('heard','2026','','transfers',''),
'GV0016':('official','2025','','fines','screen of a fine calculator (private copy of the MOHRE list)'),
'GV0017':('own','2025','uae-own','fines','his own card'),
'WK0019':('heard','','','rider costs','jobs guide also files this as heard'),
'WK0020':('heard','','','rider costs',''),
'WK0026':('heard','','','rider costs',''),
'WK0028':('heard','','','rider pay',''),
'WK0017':('heard','','','rider costs',''),
'WK0018':('heard','','','rider costs',''),
'WK0025':('heard','','','rider costs',''),
'WK0029':('heard','','','rider pay',''),
'GV0037':('official','','','money','app screen'),
'GV0038':('official','2026','','money','Taptap Send site on screen'),
'GV0039':('heard','2026','','money',''),
'YT0018':('heard','','','manager visas','general line'),
'YT0019':('opinion','','','manager visas',''),
'YT0020':('saw','2026','uae-refused','renewal','he shows the refusal sent to his friend'),
'YT0021':('saw','2026','','renewal','he shows the message'),
'YT0067':('own','','uae-own;uae-renewed','renewal','his own renewal; year not said'),
'YT0036':('opinion','','','cleaner pay',''),
'YT0037':('opinion','','','cleaner pay',''),
'YT0030':('opinion','2023','','rider costs',''),
'YT0031':('opinion','2023','','rider costs',''),
'YT0033':('opinion','2023','','rider costs',''),
'YT0069':('opinion','2023','','rider costs',''),
'YT0070':('opinion','2023','','rider costs',''),
'YT0053':('heard','2024','','free visa',''),
'YT0054':('heard','2024','','free visa',''),
'WK0004':('own','2026','uae-own;uae-pay-own','guard pay',''),
'WK0005':('own','2026','','guard pay',''),
'WK0006':('own','2026','','guard pay',''),
'WK0007':('own','2026','','guard pay',''),
'YT0043':('opinion','','','labourer pay','general line, no own pay'),
'YT0005':('opinion','2026','','renewal','general line'),
'YT0006':('saw','2026','uae-refused','renewal','a man with him (আমার সাথেই একজনের)'),
'YT0007':('saw','2026','','renewal',''),
'WK0001':('own','2026','','labourer pay',''),
'WK0002':('own','2026','uae-own;uae-pay-own','labourer pay',''),
'WK0003':('own','2026','','labourer pay',''),
'WK0022':('opinion','','','labourer pay','his general line on what most get'),
'YT0044':('opinion','','','guard pay','general line, not his own pay'),
'YT0046':('own','2025','uae-own','guard hours',''),
'YT0047':('own','2025','','guard hours',''),
'YT0009':('saw','2026','uae-refused','renewal','an employee of the shop he stands in, his namesake; not on camera'),
'YT0010':('opinion','2026','','renewal','general line'),
'YT0048':('opinion','','','living costs',''),
'YT0049':('opinion','','','living costs',''),
'YT0068':('opinion','','','living costs',''),
}
PO={k:('arif-rupnagar-refused-worker','Bangladeshi worker in the UAE on a cleaner visa whose labour card said marketing manager, interviewed by Arif Rupnagar') for k in ('YT0011','YT0012','YT0013')}
PO.update({k:('arif-rupnagar-renewed-worker','Bangladeshi worker at a food company in the UAE, interviewed by Arif Rupnagar') for k in ('YT0016','YT0017')})
NOTES={'U0013','U0015','U0023','U0029','U0059','U0069','U0148','U0150','U0157','U0175','U0189','U0190','U0193','U0218','U0249','U0254','U0255','U0285','U0286','U0293','U0296','U0300','U0297','U0219','U0042','U0050'}
NOTE_FIX={ # kind fixes and person ids, counts never on notes
'U0029':('sells','own'),'U0069':('sells','own'),
}
cols='claim_id,video,channel,date,second,source,person,who,kind,gain,when,topic,claim,quote,seller_evidence,counts,note'.split(',')
out=[]
used=set()
for r in draft:
    src=r['source']; v=r['video']
    if src.startswith('fact'):
        fid=src.split()[1]
        if fid not in cited: continue
        if fid not in F: raise SystemExit('no class for '+fid)
        kind,when,counts,topic,note=F[fid]; used.add(fid)
    else:
        if r['claim_id'] not in NOTES: continue
        kind=r['kind']; when=r['when']; counts=''; topic=r['job'] or r['topic']; note='second-reading note '+src[5:]
    p,who,gain,ev=V[v]
    if src.startswith('fact') and fid in PO: p,who=PO[fid]
    if src.startswith('note'):
        who=r['who'] or who
    out.append(dict(claim_id=r['claim_id'],video=v,channel=r['channel'],date=r['date'],second=r['second'],source=src,person=p,who=who,kind=kind,gain=gain,when=when,topic=topic,claim=r['claim'],quote=r['quote'],seller_evidence=ev,counts=counts,note=note))
# new VU facts
for fid,v,sec in [('VU0001','CIGzhx2jkbc','266'),('VU0002','VSf7-_4_Roc','142'),('VU0003','NQ3K6TxJ3UY','201')]:
    f=facts[fid]; p,who,gain,ev=V[v]
    ch={'CIGzhx2jkbc':'Aktar89 Official','VSf7-_4_Roc':'Sumon From Dubai','NQ3K6TxJ3UY':'Daily News Dubai'}[v]
    dt={'CIGzhx2jkbc':'20201008','VSf7-_4_Roc':'20260315','NQ3K6TxJ3UY':'20250529'}[v]
    kind={'VU0001':'own','VU0002':'opinion','VU0003':'own'}[fid]
    out.append(dict(claim_id='U'+fid,video=v,channel=ch,date=dt,second=sec,source='fact '+fid,person=p,who=who,kind=kind,gain=gain,when={'VU0001':'2020','VU0002':'','VU0003':'2025'}[fid],topic='seller label',claim=f['claim'],quote=f['quote'],seller_evidence=ev,counts='',note='added in this pass for a seller label'))
missing=[k for k in F if k not in used]
print('rows',len(out),'unused class',missing)
yt=[k for k in cited if k in facts and facts[k]['saved_file'].startswith('yt-') and k not in used and not k.startswith('VU')]
print('cited yt facts without row',yt)
w=csv.DictWriter(open(P+'claims.csv','w',newline='',encoding='utf-8'),fieldnames=cols); w.writeheader(); w.writerows(out)
