"""Build claims.csv for the Italy guide from claims-draft.csv (20 December 2026, video method).

Kinds, people and gains were set by hand after reading each transcript around the cited second
(see README.md). New rows IT0244 on are the facts brought in as WV0001-WV0040.
Run from this folder: python3 make_claims.py
"""
import csv, os

HERE = os.path.dirname(os.path.abspath(__file__))
COLS = "claim_id,video,channel,date,time_s,source,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,note,seller_evidence,counts".split(",")

# video -> (person, who, gain, seller_evidence, road, note)
V = {
 "0QqJMoCe2PI": ("lawyer-blsp", "Advocate Mohammad Zakir Hussain, lawyer on the Bangladesh Legal Support Program channel, telling of his client", "views", "", "irregular (third country)", "No paid offer found in the transcript; the dalal-scams table marks him sells."),
 "1OacEceT6g8": ("pbe-rome-presenter", "Presenter of Probashi Bangla Express, Rome; no worker speaks", "views", "", "selling", ""),
 "1gd0BwwlxQg": ("sb-vineyard-worker", "Bangladeshi vineyard worker in Italy, 1.5 years there, from Madaripur (said on camera)", "none", "", "farm work", "The scene looks rehearsed and a commenter says it is a team (findings.md); not counted."),
 "3ISl3j_WOOU": ("crosspoint-adviser", "Guest adviser on Cross Point, a Bangladeshi channel in Italy", "views", "", "permit", ""),
 "5VjyVAA3AEI": ("gosettly", "GoSettly, an English-language channel on moving to Italy", "views", "", "nulla osta check", ""),
 "5Xjgj6ZdiqM": ("wonder-it", "Wonder IT (Wonderland IT Consultancy), a firm in Bangladesh", "sells", "0:00 \"ইতালি ওয়ার্ক ভিসা, ফ্যামিলি ভিসা, ট্যুরিস্ট ভিসা, স্টুডেন্ট ভিসা ছাড়াও আমরা ডকুমেন্ট লিগালাইজেশন এবং রেজিস্ট্রেশন প্রসেস করে থাকি। ইতালি সংক্রান্ত যেকোনো সার্ভিস যোগাযোগ করতে পারেন আমাদের প্রতিষ্ঠানের।\"", "work visa", ""),
 "6OC2C3kU7rA": ("mrshifat-presenter", "MrShifat, YouTube presenter in Europe", "views", "", "training scheme", "Person id from other-destinations/claims.csv."),
 "6S9yEFhMGyg": ("amiopari", "Amiopari, a Bangla information site in Italy", "views", "", "permit", "Promotes a 'premium series' and a private Facebook group with ready-made files; no price or paid offer seen, so not 'sells'."),
 "8ZVKjNJMlpU": ("abir-raihan", "Abir Raihan, video maker in Italy", "views", "", "sponsor visa", ""),
 "9DK5PgX79dQ": ("skr-europe-shakib", "Shakib, video maker in Milan (Skr Europe); not a welder himself", "views", "", "welding", ""),
 "F6x8LDSLM6U": ("naim-khan-milan", "Naim Khan, Bangladeshi worker and video maker in Milan (Creation of Naim Khan)", "views", "", "farm visa", "Captions only; sound came out blank."),
 "ILZKfY7_TWA": ("owh-red-islam", "Red Islam, restaurant worker in Italy who runs Online World History", "views", "", "sponsor visa", "Same man as JjiYfyMN7D8 (findings.md)."),
 "IhGwcmdLsJo": ("shariful-zone", "The Bangladeshi in Italy who runs ST Shariful Zone and books Questura appointments for others", "none", "", "asylum permit", "No paid offer of his own seen."),
 "JjiYfyMN7D8": ("owh-red-islam", "Red Islam, restaurant worker in Italy who runs Online World History; his first months, years ago (euro at Tk 95-99)", "views", "", "restaurant", "Transcript has no timestamps after 0:00."),
 "KkHu1Tt-eIY": ("nazmul-rana", "Nazmul Rana, factory worker in Italy who makes videos (Nazim Rana)", "views", "", "restaurant/factory", "Gives general figures; his own pay is not given."),
 "MEWWbrx5QU0": ("simu-italy", "Simu, Bangladeshi woman in Italy with her husband and son (Bangladeshi Italian Vlogger Simu)", "views", "", "family/work", ""),
 "NCRD7qSlO_g": ("oliur360", "The man who runs Oliur360, which offers CVs and application help", "sells", "14:46 \"সিবি তৈরি করেন বা অ্যাপ্লিকেশনের সহযোগিতা নেন আমাদের whatsapp এ যোগাযোগ করবেন\"; also: \"আমরা যদি নলেজটা ইস্যু হয় তাহলে আমরা আপনাকে একদম ভিসা পর্যন্ত সহযোগিতা আপনাকে করতে পারবো\"", "work visa", ""),
 "NWZ8v69PA7k": ("travels-tech-bd", "Travels Tech BD, a Bangladeshi video maker on Italian visas", "views", "", "nulla osta check", ""),
 "PDmhyy-4TtE": ("nilphamari-journalist", "Journalist who investigated the Nilphamari fake-visa ring (Channel 24)", "none", "", "scam", "Person id from dalal-scams/claims.csv."),
 "Q7aWJDsdxcc": ("italianinfo-libya-route-man", "Man in Italy who came by Dubai, Libya, Algeria and Tunisia (Italian Info 2.0)", "views", "", "irregular (Libya/Tunisia)", "Held back in the jobs study (reads like instructions); not in the guide's sources, not cited. Person id from other-destinations."),
 "QgEaD0svyTI": ("global-bhasha-school", "Global Bhasha School, a language school's channel", "views", "", "nulla osta check", "No course offer seen in this video."),
 "QpriZEGUFlE": ("shoeb-restaurant", "Shoeb, restaurant worker in Italy, interviewed by Nadim Uddin Vlog's", "none", "", "restaurant", ""),
 "UMlZCZKAj5I": ("travels-tech-bd", "Travels Tech BD, a Bangladeshi video maker on Italian visas", "views", "", "nulla osta check", ""),
 "WVYxVUi0Vp4": ("swapan-brahmanbaria-croatia-2023", "Swapan, from Brahmanbaria, flew to Croatia late 2023 and reached Rome in January 2024 (Voice Bangla)", "none", "", "irregular (Croatia)", "Person id from other-destinations/claims.csv."),
 "YOcc8uZZGqk": ("jamuna-forger-2022", "An arrested member of a fake-visa ring, filmed by Jamuna TV", "none", "", "scam", "Not the police officer (dhaka-db-2022) of the same video."),
 "d5l_BAKuC18": ("robin-ali-rome", "Robin Ali, video maker in Rome; pitches the tourist visa as a way into Italy at '99%'", "views", "", "tourist visa", "No paid offer seen; nothing used in the guide."),
 "e71RpeQJ6dE": ("rasel-madaripur-libya", "Rasel, 21, from Madaripur; left Bangladesh 2020, reached Sicily through Libya late 2021 (Mizan Lifestyle)", "none", "", "irregular (Libya)", ""),
 "hXo6tcmYJ5Q": ("italy-family", "Family of Rana Sikder, 15 years in Italy: him and his child (ATN Bangla News)", "none", "", "family visa", "Person id from dalal-scams/claims.csv, which files the whole family under one id."),
 "i4CXkc-P0o0": ("sumon-homna-2023", "Man who went to Rome on a farm visa in 2023 and died there; told by DBC News and his family", "none", "", "farm visa", "Reporter's narration of the family's account."),
 "jrKnZdvTXkc": ("naim-khan-milan", "Naim Khan, Bangladeshi worker and video maker in Milan (Creation of Naim Khan); came on a work visa in 2022", "views", "", "work visa", ""),
 "kNDSKPawZPI": ("amir-bike64", "Amir, Bangladeshi who seems to live in Saudi Arabia; paid brokers to file for a nulla osta three or four times (Amir Bike64)", "views", "", "sponsor/farm visa", "Praises some agencies under the video (findings.md); no offer of his own."),
 "pveusfQu69A": ("stranieri-ditalia", "Stranieri d'Italia, an Italian news site on immigration", "views", "", "click day", ""),
 "rNiargshMFQ": ("nazmul-great", "Nazmul The Great, YouTuber advertising the agency Travel Next BD", "sells", "0:00 \"কোন এজেন্সির মাধ্যমে যাবেন? ... এজেন্সির ফুল অ্যাড্রেস আপনাকে দিয়ে দিবো ... এজেন্সির যতো ফোন নাম্বার, যতো অ্যাড্রেস সবকিছু দিয়ে দিবো\"", "work visa", "Same man is 'nazmul-presenter' in other-destinations: alias needed."),
 "rshguXu4D8E": ("stranieri-ditalia", "Stranieri d'Italia, an Italian news site on immigration", "views", "", "permit", ""),
 "s2vl5h0RxcY": ("s2vl-protester-sylhet-2023", "Man who filed for an Italian visa in Sylhet on 24 August 2023, at a protest in September 2024 (KAZI KAWSAR)", "none", "", "work visa", "Poor sound."),
 "szc2ojywJHQ": ("pbe-rome-presenter", "Presenter of Probashi Bangla Express, Rome; no worker speaks", "views", "", "restaurant", "Viewers doubt him (videos.csv)."),
 "v964UPkTh9c": ("v964-protester-2025", "Man protesting outside the Italian Embassy, Dhaka, July 2025, with a 2023-24 file (Probashe Banglar Jibon)", "none", "", "work visa", "Several voices at once; the 'we' is a group's."),
 "wzKWqfpScbk": ("ashraful-lalon", "Ashraful Islam Lalon, a Bangladeshi in Italy (Ashraful Islam Lalon Italy)", "views", "", "nulla osta check", ""),
 "z8cxm-SltZo": ("sk-libya-madaripur", "Man from Madaripur who reached Italy by boat through Libya about autumn 2023; in Italy 1.5 years when filmed (Sk's World)", "none", "", "irregular (Libya)", "Some numbers in his telling don't agree with each other."),
}

