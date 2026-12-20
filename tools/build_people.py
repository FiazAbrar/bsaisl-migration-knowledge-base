"""Build global/people.csv: what one person said about his own time abroad, one line each, with the minute it is said.
The bot's people_like_you tool reads it.

  python3 tools/build_people.py [harvest folder]   (from the root; passes/*/harvest if left out)

Reads the checked notes of the second reading, notes/*.ok.jsonl (the fields are in BRIEF.md), each video's head for its
channel and date, the checkers' flags.csv and flags-rest.csv, and same.csv: which notes from different videos say the
same thing, grouped by reading (Claude subagents, 20 Dec 2026), one group per thing. `group` is the kind of work, by JOBS below, in the names
of the jobs map (labels.csv) plus "Studying" and "Own farm or business"; jobs no line of JOBS fits are printed, so add
a line. `kind` is the note's: own, saw, heard, opinion or official. `sells` is yes when the speaker, or the video's maker, sells
visas, courses or agency services (the note's gain is "sells", a checker flagged it, or the video is a seller's), else no.
`people` and `channels`: how many separate people, and separate channels, said the same thing, this note's speaker
included (1 and 1 when nobody else did); `sellers`: how many of those people sell. A person is the channel when `who`
shares a name with it, else the name in `who` (first words, if they are a name), the channel for its presenter, narrator
or news report, else one per `who` per video: a guest may be counted with his host, never one man as two. `irregular` is
yes when it tells of something against the law there: what happened to someone, never a way to do it; so is every note from a video
held back (build_videos.py). Left out: notes flagged private."""
import collections, csv, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_videos as V
COLS = ["video", "who", "claim", "quote", "country", "job", "group", "topic", "kind", "use", "sells", "irregular", "people", "channels", "sellers", "channel", "date", "url"]
JOBS = [  # the first that fits; a kind of work of its own comes before "student" and before "worker"
    (r"deliver|courier", "Delivery by motorbike or on foot"),
    (r"\bhouse ?worker|caretaker|house ?boy|domestic|housemaid|housekeeper", "House work (cleaning, cooking, children)"),
    (r"care ?(?:worker|giver|r\b)", "Caring for old, sick or young people"), (r"nurs|doctor|health", "Doctors, nurses and health staff"),
    (r"excavator|crane|forklift", "Crane, digger and forklift operating"), (r"mechanic|vehicle repair", "Vehicle repair"),
    (r"car wash|petrol|fuel", "Car wash and fuel pump"), (r"driver", "Driving"),
    (r"garment|sewing|tailor", "Sewing and garment factories"), (r"tile|mason|plaster", "Masonry, tiling and plastering"),
    (r"scaffold|steel fix", "Steel fixing and scaffolding"), (r"\bweld", "Welding"), (r"shipyard|shipbuild", "Metal and shipyard work (not welding)"),
    (r"electrician|solar", "Electrical work"), (r"plumb|pipe", "Plumbing and pipes"), (r"carpent|furniture|door install", "Carpentry and furniture"),
    (r"paint", "Painting"), (r"\bac\b|aircon|refriger", "AC and refrigeration"), (r"construction|labourer", "Building labour"),
    (r"loader|loading", "Loading and unloading"), (r"warehouse|packing|packer", "Warehouse, packing and shelves"),
    (r"room cleaner|hotel|resort|waiter|cafe|barista|reception", "Waiter, coffee and hotel work"), (r"clean", "Cleaning"), (r"guard", "Guarding"),
    (r"herder|dairy|cattle|poultry|quail|goat", "Animals and poultry"), (r"fish", "Fishing and ships' crew"),
    (r"farm|fruit|garden|plantation|harvest", "Farming and gardening"),
    (r"restaurant owner|shop ?keeper|shop owner|business|stall owner|scrap dealer", "Own farm or business"),
    (r"cook|chef|baker", "Cooking and baking"), (r"kitchen|dishwash|restaurant", "Kitchen help (not cook)"),
    (r"shop|supermarket|mall|market|hawker|vendor|sales|retail|stall|street seller|trolley", "Shop and sales work"), (r"barber|beauty|salon", "Barber and beauty"),
    (r"laundry|iron", "Laundry and ironing"), (r"factory|production line", "Factory work"),
    (r"engineer|designer|\bit\b|programmer|professional", "Engineers, designers and computer professionals"),
    (r"office|call cent|clerk|account|computer operator", "Accounts, office and clerk work"),
    (r"student|graduate", "Studying"), (r"volunteer|teacher|school|scam cent|police", "Other"),
]
PLAIN = r"|any|not said|no job|work visa|.*trainee|technical intern|opportunity card holder|spouse|helper|odd jobs|soldier|event staff|technician|supervisor.*|.*\bworker(?: on an?\b.*)?|.*free-visa.*|mixed jobs.*"  # names no kind of work
COUNTRY = {"UAE": "United Arab Emirates", "UK": "United Kingdom", "USA": "United States", "Korea": "South Korea", "not said": ""}
SELLER = (r"\bsell(?:s|ing|er)?\b[^,;]*\b(?:visas?|courses?|permits?)|\bsends workers|works at a travel agency|"
          r"(?:owner|head|director|manager|staff|consultant|counsellor) (?:of|at) an? [^,;]*(?:agency|consultanc|coaching)|"
          r"\bvisa (?:seller|agent|consultant)|\brecruit(?:er|ing agen)")
def phones_out(t): return re.sub(r"(?<![\d.,])(?:\+|00)?[\d০-৯](?:[ -]?[\d০-৯]){9,14}(?![\d০-৯])", "[number]", t)
def kind(job):
    for pattern, name in JOBS:
        if re.search(pattern, job, re.I): return name
    return "" if re.fullmatch(PLAIN, job, re.I) else None
