"""Register one transcribed video as a source of the guide in the current folder. Safe to run again.
  cd countries/<c> && python3 ../../passes/2026-12-20-video-howto/scripts/regvideo.py <transcript path from repo root>
Prints the source name to use with facts.py add --name."""
import csv, os, re, shutil, sys, glob
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
src_path = os.path.join(ROOT, sys.argv[1])
def rows(p):
    with open(p, newline="", encoding="utf-8") as f: return list(csv.DictReader(f))
def add(p, new):
    with open(p, "rb") as f: ending = "\r\n" if f.readline().endswith(b"\r\n") else "\n"
    with open(p, newline="", encoding="utf-8") as f: cols = next(csv.reader(f))
    with open(p, "a", newline="", encoding="utf-8") as f:
        csv.DictWriter(f, fieldnames=cols, lineterminator=ending, restval="", extrasaction="ignore").writerow(new)
base = os.path.basename(src_path)[:-3]
name = base if base.startswith("yt-") else "yt-" + base
have = {r["name"] for r in rows("sources.csv")}
logged = {r["name"] for r in rows("sources/_fetchlog.csv")}
if name in have and name in logged and os.path.exists(f"sources/{name}.md"):
    print(name); sys.exit()
text = open(src_path, encoding="utf-8").read()
g = lambda k: (re.search(rf"^- {k}: (.*)$", text, re.M) or [None, ""])[1].strip()
if g("video"):
    d = g("published"); date = f"{d[:4]}-{d[4:6]}-{d[6:8]}" if re.fullmatch(r"\d{8}", d) else "undated"
    srow = {"name": name, "url": g("video"), "publisher": g("channel") + " (YouTube)", "title": g("title"), "official": "no", "page_date": date, "access_date": g("transcribed")}
    lrow = {"name": name, "url": g("video"), "access_date": g("transcribed"), "http_status": "200", "method": "manual", "files": name + ".md"}
else:  # a source already registered in another guide: copy its rows
    gdir = os.path.dirname(os.path.dirname(src_path))
    srow = next(r for r in rows(os.path.join(gdir, "sources.csv")) if r["name"] == name)
    lrow = next(r for r in rows(os.path.join(gdir, "sources", "_fetchlog.csv")) if r["name"] == name)
if not os.path.exists(f"sources/{name}.md"): shutil.copy(src_path, f"sources/{name}.md")
if name not in logged: add("sources/_fetchlog.csv", lrow)
if name not in have: add("sources.csv", srow)
print(name)
