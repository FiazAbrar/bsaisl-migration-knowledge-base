import csv,difflib,glob,io,os,re,shutil,subprocess
V="/Users/rarba/Programming/brac/bits-migration/kb-videos/"; S="/Users/rarba/Programming/brac/bits-migration/kb-send/"
OTHER=re.compile(r"\b(MR|MB|SC|SK|SL|WM|WN|TR|TB|GV|GP|AV|AP)\d{4}\b")
fids=lambda p:{r["id"] for r in csv.DictReader(open(p,encoding="utf-8",newline=""))}
def other(line,base):  # ids that aren't in the version being sent, and aren't Saudi portal ids
    return [i for i in re.findall(r"\b[A-Z]{1,2}\d{4}\b",line) if i not in base and not i.startswith("SV")]
def merge(g,only=None):
    a=open(S+g+"/doc.md",encoding="utf-8").read().split("\n"); b=open(V+g+"/doc.md",encoding="utf-8").read().split("\n"); base=fids(S+g+"/facts.csv"); out=[]; kept=[]
    for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if t=="equal": out+=a[i1:i2]; continue
        new=b[j1:j2]; bad=any(other(l,base) for l in new); sv=any("SV0" in l for l in new)
        if only and not sv: out+=a[i1:i2]; continue
        if not bad: out+=new; continue
        if i2-i1==j2-j1:
            for x,y in zip(a[i1:i2],new): out.append(x if other(y,base) else y); kept+= [y[:150]] if other(y,base) else []
        else: out+=[l for l in new if not other(l,base)] if sv else a[i1:i2]; kept.append("HUNK "+" / ".join(l[:90] for l in new if other(l,base)))
    open(S+g+"/doc.md","w",encoding="utf-8").write("\n".join(out)); print(g,"left out:",*kept,sep="\n   ")
def data(g):
    for n,k in (("facts.csv","id"),("sources.csv","name")):
        raw=open(S+g+"/"+n,encoding="utf-8",newline="").read(); nl="\r\n" if "\r\n" in raw else "\n"; A=list(csv.DictReader(io.StringIO(raw))); F=list(csv.DictReader(io.StringIO(raw)).fieldnames); B=list(csv.DictReader(open(V+g+"/"+n,encoding="utf-8",newline="")))
        have={r[k] for r in A}; upd={r[k]:r for r in B}
        if n=="facts.csv":
            add=[r for r in B if r["id"].startswith("SV") and r["id"] not in have]; global files; files={x for r in add for x in (r["saved_file"] or "").split(";") if x}
            if "saudi" in g: A=[upd[r["id"]] if r["id"][:2] in("RA","RB") and r["id"] in upd else r for r in A]
        else: st={os.path.splitext(x)[0] for x in files}; add=[r for r in B if r["name"] in st and r["name"] not in have]
        b=io.StringIO(); w=csv.DictWriter(b,fieldnames=F,lineterminator=nl,extrasaction="ignore"); w.writeheader(); w.writerows(A+add); open(S+g+"/"+n,"w",encoding="utf-8",newline="").write(b.getvalue()); print(g,n,"+",len(add))
    for x in files:
        st=os.path.splitext(x)[0]
        for f in glob.glob(V+g+"/sources/"+glob.escape(st)+".*"): shutil.copy(f,S+g+"/sources/")
for g,o in (("countries/saudi-arabia",None),("global/jobs",None),("global/faq",True)): data(g); merge(g,o)
for n in ("notes.md","questions.md"): shutil.copy(V+"countries/saudi-arabia/"+n,S+"countries/saudi-arabia/"+n)
P="passes/2026-12-17-jobs-study/roads/portals-saudi"; shutil.copytree(V+P,S+P,dirs_exist_ok=True,ignore=shutil.ignore_patterns("comments.csv"))
