import { MockLanguageModelV4 } from "ai/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AiAnswerer } from "../../src/ai/answerer.ts";
import { numberMarks, withSources } from "../../src/ai/cited.ts";
import { noteLine, passageLine, peopleLike } from "../../src/ai/people-like-you.ts";
import { guideTools, type ToolSession } from "../../src/ai/tools.ts";
import { headCounts } from "../../src/kb/check.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

const HEAD = "video,who,claim,quote,country,job,group,topic,use,sells,irregular,channel,date,url";
const url = (v: string, t: string) => `https://www.youtube.com/watch?v=${v}${t}`;
const ROWS = [
  `oman0000001,"Cleaner in Muscat, man","Took his boss to the labour court and got four months' pay",q,Oman,cleaner,Cleaning,trouble,3,,,A,2024-05-01,${url("oman0000001", "&t=51s")}`,
  `doha0000001,Cleaner in Doha,Earns QR 1200,q,Qatar,cleaner,Cleaning,pay,3,,,B,2026-05-01,${url("doha0000001", "&t=5s")}`,
  `oman0000002,Driver in Salalah,Rent is OMR 25,q,Oman,driver,Driving,housing,3,,,C,2026-05-01,${url("oman0000002", "&t=9s")}`,
  `lima0000001,Cook in Lima,Likes the food,q,Peru,cook,Cooking,food,3,,,D,2026-05-01,${url("lima0000001", "&t=9s")}`,
  `sell0000001,"Man who sells visas",Oman is open,q,Oman,,,advice,3,yes,,E,2026-05-01,${url("sell0000001", "&t=9s")}`,
  `irre0000001,Man without papers,Rented an app account,q,Oman,rider,Delivery,how to,3,,yes,F,2026-05-01,${url("irre0000001", "&t=9s")}`,
  `oman0000001,"Cleaner in Muscat, man","But it took him a year",q,Oman,cleaner,Cleaning,trouble,2,,,A,2024-05-01,${url("oman0000001", "&t=200s")}`,
  `oman0000003,Cleaner in Sur,No time given,q,Oman,cleaner,Cleaning,food,1,,,G,2020-05-01,${url("oman0000003", "")}`,
];

let kb: KnowledgeBase;
let dir: string;
let cleanup: () => Promise<void>;
beforeAll(async () => {
  ({ dir, cleanup } = await makeKb({ "global/people.csv": `${HEAD}\n${ROWS.join("\n")}\n` }));
  kb = await KnowledgeBase.build(dir);
});
afterAll(() => cleanup());

/** The note at this place in the file. */
const note = (i: number) => {
  const n = kb.people[i];
  if (!n) throw new Error(`no note ${i}`);
  return n;
};
const look = (over: Partial<Parameters<typeof peopleLike>[1]>) =>
  peopleLike(kb.people, { countries: [], kindsOfWork: [], topics: [], words: [], ...over });
const ids = (notes: { id: string }[]) => notes.map((n) => n.id);

