"""Build claims.csv for the Greece guide from claims-draft.csv, with each row sorted by hand after reading the
transcript about a minute either side of time_s (20 December 2026). No paid API. Run from the repo root."""
import csv, os

HERE = os.path.dirname(os.path.abspath(__file__))
COLS = "claim_id,video,channel,date,time_s,source,person,who,kind,gain,when,road,job,topic,repeats,doubt,claim,quote,note,seller_evidence,counts".split(",")

# who strings
RAJ = "Man from Rajbari on a strawberry crew at Manolada, two years in Greece (filmed by Hasan Bro, 2025)"
BHA = "Man from Bhanga, Faridpur, on the same strawberry crew, nearly three years in Greece with no card, seven years in Saudi Arabia before"
CREW = "A man on the same Manolada strawberry crew who gives the shift and pay; the clip doesn't show whether he is the Rajbari or the Bhanga man"
HBRO = "Hasan Bro, the man who runs the Hasan Bro channel, a worker in Athens from Moulvibazar who makes videos"
HIE = "Hasan, a Bangladeshi farm worker in Greece who makes videos (Hasan In Europe)"
MONIR = "Monir, a garment worker in Athens from Barishal (filmed by Hasan In Europe, March 2026)"
UNCL = "One of the men in the Athens garment talk on Hasan In Europe; the voices can't be told apart"
SHIFAT = "The man who runs MrShifat, a video maker who gives no case of his own and doesn't say where he lives"
GOLP = "Golpatwari, who runs We Are Bangladeshi; passes on what people write to him"
ATH = "Narrator of a 2020 documentary by Bangladeshis in Athens (ATHENSBD24); no worker speaks"
DESHI = "The man who runs Deshi Bhai On Fire / Deshi Bhai On Blue Fire, who works abroad and passes on an unnamed agency's terms"
DBC = "DBC News report narration, March 2026"
DBCM = "Bangladeshi men in Greece on valid visas who found no employer (DBC News, March 2026); unnamed, counted as one"
MARZ = "Marzia Sultana, first labour secretary, Bangladesh Embassy in Athens"
PA = "Prothom Alo news report, November 2026"
AMB = "Nahida Rahman Sumon, Bangladesh ambassador in Greece (to Prothom Alo)"
JAM = "Jamuna TV news report, October 2026"
JAMO = "An official interviewed by Jamuna TV (speaker C), October 2026"
ASIA = "Asia Adventure Pvt Ltd, a travel agency in Bangladesh that sells Indian double-entry visas and Greek visa file handling"
ASIA_EV = ("Speech, 0:21: 'যারা আমাদের মাধ্যমে ডাবল এন্ট্রি ভিসা করেছেন'; 3:13: 'এই সুযোগটি এই কাজটি আমাদের কাছে রয়েছে তাই যারা দিতে চান "
           "তারা কিন্তু সরাসরি আমাদের সাথে যোগাযোগ করতে পারবেন'; description lists an information desk and an air-ticket number (seller-signs.csv, portals-europe)")
BAPPY = "The man who films Bappy Eu Vlog, in Greece; sells hope, no own case"
JABED = "Jabed, a hotel worker in Greece (filmed by Bappy Eu Vlog, January 2026)"
HABIB = "Sheikh Habib, now a food-delivery rider in Lisbon, who crossed from Turkey into Greece"
SHAHIN = "Shahin, presenter of Probashi Shahin, in Greece, July 2025"
MANAF = "Presenter of Learn with Manaf; pay figures with no source, never shown working in Greece"
BBTV = "BB TV news report, June 2026, citing Greek media"
ITISHA = "Itisha, presenter of INTESHAR IHRAM VLOGS, reading figures from a Google search"

HELD = "Video held back from the guide's sources (route, misuse of a visa, or unchecked figures); classified, not used."

