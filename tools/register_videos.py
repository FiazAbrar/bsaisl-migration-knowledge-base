"""Register the videos transcribed for one road as sources of a guide. Safe to run again.

  cd countries/<country> && python3 ../../tools/register_videos.py <road>

Copies passes/*-jobs-study/roads/<road>/transcripts/<id>.md to sources/yt-<id>.md and adds rows to
sources/_fetchlog.csv and sources.csv."""
import csv, glob, os, re, shutil, sys
if not os.path.exists("doc.md") or len(sys.argv) != 2: sys.exit(__doc__)
def rows(p):
    with open(p, newline="", encoding="utf-8") as f: return list(csv.DictReader(f))
def add(p, new):
    if not new: return
    with open(p, "rb") as f: ending = "\r\n" if f.readline().endswith(b"\r\n") else "\n"
    with open(p, newline="", encoding="utf-8") as f: cols = next(csv.reader(f))
    with open(p, "a", newline="", encoding="utf-8") as f:
        csv.DictWriter(f, fieldnames=cols, lineterminator=ending, restval="", extrasaction="ignore").writerows(new)
have, log, src = {r["name"] for r in rows("sources.csv")}, [], []
for t in sorted(glob.glob(f"../../passes/*-jobs-study/roads/{sys.argv[1]}/transcripts/*.md")):
    name, text = "yt-" + os.path.basename(t)[:-3], open(t, encoding="utf-8").read()
    g = lambda k: (re.search(rf"^- {k}: (.*)$", text, re.M) or [None, ""])[1].strip()
    if name in have or not g("video"): continue
    d = g("published"); date = f"{d[:4]}-{d[4:6]}-{d[6:8]}" if re.fullmatch(r"\d{8}", d) else "undated"
    shutil.copy(t, f"sources/{name}.md")
    log.append({"name": name, "url": g("video"), "access_date": g("transcribed"), "http_status": "200", "method": "manual", "files": name + ".md"})
    src.append({"name": name, "url": g("video"), "publisher": g("channel") + " (YouTube)", "title": g("title"), "official": "no", "page_date": date, "access_date": g("transcribed")})
add("sources/_fetchlog.csv", log); add("sources.csv", src)
print(len(src), "videos registered")
