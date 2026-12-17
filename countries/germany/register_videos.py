"""Register the videos transcribed for the Germany road as sources of this guide. Safe to run again.

  cd countries/germany && python3 register_videos.py

Copies each transcript in passes/*-jobs-study/roads/germany/transcripts/ to sources/yt-<video id>.md and APPENDS a row to
sources/_fetchlog.csv and sources.csv. It never rewrites either file, so people working at the same time lose nothing."""
import csv, glob, os, re, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
LOG, SRC = os.path.join(HERE, "sources/_fetchlog.csv"), os.path.join(HERE, "sources.csv")


def names(p):
    with open(p, newline="", encoding="utf-8") as f:
        return {r["name"] for r in csv.DictReader(f)}


def append(p, row):
    with open(p, newline="", encoding="utf-8") as f:
        text = f.read()
    cols = next(csv.reader(text.splitlines()))
    with open(p, "a", newline="", encoding="utf-8") as f:
        if not text.endswith("\n"):
            f.write("\n")
        csv.DictWriter(f, fieldnames=cols).writerow({c: row.get(c, "") for c in cols})


new = 0
for f in sorted(glob.glob(os.path.join(HERE, "../../passes/*-jobs-study/roads/germany/transcripts/*.md"))):
    text = open(f, encoding="utf-8").read()
    g = lambda k: (re.search(rf"^- {k}: (.*)$", text, re.M) or [None, ""])[1].strip()
    name, d = "yt-" + os.path.basename(f)[:-3], g("published")
    if not g("video"):
        continue
    shutil.copy(f, os.path.join(HERE, "sources", name + ".md"))
    date = f"{d[:4]}-{d[4:6]}-{d[6:8]}" if re.fullmatch(r"\d{8}", d) else "undated"
    if name not in names(LOG):
        append(LOG, {"name": name, "url": g("video"), "access_date": g("transcribed"), "method": "transcribe.py", "files": name + ".md"})
    if name not in names(SRC):
        append(SRC, {"name": name, "url": g("video"), "publisher": g("channel") + " (YouTube)", "title": g("title"),
                     "official": "no", "page_date": date, "access_date": g("transcribed")})
        new += 1
print(f"{new} added, {len(names(SRC))} sources")
