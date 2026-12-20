"""Build claims.csv for the Lebanon guide from claims-draft.csv plus hand classification (20 December 2026).
Run from kb-germany: python3 passes/2026-12-20-video-method/lebanon/make_claims.py"""
import csv, os
P = 'passes/2026-12-20-video-method/lebanon/'
C = 'countries/lebanon/'
draft = {r['claim_id']: r for r in csv.DictReader(open(P + 'claims-draft.csv', encoding='utf-8'))}
facts = {r['id']: r for r in csv.DictReader(open(C + 'facts.csv', encoding='utf-8'))}
COLS = 'claim_id,video,channel,date,second,source,person,who,kind,gain,when,topic,claim,quote,seller_evidence,counts,note'.split(',')

RAFI = 'rafikings-presenter'; RAFI_W = 'Bangladeshi man who lives in Lebanon and runs the RafiKings channel'
RAFI_E = 'No offer seen. At 1:22: "আমি কাউরে ভিসা দেই না" (I give no one a visa). Video description not saved.'
MIRAJ = 'miraj-miras-official'; MIRAJ_W = 'Miraj, Bangladeshi in Lebanon who runs Miras official; came on a "free visa"'
MIRAJ_E = 'No offer seen in the saved transcripts (asks for likes and subscriptions only). Descriptions not saved.'
RANU = 'ranu-akter-lebanon'; RANU_W = 'Ranu (Rano) Akter, house worker in Lebanon 2007 to 2008, now in Mirpur, Dhaka; Probash24'
GA = 'gaatw-lebanon-returnee-2012'; GA_W = 'Woman back from house work in Lebanon, interviewed in Bangladesh in a GAATW film'
FB = 'fatema-begum-barishal'; FB_W = 'Fatema Begum of Barishal, house worker in Lebanon, Somoy TV'

