"""Build the data files behind the YouTube research dashboard from this folder's own records.

  python3 scripts/dashboard_data.py <folder to write to>

Reads roads/roads.csv, roads/searches.csv, roads/<road>/videos.csv, the transcripts, scripts/spend.csv, every guide's
doc.md and facts.csv (a video is used when doc.md cites a fact saved from it) and global/people.csv (the notes the bot
uses, built by tools/build_people.py with the checkers' flags and same.csv applied) for notes.json.
The page is dashboard/index.html and reads dashboard/data/: write there, then publish the files again."""
import csv, glob, json, os, re, sys
AS_OF = "20 December 2026"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
rows = lambda p: list(csv.DictReader(open(os.path.join(HERE, p), encoding="utf-8-sig"))) if os.path.exists(os.path.join(HERE, p)) else []
minutes = lambda p: float((re.search(r"^- minutes: ([\d.]+)", open(p, encoding="utf-8").read(), re.M) or [0, 0])[1])
used = set()
for doc in glob.glob(os.path.join(HERE, "../../countries/*/doc.md")) + glob.glob(os.path.join(HERE, "../../global/*/doc.md")):
    text, facts = open(doc, encoding="utf-8").read(), os.path.join(os.path.dirname(doc), "facts.csv")
    cited = set(re.findall(r"\b[A-Z]+\d+\b", text))
    for r in csv.DictReader(open(facts, encoding="utf-8", newline="")) if os.path.exists(facts) else []:
        if re.match(r"yt-[^;]+\.md(;|$)", r["saved_file"] or "") and r["id"] in cited:  # a video's transcript, not a comments file
            used.add(r["saved_file"].split(";")[0][3:-3])
searches, videos, roads, problems = rows("roads/searches.csv"), [], [], []
reputation = {r["channel"]: r["reputation"] for r in rows("roads/saudi-loaders/channels.csv")}
for road in rows("roads/roads.csv"):
    key, files = road["road"], glob.glob(os.path.join(HERE, "roads", road["road"], "transcripts", "*.md")) + glob.glob(os.path.join(HERE, "roads", road["road"], "held-back", "*.md"))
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
for key in name:  # corridors keep their searches in two other places
    if any(s["road"] == key for s in searches): continue
    first = [l.strip().split("|", 1)[1] for l in open(os.path.join(HERE, "roads/corridor-searches.txt"), encoding="utf-8") if l.startswith(key + "|")]
    searches += [{"road": key, "words": w, "results_asked": 15} for w in first] + [{"road": key, "words": r["words"], "results_asked": r.get("results_asked") or 20} for r in rows(f"roads/{key}/searches.csv")]
for r in roads: r["searches"] = sum(name[s["road"]] == r["road"] for s in searches)
everywhere = {os.path.basename(f)[:-3] for f in glob.glob(os.path.join(HERE, "../*/roads/*/transcripts/*.md")) + glob.glob(os.path.join(HERE, "../*/roads/*/held-back/*.md"))}
everywhere |= {os.path.basename(f)[3:-3] for f in glob.glob(os.path.join(HERE, "../../countries/*/sources/yt-*.md")) + glob.glob(os.path.join(HERE, "../../global/*/sources/yt-*.md"))}
notes = [{"id": r["video"], "who": r["who"], "claim": r["claim"], "country": r["country"], "topic": r["topic"], "kind": r["kind"], "sells": r["sells"],
          "people": int(r["people"]), "channels": int(r["channels"]), "channel": r["channel"], "date": r["date"], "url": r["url"]}
         for r in csv.DictReader(open(os.path.join(HERE, "../../global/people.csv"), encoding="utf-8", newline=""))]
cost = sum(float(r["usd"]) for r in rows("scripts/spend.csv"))
total = {k: sum(r[k] for r in roads) for k in ("searches", "listed", "transcribed", "minutes", "used")}
for f, d in (("roads", roads), ("videos", videos), ("searches", [{"n": i + 1, "road": name[s["road"]], "words": s["words"], "results": int(s["results_asked"])} for i, s in enumerate(searches)]),
             ("totals", [{**total, "hours": round(total["minutes"] / 60, 1), "roads": len(roads), "cost_usd": round(cost, 2),
                            "as_of": AS_OF, "videos_transcribed": len(everywhere), "videos_with_notes": len({x["id"] for x in notes}), "videos_used": len(used),
                            "notes": len(notes)}]), ("notes", notes)):
    json.dump(d, open(os.path.join(out, f + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(total, f"${cost:.2f}"); print(f"as of {AS_OF}: {len(everywhere)} videos transcribed, {len({x['id'] for x in notes})} with notes ({len(notes)} notes), {len(used)} used in guides"); print("\n".join(problems) or "every transcript is listed")
