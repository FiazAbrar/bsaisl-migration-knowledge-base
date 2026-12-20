"""Count the people behind every "we counted N" line in a guide, from the claims tables, and check the guide says the same.

Hand counts were wrong (the 20 December 2026 check found errors in 7 of 25 Saudi sentences), so counts come from here.

How it works:
- Every claims.csv under passes/2026-12-20-video-method/*/ is read. A claim row is tagged with the counts it backs,
  in its `counts` column, separated by ";" (for example `sa-house-women;sa-house-women-home`). Tag the row whose
  quote shows the person belongs in that count.
- A count is the number of distinct people among its tagged rows. People are merged through
  passes/2026-12-20-video-method/people-aliases.csv (alias,person), so one person filed under two ids counts once,
  across guides too.
- Only `own` and `saw` rows may be tagged; a tagged `heard` or `opinion` row is an error (METHOD-videos.md).
- Each guide's counts.tsv (count_id, doc, phrase) says where the count appears: the phrase must be found in the doc
  (spaces ignored), with {n} for the number in digits, {w} in words ("six") or {W} capitalised ("Six").
  The same count can be listed for two docs, so two guides can't drift apart.

Run from the repository root:
  python3 tools/video_counts.py            check every count; exit 1 on any mismatch
  python3 tools/video_counts.py --list     also list the people in each count
  python3 tools/video_counts.py --list sa-house-women   only that count
"""
import csv, glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASS = os.path.join(ROOT, "passes", "2026-12-20-video-method")
WORDS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen " \
        "seventeen eighteen nineteen twenty".split()
PERSON_COLS = ("person", "speaker_id")


def load_aliases():
    path = os.path.join(PASS, "people-aliases.csv")
    if not os.path.exists(path):
        return {}
    with open(path, newline="", encoding="utf-8") as f:
        return {r["alias"].strip(): r["person"].strip() for r in csv.DictReader(f)}


def load_claims(aliases):
    """count_id -> {person: [(table, claim id, kind)]}; plus a list of errors."""
    counts, errors = {}, []
    for path in sorted(glob.glob(os.path.join(PASS, "*", "claims.csv"))):
        table = os.path.basename(os.path.dirname(path))
        with open(path, newline="", encoding="utf-8") as f:
            for r in csv.DictReader(f):
                tags = [t.strip() for t in (r.get("counts") or "").split(";") if t.strip()]
                if not tags:
                    continue
                pcol = next((c for c in PERSON_COLS if r.get(c)), None)
                rid = r.get("claim_id") or r.get("fact") or "?"
                if not pcol:
                    errors.append(f"{table} {rid}: tagged but has no person id")
                    continue
                person = r[pcol].strip()
                person = aliases.get(person, person)
                kind = (r.get("kind") or "").strip()
                if kind not in ("own", "saw"):
                    errors.append(f"{table} {rid}: kind '{kind}' can't back a count ({';'.join(tags)})")
                for t in tags:
                    counts.setdefault(t, {}).setdefault(person, []).append((table, rid, kind))
    return counts, errors


def load_specs():
    specs = []
    for path in sorted(glob.glob(os.path.join(PASS, "*", "counts.tsv"))):
        with open(path, newline="", encoding="utf-8") as f:
            for r in csv.DictReader(f, delimiter="\t"):
                if r.get("count_id", "").strip() and not r["count_id"].startswith("#"):
                    specs.append((os.path.relpath(path, ROOT), r["count_id"].strip(), r["doc"].strip(), r["phrase"]))
    return specs


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def render(phrase, n):
    w = WORDS[n] if n < len(WORDS) else str(n)
    return phrase.replace("{n}", str(n)).replace("{w}", w).replace("{W}", w.capitalize())


def main():
    args = sys.argv[1:]
    listing = "--list" in args
    only = [a for a in args if not a.startswith("--")]
    aliases = load_aliases()
    counts, errors = load_claims(aliases)
    specs = load_specs()
    docs = {}
    for spec_file, cid, doc, phrase in specs:
        n = len(counts.get(cid, {}))
        if cid not in counts:
            errors.append(f"{spec_file}: {cid} has no tagged claims")
        if doc not in docs:
            with open(os.path.join(ROOT, doc), encoding="utf-8") as f:
                docs[doc] = norm(f.read())
        want = norm(render(phrase, n))
        if want not in docs[doc]:
            errors.append(f"{doc}: {cid} = {n}, but the doc doesn't say \"{want}\"")
    used = {s[1] for s in specs}
    for cid in sorted(set(counts) - used):
        errors.append(f"{cid}: tagged in claims but not in any counts.tsv")
    for cid in sorted(counts):
        if only and cid not in only:
            continue
        print(f"{cid}: {len(counts[cid])}")
        if listing:
            for p, rows in sorted(counts[cid].items()):
                print(f"    {p}  ({', '.join(f'{t}:{i}' for t, i, _ in rows)})")
    if errors:
        print("\nPROBLEMS:")
        for e in errors:
            print("  " + e)
        sys.exit(1)
    print(f"\nAll {len(specs)} count phrases match.")


if __name__ == "__main__":
    main()
