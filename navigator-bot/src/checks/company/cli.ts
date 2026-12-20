/**
 * Employer check from the command line (calls the live registers).
 *   npm run verify -- fr "orange"              check a name
 *   npm run verify -- fr --number 380129866    check a number (add a name to compare)
 *   npm run verify -- fr "orange" --json       the full result
 *   npm run verify:health                      search each source's known company; exit 1 if one fails
 *   npm run verify -- load [source id] [--force]   download Serbia's and Mongolia's registers into the database
 *
 * Downloaded registers (Serbia, Mongolia) need DATABASE_URL (in .env); without it they "couldn't check".
 */
/* biome-ignore-all lint/suspicious/noConsole: a command-line tool prints to the console */

import path from "node:path";
import { parseArgs } from "node:util";
import { refreshBulk } from "./bulk.ts";
import { createVerifier, renderResult, SOURCES, USER_AGENT } from "./index.ts";
import { sourcesFor } from "./sources.ts";
import type { RegisterStore } from "./types.ts";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    number: { type: "string" },
    json: { type: "boolean", default: false },
    lang: { type: "string", default: "en" },
    force: { type: "boolean", default: false },
  },
});

/** The bot's database, when DATABASE_URL is set (the command line is an entry point, so it may open it). */
async function openStore(): Promise<{ store: RegisterStore; close: () => Promise<void> } | undefined> {
  if (!process.env.DATABASE_URL) return undefined;
  const { openDatabase } = await import("../../db/client.ts");
  const { PgRegisterStore } = await import("../../db/register-store.ts");
  const database = await openDatabase({ url: process.env.DATABASE_URL, dataDir: path.resolve("data") });
  return { store: new PgRegisterStore(database.db), close: () => database.close() };
}

async function load(): Promise<number> {
  const opened = await openStore();
  if (!opened) {
    console.log("DATABASE_URL is not set: nowhere to load the registers into.");
    return 2;
  }
  const only = positionals.slice(1);
  const outcomes = await refreshBulk({
    sources: SOURCES,
    store: opened.store,
    userAgent: USER_AGENT,
    force: values.force,
    ...(only.length ? { only } : {}),
    log: (details, message) => console.log(`  ${message}`, details),
  });
  for (const o of outcomes)
    console.log(`${o.action.padEnd(7)} ${o.sourceId.padEnd(10)} ${o.rows ?? ""} ${o.error ?? ""}`);
  await opened.close();
  return outcomes.some((o) => o.action === "failed") ? 1 : 0;
}

const warn = (details: Record<string, unknown>, message: string) => console.error(`  ! ${message}`, details);

/** How long the health check waits before trying an unavailable register again. */
const UNAVAILABLE_PAUSE_MS = 30_000;

async function health(): Promise<number> {
  let failed = 0;
  const opened = await openStore();
  // The same sources the bot uses: switched on, terms reviewed, automation allowed.
  const inUse = SOURCES.filter((s) => sourcesFor(s.manifest.country).includes(s));
  for (const source of inUse) {
    const m = source.manifest;
    // A downloaded register lives in the bot's database; without DATABASE_URL (the daily GitHub run) it is
    // skipped. The bot logs every load and every failed load.
    if (source.bulk && !opened) {
      console.log(`SKIP ${m.id.padEnd(14)} no database here (the bot checks it after each load)`);
      continue;
    }
    if (process.env.GITHUB_ACTIONS === "true" && m.healthCheck.notFromGitHub) {
      console.log(`SKIP ${m.id.padEnd(14)} ${m.healthCheck.notFromGitHub}`);
      continue;
    }
    const unmapped: string[] = [];
    const verifier = createVerifier({
      sources: [source],
      ...(opened ? { store: opened.store } : {}),
      warn: (details, message) => {
        if (message.includes("unmapped")) unmapped.push(String(details.raw));
        warn(details, message);
      },
    });
    const started = Date.now();
    const query = {
      country: m.country,
      ...(m.healthCheck.number ? { number: m.healthCheck.number } : {}),
      ...(m.healthCheck.name ? { nameLatin: m.healthCheck.name } : {}),
    };
    let result = await verifier.check(query);
    // A register that is only busy or briefly down (429, 5xx, a timeout, already retried once at once) gets one
    // more try after a pause, so a short outage doesn't fail the day; a changed page fails at once.
    let retried = false;
    if (result.reason === "source_unavailable") {
      await new Promise((r) => setTimeout(r, UNAVAILABLE_PAUSE_MS));
      result = await verifier.check(query);
      retried = true;
    }
    const found = result.sources.some((s) =>
      s.candidates.some((c) => c.record.id === m.healthCheck.expectId),
    );
    const shapeOk = result.sources.every((s) =>
      s.candidates.every((c) => c.record.name && c.record.id && c.record.statusRaw && c.record.sourceUrl),
    );
    // The known company must come back active, with every status value understood: a renamed or
    // missing status field would otherwise turn every answer into "couldn't confirm" unnoticed.
    const ok = found && shapeOk && result.verdict === "found_active" && unmapped.length === 0;
    if (!ok) failed++;
    console.log(
      `${ok ? "OK  " : "FAIL"} ${m.id.padEnd(14)} ${Date.now() - started} ms  ${result.verdict}/${result.reason}${retried ? " (tried again after a pause)" : ""}`,
    );
  }
  await opened?.close();
  return failed ? 1 : 0;
}

async function check(): Promise<number> {
  const [country, ...nameParts] = positionals;
  const name = nameParts.join(" ").trim();
  if (!country || (!name && !values.number)) {
    console.log(
      'Usage: npm run verify -- <country id, e.g. fr> "<company name>" [--number <registration number>]',
    );
    return 2;
  }
  const opened = await openStore();
  const verifier = createVerifier({ warn, ...(opened ? { store: opened.store } : {}) });
  const result = await verifier.check({
    country,
    ...(values.number ? { number: values.number } : {}),
    ...(name ? { nameLatin: name } : {}),
  });
  if (values.json) console.log(JSON.stringify(result, null, 2));
  else {
    const lang = values.lang === "bn" ? "bn" : "en";
    console.log(
      renderResult(
        result,
        sourcesFor(country).map((s) => s.manifest),
        lang,
      ),
    );
  }
  await opened?.close();
  return 0;
}

process.exitCode = await (positionals[0] === "health"
  ? health()
  : positionals[0] === "load"
    ? load()
    : check());
