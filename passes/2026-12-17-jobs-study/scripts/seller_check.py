"""Look for signs that a video's maker sells visas or brings customers to an agency. A sign is a reason to look, not proof.

  python3 scripts/seller_check.py [<road>]      writes seller-signs.csv for one road, or for all

Reads the description on YouTube and the transcript."""
import csv, glob, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIGNS = {"phone or WhatsApp": r"whats ?app|হোয়াটসঅ্যাপ|হোয়াটসঅ্যাপ|ইমু|\bimo\b|wa\.me|(?:\+?88)?01[3-9]\d{8}|০১[৩-৯][০-৯]{8}|\[phone removed\]",
         "offers a visa or job": r"ভিসা (?:লাগলে|নিতে চাইলে|আছে আমার|দিচ্ছি|দেওয়া হবে|প্রসেসিং করতে)|যেতে (?:চাইলে|আগ্রহী)[^।\n]{0,40}যোগাযোগ|for visa contact|visa available|আমাদের (?:অফিস|এজেন্সি)|our office",
         "agency": r"travels?\b|agency|overseas|এজেন্সি|ট্রাভেলস|\bRL[ -]?\d{3,4}|licen[cs]e no",
         "paid promotion": r"sponsor(?:ed)?\b|promotion|business (?:enquir|inquir)|স্পন্সর"}
def desc(v):
    r = subprocess.run(["yt-dlp", "--skip-download", "--print", "%(description)s", "--", f"https://www.youtube.com/watch?v={v}"], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None
import sys
ONLY = sys.argv[1] if len(sys.argv) > 1 else "*"  # one road, so that many can run at once
OUT = HERE + (f"/roads/{ONLY}/seller-signs.csv" if ONLY != "*" else "/roads/seller-signs.csv")
files = sorted(glob.glob(HERE + f"/roads/{ONLY}/transcripts/*.md"))
with ThreadPoolExecutor(4) as ex: D = list(ex.map(lambda f: desc(os.path.basename(f)[:-3]), files))
out = []
for f, d in zip(files, D):
    s = open(f, encoding="utf-8").read(); ch = re.search(r"^- channel: (.*)$", s, re.M)[1]; body = s.split("## Transcript", 1)[-1]
    here = [k for k, p in SIGNS.items() if d and re.search(p, d, re.I)]
    said = [k for k in ("phone or WhatsApp", "offers a visa or job") if re.search(SIGNS[k], body, re.I)]
    hit = next((re.sub(r"\s+", " ", d[max(0, m.start() - 70):m.end() + 70]) for k in here for m in [re.search(SIGNS[k], d, re.I)] if m), "")
    out.append({"road": f.split("/")[-3], "id": os.path.basename(f)[:-3], "channel": ch, "description_read": "no" if d is None else "yes", "signs_in_description": "; ".join(here), "signs_in_speech": "; ".join(said), "words": re.sub(r"[+]?[\d০-৯][\d০-৯ -]{8,}", "[number]", re.sub(r"[\w.+-]+@[\w-]+\.\w+", "[email]", hit))})
# YouTube sometimes refuses: never let a description that couldn't be read replace one read before.
before = {r["id"]: r for r in csv.DictReader(open(OUT, encoding="utf-8"))} if os.path.exists(OUT) else {}
out = [before[o["id"]] if o["description_read"] == "no" and before.get(o["id"], {}).get("description_read") == "yes" else o for o in out]
with open(OUT, "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=out[0].keys()); w.writeheader(); w.writerows(out)
print(len(out), "videos;", sum(o["description_read"] == "no" for o in out), "descriptions not read")
for o in out:
    if o["signs_in_description"] or o["signs_in_speech"]: print("|".join([o["road"][:12], o["id"], o["channel"], o["signs_in_description"], "SAID: " + o["signs_in_speech"], o["words"][:170]]))
