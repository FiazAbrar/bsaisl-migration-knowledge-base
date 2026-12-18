// Phase 4 measurements (the fixed bot only; Phase 3 numbers are in ../phase-3/raw/metrics-summary.json), from the logs only (no model calls).
// Per bot: raw/<bot>-answers.jsonl (the local copy's record of each answer: time, cost, steps) and
// raw/<bot>-server.log (the bot's own log: "AI answer usage" per model call, "Editing a reply" before an edit call).
// Answers on one bot are one at a time (the runner plays each bot's turns in order), so the log lines between
// two answers belong to the second. Edit duration = answer finished − "Editing" logged.
// node metrics.mjs  → prints a summary and writes raw/per-reply.jsonl
import { readFileSync, writeFileSync } from "node:fs";

const rows = (f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const replies = rows("raw/replies.jsonl").filter((r) => r.conv);
const pct = (xs, p) => {
  const s = [...xs].sort((a, b) => a - b);
  if (s.length === 0) return NaN;
  const i = (p / 100) * (s.length - 1);
  return s[Math.floor(i)] + (s[Math.ceil(i)] - s[Math.floor(i)]) * (i - Math.floor(i));
};
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const out = [];
const summary = {};

for (const bot of ["phase4"]) {
  const answers = rows(`raw/${bot}-answers.jsonl`).filter((r) => r.type === "ai" || r.type === "ai-error");
  const log = rows(`raw/${bot}-server.log`).filter((r) => r.msg === "AI answer usage" || r.msg?.startsWith("Editing a reply"));
  let prev = 0;
  const mine = replies.filter((r) => r.bot === bot);
  for (const a of answers) {
    const end = Date.parse(a.at);
    const inside = log.filter((l) => Date.parse(l.time) > prev && Date.parse(l.time) <= end);
    prev = end;
    const calls = inside.filter((l) => l.msg === "AI answer usage");
    const editing = inside.find((l) => l.msg !== "AI answer usage");
    const mainCost = calls.reduce((s, l) => s + (l.costUsd ?? 0), 0);
    const reply = mine.find((r) => r.q === a.q && Math.abs(Date.parse(r.doneAt) - end) < 5000);
    out.push({
      bot,
      conv: reply?.conv,
      turn: reply?.turn,
      q: a.q,
      error: a.type === "ai-error" ? a.error : undefined,
      seconds: reply ? reply.ms / 1000 : a.secs,
      answerSeconds: a.secs,
      modelCalls: calls.length + (editing ? 1 : 0),
      inputTokens: calls.reduce((s, l) => s + (l.inputTokens ?? 0), 0),
      cacheReadTokens: calls.reduce((s, l) => s + (l.cacheReadTokens ?? 0), 0),
      cacheWriteTokens: calls.reduce((s, l) => s + (l.cacheWriteTokens ?? 0), 0),
      outputTokens: calls.reduce((s, l) => s + (l.outputTokens ?? 0), 0),
      edited: Boolean(editing),
      editSeconds: editing ? (end - Date.parse(editing.time)) / 1000 : 0,
      editCost: editing ? Math.max(0, (a.cost ?? 0) - mainCost) : 0,
      cost: a.cost ?? 0,
      retried: a.retried,
    });
  }
  const r = out.filter((x) => x.bot === bot && !x.error);
  const secs = r.map((x) => x.seconds);
  const edits = r.filter((x) => x.edited);
  summary[bot] = {
    replies: r.length,
    errors: out.filter((x) => x.bot === bot && x.error).length,
    latency: { mean: avg(secs), median: pct(secs, 50), p95: pct(secs, 95), max: Math.max(...secs) },
    edits: {
      count: edits.length,
      meanSeconds: edits.length ? avg(edits.map((x) => x.editSeconds)) : 0,
      maxSeconds: edits.length ? Math.max(...edits.map((x) => x.editSeconds)) : 0,
      totalCost: edits.reduce((s, x) => s + x.editCost, 0),
    },
    tokensPerReply: {
      input: avg(r.map((x) => x.inputTokens)),
      cacheRead: avg(r.map((x) => x.cacheReadTokens)),
      cacheWrite: avg(r.map((x) => x.cacheWriteTokens)),
      output: avg(r.map((x) => x.outputTokens)),
    },
    costPerReply: avg(r.map((x) => x.cost)),
    answerCostTotal: r.reduce((s, x) => s + x.cost, 0),
    retried: r.filter((x) => x.retried).length,
  };
}
writeFileSync("raw/per-reply.jsonl", `${out.map((o) => JSON.stringify(o)).join("\n")}\n`);
console.log(JSON.stringify(summary, null, 2));