# draft rows kept: claim_id -> (person, who, kind, gain, when, counts, note, fact id used in the doc if a note became a fact)
keep = {
 'L0012': ('jamuna-2022-report', "Jamuna TV's reporter in Lebanon", 'heard', 'none', '2020 to 2022', '', 'Reporter\'s average, no source given; told as Jamuna TV\'s figure', ''),
 'L0015': ('jamuna-2022-woman-hourly', 'A Bangladeshi woman worker in Lebanon, Jamuna TV (may be Ruby Akter; the cut does not show)', 'own', 'none', '2020 to 2022', '', 'Second unknown: the transcript is one block at 0:00', 'VL0014'),
 'L0018': (MIRAJ, MIRAJ_W, 'opinion', 'views', '', '', 'General line about older women; told as his view ("says Miraj")', ''),
 'L0019': (MIRAJ, MIRAJ_W, 'opinion', 'views', '', '', '', ''),
 'L0020': (MIRAJ, MIRAJ_W, 'opinion', 'views', '', '', '', ''),
 'L0021': (MIRAJ, MIRAJ_W, 'opinion', 'views', '', '', '', ''),
 'L0024': (MIRAJ, MIRAJ_W, 'opinion', 'views', '2024', '', 'Not his own pay; the lowest he expects for a newcomer', ''),
 'L0025': (MIRAJ, MIRAJ_W, 'opinion', 'views', '', '', 'General line, not his own job', ''),
 'L0026': (MIRAJ, MIRAJ_W, 'opinion', 'views', '', '', '', ''),
 'L0028': (MIRAJ, MIRAJ_W, 'opinion', 'views', '', '', 'Second unknown: one block at 0:00', 'VL0015'),
 'L0029': ('news24-2023-report', "NEWS24's report from Lebanon", 'heard', 'none', '2023', '', '', ''),
 'L0030': ('news24-2023-worker', 'A Bangladeshi worker in Lebanon in a NEWS24 report on women workers (sex not clear from the transcript)', 'own', 'none', '2023', '', 'He or she speaks of what seven or eight hours bring; may be a typical figure rather than own pay', ''),
 'L0034': (RANU, RANU_W, 'own', 'none', '2007 to 2008', 'lb-house-women', '', ''),
 'L0035': (RANU, RANU_W, 'own', 'none', '2007', '', "The reporter's words about her cost", ''),
 'L0036': (RANU, RANU_W, 'own', 'none', '2007', '', '', ''),
 'L0037': (RANU, RANU_W, 'own', 'none', '2007 to 2008', 'lb-house-women-beaten', '', ''),
 'L0038': (RANU, RANU_W, 'own', 'none', '2008', '', '', ''),
 'L0039': (RANU, RANU_W, 'own', 'none', '2007', '', '', ''),
 'L0040': (RANU, RANU_W, 'own', 'none', '2008', '', '"Bangladesh safara" = the embassy', ''),
 'L0041': (RANU, RANU_W, 'own', 'none', '2008', '', '', ''),
 'L0042': (RANU, RANU_W, 'own', 'none', '2008 to 2026', '', "The reporter's words of her claim", ''),
 'L0043': (RANU, RANU_W, 'own', 'none', '2007 to 2008', '', '', ''),
 'L0044': (RANU, RANU_W, 'own', 'none', '2008', '', '', ''),
 'L0045': (RANU, RANU_W, 'own', 'none', '2007 to 2008', 'lb-house-women-phone', '', 'VL0013'),
 'L0048': (RAFI, RAFI_W, 'heard', 'views', '2026', '', 'Prices quoted to him; also US$4,000 to 6,000 at 3:58 (VL0019)', ''),
 'L0049': (RAFI, RAFI_W, 'saw', 'views', '2026', '', 'He says he saw many (4:59), unnamed; not counted', ''),
 'L0050': (RAFI, RAFI_W, 'opinion', 'views', '', '', '', ''),
 'L0051': (RAFI, RAFI_W, 'heard', 'views', '', '', 'He calls it the highest pay by the Embassy\'s official rule ("সর্বোচ্চ"), then says some jobs pay US$500 to 550; not his own pay', ''),
 'L0052': (RAFI, RAFI_W, 'opinion', 'views', '', '', '', ''),
 'L0053': (RAFI, RAFI_W, 'opinion', 'views', '', '', 'His example figure', ''),
 'L0054': (RAFI, RAFI_W, 'opinion', 'views', '', '', '', ''),
 'L0055': (RAFI, RAFI_W, 'opinion', 'views', '', '', '', ''),
 'L0056': (RAFI, RAFI_W, 'heard', 'views', '', '', '"অনেকে বলে যে দালালাররা ফেক ভিসা দেয়" (many say): told as his word in the doc', ''),
 'L0057': (RAFI, RAFI_W, 'heard', 'views', '2026', '', 'What the Embassy told him; not used', ''),
 'L0059': (RAFI, RAFI_W, 'heard', 'views', '', '', 'Bears on the fake-visa line; not used', ''),
 'L0060': (RAFI, RAFI_W, 'opinion', 'views', '', '', 'Not used', ''),
 'L0004': ('gaatw-2012-woman-1', 'One of the Rupganj women in a GAATW montage; the speaker at 3:53 names Lebanon', 'own', 'none', 'before 2012', '', 'Not counted: the film cuts between several women, so lines cannot be tied to the one who names Lebanon. Same id as the jobs table.', ''),
 'L0007': (GA, GA_W, 'own', 'none', 'about 2011', '', 'Tk 20,000 is what she heard later at an OKUP session', 'VL0005'),
 'L0008': (GA, GA_W, 'own', 'none', 'about 2011', 'lb-house-women-phone', 'At 4:16: "আপনি ওইখান থেকে ফোন আগে করতে পেরেছিলেন? না"', 'VL0004'),
 'L0009': (GA, GA_W, 'own', 'none', 'about 2011 to 2012', '', '', 'VL0006'),
 'L0061': (FB, FB_W, 'own', 'none', 'before 2017', '', 'Not used', ''),
 'L0062': (FB, FB_W, 'own', 'none', 'before 2017', 'lb-house-women;lb-house-women-beaten', '', 'VL0008'),
 'L0063': (FB, FB_W, 'own', 'none', 'before 2017', '', 'The fall is the reporter\'s account (VL0010)', 'VL0009'),
}
rows = []
for cid, (person, who, kind, gain, when, counts, note, fid) in keep.items():
    d = draft[cid]
    src = d['source'] if not fid else d['source'] + '; fact ' + fid
    rows.append(dict(claim_id=cid, video=d['video'], channel=d['channel'], date=d['date'], second=d['second'], source=src,
                     person=person, who=who, kind=kind, gain=gain, when=when, topic=d['topic'], claim=d['claim'], quote=d['quote'],
                     seller_evidence=RAFI_E if person == RAFI else MIRAJ_E if person == MIRAJ else '', counts=counts, note=note))
