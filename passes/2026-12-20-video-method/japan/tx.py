"""Read saved transcripts. No API.
python3 tx.py show <video> <second> [window=45]   text from second-window to second+window
python3 tx.py grep <video> <regex> [ctx=120]       matches with context and their time
python3 tx.py head <video>                          header lines
"""
import re, sys, os, glob
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
def path(v):
    for p in [f"{ROOT}/countries/japan/sources/yt-{v}.md"] + glob.glob(f"{ROOT}/passes/2026-12-17-jobs-study/roads/*/transcripts/{v}.md") + glob.glob(f"{ROOT}/countries/*/sources/yt-{v}.md") + glob.glob(f"{ROOT}/global/*/sources/yt-{v}.md"):
        if os.path.exists(p): return p
    sys.exit("no transcript " + v)
def segs(v):
    t = open(path(v), encoding="utf-8").read()
    body = t.split("## Transcript", 1)[1].split("## YouTube's captions")[0] if "## Transcript" in t else t
    out = []
    for m in re.finditer(r"\[(\d+):(\d+)(?::(\d+))?\]([^\[]*)", body):
        a, b, c, txt = m.groups()
        s = int(a)*3600+int(b)*60+int(c) if c else int(a)*60+int(b)
        out.append((s, txt.strip()))
    return out, t
cmd, v = sys.argv[1], sys.argv[2]
if cmd == "show":
    sec = int(sys.argv[3]); w = int(sys.argv[4]) if len(sys.argv) > 4 else 45
    for s, txt in segs(v)[0]:
        if sec - w <= s <= sec + w: print(f"[{s//60}:{s%60:02d}] {txt}")
elif cmd == "grep":
    ctx = int(sys.argv[4]) if len(sys.argv) > 4 else 120
    for s, txt in segs(v)[0]:
        for m in re.finditer(sys.argv[3], txt):
            print(f"[{s//60}:{s%60:02d}] ...{txt[max(0,m.start()-ctx):m.end()+ctx]}...")
elif cmd == "head":
    print(segs(v)[1][:900])
