import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { extractFields, startsVisaCheck, VisaFlow } from "../../../src/checks/chat/visa-flow.ts";
import { VISA_CATALOG } from "../../../src/checks/visa/catalog.ts";
import type { VisaReader, VisaReading } from "../../../src/checks/visa/screenshot.ts";
import { mvXpat } from "../../../src/checks/visa/sources/mv-xpat.ts";
import { myImms } from "../../../src/checks/visa/sources/my-imms.ts";
import type { CheckStart } from "../../../src/conversation/answerer.ts";
import { Conversation, type IncomingMessage } from "../../../src/conversation/pipeline.ts";
import type { Database } from "../../../src/db/client.ts";
import { Guard } from "../../../src/guard/guard.ts";
import { KnowledgeBase } from "../../../src/kb/index.ts";
import { MemoryStore } from "../../../src/memory/store.ts";
import { StandInAnswerer } from "../../helpers/answerer.ts";
import { memoryDb } from "../../helpers/db.ts";
import { makeKb } from "../../helpers/kb-fixture.ts";
import { askedForEnglish } from "../../helpers/people.ts";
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

function conversation(opts: { reader?: VisaReader; calls?: string[]; answerer?: StandInAnswerer } = {}) {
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
    answerer: opts.answerer ?? new StandInAnswerer(),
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

  it("on the web, a check's steps and help carry no phone number; WhatsApp keeps them", async () => {
    const c = conversation();
    await c.handle(msg("check visa"));
    const chat = (await c.handle(msg("Oman")))?.text ?? "";
    expect(chat).toContain("+968 22848200");
    expect(chat).toContain("16135");
    const web = (text: string): IncomingMessage => ({ ...msg(text), channel: "web" });
    await c.handle(web("check visa"));
    const page = (await c.handle(web("Oman")))?.text ?? "";
    expect(page).toContain("Info-OmaneVisa@rop.gov.om");
    expect(page).not.toMatch(/\+968|16135|9610102030/);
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

describe("visa check: only what can be done, said at once", () => {
  it("says at once that a destination outside the list isn't covered, with BMET's check", async () => {
    const c = conversation();
    const r = await c.handle(msg("check visa germany"));
    expect(r?.text).toContain("haven't found an official online visa check for Germany");
    expect(r?.text).toContain("BMET");
    expect((await store.get(user))?.checkFlow ?? null).toBeNull();
  });

  it("says so too when that country is the answer to 'which country?'", async () => {
    const c = conversation();
    await c.handle(msg("check visa"));
    const r = await c.handle(msg("Canada"));
    expect(r?.text).toContain("haven't found an official online visa check for Canada");
  });
});

describe("visa check started by the AI, from what the person said", () => {
  const started = (check: CheckStart) => {
    const answerer = new StandInAnswerer("", { check });
    return { c: conversation({ answerer }), answerer };
  };

  it("asks for the fields of an automatic country, and the next message goes to the check, not the AI", async () => {
    const { c, answerer } = started({ kind: "visa", country: "Malaysia" });
    const r = await c.handle(msg("amar malaysia visa ta ki asol?"));
    expect(answerer.inputs[0]?.checks).toEqual({ company: false, visa: true });
    expect(r?.text).toContain("Malaysia: I'll check it on the official site");
    await c.handle(msg(`${MY_EMPLOYER} ${MY_APPROVED}`));
    expect(answerer.inputs).toHaveLength(1);
  });

  it("gives what to do instead where there's no official check, and asks the country when none was named", async () => {
    expect(
      (await started({ kind: "visa", country: "Kuwait" }).c.handle(msg("kuwait visa real?")))?.text,
    ).toContain("BMET");
    expect(
      (await started({ kind: "visa", country: "Germany" }).c.handle(msg("germany visa real?")))?.text,
    ).toContain("haven't found an official online visa check for Germany");
    expect((await started({ kind: "visa" }).c.handle(msg("is my visa real?")))?.text).toContain(
      "Which country is the visa for?",
    );
  });
});
