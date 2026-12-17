"""Register every video transcribed for the jobs study as a source of this guide. Safe to run again.

  cd global/jobs && python3 register_videos.py

Copies each transcript to sources/yt-<video id>.md and adds it to sources/_fetchlog.csv and sources.csv."""
import csv, glob, os, re, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
def rows(p): return list(csv.DictReader(open(p, newline="", encoding="utf-8"))) if os.path.exists(p) else []
LOG, SRC = os.path.join(HERE, "sources/_fetchlog.csv"), os.path.join(HERE, "sources.csv")
COLS = next(csv.reader(open(os.path.join(HERE, "../money/sources/_fetchlog.csv"), encoding="utf-8")))
log, src, seen, new = rows(LOG), rows(SRC), {r["name"] for r in rows(SRC)}, 0
for f in sorted(glob.glob(os.path.join(HERE, "../../passes/*-jobs-study/roads/*/transcripts/*.md"))):
    if "/roads/germany/" in f: continue  # these belong to the Germany guide: countries/germany/register_videos.py
    text = open(f, encoding="utf-8").read()
    g = lambda k: (re.search(rf"^- {k}: (.*)$", text, re.M) or [None, ""])[1].strip()
    name, d = "yt-" + os.path.basename(f)[:-3], g("published")
    if name in seen or not g("video"): continue
    shutil.copy(f, os.path.join(HERE, "sources", name + ".md")); seen.add(name); new += 1
    date = f"{d[:4]}-{d[4:6]}-{d[6:8]}" if re.fullmatch(r"\d{8}", d) else "undated"
    log.append({**{c: "" for c in COLS}, "name": name, "url": g("video"), "access_date": g("transcribed")})
    src.append({"name": name, "url": g("video"), "publisher": g("channel") + " (YouTube)", "title": g("title"), "official": "no", "page_date": date, "access_date": g("transcribed")})
for p, cols, rs in ((LOG, COLS, log), (SRC, ["name", "url", "publisher", "title", "official", "page_date", "access_date"], src)):
    with open(p, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=cols); w.writeheader(); w.writerows(rs)
print(f"{new} added, {len(src)} sources")
