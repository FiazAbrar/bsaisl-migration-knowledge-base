"""Ask a cheap model, for every Need to know in our guides: could a video answer it, and which kind? Writes atlas/questions.csv.
The sorting is a guess by a model, to choose videos by. It isn't evidence."""
import csv, glob, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); R = H + "/../../.."
sys.path.insert(0, H + "/../scripts"); import transcribe as T
key = next(getattr(T, n) for n in dir(T) if n.lower() in ("key", "api_key")) if any(n.lower() in ("key", "api_key") for n in dir(T)) else None
if callable(key): key = key()
if not key:
    env = open("/Users/rarba/Programming/brac/bits-migration/kb-agent/navigator-bot/.env", encoding="utf-8").read(); key = re.search(r"^OPENROUTER_API_KEY=[\"']?([^\"'\n]+)", env, re.M)[1]
Q = []
for d in sorted(glob.glob(R + "/countries/*/doc.md") + glob.glob(R + "/global/*/doc.md")):
    g = d.split("/")[-2]; on = False; h = ""
    for l in open(d, encoding="utf-8"):
        if l.startswith("#"): h = l.strip("# \n")
        if l.startswith(">") and "Need to know" in l: on = True
        elif on and l.startswith("> -"): Q.append([g, h, re.sub(r"\s*\[[A-Z]{1,2}\d[^\]]*\]", "", l[4:].strip())])
        elif not l.startswith(">"): on = False
types = list(dict.fromkeys(l.split("|")[0] for l in open(H + "/probes.txt", encoding="utf-8") if "|" in l))
ASK = """Open questions from guides for Bangladeshis who want to work abroad. For each, judge how it could be answered.
by: "person" = someone who went through it, saw it or does it for a living could say it on video (prices really paid, waits, what happens at the counter, pay, tricks, what happened after a complaint)
    "screen" = someone filming a website, app or office step by step could show it
    "official" = only a law, an official page, an office's written answer or official figures can settle it
    "nobody" = almost no one could know, or it no longer matters
type: the number of the kind of video most likely to hold it (only for person or screen, else "")
weight: 3 if the answer changes whether someone goes, pays, or stays safe; 2 if it helps on the way; 1 if minor.
Kinds of video:
""" + "\n".join(types) + """
Answer with JSON only: {"a":[{"n":1,"by":"person","type":"07","weight":3},...]} one for each question, in order.
"""
def go(i):
    b = Q[i:i + 40]; body = {"model": "google/gemini-3.5-flash-lite", "temperature": 0, "response_format": {"type": "json_object"}, "usage": {"include": True},
        "messages": [{"role": "user", "content": ASK + "\n".join(f"{n+1}. ({g}: {h}) {q}" for n, (g, h, q) in enumerate(b))}]}
    for t in range(3):
        try:
            r = json.load(urllib.request.urlopen(urllib.request.Request("https://openrouter.ai/api/v1/chat/completions", json.dumps(body).encode(), {"Authorization": "Bearer " + key, "Content-Type": "application/json"}), timeout=120))
            a = {int(x["n"]): x for x in json.loads(r["choices"][0]["message"]["content"])["a"]}
            return [(*b[n], a.get(n + 1, {}).get("by", "?"), str(a.get(n + 1, {}).get("type", "")), a.get(n + 1, {}).get("weight", "")) for n in range(len(b))], (r.get("usage") or {}).get("cost") or 0
        except Exception as e: err = e
    return [(*x, "?", "", "") for x in b], 0
with ThreadPoolExecutor(8) as ex: out = list(ex.map(go, range(0, len(Q), 40)))
with open(H + "/questions.csv", "w", encoding="utf-8", newline="") as f:
    w = csv.writer(f); w.writerow(["guide", "part", "question", "by", "type", "weight"]); [w.writerow(r) for o, _ in out for r in o]
print(len(Q), "questions, cost $%.3f" % sum(c for _, c in out))
