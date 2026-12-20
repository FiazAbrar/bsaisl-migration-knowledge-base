import { describe, expect, it } from "vitest";
import { answersUs, asksForIt, hasTheList, roadShown, wantsAll, wantsToGo } from "../../src/ai/leading.ts";

const ROAD = `যাওয়া যায়।

প্রথমে OEP-তে আপনার নাম থাকতে হবে, কারণ এর বাইরে কাউকে নেয় না। এরপর চাকরি, মেডিকেল আর ভিসা। সবশেষে BMET ছাড়পত্র, তারপর ফ্লাইট।

এখন কী কাজ করেন?

*সূত্র:* [12]`;

const turn = (role: "user" | "bot", text: string) => ({ id: 1, role, text, createdAt: new Date(0) });

describe("someone finding their way", () => {
  it("knows whether the steps were shown before", () => {
    expect(roadShown([turn("user", ROAD)])).toBe(false);
    expect(roadShown([turn("bot", ROAD)])).toBe(true);
    expect(roadShown([turn("bot", "কোন দেশে যেতে চান?")])).toBe(false);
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

  it("knows who has the list already", () => {
    const list = Array.from({ length: 6 }, (_, i) => `• কাগজ ${i}`).join("\n");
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

  it("knows who wants everything at once", () => {
    expect(wantsAll("ekhon eksathe shob info den")).toBe(true);
    expect(wantsAll("ki ki kagoj lagbe shob bolen")).toBe(false);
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
});
