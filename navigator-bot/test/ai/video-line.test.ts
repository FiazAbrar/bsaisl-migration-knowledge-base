import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { guideTools, type ToolSession } from "../../src/ai/tools.ts";
import { withVideo } from "../../src/ai/video-line.ts";
import { followUpChoices } from "../../src/conversation/buttons.ts";
import { headCounts } from "../../src/kb/check.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { makeKb } from "../helpers/kb-fixture.ts";

// One fact per reason a video may or may not be sent.
const FACTS: [id: string, video: string, time: string][] = [
  ["YT0001", "worker00001", "&t=51s"],
  ["YT0002", "seller00001", "&t=10s"],
  ["YT0003", "worker00001", ""], // no time
  ["YT0004", "unlisted001", "&t=10s"],
  ["YT0005", "nobody00001", "&t=10s"],
  ["YT0006", "dull0000001", "&t=10s"],
  ["YT0007", "news0000001", "&t=0s"],
  ["YT0008", "hearsay0001", "&t=10s"],
  ["YT0009", "happy000001", "&t=10s"],
];
const VIDEOS = `id,channel,title,date,who_speaks,own_story,outcome,worth
worker00001,A,"Pay, hours",2026-01-01,worker,yes,bad,5
seller00001,B,Visa,2026-01-01,seller,yes,bad,5
nobody00001,C,Visa,2026-01-01,,,,
dull0000001,D,Visa,2026-01-01,worker,yes,bad,3
news0000001,E,Visa,2026-01-01,news,no,bad,4
hearsay0001,F,Visa,2026-01-01,presenter,no,bad,5
happy000001,G,Visa,2026-01-01,worker,yes,good,5
`;
const DOC = `# Oman: guide

## Pay

${FACTS.map(([id]) => `A mason waited for his wages [${id}].`).join("\n\n")}

## Other

Something else.
`;

let kb: KnowledgeBase;
let dir: string;
let cleanup: () => Promise<void>;
let pay: number;
let other: number;

beforeAll(async () => {
  const facts = FACTS.map(
    ([id, v, t]) => `${id},https://www.youtube.com/watch?v=${v}${t},news,unofficial,2026-01-01`,
  );
  ({ dir, cleanup } = await makeKb({
    "countries/oman/doc.md": DOC,
    "countries/oman/facts.csv": `id,url,source_type,status,page_date\n${facts.join("\n")}\n`,
    "global/videos.csv": VIDEOS,
  }));
  kb = await KnowledgeBase.build(dir);
  pay = kb.sections.find((s) => s.slug === "oman" && s.heading === "Pay")?.id ?? 0;
  other = kb.sections.find((s) => s.slug === "oman" && s.heading === "Other")?.id ?? 0;
});
afterAll(() => cleanup());

const ask = (fact: string, guide = "oman") => `উত্তর\n\nভিডিও: [${guide} ${fact}]`;

describe("marks in the text the model reads", () => {
  it("give a video's id only when it may be sent, and who speaks", () => {
    const marks = (kb.section(pay)?.text.match(/\(.*?\)/g) ?? []).join(" ");
    expect(marks).toBe(
      "(video YT0001, worker) (video, seller) (video, worker) (video) (video) (video, worker) (video YT0007, news) (video, presenter) (video YT0009, worker, went well)",
    );
  });
});

