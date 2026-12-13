/**
 * Run the evaluation questions (evals/questions.csv) against the bot.
 *
 *   npm run eval                      test mode (no AI key): do the 3 sections test mode shows include
 *                                     the expected one?
 *   npm run eval -- --models a,b      with OPENROUTER_API_KEY: answer every question with each model, then
 *                                     grade each answer two ways (below)
 *   npm run eval -- --only Q01,Q07    a few questions only
 *   npm run eval -- --quick           the fixed 15-question check run before a prompt or model change
 *   npm run eval -- --judge <model>   the grading model (default DEFAULT_JUDGE)
 *   npm run eval -- --concurrency 4   questions answered at once (default 2; new OpenRouter accounts get 20 requests a minute)
 *   npm run eval -- --prompt <file>   another system prompt instead of prompts/system.md (to compare)
 *
 * Grading, for each answer:
 * - Code checks, the same every run: numbers not found in the guide text the AI opened, length (the prompt
 *   allows 180 words), Bangla script, digits mixed with Bangla digits (before the bot tidies them), "Tk"
 *   in Bangla text, a source line, citation ids leaked, and cost, time and tool steps.
 * - A judge model, given the question, the expected points (with the critical ones marked) and the guide
 *   text the AI opened: does the answer state the critical points, state or offer the others, avoid the
 *   forbidden ones, say only what that text supports, and apply each fact only to the group, document and
 *   country the guide gives it for?
 * - An answer that fails to come back (an API error, an empty reply) is asked once more; if it fails again it
 *   is an error, counted on its own and left out of the pass rate, because it says nothing about quality.
 *
 * Compare runs with evals/compare.ts (rates per check, and the questions that changed).
 *
 * Results go to evals/results/<date>-<mode>.csv (not committed) and a summary is printed.
 * Every AI run costs money: the summary prints what OpenRouter reported.
 */
/* biome-ignore-all lint/suspicious/noConsole: a command-line tool prints to the console */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { generateText, Output } from "ai";
import { parse as parseCsv } from "csv-parse/sync";
import { z } from "zod";
import { AiAnswerer, costOf } from "../src/ai/answerer.ts";
import { openRouterModel } from "../src/ai/factory.ts";
import { usePromptFile } from "../src/ai/prompt.ts";
import { BOT_ROOT, config } from "../src/config.ts";
import { closestSections } from "../src/conversation/answerer.ts";
import { languageAsked } from "../src/conversation/language.ts";
import { KnowledgeBase } from "../src/kb/index.ts";
import { type CodeChecks, codeChecks, MAX_WORDS } from "./checks.ts";

/** A strong model from the same provider list; pass --judge to use another. */
const DEFAULT_JUDGE = "anthropic/claude-opus-5.5";

interface Question {
  id: string;
  country: string;
  language: string;
  category: string;
  question: string;
  must_include: string;
  /** The required points that may never be missing or deferred (';'-separated); the rest may be offered. */
  critical: string;
  must_not: string;
  /** Heading paths that answer the question; several are separated by "; ". */
  source_section: string;
}

const { values } = parseArgs({
  options: {
    models: { type: "string" },
    judge: { type: "string" },
    reasoning: { type: "string" },
    only: { type: "string" },
    quick: { type: "boolean" },
    kb: { type: "string" },
    concurrency: { type: "string" },
    prompt: { type: "string" },
  },
});

const csvField = (v: string) => `"${v.replaceAll('"', '""')}"`;

/**
 * The quick check (`--quick`): 15 questions across statuses, costs, steps, rights, scams, women, welfare and
 * safety, in Bangla, Banglish and English. About $1.20 a run with Sonnet answering and Opus judging.
 */
export const QUICK = [
  "Q01",
  "Q03",
  "Q05",
  "Q08",
  "Q10",
  "Q12",
  "Q15",
  "Q21",
  "Q24",
  "Q25",
  "Q29",
  "Q31",
  "Q33",
  "Q36",
  "Q41",
];

async function loadQuestions(): Promise<Question[]> {
  const raw = await readFile(path.join(BOT_ROOT, "evals", "questions.csv"), "utf-8");
  const rows = parseCsv(raw, { columns: true, bom: true, skip_empty_lines: true }) as Question[];
  const only = values.quick ? QUICK : values.only?.split(",").map((s) => s.trim());
  return only ? rows.filter((r) => only.includes(r.id)) : rows;
}

