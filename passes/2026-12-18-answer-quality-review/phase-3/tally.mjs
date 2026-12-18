// Unblinds the graders' scores with the key and averages them. node tally.mjs <key.json>
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const key = JSON.parse(readFileSync(process.argv[2], "utf8"));
const D = ["intent","context","facts","natural","language","empathy","repetition","actionable"];
const rows = [];
for (const f of readdirSync("grading").filter(f=>/^g\d-packet-\d\.jsonl$/.test(f)))
  for (const l of readFileSync(`grading/${f}`,"utf8").split("\n").filter(s=>s.trim())) { const r=JSON.parse(l); rows.push({ grader:f.slice(0,2), bot:key[r.conv][r.reply], ...r }); }
writeFileSync("grading/unblinded.jsonl", rows.map(r=>JSON.stringify(r)).join("\n")+"\n");
const avg = (xs)=> xs.length? xs.reduce((a,b)=>a+b,0)/xs.length : NaN;
const f2 = (x)=> x.toFixed(2);
console.log("rows", rows.length, "graders", [...new Set(rows.map(r=>r.grader))].join(","));
console.log("\ndimension | baseline | updated | diff");
for (const d of [...D]) { const b=avg(rows.filter(r=>r.bot==="baseline").map(r=>r[d])), u=avg(rows.filter(r=>r.bot==="updated").map(r=>r[d])); console.log(`${d} | ${f2(b)} | ${f2(u)} | ${u-b>=0?"+":""}${f2(u-b)}`); }
const all = (bot)=> avg(rows.filter(r=>r.bot===bot).flatMap(r=>D.map(d=>r[d])));
console.log(`overall | ${f2(all("baseline"))} | ${f2(all("updated"))}`);
for (const bot of ["baseline","updated"]) { const x=rows.filter(r=>r.bot===bot); console.log(`${bot} check pass ${x.filter(r=>r.check==="pass").length}/${x.length}`); }
// per grader, to see if graders agree on direction
for (const g of [...new Set(rows.map(r=>r.grader))].sort()) { const x=rows.filter(r=>r.grader===g); const s=(bot)=>avg(x.filter(r=>r.bot===bot).flatMap(r=>D.map(d=>r[d]))); console.log(`${g}: baseline ${f2(s("baseline"))} updated ${f2(s("updated"))} pass b ${x.filter(r=>r.bot==="baseline"&&r.check==="pass").length} u ${x.filter(r=>r.bot==="updated"&&r.check==="pass").length} of ${x.length/2}`); }
// per tag
const bench = JSON.parse(readFileSync("bench.json","utf8")); const tags={};
for (const c of bench.conversations) for (const t of c.tags) (tags[t] ??= []).push(c.id);
console.log("\ntag | n conv | baseline | updated | pass b/u");
for (const [t,ids] of Object.entries(tags)) { const x=rows.filter(r=>ids.includes(r.conv)); const s=(bot)=>avg(x.filter(r=>r.bot===bot).flatMap(r=>D.map(d=>r[d]))); const p=(bot)=>x.filter(r=>r.bot===bot&&r.check==="pass").length+"/"+x.filter(r=>r.bot===bot).length; console.log(`${t} | ${ids.length} | ${f2(s("baseline"))} | ${f2(s("updated"))} | ${p("baseline")} vs ${p("updated")}`); }
// replies where both graders failed it
console.log("\nfailed by both graders:");
const byReply = {}; for (const r of rows) (byReply[`${r.conv}/${r.turn}/${r.bot}`] ??= []).push(r);
for (const [k,rs] of Object.entries(byReply)) if (rs.length>1 && rs.every(r=>r.check==="fail")) console.log(" ", k, "|", rs.map(r=>(r.problems||[]).join(" ; ")).join(" || ").slice(0,400));
