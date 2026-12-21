/**
 * The employer check as a fixed conversation (no AI): the person sends "check company" (or Bangla
 * "কোম্পানি যাচাই"), then answers one question at a time: country → registration number (or "no") → name
 * (or "skip" when a number was given). The bot then searches the official registers (src/checks/company) and answers
 * from fixed templates. "cancel" stops at any point; an unfinished check is forgotten after 30 minutes.
 *
 * Personal-number masking normally removes anything shaped like an NID or passport number. While the person
 * is answering "what is the company's number?", a valid company number for that country is kept
 * (keepSpans); everything else is still masked. Each check is counted against GUARD_CHECKS_PER_DAY.
 *
 * Countries whose register only a person can search (a CAPTCHA or a login: Saudi Arabia, Kuwait, UAE…):
 * the bot gives the official page and steps and asks for a screenshot of the result, which the document
 * check then reads and compares (src/checks/documents/evidence.ts). The bot never touches those CAPTCHAs.
 */

import type { Guard } from "../../guard/guard.ts";
import type { Channel, MemoryStore, UserRecord } from "../../memory/store.ts";
import { bnOf } from "../bangla.ts";
import { BMET_LETTER } from "../company/catalog.ts";
import type { CountryCatalogEntry } from "../company/catalog-types.ts";
import {
  type CountryInfo,
  findNumber,
  isSearchableName,
  type Lang,
  numberSpans,
  renderResult,
  type VerifyService,
} from "../company/index.ts";
import { effectiveMode, lookup, notCoveredMessage } from "../company/lookup.ts";
import { EVIDENCE_ASK, type Expected, evidenceState, openEvidence } from "../documents/evidence.ts";
import { mentions, namedCountry } from "./countries.ts";
import type { CheckModes } from "./coverage.ts";

const EXPIRE_MS = 30 * 60_000;

const STEPS = ["country", "number", "name"] as const;
type Step = (typeof STEPS)[number];
interface FlowState {
  step: Step;
  country?: string;
  number?: string;
  /** The check's language: a company name typed in English letters doesn't switch it to English. */
  lang?: Lang;
  /** Answers that didn't fit the question so far (the second one ends the check). */
  misses?: number;
  at: number;
}

const TRIGGERS = [
  "check company",
  "company check",
  "check a company",
  "check employer",
  "verify company",
  "verify employer",
  "company verify",
  "company jachai",
  "company jachai korbo",
  "কোম্পানি যাচাই",
  "কোম্পানি চেক",
  "কোম্পানী যাচাই",
  "কোম্পানী চেক",
  "নিয়োগকর্তা যাচাই",
  "/check",
];
/**
 * Looser ways to start a check, when nothing else is going on: a short message (not a question) with a
 * company word and a checking word, e.g. "company verification for singapore", "employer jachai korte chai".
 */
const COMPANY_WORD =
  /\b(company|companies|employer|kompani|kompany|companir|company[rt]?)\b|কোম্পানি|কোম্পানী|নিয়োগকর্তা/u;
const CHECK_WORD =
  /\b(check|checking|verify|verification|verified|confirm|jachai|jachay|jachaai|jacai|heck|chek|chk|cheak|chack|chec|verfy|varify)\b|যাচাই|চেক|ভেরিফাই/u;
/** A trigger typed with one letter wrong or missing ("heck company oman", "check compny"). */
const TYPO_TRIGGER = /^(c?hec?k|chek|chk|cheak|chack)\s+(compan(y|i)|compny|comapny|copmany|kompani)(\s|$)/;
const MAX_LOOSE_WORDS = 10;
/** Words that name one country's company number: "201527252G UEN" alone starts a Singapore check. */
const NUMBER_WORDS: Record<string, RegExp> = {
  sg: /\buen\b/,
  fr: /\b(siren|siret)\b/,
  by: /\bunp\b|унп/u,
};
const CANCEL = ["cancel", "stop", "exit", "quit", "বাতিল", "থামুন", "বন্ধ"];
const NO = [
  "no",
  "na",
  "nai",
  "nei",
  "no number",
  "dont know",
  "don't know",
  "jani na",
  "না",
  "নাই",
  "নেই",
  "জানি না",
  "নম্বর নেই",
];
/** Starts of a question in English, Banglish and Bangla. */
const QUESTION_START =
  /^(what|how|why|when|where|which|who|can|could|is|are|do|does|will|should|kivabe|keno|koto|kothay|kobe|কিভাবে|কেন|কত|কোথায়|কবে|কোন)(\s|$)/u;

function looksLikeQuestion(text: string): boolean {
  const t = text.trim().toLowerCase();
  return /[?？؟]/.test(t) || QUESTION_START.test(t);
}

