import { readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { CheckFlow, isTrigger, startsCheck } from "../../../src/checks/chat/company-flow.ts";
import { CATALOG } from "../../../src/checks/company/catalog.ts";
import { createVerifier } from "../../../src/checks/company/index.ts";
import { foldSponsors, gbSponsors } from "../../../src/checks/company/sources/gb-sponsors.ts";
import { jpNta } from "../../../src/checks/company/sources/jp-nta.ts";
import type { CheckStart } from "../../../src/conversation/answerer.ts";
import { MESSAGES } from "../../../src/conversation/i18n.ts";
import { Conversation, type IncomingMessage } from "../../../src/conversation/pipeline.ts";
import { maskPersonal, REMOVED } from "../../../src/conversation/safeguards.ts";
import type { Database } from "../../../src/db/client.ts";
import { PgRegisterStore } from "../../../src/db/register-store.ts";
import { verifyLog } from "../../../src/db/schema.ts";
import { Guard } from "../../../src/guard/guard.ts";
import { KnowledgeBase } from "../../../src/kb/index.ts";
import { MemoryStore } from "../../../src/memory/store.ts";
import { StandInAnswerer } from "../../helpers/answerer.ts";
import { memoryDb } from "../../helpers/db.ts";
import { makeKb } from "../../helpers/kb-fixture.ts";
import { askedForEnglish } from "../../helpers/people.ts";
import { frenchFetch } from "../company/helpers.ts";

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
  user = `check-user-${++userN}`;
  await askedForEnglish(store, user);
});
afterEach(() => vi.unstubAllEnvs());

function conversation(
  opts: {
    withCheck?: boolean;
    now?: () => number;
    fail?: boolean;
    /** The full catalogue: guided and no-register countries too. */
    catalog?: boolean;
    /** What the AI does with a message that isn't part of a check. */
    answerer?: StandInAnswerer;
  } = {},
) {
  const guard = new Guard(database.db);
  const checkFlow =
    opts.withCheck === false
      ? undefined
      : new CheckFlow({
          verifier: createVerifier({ fetchFn: frenchFetch({ fail: opts.fail ?? false }) }),
          store,
          guard,
          ...(opts.now ? { now: opts.now } : {}),
          ...(opts.catalog ? { catalog: CATALOG } : {}),
        });
  return new Conversation({
    kb: () => kb,
    store,
    guard,
    answerer: opts.answerer ?? new StandInAnswerer(),
    contextTokenBudget: 3000,
    ...(checkFlow ? { checkFlow } : {}),
  });
}

const msg = (text: string): IncomingMessage => ({ channel: "whatsapp", userKey: user, kind: "text", text });

