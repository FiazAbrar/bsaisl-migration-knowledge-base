"""Count sentences in global/money/doc.md that are not word for word in doc-before.md."""
import os, re
H = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(H)))
def sents(t):
    out = []
    for line in t.split("\n"):
        line = re.sub(r"^\s*(>\s*)?([-*]|\d+\.)?\s*", "", line).strip()
        if not line or line.startswith("#"):
            continue
        out += [s.strip() for s in re.split(r"(?<=[.!?\]\)])\s+(?=[A-Z\"*(])", line) if len(s.strip()) > 3]
    return out
before = open(os.path.join(H, "doc-before.md"), encoding="utf-8").read()
after = open(os.path.join(ROOT, "global", "money", "doc.md"), encoding="utf-8").read()
nb = " ".join(before.split())
new = [s for s in sents(after) if " ".join(s.split()) not in nb]
gone = [s for s in sents(before) if " ".join(s.split()) not in " ".join(after.split())]
print(len(new), "sentences changed or new;", len(gone), "old sentences no longer word for word")
for s in new: print("+", s[:150])