describe("people_like_you", () => {
  it("puts the same country and work first, then the work elsewhere, then the country, and nobody else", () => {
    const got = ids(look({ countries: ["Oman"], kindsOfWork: ["Cleaning"], topics: ["trouble"] }));
    expect(got.slice(0, 3)).toEqual(["PN0001", "PN0007", "PN0008"]);
    expect(got).toContain("PN0003");
    expect(got).not.toContain("PN0004");
  });
  it("gives a note with the next one the same person says, and the one before if it is within a minute", () => {
    expect(passageLine(kb.people, note(0))).toBe(
      "Cleaner in Muscat, man (Oman, 2024-05): [PN0001] Took his boss to the labour court and got four months' pay (But it took him a year)",
    );
    expect(passageLine(kb.people, note(6))).toBe(
      "Cleaner in Muscat, man (Oman, 2024-05): [PN0007] But it took him a year",
    );
    expect(passageLine(kb.people, note(1))).toBe("Cleaner in Doha (Qatar, 2026-05): [PN0002] Earns QR 1200");
  });
  it("gives at most three from one video and twelve in all", () => {
    const many = Array.from({ length: 40 }, (_, i) => ({
      ...note(0),
      id: `PN${100 + i}`,
      video: `v${i % 10}`,
    }));
    const got = peopleLike(many, { countries: ["Oman"], kindsOfWork: [], topics: [], words: [] });
    expect(got).toHaveLength(12);
    expect(Math.max(...got.map((n) => got.filter((m) => m.video === n.video).length))).toBeLessThanOrEqual(3);
  });
  it("marks a seller's word and what is against the law, and links neither", () => {
    const [sells, irregular] = [note(4), note(5)];
    expect(noteLine(sells)).toContain("SELLS VISAS");
    expect(noteLine(irregular)).toContain("never as a way to do it");
    expect([sells.link, irregular.link, kb.people[7]?.link]).toEqual([undefined, undefined, undefined]);
    expect(noteLine(note(0))).not.toContain("{");
  });
  it("says what sort of claim each note is and how many people on how many channels said the same", async () => {
    const head =
      "video,who,claim,quote,country,job,group,topic,kind,use,sells,irregular,people,channels,sellers,channel,date,url";
    const rows = [
      `kuwa0000001,Driver in Kuwait,Boss kept his passport,q,Kuwait,driver,Driving,trouble,own,3,no,,6,4,2,A,2025-03-01,${url("kuwa0000001", "&t=5s")}`,
      `kuwa0000002,Driver in Kuwait,Bosses keep passports,q,Kuwait,driver,Driving,trouble,opinion,3,no,,6,4,2,B,2025-03-01,${url("kuwa0000002", "&t=5s")}`,
      `kuwa0000003,Agent in Kuwait,Kuwait pays well,q,Kuwait,driver,Driving,pay,saw,3,yes,,1,1,1,C,2025-03-01,${url("kuwa0000003", "&t=5s")}`,
    ];
    const made = await makeKb({ "global/people.csv": `${head}\n${rows.join("\n")}\n` });
    const people = (await KnowledgeBase.build(made.dir)).people;
    const got = peopleLike(people, { countries: ["Kuwait"], kindsOfWork: [], topics: [], words: [] });
    expect(ids(got)).toEqual(["PN0001", "PN0003"]); // a view is not offered as a person like them
    expect(passageLine(people, got[0] as never)).toContain(
      "(Kuwait, 2025-03, own story; 6 people on 4 channels said the same, 2 of them sell): [PN0001]",
    );
    expect(noteLine(got[1] as never)).toContain(
      "saw it happen; nobody else found saying it): Kuwait pays well {SELLS",
    );
    await made.cleanup();
  });
  it("gives the people of a country whose guide was read, if nobody was asked for, and not twice", async () => {
    const people = `${HEAD}\n${ROWS[0]?.replace(",q,Oman,", ",q,Saudi Arabia,")}\n`;
    const saudi = await makeKb({ "global/people.csv": people });
    const own = await KnowledgeBase.build(saudi.dir);
    const id = own.sections.find((s) => s.slug === "saudi-arabia")?.id ?? 0;
    const options = { toolCallId: "t", messages: [], context: {} as never };
    const read = { they_are: "deciding" as const, section_ids: [id], case_words: ["court"] };
    const alone: ToolSession = { seen: [], sections: [], ids: [] };
    expect(JSON.stringify(await guideTools(own, alone).read_sections.execute?.(read, options))).toContain(
      "[PN0001]",
    );
    // Someone just starting hears about a person like them too (20 Dec 2026).
    for (const they_are of ["starting", "asking_one_thing"] as const) {
      const fresh: ToolSession = { seen: [], sections: [], ids: [] };
      const got = await guideTools(own, fresh).read_sections.execute?.({ ...read, they_are }, options);
      expect(JSON.stringify(got)).toContain("[PN0001]");
    }
    const both: ToolSession = { seen: [], sections: [], ids: [] };
    const tools = guideTools(own, both);
    const [sections, asked] = await Promise.all([
      tools.read_sections.execute?.(read, options),
      tools.people_like_you?.execute?.(
        { looking_for: "unpaid", countries: ["Saudi Arabia"], kinds_of_work: [], topics: [] } as never,
        options,
      ),
    ]);
    expect(JSON.stringify(sections)).not.toContain("[PN0001]");
    expect(JSON.stringify(asked)).toContain("[PN0001]");
    await saudi.cleanup();
  });
  it("is offered only when there are notes, and an unreadable file fails the pull-request check", async () => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const bare = await makeKb();
    expect(Object.keys(guideTools(await KnowledgeBase.build(bare.dir), session))).toEqual([
      "open_source",
      "guide_contents",
      "read_sections",
    ]);
    await bare.cleanup();
    const broken = await makeKb({
      "global/people.csv": `${HEAD}\nx,"never closed\n`,
      "global/videos.csv": 'id\n"x\n',
    });
    const problems = (await headCounts(broken.dir)).problems.join();
    expect(problems).toContain("global/people.csv: can't be read");
    expect(problems).toContain("global/videos.csv: can't be read");
    await broken.cleanup();
  });
});

