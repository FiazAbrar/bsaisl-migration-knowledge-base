"""Second reading of the transcripts, by agents (no API). Packs transcripts into files an agent can read whole.

  python3 harvest_pack.py <folder for the packs>

Each transcript is shortened without losing words: times every half minute, and the untimed repeat some transcripts carry is cut.
Order: people who went and from whom we kept little come first. ALREADY KEPT lists what the guides hold from that video."""
import csv, glob, json, os, re, sys
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
known, V = {}, {}
for p in glob.glob(H + "/../../countries/*/facts.csv") + glob.glob(H + "/../../global/*/facts.csv"):
    for r in csv.DictReader(open(p, encoding="utf-8", newline="")):
        for i in re.findall(r"yt-([\w-]{11})\.", r["saved_file"] or ""): known.setdefault(i, {})[r["claim"]] = 1
for f in glob.glob(H + "/roads/*/videos.csv"):
    for r in csv.DictReader(open(f, encoding="utf-8-sig")): V.setdefault(r["id"], r)
T = {}
for f in sorted(glob.glob(H + "/roads/*/transcripts/*.md")):
    i = os.path.basename(f)[:-3]; t = open(f, encoding="utf-8").read(); g = lambda k: (re.search(rf"^- {k}: (.*)$", t, re.M) or [0, ""])[1]
    body = t.split("## Transcript", 1)[-1].split("## What is on the screen")[0]; tok = re.split(r"(\[(?:\d+:)?\d+:\d\d\])", body); out, last, sec, run = [], -99, 0, 0
    for x in tok:
        if re.fullmatch(r"\[(?:\d+:)?\d+:\d\d\]", x):
            n = [int(z) for z in re.findall(r"\d+", x)]; sec = sum(z * 60 ** k for k, z in enumerate(reversed(n))); run = 0
            if sec - last >= 30: out.append("\n" + x); last = sec
        else: out.append(re.sub(r"\s+", " ", x)); run = len(x)
    s = " ".join(out).strip()
    if run > 3000 and last > 120: s = s[:len(s) - run + 200]   # long text with no times after the timed part: a repeat
    if i in T and len(T[i]["s"]) >= len(s): continue
    v = V.get(i, {}); m = float(g("minutes") or 1); T[i] = {"road": f.split("/")[-3], "s": s, "who": v.get("who_speaks", ""), "thin": len(known.get(i, {})) / max(m, 1), "head": f"title: {g('title')} | channel: {g('channel')} | date: {g('published')} | {m:.0f} min | who: {v.get('who_speaks','')}"}
first = {i: x for i, x in T.items() if x["who"] in ("worker", "returned", "student") and x["thin"] < .6}
groups, plan = {}, []
for i, x in first.items(): groups.setdefault(x["road"], []).append(i)
LIM, cur, n = int(os.environ.get("CHARS", 330000)), [], 0
def flush():
    global cur, n
    if cur:
        name = f"pack{len(plan)+1:02d}"; open(f"{OUT}/{name}.txt", "w", encoding="utf-8").write("\n\n".join(cur)); plan.append((name, n, len(cur))); cur, n = [], 0
for road in sorted(groups):
    for i in groups[road]:
        x = T[i]; b = f"=====VIDEO {i} ({road})\n{x['head']}\nALREADY KEPT: " + " / ".join(known.get(i, {})) + f"\n{x['s']}"
        if n + len(b) > LIM: flush()
        cur.append(b); n += len(b)
flush(); print(len(T), "transcripts;", len(first), "first;", sum(p[1] for p in plan), "characters"); [print(p) for p in plan]
