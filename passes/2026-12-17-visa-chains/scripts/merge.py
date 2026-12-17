"""Check one researcher's work, then add it to the country folder. Run from anywhere in the repository.

  python3 passes/2026-12-17-visa-chains/scripts/merge.py VA --check    report problems, change nothing
  python3 passes/2026-12-17-visa-chains/scripts/merge.py VA            check, then copy sources and append rows

Stops without changing anything if there is any problem, so it is safe to run again.
"""
import csv, os, re, shutil, sys

PASS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(os.path.dirname(PASS))
COUNTRY = {"VA": "saudi-arabia", "VB": "saudi-arabia", "VC": "singapore", "VE": "singapore"}
FORMS, CONFIDENCE = {"single", "group", "both", "unknown"}, {"strong", "one", "weak"}


def rows(path):
    if not os.path.exists(path):
        return []
    with open(path, newline="", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def append(path, new):
    with open(path, newline="", encoding="utf-8-sig") as f:
        fields = next(csv.reader(f))
    with open(path, "rb") as f:
        ends_clean = f.read()[-1:] == b"\n"
    with open(path, "a", newline="", encoding="utf-8") as f:
        if not ends_clean:
            f.write("\n")
        csv.DictWriter(f, fields, extrasaction="ignore", lineterminator="\n").writerows(new)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1 or args[0] not in COUNTRY:
        sys.exit(f"Give one prefix: {', '.join(COUNTRY)}")
    prefix, check_only = args[0], "--check" in sys.argv
    work, dest = os.path.join(PASS, "work", prefix), os.path.join(REPO, "countries", COUNTRY[prefix])
    facts, sources, links = (rows(os.path.join(work, n)) for n in ("facts.csv", "sources.csv", "links.csv"))
    log = rows(os.path.join(work, "sources", "_fetchlog.csv"))
    old_facts, old_sources = rows(os.path.join(dest, "facts.csv")), rows(os.path.join(dest, "sources.csv"))
    files = [f for f in os.listdir(os.path.join(work, "sources")) if not f.startswith(("_", "."))]
    bad = []

    ids = [f["id"] for f in facts]
    old_ids = {f["id"] for f in old_facts}
    for i in ids:
        if not re.fullmatch(prefix + r"\d{4}", i):
            bad.append(f"fact {i}: not prefix {prefix}")
        if i in old_ids:
            bad.append(f"fact {i}: already in {COUNTRY[prefix]}/facts.csv (merged before?)")
    bad += [f"fact {i}: used twice" for i in {i for i in ids if ids.count(i) > 1}]
    for f in facts:
        if f["saved_file"] not in files:
            bad.append(f"fact {f['id']}: source file {f['saved_file']!r} is not in work/{prefix}/sources")
    names = {s["name"] for s in old_sources}
    bad += [f"source {s['name']}: that name is already used in the country folder" for s in sources if s["name"] in names]
    bad += [f"file {f}: already in the country's sources" for f in files if os.path.exists(os.path.join(dest, "sources", f))]

    if not links:
        bad.append("links.csv is empty")
    known = old_ids | set(ids)
    for n, r in enumerate(links, 2):
        where = f"links.csv line {n} ({r['link'] or '?'})"
        cited = re.findall(r"[A-Z]{1,2}\d{4}", r["fact_ids"] or "")
        bad += [f"{where}: no such fact {i}" for i in cited if i not in known]
        if not r["who"]:
            bad.append(f"{where}: who is empty")
        if not cited and not r["gap"]:
            bad.append(f"{where}: no fact and no gap")
        if (r["pays"] or r["sells_for"]) and not re.search(r"\d{4}", r["year"] or ""):
            bad.append(f"{where}: a price without a year")
        if cited and r["confidence"] not in CONFIDENCE:
            bad.append(f"{where}: confidence must be one of {sorted(CONFIDENCE)}")
        if r["visa_form"] not in FORMS:
            bad.append(f"{where}: visa_form must be one of {sorted(FORMS)}")

    print(f"{prefix} ({COUNTRY[prefix]}): {len(links)} links, {len(facts)} facts, {len(sources)} sources, "
          f"{sum(1 for r in links if r['gap'])} links with a gap")
    if bad:
        sys.exit("\n".join(["Problems:"] + [f"- {b}" for b in bad]))
    print("No problems.")
    if check_only:
        return
    for f in files:
        shutil.copy2(os.path.join(work, "sources", f), os.path.join(dest, "sources", f))
    append(os.path.join(dest, "sources", "_fetchlog.csv"), log)
    append(os.path.join(dest, "sources.csv"), sources)
    append(os.path.join(dest, "facts.csv"), facts)
    print(f"Added to countries/{COUNTRY[prefix]}. links.csv stays in the pass folder.")


main()