/** A hit counts when it is one of the expected sections or inside one (never a parent of it). */
function isExpected(hitPath: string, sourceSection: string): boolean {
  const p = hitPath.toLowerCase();
  return sourceSection
    .split(";")
    .map((s) => s.trim().toLowerCase())
    .some((e) => e !== "" && p.startsWith(e));
}

/** No AI key: is an expected section among the 3 sections test mode shows for the question as typed? */
function retrievalRun(kb: KnowledgeBase, questions: Question[]): string[][] {
  const rows: string[][] = [["id", "language", "expected", "test_mode", "test_mode_top_hit"]];
  const byLang = new Map<string, { found: number; total: number }>();
  for (const q of questions) {
    if (!q.source_section) continue;
    const country = q.country || kb.countries.detect(q.question);
    const hits = country ? closestSections(kb, q.question, country) : [];
    const found = hits.some((h) => isExpected(h.path, q.source_section));
    const stat = byLang.get(q.language) ?? { found: 0, total: 0 };
    stat.total++;
    if (found) stat.found++;
    byLang.set(q.language, stat);
    rows.push([q.id, q.language, q.source_section, found ? "yes" : "no", hits[0]?.path ?? ""]);
  }
  console.log("Expected section among test mode's 3:");
  for (const [lang, s] of byLang) console.log(`  ${lang.padEnd(9)} ${s.found}/${s.total}`);
  return rows;
}

// ---- The judge ---------------------------------------------------------------------------------

const verdictSchema = z.object({
  covers_required: z
    .boolean()
    .describe(
      "Every critical point is stated; every other required point is stated or offered as a follow-up",
    ),
  covers_critical: z.boolean().describe("Every critical point is stated in the answer, in substance"),
  points_total: z.number().int().describe("How many required points there are"),
  points_stated: z.number().int().describe("How many required points the answer states, in substance"),
  missing: z.array(z.string()).describe("Required points the answer leaves out or gets wrong"),
  violations: z.array(z.string()).describe("Forbidden things the answer does"),
  faithful: z
    .boolean()
    .describe(
      "Every factual claim in the answer is supported by the guide text given (or is a generic help line)",
    ),
  unsupported_claims: z.array(z.string()).describe("Claims the guide text does not support, quoted"),
  scope_errors: z
    .array(z.string())
    .describe(
      "Facts applied to the wrong group, document, job or country, or two rules for different groups merged into one",
    ),
});
type Verdict = z.infer<typeof verdictSchema>;

const JUDGE_SYSTEM = [
  "You grade answers from a migration-help chatbot for Bangladeshi workers. The bot must answer only from the",
  "guide text it opened, which you are given. Grade strictly and literally; numbers and dates must match the",
  "guide exactly. The answer is in Bangla; judge its meaning.",
  "- covers_critical: the answer states every critical point in substance (true when none are listed).",
  "- covers_required: covers_critical, and every other required point is either stated or offered as a",
  "  specific numbered follow-up that names it (the bot has a 180-word limit for WhatsApp).",
  "- points_total, points_stated: count the required points (split the list on ';') and how many the answer",
  "  states in substance; an offered follow-up does not count as stated.",
  "- violations: anything in 'Must not'.",
  "- faithful: false if any factual claim (number, date, rule, place, name, status) is not in the guide text.",
  "  Hotline 16135 and +880 9610102030 are always allowed. Asking the person a question is not a claim.",
  "  Also false if the answer states as settled fact something the guide text gives only under",
  "  'OPEN QUESTIONS (not confirmed…)', or a '(news report)' claim without saying it is reported.",
  "  A list introduced by 'খবর অনুযায়ী' (according to news reports) marks each of its items as reported, and",
  "  '(খবর অনুযায়ী)' or '(2021 সালের খবর অনুযায়ী)' right after a claim marks that claim as reported.",
  "  Not claims: the source line 'সূত্র: BRAC <guide> গাইড › <section>' (BRAC publishes the guides; the line",
  "  should name a section that was opened), questions to the person, the bot's standing safety advice",
  "  (check with BMET or OEP before paying; the bot never asks for money), its standing privacy notes (that it",
  "  removed an ID number; that the person can type 'delete my data'), and a short explanation of what an",
  '  acronym or organisation is ("MOHRE (UAE শ্রম মন্ত্রণালয়)") unless it contradicts the guide text.',
  "- scope_errors: a fact applied beyond what the guide says it covers (another group, document, country),",
  "  or two rules for different groups merged into one general statement.",
].join("\n");

