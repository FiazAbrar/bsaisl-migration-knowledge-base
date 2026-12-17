"""Try every idea in probes.txt on YouTube and write atlas/found.csv (titles only, nothing transcribed)."""
import csv, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__))
P = [l.strip().split("|", 1) for l in open(H + "/probes.txt", encoding="utf-8") if "|" in l]
def go(p):
    r = subprocess.run(["yt-dlp", "--flat-playlist", "--print", "%(id)s\t%(duration)s\t%(view_count)s\t%(channel)s\t%(title)s", "ytsearch15:" + p[1]], capture_output=True, text=True)
    return [(p[0], p[1], *l.split("\t", 4)) for l in r.stdout.splitlines() if l.count("\t") >= 4]
with ThreadPoolExecutor(6) as ex: G = list(ex.map(go, P))
with open(H + "/found.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f); w.writerow(["type", "words", "id", "seconds", "views", "channel", "title"]); [w.writerow(r) for g in G for r in g]
print(len(P), "searches", sum(map(len, G)), "results", len({r[2] for g in G for r in g}), "different videos;", "empty:", [P[i][1][:40] for i, g in enumerate(G) if not g])
