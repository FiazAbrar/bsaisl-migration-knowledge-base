"""Replace personal phone numbers in everything that comes from videos with [phone removed]. Run before every commit.

A number that a guide itself prints (an embassy, BMET, BOESL, a helpline) is public and stays.
What we write ourselves (drafts, checks, findings) is never changed: helplines belong there. It only lists the numbers to look at.

  python3 scripts/mask_phones.py"""
import glob, os, re
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.path.join(HERE, "../..")
D = "[0-9০-৯]"; SEP = r"[ \-]?"
PHONE = re.compile(rf"(?<![0-9০-৯=/&_-])(?:(?:\+|00)?(?:88|৮৮){SEP})?(?:01|০১)[3-9৩-৯](?:{SEP}{D}){{8}}(?![0-9০-৯])"
                   rf"|(?<![0-9০-৯=/&_-])(?:\+|00(?=9[67]|6[05]|82|39|351)){SEP}{D}(?:{SEP}{D}){{8,13}}(?![0-9০-৯])")
BN = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
key = lambda s: re.sub(r"\D", "", s.translate(BN))[-9:]
guides = glob.glob(REPO + "/countries/*/doc.md") + glob.glob(REPO + "/global/*/doc.md")
public = {key(m[0]) for g in guides for m in re.finditer(r"\+?[0-9][0-9 \-]{7,17}[0-9]", open(g, encoding="utf-8").read())}
def clean(s):
    hits = []
    def one(m):
        if key(m[0]) in public: return m[0]
        hits.append(m[0]); return "[phone removed]"
    return PHONE.sub(one, s), len(hits)
n = 0
whole = glob.glob(HERE + "/roads/**/*.md", recursive=True) + glob.glob(HERE + "/roads/**/*.csv", recursive=True)
whole += glob.glob(REPO + "/countries/*/sources/yt-*.md") + glob.glob(REPO + "/global/*/sources/yt-*.md")
rows = [f for d in ("countries", "global") for f in glob.glob(f"{REPO}/{d}/*/facts.csv") + glob.glob(f"{REPO}/{d}/*/sources.csv")]
for p in whole + rows:
    s = open(p, encoding="utf-8", newline="").read()
    if p in rows:  # only the lines that come from videos; the rest quote official pages
        parts = [clean(l) if re.search(r"(?:^|[,;])yt-", l) else (l, 0) for l in s.splitlines(keepends=True)]
        t, k = "".join(a for a, _ in parts), sum(b for _, b in parts)
    else: t, k = clean(s)
    if re.match(r"(draft|check|findings)", os.path.basename(p)):
        if k: print("look at", os.path.relpath(p, REPO), [m[0] for m in PHONE.finditer(s) if key(m[0]) not in public])
        continue
    if k: open(p, "w", encoding="utf-8", newline="").write(t); n += k; print(k, os.path.relpath(p, REPO))
print(n, "removed;", len(public), "public numbers kept")
