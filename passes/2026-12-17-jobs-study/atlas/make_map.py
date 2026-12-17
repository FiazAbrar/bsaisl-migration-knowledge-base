"""Write atlas/VIDEO-MAP.md from probes.txt, found.csv and questions.csv."""
import csv, os, collections, glob
H=os.path.dirname(os.path.abspath(__file__))
Q=list(csv.DictReader(open(H+"/questions.csv",encoding="utf-8"))); F=list(csv.DictReader(open(H+"/found.csv",encoding="utf-8")))
P=[l.strip().split("|",1) for l in open(H+"/probes.txt",encoding="utf-8") if "|" in l]; T=list(dict.fromkeys(p[0] for p in P))
n=collections.Counter(r["type"][:2] for r in Q if r["by"] in("person","screen")); w=collections.Counter(r["type"][:2] for r in Q if r["by"] in("person","screen") and r["weight"]=="3")
# what I saw when I read the titles: good, thin, none; how far to trust; what to take from it
N={"01":("none","No one films the wait itself. Viewers' comments are full of it.","Comments under visa videos; what is said at each month of delay"),
"02":("good","Often a travel shop's channel","Each check, step by step, for every country; what a false result looks like"),
"03":("good","Some sell 'direct' visas","Signs that the company on the visa only lends men out"),
"04":("none","Brokers don't confess on YouTube. Sermons and comedy come up instead","What their adverts and TV hidden cameras show. The rest needs interviews"),
"05":("good","TV stations; old episodes: say the year","The trick step by step, prices, names only as reported"),
"06":("thin","Police and TV; arrests aren't guilt","How the ring worked, how people found the police"),
"07":("thin","Lawyers explain; almost no one shows money coming back","Who got money back, how much, how long, with which paper"),
"08":("good","Training centres sell courses","What is asked, how the day goes, who fails"),
"09":("good","Workers; cheerful ones are over-represented","What the body does all day: heat, height, weight, hours"),
"10":("good","Some are company adverts","Men to a room, water, kitchen, distance"),
"11":("good","Workers; few show a payslip","Pay after cuts, month by month"),
"12":("thin","Presenters on the rules; few winners","Where the claim is made, how long, what was paid"),
"13":("thin","One or two men in Singapore know it well","What to do in the first hour, the doctor's paper, what was paid"),
"14":("good","Presenters; families rarely","Papers, days, who pays, what the family received"),
"15":("thin","TV; few prisoners speak","First phone call, papers, days held, how the ticket came"),
"16":("good","Presenters there; rules change fast","Steps, cost, the ban, for each country"),
"17":("good","Filmed on a phone; rules change fast","Each screen of the transfer"),
"18":("good","The biggest group. The answer is on the screen, not in the sound","How to open an account and do each task, checked against the official site"),
"19":("thin","TV clips; embassies use Facebook more","Answers given in public, with the date"),
"20":("thin","MOM and others post more on their own sites","Official rules in Bangla"),
"21":("good","TV picks the worst cases","How she was recruited, who helped her out, and the good houses too"),
"22":("good","Some channels recruit","Targets, dormitory, pay, how the interview goes"),
"23":("good","Long talk shows; entertainment","Who holds the money, what families agree beforehand"),
"24":("none","Songs and sermons. Real voices are missing","Interviews, not YouTube"),
"25":("thin","Short TV clips at the airport","What went wrong first; asked again a year later is rare"),
"26":("good","'Ten ideas' videos are useless; farm visits are good","Money put in, money lost, years"),
"27":("thin","Motivation talk","The same money used at home"),
"28":("thin","Bank loan how-tos are many; debt stories few","Real terms, guarantor, what happens when a payment is missed"),
"29":("good","Apps advertise","Closed accounts, false apps, real rates"),
"30":("good","Some sell false corrections","The lawful correction, days and cost"),
"31":("good","Doctors are good; 'contact medical' sellers are fraud","What fails a person, treatment, testing again"),
"32":("good","'Airport contract' sellers are fraud","Questions asked, papers, why people are stopped"),
"33":("good","Rules change each July","What is free, what they ask for, harassment"),
"34":("good","Teachers","The fifty words a man needs in week one"),
"35":("thin","TV good news; trainees rarely","Machines, teachers, who got a job, what the paper was worth"),
"36":("thin","Presenters","How a helper became an electrician, years, pay"),
"37":("good","Workers and schools","Lessons, tries, cost, the computer test"),
"38":("good","Riders film themselves","Real income after fuel, fines and rent; crashes"),
"39":("good","Many are consultancies","Weeks without work, hours, fees"),
"40":("none","Search words failed; TV has some","Promise, payment, excuse, what was recovered"),
"41":("good","TV and survivors","The first message, the move, the way out"),
"42":("good","TV; families","The paper signed, who sent him, who got out"),
"43":("good","TV and survivors. Hold back route details","Recruiter, price, what the family was told"),
"44":("good","News, fast and often wrong a month later","Only dates and decisions, then checked"),
"45":("none","Search words failed; talk shows exist","Experts' reasons, not facts"),
"46":("good","Al Jazeera, DW, BBC: well checked","Money trail above the village: officials, agencies, employers"),
"47":("good","Nepali, Indian, Pakistani workers in the same companies","Same company, same room, another price: proof of what is overpaid"),
"48":("thin","Recruiters film interviews as adverts","What employers test for"),
"49":("good","IOM's film is good; the rest is drama","How others explain it simply"),
"50":("good","Lawyers also look for clients","Which law, which court, cost, papers"),
"51":("good","Evidence of what sellers say, never advice","What is promised, the words used, prices asked: so the bot knows the pitch"),
"52":("none","Search words failed","What people do differently the second time"),
"53":("good","Small channels","That it is illegal, and how it ends"),
"54":("good","Screen recordings for Saudi","How to read your own contract before and after"),
"55":("none","Nothing useful came up","Ask people, or TV reports"),
"56":("thin","Agencies","Real pay and exams for nurses and caregivers"),
"57":("good","One man's channel follows BOESL closely","Being called, cost with proof, waiting"),
"58":("good","Agencies","Age limits by country and job"),
"59":("thin","Short clips","Where checks happen; nothing that helps hiding"),
"60":("good","Presenters, dates wrong at times","What was applied for and what was received")}
G=[("A. Portals, apps and checking papers",["18","02","03","54","17","30"]),("B. Scams, brokers, agencies, getting money back",["01","04","05","06","07","40","50","51","53","45"]),
("C. Getting ready and leaving: skills, TTC, tests, medical, airport",["08","31","32","33","34","35","36","37","57","58","28","49"]),("D. The work and the money",["09","10","11","12","13","38","39","47","48","29","52","55"]),
("E. Trouble: jail, papers ended, held, death",["14","15","16","59","41","42","43","19","20","60"]),("F. Women",["21","22","56"]),("G. Family, mind, coming home",["23","24","25","26","27"]),("H. The bigger picture",["44","46"])]
assert sorted(x for _,t in G for x in t)==sorted(t[:2] for t in T)
name={t[:2]:t[3:] for t in T}; vids=collections.defaultdict(set); [vids[r["type"][:2]].add(r["id"]) for r in F]
o=["# What kinds of video can teach the bot something","","17 December 2026. Sixty kinds, each tried on YouTube. **Questions** is how many of our 2,630 open questions a video of that kind might answer, and how many of those change whether someone goes, pays or stays safe. A cheap AI model sorted them, so it is a guide for choosing, not a fact. **There?** is my reading of the titles that came up; nobody has watched them yet.",""]
for g,t in G:
    o+=[f"## {g}","",f"Questions: {sum(n[x] for x in t)}, of which {sum(w[x] for x in t)} serious.","","| Kind | There? | Questions (serious) | What to take from it | Careful |","|---|---|---|---|---|"]
    for x in t: a,b,c=N[x]; o.append(f"| {name[x]} | {a} | {n[x]} ({w[x]}) | {c} | {b} |")
    o.append("")
    print(g,sum(n[x] for x in t),sum(w[x] for x in t),"good",sum(N[x][0]=="good" for x in t),"of",len(t))
none=n[""]; print("no kind given",none)
open(H+"/VIDEO-MAP.md","w",encoding="utf-8").write("\n".join(o)+"\n")
print({k:[name[x] for x in name if N[x][0]==k] for k in("none",)})
import json, sys
if len(sys.argv) > 1:  # the same list for the dashboard
    say = {"good": "Plenty", "thin": "A little", "none": "Almost nothing"}
    json.dump([{"group": g[3:], "kind": name[x], "there": say[N[x][0]], "questions": n[x], "serious": w[x], "take": N[x][2], "careful": N[x][1]} for g, t in G for x in t], open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
