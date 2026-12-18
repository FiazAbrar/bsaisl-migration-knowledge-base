// Blind packets for Phase 4: Phase 3's updated bot against the fixed bot, as "A" and "B" in an order fixed by a hash
// of the conversation id (a different salt from Phase 3). The key goes to a file the graders are not given.
// node packets.mjs <keyOut>
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const keyOut = process.argv[2];
const bench = JSON.parse(readFileSync("bench.json", "utf8"));
const rows = (f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.conv);
const replies = [
  ...rows("../phase-3/raw/replies.jsonl").filter((r) => r.bot === "updated").map((r) => ({ ...r, bot: "phase3" })),
  ...rows("raw/replies.jsonl"),
];
const key = {};
const parts = { 1: [], 2: [] };
bench.conversations.forEach((conv, n) => {
  const flip = createHash("sha256").update(`phase4:${conv.id}`).digest()[0] % 2 === 1;
  key[conv.id] = flip ? { A: "phase4", B: "phase3" } : { A: "phase3", B: "phase4" };
  const lines = [`## ${conv.id}`, ""];
  conv.turns.forEach((t, i) => {
    lines.push(`### Turn ${i + 1}`, "", `**Person:** ${t.q}`, "", `**Reply language expected:** ${t.lang === "en" ? "English" : "Bangla"}`, "", `**What a good reply does:** ${t.check}`, "");
    for (const label of ["A", "B"]) {
      const r = replies.find((x) => x.conv === conv.id && x.bot === key[conv.id][label] && x.turn === i + 1);
      lines.push(`**Reply ${label}:**`, "", "````", r ? (r.status === 200 ? r.reply : `(error ${r.status}) ${r.reply}`) : "(no reply: not run)", "````", "");
    }
  });
  parts[n < 15 ? 1 : 2].push(lines.join("\n"));
});
mkdirSync("grading", { recursive: true });
for (const p of [1, 2]) writeFileSync(`grading/packet-${p}.md`, `# Grading packet ${p}\n\n${parts[p].join("\n\n")}\n`);
writeFileSync(keyOut, JSON.stringify(key, null, 2));
console.log("packets written; key at", keyOut);
