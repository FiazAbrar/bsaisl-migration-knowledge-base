"""List sentences in doc.md that are not word for word in doc-before.md -> changed.tsv. No API."""
import re, csv
old = open('doc-before.md', encoding='utf-8').read()
new = open('../../../countries/japan/doc.md', encoding='utf-8').read().split('\n')
split = re.compile(r'(?<=[.!?\]])\s+(?=[A-Z*"(])')
COUNT = ('We counted 8 people', 'Only 1 of the 6', 'only 1 of the 6')
rows = []
for n, line in enumerate(new, 1):
    for sent in split.split(line.strip()):
        if sent and sent not in old:
            rows.append((n, 'yes' if any(c in sent for c in COUNT) or (n and 'who came as students' in sent and 'counted' in sent) else 'no', sent))
with open('changed.tsv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f, delimiter='\t'); w.writerow(['line', 'has_count', 'text']); w.writerows(rows)
print(len(rows))
