"""Make one HTML file of the dashboard that can be attached to an email or a WhatsApp message.  python3 one_file.py <file to write>"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); s = open(H + "/index.html", encoding="utf-8").read()
a = "Promise.all(['roads','videos','totals','kinds','notes'].map(f=>fetch('data/'+f+'.json').then(r=>{if(!r.ok)throw 0;return r.json()})))"; assert s.count(a) == 1
d = [json.load(open(f"{H}/data/{f}.json", encoding="utf-8")) for f in ("roads", "videos", "totals", "kinds", "notes")]
s = s.replace(a, "Promise.resolve(" + json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/").replace("\u2028", " ").replace("\u2029", " ") + ")")
open(sys.argv[1], "w", encoding="utf-8").write(s); print(os.path.getsize(sys.argv[1]) // 1024, "KB")