describe("the source of a story", () => {
  it("is the minute of the video, a chip on the web and a line in a chat, and no id is left", () => {
    const text = "মাসকাটের এক ক্লিনার মামলা করে টাকা পেয়েছেন [PN0001]। দোহার একজন পান QR 1200 (PN0002)।";
    const notes = [note(0), note(1)];
    const web = withSources(text, { notes }, "bn", false);
    expect(web.text.split("\n")[0]).toBe("মাসকাটের এক ক্লিনার মামলা করে টাকা পেয়েছেন [1]। দোহার একজন পান QR 1200 [2]।");
    expect(web.sources.map((s) => s.url)).toEqual([
      "https://youtu.be/oman0000001?t=51",
      "https://youtu.be/doha0000001?t=5",
    ]);
    expect(web.sources[0]?.name).toBe("A");
    expect(web.sources[0]?.video).toBe(true);
    const chat = withSources(text, { notes }, "en", true);
    expect(chat.text).toContain("[1] A, 1 May 2024 · https://youtu.be/oman0000001?t=51");
    expect(chat.text).not.toMatch(/PN\d|🎥/u);
  });
  it("is left out for a seller, something against the law, no time, or a note it wasn't shown", () => {
    for (const id of ["PN0005", "PN0006", "PN0008", "PN9999"])
      expect(numberMarks(`কথা [${id}]।`, { notes: kb.people }, "bn").text, id).toBe("কথা।");
    expect(numberMarks("কথা [PN0001]।", { notes: [] }, "bn").text).toBe("কথা।");
  });
  it("strips marks, fact ids, the old video line and the model's own links, and keeps ordinary brackets", () => {
    expect(numberMarks("ক (video, worker)। খ (YouTube video) [YT0001, YT0002]", {}, "bn").text).toBe("ক। খ");
    expect(
      numberMarks(
        "দেখুন https://www.youtube.com/watch?v=x এখন\n\n🎥 নিজে শুনুন: https://youtu.be/a?t=1",
        {},
        "bn",
      ).text,
    ).toBe("দেখুন এখন");
    const plain = "ক (BMET কার্ড) (RL0579) (ভিডিও কলে কথা বলুন)";
    expect(numberMarks(plain, {}, "bn").text).toBe(plain);
  });
  it("sends a reply that names nobody as it is, after giving the closest note", async () => {
    const usage = {
      inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
      outputTokens: { total: 1, text: 1, reasoning: 0 },
    };
    const ask = {
      looking_for: "unpaid cleaner",
      countries: ["Oman"],
      kinds_of_work: ["Cleaning"],
      topics: ["trouble"],
    };
    const sent: string[] = [];
    const model = new MockLanguageModelV4({
      doGenerate: async (o) => {
        sent.push(JSON.stringify(o.prompt));
        const reply = (text: string) => ({
          content: [{ type: "text", text }],
          finishReason: { unified: "stop", raw: "s" },
        });
        const step =
          sent.length === 1
            ? {
                content: [
                  {
                    type: "tool-call",
                    toolCallId: "c",
                    toolName: "people_like_you",
                    input: JSON.stringify(ask),
                  },
                ],
                finishReason: { unified: "tool-calls", raw: "t" },
              }
            : sent.length === 2
              ? reply("আইনে দুই মাস পরে চাকরি ছাড়া যায়।")
              : reply("মাসকাটের এক ক্লিনার মামলা করে বেতন পেয়েছেন [PN0001]। আইনে দুই মাস পরে চাকরি ছাড়া যায়।");
        return { ...step, usage, warnings: [] } as never;
      },
    });
    const answer = await new AiAnswerer({ model, timeoutMs: 10_000 }).answer({
      channel: "whatsapp",
      userKey: "u",
      text: "বেতন দেয় না",
      lang: "bn",
      kb,
      context: { profile: {}, summary: "", turns: [], overflow: undefined },
    });
    expect(sent).toHaveLength(2);
    expect(sent.at(-1)).toContain("Use the one closest to them, Cleaner in Muscat, man in Oman");
    expect(answer.text).toBe("আইনে দুই মাস পরে চাকরি ছাড়া যায়।");
  });
  it("comes out of a whole answer", async () => {
    const usage = {
      inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
      outputTokens: { total: 1, text: 1, reasoning: 0 },
    };
    const ask = {
      looking_for: "unpaid cleaner",
      countries: ["Oman"],
      kinds_of_work: ["Cleaning"],
      topics: ["trouble"],
    };
    let call = 0;
    const model = new MockLanguageModelV4({
      doGenerate: async () =>
        ({
          content:
            call++ === 0
              ? [
                  {
                    type: "tool-call",
                    toolCallId: "c",
                    toolName: "people_like_you",
                    input: JSON.stringify(ask),
                  },
                ]
              : [{ type: "text", text: "মাসকাটের এক ক্লিনার মামলা করে বেতন পেয়েছেন [PN0001]।" }],
          finishReason: call === 1 ? { unified: "tool-calls", raw: "t" } : { unified: "stop", raw: "s" },
          usage,
          warnings: [],
        }) as never,
    });
    const answer = await new AiAnswerer({ model, timeoutMs: 10_000 }).answer({
      channel: "whatsapp",
      userKey: "u",
      text: "বেতন দেয় না",
      lang: "bn",
      kb,
      context: { profile: {}, summary: "", turns: [], overflow: undefined },
    });
    expect(answer.text).toBe(
      "মাসকাটের এক ক্লিনার মামলা করে বেতন পেয়েছেন [1]।\n\nসূত্র:\n[1] A, 1 মে 2024 · https://youtu.be/oman0000001?t=51",
    );
  });
});