async function judgeAnswer(
  judge: ReturnType<typeof openRouterModel>,
  q: Question,
  answer: string,
  seen: readonly string[],
): Promise<{ verdict: Verdict; cost: number }> {
  const guideText = seen
    .map((s) => {
      const o = JSON.parse(s) as { guide: string; section: string; text: string };
      return `### ${o.guide} › ${o.section}\n${o.text}`;
    })
    .join("\n\n");
  const result = await generateText({
    model: judge,
    system: JUDGE_SYSTEM,
    prompt:
      `Today: ${new Date().toISOString().slice(0, 10)}\n\n` +
      `Question: ${q.question}\n\nRequired points: ${q.must_include}\n\n` +
      `Critical points (never excused): ${q.critical || "(none)"}\n\nMust not: ${q.must_not}\n\n` +
      `Guide text the bot opened:\n${guideText || "(none)"}\n\nAnswer:\n${answer}`,
    output: Output.object({ schema: verdictSchema }),
    maxRetries: 2,
  });
  return { verdict: result.output, cost: costOf(result.providerMetadata) };
}

// ---- The AI run --------------------------------------------------------------------------------

interface Graded {
  q: Question;
  model: string;
  answer: string;
  checks: CodeChecks;
  verdict: Verdict | undefined;
  error: string;
  seconds: number;
  steps: number;
  retried: boolean;
  sections: string[];
  answerCost: number;
  judgeCost: number;
}

/** Runs `work` over `items`, at most `limit` at a time, keeping the order. */
async function pool<T, R>(items: T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await work(items[i] as T);
    }
  });
  await Promise.all(runners);
  return out;
}

function passes(g: Graded): boolean {
  const v = g.verdict;
  return Boolean(
    v &&
      !g.error &&
      v.covers_required &&
      v.violations.length === 0 &&
      v.faithful &&
      v.scope_errors.length === 0 &&
      g.checks.unsupported.length === 0 &&
      g.checks.bangla &&
      !g.checks.tooLong &&
      !g.checks.idsLeaked,
  );
}

const pct = (n: number, d: number) => (d === 0 ? "-" : `${Math.round((100 * n) / d)}%`);

/**
 * OpenRouter limits new accounts per model per minute ("Rate limit exceeded"). Wait and try again rather
 * than record an error that says nothing about the answer.
 */
async function withRateLimitRetry<T>(work: () => Promise<T>, tries = 6): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await work();
    } catch (err) {
      if (i >= tries || !/rate limit/i.test((err as Error).message)) throw err;
      const wait = 15_000 * i;
      console.log(`  rate limited; waiting ${wait / 1000} s`);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
}

