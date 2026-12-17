import csv,glob,importlib.util,os,sys,re
R="/Users/rarba/Programming/brac/bits-migration/kb-chains/"; os.chdir(R+"countries/italy"); sys.path.insert(0,R+"tools"); sys.argv=["facts.py"]
src=open(R+"tools/facts.py",encoding="utf-8").read(); m={"__file__":R+"tools/facts.py","__name__":"x"}; exec(compile(src.split('if __name__')[0],"facts","exec"),m)
f=[m[k] for k in m if callable(m[k]) and k in("norm","normalise","normalize","squash","clean","flat")]; print([k for k in m if callable(m[k])][:40]); g=m["norm"]
bad=[];tot=0;cache={}
for fc in glob.glob(R+"countries/*/facts.csv")+glob.glob(R+"global/*/facts.csv"):
    d=os.path.dirname(fc)
    for r in csv.DictReader(open(fc,encoding="utf-8",newline="")):
        x=[y for y in (r["saved_file"] or "").split(";") if y.startswith("yt-")]
        if not x: continue
        tot+=1; x=d+"/sources/"+x[0]
        if x not in cache: cache[x]=g(open(x,encoding="utf-8").read()) if os.path.exists(x) else ""
        parts=[p for p in re.split(r"\s*(?:\.\.\.|…)\s*",r["quote"]) if p.strip()]
        if not all(g(p) in cache[x] for p in parts): bad.append((os.path.basename(d),r["id"],os.path.basename(x),r["quote"][:70]))
print(tot,"checked;",len(bad),"not found"); [print(b) for b in bad[:40]]
