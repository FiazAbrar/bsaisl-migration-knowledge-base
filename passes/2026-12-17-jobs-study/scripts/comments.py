"""Collect the real questions people leave under videos.

  python3 scripts/comments.py <road> <video id> [<video id> ...]

Writes roads/<road>/comments.csv: video, date, likes, text. Phone numbers are removed and no names are kept.
Only comments that ask something about the person's own case are worth keeping: choose those by hand."""
import csv, datetime, json, os, re, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from transcribe import PASS, run
road, ids = sys.argv[1], sys.argv[2:]
out = os.path.join(PASS, "roads", road, "comments.csv"); os.makedirs(os.path.dirname(out), exist_ok=True)
rows = list(csv.DictReader(open(out, encoding="utf-8"))) if os.path.exists(out) else []
seen = {r["video"] for r in rows}
for v in ids:
    if v in seen: continue
    with tempfile.TemporaryDirectory() as tmp:
        run("yt-dlp", "-q", "--no-warnings", "--skip-download", "--write-comments", "--write-info-json", "--extractor-args", "youtube:max_comments=200,all,0,0;comment_sort=top", "-o", os.path.join(tmp, "v"), "https://www.youtube.com/watch?v=" + v)
        f = os.path.join(tmp, "v.info.json")
        got = [c for c in (json.load(open(f, encoding="utf-8")).get("comments") or []) if c.get("parent") == "root"] if os.path.exists(f) else []
    for c in got:
        text = re.sub(r"@[\w.-]+", "", re.sub(r"\s+", " ", c.get("text") or "")).strip()
        text = re.sub(r"(?<![0-9০-৯])[+]?[0-9০-৯](?:[ -]?[0-9০-৯]){8,}", "[phone removed]", text)
        if len(text) >= 30:
            t = c.get("timestamp")
            rows.append({"video": v, "date": datetime.date.fromtimestamp(t).isoformat() if t else "", "likes": c.get("like_count") or 0, "text": text[:700]})
    print(v, len(got), "comments")
with open(out, "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=["video", "date", "likes", "text"]); w.writeheader(); w.writerows(rows)
print(len(rows), "saved")