# fact rows: claim_id -> kind (draft notes keep note_kind unless overridden below)
KIND = {
 "IT0004": "opinion", "IT0008": "own", "IT0009": "own", "IT0010": "own", "IT0011": "own", "IT0015": "own", "IT0016": "own", "IT0017": "own",
 "IT0020": "opinion", "IT0021": "opinion", "IT0022": "opinion", "IT0023": "opinion", "IT0024": "opinion", "IT0025": "opinion",
 "IT0026": "opinion", "IT0027": "opinion", "IT0028": "official", "IT0029": "opinion", "IT0030": "opinion", "IT0031": "opinion", "IT0032": "opinion",
 "IT0035": "opinion", "IT0039": "heard", "IT0042": "heard", "IT0044": "heard", "IT0049": "heard", "IT0050": "opinion",
 "IT0056": "opinion", "IT0059": "opinion", "IT0062": "heard", "IT0063": "official", "IT0065": "official", "IT0066": "official", "IT0068": "own",
 "IT0070": "official", "IT0071": "official", "IT0072": "official", "IT0073": "official", "IT0075": "official", "IT0076": "own",
 "IT0083": "heard", "IT0085": "heard", "IT0086": "heard", "IT0087": "heard", "IT0094": "opinion", "IT0104": "opinion",
 "IT0108": "opinion", "IT0109": "official", "IT0110": "official", "IT0118": "opinion", "IT0119": "opinion", "IT0121": "official",
 "IT0126": "heard", "IT0128": "heard", "IT0129": "heard", "IT0134": "official", "IT0135": "opinion", "IT0137": "opinion", "IT0143": "own",
 "IT0148": "own", "IT0151": "own", "IT0153": "heard", "IT0160": "heard", "IT0161": "heard", "IT0162": "heard", "IT0163": "heard", "IT0164": "own",
 "IT0165": "official", "IT0170": "opinion", "IT0174": "opinion", "IT0175": "opinion", "IT0177": "opinion", "IT0178": "opinion",
 "IT0179": "heard", "IT0181": "own", "IT0185": "own", "IT0190": "official", "IT0191": "official", "IT0192": "official", "IT0194": "official",
 "IT0199": "official", "IT0200": "official", "IT0201": "official", "IT0202": "official", "IT0203": "opinion", "IT0204": "official",
 "IT0207": "heard", "IT0208": "heard", "IT0209": "heard", "IT0215": "own", "IT0217": "opinion", "IT0221": "official", "IT0222": "official", "IT0223": "official",
 "IT0235": "opinion", "IT0243": "own",
 # notes re-read
 "IT0019": "own", "IT0124": "opinion", "IT0167": "own", "IT0169": "official", "IT0237": "own",
}
PERSON = {  # rows whose speaker is not the video's default person
 "IT0011": "sb-vineyard-overseer", "IT0012": "sb-vineyard-overseer",
 "IT0132": "nadim-uddin", "IT0133": "nadim-uddin",
 "IT0164": "dbc-sumon-sister", "IT0167": "dbc-sumon-sister", "IT0168": "dbc-sumon-father",
 "IT0165": "embassy-rome-secretary", "IT0169": "embassy-rome-secretary",
}
WHO = {
 "sb-vineyard-overseer": "Afghan overseer at the same vineyard; asks job-seekers to comment",
 "nadim-uddin": "Nadim Uddin, worker in Italy who runs Nadim Uddin Vlog's",
 "dbc-sumon-sister": "Sister of the man who died in Rome (DBC News)",
 "dbc-sumon-father": "Father of the man who died in Rome (DBC News)",
 "embassy-rome-secretary": "Asif Anam Siddiqui, secretary at the Bangladesh Embassy in Rome (DBC News)",
}
GAIN = {"sb-vineyard-overseer": "contact"}
SELLER = {"sb-vineyard-overseer": "3:40 \"জিসকো কাম চাহিয়ে, কমেন্ট মে লিখিয়ে\" (asks job-seekers to write in the comments; no paid offer)"}
WHEN = {
 "IT0008": "2025", "IT0009": "2025", "IT0010": "2025", "IT0015": "2025", "IT0016": "about 2023", "IT0017": "2025",
 "IT0039": "2023", "IT0042": "2023", "IT0076": "years before 2026 (euro at Tk 95-99)", "IT0143": "2024",
 "IT0148": "2020-2021", "IT0151": "2020-2021", "IT0160": "2023", "IT0161": "2023", "IT0162": "2023", "IT0163": "2023-2024", "IT0164": "January 2024",
 "IT0181": "before September 2026", "IT0185": "before September 2026", "IT0215": "2023-2025", "IT0243": "about 2023",
 "IT0176": "2022", "IT0206": "August 2023 to September 2024", "IT0216": "2023-2025",
}
DOUBT = {
 "IT0011": "Mixed Hindi and Italian; 'পাঁচ হিরো' may not mean EUR 5.",
 "IT0083": "General figures, not his own pay.", "IT0087": "He calls it the 2023 legal minimum; Italy sets pay by sector contracts (CCNL).",
 "IT0128": "General figure, not his own pay.", "IT0062": "He says 'rupees'; the currency is not clear.",
 "IT0179": "The sound model broke at 10:00; the farm-visa figure is from captions.",
}
COUNTS = {
 "IT0076": "it-own", "IT0143": "it-own", "IT0096": "it-own", "IT0176": "it-own;it-workvisa", "IT0185": "it-own",
 "IT0151": "it-own;it-irregular", "IT0243": "it-own;it-irregular", "IT0216": "it-own", "IT0206": "it-own",
}

