/**
 * Regression tests for the five issues of the manual test of 19 Dec 2026 (11 Oman and Saudi questions in English,
 * Bangla and Banglish): money sums, legal certainty, visa checks, what the conversation already holds, and sources.
 * No model is called: the prompt's rules, the code's checks and the answerer's retries are tested with mocks.
 */
import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer, banglaTaka, inLanguage, numberedBullets, tidyAnswer } from "../../src/ai/answerer.ts";
import { unsupportedNumbers } from "../../src/ai/numbers.ts";
import { questionsAsked, systemPrompt, whereWeAre } from "../../src/ai/prompt.ts";
import { hasSourceLine, withoutSourceLine } from "../../src/ai/source-line.ts";
import { alreadyAsked, guideTools, type ToolSession } from "../../src/ai/tools.ts";
import type { ConversationContext } from "../../src/conversation/context.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

const HEAD = "video,who,claim,quote,country,job,group,topic,use,sells,irregular,channel,date,url";
const STORY =
  'saud0000001,"Cleaner in Riyadh, man","Took his boss to the labour court and got four months\' pay",q,Saudi Arabia,' +
  "cleaner,Cleaning,trouble,3,,,A,2024-05-01,https://www.youtube.com/watch?v=saud0000001&t=51s";

let kb: KnowledgeBase;
let cleanup: () => Promise<void>;
beforeAll(async () => {
  const made = await makeKb({ "global/people.csv": `${HEAD}\n${STORY}\n` });
  cleanup = made.cleanup;
  kb = await KnowledgeBase.build(made.dir);
});
afterAll(() => cleanup());

const prompt = () => systemPrompt(kb, { context: emptyContext(), channel: "whatsapp" });
const emptyContext = (): ConversationContext => ({
  profile: {},
  summary: "",
  turns: [],
  overflow: undefined,
});
const bot = (id: number, text: string) => ({ id, role: "bot" as const, text, createdAt: new Date() });
const user = (id: number, text: string) => ({ id, role: "user" as const, text, createdAt: new Date() });
const withTurns = (turns: ConversationContext["turns"]): ConversationContext => ({
  ...emptyContext(),
  turns,
});

describe("1. money sums use only figures that were read or given", () => {
  const guide =
    "The Bangladesh-Oman agreement sets RO 90 a month (about Tk 29,000). A worker at a mall got RO 150.";

  it("lets a sum through when every figure in it was read or given (Bangla)", () => {
    const answer = "মাসে 29,000 টাকা ধরলে 3 লাখ টাকা উঠতে প্রায় 10 মাস, খাওয়া আর ফোনের খরচ বাদ না দিয়েই।";
    expect(unsupportedNumbers(answer, [guide, "agent 3 lakh chaise"])).toEqual([]);
  });
  it("lets a difference of two read figures through (English)", () => {
    expect(unsupportedNumbers("RO 150 is RO 60 more than the agreed RO 90.", [guide])).toEqual([]);
  });
  it("catches a living cost nobody gave, in taka, and the 'left over' worked out from it", () => {
    const answer = "খাওয়ায় মাসে 8,000 টাকা গেলে হাতে থাকে 21,000 টাকা।";
    expect(unsupportedNumbers(answer, [guide])).toEqual(expect.arrayContaining(["8000", "21000"]));
  });
  it("catches a small made-up cost in a foreign currency, which the digit check alone let through", () => {
    // Two invented figures can't vouch for each other: 90 - 40 = 50 holds only if 40 was given.
    expect(unsupportedNumbers("RO 90 a month, less RO 40 for food, leaves RO 50.", [guide])).toEqual([
      "RO 40",
      "RO 50",
    ]);
  });
  it("takes a small amount the person gave in Banglish, and the far end of a range the guide gives", () => {
    expect(
      unsupportedNumbers("At RO 70 a month that is below the agreed RO 90.", [guide, "beton 70 riyal bolse"]),
    ).toEqual([]);
    expect(
      unsupportedNumbers("Visit visas cost RO 5 to RO 30.", ["Fees are RO 5 to 30 for visit visas."]),
    ).toEqual([]);
  });
  it("tells the model to call pay pay, never to assume a living cost, and to say what a sum leaves out", () => {
    const p = prompt();
    expect(p).toContain("call it the pay, never what they keep or save");
    expect(p).toContain(
      "say in the same sentence that it is the shortest it could take, before food and rent",
    );
    expect(p).toContain("If the pay or the price itself is missing, say the sum can't be done without it");
    expect(p).toContain("Never put in a living cost, deduction, exchange rate or pay of your own");
    expect(p).toContain("never join figures from different sources into one");
    // The replay of 19 Dec 2026 based "6 months" on one mall worker's RO 150, not the agreed RO 90 (about 10 months).
    expect(p).toContain("one person's higher pay may follow as one case, never as the basis");
    expect(p).toContain('3 lakh against 1,00,780 is "almost three times", not "more than three times"');
  });
  it("no longer tells it to take off food and phone with an assumed figure (the reminder after reading)", async () => {
    const id = kb.sections.find((s) => s.slug === "saudi-arabia")?.id ?? 0;
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const out = JSON.stringify(
      await guideTools(kb, session).read_sections.execute?.(
        { they_are: "deciding", section_ids: [id], case_words: ["cleaner"] },
        { toolCallId: "t", messages: [], context: {} as never },
      ),
    );
    expect(out).toContain("do the sum on the pay alone and say it is the shortest it could take");
    expect(out).not.toContain("if you assumed a figure");
  });
});

