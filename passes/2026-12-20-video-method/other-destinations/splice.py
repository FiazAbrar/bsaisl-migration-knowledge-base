"""Splices sections-<letter>.md into global/other-destinations/doc.md, replacing each '## X' section by name.
Run from the repository root."""
import glob, re, csv, sys
P = 'passes/2026-12-20-video-method/other-destinations/'
D = 'global/other-destinations/doc.md'
def split(text):
    parts, head, cur = {}, [], None
    for l in text.split('\n'):
        if l.startswith('## '): cur = l[3:].strip(); parts[cur] = [l]; continue
        (parts[cur] if cur else head).append(l)
    return head, parts
head, parts = split(open(D).read())
order = list(parts)
new = {}
for f in sorted(glob.glob(P + 'sections-*.md')):
    _, p = split(open(f).read().rstrip('\n') + '\n')
    for k, v in p.items():
        if k not in parts: sys.exit(f'{f}: unknown section {k}')
        new[k] = v
for k, v in new.items():
    if v and v[-1] != '': v.append('')
    parts[k] = v
out = '\n'.join(head + [l for k in order for l in parts[k]])
out = re.sub(r'\n{3,}', '\n\n', out).rstrip('\n') + '\n'
open(D, 'w').write(out)
F = {r['id'] for r in csv.DictReader(open('global/other-destinations/facts.csv'))}
bad = sorted({i for i in re.findall(r'\b[A-Z]{1,2}\d{4}\b', out) if i not in F})
print('replaced', len(new), 'sections; unknown ids:', bad)
