/**
 * Document eval: made-up papers, each with the verdicts that count as right, run through the real AI
 * (LLM_MODEL), the real register checks and the real agency list. It counts misses (a scam called
 * no_signs or cannot_assess) separately from false alarms (a clean paper called high).
 *
 *   npm run eval:docs                 every case
 *   npm run eval:docs -- sa-bkash     one or more cases by id
 *
 * Needs OPENROUTER_API_KEY and a Chrome or Chromium to draw the papers (CHROME=path, else Playwright's
 * headless shell or Google Chrome is looked for). The images and results go to evals/results/ (not committed).
 * Every run costs money: about 5 to 10 US cents a case on Sonnet.
 *
 * All names and numbers on the papers are made up, except the recruiting agencies, which are picked at run
 * time from BMET's licence list (an active one, a cancelled one) so check_agency has something real to find.
 */
/* biome-ignore-all lint/suspicious/noConsole: a command-line tool prints to the console */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { AgencyRegistry } from "../../src/agencies/registry.ts";
import { AiAnswerer } from "../../src/ai/answerer.ts";
import { openRouterModel } from "../../src/ai/factory.ts";
import type { AgentRisk } from "../../src/ai/verdict.ts";
import { BOT_ROOT, config as loadConfig } from "../../src/config.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { CATALOG } from "../../src/verify/catalog.ts";
import { createVerifier } from "../../src/verify/index.ts";
import { CASES, type DocCase } from "./cases.ts";

const OUT = path.join(
  BOT_ROOT,
  "evals",
  "results",
  `documents-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}`,
);

function findChrome(): string {
  if (process.env.CHROME) return process.env.CHROME;
  const pw = path.join(homedir(), "Library", "Caches", "ms-playwright");
  if (existsSync(pw)) {
    for (const d of readdirSync(pw)
      .filter((x) => x.startsWith("chromium_headless_shell"))
      .sort()
      .reverse()) {
      for (const sub of readdirSync(path.join(pw, d))) {
        const bin = path.join(pw, d, sub, "chrome-headless-shell");
        if (existsSync(bin)) return bin;
      }
    }
  }
  const mac = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (existsSync(mac)) return mac;
  throw new Error("No Chrome found: set CHROME to a Chrome or Chromium binary");
}

async function render(chrome: string, c: DocCase, html: string): Promise<Uint8Array> {
  const htmlPath = path.join(OUT, `${c.id}.html`);
  const pngPath = path.join(OUT, `${c.id}.png`);
  await writeFile(htmlPath, html);
  execFileSync(
    chrome,
    [
      "--headless",
      "--disable-gpu",
      "--hide-scrollbars",
      `--screenshot=${pngPath}`,
      "--window-size=900,1200",
      `file://${htmlPath}`,
    ],
    { stdio: "ignore" },
  );
  return new Uint8Array(await readFile(pngPath));
}

const cfg = loadConfig();
if (!cfg.ai.apiKey) throw new Error("Set OPENROUTER_API_KEY");
const kb = await KnowledgeBase.build(cfg.kb.dir);
const agencies = await AgencyRegistry.load(cfg.kb.dir);
const csv = await readFile(path.join(cfg.kb.dir, "data", "oep-agency-list-2026-10-28.csv"), "utf-8");
const pick = (status: string) => {
  const line = csv.split("\n").find((l) => l.includes(`,${status},`) && /^RL\d{4},[A-Za-z]/.test(l));
  const [rl, name] = (line ?? "RL9999,Unknown").split(",");
  return { rl: rl as string, name: name as string };
};
const agency = { active: pick("Active"), cancelled: pick("Cancelled") };

const answerer = new AiAnswerer({
  model: openRouterModel(cfg.ai.apiKey, cfg.ai.model),
  maxOutputTokens: cfg.ai.maxOutputTokens,
  timeoutMs: 120_000,
  checks: { verifier: createVerifier({}), catalog: CATALOG, agencies: () => agencies },
});

await mkdir(OUT, { recursive: true });
const chrome = findChrome();
const only = process.argv.slice(2);
const cases = only.length ? CASES.filter((c) => only.includes(c.id)) : CASES;
const rows: {
  id: string;
  expect: AgentRisk[];
  got: AgentRisk;
  agent?: AgentRisk;
  rules?: string;
  ok: boolean;
  cost: number;
  secs: number;
}[] = [];
let total = 0;
for (const c of cases) {
  const image = await render(chrome, c, c.html(agency));
  const t = Date.now();
  try {
    const a = await answerer.answer({
      channel: "web",
      userKey: `eval-${c.id}`,
      text: c.caption ?? "",
      lang: "bn",
      country: c.guide,
      kb,
      context: { profile: {}, summary: "", turns: [], overflow: undefined },
      file: { data: image, mediaType: "image/png" },
    });
    const got = a.document?.risk ?? "cannot_assess";
    const ok = c.expect.includes(got);
    const cost = a.costUsd ?? 0;
    total += cost;
    rows.push({
      id: c.id,
      expect: c.expect,
      got,
      ...(a.document?.agentRisk ? { agent: a.document.agentRisk } : {}),
      ...(a.document?.assessment ? { rules: a.document.assessment.risk } : {}),
      ok,
      cost,
      secs: (Date.now() - t) / 1000,
    });
    await writeFile(
      path.join(OUT, `${c.id}.md`),
      `# ${c.id}\n\n${c.about}\n\nexpected ${c.expect.join("/")}, got ${got}\n\n${a.text}\n\nreasons: ${(a.document?.reasons ?? []).join("; ")}\n\nsections: ${(a.trace?.sections ?? []).join("; ")}\n`,
    );
    console.log(
      `${ok ? "ok  " : "MISS"} ${c.id.padEnd(22)} expect ${c.expect.join("/").padEnd(22)} got ${got.padEnd(13)} (AI ${a.document?.agentRisk ?? "-"}, rules ${a.document?.assessment?.risk ?? "-"}) $${cost.toFixed(3)}`,
    );
  } catch (err) {
    console.log(`ERR  ${c.id}: ${(err as Error).message}`);
    rows.push({ id: c.id, expect: c.expect, got: "cannot_assess", ok: false, cost: 0, secs: 0 });
  }
}
const scams = rows.filter((r) => !r.expect.includes("no_signs") && r.expect.includes("high"));
const missed = scams.filter((r) => r.got === "no_signs" || r.got === "cannot_assess");
const clean = rows.filter((r) => r.expect.includes("no_signs"));
const alarms = clean.filter((r) => r.got === "high");
console.log(
  `\n${rows.filter((r) => r.ok).length}/${rows.length} as expected; scams missed ${missed.length}/${scams.length}; clean papers called high ${alarms.length}/${clean.length}; cost $${total.toFixed(2)}`,
);
await writeFile(path.join(OUT, "results.json"), JSON.stringify({ agency, rows, total }, null, 2));
console.log(`Replies and images: ${OUT}`);
