"""Count sentences in global/women/doc.md that are not word for word in doc-before.md. Run from the repo root."""
import re
def sents(t):
    out = []
    for line in t.splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        for s in re.split(r'(?<=[.!?])\s+(?=[A-Z0-9"*(])', line):
            if len(s) > 3:
                out.append(s.strip())
    return out
b = sents(open('passes/2026-12-20-video-method/women/doc-before.md', encoding='utf-8').read())
a = sents(open('global/women/doc.md', encoding='utf-8').read())
print(len([s for s in a if s not in set(b)]), "sentences changed or new;", len([s for s in b if s not in set(a)]), "old sentences gone")