# id: (person, who, kind, gain, when, road, job, topic, note, seller_evidence, counts)
S = {
 "GR0001": ("hb-rajbari-strawberry", RAJ, "own", "none", "at filming, by Nov 2025", "farm, papers not said", "strawberry picker", "pay", "Filmed at work beside the crew and the foreman's people; praise is likely. His foreman is from Sylhet (3:32).", "", "gr-own"),
 "GR0002": ("hb-bhanga-strawberry", BHA, "own", "none", "at filming, by Nov 2025", "farm, no papers", "strawberry picker", "pay", "Answer to a leading question from the vlogger.", "", ""),
 "GR0003": ("hb-bhanga-strawberry", BHA, "own", "none", "about 2023 to 2025", "farm, no papers", "strawberry picker", "papers", "4:32-4:37: nearly three years, no card because the government stopped it; 6:46: can't go home for three years.", "", "gr-own"),
 "GR0004": ("hb-bhanga-strawberry", BHA, "opinion", "none", "", "farm, no papers", "strawberry picker", "life", "", "", ""),
 "GR0005": ("hb-bhanga-strawberry", BHA, "own", "none", "at filming, by Nov 2025", "farm, no papers", "strawberry picker", "foreman", "Foreman named Sabbaz (9:54).", "", ""),
 "GR0006": ("hb-crew-speaker", CREW, "own", "none", "at filming, by Nov 2025", "farm, papers not said", "strawberry picker", "hours", "Speaker not shown; may be one of the two men above, so not tagged in gr-own.", "", ""),
 "GR0007": ("hb-crew-speaker", CREW, "own", "none", "at filming, by Nov 2025", "farm, papers not said", "strawberry picker", "pay", "Says 'taka' meaning euros. 'আমাদের' = his crew's pay, his own included.", "", "gr-farm-pay"),
 "GR0017": ("prothom-alo-report", PA, "heard", "none", "2026", "boat, detention", "", "detention", "Nine Bangladeshis in detention centres told the reporter; 'কারো কারো অভিযোগ' (some complain).", "", ""),
 "GR0018": ("prothom-alo-report", PA, "official", "none", "January to September 2026", "boat", "", "numbers", "UNHCR figure read in the report; the report also says over 8,000 are held on the islands (title says 6,000).", "", ""),
 "GR0019": ("prothom-alo-report", PA, "heard", "none", "2026", "boat", "", "price", "", "", ""),
 "GR0020": ("prothom-alo-report", PA, "heard", "none", "2026", "boat", "", "crossing", "", "", ""),
 "GR0021": ("prothom-alo-report", PA, "heard", "none", "", "farm visa", "", "numbers", "", "", ""),
 "GR0022": ("prothom-alo-report", PA, "heard", "none", "two years to Nov 2026", "farm visa", "", "numbers", "", "", ""),
 "GR0023": ("ambassador-nahida-rahman-sumon", AMB, "official", "none", "Nov 2026", "asylum", "", "asylum", "Ambassador's statement, reported in the narration.", "", ""),
 "GR0024": ("prothom-alo-report", PA, "heard", "none", "January to September 2026", "asylum", "", "asylum", "Figure given in the narration right after the ambassador; source not shown.", "", ""),
 "GR0025": ("ambassador-nahida-rahman-sumon", AMB, "official", "none", "Nov 2026", "boat, embassy", "", "embassy", "", "", ""),
 "GR0026": ("prothom-alo-report", PA, "heard", "none", "Nov 2026", "return", "", "return", "", "", ""),
 "GR0027": ("probashi-shahin", SHAHIN, "heard", "views", "2025", "no papers", "", "law", HELD, "", ""),
 "GR0028": ("probashi-shahin", SHAHIN, "opinion", "views", "2025", "no papers", "", "law", HELD + " Wrong on flights home: flights in January 2024 and December 2026 (guide facts).", "", ""),
 "GR0029": ("dbc-report", DBC, "heard", "none", "by March 2026", "farm visa", "", "fake employer", "Report narration.", "", ""),
 "GR0030": ("dbc-report", DBC, "heard", "none", "", "farm visa", "", "law", "Narration states a rule; not used for the rule.", "", ""),
 "GR0031": ("dbc-report", DBC, "heard", "none", "", "farm visa", "", "advice", "Narration; the men's advice to check employer and contract is reported, not filmed.", "", ""),
 "GR0032": ("dbc-report", DBC, "heard", "none", "by March 2026", "farm visa", "", "moving on", "", "", ""),
 "GR0033": ("dbc-report", DBC, "heard", "none", "", "farm visa", "", "price", "", "", ""),
 "GR0034": ("dbc-report", DBC, "heard", "none", "", "farm visa", "", "fake employer", "'ভুক্তভোগীদের মতে' = the men's belief.", "", ""),
 "GR0035": ("dbc-report", DBC, "heard", "none", "", "farm visa", "", "papers", "", "", ""),
 "GR0036": ("dbc-stranded-men", DBCM, "saw", "none", "by March 2026", "farm visa", "", "fake employer", "His group's own tally of people like them; not checked.", "", ""),
 "GR0037": ("dbc-stranded-men", DBCM, "own", "none", "by March 2026", "farm visa", "", "papers", "Came on a visa from Bangladesh, found no employer, visas expired.", "", "gr-own"),
 "GR0038": ("dbc-report", DBC, "heard", "none", "by March 2026", "farm visa", "", "embassy", "Our transcript says at least 30; YouTube captions say 23.", "", ""),
 "GR0039": ("marzia-sultana-embassy", MARZ, "official", "none", "March 2026", "farm visa", "", "embassy", "Speaks for the Embassy; no rule read.", "", ""),
 "GR0040": ("marzia-sultana-embassy", MARZ, "official", "none", "March 2026", "farm visa", "", "embassy", "", "", ""),
 "GR0041": ("deshi-bhai-presenter", DESHI, "opinion", "views", "", "work visa", "", "skills", HELD + " Names three agencies in the video; no paid offer of his own seen, so not 'sells'.", "", ""),
 "GR0042": ("deshi-bhai-presenter", DESHI, "opinion", "views", "", "work visa", "", "process", HELD, "", ""),
 "GR0043": ("deshi-bhai-presenter", DESHI, "opinion", "views", "", "work visa", "", "skills", HELD, "", ""),
 "GR0044": ("deshi-bhai-presenter", DESHI, "opinion", "views", "", "work visa", "", "price", HELD + " Wrong that a seasonal permit gives no residence card: the MoU permit is a residence permit (guide OG0026).", "", ""),
 "GR0045": ("deshi-bhai-presenter", DESHI, "own", "views", "", "scams", "", "fake pages", HELD, "", ""),
 "GR0046": ("hasan-in-europe", HIE, "opinion", "none", "Apr 2026", "no papers", "", "papers", "Description: 'আমার কাছ থেকে কেউ কোনো ভিসা, ওয়ার্ক পারমিট এবং কোনো দালাল বা এজেন্সির নাম্বার চাইবেন না' - offers nothing.", "", ""),
 "GR0047": ("hasan-in-europe", HIE, "opinion", "none", "Apr 2026", "no papers", "", "police", "", "", ""),
 "GR0048": ("hasan-bro", HBRO, "opinion", "views", "", "Athens", "", "business", "Says he is a worker, not only a vlogger (4:30); gives no own pay.", "", ""),
 "GR0049": ("hasan-bro", HBRO, "opinion", "views", "", "Athens", "delivery rider", "pay", "Not his own pay.", "", ""),
 "GR0050": ("hasan-bro", HBRO, "opinion", "views", "", "farm, no papers", "", "pay", "", "", ""),
 "GR0051": ("hasan-bro", HBRO, "opinion", "views", "", "islands", "hotel", "pay", "Hedges the Tk 70,000 ('হতে পারে').", "", ""),
 "GR0052": ("hasan-bro", HBRO, "opinion", "views", "", "Athens", "painter", "pay", "Boast; not his own pay.", "", ""),
 "GR0053": ("golpatwari-wab", GOLP, "heard", "views", "by Feb 2026", "farm visa", "", "price", "People who commented or messaged him; not filmed.", "", ""),
 "GR0054": ("golpatwari-wab", GOLP, "opinion", "views", "last year (2025)", "farm visa", "", "debt", "", "", ""),
 "GR0055": ("golpatwari-wab", GOLP, "opinion", "views", "", "farm visa", "", "quota", "10 and 100 are his example figures.", "", ""),
 "GR0056": ("athensbd24-narrator", ATH, "heard", "none", "2020", "farm, no papers", "strawberry picker", "Manolada", "Narration; 6,000-8,000 a season not sourced.", "", ""),
 "GR0057": ("athensbd24-narrator", ATH, "heard", "none", "2020", "farm, no papers", "strawberry picker", "foreman", "", "", ""),
 "GR0058": ("athensbd24-narrator", ATH, "saw", "none", "2020", "farm, no papers", "strawberry picker", "housing", "Huts shown on film.", "", ""),
 "GR0059": ("athensbd24-narrator", ATH, "saw", "none", "2020", "farm, no papers", "strawberry picker", "housing", "Shown on film; the warning to newcomers is his opinion.", "", ""),
 "GR0060": ("athensbd24-narrator", ATH, "heard", "none", "2020", "farm, no papers", "strawberry picker", "foreman", "Angry narration; also says a strawberry day paid EUR 20-25 (7:39).", "", ""),
 "GR0061": ("athensbd24-narrator", ATH, "heard", "none", "2020", "farm, no papers", "strawberry picker", "foreman", "From 'secret information' the makers say they got.", "", ""),
 "GR0062": ("athensbd24-narrator", ATH, "heard", "none", "2020", "farm, no papers", "strawberry picker", "foreman", "From 'secret information' the makers say they got.", "", ""),
 "GR0063": ("athensbd24-narrator", ATH, "opinion", "none", "2020", "farm, no papers", "strawberry picker", "foreman", "EUR 2 per half-hour is his estimate.", "", ""),
 "GR0064": ("athensbd24-narrator", ATH, "heard", "none", "2020", "farm, no papers", "strawberry picker", "housing", "", "", ""),
 "GR0065": ("bappy-host", BAPPY, "opinion", "views", "", "hotel", "hotel worker", "debt", "Host's warning (2:22-2:31).", "", ""),
 "GR0066": ("jabed-hotel", JABED, "heard", "none", "", "hotel", "hotel worker", "season", "General line from his own trade, not his own months; recording cut before his pay.", "", ""),
 "GR0067": ("jabed-hotel", JABED, "heard", "none", "", "hotel", "hotel worker", "jobs", "General line from his own trade.", "", ""),
 "GR0068": ("jamuna-report", JAM, "heard", "none", "2024-2025", "farm visa", "", "numbers", "", "", ""),
 "GR0069": ("jamuna-report", JAM, "heard", "none", "", "farm visa", "", "process", "", "", ""),
 "GR0070": ("jamuna-official-c", JAMO, "official", "none", "Oct 2026", "farm visa", "", "process", "An official on the hardship of the Delhi interview; no rule read.", "", ""),
 "GR0071": ("jamuna-report", JAM, "heard", "none", "", "regularisation", "", "numbers", "", "", ""),
 "GR0072": ("hasan-in-europe", HIE, "heard", "none", "2024", "farm", "farm worker", "season", "General line from his own work.", "", ""),
 "GR0073": ("hasan-in-europe", HIE, "heard", "none", "2024", "farm", "farm worker", "season", "Crop calendar from his own work, July to October included (planting Sep-Oct); says 12 months is possible under one owner with enough work.", "", ""),
 "GR0074": ("hasan-in-europe", HIE, "opinion", "none", "2024", "farm", "farm worker", "season", "", "", ""),
 "GR0075": ("learn-with-manaf", MANAF, "opinion", "views", "", "jobs", "", "pay", HELD, "", ""),
 "GR0076": ("learn-with-manaf", MANAF, "opinion", "views", "", "jobs", "", "pay", HELD, "", ""),
 "GR0077": ("learn-with-manaf", MANAF, "opinion", "views", "", "jobs", "", "pay", HELD, "", ""),
 "GR0078": ("learn-with-manaf", MANAF, "opinion", "views", "", "jobs", "", "pay", HELD, "", ""),
 "GR0079": ("learn-with-manaf", MANAF, "opinion", "views", "", "jobs", "", "pay", HELD, "", ""),
 "GR0080": ("learn-with-manaf", MANAF, "opinion", "views", "", "jobs", "", "pay", HELD, "", ""),
 "GR0081": ("bbtv-report", BBTV, "heard", "none", "June 2026", "no papers", "", "police", HELD, "", ""),
 "GR0082": ("bbtv-report", BBTV, "heard", "none", "16 months to June 2026", "asylum", "", "numbers", HELD, "", ""),
 "GR0083": ("bbtv-report", BBTV, "opinion", "none", "2026", "scams", "", "social media", HELD, "", ""),
 "GR0084": ("asia-adventure", ASIA, "own", "sells", "April to May 2026", "process", "", "appointments", "Seller's claim about its own trade.", ASIA_EV, ""),
 "GR0085": ("asia-adventure", ASIA, "own", "sells", "April to May 2026", "process", "", "appointments", "", ASIA_EV, ""),
 "GR0086": ("asia-adventure", ASIA, "own", "sells", "May 2026", "process", "", "bribe", "Calls it 'আন্ডার টেবিল মানি'.", ASIA_EV, ""),
 "GR0087": ("asia-adventure", ASIA, "own", "sells", "May 2026", "process", "", "appointments", "", ASIA_EV, ""),
 "GR0088": ("asia-adventure", ASIA, "own", "sells", "May 2026", "process", "", "bribe", "Offers the 'VIP lounge' submission itself.", ASIA_EV, ""),
 "GR0089": ("asia-adventure", ASIA, "own", "sells", "May 2026", "process", "", "appointments", "", ASIA_EV, ""),
 "GR0090": ("hasan-bro", HBRO, "opinion", "views", "Oct 2024", "papers", "", "citizenship", HELD + " Wrong in law.", "", ""),
 "GR0091": ("hasan-bro", HBRO, "opinion", "views", "Oct 2024", "family", "", "family", HELD, "", ""),
 "GR0092": ("hasan-in-europe", HIE, "heard", "none", "Mar 2026", "Athens, no papers", "garment worker", "pay", "Hasan speaking, 1:14.", "", ""),
 "GR0093": ("hasan-in-europe", HIE, "heard", "none", "Mar 2026", "Athens, no papers", "garment worker", "pay", "Hasan relays what garment workers tell him (0:24-0:37); Monir explains the same at 2:03.", "", ""),
 "GR0094": ("hie-garment-unclear", UNCL, "heard", "none", "", "boat", "", "debt", "", "", ""),
 "GR0095": ("monir-barishal-garment", MONIR, "opinion", "none", "Mar 2026", "Athens, no papers", "garment worker", "pay", "A sum worked out aloud, not a payslip; Hasan credits Monir with explaining it (2:52).", "", ""),
 "GR0096": ("hie-garment-unclear", UNCL, "heard", "none", "", "Athens, no papers", "garment worker", "trial", "", "", ""),
 "GR0097": ("hie-garment-unclear", UNCL, "opinion", "none", "", "Athens", "garment worker", "pay", "", "", ""),
 "GR0098": ("hasan-in-europe", HIE, "opinion", "none", "Mar 2026", "Athens", "garment worker", "advice", "Hasan's closing advice (3:49-4:07).", "", ""),
 "GR0099": ("hie-garment-unclear", UNCL, "own", "none", "", "Athens", "garment worker", "language", "Speaker not clear (possibly Hasan to Monir); not counted.", "", ""),
 "GR0100": ("mrshifat", SHIFAT, "heard", "views", "2026", "farm visa", "", "numbers", "Matches the clearance count; source not given.", "", ""),
 "GR0101": ("mrshifat", SHIFAT, "heard", "views", "", "farm visa", "", "law", "Also says wrongly that the permit lets you work in any country (0:59).", "", ""),
 "GR0102": ("mrshifat", SHIFAT, "heard", "views", "Nov 2026", "", "", "numbers", "", "", ""),
 "GR0103": ("mrshifat", SHIFAT, "heard", "views", "2022 to 2025", "regularisation", "", "papers", "His 'chances from time to time' is out of date since the 2025 law.", "", ""),
 "GR0104": ("mrshifat", SHIFAT, "opinion", "views", "", "farm visa", "", "agency", "", "", ""),
 "GR0105": ("mrshifat", SHIFAT, "opinion", "views", "", "farm visa", "", "permit type", "", "", ""),
 "GR0106": ("mrshifat", SHIFAT, "opinion", "views", "2026", "no papers", "", "police", "", "", ""),
 "GR0107": ("mrshifat", SHIFAT, "opinion", "views", "", "islands", "hotel", "jobs", "", "", ""),
 "GR0108": ("mrshifat", SHIFAT, "heard", "views", "", "jobs", "", "jobs", "", "", ""),
 "GR0109": ("mrshifat", SHIFAT, "heard", "views", "Nov 2026", "farm visa", "", "price", "No case of his own; whom he asked isn't said.", "", ""),
 "GR0110": ("mrshifat", SHIFAT, "opinion", "views", "", "farm visa", "", "advice", "", "", ""),
 "GR0111": ("mrshifat", SHIFAT, "heard", "views", "Nov 2026", "farm visa", "", "pay", "", "", ""),
 "GR0112": ("mrshifat", SHIFAT, "heard", "views", "Nov 2026", "farm visa", "", "pay", "Not a payslip.", "", ""),
 "GR0113": ("mrshifat", SHIFAT, "heard", "views", "Nov 2026", "farm visa", "", "housing", "Disagrees with Hasan In Europe (most farm owners give a container).", "", ""),
 "GR0114": ("deshi-bhai-presenter", DESHI, "heard", "views", "June 2026", "farm visa", "", "contract", "Passes on 'একটা প্রতিষ্ঠানের দেওয়া তথ্য' (1:51). Description flagged 'offers a visa or job; agency' in seller-signs.csv but the saved words show only page links, so not 'sells'.", "", ""),
 "GR0115": ("deshi-bhai-presenter", DESHI, "heard", "views", "June 2026", "farm visa", "", "hours", "An unnamed agency's information.", "", ""),
 "GR0116": ("deshi-bhai-presenter", DESHI, "heard", "views", "June 2026", "farm visa", "", "pay", "An unnamed agency's figures; no worker gives such pay.", "", ""),
 "GR0117": ("deshi-bhai-presenter", DESHI, "heard", "views", "", "farm visa", "", "law", "", "", ""),
 "GR0118": ("deshi-bhai-presenter", DESHI, "heard", "views", "", "farm visa", "", "papers", "", "", ""),
 "GR0119": ("deshi-bhai-presenter", DESHI, "own", "views", "", "scams", "", "fake pages", "", "", ""),
 "GR0120": ("hasan-in-europe", HIE + " (probably the same man; channel name not in the saved copy)", "opinion", "none", "Apr 2025", "process", "", "where to lodge", HELD, "", ""),
 "GR0121": ("hasan-in-europe", HIE, "heard", "none", "Apr 2025", "process", "", "Indian visa", HELD, "", ""),
 "GR0122": ("hasan-in-europe", HIE, "opinion", "none", "Apr 2025", "process", "", "Indian airport", HELD, "", ""),
 "GR0123": ("hasan-in-europe", HIE, "heard", "none", "Apr 2025", "process", "", "where to lodge", HELD, "", ""),
 "GR0124": ("itisha-inteshar", ITISHA, "heard", "views", "Aug 2024", "jobs", "", "pay", HELD, "", ""),
 "GR0125": ("itisha-inteshar", ITISHA, "opinion", "views", "", "money", "", "exchange", HELD, "", ""),
 "GR0126": ("hasan-in-europe", HIE, "heard", "none", "2024 season", "farm", "olive picker", "hours", "General hours with breaks; his own crew's hours are at 7:06-7:09 (eight hours, one hour of rest).", "", ""),
 "GR0127": ("hasan-in-europe", HIE, "heard", "none", "2024 season", "farm", "olive picker", "housing", "", "", ""),
 "GR0128": ("hasan-in-europe", HIE, "saw", "none", "2024 season", "farm", "olive picker", "housing", "", "", ""),
 "GR0129": ("hasan-in-europe", HIE, "heard", "none", "2024 season", "farm", "olive picker", "food", "", "", ""),
 "GR0130": ("hasan-in-europe", HIE, "heard", "none", "2024 season", "farm", "olive picker", "food", "Estimate for 'you'; not his own bill.", "", ""),
 "GR0131": ("hasan-in-europe", HIE, "heard", "none", "2024 season", "farm", "olive picker", "food", "", "", ""),
 "GR0132": ("hasan-in-europe", HIE, "heard", "none", "2024 season", "farm", "olive picker", "pay", "Split: the general rate here; his own pay is GR0132a.", "", ""),
 "GR0133": ("hasan-in-europe", HIE, "opinion", "none", "2024 season", "farm", "olive picker", "foreman", "His advice; the foreman's cut (60 taken, 50-55 offered) is at 5:49-6:12.", "", ""),
 "GR0134": ("hasan-in-europe", HIE, "heard", "none", "2024 season", "farm", "olive picker", "days", "", "", ""),
}
for k in ["GR0008", "GR0009", "GR0010", "GR0011", "GR0012", "GR0013", "GR0014", "GR0015", "GR0016"]:
    S[k] = ("sheikh-habib-lisbon", HABIB, "own", "views", "before reaching Greece (year not said)", "overland via Turkey", "", "crossing", HELD + " Route detail kept out of the guide.", "", "")