# new rows for facts brought in (WV), each own unless noted
NEW = [
 # (video, time_s, fact, kind, claim, quote, counts, person override)
 ("JjiYfyMN7D8", 0, "WV0001", "own", "His first kitchen job came through a man he met after arriving, who took him into his own restaurant", "সে আমাকে একটা রেস্টুরেন্টের মধ্যে চাকরি দেয়। যে রেস্টুরেন্টে সে চাকরি করে।", "", None),
 ("JjiYfyMN7D8", 0, "WV0002", "own", "Told eight hours, the kitchen job ran to 10 or 11", "শুরুতে আপনার বলছিল যে কাজ হবে আপনার আট ঘন্টা। কিন্তু ভাই কাজ হয় দেখি 10 ঘন্টা, 11 ঘন্টা হয়ে যায়", "", None),
 ("JjiYfyMN7D8", 0, "WV0003", "own", "Starting kitchen pay EUR 950 a month", "তা আমার বেতন ছিল আপনার 950 ইউরো", "it-sums", None),
 ("JjiYfyMN7D8", 0, "WV0004", "own", "A euro was Tk 95-99 then", "1 টাকার পরিমাণ ছিল ওই সময় আপনার 98 টাকা বাংলাদেশি, 99 টাকা, 98 টাকা, 95, 96 এমন ছিল", "", None),
 ("JjiYfyMN7D8", 0, "WV0005", "own", "Left over low pay; about a year in the next job", "ওইখানে বেতন খুবই কম ছিল।", "", None),
 ("QpriZEGUFlE", 493, "WV0006", "own", "With no work, he left his CV at five restaurants", "যখন আমার কাজ ছিল না না, তখন আমি পাঁচটা রেস্টুরেন্টে দুমান্দা দিছিলাম", "it-own", None),
 ("QpriZEGUFlE", 497, "WV0007", "own", "A pizza restaurant called him; in restaurants since", "পাঁচটার মধ্যে আমাকে একটা রেস্টুরেন্ট থেকে ডাকাইছে, পিজ্জার রেস্টুরেন্টে", "", None),
 ("QpriZEGUFlE", 373, "WV0008", "heard", "Helping at a market stall (bancarella) pays EUR 50 a day in cash and takes people without papers", "সেখানে যদি আপনারা করেন দিন শেষে ৫০ ইউরো করে পাবেন", "", None),
 ("WVYxVUi0Vp4", 24, "WV0009", "own", "Flew direct to Croatia, then came on to Italy by an irregular road", "ক্রোয়েশিয়া আমি ডাইরেক্ট ফ্লাইট দিয়ে আসছি। তারপরে ক্রোয়েশিয়া থেকে আমি বাইপথে ইতালিতে আসছি।", "it-own;it-irregular", None),
 ("WVYxVUi0Vp4", 51, "WV0010", "own", "Getting to Croatia cost him about Tk 13 lakh, paid to brokers", "ক্রোয়েশিয়া আসতে আমার প্রায় ১৩ লাখ টাকার মতো খরচ গেছে", "it-sums", None),
 ("WVYxVUi0Vp4", 152, "WV0011", "own", "Queued at the police station from 1-3 at night to lodge his papers", "রাত্রে দুইটা তিনটা একটা বাজেও পুলিশ স্টেশন গিয়া দাঁড়াইয়া থাকতে হয়", "", None),
 ("WVYxVUi0Vp4", 167, "WV0012", "saw", "Of 50 or 100 waiting, five are taken", "১০০ জন ৫০ জন দাঁড়া করায় নেয় ৫ জন", "", None),
 ("WVYxVUi0Vp4", 188, "WV0013", "own", "He went five days", "আমি পাঁচ দিন গেছি", "", None),
 ("WVYxVUi0Vp4", 200, "WV0014", "own", "A lawyer for his case cost over Tk 2 lakh", "আমার প্রায় দুই লাখ টাকার উপরে খরচ গেছে আপনার এই যে উকিল ধইরা আমি কেস মারতে", "", None),
 ("WVYxVUi0Vp4", 263, "WV0015", "own", "Money from his sister's husband, brothers, sisters and his own", "এই টাকাটা আমার বোন জামাই দিছে। ভাই বোন স্বজন দিছে আমারেও কিছু আছিল", "", None),
 ("WVYxVUi0Vp4", 288, "WV0016", "own", "Not yet able to send money home (May 2024)", "না না সে অবস্থা এখনো হয় নাই", "", None),
 ("MEWWbrx5QU0", 351, "WV0017", "own", "Worked restaurant shifts before her child was born", "তখন তো আমার ছেলেমেয়ে ছিল না, আমি একা ছিলাম, করেছি", "it-own", None),
 ("MEWWbrx5QU0", 357, "WV0018", "own", "Part-time morning job of 3-4 hours once the child was at school", "সকালে সকাল সকাল মানে পার্ট টাইম একটা জব করতাম", "", None),
 ("MEWWbrx5QU0", 246, "WV0019", "own", "No parents-in-law or relatives to leave a sick child with", "আমার শ্বশুর-শাশুড়ি নাই। আমার কোনো আত্মীয় নাই", "", None),
 ("kNDSKPawZPI", 182, "WV0020", "own", "Brokers' pitch: a file sent within ten seconds of 9:00 gets the nulla osta; his receipt was a duplicate", "নয়টাতে দশ সেকেন্ডের ভিতরে নাকি ফাইল জমা হলে আপনার নড়সতা তার উইঠা যাই", "", None),
 ("kNDSKPawZPI", 245, "WV0021", "own", "Brokers take Tk 1-2 lakh and say six months to a year", "ছয় মাসের বা এক বছরের টাইম লাগতে পারে", "", None),
 ("kNDSKPawZPI", 277, "WV0022", "own", "Brokers promise to deduct costs and return the rest", "এই টাকাটা কেটে আপনাকে বাকি টাকা দেওয়া হবে", "", None),
 ("e71RpeQJ6dE", 1726, "WV0023", "own", "Left Bangladesh in 2020", "২০ সালে বিশ সালে বের হইছি", "it-own;it-irregular", None),
 ("e71RpeQJ6dE", 462, "WV0024", "own", "Bangladesh to Libya cost about Tk 5 lakh", "বাংলাদেশ থেকে লিভিয়া পর্যন্ত আসলে প্রায় পাঁচ লাখ টাকা খরচ", "", None),
 ("e71RpeQJ6dE", 1601, "WV0025", "own", "Five days on the German rescue ship", "বড় শিপে তোলার পরে আর কি ওইখান থেকে ওইখানে সাগরে ওই শিপের মাঝে পাঁচ দিন ছিলাম", "", None),
 ("e71RpeQJ6dE", 1617, "WV0026", "own", "A month's quarantine at Ragusa", "কোয়ারেন্টাইনে রাখছিল একমাস", "", None),
 ("z8cxm-SltZo", 1800, "WV0027", "own", "The broker promised the boat within a week", "তোরে এক সপ্তাহের ভিতরে গেম দেবো", "", None),
 ("z8cxm-SltZo", 1800, "WV0028", "opinion", "Boats leave two, three or four months late", "দুই তিন মাস, চার মাস দেরি হয়", "", None),
 ("z8cxm-SltZo", 1800, "WV0029", "own", "One toilet for 180 people in the second house", "একটা টয়লেট, 180 জন মানুষ", "", None),
 ("z8cxm-SltZo", 1800, "WV0030", "saw", "27 or 28 men too sick were sent back", "এদের আবার রিটার্নে ফেরত নিয়ে গেলো", "", None),
 ("z8cxm-SltZo", 1800, "WV0031", "own", "52 people in his boat", "আমাদের বোর্ডে উঠলো হলো 52 জন", "", None),
 ("z8cxm-SltZo", 1800, "WV0032", "own", "In Italy about a year and a half when filmed", "আমি তো দেড় বছর ধইরা আসছি", "", None),
 ("s2vl5h0RxcY", 76, "WV0033", "own", "Filed in Sylhet on 24 August 2023", "এই ভাইটা জমা ছিল আগস্টের ২৪ তারিখ ২০২৩", "", None),
 ("s2vl5h0RxcY", 160, "WV0034", "own", "Passport not at home for a year (September 2024)", "এক বছর হচ্ছে আমার পাসপোর্ট আমার বাসায় নাই", "it-own", None),
 ("hXo6tcmYJ5Q", 5, "WV0035", "own", "After a year and a half without the family visa, he paid a broker Tk 5 lakh", "আমার দালালে আমার পাঁচ লাখ টাকা নিছে", "it-own", None),
 ("hXo6tcmYJ5Q", 5, "WV0036", "own", "The family applied on 13 July 2024", "2024 সালে 13 জুলাই জুলাই আমরা এম্বাসিতে ভিসার জন্য এপ্লাই করি", "", None),
 ("hXo6tcmYJ5Q", 5, "WV0037", "own", "On 6 January 2026 the broker pulled the passports from the mother's hand", "ও টান দিয়া আমার আম্মুর হাতে থেকে পাসপোর্টগুলা নিয়ে নেয়", "", None),
 ("hXo6tcmYJ5Q", 5, "WV0038", "own", "On 26 July immigration stopped the family: three people had already gone on those visas", "ইমিগ্রেশন কর্তৃপক্ষ আমার ফ্যামিলিকে আটকে দিয়েছে", "", None),
 ("jrKnZdvTXkc", 419, "WV0039", "own", "His own visa in 2022: papers in on a Wednesday, message Thursday afternoon", "আমি বুধবার দিন কাগজ জমা দেই, বৃহস্পতিবারে বিকেলে আমাকে মেসেজ আসে", "", None),
 ("hXo6tcmYJ5Q", 5, "WV0041", "own", "31 January: the airport phoned the mother; two people had tried to fly on her and her son's passports and were held", "আপনার আর আপনার ছেলের পাসপোর্ট দিয়া তো দুইজন লোক যাওয়া চেষ্টা করছে আমরা ওদেরকে আটক করছি", "", None),
 ("hXo6tcmYJ5Q", 5, "WV0042", "own", "The father came home within a day and had the broker caught; Gulshan police seized the passports", "আমার বাবা একদিনের মধ্যে দেশে আইসা ওরে ধরায়া দিছে আমার পাসপোর্ট গুলশান থানা থেকে জব্দ করলো", "", None),
 ("hXo6tcmYJ5Q", 5, "WV0043", "own", "A court returned the passports", "আমি আবার কোটে আবেদন করলাম আমার পাসপোর্টের জন্য", "", None),
 ("hXo6tcmYJ5Q", 5, "WV0044", "own", "26 July: the officer saw 'handover to police' in two passports and insisted they had travelled", "হ্যান্ডওভার টু পুলিশ লেখা ছিল", "", None),
 ("jrKnZdvTXkc", 413, "WV0045", "opinion", "He also credits a very active intermediary", "আমার যে মাধ্যম দিয়ে আবেদন করছে, সেই মাধ্যম খুবই একটিভ ছিল", "", None),
 ("i4CXkc-P0o0", 0, "WV0046", "heard", "Reporter: he went on a farm visa through a Noakhali broker", "নোয়াখালীর এক দালালের মাধ্যমে সাত মাস আগে কৃষি ভিসায় ইতালি পাড়ি জমান", "", None),
 ("jrKnZdvTXkc", 411, "WV0040", "opinion", "He puts it down to a very active employer", "আমার মালিক কিন্তু খুবই একটিভ ছিল", "", None),
]
NEW_WHEN = {"WV0041": "31 January 2026", "WV0044": "26 July 2026", "WV0001": "years before 2026", "WV0003": "years before 2026", "WV0009": "late 2023 to January 2024", "WV0010": "late 2023",
            "WV0011": "2024", "WV0013": "2024", "WV0014": "2024", "WV0016": "May 2024", "WV0020": "before September 2026",
            "WV0023": "2020", "WV0025": "late 2021", "WV0026": "late 2021", "WV0033": "24 August 2023", "WV0034": "September 2024",
            "WV0035": "2026", "WV0036": "13 July 2024", "WV0037": "6 January 2026", "WV0038": "26 July 2026", "WV0039": "2022"}


