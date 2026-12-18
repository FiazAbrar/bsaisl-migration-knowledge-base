"""Build global/videos.csv: who speaks in each video, so the bot knows whose word it is and which one it may send.

  python3 tools/build_videos.py        (from the repository's root, after a videos.csv or a transcript is added)

Reads passes/*/roads/*/videos.csv. A video only transcribed is added from its transcript's head, with nobody named as
the speaker: the bot never sends those. Left out, so never sent: videos whose `why` says held back or not used, other
videos of a channel that also has a seller's video, and those in SELLS and HELD."""
import csv, glob, os, re
COLS = ["id", "channel", "title", "date", "who_speaks", "own_story", "outcome", "worth"]
SELLS = {  # bring customers to sellers, or to themselves; read in `why` and `what_it_holds`, 17 Dec 2026
    "PXZ1twE__8I": "offers to pass people on to visa sellers", "7Nc1h_zmpsk": "asks people to contact him about coming",
    "PVofPm3QDP8": "offers to help followers come", "X4uexoQjSRY": "said to be a broker now"}
HELD = {  # nobody is sent there; tools/build_people.py marks their notes irregular
    "1-cVV9SAf4I": "tells a route", "jD2TjL-H7J0": "tells how an asylum claim is put together",
    "KkHu1Tt-eIY": "tells people to claim asylum", "bxINFTk79lQ": "tells people to break the 28-hour rule",
    "bS83dC3ou9o": "shows an illegal side job as fun"}
def seller(r): return bool(re.search("seller|agency", r["who_speaks"]))
def rows(p):
    with open(p, newline="", encoding="utf-8") as f: return list(csv.DictReader(f))
def lists(root):
    return [r for p in sorted(glob.glob(f"{root}/passes/*/roads/*/videos.csv")) for r in rows(p) if re.fullmatch(r"[\w-]{11}", r["id"])]
def held(listed): return {r["id"] for r in listed if re.search("held back|not used", r["why"], re.I)} | set(HELD)
def build(root):
    listed = lists(root)
    sellers = {r["channel"].strip() for r in listed if seller(r)}
    out = {}
    for r in sorted(listed, key=lambda r: (not seller(r), -int(r["worth"] or 0))):  # watched twice: seller first, then the fuller note
        out.setdefault(r["id"], {c: r[c].strip() for c in COLS})
    hidden = held(listed) | set(SELLS) | {r["id"] for r in listed if r["channel"].strip() in sellers and not seller(r)}
    for p in sorted(glob.glob(f"{root}/passes/*/roads/*/transcripts/*.md") + glob.glob(f"{root}/*/*/sources/yt-*.md")):
        with open(p, encoding="utf-8") as f: head = f.read(3000)
        g = lambda k: (re.search(rf"^- {k}: (.*)$", head, re.M) or [None, ""])[1].strip()
        vid, d = re.search(r"v=([\w-]{11})", g("video")), g("published")
        if vid and vid[1] not in out:
            out[vid[1]] = {"id": vid[1], "channel": g("channel"), "title": g("title"), "date": f"{d[:4]}-{d[4:6]}-{d[6:8]}" if re.fullmatch(r"\d{8}", d) else d}
    return [out[i] for i in sorted(out) if i not in hidden]
if __name__ == "__main__":
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    new = build(root)
    with open(f"{root}/global/videos.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COLS, restval="", lineterminator="\n"); w.writeheader(); w.writerows(new)
    print(len(new), "videos;", sum(not r.get("who_speaks") for r in new), "with no speaker named")