# new rows for facts added in this pass that have no draft row
new = [
 ('LN01', 'VL0001', 'lOgYcTJI6qo', 'GAATW', '20120614', 84, GA, GA_W, 'own', 'none', 'about 2011', 'pay', 'lb-house-women', ''),
 ('LN02', 'VL0002', 'lOgYcTJI6qo', 'GAATW', '20120614', 102, GA, GA_W, 'own', 'none', 'about 2011', 'trouble', 'lb-house-women-beaten', 'Beaten first by the Bangladeshi who placed her, then at the madam\'s'),
 ('LN03', 'VL0003', 'lOgYcTJI6qo', 'GAATW', '20120614', 139, GA, GA_W, 'own', 'none', 'about 2011 to 2012', 'trouble', '', 'Timeline unclear: went "a year ago", yet 6 months work and 7 months jail'),
 ('LN04', 'VL0007', '30Ohuddcexw', 'SOMOY TV', '20171021', 9, FB, FB_W, 'own', 'none', 'before 2017', 'trouble', '', "Reporter's introduction of her own story"),
 ('LN05', 'VL0010', '30Ohuddcexw', 'SOMOY TV', '20171021', 30, 'somoy-2017-reporter', "Somoy TV's reporter", 'heard', 'none', 'before 2017', 'trouble', '', 'Reporter\'s account of Fatema\'s fall'),
 ('LN06', 'VL0011', '30Ohuddcexw', 'SOMOY TV', '20171021', 90, 'somoy-2017-reporter', "Somoy TV's reporter, citing an OKUP study", 'heard', 'none', 'before 2017', 'trouble', '', 'Study by OKUP; sample and years not given in the video. Same line as saudi-arabia S0580.'),
 ('LN07', 'VL0012', 'bKxpyOicYOo', 'Probash24', '20261202', 145, RANU, RANU_W, 'own', 'none', '2007', 'trouble', '', ''),
 ('LN08', 'VL0016', 'qT426v-gCsY', 'Miras official', '20240428', 0, MIRAJ, MIRAJ_W, 'own', 'views', '', 'papers', '', 'Second unknown: one block at 0:00'),
 ('LN09', 'VL0017', 'suhg8_aG6jM', 'RafiKings', '20260817', 526, RAFI, RAFI_W, 'opinion', 'views', '2026', 'pay', '', 'Not his own pay'),
 ('LN10', 'VL0018', 'suhg8_aG6jM', 'RafiKings', '20260817', 82, RAFI, RAFI_W, 'own', 'views', '2026', 'seller', '', 'Basis for gain = views'),
 ('LN11', 'VL0019', 'suhg8_aG6jM', 'RafiKings', '20260817', 238, RAFI, RAFI_W, 'heard', 'views', '2026', 'cost', '', ''),
 ('LN12', 'VL0020', 'suhg8_aG6jM', 'RafiKings', '20260817', 299, RAFI, RAFI_W, 'saw', 'views', '2026', 'cost', '', 'Unnamed newcomers; not counted'),
]
for cid, fid, vid, ch, date, sec, person, who, kind, gain, when, topic, counts, note in new:
    f = facts[fid]
    rows.append(dict(claim_id=cid, video=vid, channel=ch, date=date, second=sec, source='fact ' + fid, person=person, who=who, kind=kind,
                     gain=gain, when=when, topic=topic, claim=f['claim'], quote=f['quote'],
                     seller_evidence=RAFI_E if person == RAFI else MIRAJ_E if person == MIRAJ else '', counts=counts, note=note))
with open(P + 'claims.csv', 'w', encoding='utf-8', newline='') as fo:
    w = csv.DictWriter(fo, COLS); w.writeheader(); w.writerows(rows)
print(len(rows), 'rows')
