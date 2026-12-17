"""Search YouTube for some roads and list what comes back, once each.

  python3 scripts/list_videos.py <road> [<road> ...]

Takes the words from roads/corridor-searches.txt (road|words) and writes roads/<road>/listed.txt:
id|length|views|channel|title. Not kept in git: it is only for choosing."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from transcribe import PASS, run
want = [l.strip().split("|", 1) for l in open(os.path.join(PASS, "roads/corridor-searches.txt"), encoding="utf-8") if "|" in l]
for road in sys.argv[1:]:
    words = [w for r, w in want if r == road]
    with ThreadPoolExecutor(5) as ex:
        got = list(ex.map(lambda w: run("yt-dlp", "--flat-playlist", "--print", "%(id)s|%(duration_string)s|%(view_count)s|%(channel)s|%(title)s", "ytsearch15:" + w).stdout, words))
    rows = {l.split("|")[0]: l[:190] for g in got for l in g.splitlines() if l.count("|") >= 4}
    os.makedirs(os.path.join(PASS, "roads", road), exist_ok=True)
    open(os.path.join(PASS, "roads", road, "listed.txt"), "w", encoding="utf-8").write("\n".join(rows.values()) + "\n")
    print(road, len(words), "searches", len(rows), "videos")
