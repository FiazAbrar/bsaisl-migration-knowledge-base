// Sorts each redone reply of both runs by whether its edit protected the person or only polished the wording.
// Reads the bot's logs only (no model calls). node sort-edits.mjs
import { readFileSync } from "node:fs";

/** Reasons whose miss could cost the person money, a step or the whole way: the edit is needed. */
const NEEDED = [
  ["no-road", "the way to the flight left out"],
  ["edit: Take out prices, pay and debts", "prices or debts given to a beginner"],
  ["edit: Explain how to register on OEP", "registering named without how"],
  ["edit: Registering on OEP has a government fee", "registering called free"],
  ["edit: If it tells them to get or start a police clearance", "police clearance too early"],
  ["edit: Where it speaks of the police clearance", "police clearance too early"],
  ["edit: Add this in one or two short sentences", "a rule for women left out"],
  ["edit: The largest cost is missing", "the agency's charge left out"],
  ["edit: Add one line to the list", "a paper missing from the list"],
  ["edit: They have this list from your last reply", "the list given twice"],
];
/** Reasons about wording, length or form: the reply was usable without the edit. */
const COSMETIC = [
  ["edit: Say these without any date", "a date, year or news word"],
  ["edit: Make the whole reply shorter", "too long"],
  ["edit: Make it shorter", "too long"],
  ["edit: These sound like orders", "orders"],
  ["edit: Keep one question only", "two questions"],
  ["edit: Write the bullets", "bullets"],
  ["edit: Take out the remark that the guide", "\"the guide has nothing\""],
  ["edit: Take out the sentences that say something in an earlier reply was wrong", "a correction"],
  ["edit: Take out the age limit", "an age limit"],
  ["edit: Take out what it says about women", "women, unasked"],
];
const label = (w, list) => list.find(([p]) => w.startsWith(p))?.[1];

const runs = ["raw/server.log", "raw2/server.log"].flatMap((f, run) =>
  readFileSync(f, "utf8")
    .split("\n")
    .filter((l) => l.startsWith("{"))
    .map((l) => JSON.parse(l))
    .filter((r) => r.msg === "Reply checked")
    .map((r, i) => ({ ...r, id: `run ${run + 1} reply ${i + 1}` })),
);
let needed = 0;
let cosmetic = 0;
let unsorted = 0;
for (const r of runs) {
  if (r.redone.length === 0) continue;
  const why = r.redone.map((w) => label(w, NEEDED) ?? label(w, COSMETIC) ?? `? ${w.slice(0, 60)}`);
  const need = r.redone.some((w) => label(w, NEEDED));
  const all = r.redone.every((w) => label(w, NEEDED) || label(w, COSMETIC));
  if (need) needed++;
  else if (all) cosmetic++;
  else unsorted++;
  console.log(`${r.id}: ${need ? "NEEDED  " : "cosmetic"}  ${why.join("; ")}`);
}
console.log(`\n${runs.length} replies: ${runs.length - needed - cosmetic - unsorted} sent as written, ${needed} edits needed, ${cosmetic} cosmetic only, ${unsorted} unsorted`);
