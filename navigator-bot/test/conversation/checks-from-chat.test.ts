/**
 * A visa or employer check started from the chat by the answering model's start_check call (no home-page shortcut, no
 * set words): a mock model calls the tool, the check takes over with its fixed words, and the next ordinary question
 * goes back to the model. The same on the web page, WhatsApp and Telegram.
 */
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { AiAnswerer } from "../../src/ai/answerer.ts";
import { CheckFlow } from "../../src/checks/chat/company-flow.ts";
import { VisaFlow } from "../../src/checks/chat/visa-flow.ts";
import { createVerifier } from "../../src/checks/company/index.ts";
import { notCoveredMessage as companyNotCovered } from "../../src/checks/company/lookup.ts";
import { notCoveredMessage as visaNotCovered } from "../../src/checks/visa/answer.ts";
import { VISA_CATALOG } from "../../src/checks/visa/catalog.ts";
import { myImms } from "../../src/checks/visa/sources/my-imms.ts";
import { MESSAGES } from "../../src/conversation/i18n.ts";
import { Conversation, type IncomingMessage } from "../../src/conversation/pipeline.ts";
import type { Database } from "../../src/db/client.ts";
import { Guard } from "../../src/guard/guard.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import type { Channel } from "../../src/memory/store.ts";
import { MemoryStore } from "../../src/memory/store.ts";
import { frenchFetch } from "../checks/company/helpers.ts";
import { MY_APPROVED, MY_EMPLOYER, visaService } from "../checks/visa/helpers.ts";
import { memoryDb } from "../helpers/db.ts";
import { makeKb } from "../helpers/kb-fixture.ts";
import { askedForEnglish } from "../helpers/people.ts";

type DoGenerate = NonNullable<
  NonNullable<ConstructorParameters<typeof MockLanguageModelV4>[0]>["doGenerate"]
>;
type GenerateResult =
  Extract<DoGenerate, (...args: never[]) => unknown> extends (...args: never[]) => PromiseLike<infer R>
    ? R
    : never;

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
};
const text = (t: string) => ({
  content: [{ type: "text" as const, text: t }],
  finishReason: { unified: "stop" as const, raw: "stop" },
  usage,
  warnings: [],
});
const startCheck = (input: Record<string, string>) => ({
  content: [
    { type: "tool-call" as const, toolCallId: "c1", toolName: "start_check", input: JSON.stringify(input) },
  ],
  finishReason: { unified: "tool-calls" as const, raw: "tool_calls" },
  usage,
  warnings: [],
});

/** A mock model that gives the results in turn, and keeps the prompt and tools of each call. */
function mockModel(results: unknown[]) {
  const sent: { prompt: unknown; tools: unknown }[] = [];
  let i = 0;
  const model = new MockLanguageModelV4({
    doGenerate: async (o) => {
      sent.push({ prompt: o.prompt, tools: o.tools });
      const next = results[Math.min(i, results.length - 1)];
      i++;
      return next as GenerateResult;
    },
  });
  return { model, sent };
}

let kb: KnowledgeBase;
let cleanupKb: () => Promise<void>;
let database: Database;
let store: MemoryStore;

beforeAll(async () => {
  const fixture = await makeKb();
  cleanupKb = fixture.cleanup;
  kb = await KnowledgeBase.build(fixture.dir);
  database = await memoryDb();
});
afterAll(async () => {
  await database.close();
  await cleanupKb();
});

let userN = 0;
let user: string;
beforeEach(async () => {
  store = new MemoryStore(database.db);
  user = `chat-check-${++userN}`;
  await askedForEnglish(store, user);
});

function conversation(results: unknown[], opts: { calls?: string[] } = {}) {
  const guard = new Guard(database.db);
  const { model, sent } = mockModel(results);
  const conv = new Conversation({
    kb: () => kb,
    store,
    guard,
    answerer: new AiAnswerer({ model, timeoutMs: 10_000 }),
    contextTokenBudget: 3000,
    files: { maxBytes: 1024 },
    visaFlow: new VisaFlow({
      service: visaService({ sources: [myImms] }),
      catalog: VISA_CATALOG,
      store,
      guard,
    }),
    checkFlow: new CheckFlow({
      verifier: createVerifier({ fetchFn: frenchFetch(opts.calls ? { calls: opts.calls } : {}) }),
      store,
      guard,
    }),
  });
  return { conv, sent };
}