describe("employer check flow", () => {
  it("recognises ways to start, in English and Bangla", () => {
    expect(isTrigger("check company")).toBe(true);
    expect(isTrigger("Check company France!")).toBe(true);
    expect(isTrigger("কোম্পানি যাচাই")).toBe(true);
    expect(isTrigger("what is the company check cost in saudi")).toBe(false);
  });

  it("also starts on looser wording, but not on questions or long messages", () => {
    expect(startsCheck("company verification for singapore")).toBe(true);
    expect(startsCheck("employer jachai korte chai")).toBe(true);
    expect(startsCheck("Verify this company please")).toBe(true);
    expect(startsCheck("আমার কোম্পানি যাচাই করতে চাই")).toBe(true);
    expect(startsCheck("how do I verify a company?")).toBe(false);
    expect(startsCheck("my company is good")).toBe(false);
    expect(startsCheck("please check the salary")).toBe(false);
    expect(
      startsCheck(
        "my brother works in a company in france and they want to check his papers before he leaves",
      ),
    ).toBe(false);
  });

  it("starts from 'company verification for <country>' and from a number named by its label", async () => {
    const c = conversation();
    const r1 = await c.handle(msg("company verification for france"));
    expect(r1?.text).toContain("SIREN");

    const d = conversation();
    user = `${user}-b`;
    await askedForEnglish(store, user);
    const r2 = await d.handle(msg("380129866 SIREN number"));
    expect(r2?.text).toContain("380129866");
    expect(r2?.text).toContain("company's name");
    const r3 = await d.handle(msg("skip"));
    expect(r3?.text).toContain("Found in the official register, and active");
  });

  it("takes the number from the message that starts the check, country named (WhatsApp test, 6 Dec)", async () => {
    const c = conversation();
    const r1 = await c.handle(msg("Check this France company: SIREN number 380 129 866"));
    expect(r1?.text).toContain("380129866");
    expect(r1?.text).toContain("company's name");
    expect(r1?.text).not.toContain("do you have the company's registration number");

    user = `${user}-b`;
    await askedForEnglish(store, user);
    const r2 = await c.handle(msg("check company france 380129866"));
    expect(r2?.text).toContain("380129866");
    expect(r2?.text).toContain("company's name");

    // A country with no valid number in the message still asks for it.
    user = `${user}-c`;
    await askedForEnglish(store, user);
    const r3 = await c.handle(msg("check company france 12345"));
    expect(r3?.text).toContain("do you have the company's registration number");
  });

  it("a new 'check this <country> company: …' mid-check starts over, and a name after the colon is searched", async () => {
    const c = conversation();
    const progress = vi.fn(async (_text: string) => undefined);
    await c.handle(msg("Check this France company: SIREN number 380129866"));
    // Mid-check (name step), a new check with another number starts over with that number.
    const r2 = await c.handle(msg("Check this France company: SIREN number 552 081 317"));
    expect(r2?.text).toContain("552081317");
    expect(r2?.text).toContain("company's name");
    // Mid-check again, a new check with a name after the colon runs at once on that name.
    const r3 = await c.handle(msg("Check this France company: Orange"), { progress });
    expect(progress).toHaveBeenCalledOnce();
    expect(r3?.text).toContain("380129866");
    expect((await store.get(user))?.checkFlow ?? null).toBeNull();

    // A number that fails its format is asked for again, never searched as a name.
    user = `${user}-b`;
    await askedForEnglish(store, user);
    const r4 = await c.handle(msg("Check this France company: SIREN number 12345"));
    expect(r4?.text).toContain("do you have the company's registration number");
  });

  it("a bare number without its label word is not a check", async () => {
    const c = conversation();
    const r = await c.handle(msg("380129866"));
    expect(r?.text ?? "").not.toContain("company's name");
    expect((await store.get(user))?.checkFlow ?? null).toBeNull();
  });

  it("walks country → number → name → result, and says 'checking…' first", async () => {
    const c = conversation();
    const progress = vi.fn(async (_text: string) => undefined);
    const r1 = await c.handle(msg("check company"));
    expect(r1?.text).toContain("France");
    const r2 = await c.handle(msg("France"));
    expect(r2?.text).toContain("SIREN");
    const r3 = await c.handle(msg("380 129 866"));
    expect(r3?.text).toContain("company's name");
    const r4 = await c.handle(msg("Orange"), { progress });
    expect(progress).toHaveBeenCalledOnce();
    expect(r4?.text).toContain("Found in the official register, and active");
    expect(r4?.text).toContain("380129866");
    // The check is over: the next message is an ordinary question again.
    const after = await store.get(user);
    expect(after?.checkFlow).toBeNull();
  });

  it("skips the country question when it is named, and works in Bangla", async () => {
    await store.setReplyLang(user, null);
    const c = conversation();
    const r1 = await c.handle(msg("কোম্পানি যাচাই ফ্রান্স"));
    expect(r1?.text).toContain("নিবন্ধন নম্বর");
    const r2 = await c.handle(msg("না"));
    expect(r2?.text).toContain("কোম্পানির নাম");
    const r3 = await c.handle(msg("Thomas Cook Voyages"));
    expect(r3?.text).toContain("সতর্কতা");
  });

  it("keeps a valid company number but still removes a personal number in the same message", async () => {
    const c = conversation();
    await c.handle(msg("check company france"));
    // 380129866 is a valid SIREN (kept); 01712345678 is a Bangladeshi mobile number (removed).
    const reply = await c.handle(msg("380129866 my phone 01712345678"));
    expect(reply?.text).toContain(MESSAGES.en.personalRemoved);
    const saved = await store.recentTurns(user, 10);
    const said = saved.filter((t) => t.role === "user").map((t) => t.text);
    expect(said.at(-1)).toContain("380129866");
    expect(said.at(-1)).toContain(REMOVED);
    expect(said.at(-1)).not.toContain("01712345678");
  });

  it("outside a check, a company-number-shaped NID is still removed", () => {
    expect(maskPersonal("my nid 1234567890").text).toContain(REMOVED);
    expect(maskPersonal("siret 38012986648625").text).toContain(REMOVED);
    expect(maskPersonal("siret 38012986648625", [[6, 20]]).text).toBe("siret 38012986648625");
  });

  it("asks again for a number that fails its check digit", async () => {
    const c = conversation();
    await c.handle(msg("check company france"));
    const r = await c.handle(msg("380129867"));
    expect(r?.text).toContain("doesn't look like a valid");
  });

  it("asks for Latin letters when the register has no Bangla names", async () => {
    await store.setReplyLang(user, null);
    const c = conversation();
    await c.handle(msg("check company france"));
    await c.handle(msg("no"));
    const r = await c.handle(msg("অরেঞ্জ"));
    expect(r?.text).toContain("ইংরেজি অক্ষরে");
  });

  it("says at once that a country it can't check can't be checked, and what to do instead", async () => {
    const c = conversation();
    await c.handle(msg("check company"));
    const r = await c.handle(msg("Saudi Arabia"));
    expect(r?.text).toContain("haven't yet found how to check employers in Saudi Arabia");
    // Steps that work anywhere: the agency's papers, BMET's permission letter and free visa check, the helpline.
    expect(r?.text).toContain("registration number and a copy of its licence");
    expect(r?.text).toContain("BMET's permission letter");
    expect(r?.text).toContain("BMET checks a visa for free");
    expect(r?.text).toContain("16135");
    // Not the embassy's labour wing: Bangladesh has one in some countries only.
    expect(r?.text).not.toContain("labour wing");
    // The check has ended: a name sent next isn't taken as an answer to it.
    expect((await store.get(user))?.checkFlow ?? null).toBeNull();
  });

  it("asks again when the answer names no country at all", async () => {
    const c = conversation();
    await c.handle(msg("check company"));
    const r = await c.handle(msg("frnace"));
    expect(r?.text).toContain("can't check companies in that country");
  });

  it("stops on 'cancel', and forgets an unfinished check after 30 minutes", async () => {
    let now = 1_000_000;
    const c = conversation({ now: () => now });
    await c.handle(msg("check company france"));
    expect((await c.handle(msg("cancel")))?.text).toContain("stopped the company check");
    await c.handle(msg("check company france"));
    now += 31 * 60_000;
    const r = await c.handle(msg("380129866"));
    expect(r?.text).not.toContain("company's name");
  });

  it("says 'couldn't check' when the register is down", async () => {
    const c = conversation({ fail: true });
    await c.handle(msg("check company france"));
    await c.handle(msg("no"));
    const r = await c.handle(msg("Orange"));
    expect(r?.text).toContain("Couldn't check right now");
  });

  it("limits checks per person per day", async () => {
    vi.stubEnv("GUARD_CHECKS_PER_DAY", "1");
    const c = conversation();
    for (const text of ["check company france", "no", "Orange"]) await c.handle(msg(text));
    for (const text of ["check company france", "no"]) await c.handle(msg(text));
    const r = await c.handle(msg("Orange"));
    expect(r?.text).toContain("today's limit of company checks");
  });

  it("logs each check without anything that identifies the person", async () => {
    const c = conversation();
    for (const text of ["check company france", "380129866", "skip"]) await c.handle(msg(text));
    const rows = await database.db.select().from(verifyLog);
    const row = rows.at(-1);
    expect(row).toMatchObject({
      country: "fr",
      searchedBy: "number",
      queryNumber: "380129866",
      verdict: "found_active",
    });
    expect(JSON.stringify(row)).not.toContain(user);
  });

  it("H3: a name under 3 letters is asked again, never sent to the register", async () => {
    const calls: string[] = [];
    const c = new Conversation({
      kb: () => kb,
      store,
      guard: new Guard(database.db),
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({
        verifier: createVerifier({ fetchFn: frenchFetch({ calls }) }),
        store,
        guard: new Guard(database.db),
      }),
    });
    await c.handle(msg("check company france"));
    await c.handle(msg("no"));
    const r = await c.handle(msg("AB"));
    expect(r?.text).toContain("at least 3 letters");
    expect(calls).toHaveLength(0);
  });

  it("M1: a question in the middle of a check leaves the check and is answered as usual", async () => {
    const c = conversation();
    await c.handle(msg("check company france"));
    await c.handle(msg("no"));
    const r = await c.handle(msg("what is the salary in France?"));
    expect(r?.text).not.toContain("Couldn't confirm");
    expect(r?.text).not.toContain("company's name");
    expect((await store.get(user))?.checkFlow).toBeNull();
  });

  it("M1: two answers that don't fit end the check", async () => {
    const c = conversation();
    await c.handle(msg("check company france"));
    expect((await c.handle(msg("hello there")))?.text).toContain("doesn't look like a valid");
    const r = await c.handle(msg("hello again"));
    expect(r?.text).not.toContain("doesn't look like a valid");
    expect((await store.get(user))?.checkFlow).toBeNull();
  });

  it("a company name containing 'stop' is not taken as 'cancel'", async () => {
    const c = conversation();
    for (const text of ["check company france", "no"]) await c.handle(msg(text));
    const r = await c.handle(msg("One Stop Trading"));
    expect(r?.text).not.toContain("stopped the company check");
  });

  it("several messages sent together at the name step: the last one is the name", async () => {
    const calls: string[] = [];
    const c = new Conversation({
      kb: () => kb,
      store,
      guard: new Guard(database.db),
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({
        verifier: createVerifier({ fetchFn: frenchFetch({ calls }) }),
        store,
        guard: new Guard(database.db),
      }),
    });
    for (const text of ["check company france", "no"]) await c.handle(msg(text));
    await c.handle(msg("ok wait\nThomas Cook Voyages"));
    expect(new URL(calls[0] as string).searchParams.get("q")).toBe("Thomas Cook Voyages");
  });

  it("a company name sent instead of the number is searched; chat at that step is not", async () => {
    const calls: string[] = [];
    const c = new Conversation({
      kb: () => kb,
      store,
      guard: new Guard(database.db),
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({
        verifier: createVerifier({ fetchFn: frenchFetch({ calls }) }),
        store,
        guard: new Guard(database.db),
      }),
    });
    await c.handle(msg("check company france"));
    await c.handle(msg("Société Générale"));
    expect(new URL(calls[0] as string).searchParams.get("q")).toBe("Société Générale");
    await c.handle(msg("check company france"));
    expect((await c.handle(msg("thomas cook voyages sarl")))?.text).not.toContain(
      "doesn't look like a valid",
    );
    expect(calls).toHaveLength(2);
    await c.handle(msg("check company france"));
    expect((await c.handle(msg("hello there")))?.text).toContain("doesn't look like a valid");
    expect(calls).toHaveLength(2);
  });

  it("H3: a check the register couldn't answer doesn't use up the daily limit", async () => {
    vi.stubEnv("GUARD_CHECKS_PER_DAY", "1");
    const c = conversation({ fail: true });
    for (const text of ["check company france", "no", "Orange"]) await c.handle(msg(text));
    for (const text of ["check company france", "no"]) await c.handle(msg(text));
    const r = await c.handle(msg("Orange"));
    expect(r?.text).toContain("Couldn't check right now");
    expect(r?.text).not.toContain("today's limit");
  });

  it("L1: a card-length number at the number step is still removed", async () => {
    const c = conversation();
    await c.handle(msg("check company france"));
    const r = await c.handle(msg("30569309025904"));
    expect(r?.text).toContain(MESSAGES.en.personalRemoved);
    const said = (await store.recentTurns(user, 10)).filter((t) => t.role === "user").map((t) => t.text);
    expect(said.join(" ")).not.toContain("30569309025904");
  });

  it("L3: a saved check for a country that can no longer be checked is ignored", async () => {
    const c = conversation();
    await store.touch(user);
    await store.setCheckFlow(user, { step: "number", country: "xx", at: Date.now() });
    const r = await c.handle(msg("380129866"));
    expect(r?.text).not.toContain("company's name");
  });

  it("is off when no check flow is configured: 'check company' is an ordinary question", async () => {
    const c = conversation({ withCheck: false });
    const r = await c.handle(msg("check company"));
    expect(r?.text).not.toContain("Which country is the employer in");
  });
});

