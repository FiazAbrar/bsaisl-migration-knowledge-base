"""Copy a registered source (files, fetchlog row, sources.csv row) from another guide into the current one.
  python3 copysrc.py <other guide dir from repo root> <source name>"""
import csv, glob, os, shutil, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
g, name = os.path.join(ROOT, sys.argv[1]), sys.argv[2]
def rows(p):
    with open(p, newline="", encoding="utf-8") as f: return list(csv.DictReader(f))
def add(p, new):
    with open(p, "rb") as f: ending = "\r\n" if f.readline().endswith(b"\r\n") else "\n"
    with open(p, newline="", encoding="utf-8") as f: cols = next(csv.reader(f))
    with open(p, "a", newline="", encoding="utf-8") as f:
        csv.DictWriter(f, fieldnames=cols, lineterminator=ending, restval="", extrasaction="ignore").writerow(new)
for f in glob.glob(os.path.join(g, "sources", name + ".*")):
    if not os.path.exists(os.path.join("sources", os.path.basename(f))): shutil.copy(f, "sources/")
if name not in {r["name"] for r in rows("sources/_fetchlog.csv")}:
    add("sources/_fetchlog.csv", next(r for r in rows(os.path.join(g, "sources/_fetchlog.csv")) if r["name"] == name))
if name not in {r["name"] for r in rows("sources.csv")}:
    add("sources.csv", next(r for r in rows(os.path.join(g, "sources.csv")) if r["name"] == name))
print(name)