describe("2. law, practice and what isn't confirmed are told apart", () => {
  it("names an agreement as an agreement, keeps conditions with their rule, and avoids absolute words", () => {
    const p = prompt();
    expect(p).toContain("**Law, practice, or not known.**");
    expect(p).toContain(
      "An agreement between two governments, a guideline, a contract or an employer's habit is not the law",
    );
    expect(p).toContain('never "আইন অনুযায়ী" or "by law"');
    expect(p).toContain(
      "What happens in practice (what observers, news or workers report) is said as reported",
    );
    expect(p).toContain(
      'Use "always", "never", "illegal", "isn\'t real" or "must" only where the section says it that firmly',
    );
    // The police clearance Oman asks for only if someone wants it was listed as needed (19 Dec 2026).
    expect(p).toContain(
      'a paper needed "only if someone asks for it" or "for some jobs" is never said as one everybody needs',
    );
  });
});

describe("3. a visa check online is explained with its limits", () => {
  it("says what a found and a not-found visa mean, and never calls one fake on a lookup alone", () => {
    const p = prompt();
    expect(p).toContain("**Checking a visa online.**");
    expect(p).toContain("A visa that comes up shows only that the visa exists");
    expect(p).toContain("a failed lookup alone doesn't prove it is fake");
    expect(p).toContain("be an application number instead of the visa number");
    expect(p).toContain("Never say they were cheated, or that the visa is fake, on a lookup alone");
    expect(p).toContain('A visa not found online is "not confirmed", never "fake" on that alone');
  });
  it("gives a worker in trouble abroad the embassy's labour wing after the local complaint", () => {
    expect(prompt()).toContain(
      "then the Bangladesh Embassy's labour wing with the number the country's guide gives",
    );
  });
});

describe("4. the conversation is built on, not repeated", () => {
  it("lists the question each earlier reply ended on, in English, without the source or video line", () => {
    const turns = [
      user(1, "Is Oman open?"),
      bot(2, "For most Bangladeshis, no.\n\nWhat work do you do?\n\n**Source:** BRAC Oman guide › Status"),
      user(3, "How much can I earn?"),
      bot(
        4,
        "About RO 90. Has anyone offered you a job there?\n\n🎥 Hear it yourself: https://youtu.be/x?t=1",
      ),
      user(5, "An agent wants 3 lakh."),
      bot(6, "Don't pay yet. What work do you do?"),
    ];
    expect(questionsAsked(withTurns(turns))).toEqual([
      "What work do you do?",
      "Has anyone offered you a job there?",
    ]);
  });
  it("finds the question after a Bangla full stop, for a Bangla or Banglish conversation", () => {
    const turns = [
      user(1, "Ager sob kotha consider kore bolo, amar jonno Oman jawa ki financially safe hobe?"),
      bot(2, "টাকা দেবেন না। এজেন্ট কি লিখিতভাবে ভিসা নম্বর দিয়েছে?\n\n*সূত্র:* BRAC ওমান গাইড › Status"),
    ];
    expect(questionsAsked(withTurns(turns))).toEqual(["এজেন্ট কি লিখিতভাবে ভিসা নম্বর দিয়েছে?"]);
    const lines = whereWeAre(withTurns(turns), "oman e ki police clearance lagbe?");
    expect(lines.at(-1)).toBe(
      "Questions earlier replies asked: «এজেন্ট কি লিখিতভাবে ভিসা নম্বর দিয়েছে?». Don't ask any of them again. If " +
        "they answered one, use the answer; if not, go on without it.",
    );
  });
  it("looks only at the last four replies, and adds nothing when no reply asked anything", () => {
    const old = [1, 2, 3, 4, 5].map((i) => bot(i, `Reply ${i}. Question ${i}?`));
    expect(questionsAsked(withTurns(old))).toEqual([
      "Question 2?",
      "Question 3?",
      "Question 4?",
      "Question 5?",
    ]);
    expect(questionsAsked(withTurns([bot(1, "Oman is closed to new work visas.")]))).toEqual([]);
    expect(whereWeAre(withTurns([bot(1, "Oman is closed to new work visas.")]), "ok")).toEqual([]);
  });
  it("tells the model to put a 'considering everything' question together, and not to ask again", () => {
    const p = prompt();
    expect(p).toContain(
      '"Considering everything", "ager sob kotha", "based on what I told you" asks you to put it together',
    );
    expect(p).toContain(
      '"This conversation" lists the questions earlier replies asked. Don\'t ask any of them again.',
    );
  });
});