describe("employer check flow, second review", () => {
  it("N6: a company called 'KI Group' is not taken as a question", async () => {
    const calls: string[] = [];
    const c = new Conversation({
      kb: () => kb,
      store,
      guard: new Guard(database.db),
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({
        verifier: createVerifier({ fetchFn: frenchFetch({ calls }) }),
        store,
        guard: new Guard(database.db),
      }),
    });
    for (const text of ["check company france", "no"]) await c.handle(msg(text));
    await c.handle(msg("KI Group"));
    expect(calls).toHaveLength(1);
  });
});

describe("employer check flow, review of 8 Dec", () => {
  const jpPage = (name: string) =>
    readFileSync(new URL(`../company/fixtures/jp-nta/${name}.html`, import.meta.url), "utf8");
  const jpFetch: typeof fetch = async (input) => {
    const n = new URL(String(input)).searchParams.get("selHouzinNo");
    const body = n === "5010001008846" ? jpPage("number-5010001008846") : jpPage("number-none");
    return new Response(body, { status: 200, headers: { "Content-Type": "text/html; charset=UTF-8" } });
  };

  function withVerifier(verifier: ReturnType<typeof createVerifier>) {
    const guard = new Guard(database.db);
    return new Conversation({
      kb: () => kb,
      store,
      guard,
      answerer: new StandInAnswerer(),
      contextTokenBudget: 3000,
      checkFlow: new CheckFlow({ verifier, store, guard }),
    });
  }

  it("Japan: the 13-digit corporate number is kept at the number question and checked", async () => {
    const c = withVerifier(createVerifier({ sources: [jpNta], fetchFn: jpFetch }));
    const r1 = await c.handle(msg("check company japan"));
    expect(r1?.text).toContain("Corporate number");
    const r2 = await c.handle(msg("5010001008846"));
    expect(r2?.text).not.toContain(MESSAGES.en.personalRemoved);
    expect(r2?.text).toContain("company's name");
    const r3 = await c.handle(msg("skip"));
    expect(r3?.text).toContain("MUFG Bank");
  });

  it("Japan: a 13-digit number outside the number question, or failing the check digit, is still removed", async () => {
    expect(maskPersonal("my nid 5010001008846").text).toContain(REMOVED);
    const c = withVerifier(createVerifier({ sources: [jpNta], fetchFn: jpFetch }));
    await c.handle(msg("check company japan"));
    const r = await c.handle(msg("5010001008847"));
    expect(r?.text).toContain(MESSAGES.en.personalRemoved);
  });

  it("Japan: 'no number' ends the check and says to get the number, instead of a search that can't run", async () => {
    const c = withVerifier(createVerifier({ sources: [jpNta], fetchFn: jpFetch }));
    await c.handle(msg("check company japan"));
    const r = await c.handle(msg("no"));
    expect(r?.text).toContain("can only be checked by the company's");
    expect((await store.get(user))?.checkFlow).toBeNull();
  });

  it("UK: the sponsor register has no number, so the name is asked for straight away and searched", async () => {
    const register = new PgRegisterStore(database.db);
    async function* rows() {
      yield* foldSponsors([
        {
          "Organisation Name": "BRAC Saajan Exchange Limited",
          "Town/City": "Birmingham",
          County: "West Midlands",
          "Type & Rating": "Worker (A rating)",
          Route: "Skilled Worker",
        },
      ]);
    }
    await register.replace("gb-sponsors", rows(), () => "2026-12-07");
    const c = withVerifier(createVerifier({ sources: [gbSponsors], store: register }));
    const r1 = await c.handle(msg("check company uk"));
    expect(r1?.text).toContain("send the company's name");
    expect(r1?.text).not.toContain("registration number");
    const r2 = await c.handle(msg("BRAC Saajan Exchange Limited"));
    expect(r2?.text).toContain("BRAC Saajan Exchange Limited");
    // A Bangla name after the colon: told at once to use English letters.
    const r3 = await c.handle(msg("check uk company: ব্র্যাক সাজন"));
    expect(r3?.text).toContain("in English letters");
  });
});

