/**
 * Employer check from the command line (calls the live registers).
 *   npm run verify -- fr "orange"              check a name
 *   npm run verify -- fr --number 380129866    check a number (add a name to compare)
 *   npm run verify -- fr "orange" --json       the full result
 *   npm run verify:health                      search each source's known company; exit 1 if one fails
 */
/* biome-ignore-all lint/suspicious/noConsole: a command-line tool prints to the console */
import { parseArgs } from "node:util";
import { createVerifier, renderResult, SOURCES } from "./index.ts";
import { sourcesFor } from "./sources.ts";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    number: { type: "string" },
    json: { type: "boolean", default: false },
    lang: { type: "string", default: "en" },
  },
});

const warn = (details: Record<string, unknown>, message: string) => console.error(`  ! ${message}`, details);

async function health(): Promise<number> {
  let failed = 0;
  // The same sources the bot uses: switched on, terms reviewed, automation allowed.
  const inUse = SOURCES.filter((s) => sourcesFor(s.manifest.country).includes(s));
  for (const source of inUse) {
    const m = source.manifest;
    const unmapped: string[] = [];
    const verifier = createVerifier({
      sources: [source],
      warn: (details, message) => {
        if (message.includes("unmapped")) unmapped.push(String(details.raw));
        warn(details, message);
      },
    });
    const started = Date.now();
    const result = await verifier.check({
      country: m.country,
      ...(m.healthCheck.number ? { number: m.healthCheck.number } : {}),
      ...(m.healthCheck.name ? { nameLatin: m.healthCheck.name } : {}),
    });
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
      `${ok ? "OK  " : "FAIL"} ${m.id.padEnd(14)} ${Date.now() - started} ms  ${result.verdict}/${result.reason}`,
    );
  }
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
  const verifier = createVerifier({ warn });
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
  return 0;
}

process.exitCode = await (positionals[0] === "health" ? health() : check());