/**
 * "cancel" / "বাতিল" anywhere in a short message ("cancel the check"); the other words ("stop", "exit"…)
 * only as the whole message, because they also appear in company names ("One Stop Trading").
 */
function isCancel(said: string): boolean {
  const words = said.split(" ");
  return CANCEL.includes(said) || (words.length <= 4 && ["cancel", "বাতিল"].some((w) => words.includes(w)));
}

/** Words that make a phrase a company's name: "Al Noor Trading", "keppel shipyard ltd". */
const LEGAL_FORM =
  /\b(?:ltd|limited|llc|l\.l\.c|co|company|corp|corporation|inc|plc|pte|sdn|bhd|gmbh|sarl|sas|srl|s\.r\.l|est|establishment|trading|contracting|group|holding|holdings|industries|enterprise|enterprises|services|international|construction|factory|hotel|hospital)\b/i;

/**
 * A company name typed where the number was asked ("Keppel Shipyard"), not chat ("hello there"): Latin
 * letters only, with every word capitalised or a company word in it.
 */
function looksLikeCompanyName(text: string): boolean {
  const words = text.split(/\s+/).filter(Boolean);
  if (
    words.length === 0 ||
    words.length > 8 ||
    !/^\p{Script=Latin}[\p{Script=Latin} .,&'()\-/]*$/u.test(text)
  )
    return false;
  return LEGAL_FORM.test(text) || words.every((w) => /^[\p{Lu}&(]/u.test(w));
}

const SKIP = ["skip", "no", "na", "বাদ", "বাদ দিন", "না"];
/** A register number typed on its own: digits, maybe a letter or two and a branch ("11700-3", "C934", "3813-K"). */
const REGISTER_NUMBER = /^(?=(?:\D*\d){3})[A-Za-z]{0,3}[ -]?\d[\d .\-/]{1,20}[A-Za-z]?$/;
const BD_PHONE = /^(\+?88)?01\d{9}$/;
/** Short replies that are not a company's name. */
const NOT_A_NAME = new Set([
  "ok",
  "okay",
  "thanks",
  "thank you",
  "yes",
  "hi",
  "hello",
  "done",
  "wait",
  "searching",
  "ঠিক আছে",
  "ধন্যবাদ",
  "হ্যাঁ",
  "আচ্ছা",
  "ok thanks",
]);

function normalise(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[!.?।,]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const T = {
  en: {
    askCountry: (list: string) =>
      `Which country is the employer in? I can check companies in: ${list}.\n(Send **cancel** to stop.)`,
    notSupported: (list: string) =>
      `I can't check companies in that country automatically yet. I can check: ${list}.\n` +
      `For other countries, ask the agency for the employer's registration number and a copy of its licence. ${BMET_LETTER.en}\nSend a country name, or **cancel**.`,
    askNumber: (country: string, labels: string) =>
      `${country}: do you have the company's registration number? It looks like: ${labels}. It is often on the job offer or the BMET permission letter.\nSend the number, or send **no**.`,
    badNumber: (labels: string) =>
      `That doesn't look like a valid ${labels}. Please check it and send it again, or send **no**.`,
    askNameOnly: (country: string) =>
      `${country}: send the company's name, exactly as written on your job offer or BMET permission letter.`,
    numberOnly: (country: string, labels: string) =>
      `${country} can only be checked by the company's ${labels}. Ask the agency or the employer for it, then send **check company** again.`,
    askName: (canSkip: boolean) =>
      "Now send the company's name, exactly as written on your job offer or BMET permission letter." +
      (canSkip ? "\n(Send **skip** to check the number only.)" : ""),
    latinOnly: "Please type the company's name in English letters, as written on the letter.",
    badName: "Please send the company's full name (at least 3 letters), as written on the letter.",
    needName: "Please send the company's name.",
    checking: "Checking the official register… this can take a few seconds.",
    cancelled: "OK, I stopped the company check. Ask me anything else.",
    limit: "You've reached today's limit of company checks. Please try again tomorrow.",
    failed: "Sorry, the check didn't work. Please try again in a few minutes.",
    withYourHelp: "With your help (you search the official page, I check your screenshot):",
    willCompare: (what: string) => `I'll check that your screenshot shows this company: **${what}**.`,
    sendNumberToo: (label: string) =>
      `If you have the company's ${label}, send it now too, so I can check the screenshot is the same company.`,
    noted: (n: string) =>
      `Noted: **${n}**. When you have searched, send the screenshot and I'll check it shows this company.`,
    sendNameToo:
      "Send me the company's name now, exactly as written on your job offer or BMET permission letter, so I can check the screenshot shows the same company.",
  },
  bn: {
    askCountry: (list: string) =>
      `নিয়োগকর্তা কোন দেশের? যেসব দেশের কোম্পানি যাচাই করতে পারি: ${list}।\n(থামাতে **বাতিল** লিখুন।)`,
    notSupported: (list: string) =>
      `ওই দেশের কোম্পানি এখনো স্বয়ংক্রিয়ভাবে যাচাই করতে পারি না। যেসব দেশের পারি: ${list}।\n` +
      `অন্য দেশের ক্ষেত্রে এজেন্সির কাছে নিয়োগকর্তার নিবন্ধন নম্বর ও লাইসেন্সের কপি চান। ${BMET_LETTER.bn}\nএকটি দেশের নাম লিখুন, অথবা **বাতিল** লিখুন।`,
    askNumber: (country: string, labels: string) =>
      `${country}: কোম্পানির নিবন্ধন নম্বর কি আপনার কাছে আছে? নম্বরটি এমন: ${labels}। এটি প্রায়ই চাকরির প্রস্তাব বা বিএমইটি অনুমতিপত্রে থাকে।\nনম্বরটি পাঠান, অথবা **না** লিখুন।`,
    badNumber: (labels: string) => `এটি সঠিক ${labels} মনে হচ্ছে না। নম্বরটি মিলিয়ে আবার পাঠান, অথবা **না** লিখুন।`,
    askNameOnly: (country: string) =>
      `${country}: কোম্পানির নাম পাঠান, চাকরির প্রস্তাব বা বিএমইটি অনুমতিপত্রে যেভাবে লেখা আছে ঠিক সেভাবে।`,
    numberOnly: (country: string, labels: string) =>
      `${bnOf(country)} কোম্পানি শুধু ${labels} দিয়ে যাচাই করা যায়। এজেন্সি বা নিয়োগকর্তার কাছ থেকে নম্বরটি নিন, তারপর আবার **কোম্পানি যাচাই** লিখুন।`,
    askName: (canSkip: boolean) =>
      "এবার কোম্পানির নাম পাঠান, চাকরির প্রস্তাব বা বিএমইটি অনুমতিপত্রে যেভাবে লেখা আছে ঠিক সেভাবে।" +
      (canSkip ? "\n(শুধু নম্বর যাচাই করতে **বাদ** লিখুন।)" : ""),
    latinOnly: "কোম্পানির নামটি ইংরেজি অক্ষরে লিখুন, চিঠিতে যেভাবে লেখা আছে।",
    badName: "কোম্পানির পুরো নামটি পাঠান (অন্তত 3টি অক্ষর), চিঠিতে যেভাবে লেখা আছে।",
    needName: "কোম্পানির নামটি পাঠান।",
    checking: "সরকারি নিবন্ধন তালিকায় খোঁজা হচ্ছে… কয়েক সেকেন্ড লাগতে পারে।",
    cancelled: "ঠিক আছে, কোম্পানি যাচাই বন্ধ করলাম। অন্য কিছু জানতে চাইলে লিখুন।",
    limit: "আজকের কোম্পানি যাচাইয়ের সীমা শেষ। দয়া করে আগামীকাল আবার চেষ্টা করুন।",
    failed: "দুঃখিত, যাচাই করা গেল না। কয়েক মিনিট পরে আবার চেষ্টা করুন।",
    withYourHelp: "আপনার সাহায্যে (আপনি সরকারি পেজে খুঁজবেন, আমি আপনার স্ক্রিনশট যাচাই করব):",
    willCompare: (what: string) => `স্ক্রিনশটে এই কোম্পানিটিই আছে কি না, মিলিয়ে দেখব: **${what}**।`,
    sendNumberToo: (label: string) =>
      `কোম্পানির ${label} আপনার কাছে থাকলে এখনই পাঠান, যাতে স্ক্রিনশটে একই কোম্পানি আছে কি না মিলিয়ে দেখতে পারি।`,
    noted: (n: string) => `লিখে রাখলাম: **${n}**। খোঁজা শেষ হলে স্ক্রিনশট পাঠান, এই কোম্পানিটিই আছে কি না মিলিয়ে দেখব।`,
    sendNameToo:
      "কোম্পানির নামটি এখনই পাঠান, চাকরির প্রস্তাব বা বিএমইটি অনুমতিপত্রে যেভাবে লেখা আছে ঠিক সেভাবে, যাতে স্ক্রিনশটে একই কোম্পানি আছে কি না মিলিয়ে দেখতে পারি।",
  },
};

export interface CheckFlowDeps {
  verifier: VerifyService;
  /** With the catalogue, countries only a person can search are guided step by step (and a screenshot). */
  catalog?: readonly CountryCatalogEntry[];
  /** Whether screenshots can be read (DOC_READING); without it the guided steps don't ask for one. */
  readsScreenshots?: boolean;
  store: MemoryStore;
  guard: Guard;
  now?: () => number;
}

export interface CheckTurn {
  channel: Channel;
  userKey: string;
  /** The message after masking. */
  text: string;
  lang: Lang;
  user: UserRecord;
  /** Sends a message before the final reply ("checking…"), where the channel allows it. */
  progress?: (text: string) => Promise<void>;
}

export class CheckFlow {
  private readonly deps: CheckFlowDeps;
  private readonly now: () => number;

  constructor(deps: CheckFlowDeps) {
    this.deps = deps;
    this.now = deps.now ?? Date.now;
  }

  /** What the check does in each country it knows, for the AI (coverage.ts). */
  modes(): CheckModes {
    const { catalog, verifier } = this.deps;
    const automatic = verifier.countries().map((c) => c.name.en);
    const byMode = (mode: string) =>
      (catalog ?? []).filter((e) => effectiveMode(e, verifier) === mode).map((e) => e.name.en);
    return {
      automatic,
      guided: this.guidedCountries().map((e) => e.name.en),
      // Built but not switched on yet: the check says what to do until then, as for a country with no register.
      fallback: [...byMode("fallback"), ...byMode("coming_soon")].filter((n) => !automatic.includes(n)),
      screenshots: Boolean(this.deps.readsScreenshots),
    };
  }

  /** Does this message belong to an employer check: a way to start one, or an answer to its question? */
  wants(text: string, user: UserRecord): boolean {
    if (this.state(user) !== undefined) return true;
    return (
      startsCheck(text) ||
      this.numberStart(text) !== undefined ||
      this.evidenceNumber(text, user) !== undefined ||
      this.evidenceName(text, user) !== undefined
    );
  }

  /**
   * Ranges of `text` to keep out of personal-number masking: a valid company number at the number step, or in
   * a message that starts a check with its country and number (also mid-check, where it starts over); for a
   * country only a person can search, its company number when the check starts or while its screenshot
   * session is open (a Saudi unified number has as many digits as an NID).
   */
  keepSpans(text: string, user: UserRecord): [number, number][] {
    const state = this.state(user);
    const guided = this.guidedStart(text) ?? (state ? undefined : this.evidenceNumber(text, user)?.entry);
    if (guided?.companyNumbers) return numberSpans(text, guided.companyNumbers);
    const started =
      !state || isTrigger(text) || this.startsWithCountry(text) ? this.numberStart(text) : undefined;
    const country = started?.country.id ?? (state?.step === "number" ? state.country : undefined);
    return country ? numberSpans(text, this.formats(country)) : [];
  }

  /**
   * For a check the AI starts (start): a company number for the country it understood, kept out of personal-number
   * masking as keepSpans keeps one mid-check. Everything else in the message is still masked.
   */
  startSpans(text: string, country?: string): [number, number][] {
    if (!country) return [];
    const auto = this.deps.verifier.detectCountry(country);
    if (auto) return numberSpans(text, this.formats(auto.id));
    const guided = this.guidedCountry(country);
    return guided?.companyNumbers ? numberSpans(text, guided.companyNumbers) : [];
  }

  /** A short message that starts a check and names a country it can check. */
  private startsWithCountry(text: string): boolean {
    return startsCheck(text) && this.deps.verifier.detectCountry(text) !== undefined;
  }

  /** A short message that starts a check for a country only a person can search ("Check this Saudi company"). */
  private guidedStart(text: string): CountryCatalogEntry | undefined {
    if (!startsCheck(text) || this.deps.verifier.detectCountry(text)) return undefined;
    return this.guidedCountry(text);
  }

  /**
   * A company number sent on its own while a screenshot session is open ("7001234567"): it is added to the
   * session, so the screenshot can be compared with it.
   */
  private evidenceNumber(
    text: string,
    user: UserRecord,
  ): { entry: CountryCatalogEntry; expected: Expected; number: string } | undefined {
    if (!this.deps.readsScreenshots || startsCheck(text) || looksLikeQuestion(text)) return undefined;
    if (normalise(text).split(" ").length > MAX_LOOSE_WORDS) return undefined;
    const expected = openEvidence(user.checkFlow, this.now());
    const entry = expected && (this.deps.catalog ?? []).find((c) => c.id === expected.country);
    const number = entry ? findNumber(text, entry.companyNumbers ?? []) : undefined;
    return entry && expected && number ? { entry, expected, number } : undefined;
  }

  /**
   * The company's name, sent right after the bot asked for it in a screenshot session ("Fincantieri"): it is
   * added to the session, so the screenshot is compared with it (12 Dec 2026: without this, the name went to
   * the guide answerer and a list of results was judged by its first row). Only while the question is open
   * (30 minutes), only once, and not a question, a greeting or a new check.
   */
  private evidenceName(
    text: string,
    user: UserRecord,
  ): { expected: Expected; name?: string; number?: string } | undefined {
    if (!this.deps.readsScreenshots || startsCheck(text) || looksLikeQuestion(text)) return undefined;
    const expected = openEvidence(user.checkFlow, this.now());
    if (!expected || expected.number) return undefined;
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const name = (lines.at(-1) ?? "").slice(0, 120);
    // A register number in a country with no number format ("11700-3", "C934", "3813-K"): kept while the
    // session has none, also after a list screenshot (the bot then asks for the branch number). Not a
    // Bangladeshi phone number.
    if (
      lines.length === 1 &&
      REGISTER_NUMBER.test(name) &&
      !BD_PHONE.test(name.replace(/[\s-]/g, "")) &&
      !(this.deps.catalog ?? []).find((e) => e.id === expected.country)?.companyNumbers?.length
    )
      return { expected, number: name };
    const raw = user.checkFlow as { askName?: unknown; at?: unknown } | null;
    if (!raw || raw.askName !== true || typeof raw.at !== "number" || this.now() - raw.at > EXPIRE_MS)
      return undefined;
    if (expected.name) return undefined;
    const said = normalise(name);
    if (NOT_A_NAME.has(said) || SKIP.includes(said) || NO.includes(said) || isCancel(said)) return undefined;
    if (this.guidedCountry(name) && said.split(" ").length <= 2) return undefined;
    // A number is the number's business (evidenceNumber), not a name.
    if (/^[\d\s\-/.]+$/.test(name)) return undefined;
    return isSearchableName(name) ? { expected, name } : undefined;
  }

  /**
   * A short message that holds a valid company number and says whose: it names the country's number ("UEN"),
   * or it starts a check and names the country ("Check this Jordan company: national number 200012583").
   * Start there, without asking for the number again.
   */
  private numberStart(text: string): { country: CountryInfo; number: string } | undefined {
    const said = normalise(text);
    if (said.split(" ").length > MAX_LOOSE_WORDS || looksLikeQuestion(text)) return undefined;
    for (const country of this.deps.verifier.countries()) {
      const word = NUMBER_WORDS[country.id];
      if (!word?.test(said)) continue;
      const number = findNumber(text, this.formats(country.id));
      if (number) return { country, number };
    }
    if (!startsCheck(text)) return undefined;
    const country = this.deps.verifier.detectCountry(text);
    const number = country ? findNumber(text, this.formats(country.id)) : undefined;
    return country && number ? { country, number } : undefined;
  }

  /**
   * The reply, or null when the message isn't an answer to the check's question (a new question, or a
   * second answer that doesn't fit): the check is then dropped and the message answered as usual.
   */
  async handle(input: CheckTurn): Promise<string | null> {
    const said = normalise(input.text);
    const state = this.state(input.user);
    // A new check mid-check ("Check this Jordan company: …") starts over; a trigger alone does too.
    const restart =
      !state ||
      isTrigger(input.text) ||
      this.startsWithCountry(input.text) ||
      this.guidedStart(input.text) !== undefined;
    // Bangla script always gets Bangla; Latin letters (often just a company name) keep the check's language.
    // input.lang is the language they write in (conversation/language.ts), so a check started in English runs in English.
    const lang = restart || input.lang === "bn" ? input.lang : (state.lang ?? input.lang);
    const turn: CheckTurn = { ...input, lang };
    const t = T[turn.lang];
    const list = this.countryList(turn.lang);

    if (isCancel(said)) {
      await this.save(turn.userKey, null);
      return t.cancelled;
    }

    // A company number for the open screenshot session: remember it for the comparison.
    const added = state ? undefined : this.evidenceNumber(turn.text, turn.user);
    if (added) {
      await this.deps.store.setCheckFlow(turn.userKey, {
        ...evidenceState({ ...added.expected, number: added.number }, turn.lang, this.now()),
      });
      return t.noted(added.number);
    }

    // A company name for the open screenshot session, when the bot asked for one: remember it too.
    const namedNow = state ? undefined : this.evidenceName(turn.text, turn.user);
    if (namedNow) {
      await this.deps.store.setCheckFlow(turn.userKey, {
        ...evidenceState(
          {
            ...namedNow.expected,
            ...(namedNow.name ? { name: namedNow.name } : {}),
            ...(namedNow.number ? { number: namedNow.number } : {}),
          },
          turn.lang,
          this.now(),
        ),
      });
      return t.noted(namedNow.number ?? namedNow.name ?? "");
    }

    if (!state || restart) {
      const started = this.numberStart(turn.text);
      if (started) {
        const { country, number } = started;
        await this.save(turn.userKey, {
          step: "name",
          country: country.id,
          number,
          lang: turn.lang,
          at: this.now(),
        });
        return `${country.name[turn.lang]}: ${number}\n${t.askName(true)}`;
      }
      const country = this.deps.verifier.detectCountry(turn.text);
      if (country) {
        // "Check this Jordan company: البنك العربي": the name after the colon, checked at once.
        const name = startsCheck(turn.text) ? nameAfterColon(turn.text) : undefined;
        const script = name && /[ঀ-৿]/.test(name) && !this.acceptsLocalScript(country.id);
        if (name && !script && isSearchableName(name) && this.byName(country.id))
          return this.run(turn, country.id, undefined, name);
        const asked = await this.askNumber(turn, country);
        // A Bangla name for a register that only has Latin names: say so now, not after the next reply.
        return script && this.formats(country.id).length === 0 ? t.latinOnly : asked;
      }
      const guided = this.guidedCountry(turn.text);
      if (guided) return this.guide(turn, guided);
      const cannot = this.uncheckable(turn.text);
      if (cannot) return cannot === true ? this.notCovered(turn, turn.text) : this.cannotCheck(turn, cannot);
      await this.save(turn.userKey, { step: "country", lang: turn.lang, at: this.now() });
      return t.askCountry(list);
    }

    // A question in the middle of the check ("what is the salary?") is a new topic: leave the check.
    if (looksLikeQuestion(turn.text)) {
      await this.save(turn.userKey, null);
      return null;
    }

    if (state.step === "country") {
      const country = this.deps.verifier.detectCountry(turn.text);
      const guided = country ? undefined : this.guidedCountry(turn.text);
      if (guided) return this.guide(turn, guided);
      const cannot = country ? undefined : this.uncheckable(turn.text);
      if (cannot) return cannot === true ? this.notCovered(turn, turn.text) : this.cannotCheck(turn, cannot);
      if (!country) return this.miss(turn, state, t.notSupported(list));
      return this.askNumber(turn, country);
    }

    const country = state.country as string;
    if (state.step === "number") {
      if (NO.includes(said)) {
        if (!this.byName(country)) {
          await this.save(turn.userKey, null);
          const named =
            this.deps.verifier.countries().find((c) => c.id === country)?.name[turn.lang] ?? country;
          return t.numberOnly(named, this.labels(country, turn.lang));
        }
        await this.save(turn.userKey, { step: "name", country, lang: turn.lang, at: this.now() });
        return t.askName(false);
      }
      const number = findNumber(turn.text, this.formats(country));
      // A company name sent instead of the number: search by it, as if "no" came first.
      const typedName = (
        turn.text
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .at(-1) ?? ""
      ).slice(0, 120);
      if (
        !number &&
        !/\d/.test(typedName) &&
        looksLikeCompanyName(typedName) &&
        !NOT_A_NAME.has(said) &&
        this.byName(country) &&
        isSearchableName(typedName) &&
        (!/[ঀ-৿]/.test(typedName) || this.acceptsLocalScript(country))
      )
        return this.run(turn, country, undefined, typedName);
      if (!number) return this.miss(turn, state, t.badNumber(this.labels(country, turn.lang)));
      await this.save(turn.userKey, { step: "name", country, number, lang: turn.lang, at: this.now() });
      return t.askName(true);
    }

    // The name step. Several messages sent together arrive joined by line breaks: the last one counts.
    const skip = SKIP.includes(said);
    if (skip && !state.number) return this.miss(turn, state, t.needName);
    const lines = turn.text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const name = skip ? undefined : (lines.at(-1) ?? "").slice(0, 120);
    if (name && /[ঀ-৿]/.test(name) && !this.acceptsLocalScript(country)) {
      return this.miss(turn, state, t.latinOnly);
    }
    if (name && !isSearchableName(name)) return this.miss(turn, state, t.badName);
    return this.run(turn, country, state.number, name);
  }

  /** An answer that doesn't fit: ask again once; the second time, leave the check (null). */
  private async miss(turn: CheckTurn, state: FlowState, again: string): Promise<string | null> {
    const misses = (state.misses ?? 0) + 1;
    if (misses >= 2) {
      await this.save(turn.userKey, null);
      return null;
    }
    await this.save(turn.userKey, { ...state, misses, at: this.now() });
    return again;
  }

  private async askNumber(turn: CheckTurn, country: CountryInfo): Promise<string> {
    // A register with no company number (the UK sponsor list) is searched by name: ask for it straight away.
    if (this.formats(country.id).length === 0) {
      await this.save(turn.userKey, { step: "name", country: country.id, lang: turn.lang, at: this.now() });
      return T[turn.lang].askNameOnly(country.name[turn.lang]);
    }
    await this.save(turn.userKey, { step: "number", country: country.id, lang: turn.lang, at: this.now() });
    return T[turn.lang].askNumber(country.name[turn.lang], this.labels(country.id, turn.lang));
  }

  private async run(turn: CheckTurn, country: string, number?: string, name?: string): Promise<string> {
    const t = T[turn.lang];
    const decision = await this.deps.guard.employerCheck(turn.channel, turn.userKey);
    if (!decision.ok) {
      await this.save(turn.userKey, null);
      return t.limit;
    }
    if (turn.progress) await turn.progress(t.checking).catch(() => undefined);
    try {
      const result = await this.deps.verifier.check({
        country,
        ...(number ? { number } : {}),
        ...(name ? { nameLatin: name } : {}),
      });
      // The state is cleared only now, so a restart mid-check repeats the check instead of losing it.
      await this.save(turn.userKey, null);
      // A check the register couldn't answer doesn't count against the person's daily limit.
      if (result.verdict === "cannot_check") {
        await this.deps.guard.refundEmployerCheck(turn.channel, turn.userKey).catch(() => undefined);
      }
      const manifests = this.deps.verifier.sourcesFor(country).map((s) => s.manifest);
      const version = (id: string) => manifests.find((m) => m.id === id)?.version ?? "?";
      await this.deps.store
        .logCheck({
          country,
          searchedBy: number ? "number" : "name",
          queryName: name ? normalise(name).slice(0, 120) : null,
          queryNumber: number ?? null,
          verdict: result.verdict,
          reason: result.reason,
          sources: result.sources.map((s) => `${s.sourceId}@${version(s.sourceId)}:${s.outcome}`).join(","),
        })
        .catch(() => undefined);
      return renderResult(result, manifests, turn.lang);
    } catch {
      await this.save(turn.userKey, null);
      await this.deps.guard.refundEmployerCheck(turn.channel, turn.userKey).catch(() => undefined);
      return t.failed;
    }
  }

  /** The saved check, if it is recent and still makes sense (its country can still be checked). */
  private state(user: UserRecord): FlowState | undefined {
    const s = user.checkFlow as FlowState | null;
    if (!s || !STEPS.includes(s.step) || typeof s.at !== "number") return undefined;
    if (s.lang !== undefined && s.lang !== "en" && s.lang !== "bn") return undefined;
    if (this.now() - s.at > EXPIRE_MS) return undefined;
    if (s.step !== "country" && !this.deps.verifier.countries().some((c) => c.id === s.country)) {
      return undefined;
    }
    return s;
  }

  private async save(userKey: string, state: FlowState | null): Promise<void> {
    await this.deps.store.setCheckFlow(userKey, state as Record<string, unknown> | null);
  }

  /** Whether any register for the country can be searched by name. */
  private byName(country: string): boolean {
    return this.deps.verifier.sourcesFor(country).some((src) => src.manifest.searchBy.name);
  }

  private formats(country: string) {
    return this.deps.verifier.sourcesFor(country).flatMap((s) => s.manifest.numberFormats);
  }

  private labels(country: string, lang: Lang): string {
    return [...new Set(this.formats(country).map((f) => f.label[lang]))].join(", ");
  }

  private countryList(lang: Lang): string {
    const auto = this.deps.verifier.countries().map((c) => c.name[lang]);
    const guided = this.guidedCountries().map((c) => c.name[lang]);
    const t = T[lang];
    const stop = lang === "bn" ? "।" : ".";
    return guided.length
      ? `${auto.join(", ")}${stop} ${t.withYourHelp} ${guided.join(", ")}`
      : auto.join(", ");
  }

  /** Countries whose official search only a person can use (CAPTCHA, login), with steps to give. */
  private guidedCountries(): CountryCatalogEntry[] {
    const { catalog, verifier } = this.deps;
    return (catalog ?? []).filter(
      (e) => (e.official?.length ?? 0) > 0 && effectiveMode(e, verifier) === "guided",
    );
  }

  private guidedCountry(text: string): CountryCatalogEntry | undefined {
    const lower = text.normalize("NFC").toLowerCase();
    return this.guidedCountries().find((c) =>
      c.aliases.some((alias) => {
        const a = alias.normalize("NFC").toLowerCase();
        return /[ঀ-৿]/.test(a)
          ? lower.includes(a)
          : new RegExp(`(^|[^\\p{L}])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\p{L}]|$)`, "u").test(
              lower,
            );
      }),
    );
  }

  /** A country only a person can search: the official page and steps, then (if on) "send a screenshot". */
  private async guide(turn: CheckTurn, entry: CountryCatalogEntry, named?: string): Promise<string> {
    const { catalog, verifier } = this.deps;
    const res = await lookup(verifier, catalog ?? [], { country: entry.id }, turn.lang);
    if (!this.deps.readsScreenshots) {
      await this.save(turn.userKey, null);
      return res.message;
    }
    // The company the person named when starting ("Check this Saudi company: 7001234567", or a name after a
    // colon): the screenshot is compared with it. Without one, ask for the number where the country has one.
    const formats = entry.companyNumbers ?? [];
    const number = findNumber(turn.text, formats);
    const name = number
      ? undefined
      : (named ?? (startsCheck(turn.text) ? nameAfterColon(turn.text) : undefined));
    await this.deps.store.setCheckFlow(turn.userKey, {
      ...evidenceState(
        { country: entry.id, ...(number ? { number } : {}), ...(name ? { name } : {}) },
        turn.lang,
        this.now(),
      ),
      // The bot asks for the company (below): its name may come next (evidenceName).
      ...(number || name ? {} : { askName: true }),
    });
    const t = T[turn.lang];
    const company =
      number || name
        ? t.willCompare(number ?? name ?? "")
        : formats[0]
          ? t.sendNumberToo(formats[0].label[turn.lang])
          : t.sendNameToo;
    return [res.message, company, EVIDENCE_ASK[turn.lang]].filter(Boolean).join("\n\n");
  }

  /**
   * A check the AI started, from what the person said ("is this Saudi company real?"): the country and the
   * company's name it understood, if any. Whatever can be done for that country is done at once: the official
   * search, the official page and steps, or, where no check works, what to do instead.
   */
  async start(turn: CheckTurn, country?: string, name?: string): Promise<string> {
    const t = T[turn.lang];
    if (!country) {
      await this.save(turn.userKey, { step: "country", lang: turn.lang, at: this.now() });
      return t.askCountry(this.countryList(turn.lang));
    }
    const auto = this.deps.verifier.detectCountry(country);
    const company = name?.trim().slice(0, 120);
    if (auto) {
      // A company number already in the message, or read from their photo, is searched at once.
      const number = findNumber(turn.text, this.formats(auto.id));
      if (number) return this.run(turn, auto.id, number);
      const script = company && /[ঀ-৿]/.test(company) && !this.acceptsLocalScript(auto.id);
      if (company && !script && isSearchableName(company) && this.byName(auto.id))
        return this.run(turn, auto.id, undefined, company);
      return this.askNumber(turn, auto);
    }
    const guided = this.guidedCountry(country);
    if (guided) return this.guide(turn, guided, company);
    const cannot = this.uncheckable(country);
    if (cannot && cannot !== true) return this.cannotCheck(turn, cannot);
    return this.notCovered(turn, country);
  }

  /**
   * A country named in `text` that no search here works for: its catalogue entry (no public register, or not
   * switched on yet), `true` for a destination the catalogue doesn't have at all, undefined for no country.
   */
  private uncheckable(text: string): CountryCatalogEntry | true | undefined {
    const entry = (this.deps.catalog ?? []).find((e) =>
      [e.name.en, e.name.bn, ...e.aliases].some((a) => mentions(text, a)),
    );
    if (entry) return entry;
    return namedCountry(text) ? true : undefined;
  }

  /** A country in the catalogue with no search the bot can run: what to do instead, at once; the check ends. */
  private async cannotCheck(turn: CheckTurn, entry: CountryCatalogEntry): Promise<string> {
    await this.save(turn.userKey, null);
    const res = await lookup(this.deps.verifier, this.deps.catalog ?? [], { country: entry.id }, turn.lang);
    return res.message;
  }

  /** A destination the employer check doesn't cover: say so at once; the check ends. */
  private async notCovered(turn: CheckTurn, text: string): Promise<string> {
    await this.save(turn.userKey, null);
    const name = namedCountry(text)?.name[turn.lang] ?? text.trim().slice(0, 40);
    return notCoveredMessage(name, turn.lang);
  }

  private acceptsLocalScript(country: string): boolean {
    return this.deps.verifier.sourcesFor(country).some((s) => s.manifest.scripts.includes("local"));
  }
}

/**
 * The text after the last colon, when it reads as a name: "Check this Jordan company: البنك العربي". Not a
 * number that failed its format ("national number 12345"): that one is asked for again.
 */
function nameAfterColon(text: string): string | undefined {
  const i = Math.max(text.lastIndexOf(":"), text.lastIndexOf("："));
  const rest =
    i >= 0
      ? text
          .slice(i + 1)
          .trim()
          .slice(0, 120)
      : "";
  if (!/\p{L}/u.test(rest) || /\d{4,}|\bnumber\b|\bno\.|নম্বর|নং/iu.test(rest)) return undefined;
  return rest;
}

export function isTrigger(text: string): boolean {
  const said = normalise(text);
  return TRIGGERS.some((w) => said === w || said.startsWith(`${w} `)) || TYPO_TRIGGER.test(said);
}

/**
 * A way to start a check when none is under way: an exact trigger, or a short message (not a question) with
 * a company word and a checking word. Not used mid-check, where a company's own name could contain them.
 */
export function startsCheck(text: string): boolean {
  if (isTrigger(text)) return true;
  const said = normalise(text);
  if (said.split(" ").length > MAX_LOOSE_WORDS || looksLikeQuestion(text)) return false;
  return COMPANY_WORD.test(said) && CHECK_WORD.test(said);
}
