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
    for (const t of ["ok", "Cumilla", "Saudi Arabia", "thanks", "01712", "thank you"])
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

// Real and realistic messages in Bangla: Banglish, Chittagonian, Sylheti, Noakhali, misspellings, a few English
// words. Every one must be answered in Bangla. Until 21 Dec 2026 "ãi mlesia zaiyum, hon agency bala?" got English.
const BANGLA_MESSAGES = [
  "kire mamur beta ki khobor?",
  "dalal re 3 lakh dichi, ekhon fon dhore na",
  "malik akama banay na 6 mash hoilo",
  "amar jamai dubai te, 2 mash taka pathay na",
  "hudai taka khoilam",
  "ami londone jaitam chai, kita kortam?",
  "ãi mlesia zaiyum, hon agency bala?",
  "hete kuwait thun ayi gese, ar jaite parboni?",
  "medical e unfit dise, ar kono rasta ase?",
  "ami ar parchi na, morte icche kore",
  "😭😭 kicu bujhtesi na",
  "bari jaite mon chay 🥲",
  "kaj nai 3 mash, khaite parina",
  "dhur, ei bot kono kamer na",
  "kalke flight, BMET clearance nai, somossa?",
  "Vaiya amr vai der bosor jabot jail ae ace tar kono khojkhbr ciloh naa,,, 15 din holo tar khoj payci tar documents kissu nei passport vhisha sb kisu batil hye gece akhn kivhabe ber hbe,,, jante cai vaiya plz",
  "ভাই বোনাই আমি যাওয়ার জন্য মেডিকেল করছি মেডিকেলের ম্যাথ কতদিন থাকে।",
  "work permit a to ektai jamela bhai, realse paper na ki dhoriye deshe pataya dey",
  "Vaiya akjon Grice nibe bole ajke 2mash guracce akhon uni boltese work parmit payar age procecing khoros 3lakh citese boltese ager moto atu sohoj na akhon naki kothin hoye gese tai prothome 3lakh dite hobe.. Pore work parmit asar por baki tk uni mut 12lakh tk chaite se Akhon ki korbo bujtesi na apni aktu poramorsho den.. Amr husband r jonno..",
  "vai ami 15 lak dici 3 yers hoye jacce pay na",
  "Seasonal Visa aisa malik na paile case na mara cara ar kono opy nhi.?",
  "vai,,amr visar mead ase ami kes korle ki passpot qstorai diye dibo naki,,,,ar dile kono somossa hobe na,,❤❤",
  "4:57 Vy akhon passfot joma nia... Madical korasse ar 50000 taka nis",
  "Vai total process hote koto din time lagbe???5 mas joma korci akono kono khobor pai nai😓😓Reply diyan vaiya plz plz plz",
  "Vai amar visa asche.visa te office & facilities cleaning worker lekha kintu bolce restaurant er weater. [company] contracting company. Akhon ata kmn hobe aktu janaben plz",
  "5 lokh tk tula hoice er proti mase 27500 tk kore kisti dile sonchoy koto kore kate kew janle bolben doya kore amr sami bahire thake amader tula hoice kintu amke kicu janano hoyni",
];

// Plain English questions: these must be answered in English.
const ENGLISH_MESSAGES = [
  "What does BMET require before a worker can fly to Qatar now?",
  "Is Saudi Arabia charging a new fee for Bangladeshi workers this month?",
  "How much does it cost to go to Malaysia?",
  "My employer has not paid me for three months, what can I do?",
  "Is Oman open now?",
  "Who pays for visa, medical, insurance, and flight costs—and are there repayment clauses?",
];

describe("Bangla unless clearly English", () => {
  it("answers every Bangla message in Bangla, in any script or dialect", () => {
    for (const t of BANGLA_MESSAGES) {
      expect(writtenIn(t), t).not.toBe("en");
      expect(replyLanguage(t, null), t).toBe("bn");
    }
  });

  it("answers plain English in English", () => {
    for (const t of ENGLISH_MESSAGES) {
      expect(writtenIn(t), t).toBe("en");
      expect(replyLanguage(t, null), t).toBe("en");
    }
  });

  it("keeps an explicit English choice for Banglish, but not for Bangla script", () => {
    expect(replyLanguage("ãi mlesia zaiyum, hon agency bala?", "en")).toBe("en");
    expect(replyLanguage("সৌদি যেতে কত টাকা লাগে?", "en")).toBe("bn");
  });
});