def flags(folder):
    out = collections.defaultdict(set)
    for name in ("flags.csv", "flags-rest.csv"):
        if os.path.exists(f"{folder}/{name}"):
            for r in V.rows(f"{folder}/{name}"): out[(r.get("pack") or r["file"]).split(".")[0], int(r["line"])].add((r["id"].strip(), r["flag"].strip()))
    return out
VOICE = r"presenter|youtuber|vlogger|narrator|channel|news|report|\btv\b|reporter|anchor"
GENERIC = r"a|an|the|one|two|some|his|her|man|men|woman|women|young|old|bangladeshi|worker|workers|presenter|narrator|counsellor|student|students|family|unnamed|speaker|interviewer|mother|father|wife|husband|son|brother|driver|returnee|migrant"
def speaker(n, channel):
    """Who said it, so one person in several videos or channels is counted once."""
    words = {w.lower() for w in re.findall(r"[A-Z][\w'-]{2,}", n["who"])} - {"bangladeshi", "youtube", "presenter", "man", "woman"}
    if channel and words & {w.lower() for w in re.findall(r"[\w'-]{3,}", channel)}: return "channel:" + channel  # the channel's own face
    name = re.match(r"(?:Mr |Mrs |Ms |Md\.? |Mohammad |Muhammad )?([A-Z][\w'-]+(?: [A-Z][\w'-]+)?)", n["who"])
    if name and not re.fullmatch(GENERIC, name[1].split()[0], re.I): return "name:" + name[1].lower()
    if channel and re.search(VOICE, n["who"], re.I): return "channel:" + channel
    return f"video:{n['id']}:{n['who'].lower()}"
def same(folder):
    """{(pack, line): group} from same.csv; its rows carry the key pack:line."""
    out = {}
    if os.path.exists(f"{folder}/same.csv"):
        for r in V.rows(f"{folder}/same.csv"):
            pack, line = r["key"].split(":"); out[pack, int(line)] = r["group"]
    return out
def main(root, folder):
    listed = V.lists(root); held = V.held(listed); made_by_seller = {r["id"] for r in listed if V.seller(r)} | set(V.SELLS)
    heads = {}
    for p in glob.glob(f"{root}/passes/*/roads/*/transcripts/*.md") + glob.glob(f"{root}/*/*/sources/yt-*.md"):
        with open(p, encoding="utf-8") as f: h = f.read(3000)
        g = lambda k: (re.search(rf"^- {k}: (.*)$", h, re.M) or [None, ""])[1].strip()
        v = re.search(r"v=([\w-]{11})", g("video"))
        if v: heads.setdefault(v[1], (g("channel"), re.sub(r"^(\d{4})(\d\d)(\d\d)$", r"\1-\2-\3", g("published"))))
    known = {r["id"]: (r["channel"].strip(), r["date"]) for r in listed}
    marks, groups, out, unknown, left = flags(folder), same(folder), [], collections.Counter(), 0
    said = collections.defaultdict(lambda: (set(), set(), set()))  # group: (speakers, channels, speakers who sell)
    for p in sorted(glob.glob(f"{folder}/notes/*.ok.jsonl")):
        for i, line in enumerate(open(p, encoding="utf-8"), 1):
            if not line.strip(): continue
            n = json.loads(line); key = (os.path.basename(p).split(".")[0], i); mine = marks.get(key, set())
            if any(v != n["id"] for v, _ in mine): sys.exit(f"flags.csv doesn't fit {p}, line {i}: the notes changed since they were flagged")
            mine = {f for _, f in mine}
            if "private" in mine: left += 1; continue
            g = kind(n["job"].strip())
            if g is None: unknown[n["job"]] += 1
            channel, date = heads.get(n["id"]) or known.get(n["id"]) or ("", "")
            country = n["country"].strip()
            sells = n["id"] in made_by_seller or "seller" in mine or n.get("gain") == "sells" or re.search(SELLER, n["who"], re.I)
            group = groups.get(key) or f"{key[0]}:{key[1]}"
            said[group][0].add(speaker(n, channel)); said[group][1].add(channel or n["id"])
            if sells: said[group][2].add(speaker(n, channel))
            out.append([n["id"], n["who"], phones_out(n["c"]), phones_out(n["q"]), COUNTRY.get(country, country), n["job"], g or "", n["topic"], n.get("kind", ""), n["use"],
                        "yes" if sells else "no", "yes" if "irregular" in mine or n["id"] in held else "", group, 0, 0, channel, date,
                        f"https://www.youtube.com/watch?v={n['id']}" + (f"&t={int(n['s'])}s" if n.get("s") is not None else "")])
    for r in out:  # the group's counts in place of its name
        speakers, channels, sellers = said[r[COLS.index("people")]]
        r[COLS.index("people")], r[COLS.index("channels")], r[COLS.index("sellers")] = len(speakers), len(channels), len(sellers)
    with open(f"{root}/global/people.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(COLS); w.writerows(out)
    count = lambda c, v: sum(r[COLS.index(c)] == v for r in out)
    many = [r for r in out if r[COLS.index("people")] > 1]
    print(len(many), "notes said by more than one person;", count("kind", "own") + count("kind", "saw"), "own or saw")
    print(len(out), "notes from", len({r[0] for r in out}), "videos;", left, "left out;", count("sells", "yes"), "from sellers;", count("irregular", "yes"), "irregular;", count("group", ""), "with no kind of work;", count("channel", ""), "with no channel")
    if unknown: print("No line in JOBS for:", dict(unknown))
if __name__ == "__main__":
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    main(root, sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob(f"{root}/passes/*/harvest"))[-1])
