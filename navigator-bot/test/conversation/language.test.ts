import { describe, expect, it } from "vitest";
import {
  languageAsked,
  onlyAsksLanguage,
  replyLanguage,
  writtenIn,
} from "../../src/conversation/language.ts";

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

describe("the language they write in", () => {
  it("tells Bangla script, English and Banglish apart, and leaves names and 'ok' undecided", () => {
    // The Oman chat of 18 Dec 2026, message by message.
    expect(
      writtenIn(
        "oman e jete ekjon bangladeshi nagoriker ki ki documents lagbe? abong sekhane koto taka beton pawa jay on average?",
      ),
    ).toBe("banglish");
    expect(
      writtenIn("Who pays for visa, medical, insurance, and flight costs—and are there repayment clauses?"),
    ).toBe("en");
    expect(writtenIn("What are the real living, housing, and healthcare costs?")).toBe("en");
    expect(
      writtenIn("What happens to my legal status if I get laid off, resign, or need to switch employers?"),
    ).toBe("en");
    expect(writtenIn("desertion report ki?")).toBe("banglish");
    // The Saudi chat of 17 Dec 2026.
    expect(writtenIn("saudi te cleaner er kaj korte chai, ki kora lagbe?")).toBe("banglish");
    expect(writtenIn("ekhon eksathe shob info den")).toBe("banglish");
    expect(writtenIn("সৌদি যেতে কত টাকা লাগে?")).toBe("bn");
    expect(writtenIn("Is Oman open now?")).toBe("en");
    for (const t of ["ok", "Cumilla", "Saudi Arabia", "thanks", "01712"])
      expect(writtenIn(t)).toBeUndefined();
  });

  it("answers Banglish in Bangla unless they chose English, and keeps their language for what can't be told", () => {
    expect(replyLanguage("What are the real living costs?", null)).toBe("en");
    expect(replyLanguage("desertion report ki?", null)).toBe("bn");
    expect(replyLanguage("desertion report ki?", "en")).toBe("en");
    expect(replyLanguage("ভিসার খরচ কত?", "en")).toBe("bn");
    expect(replyLanguage("Cumilla", null, ["What are the real living costs?"])).toBe("en");
    expect(replyLanguage("Cumilla", null, ["ami cumilla te thaki", "What are the costs?"])).toBe("bn");
    expect(replyLanguage("ok", null)).toBe("bn");
  });
});
