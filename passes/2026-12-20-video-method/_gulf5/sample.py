"""Draw 15 changed/new sentences from a guide for the checker, weighted to counts.
Changed = a sentence in countries/<G>/doc.md not found word for word in passes/.../<G>/doc-before.md.
Weight 3 for a sentence with a count of people (a counts.tsv phrase, "N of the M", "we counted"), else 1. Seed 20261220.
Run from kb-germany: python3 passes/2026-12-20-video-method/_gulf5/sample.py <G> [n]"""
import re, sys, random, csv, os
G = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 15
P = 'passes/2026-12-20-video-method/%s/' % G
def sents(t):
    out = []
    for i, line in enumerate(t.split('\n'), 1):
        for s in re.split(r'(?<=[.!?\]])\s+(?=[A-Z*"(])', line.strip()):
            if len(re.sub(r'\[[^\]]*\]', '', s).strip()) > 25: out.append((i, s.strip()))
    return out
before = re.sub(r'\s+', ' ', open(P + 'doc-before.md', encoding='utf-8').read())
doc = open('countries/%s/doc.md' % G, encoding='utf-8').read()
phr = []
if os.path.exists(P + 'counts.tsv'):
    for r in csv.DictReader(open(P + 'counts.tsv', encoding='utf-8'), delimiter='\t'):
        if r['doc'].endswith(G + '/doc.md'):
            phr.append(re.escape(re.sub(r'\s+', ' ', r['phrase'])).replace(r'\{n\}', r'\d+').replace(r'\{w\}', r'\w+').replace(r'\{W\}', r'\w+'))
changed = [(i, s) for i, s in sents(doc) if re.sub(r'\s+', ' ', s) not in before]
def w(s):
    s2 = re.sub(r'\s+', ' ', s)
    return 3 if any(re.search(p, s2) for p in phr) or re.search(r'\b\d+ of (the )?\d+\b|[Ww]e counted|\b(of|among) the \d+\b', s2) else 1
pool = [(i, s, w(s)) for i, s in changed]
rnd = random.Random(20261220); pick = []
while pool and len(pick) < N:
    tot = sum(x[2] for x in pool); r = rnd.uniform(0, tot); acc = 0
    for k, x in enumerate(pool):
        acc += x[2]
        if acc >= r: pick.append(pool.pop(k)); break
print('# %s: %d changed/new sentences, %d with counts; sample of %d' % (G, len(changed), sum(1 for _, s in changed if w(s) == 3), len(pick)))
for n, (i, s, wt) in enumerate(sorted(pick), 1):
    print('\nS%02d (doc.md line %d%s): %s' % (n, i, ', count' if wt == 3 else '', s))