const msg = (channel: Channel, t: string): IncomingMessage => ({
  channel,
  userKey: user,
  kind: "text",
  text: t,
});

const NEVER_SENT = "The model's own words, which must never be sent.";
const LATER = "A medical test is done at an approved centre before you go.";

describe.each(["web", "whatsapp", "telegram"] as const)("a check started from the chat on %s", (channel) => {
  it("hands a covered country to the check, shows its fixed result, then answers the next question", async () => {
    const { conv, sent } = conversation([
      startCheck({ kind: "visa", country: "Malaysia", numbers: `${MY_EMPLOYER} ${MY_APPROVED}` }),
      text(LATER),
    ]);
    const r = await conv.handle(msg(channel, `is my malaysia visa real? ${MY_EMPLOYER} ${MY_APPROVED}`));
    expect(r?.text).toContain("LULUS");
    expect(r?.text).not.toContain(NEVER_SENT);
    // The tool was offered with where each check works.
    expect(JSON.stringify(sent[0]?.tools)).toContain("start_check");
    expect(JSON.stringify(sent[0]?.tools)).toContain("Malaysia");

    const next = await conv.handle(msg(channel, "what about the medical test, how does it work?"));
    expect(next?.text).toContain(LATER);
    expect(sent).toHaveLength(2);
  });

  it("says plainly where no check exists and what to do instead, word for word, then answers as usual", async () => {
    const { conv, sent } = conversation([startCheck({ kind: "visa", country: "Germany" }), text(LATER)]);
    const r = await conv.handle(msg(channel, "ami germany te kaj er visa peyechi, eta ki asol?"));
    expect(r?.text).toBe(visaNotCovered("Germany", "en"));
    expect(r?.text).toContain("BMET");
    expect((await store.get(user))?.checkFlow ?? null).toBeNull();

    const next = await conv.handle(msg(channel, "how does the medical test work?"));
    expect(next?.text).toContain(LATER);
    expect(sent).toHaveLength(2);
  });
});

describe("checks started from the chat: employers, photos and personal numbers", () => {
  it("an employer in a covered country: the check asks its question and takes the answer", async () => {
    const { conv, sent } = conversation([
      startCheck({ kind: "company", country: "France" }),
      text(NEVER_SENT),
    ]);
    const r = await conv.handle(msg("whatsapp", "I was offered a job by a company in France, is it real?"));
    expect(r?.text).toContain("France: do you have the company's registration number");
    const r2 = await conv.handle(msg("whatsapp", "no"));
    expect(r2?.text).toContain("company's name");
    expect(sent).toHaveLength(1);
  });

  it("an employer in a country no register covers: what to do instead, word for word", async () => {
    const { conv } = conversation([startCheck({ kind: "company", country: "Brazil", company_name: "Acme" })]);
    const r = await conv.handle(msg("telegram", "Acme in Brazil offered me a job, is it a real company?"));
    expect(r?.text).toBe(companyNotCovered("Brazil", "en"));
  });

  it("a photo of a visa: the numbers the model read from it go to the check", async () => {
    const { conv } = conversation([
      startCheck({ kind: "visa", country: "Malaysia", numbers: `${MY_EMPLOYER} ${MY_APPROVED}` }),
    ]);
    const r = await conv.handle({
      channel: "web",
      userKey: user,
      kind: "file",
      file: { mediaType: "image/png", fetch: async () => new Uint8Array([1, 2, 3]) },
      text: "is this real?",
    });
    expect(r?.text).toContain("LULUS");
  });

  it("a company number is searched at once; a phone number stays hidden from the model and the register", async () => {
    const calls: string[] = [];
    const { conv, sent } = conversation([startCheck({ kind: "company", country: "France" })], { calls });
    const r = await conv.handle(
      msg("whatsapp", "is this french company real? SIREN 380129866, call me on 01712345678"),
    );
    expect(r?.text.startsWith(MESSAGES.en.personalRemoved)).toBe(true);
    expect(r?.text).toContain("380129866");
    expect(calls.some((u) => u.includes("380129866"))).toBe(true);
    expect(calls.join(" ")).not.toContain("01712345678");
    expect(JSON.stringify(sent[0]?.prompt)).not.toContain("01712345678");
  });
});
