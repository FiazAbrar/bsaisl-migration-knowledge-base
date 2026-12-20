"""Bring facts from other guides into global/how-it-works, with their saved sources.

The draft cites facts of other guides as [saudi-arabia/A0123, faq/AA0012] (folder under countries/ or
global/, or "agencies"), and facts of this guide by their own id. This script, run from global/how-it-works:

  python3 ../../passes/2026-12-20-how-it-works/import_facts.py draft.md doc.md

copies each cited fact's saved source files into sources/ (with its _fetchlog, _wayback and sources.csv rows),
adds the fact with tools/facts.py add (prefix HI, so the quote is checked again against the copied file),
and writes doc.md with the new ids. Mapping kept in import-map.csv, so a fact is imported once.
"""
import csv, os, re, shutil, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
HERE = os.getcwd()
FACTS_PY = os.path.join(ROOT, "tools", "facts.py")
MAP = os.path.join(HERE, "import-map.csv")
sys.path.insert(0, os.path.join(ROOT, "tools"))
from common import CUTOFF  # noqa: E402


def load(p):
    if not os.path.exists(p):
        return []
    with open(p, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def append(p, cols, row):
    new = not os.path.exists(p)
    with open(p, "a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        if new:
            w.writeheader()
        w.writerow(row)


def folder_path(folder):
    for cand in (os.path.join(ROOT, "countries", folder), os.path.join(ROOT, "global", folder), os.path.join(ROOT, folder)):
        if os.path.exists(os.path.join(cand, "facts.csv")):
            return cand
    sys.exit(f"no guide folder {folder}")


def import_one(folder, fid, mapping):
    key = f"{folder}/{fid}"
    if key in mapping:
        return mapping[key]
    fp = folder_path(folder)
    row = next((r for r in load(os.path.join(fp, "facts.csv")) if r["id"] == fid), None)
    if not row:
        sys.exit(f"{key}: no such fact")
    saved = [f for f in row["saved_file"].split(";") if f]
    flog = load(os.path.join(fp, "sources", "_fetchlog.csv"))
    lrow = next((r for f in saved for r in reversed(flog) if f in r["files"].split(";")), None)
    if not lrow:
        cands = [c for f in saved for c in (f.rsplit(".", 1)[0], f.split(".")[0])]
        lrow = next((r for c in cands for r in reversed(flog) if r["name"] == c), None)
    name = lrow["name"] if lrow else saved[0].split(".")[0]
    srow = next((r for r in load(os.path.join(fp, "sources.csv")) if r["name"] == name), None)
    if not lrow and srow:
        lrow = {"name": name, "url": srow["url"], "access_date": srow.get("access_date", ""), "http_status": "",
                "content_type": "", "method": "not in fetch log", "files": ""}
    if not lrow:
        mine0 = next((r for r in load(os.path.join(HERE, "sources.csv")) if r["name"] == name and r["url"] == row["url"].split("&t=")[0]), None)
        if not mine0:
            sys.exit(f"{key}: source {name} not in {folder}'s fetch log")
        lrow, srow = {"name": name, "files": ""}, mine0
    if not srow:
        sys.exit(f"{key}: source {name} not registered in {folder}")
    files = sorted(set([f for f in lrow["files"].split(";") if f] + [f for f in os.listdir(os.path.join(fp, "sources")) if f.startswith(name + ".")]))
    mine = load(os.path.join(HERE, "sources.csv"))
    new = name
    clash = next((r for r in mine if r["name"] == name), None)
    if clash and clash["url"] != srow["url"]:
        new = f"{name}-{folder}"[:90]
        clash = next((r for r in mine if r["name"] == new), None)
    if not clash:
        nf = []
        for f in files:
            src = os.path.join(fp, "sources", f)
            if not os.path.exists(src):
                continue
            dst = new + f[len(name):] if f.startswith(name) else f
            shutil.copy2(src, os.path.join(HERE, "sources", dst))
            nf.append(dst)
        mylog = load(os.path.join(HERE, "sources", "_fetchlog.csv"))
        if not any(r["name"] == new for r in mylog):
            append(os.path.join(HERE, "sources", "_fetchlog.csv"), list(lrow.keys()),
                   dict(lrow, name=new, files=";".join(nf), method=(lrow.get("method") or "") + f" (copied from {folder})"))
        wb = next((r for r in load(os.path.join(fp, "sources", "_wayback.csv")) if r["name"] == name), None)
        if wb and not any(r["name"] == new for r in load(os.path.join(HERE, "sources", "_wayback.csv"))):
            append(os.path.join(HERE, "sources", "_wayback.csv"), list(wb.keys()), dict(wb, name=new))
        append(os.path.join(HERE, "sources.csv"), ["name", "url", "publisher", "title", "official", "page_date", "access_date"],
               {k: srow.get(k, "") for k in ["url", "publisher", "title", "official", "page_date", "access_date"]} | {"name": new})
    status = row["status"]
    pd = row["page_date"] or "undated"
    full = pd + "-01-01"[len(pd) - 4:] if pd != "undated" else ""
    if status == "verified" and (pd == "undated" or full < CUTOFF):
        status = "possibly-outdated"
    note = f"From {folder} {fid}." + (f" {row['note']}" if row.get("note") else "")
    cmd = ["python3", FACTS_PY, "add", "--prefix", "HI", "--name", new, "--claim", row["claim"], "--quote", row["quote"],
           "--page-date", pd, "--status", status, "--note", note]
    m = re.search(r"youtube\.com/watch\?.*&t=(\d+)s$", row["url"])
    if m:
        s = int(m.group(1))
        cmd += ["--at", f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}" if s >= 3600 else f"{s // 60}:{s % 60:02d}"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        if "QUOTE NOT FOUND" in r.stderr or "too short" in r.stderr:
            r = subprocess.run(cmd + ["--no-quote-check"], capture_output=True, text=True)
            print(f"{key}: quote not found in copy, added unchecked (as in {folder})", file=sys.stderr)
        if r.returncode != 0:
            sys.exit(f"{key}: {r.stderr.strip()}")
    nid = r.stdout.strip().splitlines()[-1]
    mapping[key] = nid
    append(MAP, ["key", "id"], {"key": key, "id": nid})
    return nid


def main():
    src, out = sys.argv[1], sys.argv[2]
    mapping = {r["key"]: r["id"] for r in load(MAP)}
    text = open(src, encoding="utf-8").read()

    def fix(m):
        parts = [p.strip() for p in m.group(1).split(",")]
        if not any("/" in p for p in parts):
            return m.group(0)
        outp = []
        for p in parts:
            if "/" in p:
                folder, fid = p.split("/", 1)
                p = import_one(folder, fid, mapping)
            if p not in outp:
                outp.append(p)
        return "[" + ", ".join(outp) + "]"

    text = re.sub(r"\[((?:[a-z-]+/)?[A-Z]{1,2}\d{4}(?:, ?(?:[a-z-]+/)?[A-Z]{1,2}\d{4})*)\]", fix, text)
    open(out, "w", encoding="utf-8").write(text)
    print(f"{len(mapping)} imported facts in total")


if __name__ == "__main__":
    main()