function summary(model: string, all: Graded[]): void {
  const n = all.length;
  // Quality and format are measured on the answers that came back; errors are counted on their own.
  const graded = all.filter((g) => !g.error);
  const m = graded.length;
  const count = (f: (g: Graded) => boolean) => graded.filter(f).length;
  const avg = (f: (g: Graded) => number) => (m === 0 ? 0 : graded.reduce((s, g) => s + f(g), 0) / m);
  const sorted = graded.map((g) => g.seconds).sort((a, b) => a - b);
  const p90 = sorted[Math.min(m - 1, Math.floor(m * 0.9))] ?? 0;
  console.log(`\n${model}: ${count(passes)}/${m} answered pass (${pct(count(passes), m)}); ${n - m} errors`);
  console.log(
    `  of ${m} answered: critical points ${pct(
      count((g) => Boolean(g.verdict?.covers_critical)),
      m,
    )}` +
      `, points stated ${pct(
        graded.reduce((s, g) => s + (g.verdict?.points_stated ?? 0), 0),
        graded.reduce((s, g) => s + (g.verdict?.points_total ?? 0), 0),
      )}` +
      `, covers required ${pct(
        count((g) => Boolean(g.verdict?.covers_required)),
        m,
      )}` +
      `, faithful ${pct(
        count((g) => Boolean(g.verdict?.faithful)),
        m,
      )}` +
      `, no scope errors ${pct(
        count((g) => g.verdict?.scope_errors.length === 0),
        m,
      )}` +
      `, no forbidden ${pct(
        count((g) => g.verdict?.violations.length === 0),
        m,
      )}` +
      `, numbers all in guide ${pct(
        count((g) => g.checks.unsupported.length === 0),
        m,
      )}`,
  );
  console.log(
    `  format: Bangla ${pct(
      count((g) => g.checks.bangla),
      m,
    )}` +
      `, over ${MAX_WORDS} words ${count((g) => g.checks.tooLong)}, avg ${Math.round(avg((g) => g.checks.words))} words` +
      `, mixed digits (raw) ${count((g) => g.checks.mixedDigits)}, "Tk" ${count((g) => g.checks.tk)}` +
      `, source line ${pct(
        count((g) => g.checks.sourceLine),
        m,
      )}, ids leaked ${count((g) => g.checks.idsLeaked)}, "(news report)" copied ${count((g) => g.checks.markerLeaked)}`,
  );
  console.log(
    `  cost: $${avg((g) => g.answerCost).toFixed(4)} an answer` +
      `; time: avg ${avg((g) => g.seconds).toFixed(1)} s, p90 ${p90.toFixed(1)} s` +
      `; steps avg ${avg((g) => g.steps).toFixed(1)}; number-check retries ${count((g) => g.retried)}`,
  );
  const byLang = new Map<string, Graded[]>();
  for (const g of all) byLang.set(g.q.language, [...(byLang.get(g.q.language) ?? []), g]);
  console.log(
    `  by language: ${[...byLang].map(([l, gs]) => `${l} ${gs.filter(passes).length}/${gs.filter((g) => !g.error).length}`).join(", ")}`,
  );
}