describe("employer check: only what can be done, said at once", () => {
  it("gives what to do instead for a country in the list with no public register", async () => {
    const c = conversation({ catalog: true });
    const r = await c.handle(msg("check company qatar"));
    expect(r?.text).toContain("Qatar has no public company search we can use");
    expect((await store.get(user))?.checkFlow ?? null).toBeNull();
  });

  it("says at once that a destination outside the list isn't covered", async () => {
    const c = conversation({ catalog: true });
    const r = await c.handle(msg("check company germany"));
    expect(r?.text).toContain("haven't yet found how to check employers in Germany");
    expect((await store.get(user))?.checkFlow ?? null).toBeNull();
  });
});

describe("employer check started by the AI, from what the person said", () => {
  const started = (check: CheckStart) =>
    conversation({ catalog: true, answerer: new StandInAnswerer("", { check }) });

  it("tells the AI the employer check is on, and asks for the number where the register needs one", async () => {
    const answerer = new StandInAnswerer("", { check: { kind: "company", country: "France" } });
    const c = conversation({ catalog: true, answerer });
    const r = await c.handle(msg("amar company ta ki asol? France e"));
    expect(answerer.inputs[0]?.checks).toEqual({ company: true, visa: false });
    expect(r?.text).toContain("France: do you have the company's registration number");
    // The next message is the answer to the check's question, not a new question for the AI.
    const r2 = await c.handle(msg("no"));
    expect(r2?.text).toContain("company's name");
    expect(answerer.inputs).toHaveLength(1);
  });

  it("searches at once when the AI passed the company's name", async () => {
    const c = started({ kind: "company", country: "France", company: "Orange" });
    const r = await c.handle(msg("is Orange in France a real company?"));
    expect(r?.text).toContain("380129866");
  });

  it("uses a number already in the message, and asks only for the name (live test, 21 Dec)", async () => {
    const c = started({ kind: "company", country: "France" });
    const r = await c.handle(
      msg("france er company amake letter pathaise, upore likha 380129866. eta ki correct?"),
    );
    expect(r?.text).toContain("380129866");
    expect(r?.text).toContain("company's name");
    expect(r?.text).not.toContain("do you have the company's registration number");
    // "bad" is বাদ typed in English letters: check the number only.
    const r2 = await c.handle(msg("bad"));
    expect(r2?.text).toContain("Found in the official register, and active");
  });

  it("gives the official page and steps for a country only a person can search", async () => {
    const c = started({ kind: "company", country: "Saudi Arabia" });
    const r = await c.handle(msg("ei saudi company ta ki thik ache?"));
    expect(r?.text).toContain("only a person can use the official company search");
  });

  it("says at once when no check works there, and asks the country when none was named", async () => {
    expect(
      (await started({ kind: "company", country: "Qatar" }).handle(msg("qatar company real?")))?.text,
    ).toContain("Qatar has no public company search we can use");
    user = `${user}-b`;
    await askedForEnglish(store, user);
    expect(
      (await started({ kind: "company", country: "Canada" }).handle(msg("canada company real?")))?.text,
    ).toContain("haven't yet found how to check employers in Canada");
    user = `${user}-c`;
    await askedForEnglish(store, user);
    expect((await started({ kind: "company" }).handle(msg("is my employer real?")))?.text).toContain(
      "Which country is the employer in?",
    );
  });
});
