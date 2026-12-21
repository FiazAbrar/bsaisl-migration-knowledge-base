/**
 * The visa check as a fixed conversation (no AI words a result): the person sends "check visa" (or Bangla
 * "ভিসা যাচাই"), names the country, and then:
 * - automatic (a source in use, e.g. Malaysia): sends every detail in ONE message ("WP12345678 RAHIM"); the
 *   bot checks the official site and answers from fixed templates (src/checks/visa/answer.ts);
 * - guided (a CAPTCHA, a login or terms stop the bot): gets the official page and the steps, and is asked for
 *   a screenshot of the result, which the bot reads and checks (src/checks/visa/screenshot.ts);
 * - fallback (no official online check a worker can use): gets what to do instead.
 * "cancel" stops at any point; an unfinished check is forgotten after 30 minutes, a screenshot session after 24.
 *
 * Privacy: the details go only to the official site. They are never saved: the state holds the country and
 * the step, and the history keeps a one-line note instead of the message. Each check (and each screenshot)
 * counts against GUARD_CHECKS_PER_DAY, the same limit as the employer check.
 */

import type { Guard } from "../../guard/guard.ts";
import type { Channel, MemoryStore, UserRecord } from "../../memory/store.ts";
import { describeError, logger } from "../../ops/logger.ts";
import type { IncomingFile } from "../documents/flow.ts";
import { HELP, notCoveredMessage } from "../visa/answer.ts";
import { COMMON_FALLBACK, detectVisaCountry, findVisaCountry } from "../visa/catalog.ts";
import type { VisaCatalogEntry } from "../visa/catalog-types.ts";
import { visaLookup, visaMode } from "../visa/lookup.ts";
import {
  assessVisaScreenshot,
  openVisaEvidence,
  VISA_EVIDENCE_ASK,
  type VisaExpected,
  type VisaReader,
  visaEvidenceState,
} from "../visa/screenshot.ts";
import type { VisaService } from "../visa/service.ts";
import type { FieldSpec, Lang } from "../visa/types.ts";
import { namedCountry } from "./countries.ts";
import type { CheckModes } from "./coverage.ts";

const EXPIRE_MS = 30 * 60_000;
const MAX_LOOSE_WORDS = 10;

type Step = "visa_country" | "visa_fields";
interface FlowState {
  step: Step;
  country?: string;
  lang?: Lang;
  misses?: number;
  at: number;
}

const TRIGGERS = [
  "check visa",
  "visa check",
  "check my visa",
  "verify visa",
  "visa verify",
  "visa verification",
  "check work permit",
  "check permit",
  "visa jachai",
  "visa jachai korbo",
  "visa check korbo",
  "ভিসা যাচাই",
  "ভিসা চেক",
  "ভিসা যাচাই করব",
  "ভিসা চেক করব",
  "ওয়ার্ক পারমিট যাচাই",
  "/visa",
];
const VISA_WORD = /\b(visa|visas|bhisa|permit|work permit)\b|ভিসা|পারমিট/u;
const CHECK_WORD =
  /\b(check|checking|verify|verification|verified|confirm|jachai|jachay|jachaai|jacai|real|asol|fake|vua)\b|যাচাই|চেক|আসল|ভুয়া|নকল/u;
const QUESTION_START =
  /^(what|how|why|when|where|which|who|can|could|is|are|do|does|will|should|kivabe|keno|koto|kothay|kobe|কিভাবে|কেন|কত|কোথায়|কবে|কোন)(\s|$)/u;
const CANCEL = ["cancel", "stop", "exit", "quit", "বাতিল", "থামুন", "বন্ধ"];

