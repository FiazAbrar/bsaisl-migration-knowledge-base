// How often a first draft was written again or edited, from the bot's own log (no model calls).
// The bot logs one "Reply checked" line for every AI answer: who it was for (theyAre) and each redo with its reason.
// node redo-rate.mjs <server.log>
import { readFileSync } from "node:fs";

const rows = readFileSync(process.argv[2], "utf8")
  .split("\n")
  .filter((l) => l.startsWith("{"))
  .map((l) => JSON.parse(l))
  .filter((r) => r.msg === "Reply checked");
const finding = (r) => r.theyAre === "starting" || r.theyAre === "asking";
const rate = (name, set) => {
  const redone = set.filter((r) => r.redone.length > 0);
  const again = set.filter((r) => r.redone.some((w) => !w.startsWith("edit:")));
  const edited = set.filter((r) => r.redone.some((w) => w.startsWith("edit:")));
  console.log(
    `${name}: ${set.length} replies, ${redone.length} redone (${again.length} written again, ${edited.length} edited)`,
  );
};
rate("Finding their way (starting, asking)", rows.filter(finding));
rate("Everyone else", rows.filter((r) => !finding(r)));
const why = new Map();
for (const r of rows)
  for (const w of r.redone) why.set(w.slice(0, 54), (why.get(w.slice(0, 54)) ?? 0) + 1);
console.log("\nWhy, most often first:");
for (const [w, n] of [...why].sort((a, b) => b[1] - a[1])) console.log(`  ${n}  ${w}`);
