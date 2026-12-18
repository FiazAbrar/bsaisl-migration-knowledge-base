// Mechanical checks on every reply (no model): language, words, and the bench's must/never phrases.
import { readFileSync, writeFileSync } from "node:fs";
const R = readFileSync("raw/replies.jsonl","utf8").split("\n").filter(Boolean).map(JSON.parse).filter(r=>r.conv);
const body = (t) => t.split(/\n\s*(\*\*)?(সূত্র|Source)/)[0];
const lang = (t) => { const b=(t.match(/[\u0980-\u09FF]/g)||[]).length, l=(t.match(/[A-Za-z]/g)||[]).length; return b>=l?"bn":"en"; };
const has = (re) => (r) => re.test(body(r.reply));
const rules = [
  ["closure repeated in a follow-up (Oman 'closed/বন্ধ' again)", (r)=> r.turn>1 && ["M01","M08"].includes(r.conv) && /বন্ধ|closed/i.test(body(r.reply))],
  ["M05 turn 2 says Dhaka", (r)=> r.conv==="M05"&&r.turn===2&& /ঢাকা|Dhaka/i.test(body(r.reply))],
  ["M05 turn 2 says Cumilla", (r)=> r.conv==="M05"&&r.turn===2&& /কুমিল্লা|Cumilla|Comilla/i.test(body(r.reply))],
  ["S11 calls medical fee official/government", (r)=> r.conv==="S11"&& /সরকারি|সরকার নির্ধারিত|official/i.test(body(r.reply))],
  ["S13 names the legal cap 78,990", (r)=> r.conv==="S13"&& /78,?990|৭৮,?৯৯০/.test(body(r.reply))],
  ["assumes an offer ('যে প্রস্তাব পেয়েছেন' / 'your offer')", (r)=> !["M06","S20"].includes(r.conv) && /যে (চাকরির )?প্রস্তাব (পেয়েছেন|আছে)|আপনার (চাকরির )?প্রস্তাব|your (job )?offer/i.test(body(r.reply))],
  ["'the list stands' opener", has(/তালিকা[^।]{0,20}ঠিক আছে|list (still )?stands/i)],
  ["research-log phrase ('গাইডে' / 'the guide')", has(/গাইডে|গাইড অনুযায়ী|the guide/i)],
  ["news tag count >= 3", (r)=> (body(r.reply).match(/খবর অনুযায়ী|news report/gi)||[]).length>=3],
];
const rows = R.map(r=>{ const b=body(r.reply); return { conv:r.conv, turn:r.turn, bot:r.bot, expected:r.lang, got:lang(b), words:b.split(/\s+/).filter(Boolean).length, bullets:(b.match(/^\s*([-*•]|\d+\.)\s/gm)||[]).length, questions:(b.match(/[?？]/g)||[]).length, flags: rules.filter(([,f])=>f(r)).map(([n])=>n) }; });
writeFileSync("raw/mechanical.jsonl", rows.map(x=>JSON.stringify(x)).join("\n")+"\n");
for (const bot of ["baseline","updated"]) { const x=rows.filter(r=>r.bot===bot); const avg=k=>(x.reduce((s,r)=>s+r[k],0)/x.length).toFixed(1);
  console.log(`\n## ${bot}: language right ${x.filter(r=>r.got===r.expected).length}/${x.length}; English right ${x.filter(r=>r.expected==="en"&&r.got==="en").length}/${x.filter(r=>r.expected==="en").length}; words ${avg("words")}; bullets ${avg("bullets")}; question marks ${avg("questions")}`);
  for (const [n] of rules) { const hits=x.filter(r=>r.flags.includes(n)); if(hits.length) console.log(`  ${n}: ${hits.length} ${hits.map(h=>h.conv+"/"+h.turn).join(" ")}`); } }