describe("video line", () => {
  it("becomes a link at the fact's time, in the reply's language", () => {
    expect(withVideo(ask("YT0001"), kb, [pay])).toBe(
      "উত্তর\n\n🎥 নিজে শুনুন: https://youtu.be/worker00001?t=51",
    );
    expect(withVideo("Answer\n*Video:* [oman YT0007]", kb, [pay], "en")).toBe(
      "Answer\n\n🎥 Hear it yourself: https://youtu.be/news0000001?t=0",
    );
  });
  it("goes above the source line, wherever the model put it", () => {
    expect(withVideo(`উত্তর\n\n*সূত্র:* [${pay}]\nভিডিও: [oman YT0001]`, kb, [pay])).toBe(
      `উত্তর\n\n🎥 নিজে শুনুন: https://youtu.be/worker00001?t=51\n\n*সূত্র:* [${pay}]`,
    );
  });
  it("is dropped for a seller, no time, an unlisted or unnamed speaker, hearsay, or low worth", () => {
    for (const id of ["YT0002", "YT0003", "YT0004", "YT0005", "YT0006", "YT0008", "YT9999"])
      expect(withVideo(ask(id), kb, [pay]), id).toBe("উত্তর");
  });
  it("is dropped when no opened section cites the fact, or the guide is another one", () => {
    expect(withVideo(ask("YT0001"), kb, [other])).toBe("উত্তর");
    expect(withVideo(ask("YT0001"), kb, [])).toBe("উত্তর");
    expect(withVideo(ask("YT0001", "saudi-arabia"), kb, [pay])).toBe("উত্তর");
  });
  it("gives one video at most", () => {
    const out = withVideo("উত্তর\nভিডিও: [oman YT0002]\nভিডিও: [oman YT0001, oman YT0007]", kb, [pay]);
    expect(out.match(/youtu/g)).toHaveLength(1);
    expect(out).toContain("worker00001");
  });
});

describe("the videos the model may choose from", () => {
  const open = async (id: number, case_words: string[]) => {
    const session: ToolSession = { seen: [], sections: [], ids: [] };
    const out = await guideTools(kb, session).read_sections.execute?.(
      { section_ids: [id], case_words },
      { toolCallId: "t", messages: [], context: {} as never },
    );
    return JSON.stringify(out);
  };
  it("come with the line that offers them, when they are close to the person's case", async () => {
    const out = await open(pay, ["mason", "wages"]);
    expect(out).toContain("ভিডিও: [oman YT0001]");
    expect(out).not.toContain("ভিডিও: [oman YT0002]");
  });
  it("give the line of a story that went well only with its condition", async () => {
    const out = await open(pay, ["mason", "wages"]);
    const choices = JSON.parse(out).flatMap(
      (o: { one_video_to_hear?: { choices: object[] } }) => o.one_video_to_hear?.choices ?? [],
    );
    for (const c of choices as { line?: string; line_only_if_you_advise_this_very_road?: string }[])
      expect(c.line ?? "").not.toContain("YT0009");
  });
  it("are left out when nothing read is close", async () => {
    expect(await open(pay, ["nurse", "diploma"])).not.toContain("one_video_to_hear");
  });
});

describe("what never reaches the person", () => {
  it("strips marks and fact ids, and keeps ordinary brackets and section ids", () => {
    expect(
      withVideo("ক (video YT0001, worker)। খ (video, seller, 2022)। গ (YouTube video) [oman YT0001]", kb, [
        pay,
      ]),
    ).toBe("ক। খ। গ");
    const plain = "ক (BMET কার্ড) [212] (ভিডিও কলে কথা বলুন)";
    expect(withVideo(plain, kb, [pay])).toBe(plain);
  });
  it("strips a YouTube link the model wrote or copied from an earlier answer", () => {
    expect(
      withVideo(
        "দেখুন https://www.youtube.com/watch?v=x এখন\n\n🎥 নিজে শুনুন: https://youtu.be/seller00001?t=1",
        kb,
        [pay],
      ),
    ).toBe("দেখুন এখন");
  });
});

describe("around it", () => {
  it("a video under the numbered choices doesn't hide their buttons", () => {
    const text =
      "উত্তর\n\nখরচ জানতে **1**, মেডিকেল জানতে **2** লিখুন\n\n🎥 নিজে শুনুন: https://youtu.be/worker00001?t=51";
    expect(followUpChoices(text)).toHaveLength(2);
  });
  it("the pull-request check fails on an unreadable videos.csv, and passes without one", async () => {
    const broken = await makeKb({ "global/videos.csv": 'id,channel\nx,"never closed\n' });
    expect((await headCounts(broken.dir)).problems.join()).toContain("global/videos.csv: can't be read");
    await broken.cleanup();
    expect((await headCounts(dir)).problems).toEqual([]);
  });
});