describe("5. sources are named the same way every time", () => {
  it("has four kinds of source, never 'the guide', and different figures as different things, not corrections", () => {
    const p = prompt();
    expect(p).toContain("**Four kinds of source, said the same way every time.**");
    expect(p).toContain('Never "the guide" as the source of anything');
    expect(p).toContain(
      "A figure, its date and its source, once given in this conversation, are given the same way after that",
    );
    expect(p).toContain('never call the other a mistake or "correct" to it');
    // Kept from Phase 5: a correction needs a section opened for this reply.
    expect(p).toContain("Correct an earlier reply only when a section you opened for this reply shows");
  });
});

describe("a stranger's story is pressed for only where it helps decide", () => {
  /** How many times the model was called for one answer, after it read the Saudi guide as `theyAre`. */
  async function calls(theyAre: "asking_one_thing" | "in_trouble" | "deciding", text: string) {
    const id = kb.sections.find((s) => s.slug === "saudi-arabia")?.id ?? 0;
    const usage = {
      inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
      outputTokens: { total: 1, text: 1, reasoning: 0 },
    };
    let n = 0;
    const model = new MockLanguageModelV4({
      doGenerate: async () => {
        n += 1;
        const step =
          n === 1
            ? {
                content: [
                  {
                    type: "tool-call",
                    toolCallId: "c",
                    toolName: "read_sections",
                    input: JSON.stringify({ they_are: theyAre, section_ids: [id], case_words: ["transfer"] }),
                  },
                ],
                finishReason: { unified: "tool-calls", raw: "t" },
              }
            : {
                content: [
                  { type: "text", text: "You can move to a new employer once the contract has ended." },
                ],
                finishReason: { unified: "stop", raw: "s" },
              };
        return { ...step, usage, warnings: [] } as never;
      },
    });
    await new AiAnswerer({ model, timeoutMs: 10_000 }).answer({
      channel: "whatsapp",
      userKey: "u",
      text,
      lang: "en",
      kb,
      context: emptyContext(),
    });
    return n;
  }

  it("answers a question on the law or on what to do in one go, with no second try for a story", async () => {
    expect(await calls("asking_one_thing", "Can I change employer when my contract ends?")).toBe(2);
    expect(await calls("in_trouble", "My employer has not paid me for four months.")).toBe(2);
  });
  it("still asks once more for the story when the person is weighing an offer", async () => {
    expect(await calls("deciding", "I have an offer as a cleaner in Riyadh. Should I take it?")).toBe(3);
  });
});