EXTRA = [  # split rows
 {"claim_id": "GR0132a", "video": "xxg3z0CNkE8", "channel": "Hasan In Europe", "date": "2024-11-29", "time_s": "426",
  "source": "split of GR0132", "claim": "Hasan says he and the men he works with are paid EUR 55 for an eight-hour day with one hour of rest (November 2024)",
  "quote": "তো আমরা হচ্ছে যারা করতেছি, আমরা 55 ইউরো করতেছি।"},
 {"claim_id": "GR0133a", "video": "xxg3z0CNkE8", "channel": "Hasan In Europe", "date": "2024-11-29", "time_s": "349",
  "source": "split of GR0133", "claim": "Hasan says foremen who take work from owners take EUR 60 a day per man and offer the men EUR 50 or 55 (November 2024)",
  "quote": "তারা 60 ইউরো করে নেয়।"},
 {"claim_id": "GR0095a", "video": "kmxjtvjTmXE", "channel": "Hasan In Europe", "date": "2026-03-24", "time_s": "166",
  "source": "split of GR0095", "claim": "A garment worker from Barishal says the Athens sewing shops hire by home district: a Sylheti takes Sylhetis, and nobody hires him because there is no Barishal man to take him (March 2026)",
  "quote": "আমারে কেউ কাজে নেবে না।"},
]
EXTRA_S = {
 "GR0132a": ("hasan-in-europe", HIE, "own", "none", "2024 season", "farm", "olive picker", "pay", "7:06-7:09.", "", "gr-own;gr-farm-pay"),
 "GR0133a": ("hasan-in-europe", HIE, "saw", "none", "2024 season", "farm", "olive picker", "foreman", "General mechanism from his own work; not his own foreman named.", "", ""),
 "GR0095a": ("monir-barishal-garment", MONIR, "opinion", "none", "at filming, by Mar 2026", "Athens", "garment worker", "hiring", "2:42-2:50: illustrates how newcomers are hired ('এইভাবেই লোক কাজ নেয়'), after a role-play at 0:19-0:23; Hasan says he 'explained' it (2:52) and that the man beside him works in garments (0:33). Not his own case; retagged after the check.", "", ""),
}


def main():
    rows = list(csv.DictReader(open(os.path.join(HERE, "claims-draft.csv"), encoding="utf-8")))
    out = []
    for r in rows + EXTRA:
        cid = r["claim_id"]
        p = S.get(cid) or EXTRA_S[cid]
        o = {c: r.get(c, "") for c in COLS}
        (o["person"], o["who"], o["kind"], o["gain"], o["when"], o["road"], o["job"], o["topic"],
         o["note"], o["seller_evidence"], o["counts"]) = p
        o["doubt"] = r.get("note_doubt", "") or ""
        o["repeats"] = r.get("repeats", "") or ""
        out.append(o)
    out.sort(key=lambda o: o["claim_id"])
    with open(os.path.join(HERE, "claims.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COLS)
        w.writeheader()
        w.writerows(out)
    print(len(out), "claims")


if __name__ == "__main__":
    main()
