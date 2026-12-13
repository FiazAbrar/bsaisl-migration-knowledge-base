import { describe, expect, it } from "vitest";
import { languageAsked, onlyAsksLanguage } from "../../src/conversation/language.ts";

describe("language requests", () => {
  it("hears a request for English in English, Banglish and Bangla", () => {
    for (const t of [
      "English",
      "english please",
      "In English",
      "Please reply in English",
      "can you answer me in english?",
      "Can you speak English?",
      "english e bolen",
      "englishe uttor den",
      "ইংরেজিতে বলুন",
      "ইংরেজিতে উত্তর দিন",
    ]) {
      expect(languageAsked(t), t).toBe("en");
      expect(onlyAsksLanguage(t), t).toBe(true);
    }
  });

  it("hears a request for Bangla", () => {
    for (const t of ["Bangla", "বাংলায় বলুন", "banglay bolen", "bangla te likhen", "reply in bangla please"]) {
      expect(languageAsked(t), t).toBe("bn");
      expect(onlyAsksLanguage(t), t).toBe(true);
    }
  });

  it("hears a request that comes with a question, and keeps the question", () => {
    for (const t of [
      "Saudi visa cost? English please",
      "explain the saudi cost in english",
      "malaysia jete koto taka lage? english a bolen",
    ]) {
      expect(languageAsked(t), t).toBe("en");
      expect(onlyAsksLanguage(t), t).toBe(false);
    }
  });

  it("ignores questions about English", () => {
    for (const t of [
      "Do I need an English test for Korea?",
      "Do I need to write the test in English?",
      "english test lagbe?",
      "IELTS english koto score lage",
      "Is the contract in English?",
      "ইংরেজি বলতে পারি না, কোন দেশে যাব?",
      "ইংরেজিতে কথা বলতে জানতে হবে?",
      "ইংরেজিতে লিখে দিতে হবে?",
      "বাংলাদেশ থেকে সৌদি যেতে কত টাকা লাগে",
    ]) {
      expect(languageAsked(t), t).toBeUndefined();
    }
  });
});
