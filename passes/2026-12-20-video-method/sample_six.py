"""Draws 15 changed or new sentences per guide for the second reader, weighted to counts.
Changed = a sentence in doc.md not found word for word in the pass folder's doc-before.md.
Weights: 3x for a sentence with a count of people ("N of the M", "we counted", a number next to men/women/people/
workers/students), 2x in a part whose heading mentions video, people who went or who speaks. Seed 20261220.
Run from the repository root; writes passes/2026-12-20-video-method/<guide>/sample.md."""
import re, random
P = 'passes/2026-12-20-video-method/'
NUM = r'(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)'
CNT = re.compile(r'(?i)(we counted|\b%s of (the )?%s\b|\b%s (men|women|people|workers|students|of them|drivers|returnees|speakers))' % (NUM, NUM, NUM))
def sentences(text):
    out, head = [], ''
    for n, line in enumerate(text.split('\n'), 1):
        if line.startswith('#'): head = line.strip('# '); continue
        for s in re.split(r'(?<=[.!?\]])\s+(?=[A-Z*"(])', line.strip()):
            if len(s) > 25: out.append((n, head, s))
    return out
for g in 'italy greece united-kingdom canada united-states south-korea'.split():
    before = re.sub(r'\s+', ' ', open(P + g + '/doc-before.md').read())
    changed = [x for x in sentences(open('countries/%s/doc.md' % g).read()) if re.sub(r'\s+', ' ', x[2]) not in before]
    w = [(3 if CNT.search(s) else 1) * (2 if re.search(r'(?i)video|people who went|who speaks|on camera', h) else 1) for _, h, s in changed]
    rnd = random.Random(20261220); pool = list(range(len(changed))); pick = []
    while pool and len(pick) < 15:
        i = rnd.choices(pool, [w[j] for j in pool])[0]; pool.remove(i); pick.append(i)
    with open(P + g + '/sample.md', 'w') as f:
        f.write('# Sample for the second reader: %s\n\n%d changed or new sentences; 15 drawn (seed 20261220, weighted to counts).\n\n' % (g, len(changed)))
        for k, i in enumerate(sorted(pick, key=lambda i: changed[i][0]), 1):
            n, h, s = changed[i]; f.write('**S%02d** (line %d, under "%s"): %s\n\n' % (k, n, h, s))
    print(g, len(changed), 'changed; with counts', sum(1 for _, _, s in changed if CNT.search(s)))
