"""Check the notes of the second reading: every quote must stand in its transcript. Finds the second itself.

  python3 harvest_check.py <notes.jsonl> [...]   prints what fails; writes <notes>.ok.jsonl with the rest

A note is one line: {"id":"<video>","who":"job, place, sex if clear","q":"exact words","c":"what it says, in English","country":"","job":"","topic":"","use":3}"""
import glob, json, os, re, sys
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TS = r"\[(?:\d+:)?\d+:\d\d\]"
norm = lambda s: re.sub(r"[^\w\u0980-\u09ff]+", "", re.sub(TS + r"(?:\s*[A-Z]:)?", " ", s)).lower(); C = {}
def load(i):
    if i in C: return C[i]
    best = None
    for f in glob.glob(f"{H}/roads/*/transcripts/{i}.md"):
        body = open(f, encoding="utf-8").read().split("## Transcript", 1)[-1]; text, pos, sec = "", [], None
        for x in re.split(f"({TS})", body):
            if re.fullmatch(TS, x): sec = sum(int(z) * 60 ** k for k, z in enumerate(reversed(re.findall(r"\d+", x))))
            else: pos.append((len(text), sec)); text += norm(re.sub(r"^\s*[A-Z]:", "", x))
        if not best or len(text) > len(best[0]): best = (text, pos)
    C[i] = best; return best
for p in sys.argv[1:]:
    ok = bad = 0; out = []
    for n, l in enumerate(open(p, encoding="utf-8"), 1):
        if not l.strip(): continue
        try: x = json.loads(l); t = load(x["id"]); q = norm(x["q"]); k = t[0].find(q) if t and len(q) >= 8 else -1
        except Exception as e: print(f"line {n}: {e}"); bad += 1; continue
        if k < 0: print(f"line {n} {x.get('id')}: quote not found: {x.get('q','')[:80]}"); bad += 1; continue
        x["s"] = next((s for a, s in reversed(t[1]) if a <= k), None); out.append(x); ok += 1
    open(p.replace(".jsonl", ".ok.jsonl"), "w", encoding="utf-8").write("".join(json.dumps(x, ensure_ascii=False) + "\n" for x in out)); print(p, ok, "good,", bad, "to fix")
