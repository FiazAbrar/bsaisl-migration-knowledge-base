"""Build global/people.csv: what one person said about his own time abroad, one line each, with the minute it is said.
The bot's people_like_you tool reads it.

  python3 tools/build_people.py [harvest folder]   (from the root; passes/*/harvest if left out)

Reads the checked notes of the second reading, notes/*.ok.jsonl (the fields are in BRIEF.md), each video's head for its
channel and date, and the checker's flags.csv if there is one. `group` is the kind of work, by JOBS below, in the names
of the jobs map (labels.csv) plus "Studying" and "Own farm or business"; jobs no line of JOBS fits are printed, so add
a line. `sells` is yes when the speaker, or the video's maker, sells visas, courses or agency services. `irregular` is
yes when it tells of something against the law there: what happened to someone, never a way to do it; so is every note from a video
held back (build_videos.py). Left out: notes flagged private."""
import collections, csv, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_videos as V
COLS = ["video", "who", "claim", "quote", "country", "job", "group", "topic", "use", "sells", "irregular", "channel", "date", "url"]
JOBS = [  # the first that fits; a kind of work of its own comes before "student" and before "worker"
    (r"deliver|courier", "Delivery by motorbike or on foot"),
    (r"\bhouse ?worker|caretaker|house ?boy|domestic|housemaid", "House work (cleaning, cooking, children)"),
    (r"care ?(?:worker|giver|r\b)", "Caring for old, sick or young people"), (r"nurse|doctor|health", "Doctors, nurses and health staff"),
    (r"excavator|crane|forklift", "Crane, digger and forklift operating"), (r"mechanic|vehicle repair", "Vehicle repair"),
    (r"car wash|petrol|fuel", "Car wash and fuel pump"), (r"driver", "Driving"),
    (r"garment|sewing|tailor", "Sewing and garment factories"), (r"tile|mason|plaster", "Masonry, tiling and plastering"),
    (r"scaffold|steel fix", "Steel fixing and scaffolding"), (r"\bweld", "Welding"), (r"shipyard|shipbuild", "Metal and shipyard work (not welding)"),
    (r"electrician", "Electrical work"), (r"plumb|pipe", "Plumbing and pipes"), (r"carpent|furniture|door install", "Carpentry and furniture"),
    (r"paint", "Painting"), (r"\bac\b|refriger", "AC and refrigeration"), (r"construction|labourer", "Building labour"),
    (r"loader|loading", "Loading and unloading"), (r"warehouse|packing", "Warehouse, packing and shelves"),
    (r"room cleaner|hotel|resort|waiter|cafe", "Waiter, coffee and hotel work"), (r"clean", "Cleaning"), (r"guard", "Guarding"),
    (r"herder|dairy|cattle|poultry|quail|goat", "Animals and poultry"), (r"fish", "Fishing and ships' crew"),
    (r"farm|fruit|garden|plantation|harvest", "Farming and gardening"),
    (r"restaurant owner|shop ?keeper|shop owner|business", "Own farm or business"),
    (r"cook|chef|baker", "Cooking and baking"), (r"kitchen|dishwash|restaurant", "Kitchen help (not cook)"),
    (r"shop|supermarket|mall|market|hawker|vendor|sales", "Shop and sales work"), (r"barber|beauty|salon", "Barber and beauty"),
    (r"laundry|iron", "Laundry and ironing"), (r"factory|production line", "Factory work"),
    (r"engineer|designer|\bit\b|programmer|professional", "Engineers, designers and computer professionals"),
    (r"office|call cent|clerk|account", "Accounts, office and clerk work"),
    (r"student|graduate", "Studying"), (r"volunteer|teacher|school|scam cent|police", "Other"),
]
PLAIN = r"|any|not said|no job|work visa|.*\bworker(?: on an?\b.*)?|.*free-visa.*|mixed jobs.*"  # names no kind of work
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
    if os.path.exists(f"{folder}/flags.csv"):
        for r in V.rows(f"{folder}/flags.csv"): out[r["pack"].split(".")[0], int(r["line"])].add((r["id"].strip(), r["flag"].strip()))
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
    marks, out, unknown, left = flags(folder), [], collections.Counter(), 0
    for p in sorted(glob.glob(f"{folder}/notes/*.ok.jsonl")):
        for i, line in enumerate(open(p, encoding="utf-8"), 1):
            if not line.strip(): continue
            n = json.loads(line); mine = marks.get((os.path.basename(p).split(".")[0], i), set())
            if any(v != n["id"] for v, _ in mine): sys.exit(f"flags.csv doesn't fit {p}, line {i}: the notes changed since they were flagged")
            mine = {f for _, f in mine}
            if "private" in mine: left += 1; continue
            g = kind(n["job"].strip())
            if g is None: unknown[n["job"]] += 1
            channel, date = heads.get(n["id"]) or known.get(n["id"]) or ("", "")
            country = n["country"].strip()
            sells = n["id"] in made_by_seller or "seller" in mine or re.search(SELLER, n["who"], re.I)
            out.append([n["id"], n["who"], phones_out(n["c"]), phones_out(n["q"]), COUNTRY.get(country, country), n["job"], g or "", n["topic"], n["use"],
                        "yes" if sells else "", "yes" if "irregular" in mine or n["id"] in held else "", channel, date,
                        f"https://www.youtube.com/watch?v={n['id']}" + (f"&t={int(n['s'])}s" if n.get("s") is not None else "")])
    with open(f"{root}/global/people.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow(COLS); w.writerows(out)
    count = lambda c, v: sum(r[COLS.index(c)] == v for r in out)
    print(len(out), "notes from", len({r[0] for r in out}), "videos;", left, "left out;", count("sells", "yes"), "from sellers;", count("irregular", "yes"), "irregular;", count("group", ""), "with no kind of work;", count("channel", ""), "with no channel")
    if unknown: print("No line in JOBS for:", dict(unknown))
if __name__ == "__main__":
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    main(root, sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob(f"{root}/passes/*/harvest"))[-1])
