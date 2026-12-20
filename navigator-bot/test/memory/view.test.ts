import { describe, expect, it } from "vitest";
import { parseCommand, parseRemove } from "../../src/conversation/commands.ts";
import { memoryItems, removeMemoryItem, renderMemory } from "../../src/memory/view.ts";

const profile = {
  destination: "Qatar",
  job: "driver",
  stage: "papers in progress",
  moneyPaid: "Tk 3 lakh to a dalal",
  worries: ["is the visa real?", "when will I fly?"],
  told: ["Qatar visa check: MOI site"],
  guesses: ["has a passport"],
};

describe("what the bot remembers, shown to the person", () => {
  it("lists their facts in order, numbered, with choices in Bangla and without the bot's own notes", () => {
    const text = renderMemory(profile, "bn");
    expect(text).toContain("1. দেশ: Qatar");
    expect(text).toContain("3. এখন কোন ধাপে: কাগজপত্র চলছে");
    expect(text).toContain("5. যা এখনো জানার বাকি: is the visa real?");
    expect(text).toContain("7. আমার ধারণা (আপনি বলেননি): has a passport");
    expect(text).not.toContain("MOI site");
    expect(text).toContain("**মুছুন 2**");
    expect(renderMemory(profile, "en")).toContain("3. Where you are now: papers in progress");
  });

  it("says so when nothing is saved", () => {
    expect(renderMemory({}, "en")).toContain("I don't have anything saved about you yet");
    expect(renderMemory({ told: ["x"] }, "bn")).toContain("এখনো আপনার সম্পর্কে কিছু সংরক্ষণ করিনি");
  });

  it("removes one fact, or one entry of a list, and keeps the rest", () => {
    const job = removeMemoryItem(profile, 2, "en");
    expect(job.profile).not.toHaveProperty("job");
    expect(job.profile).toMatchObject({ destination: "Qatar", told: profile.told });
    expect(job.text).toContain("Removed: Job or visa: driver");

    const worry = removeMemoryItem(profile, 6, "en");
    expect(worry.profile?.worries).toEqual(["is the visa real?"]);
    const last = removeMemoryItem({ guesses: ["x"] }, 1, "en");
    expect(last.profile).toEqual({});

    const none = removeMemoryItem(profile, 9, "bn");
    expect(none.profile).toBeUndefined();
    expect(none.text).toContain("9 নম্বর নেই");
    expect(memoryItems(profile, "en")).toHaveLength(7);
  });
});

describe("the memory commands", () => {
  it("knows 'my info' in English, Bangla and on Telegram, apart from 'delete my data'", () => {
    for (const t of ["my info", "What do you know about me?", "/memory", "আমার তথ্য", "আমার সম্পর্কে কী জানেন?"])
      expect(parseCommand(t)).toBe("memory");
    expect(parseCommand("আমার তথ্য মুছে দিন")).toBe("delete");
    expect(parseCommand("delete my data")).toBe("delete");
  });

  it("reads which fact to remove, with English or Bangla digits", () => {
    expect(parseRemove("remove 2")).toBe(2);
    expect(parseRemove("Delete no. 3")).toBe(3);
    expect(parseRemove("মুছুন ২")).toBe(2);
    expect(parseRemove("২ নম্বর মুছে দিন")).toBe(2);
    expect(parseRemove("ভুল 4")).toBe(4);
    expect(parseRemove("remove")).toBeUndefined();
    expect(parseRemove("2")).toBeUndefined();
    expect(parseRemove("remove 0")).toBeUndefined();
    expect(parseRemove("how do I remove 2 lakh from my debt")).toBeUndefined();
  });
});
