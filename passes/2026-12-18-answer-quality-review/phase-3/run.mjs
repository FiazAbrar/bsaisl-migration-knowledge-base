// Phase 3 runner: plays bench.json against the baseline bot (port 8010, the code from before Phase 1, still running)
// and the updated bot (port 8011, Phase 1 + 2), through the same web endpoint the page uses, at the same time.
// Stops before the next conversation once the key's spend since the start reaches the cap.
// node run.mjs <bench.json> <out.jsonl> <startUsage> <capUsd>
import { appendFileSync, readFileSync } from "node:fs";

const [benchPath, OUT, startUsage, cap] = process.argv.slice(2);
const bench = JSON.parse(readFileSync(benchPath, "utf8"));
const BOTS = { baseline: "http://127.0.0.1:8010", updated: "http://127.0.0.1:8011" };
const key = /^OPENROUTER_API_KEY=(.*)$/m
  .exec(readFileSync("C:/Users/User/Desktop/Github/bsaisl-migration-knowledge-base/navigator-bot/.env", "utf8"))[1]
  .trim()
  .replace(/^["']|["']$/g, "");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (o) => appendFileSync(OUT, `${JSON.stringify(o)}\n`);

async function usage() {
  const r = await fetch("https://openrouter.ai/api/v1/key", { headers: { Authorization: `Bearer ${key}` } });
  return (await r.json()).data?.usage;
}

async function session(base) {
  const r = await fetch(`${base}/api/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  const cookie = (r.headers.get("set-cookie") ?? "").split(";")[0];
  if (!r.ok || !cookie) throw new Error(`session ${r.status}`);
  return cookie;
}

async function say(base, cookie, convId, text) {
  const body = JSON.stringify({
    id: convId,
    trigger: "submit-message",
    messages: [{ id: `m${Date.now()}${Math.random()}`, role: "user", parts: [{ type: "text", text }] }],
  });
  for (let attempt = 0; attempt < 4; attempt++) {
    const t0 = Date.now();
    const r = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body,
      signal: AbortSignal.timeout(300_000),
    });
    if (r.status === 503 || r.status === 429) {
      await sleep(6000);
      continue;
    }
    const raw = await r.text();
    const t1 = Date.now();
    let reply = "";
    for (const line of raw.split("\n")) {
      if (!line.startsWith("data:")) continue;
      try {
        const e = JSON.parse(line.slice(5).trim());
        if (e.type === "text-delta" && typeof e.delta === "string") reply += e.delta;
      } catch {}
    }
    return { status: r.status, reply: reply || raw.slice(0, 4000), ms: t1 - t0, sentAt: new Date(t0).toISOString(), doneAt: new Date(t1).toISOString() };
  }
  return { status: 503, reply: "", ms: 0, error: "busy" };
}

async function play(bot, conv) {
  const base = BOTS[bot];
  const cookie = await session(base);
  const convId = `${conv.id}-${bot}-${Date.now()}`;
  for (const [i, turn] of conv.turns.entries()) {
    const r = await say(base, cookie, convId, turn.q);
    log({ conv: conv.id, bot, turn: i + 1, q: turn.q, lang: turn.lang, ...r });
    console.log(`${conv.id} ${bot} t${i + 1}: ${r.status} ${(r.ms / 1000).toFixed(1)}s`);
    if (i < conv.turns.length - 1) await sleep((turn.gap ?? 10) * 1000);
  }
}

const start = Number(startUsage);
for (const conv of bench.conversations) {
  const spent = (await usage()) - start;
  if (spent >= Number(cap)) {
    console.log(`STOP before ${conv.id}: spent ${spent.toFixed(3)} of ${cap}`);
    log({ stop: conv.id, spent });
    break;
  }
  console.log(`-- ${conv.id} (spent so far ${spent.toFixed(3)})`);
  await Promise.all(Object.keys(BOTS).map((bot) => play(bot, conv)));
  await sleep(10_000); // let both memory updates finish before the next spend check
}
const spent = (await usage()) - start;
log({ done: true, spent });
console.log(`DONE: spent ${spent.toFixed(3)}`);
