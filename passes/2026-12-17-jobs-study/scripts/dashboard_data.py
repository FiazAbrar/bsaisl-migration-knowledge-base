"""Build the data files behind the YouTube research dashboard from this folder's own records.

  python3 scripts/dashboard_data.py <folder to write to>

Reads roads/roads.csv, roads/searches.csv, roads/<road>/videos.csv, the transcripts and scripts/spend.csv.
Upload the four files it writes to the dashboard after adding a road."""
import csv, glob, json, os, re, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
rows = lambda p: list(csv.DictReader(open(os.path.join(HERE, p), encoding="utf-8-sig"))) if os.path.exists(os.path.join(HERE, p)) else []
minutes = lambda p: float((re.search(r"^- minutes: ([\d.]+)", open(p, encoding="utf-8").read(), re.M) or [0, 0])[1])
guide = open(os.path.join(HERE, "../../global/jobs/doc.md"), encoding="utf-8").read()
used = {r["saved_file"][3:-3] for r in csv.DictReader(open(os.path.join(HERE, "../../global/jobs/facts.csv"), encoding="utf-8")) if r["saved_file"].startswith("yt-") and r["id"] in guide}
searches, videos, roads, problems = rows("roads/searches.csv"), [], [], []
reputation = {r["channel"]: r["reputation"] for r in rows("roads/saudi-loaders/channels.csv")}
for road in rows("roads/roads.csv"):
    key, files = road["road"], glob.glob(os.path.join(HERE, "roads", road["road"], "transcripts", "*.md"))
    done = {os.path.basename(f)[:-3]: minutes(f) for f in files}
    listed = rows(f"roads/{key}/videos.csv")
    missing = set(done) - {v["id"] for v in listed}
    if missing: problems.append(f"{key}: transcribed but not in videos.csv: {sorted(missing)}")
    for v in listed:
        n = re.sub(r"\D", "", v["views"] or "")
        videos.append({"id": v["id"], "title": v["title"], "url": "https://www.youtube.com/watch?v=" + v["id"], "road": road["name"], "channel": v["channel"],
                       "date": v["date"], "minutes": float(v["minutes"] or 0), "views": int(n or 0), "speaker": v["who_speaks"], "own_story": v["own_story"].capitalize(),
                       "outcome": v["outcome"], "worth": int(v["worth"]), "holds": v["what_it_holds"], "why": v["why"],
                       "transcribed": "Yes" if v["id"] in done else "No", "used": "Yes" if v["id"] in used else "No"})
    roads.append({"road": road["name"], "people": int(road["people_2026"]), "searches": sum(s["road"] == key for s in searches), "listed": int(road["videos_listed"]),
                  "transcribed": len(done), "minutes": round(sum(done.values())), "used": len(set(done) & used), "learned": road["learned"], "missing": road["missing"]})
videos.sort(key=lambda v: (v["transcribed"] != "Yes", -v["worth"]))
name = {r["road"]: r["name"] for r in rows("roads/roads.csv")}
cost = sum(float(r["usd"]) for r in rows("scripts/spend.csv"))
total = {k: sum(r[k] for r in roads) for k in ("searches", "listed", "transcribed", "minutes", "used")}
for f, d in (("roads", roads), ("videos", videos), ("searches", [{"n": i + 1, "road": name[s["road"]], "words": s["words"], "results": int(s["results_asked"])} for i, s in enumerate(searches)]),
             ("totals", [{**total, "hours": round(total["minutes"] / 60, 1), "roads": len(roads), "cost_usd": round(cost, 2)}])):
    json.dump(d, open(os.path.join(out, f + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(total, f"${cost:.2f}"); print("\n".join(problems) or "every transcript is listed")