function normalise(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[!.?।,]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const looksLikeQuestion = (text: string) =>
  /[?？؟]/.test(text) || QUESTION_START.test(text.trim().toLowerCase());

function isCancel(said: string): boolean {
  const words = said.split(" ");
  return CANCEL.includes(said) || (words.length <= 4 && ["cancel", "বাতিল"].some((w) => words.includes(w)));
}

export function isVisaTrigger(text: string): boolean {
  const said = normalise(text);
  return TRIGGERS.some((w) => said === w || said.startsWith(`${w} `));
}

/** A way to start a visa check: a trigger, or a short message (not a question) with a visa and a checking word. */
export function startsVisaCheck(text: string): boolean {
  if (isVisaTrigger(text)) return true;
  const said = normalise(text);
  if (said.split(" ").length > MAX_LOOSE_WORDS || looksLikeQuestion(text)) return false;
  return VISA_WORD.test(said) && CHECK_WORD.test(said);
}

const globalOf = (re: RegExp) => new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);

/**
 * The fields found in one message: each field with a pattern takes its first match that is valid; a field
 * without one (a first name) takes the Latin-letter words left over.
 */
export function extractFields(specs: readonly FieldSpec[], text: string): Record<string, string> {
  let rest = text;
  const out: Record<string, string> = {};
  for (const spec of specs.filter((s) => s.find)) {
    for (const m of rest.matchAll(globalOf(spec.find as RegExp))) {
      if (spec.normalise(m[0])) {
        out[spec.id] = m[0];
        rest = `${rest.slice(0, m.index)} ${rest.slice((m.index ?? 0) + m[0].length)}`;
        break;
      }
    }
  }
  for (const spec of specs.filter((s) => !s.find)) {
    const words = rest.match(/[A-Za-z][A-Za-z.'-]*/g);
    if (words) out[spec.id] = words.join(" ").slice(0, 40);
    rest = "";
  }
  return out;
}

/** The ranges of a message that hold a field with a pattern (kept out of personal-number masking). */
function fieldSpans(specs: readonly FieldSpec[], text: string): [number, number][] {
  return specs.flatMap((spec) =>
    spec.find
      ? [...text.matchAll(globalOf(spec.find))]
          .filter((m) => spec.normalise(m[0]))
          .map((m): [number, number] => [m.index ?? 0, (m.index ?? 0) + m[0].length])
      : [],
  );
}

const T = {
  en: {
    askCountry: (auto: string, guided: string, advice: string) =>
      [
        "Which country is the visa for?",
        auto ? `• I check it on the official site: ${auto}` : "",
        guided ? `• You check on the official page, I check your screenshot: ${guided}` : "",
        advice ? `• No official online check, I tell you what to do instead: ${advice}` : "",
        "(Send **cancel** to stop.)",
      ]
        .filter(Boolean)
        .join("\n"),
    notCovered: (list: string) =>
      `I don't have visa checks for that country. I cover: ${list}.\n${COMMON_FALLBACK.en[0]}\nSend a country name, or **cancel**.`,
    askFields: (country: string, fields: string) =>
      `${country}: I'll check it on the official site. Send these together in ONE message, exactly as on the papers:\n${fields}\n(I don't keep them: they go only to the official site. Send **cancel** to stop.)`,
    badFields: (need: string) =>
      `I couldn't find all of these in your message: ${need}. Please send them again, in one message.`,
    gaveUp: (need: string) =>
      `I still couldn't find: ${need}. I stopped the visa check; send **check visa** to start again.`,
    checking: "Checking the official site… this can take a few seconds.",
    reading: "Reading your screenshot… this can take a few seconds.",
    cancelled: "OK, I stopped the visa check. Ask me anything else.",
    limit: "You've reached today's limit of checks. Please try again tomorrow.",
    failed: "Sorry, the check didn't work. Please try again in a few minutes.",
    tooBig: (mb: number) => `That file is too large. Please send a screenshot under ${mb} MB.`,
    noteDetails: (country: string) => `[Sent visa details for a check: ${country}]`,
    noteShot: (country: string, verdict: string) => `[Sent a visa check screenshot: ${country}; ${verdict}]`,
  },
  bn: {
    askCountry: (auto: string, guided: string, advice: string) =>
      [
        "ভিসাটি কোন দেশের?",
        auto ? `• আমি সরকারি সাইটে যাচাই করি: ${auto}` : "",
        guided ? `• আপনি সরকারি পেজে যাচাই করবেন, আমি স্ক্রিনশট যাচাই করব: ${guided}` : "",
        advice ? `• সরকারি অনলাইন যাচাই নেই, বিকল্প কী করবেন বলে দেব: ${advice}` : "",
        "(থামাতে **বাতিল** লিখুন।)",
      ]
        .filter(Boolean)
        .join("\n"),
    notCovered: (list: string) =>
      `ওই দেশের ভিসা যাচাইয়ের তথ্য আমার কাছে নেই। যেসব দেশ পারি: ${list}।\n${COMMON_FALLBACK.bn[0]}\nএকটি দেশের নাম লিখুন, অথবা **বাতিল** লিখুন।`,
    askFields: (country: string, fields: string) =>
      `${country}: সরকারি সাইটে যাচাই করে দেব। কাগজে যেভাবে আছে হুবহু সেভাবে এগুলো একসঙ্গে একটি মেসেজে পাঠান:\n${fields}\n(এগুলো আমি রাখি না: শুধু সরকারি সাইটে যায়। থামাতে **বাতিল** লিখুন।)`,
    badFields: (need: string) => `আপনার মেসেজে এগুলো সব পাইনি: ${need}। একটি মেসেজে আবার পাঠান।`,
    gaveUp: (need: string) => `এখনো পাইনি: ${need}। ভিসা যাচাই বন্ধ করলাম; আবার শুরু করতে **ভিসা যাচাই** লিখুন।`,
    checking: "সরকারি সাইটে খোঁজা হচ্ছে… কয়েক সেকেন্ড লাগতে পারে।",
    reading: "আপনার স্ক্রিনশট পড়া হচ্ছে… কয়েক সেকেন্ড লাগতে পারে।",
    cancelled: "ঠিক আছে, ভিসা যাচাই বন্ধ করলাম। অন্য কিছু জানতে চাইলে লিখুন।",
    limit: "আজকের যাচাইয়ের সীমা শেষ। দয়া করে আগামীকাল আবার চেষ্টা করুন।",
    failed: "দুঃখিত, যাচাই করা গেল না। কয়েক মিনিট পরে আবার চেষ্টা করুন।",
    tooBig: (mb: number) => `ফাইলটি অনেক বড়। ${mb} MB-এর কম একটি স্ক্রিনশট পাঠান।`,
    noteDetails: (country: string) => `[যাচাইয়ের জন্য ভিসার তথ্য পাঠিয়েছেন: ${country}]`,
    noteShot: (country: string, verdict: string) => `[ভিসা যাচাইয়ের স্ক্রিনশট পাঠিয়েছেন: ${country}; ${verdict}]`,
  },
};

export interface VisaFlowDeps {
  service: VisaService;
  catalog: readonly VisaCatalogEntry[];
  store: MemoryStore;
  guard: Guard;
  /** Reads screenshots (DOC_READING with the AI on); without it the guided steps don't ask for one. */
  reader?: VisaReader;
  maxBytes?: number;
  now?: () => number;
}

export interface VisaTurn {
  channel: Channel;
  userKey: string;
  /** The message after masking. */
  text: string;
  lang: Lang;
  user: UserRecord;
  progress?: (text: string) => Promise<void>;
}

export interface VisaAnswer {
  text: string;
  /** What the history keeps instead of the person's message, when it held their details. */
  note?: string;
}

export interface VisaScreenshotTurn {
  channel: Channel;
  userKey: string;
  lang: Lang;
  file: IncomingFile;
  caption?: string;
  expected: VisaExpected;
  progress?: (text: string) => Promise<void>;
}

export class VisaFlow {
  private readonly deps: VisaFlowDeps;
  private readonly now: () => number;

  constructor(deps: VisaFlowDeps) {
    this.deps = deps;
    this.now = deps.now ?? Date.now;
  }

  /** What the check does in each country it knows, for the AI (coverage.ts). */
  modes(): CheckModes {
    const { catalog, service } = this.deps;
    const by = (mode: string) => catalog.filter((c) => visaMode(c, service) === mode).map((c) => c.name.en);
    return {
      automatic: by("automatic"),
      guided: by("guided"),
      fallback: by("fallback"),
      screenshots: this.readsScreenshots,
    };
  }

  get readsScreenshots(): boolean {
    return Boolean(this.deps.reader);
  }

  /** Does this message belong to a visa check: a way to start one, an answer, or "cancel" to a screenshot session? */
  wants(text: string, user: UserRecord): boolean {
    if (this.state(user)) return true;
    if (openVisaEvidence(user.checkFlow, this.now()) && isCancel(normalise(text))) return true;
    return startsVisaCheck(text);
  }

  /** Ranges to keep out of personal-number masking: the fields, while the bot is asking for them. */
  keepSpans(text: string, user: UserRecord): [number, number][] {
    const state = this.state(user);
    if (state?.step !== "visa_fields" || !state.country || startsVisaCheck(text)) return [];
    return fieldSpans(this.deps.service.fieldsFor(state.country), text);
  }

  /**
   * For a check the AI starts (start): the fields of the country it understood, kept out of personal-number masking as
   * keepSpans keeps them mid-check. Everything else in the message is still masked.
   */
  startSpans(text: string, country?: string): [number, number][] {
    const entry = country ? findVisaCountry(country, this.deps.catalog) : undefined;
    return entry ? fieldSpans(this.deps.service.fieldsFor(entry.id), text) : [];
  }

  /** The reply, or null when the message isn't an answer (a new question): the check is dropped. */
  async handle(input: VisaTurn): Promise<VisaAnswer | null> {
    const said = normalise(input.text);
    const state = this.state(input.user);
    const restart = !state || startsVisaCheck(input.text);
    const lang = restart || input.lang === "bn" ? input.lang : (state.lang ?? input.lang);
    const turn = { ...input, lang };
    const t = T[lang];

    if (isCancel(said)) {
      await this.save(turn.userKey, null);
      return { text: t.cancelled };
    }

    if (!state || restart) {
      const entry = detectVisaCountry(turn.text, this.deps.catalog);
      if (entry) return this.forCountry(turn, entry);
      const other = namedCountry(turn.text);
      if (other) return this.notCovered(turn, other.name[lang]);
      await this.save(turn.userKey, { step: "visa_country", lang, at: this.now() });
      return { text: this.askCountry(lang) };
    }

    if (looksLikeQuestion(turn.text)) {
      await this.save(turn.userKey, null);
      return null;
    }

    if (state.step === "visa_country") {
      const entry = detectVisaCountry(turn.text, this.deps.catalog);
      const other = entry ? undefined : namedCountry(turn.text);
      if (other) return this.notCovered(turn, other.name[lang]);
      if (!entry) return this.miss(turn, state, t.notCovered(this.countryNames(lang)));
      return this.forCountry(turn, entry);
    }

    // The fields step: everything in this one message.
    const country = state.country as string;
    const specs = this.deps.service.fieldsFor(country);
    const fields = extractFields(specs, turn.text);
    const missing = specs.filter((s) => !(fields[s.id] && s.normalise(fields[s.id] as string)));
    const entry = this.deps.catalog.find((c) => c.id === country);
    if (missing.length || !entry) {
      const need = missing.map((s) => s.label[lang]).join("; ");
      // Never hand this message to the AI: it may hold the person's details. The second miss ends the check.
      if ((state.misses ?? 0) >= 1) {
        await this.save(turn.userKey, null);
        return { text: t.gaveUp(need), note: t.noteDetails(country) };
      }
      await this.save(turn.userKey, { ...state, misses: 1, at: this.now() });
      return { text: t.badFields(need), note: t.noteDetails(country) };
    }
    return this.run(turn, entry, fields);
  }

  /**
   * A check the AI started, from what the person said ("is this Malaysia visa real?"): the country it understood,
   * if any. `turn.text` is their message, masked except for this country's fields (startSpans), with any numbers the
   * AI read from a photo, so details already given are used; they go only to the official site. A country no check covers is told so at once.
   */
  async start(turn: VisaTurn, country?: string): Promise<VisaAnswer> {
    const entry = country ? findVisaCountry(country, this.deps.catalog) : undefined;
    if (entry) return this.forCountry(turn, entry);
    const other = country ? (namedCountry(country) ?? { name: { en: country, bn: country } }) : undefined;
    if (other) return this.notCovered(turn, other.name[turn.lang]);
    await this.save(turn.userKey, { step: "visa_country", lang: turn.lang, at: this.now() });
    return { text: this.askCountry(turn.lang) };
  }

  /** A country no visa check covers: say so at once, with what to do instead, and end the check. */
  private async notCovered(turn: VisaTurn, name: string): Promise<VisaAnswer> {
    await this.save(turn.userKey, null);
    return { text: notCoveredMessage(name, turn.lang) };
  }

  /** A screenshot sent while a visa screenshot session is open. */
  async handleScreenshot(turn: VisaScreenshotTurn): Promise<{ text: string; note: string; close: boolean }> {
    const t = T[turn.lang];
    const { guard, reader } = this.deps;
    const maxBytes = this.deps.maxBytes ?? 8 * 1024 * 1024;
    const mb = Math.floor(maxBytes / (1024 * 1024));
    const entry = this.deps.catalog.find((c) => c.id === turn.expected.country);
    const name = entry?.name[turn.lang] ?? turn.expected.country;
    if (!reader) return { text: t.failed, note: "", close: false };
    if (turn.file.size !== undefined && turn.file.size > maxBytes)
      return { text: t.tooBig(mb), note: "", close: false };
    const decision = await guard.employerCheck(turn.channel, turn.userKey);
    if (!decision.ok) return { text: t.limit, note: "", close: false };
    const refund = () => guard.refundEmployerCheck(turn.channel, turn.userKey).catch(() => undefined);
    if (turn.progress) await turn.progress(t.reading).catch(() => undefined);
    try {
      const data = await turn.file.fetch();
      if (data.byteLength > maxBytes) {
        await refund();
        return { text: t.tooBig(mb), note: "", close: false };
      }
      const { reading, costUsd } = await reader.read({
        data,
        mediaType: turn.file.mediaType,
        ...(turn.caption ? { caption: turn.caption } : {}),
      });
      if (costUsd) await guard.addCost(turn.channel, costUsd).catch(() => undefined);
      if (!reading.legible) await refund();
      const assessment = assessVisaScreenshot(reading, {
        ...(entry ? { entry } : {}),
        expected: turn.expected,
        lang: turn.lang,
      });
      logger.info(
        {
          channel: turn.channel,
          country: turn.expected.country,
          verdict: assessment.verdict,
          checks: assessment.checks.map((c) => `${c.id}:${c.outcome}`).join(","),
        },
        "Visa screenshot checked",
      );
      // An unreadable screenshot keeps the session open for a clearer one.
      return {
        text: assessment.message,
        note: t.noteShot(name, assessment.verdict),
        close: assessment.verdict !== "cannot_check",
      };
    } catch (err) {
      logger.warn({ err: describeError(err), channel: turn.channel }, "Reading a visa screenshot failed");
      await refund();
      return { text: t.failed, note: "", close: false };
    }
  }

  private async forCountry(turn: VisaTurn, entry: VisaCatalogEntry): Promise<VisaAnswer> {
    const { service, catalog } = this.deps;
    const t = T[turn.lang];
    const mode = visaMode(entry, service);
    if (mode === "automatic") {
      // A first message that already holds every field ("check visa malaysia 201901012345 ABC1234567") runs now.
      const specs = service.fieldsFor(entry.id);
      const fields = extractFields(
        specs.filter((s) => s.find),
        turn.text,
      );
      if (specs.every((s) => s.find && fields[s.id])) return this.run(turn, entry, fields);
      await this.save(turn.userKey, {
        step: "visa_fields",
        country: entry.id,
        lang: turn.lang,
        at: this.now(),
      });
      const list = specs.map((s, i) => `${i + 1}. ${s.label[turn.lang]}: ${s.where[turn.lang]}`).join("\n");
      return { text: t.askFields(entry.name[turn.lang], list) };
    }
    const res = await visaLookup(service, catalog, { country: entry.id }, turn.lang);
    if (mode === "guided" && this.deps.reader) {
      await this.deps.store.setCheckFlow(turn.userKey, {
        ...visaEvidenceState({ country: entry.id }, turn.lang, this.now()),
      });
      return { text: `${res.message}\n\n${VISA_EVIDENCE_ASK[turn.lang]}` };
    }
    await this.save(turn.userKey, null);
    return { text: res.message };
  }

  private async run(
    turn: VisaTurn,
    entry: VisaCatalogEntry,
    fields: Record<string, string>,
  ): Promise<VisaAnswer> {
    const t = T[turn.lang];
    const note = t.noteDetails(entry.name[turn.lang]);
    const decision = await this.deps.guard.employerCheck(turn.channel, turn.userKey);
    if (!decision.ok) {
      await this.save(turn.userKey, null);
      return { text: t.limit, note };
    }
    if (turn.progress) await turn.progress(t.checking).catch(() => undefined);
    try {
      const res = await visaLookup(
        this.deps.service,
        this.deps.catalog,
        { country: entry.id, fields },
        turn.lang,
      );
      await this.save(turn.userKey, null);
      if (res.verdict === "cannot_check" || res.reason === "invalid_input")
        await this.deps.guard.refundEmployerCheck(turn.channel, turn.userKey).catch(() => undefined);
      logger.info(
        { channel: turn.channel, country: entry.id, verdict: res.verdict, reason: res.reason },
        "Visa checked",
      );
      return { text: res.message, note };
    } catch (err) {
      logger.warn({ err: describeError(err), country: entry.id }, "Visa check failed");
      await this.save(turn.userKey, null);
      await this.deps.guard.refundEmployerCheck(turn.channel, turn.userKey).catch(() => undefined);
      return { text: `${t.failed}\n\n${HELP[turn.lang]}`, note };
    }
  }

  private async miss(turn: VisaTurn, state: FlowState, again: string): Promise<VisaAnswer | null> {
    const misses = (state.misses ?? 0) + 1;
    if (misses >= 2) {
      await this.save(turn.userKey, null);
      return null;
    }
    await this.save(turn.userKey, { ...state, misses, at: this.now() });
    return { text: again };
  }

  private askCountry(lang: Lang): string {
    const by = (mode: string) =>
      this.deps.catalog
        .filter((c) => visaMode(c, this.deps.service) === mode)
        .map((c) => c.name[lang])
        .join(", ");
    return T[lang].askCountry(by("automatic"), by("guided"), by("fallback"));
  }

  private countryNames(lang: Lang): string {
    return this.deps.catalog.map((c) => c.name[lang]).join(", ");
  }

  private state(user: UserRecord): FlowState | undefined {
    const s = user.checkFlow as FlowState | null;
    if (!s || (s.step !== "visa_country" && s.step !== "visa_fields") || typeof s.at !== "number")
      return undefined;
    if (s.lang !== undefined && s.lang !== "en" && s.lang !== "bn") return undefined;
    if (this.now() - s.at > EXPIRE_MS) return undefined;
    if (s.step === "visa_fields" && !(s.country && this.deps.service.fieldsFor(s.country).length))
      return undefined;
    return s;
  }

  private async save(userKey: string, state: FlowState | null): Promise<void> {
    await this.deps.store.setCheckFlow(userKey, state as Record<string, unknown> | null);
  }
}