def header(path):
    """Channel and date from a transcript's header, for draft rows that lack them."""
    root = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
    ch = dt = ""
    for line in open(os.path.join(root, path), encoding="utf-8"):
        if line.startswith("- channel:"):
            ch = line.split(":", 1)[1].strip()
        elif line.startswith("- published:"):
            d = line.split(":", 1)[1].strip()
            dt = f"{d[:4]}-{d[4:6]}-{d[6:8]}" if len(d) == 8 else d
        elif line.startswith("## "):
            break
    return ch, dt


def main():
    draft = list(csv.DictReader(open(os.path.join(HERE, "claims-draft.csv"), encoding="utf-8")))
    meta = {}
    out = []
    for r in draft:
        v = V[r["video"]]
        cid = r["claim_id"]
        ch, dt = r["channel"], r["date"]
        if not ch:
            ch, dt = header(r["transcript"])
            r["channel"], r["date"] = ch, dt
        meta.setdefault(r["video"], (ch, dt))
        person = PERSON.get(cid, v[0])
        kind = KIND.get(cid) or r["note_kind"] or "opinion"
        gain = GAIN.get(person, v[2])
        if r["video"] == "IhGwcmdLsJo" and kind == "official":
            note = "Shows the official booking screen."
        else:
            note = v[5]
        out.append({
            "claim_id": cid, "video": r["video"], "channel": r["channel"], "date": r["date"], "time_s": r["time_s"],
            "source": r["source"], "person": person, "who": WHO.get(person, v[1]), "kind": kind, "gain": gain,
            "when": WHEN.get(cid, r["note_when"]), "road": v[4], "job": r["job"], "topic": r["topic"], "repeats": r["repeats"],
            "doubt": DOUBT.get(cid, r["note_doubt"]), "claim": r["claim"], "quote": r["quote"], "note": note,
            "seller_evidence": SELLER.get(person, v[3]), "counts": COUNTS.get(cid, ""),
        })
    n = len(draft)
    for video, t, fid, kind, claim, quote, counts, pers in NEW:
        v = V[video]
        n += 1
        ch, dt = meta.get(video, ("", ""))
        doubt = "May be a second protester; all voices are tagged A." if fid == "WV0034" else ""
        out.append({
            "claim_id": f"IT{n:04d}", "video": video, "channel": ch, "date": dt, "time_s": t, "source": f"fact {fid}",
            "person": pers or v[0], "who": v[1], "kind": kind, "gain": v[2], "when": NEW_WHEN.get(fid, ""), "road": v[4],
            "job": "", "topic": "", "repeats": "", "doubt": doubt, "claim": claim, "quote": quote,
            "note": "Brought into the guide in this pass." + (" " + v[5] if v[5] else ""), "seller_evidence": v[3], "counts": counts,
        })
    for r in out:
        if r["counts"] and r["kind"] not in ("own", "saw"):
            raise SystemExit(f"{r['claim_id']}: tagged {r['kind']}")
    with open(os.path.join(HERE, "claims.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COLS)
        w.writeheader()
        w.writerows(out)
    print(len(out), "rows")


if __name__ == "__main__":
    main()
