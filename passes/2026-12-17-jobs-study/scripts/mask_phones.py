"""Replace personal phone numbers in saved transcripts and video lists with [phone removed]. Run before every commit.

  python3 scripts/mask_phones.py"""
import glob, os, re
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); JOBS = os.path.join(HERE, "../../global/jobs")
D = "[0-9০-৯]"; SEP = r"[ \-]?"
PHONE = re.compile(rf"(?<![0-9০-৯=/&_-])(?:(?:\+|00)?(?:88|৮৮){SEP})?(?:01|০১)[3-9৩-৯](?:{SEP}{D}){{8}}(?![0-9০-৯])|(?:\+|00)(?:966|965|974|962|65){SEP}{D}(?:{SEP}{D}){{7,8}}(?![0-9০-৯])")
n = 0
for p in glob.glob(HERE + "/roads/**/*.*", recursive=True) + glob.glob(JOBS + "/sources/yt-*") + [JOBS + "/sources.csv", JOBS + "/facts.csv"]:
    if not p.endswith((".md", ".csv")): continue
    s = open(p, encoding="utf-8", newline="").read(); t, k = PHONE.subn("[phone removed]", s)
    if k: open(p, "w", encoding="utf-8", newline="").write(t); n += k; print(k, os.path.relpath(p, HERE))
print(n, "removed")
