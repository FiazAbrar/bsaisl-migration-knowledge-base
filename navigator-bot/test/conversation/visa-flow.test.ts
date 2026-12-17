import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Conversation, type IncomingMessage } from "../../src/conversation/pipeline.ts";
import { extractFields, startsVisaCheck, VisaFlow } from "../../src/conversation/visa-flow.ts";
import type { Database } from "../../src/db/client.ts";
import { Guard } from "../../src/guard/guard.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { MemoryStore } from "../../src/memory/store.ts";
import { VISA_CATALOG } from "../../src/visa/catalog.ts";
import type { VisaReader, VisaReading } from "../../src/visa/screenshot.ts";
import { mvXpat } from "../../src/visa/sources/mv-xpat.ts";
import { myImms } from "../../src/visa/sources/my-imms.ts";
import { StandInAnswerer } from "../helpers/answerer.ts";
import { memoryDb } from "../helpers/db.ts";
import { makeKb } from "../helpers/kb-fixture.ts";
import { askedForEnglish } from "../helpers/people.ts";
import { MY_APPROVED, MY_EMPLOYER, visaService } from "../visa/helpers.ts";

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
// These people asked for English, so the tests read the English texts; Bangla, the default, has its own tests.
beforeEach(async () => {
  store = new MemoryStore(database.db);
  user = `visa-user-${++userN}`;
  await askedForEnglish(store, user);
});

const shot: VisaReading = {
  legible: true,
  page: "visa_check_result",
  websiteShown: "visa.mofa.gov.sa",
  statusText: "Issued",
  statusMeaning: "valid",
  visaType: "Visit",
  purpose: "visit_or_tourist",
  employer: "",
  occupation: "",
  validUntil: "",
  numberLast4: "",
};

function conversation(opts: { reader?: VisaReader; calls?: string[] } = {}) {
  const guard = new Guard(database.db);
  const visaFlow = new VisaFlow({
    service: visaService({ sources: [myImms, mvXpat], ...(opts.calls ? { calls: opts.calls } : {}) }),
    catalog: VISA_CATALOG,
    store,
    guard,
    ...(opts.reader ? { reader: opts.reader } : {}),
  });
  return new Conversation({
    kb: () => kb,
    store,
    guard,
    answerer: new StandInAnswerer(),
    contextTokenBudget: 3000,
    visaFlow,
  });
}

const msg = (text: string): IncomingMessage => ({ channel: "whatsapp", userKey: user, kind: "text", text });

describe("visa check flow", () => {
  it("starts on visa words, not on questions", () => {
    expect(startsVisaCheck("check visa")).toBe(true);
    expect(startsVisaCheck("ভিসা যাচাই")).toBe(true);
    expect(startsVisaCheck("amar visa asol kina check korte chai")).toBe(true);
    expect(startsVisaCheck("how do I check my visa?")).toBe(false);
    expect(startsVisaCheck("check company")).toBe(false);
  });

  it("pulls the fields out of one message", () => {
    expect(extractFields(myImms.manifest.fields, `${MY_EMPLOYER} ${MY_APPROVED}`)).toEqual({
      employerNumber: MY_EMPLOYER,
      applicationNumber: MY_APPROVED,
    });
  });

  it("asks the country, then all the fields at once, then checks the official site", async () => {
    const calls: string[] = [];
    const c = conversation({ calls });
    const first = await c.handle(msg("check visa"));
    expect(first?.text).toContain("Malaysia");
    const ask = await c.handle(msg("Malaysia"));
    expect(ask?.text).toContain("ONE message");
    const result = await c.handle(msg(`${MY_EMPLOYER} ${MY_APPROVED}`));
    expect(result?.text).toContain("LULUS");
    expect(calls.some((u) => u.startsWith("POST https://imigresen-online.imi.gov.my/"))).toBe(true);
    // The details are never kept: the history has a note instead of the numbers.
    const history = JSON.stringify(await store.recentTurns(user, 20));
    expect(history).not.toContain(MY_APPROVED);
    expect(history).not.toContain(MY_EMPLOYER);
  });

  it("asks again once, then stops without handing the message to the AI", async () => {
    const c = conversation();
    await c.handle(msg("check visa malaysia"));
    const again = await c.handle(msg("12"));
    expect(again?.text).toContain("couldn't find");
    const stop = await c.handle(msg("34"));
    expect(stop?.text).toContain("stopped the visa check");
  });

  it("guides a country only a person can check, and checks the screenshot after", async () => {
    let read = 0;
    const reader: VisaReader = {
      read: async () => {
        read++;
        return { reading: shot, costUsd: 0 };
      },
    };
    const c = conversation({ reader });
    const guide = await c.handle(msg("check visa saudi arabia"));
    expect(guide?.text).toContain("ksavisa.sa");
    expect(guide?.text).toContain("screenshot");
    const answer = await c.handle({
      channel: "whatsapp",
      userKey: user,
      kind: "file",
      file: { mediaType: "image/png", size: 100, fetch: async () => new Uint8Array([1, 2, 3]) },
    });
    expect(read).toBe(1);
    expect(answer?.text).toContain("visit or tourist visa");
  });

  it("checks a Maldives work permit from one message", async () => {
    const c = conversation();
    const ask = await c.handle(msg("check visa maldives"));
    expect(ask?.text).toContain("work permit number");
    const res = await c.handle(msg("WP12345678 Rahim"));
    expect(res?.text).toContain("Active");
    expect(res?.text).toContain("Sample Resort Pvt Ltd");
    expect(JSON.stringify(await store.recentTurns(user, 20))).not.toContain("WP12345678");
  });

  it("gives what to do instead for a country with no official check", async () => {
    const c = conversation();
    const res = await c.handle(msg("check visa kuwait"));
    expect(res?.text).toContain("BMET");
  });

  it("cancel stops it", async () => {
    const c = conversation();
    await c.handle(msg("check visa"));
    const res = await c.handle(msg("cancel"));
    expect(res?.text).toContain("stopped the visa check");
  });
});