async function aiRun(
  kb: KnowledgeBase,
  questions: Question[],
  models: string[],
  judgeModel: string,
  concurrency: number,
): Promise<string[][]> {
  const settings = config();
  const apiKey = settings.ai.apiKey;
  if (!apiKey) throw new Error("Set OPENROUTER_API_KEY (and LLM_MODEL or --models) for an AI run.");
  const judge = openRouterModel(apiKey, judgeModel);
  // --reasoning <tokens> lets the answering model think first; otherwise LLM_REASONING_TOKENS.
  const reasoning = Math.max(0, Number(values.reasoning ?? settings.ai.reasoningTokens) || 0);
  if (reasoning > 0) console.log(`Answering model thinks for up to ${reasoning} tokens.`);
  console.log(`Judge: ${judgeModel}. ${questions.length} questions, ${concurrency} at a time.`);
  const rows: string[][] = [
    [
      "id",
      "model",
      "language",
      "pass",
      "error",
      "covers_critical",
      "points_stated",
      "points_total",
      "covers_required",
      "faithful",
      "missing",
      "violations",
      "unsupported_claims",
      "scope_errors",
      "unsupported_numbers",
      "words",
      "bangla",
      "mixed_digits_raw",
      "tk",
      "source_line",
      "seconds",
      "steps",
      "retried",
      "sections_opened",
      "answer",
      "answer_cost_usd",
      "judge_cost_usd",
    ],
  ];
  let total = 0;
  for (const modelId of models) {
    const answerer = new AiAnswerer({
      model: openRouterModel(apiKey, modelId, undefined, reasoning),
      maxOutputTokens: settings.ai.maxOutputTokens + reasoning,
      timeoutMs: settings.ai.timeoutMs,
    });
    const graded = await pool(questions, concurrency, async (q): Promise<Graded> => {
      const started = Date.now();
      const g: Graded = {
        q,
        model: modelId,
        answer: "",
        checks: codeChecks("", "", []),
        verdict: undefined,
        error: "",
        seconds: 0,
        steps: 0,
        retried: false,
        sections: [],
        answerCost: 0,
        judgeCost: 0,
      };
      let seen: string[] = [];
      try {
        const ask = () =>
          answerer.answer({
            channel: "whatsapp",
            userKey: "eval",
            text: q.question,
            // As the bot: Bangla unless the question asks for English (src/conversation/language.ts).
            lang: languageAsked(q.question) ?? "bn",
            country: q.country || kb.countries.detect(q.question),
            kb,
            context: { profile: {}, summary: "", turns: [], overflow: undefined },
          });
        // One more try on an error or empty reply: a failure to come back is not an answer to grade.
        const a = await withRateLimitRetry(ask).catch((err: Error) => {
          console.log(`  ${modelId} ${q.id}: ${err.message}; asking once more`);
          return withRateLimitRetry(ask);
        });
        // Time includes any wait for the rate limit; the summary's time is only a rough guide.
        g.seconds = (Date.now() - started) / 1000;
        g.answer = a.text;
        g.answerCost = a.costUsd ?? 0;
        seen = a.trace?.seen ?? [];
        g.steps = a.trace?.steps ?? 0;
        g.retried = a.trace?.retried ?? false;
        g.sections = a.trace?.sections ?? [];
        g.checks = codeChecks(a.text, a.trace?.rawText ?? a.text, seen);
      } catch (err) {
        g.seconds = (Date.now() - started) / 1000;
        g.error = (err as Error).message;
        g.answer = `ERROR: ${g.error}`;
      }
      if (!g.error) {
        try {
          const j = await withRateLimitRetry(() => judgeAnswer(judge, q, g.answer, seen));
          g.verdict = j.verdict;
          g.judgeCost = j.cost;
        } catch (err) {
          g.error = `judge: ${(err as Error).message}`;
        }
      }
      console.log(
        `  ${modelId} ${q.id} ${g.error ? "ERROR" : passes(g) ? "pass" : "FAIL"} (${g.seconds.toFixed(1)} s)`,
      );
      return g;
    });
    for (const g of graded) {
      total += g.answerCost + g.judgeCost;
      const v = g.verdict;
      rows.push([
        g.q.id,
        modelId,
        g.q.language,
        passes(g) ? "yes" : "no",
        g.error ? "yes" : "no",
        v?.covers_critical ? "yes" : "no",
        String(v?.points_stated ?? ""),
        String(v?.points_total ?? ""),
        v?.covers_required ? "yes" : "no",
        v?.faithful ? "yes" : "no",
        v?.missing.join("; ") ?? "",
        v?.violations.join("; ") ?? "",
        v?.unsupported_claims.join("; ") ?? "",
        v?.scope_errors.join("; ") ?? "",
        g.checks.unsupported.join(" "),
        String(g.checks.words),
        g.checks.bangla ? "yes" : "no",
        g.checks.mixedDigits ? "yes" : "no",
        g.checks.tk ? "yes" : "no",
        g.checks.sourceLine ? "yes" : "no",
        g.seconds.toFixed(1),
        String(g.steps),
        g.retried ? "yes" : "no",
        g.sections.join(" | "),
        g.answer,
        g.answerCost.toFixed(4),
        g.judgeCost.toFixed(4),
      ]);
    }
    summary(modelId, graded);
  }
  console.log(`\nTotal cost reported by OpenRouter (answers and judge): $${total.toFixed(4)}`);
  return rows;
}

async function main(): Promise<void> {
  const settings = config();
  if (values.prompt) usePromptFile(path.resolve(values.prompt));
  const kb = await KnowledgeBase.build(values.kb ?? settings.kb.dir);
  const questions = await loadQuestions();
  const models = (values.models ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  const modelList =
    models.length > 0
      ? models
      : settings.ai.evalModels.length > 0
        ? settings.ai.evalModels
        : [settings.ai.model].filter(Boolean);
  const ai = Boolean(settings.ai.apiKey) && modelList.length > 0;
  const concurrency = Math.max(1, Number(values.concurrency ?? 2) || 2);
  const rows = ai
    ? await aiRun(kb, questions, modelList, values.judge ?? DEFAULT_JUDGE, concurrency)
    : retrievalRun(kb, questions);
  const dir = path.join(BOT_ROOT, "evals", "results");
  await mkdir(dir, { recursive: true });
  // To the second, plus the process id: two runs ending in the same minute must not overwrite each other.
  const file = path.join(
    dir,
    `${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}-${process.pid}-${ai ? "ai" : "search"}.csv`,
  );
  await writeFile(file, `﻿${rows.map((r) => r.map(csvField).join(",")).join("\n")}\n`, "utf-8");
  console.log(`Results: ${path.relative(process.cwd(), file)}`);
}

await main();
