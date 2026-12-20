import { describe, expect, it } from "vitest";
import {
  answersUs,
  asksForIt,
  chargeLeftOut,
  checkedAfter,
  editRequest,
  hasTheList,
  keepsTheList,
  listChanges,
  notAskedFor,
  oneQuestion,
  registeringLeftOut,
  roadShown,
  showsRoad,
  wantsAll,
  wantsToGo,
  womenTold,
} from "../../src/ai/leading.ts";

const ROAD = `যাওয়া যায়।

প্রথমে OEP-তে আপনার নাম থাকতে হবে, কারণ এর বাইরে কাউকে নেয় না। এরপর চাকরি, মেডিকেল আর ভিসা। সবশেষে BMET ছাড়পত্র, তারপর ফ্লাইট।

এখন কী কাজ করেন?

*সূত্র:* [12]`;

const turn = (role: "user" | "bot", text: string) => ({ id: 1, role, text, createdAt: new Date(0) });

describe("a reply to someone who is starting", () => {
  it("passes when it shows the way and asks one thing", () => {
    expect(notAskedFor(ROAD, "malaysia jaite chai, ki kora lagbe?", false)).toEqual([]);
  });

  it("is edited when it holds news, dates or prices nobody asked for", () => {
    const dump = "17 ডিসেম্বর 2026 তথ্য অনুযায়ী খোলা। দালালরা 6 লাখ টাকা চাইছে (খবর অনুযায়ী)। আপনি কী কাজ করেন?";
    expect(notAskedFor(dump, "malaysia jaite chai, ki kora lagbe?", false)).toHaveLength(2);
    expect(notAskedFor(dump, "koto taka lagbe?", false)).toEqual([]);
    expect(notAskedFor(dump, "মোট কত টাকা লাগবে?", false)).toEqual([]);
  });

  it("keeps the fee of the step being explained", () => {
    expect(notAskedFor("ফি 200 টাকা, পাসপোর্ট 4,025 টাকা।", "passport nai", true)).toEqual([]);
  });

  it("is edited when it asks two things or is written as a list", () => {
    expect(notAskedFor("কী কাজ করেন? আপনি কি মহিলা?", "jaite chai", false)).toHaveLength(1);
    expect(notAskedFor("• NID\n• মোবাইল\n\nপাসপোর্ট আছে?", "dokane kaj kori", true)).toHaveLength(1);
  });

  it("knows whether the steps were shown before", () => {
    expect(roadShown([turn("user", ROAD)])).toBe(false);
    expect(roadShown([turn("bot", ROAD)])).toBe(true);
    expect(roadShown([turn("bot", "কোন দেশে যেতে চান?")])).toBe(false);
  });

  // 20 Dec 2026: an English reply never counted as showing the way, so it was always asked for again.
  it("sees the way in an English reply too", () => {
    const en =
      "First your name goes on OEP. Then a job, the medical and the visa, then BMET clearance and your flight.";
    expect(showsRoad(en)).toBe(true);
    expect(roadShown([turn("bot", en)])).toBe(true);
    expect(showsRoad("You need a police clearance and a passport.")).toBe(false);
  });

  // The first reply is told to say the clearance waits for an offer; saying so used to cost an edit every time.
  it("leaves a police clearance that waits for an offer alone", () => {
    const waits = "পাসপোর্ট এখনই শুরু করতে পারেন; পুলিশ ক্লিয়ারেন্স চাকরির প্রস্তাব পেলে, কারণ তা কয়েক মাসই চলে।";
    expect(notAskedFor(waits, "saudi jaite chai", false)).toEqual([]);
  });

  it("tells the model before it writes what code will check after", () => {
    const first = checkedAfter("first");
    expect(first).toContain("BMET clearance and the flight");
    expect(first).toContain('At most one "?"');
    expect(first).toContain("At most 110 words");
    expect(checkedAfter("next")).toContain("how_to_register");
    expect(checkedAfter("next")).not.toContain("the flight");
    expect(checkedAfter("asked")).toContain("white background");
    expect(checkedAfter("asked", true)).toContain("No list in this reply");
  });

  it("gives the editor the reply, their words and the changes, and nothing to add", () => {
    expect(editRequest("ক", "খ", ["গ"])).toBe("Their message:\nখ\n\nThe reply:\nক\n\nChanges:\n- গ");
  });

  it("leaves a rule about women out of the first reply, and puts it in the next", () => {
    const rule = "The High Commission tells women not to go for general work.";
    const first = "কোনো চুক্তিতে নারী কর্মী নেওয়ার কথা নেই। আপনি কী কাজ করেন?";
    expect(notAskedFor(first, "malaysia jaite chai", false)).toHaveLength(1);
    expect(notAskedFor(first, "ami mohila, malaysia jaite chai", false)).toEqual([]);
    expect(notAskedFor("BOESL 20 থেকে 35 বছরের নারীদের নেয়। কোন মেশিন চালান?", "jordan jabo", false)).toEqual(
      [],
    );
    expect(notAskedFor("আগে নিবন্ধন করুন।", "dokane kaj kori", true, rule)[0]).toContain(rule);
    expect(notAskedFor("আগে নিবন্ধন করুন।", "dokane kaj kori", true)).toEqual([]);
    expect(womenTold([turn("bot", "হাইকমিশন নারীদের যেতে মানা করেছে।")])).toBe(true);
    expect(womenTold([turn("user", "ami mohila, মহিলা")])).toBe(false);
  });

  it("knows someone who wants to go from someone with an offer or in trouble", () => {
    for (const q of [
      "malaysia supershop e kaj korte chai. ki kora lagbe?",
      "আমি সৌদি যেতে চাই, কী করতে হবে?",
      "I want to go to Qatar",
    ])
      expect(wantsToGo(q)).toBe(true);
    for (const q of [
      "দালাল 5 লাখ টাকা চায়, আমি যেতে চাই",
      "passport korte koto din lage?",
      "ami deshe fire jaite chai",
      "qatar jabo naki dubai?",
    ])
      expect(wantsToGo(q)).toBe(false);
  });

  it("takes a plain answer after the steps as one, not as a new question", () => {
    const shown = [turn("bot", ROAD)];
    expect(answersUs("ami 2 bochor dhore cumillar ekta dokane kaj kori, mal uthai", shown)).toBe(true);
    expect(answersUs("ami 2 bochor dhore dokane kaj kori", [])).toBe(false);
    expect(answersUs("registration er fee koto?", shown)).toBe(false);
    expect(answersUs("ek dalal 5 lakh taka chay", shown)).toBe(false);
  });

  it("gives what they ask for instead of the next step", () => {
    const shown = [turn("bot", ROAD)];
    expect(asksForIt("amr ki ki documents lagbe in total?", shown)).toBe(true);
    expect(asksForIt("ami korbo pore kintu eksathe shob info lagbe amr", shown)).toBe(true);
    expect(asksForIt("qatar jete chai, ki ki kagoj lagbe?", [])).toBe(true);
    expect(asksForIt("registration kothay korbo?", shown)).toBe(true);
    expect(wantsToGo("qatar jete chai, ki ki kagoj lagbe?")).toBe(false);
    // The next step, a worry about a paper, and an offer are other things.
    expect(asksForIt("registration korsi. ekhon ki?", shown)).toBe(false);
    expect(asksForIt("visa r kagoj asol kina kivabe bujhbo?", shown)).toBe(false);
    expect(asksForIt("ami building dhalai er kaj kori", shown)).toBe(false);
    expect(asksForIt("ek dalal 5 lakh chay, dibo?", shown)).toBe(false);
    // 20 Dec 2026: naming the costs made "everything at once" someone starting out.
    expect(asksForIt("shob eksathe bolen, khoroch shoho", shown)).toBe(true);
    expect(wantsAll("shob eksathe bolen, khoroch shoho")).toBe(true);
    expect(asksForIt("koto khoroch hobe?", shown)).toBe(false);
    const numbered = "কাগজের তালিকা:\n1. NID\n2. পাসপোর্ট\n3. সনদ\n4. চুক্তি\n5. মেডিকেল\n\nপাসপোর্ট আগে।";
    expect(hasTheList("shob eksathe bolen, khoroch shoho", [turn("bot", numbered)])).toBe(true);
  });

  it("leads someone who has only heard that the money is good", () => {
    expect(wantsToGo("shunechi qatar e bhalo taka income kora jai. amio jete chai, amr ki koroniyo?")).toBe(
      true,
    );
  });

  it("doesn't let a reply take back what the guide says", () => {
    expect(notAskedFor("আগে সনদের কথা বলেছিলাম, সেটা ভুল ছিল। কোন জেলায় থাকেন?", "dhalai kori", true)).toHaveLength(
      1,
    );
  });

  it("notices when registering is named but not explained", () => {
    const how = "Open employee.oep.gov.bd and pay Tk 200.";
    const vague = "প্রথমে OEP-তে নিবন্ধন করে নিতে পারেন।";
    expect(registeringLeftOut(vague, "dhalai er kaj kori", [turn("bot", ROAD)], how)).toContain(how);
    expect(registeringLeftOut("employee.oep.gov.bd খুলুন।", "dhalai er kaj kori", [], how)).toBeUndefined();
    expect(registeringLeftOut(vague, "registration korsi. ekhon ki?", [], how)).toBeUndefined();
    expect(
      registeringLeftOut(vague, "dhalai er kaj kori", [turn("bot", "employee.oep.gov.bd")], how),
    ).toBeUndefined();
  });

  it("sounds like an officer, and asks one thing", () => {
    const orders = "Chrome খুলুন, নাম লিখুন, তারপর OTP দিন। আপনি কী কাজ করেন?";
    expect(notAskedFor(orders, "dokane kaj kori", true)[0]).toContain("orders");
    expect(listChanges(orders)).toHaveLength(1);
    expect(listChanges("পাসপোর্ট হতে 15 দিন লাগে, PCC হতে 7 দিন। পাসপোর্ট আছে?")).toEqual([]);
    expect(listChanges("আপনি কী কাজ করেন, আর আপনার পাসপোর্ট আছে কি?")).toHaveLength(1);
    expect(listChanges("আপনি এখন কী কাজ করেন, রাজমিস্ত্রি, হেলপার, নাকি অন্য কিছু?")).toEqual([]);
  });

  it("names the sentence with the date, and leaves the day a fee changes", () => {
    const [change] = notAskedFor("কাজ খোলা। 2026 সালের শেষে ছাড়পত্র কমেছে। কী কাজ করেন?", "qatar jete chai", false);
    expect(change).toContain("2026 সালের শেষে");
    expect(change).not.toContain("কাজ খোলা");
    expect(notAskedFor("ফি 21 ডিসেম্বর 2026 থেকে 1,725 টাকা।", "dokane kaj kori", true)).toEqual([]);
  });

  it("shortens what is around a list, never the list", () => {
    const list = Array.from({ length: 6 }, (_, i) => `• কাগজ ${i}`).join("\n");
    expect(keepsTheList(list, list)).toBe(true);
    expect(keepsTheList(list, list.replace("• কাগজ 5", ""))).toBe(false);
    expect(hasTheList("eksathe shob info lagbe", [turn("bot", list)])).toBe(true);
    expect(hasTheList("kagojer list ta abar den", [turn("bot", list)])).toBe(false);
    // Oman, 18 Dec 2026: a new question after the list is a new question.
    expect(
      hasTheList("What happens to my legal status if I get laid off, resign, or need to switch employers?", [
        turn("bot", list),
      ]),
    ).toBe(false);
    expect(hasTheList("desertion report ki?", [turn("bot", list)])).toBe(false);
  });

  it("keeps the first of two questions, and a choice as it is", () => {
    expect(oneQuestion("ভালো।\nআপনার কাছে কি পাসপোর্ট আছে, আর তার মেয়াদ কত?")).toBe("ভালো।\nআপনার কাছে কি পাসপোর্ট আছে?");
    const choice = "আপনি এখন কী কাজ করেন, রাজমিস্ত্রি, হেলপার, নাকি অন্য কিছু?";
    expect(oneQuestion(choice)).toBe(choice);
  });

  it("doesn't send the list twice, or call a paid step free", () => {
    const list = Array.from({ length: 6 }, (_, i) => `• কাগজ ${i}`).join("\n");
    expect(listChanges(list, true)[0]).toContain("no list");
    expect(listChanges(list)).toEqual([]);
    expect(listChanges("OEP নিবন্ধনের ফি 200 টাকা। এটা বিনা খরচে করা যায়।")[0]).toContain("never call it free");
  });

  it("puts the agency's charge in when they want everything", () => {
    expect(wantsAll("ekhon eksathe shob info den")).toBe(true);
    expect(wantsAll("ki ki kagoj lagbe shob bolen")).toBe(false);
    expect(chargeLeftOut("নিজের খরচ Tk 5,500 আর Tk 1,000।", "The maximum is Tk 1.65 lakh.")).toContain(
      "1.65 lakh",
    );
    expect(
      chargeLeftOut("এজেন্সি সর্বোচ্চ 1.65 লাখ টাকা নিতে পারে।", "The maximum is Tk 1.65 lakh."),
    ).toBeUndefined();
    expect(chargeLeftOut("নিজের খরচ Tk 5,500।", undefined)).toBeUndefined();
    // An English reply that gives the agency's charge has it.
    expect(
      chargeLeftOut("An agency may take at most Tk 1.65 lakh.", "The maximum is Tk 1.65 lakh."),
    ).toBeUndefined();
  });

  it("routes the original Saudi and Oman questions as reviewed on 18 Dec 2026", () => {
    const list = Array.from({ length: 7 }, (_, i) => `• কাগজ ${i}`).join("\n");
    const road = "OEP, তারপর মেডিকেল ও ভিসা, BMET ক্লিয়ারেন্স, তারপর ফ্লাইট।";
    const after = [turn("bot", road), turn("bot", list)];
    // Saudi: the papers list, then "everything at once" gets the rest without the list again.
    expect(asksForIt("ki ki kagoj lagbe shob bolen", [turn("bot", road)])).toBe(true);
    expect(hasTheList("ekhon eksathe shob info den", after)).toBe(true);
    // Oman: new questions after the list are new questions, never "the list stands".
    for (const q of [
      "Who pays for visa, medical, insurance, and flight costs—and are there repayment clauses?",
      "What are the real living, housing, and healthcare costs?",
      "What happens to my legal status if I get laid off, resign, or need to switch employers?",
      "desertion report ki?",
    ])
      expect(hasTheList(q, after)).toBe(false);
  });

  it("starts them on the passport, and leaves age for later", () => {
    const early = "পাসপোর্ট আর পুলিশ ক্লিয়ারেন্সের কাজ এখন ধরতে পারেন।";
    expect(notAskedFor(early, "saudi jaite chai", false)[0]).toContain("real job offer");
    expect(notAskedFor(early, "offer paisi", true)).toEqual([]);
    expect(notAskedFor("বয়স 21 থেকে 60 হতে হবে।", "saudi jaite chai", false)).toHaveLength(1);
    expect(notAskedFor("বয়স 21 থেকে 60 হতে হবে।", "amar boyos 45, saudi jaite chai", false)).toEqual([]);
  });

  it("keeps the police clearance for after the offer, and the rest short", () => {
    expect(listChanges("পুলিশ ক্লিয়ারেন্স আগে শুরু করলে ভালো।")[0]).toContain("real job offer");
    expect(listChanges("চাকরির প্রস্তাব পেলে পুলিশ ক্লিয়ারেন্স লাগবে।")).toEqual([]);
    expect(listChanges("কথা ".repeat(200), true)[0]).toContain("no list");
    const list = Array.from({ length: 6 }, (_, i) => `• কাগজ ${i}`).join("\n");
    expect(listChanges(list, false, "- white-background photos;")[0]).toContain("photos");
  });
});