describe("leftovers from the replay of 19 Dec 2026", () => {
  it("writes taka as the word after the number in a Bangla reply, and leaves English alone", () => {
    expect(banglaTaka("সরকারি ফি Tk 200, এখন Tk 1,500, তারপর Tk 1,725।")).toBe(
      "সরকারি ফি 200 টাকা, এখন 1,500 টাকা, তারপর 1,725 টাকা।",
    );
    expect(banglaTaka("Tk 1.8 লাখ টাকা থেকে Tk 3.5 লাখ")).toBe("1.8 লাখ টাকা থেকে 3.5 লাখ টাকা");
    expect(tidyAnswer("Fee Tk 200.", "en")).toBe("Fee Tk 200.");
  });
  it("numbers a list written with • , one run at a time", () => {
    expect(numberedBullets("যা লাগবে:\n• NID\n• পাসপোর্ট\n\nআর:\n• মেডিকেল")).toBe(
      "যা লাগবে:\n1. NID\n2. পাসপোর্ট\n\nআর:\n1. মেডিকেল",
    );
    expect(tidyAnswer("যা লাগবে:\n• OEP, Tk 200\n• পাসপোর্ট")).toBe("যা লাগবে:\n1. OEP, 200 টাকা\n2. পাসপোর্ট");
  });
  it("puts the questions already asked at the end of the reminder the model reads last", async () => {
    expect(alreadyAsked([])).toBe("");
    expect(alreadyAsked(["What job did the agent offer?"])).toContain(
      "Already asked in earlier replies: «What job did the agent offer?». Unless their messages since answered it, it " +
        "is still open: don't ask it again, in other words or in another language.",
    );
    const id = kb.sections.find((s) => s.slug === "saudi-arabia")?.id ?? 0;
    const session: ToolSession = {
      seen: [],
      sections: [],
      ids: [],
      askedBefore: ["What job did the agent offer?"],
    };
    const out = JSON.stringify(
      await guideTools(kb, session).read_sections.execute?.(
        { they_are: "asking_one_thing", section_ids: [id], case_words: ["papers"] },
        { toolCallId: "t", messages: [], context: {} as never },
      ),
    );
    expect(out).toContain("Already asked in earlier replies: «What job did the agent offer?»");
  });
  it("hands the answerer's reminder the question an earlier reply asked", async () => {
    const id = kb.sections.find((s) => s.slug === "saudi-arabia")?.id ?? 0;
    const usage = {
      inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
      outputTokens: { total: 1, text: 1, reasoning: 0 },
    };
    const sent: string[] = [];
    const model = new MockLanguageModelV4({
      doGenerate: async (o) => {
        sent.push(JSON.stringify(o.prompt));
        const step =
          sent.length === 1
            ? {
                content: [
                  {
                    type: "tool-call",
                    toolCallId: "c",
                    toolName: "read_sections",
                    input: JSON.stringify({
                      they_are: "asking_one_thing",
                      section_ids: [id],
                      case_words: ["papers"],
                    }),
                  },
                ],
                finishReason: { unified: "tool-calls", raw: "t" },
              }
            : {
                content: [{ type: "text", text: "পাসপোর্ট লাগবে।" }],
                finishReason: { unified: "stop", raw: "s" },
              };
        return { ...step, usage, warnings: [] } as never;
      },
    });
    await new AiAnswerer({ model, timeoutMs: 10_000 }).answer({
      channel: "whatsapp",
      userKey: "u",
      text: "Oman jawar age ki ki kagoj lagbe?",
      lang: "bn",
      kb,
      context: withTurns([
        user(1, "An agent wants 3 lakh."),
        bot(2, "Don't pay yet. What job did the agent offer?"),
      ]),
    });
    expect(sent.at(-1)).toContain("Already asked in earlier replies: «What job did the agent offer?»");
  });
});

describe("the source line people don't see", () => {
  it("is taken off English and Bangla replies, bold or not, and nothing else is", () => {
    const en =
      "Oman is closed.\n\n🎥 A worker explains: https://youtu.be/x\n\n**Source:** BRAC Oman guide › Start here › What it costs";
    expect(hasSourceLine(en)).toBe(true);
    expect(withoutSourceLine(en)).toBe("Oman is closed.\n\n🎥 A worker explains: https://youtu.be/x");
    expect(withoutSourceLine("ওমান বন্ধ।\n\n**সূত্র:** BRAC ওমান গাইড › Status")).toBe("ওমান বন্ধ।");
    expect(withoutSourceLine("ওমান বন্ধ।\n\n*সূত্র:* BRAC ওমান গাইড › Status")).toBe("ওমান বন্ধ।");
    const plain = "The source of the money is your employer: say so if asked.";
    expect(hasSourceLine(plain)).toBe(false);
    expect(withoutSourceLine(plain)).toBe(plain);
  });
});

describe("reply language", () => {
  it("tells an English reply from a Bangla one, web addresses aside", () => {
    expect(inLanguage("Register on OEP at employee.oep.gov.bd first.", "en")).toBe(true);
    expect(inLanguage("OEP-তে নাম তুলে নিতে পারেন, employee.oep.gov.bd ঠিকানায়।", "bn")).toBe(true);
    expect(inLanguage("OEP-তে নাম তুলে নিতে পারেন।", "en")).toBe(false);
    expect(inLanguage("Register on OEP first.", "bn")).toBe(false);
  });
});
