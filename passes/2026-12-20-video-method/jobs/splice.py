"""Puts the four readers' rewritten line ranges (rewrite-A..D.md) into global/jobs/doc.md, starting from doc-before.md.
Run from this folder."""
import re, glob
lines = open('doc-before.md').read().split('\n')
blocks = []
for f in sorted(glob.glob('rewrite-*.md')):
    for m in re.finditer(r'<<<LINES (\d+)-(\d+)>>>\n(.*?)(?=\n<<<LINES |\Z)', open(f).read(), re.S):
        blocks.append((int(m.group(1)), int(m.group(2)), m.group(3).rstrip('\n'), f))
blocks.sort()
for a, b in zip(blocks, blocks[1:]):
    assert a[1] < b[0], ('overlap', a[:2], a[3], b[:2], b[3])
for a, b, text, f in reversed(blocks):
    lines[a - 1:b] = text.split('\n') + ([''] if b < len(lines) and lines[b - 1] == '' and not text.endswith('\n') else [])
open('../../../global/jobs/doc.md', 'w').write('\n'.join(lines))
print(len(blocks), 'blocks')
