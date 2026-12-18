"""Build global/clearances.csv: how many Bangladeshis the government cleared in one year, by country, job name and sex,
with a column for each month. The bot's who_hires tool reads it.

  python3 tools/build_clearances.py [year]      (from the repository's root; 2026 if left out)

Reads passes/*-jobs-study/map/clearances.csv (the OEP country clearance report, read 17 December 2026) and labels.csv
(each job name's group). HALF is the month that wasn't over when the report was read, and the last day counted: its
column says so. Change it after a new read."""
import csv, glob, os, sys
HALF = {"2026-12": "16"}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rows(p):
    with open(p, newline="", encoding="utf-8") as f: return list(csv.DictReader(f))
year = sys.argv[1] if len(sys.argv) > 1 else "2026"
src = sorted(glob.glob(f"{ROOT}/passes/*-jobs-study/map"))[-1]
group = {r["label"]: r["group"] for r in rows(f"{src}/labels.csv")}
data = [r for r in rows(f"{src}/clearances.csv") if r["month"].startswith(year)]
months = sorted({r["month"] for r in data})
out = {}
for r in data:
    key = (r["country"], r["job_label"], group[r["job_label"]], r["sex"])
    out.setdefault(key, dict.fromkeys(months, 0))[r["month"]] += int(r["workers_cleared"])
with open(f"{ROOT}/global/clearances.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f, lineterminator="\n"); w.writerow(["country", "job", "group", "sex", *(f"{m} to {HALF[m]}" if m in HALF else m for m in months)])
    for k in sorted(out): w.writerow([*k, *(n or "" for n in out[k].values())])
print(len(out), "rows,", sum(int(r["workers_cleared"]) for r in data), "people,", months[0], "to", months[-1])
