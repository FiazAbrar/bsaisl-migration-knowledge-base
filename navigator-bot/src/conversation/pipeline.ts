/**
 * One message in, at most one reply out, the same way for every channel:
 *   not text → "send text" · empty → "send text" · command (reset, delete, /start) → done
 *   → too long → abuse limits → personal numbers removed → remember → guide → answer → remember.
 * A refused message gets a reply only the first time in a window (Decision.notify), so a flood gets
 * silence. Channels turn the reply's *bold* into their own format.
 * An employer check ("check company", src/conversation/check-flow.ts) takes over after the abuse limits
 * while it lasts; it may send one "checking…" message (`progress`) before its reply.
 * A visa check ("check visa", src/conversation/visa-flow.ts) works the same way and comes first; a
 * screenshot sent while its screenshot session is open goes to it (src/visa/screenshot.ts).
 * A photo, screenshot or PDF goes to the document check (src/docs/flow.ts) when it is on.
 */

import { evidenceState, openEvidence } from "../docs/evidence.ts";
import type { DocFlow, IncomingFile } from "../docs/flow.ts";
import { type Guard, MAX_CHARS } from "../guard/guard.ts";
import type { KnowledgeBase } from "../kb/index.ts";
import type { Channel, MemoryStore, UserRecord } from "../memory/store.ts";
import { describeError, logger } from "../ops/logger.ts";
import { openVisaEvidence } from "../visa/screenshot.ts";
import { type Answer, type Answerer, countryList, guideName } from "./answerer.ts";
import type { CheckFlow } from "./check-flow.ts";
import { isGreeting, parseCommand } from "./commands.ts";
import { buildContext } from "./context.ts";
import { bilingual, detectLang, type Lang, MESSAGES } from "./i18n.ts";
import { charCount, cleanText, maskPersonal } from "./safeguards.ts";
import type { VisaFlow } from "./visa-flow.ts";

export interface IncomingMessage {
  channel: Channel;
  /** The person, already hashed (memory/store.ts userKey). */
  userKey: string;
  /** Web only: the visitor's IP address, hashed. */
  ipKey?: string;
  /** "file" for a readable photo, screenshot or PDF; "other" for voice notes, stickers and the rest. */
  kind: "text" | "file" | "other";
  /** The typed text; for a file, its caption. */
  text?: string;
  file?: IncomingFile;
}

export interface Reply {
  text: string;
  lang: Lang;
  /** The guide this conversation is about, for the web page's guide chip. */
  country?: string;
}

export interface ConversationDeps {
  kb: () => KnowledgeBase;
  store: MemoryStore;
  guard: Guard;
  answerer: Answerer;
  contextTokenBudget: number;
  /** Link to the privacy notice, shown in the first reply. */
  privacyLink?: string;
  /** Runs work after the reply is sent (profile and summary updates). */
  defer?: (task: Promise<unknown>) => void;
  /** Called after each answered message (the AI layer updates the profile and summary here). */
  afterAnswer?: (info: { userKey: string; lang: Lang; channel: Channel }) => Promise<void>;
  /** The employer check (only when EMPLOYER_CHECK is on). */
  checkFlow?: CheckFlow;
  /** Reading photos, screenshots and PDFs (only when DOC_READING is on and the AI is connected). */
  docFlow?: DocFlow;
  /** The answering AI judges files itself (src/ai/check-tools.ts); the largest file accepted. */
  aiFiles?: { maxBytes: number };
  /** The visa check (only when VISA_CHECK is on). */
  visaFlow?: VisaFlow;
}

export interface HandleOptions {
  /** Posts a message before the reply (the employer check's "checking…"). */
  progress?: (text: string) => Promise<void>;
}

export class Conversation {
  private readonly deps: ConversationDeps;

  constructor(deps: ConversationDeps) {
    this.deps = deps;
  }

  /**
   * The language of the fixed texts. AI answers are always in Bangla (prompts/system.md, Language), so the
   * texts around them are too: a person who taps "Saudi Arabia" or writes Banglish shouldn't get an English
   * privacy notice. Test mode follows the message's script, because its replies quote the English guides.
   */
  replyLang(text: string): Lang {
    return this.deps.answerer.mode === "ai" ? "bn" : detectLang(text);
  }

  async handle(msg: IncomingMessage, opts: HandleOptions = {}): Promise<Reply | null> {
    const readsFiles = Boolean(
      this.aiReadsFiles() || this.deps.docFlow || this.deps.visaFlow?.readsScreenshots,
    );
    const sendText = bilingual((m) => (readsFiles ? m.sendTextOrFile : m.sendText));
    if (msg.kind === "file" && msg.file && readsFiles) return this.handleFile(msg, msg.file, opts);
    if (msg.kind !== "text") return { text: sendText, lang: "bn" };
    const text = cleanText(msg.text ?? "");
    if (!text) return { text: sendText, lang: "bn" };
    const lang = this.replyLang(text);
    const m = MESSAGES[lang];
    const { store, guard } = this.deps;

    const command = parseCommand(text);
    if (command) {
      const decision = await guard.command(msg.channel, msg.userKey);
      if (!decision.ok)
        return decision.notify ? { text: m.refusal[decision.reason ?? "minute"], lang } : null;
      if (command === "delete") {
        await store.forget(msg.userKey);
        return { text: m.deleted, lang };
      }
      if (command === "reset") {
        await store.forget(msg.userKey);
        return { text: m.reset, lang };
      }
      const { isNew } = await store.touch(msg.userKey);
      return { text: this.welcome(lang, isNew), lang };
    }

    if (charCount(text) > MAX_CHARS) return { text: m.tooLong, lang };

    const decision = await guard.check(msg.channel, msg.userKey, msg.ipKey);
    if (!decision.ok) return decision.notify ? { text: m.refusal[decision.reason ?? "minute"], lang } : null;

    const { user, isNew } = await store.touch(msg.userKey);
    const visa = this.deps.visaFlow;
    if (visa?.wants(text, user)) {
      const { text: visaText, masked: visaMasked } = maskPersonal(text, visa.keepSpans(text, user));
      const answer = await visa.handle({
        channel: msg.channel,
        userKey: msg.userKey,
        text: visaText,
        lang,
        user,
        ...(opts.progress ? { progress: opts.progress } : {}),
      });
      if (answer !== null) {
        // The visa details are never kept: the history gets a one-line note instead.
        await store.addTurn(msg.userKey, "user", answer.note ?? visaText);
        await store.addTurn(msg.userKey, "bot", maskPersonal(answer.text).text);
        const parts = [
          visaMasked ? m.personalRemoved : "",
          answer.text,
          isNew ? m.privacy(this.deps.privacyLink) : "",
        ];
        return { text: parts.filter(Boolean).join("\n\n"), lang };
      }
      // Not an answer: the visa check has ended (its state is cleared). Carry on as usual.
      user.checkFlow = null;
    }
    const flow = this.deps.checkFlow;
    const inCheck = flow?.wants(text, user) ?? false;
    let { text: safeText, masked } = maskPersonal(text, inCheck && flow ? flow.keepSpans(text, user) : []);
    const kb = this.deps.kb();

    if (inCheck && flow) {
      const answer = await flow.handle({
        channel: msg.channel,
        userKey: msg.userKey,
        text: safeText,
        lang,
        user,
        ...(opts.progress ? { progress: opts.progress } : {}),
      });
      if (answer !== null) {
        await store.addTurn(msg.userKey, "user", safeText);
        await store.addTurn(msg.userKey, "bot", answer);
        const parts = [
          masked ? m.personalRemoved : "",
          answer,
          isNew ? m.privacy(this.deps.privacyLink) : "",
        ];
        return { text: parts.filter(Boolean).join("\n\n"), lang };
      }
      // Not an answer to the check's question: the check has ended. Answer the message as usual below,
      // masked without the check's exception for company numbers.
      ({ text: safeText, masked } = maskPersonal(text));
    }

    if (isGreeting(safeText)) {
      await store.addTurn(msg.userKey, "user", safeText);
      const current = user.country && kb.guide(user.country) ? user.country : undefined;
      const reply = current
        ? MESSAGES[lang].welcomeBack(guideName(kb, current, lang))
        : this.welcome(lang, isNew);
      await store.addTurn(msg.userKey, "bot", reply);
      return { text: reply, lang };
    }

    // The guide: one named in this message, else the one chosen earlier (if it still exists).
    let country = kb.countries.detect(safeText);
    if (country && country !== user.country) await store.setCountry(msg.userKey, country);
    if (!country && user.country && kb.guide(user.country)) country = user.country;

    const context = await buildContext(store, user, this.deps.contextTokenBudget);
    await store.addTurn(msg.userKey, "user", safeText);
    let answerText: string;
    try {
      const answer = await this.deps.answerer.answer({
        channel: msg.channel,
        userKey: msg.userKey,
        text: safeText,
        lang,
        country,
        kb,
        context,
      });
      answerText = answer.text;
      if (answer.costUsd) await guard.addCost(msg.channel, answer.costUsd);
    } catch (err) {
      logger.error({ err: describeError(err), channel: msg.channel }, "Answering failed");
      return { text: m.error, lang, ...(country ? { country } : {}) };
    }

    const parts = [
      masked ? m.personalRemoved : "",
      answerText,
      isNew ? m.privacy(this.deps.privacyLink) : "",
    ];
    const reply = parts.filter(Boolean).join("\n\n");
    await store.addTurn(msg.userKey, "bot", answerText);
    if (this.deps.afterAnswer) {
      const task = this.deps
        .afterAnswer({ userKey: msg.userKey, lang, channel: msg.channel })
        .catch((err) => logger.warn({ err: describeError(err) }, "Updating the profile or summary failed"));
      if (this.deps.defer) this.deps.defer(task);
    }
    return { text: reply, lang, ...(country ? { country } : {}) };
  }

  /** A photo, screenshot or PDF: the abuse limits, then read and check it (src/docs/flow.ts). */
  private async handleFile(
    msg: IncomingMessage,
    file: IncomingFile,
    opts: HandleOptions,
  ): Promise<Reply | null> {
    const flow = this.deps.docFlow;
    const caption = cleanText(msg.text ?? "");
    const lang = this.replyLang(caption);
    const m = MESSAGES[lang];
    const { store, guard } = this.deps;
    if (charCount(caption) > MAX_CHARS) return { text: m.tooLong, lang };
    const decision = await guard.check(msg.channel, msg.userKey, msg.ipKey);
    if (!decision.ok) return decision.notify ? { text: m.refusal[decision.reason ?? "minute"], lang } : null;

    const { user, isNew } = await store.touch(msg.userKey);
    const { text: safeCaption, masked } = maskPersonal(caption);
    const visaExpected = openVisaEvidence(user.checkFlow);
    if (visaExpected && this.deps.visaFlow?.readsScreenshots) {
      const answer = await this.deps.visaFlow.handleScreenshot({
        channel: msg.channel,
        userKey: msg.userKey,
        lang,
        file,
        expected: visaExpected,
        ...(safeCaption ? { caption: safeCaption } : {}),
        ...(opts.progress ? { progress: opts.progress } : {}),
      });
      if (answer.close) await store.setCheckFlow(msg.userKey, null);
      await store.addTurn(
        msg.userKey,
        "user",
        [answer.note || m.fileNote, safeCaption].filter(Boolean).join(" "),
      );
      await store.addTurn(msg.userKey, "bot", maskPersonal(answer.text).text);
      const parts = [
        masked ? m.personalRemoved : "",
        answer.text,
        isNew ? m.privacy(this.deps.privacyLink) : "",
      ];
      return { text: parts.filter(Boolean).join("\n\n"), lang };
    }
    if (this.aiReadsFiles())
      return this.answerFile(msg, file, opts, { user, isNew, caption: safeCaption, masked, lang });
    if (!flow) return { text: bilingual((mm) => mm.sendText), lang: "bn" };
    const kb = this.deps.kb();
    const guide = user.country && kb.guide(user.country) ? user.country : undefined;
    const expected = openEvidence(user.checkFlow);
    const answer = await flow.handle({
      channel: msg.channel,
      userKey: msg.userKey,
      lang,
      file,
      ...(safeCaption ? { caption: safeCaption } : {}),
      ...(guide ? { guide } : {}),
      ...(expected ? { expected } : {}),
      ...(opts.progress ? { progress: opts.progress } : {}),
    });
    if (answer.evidence !== undefined)
      await store.setCheckFlow(
        msg.userKey,
        answer.evidence ? { ...evidenceState(answer.evidence, lang) } : null,
      );
    // History keeps a one-line note and the reply (company details only), never the file.
    await store.addTurn(
      msg.userKey,
      "user",
      [answer.note || m.fileNote, safeCaption].filter(Boolean).join(" "),
    );
    await store.addTurn(msg.userKey, "bot", maskPersonal(answer.text).text);
    const parts = [
      masked ? m.personalRemoved : "",
      answer.text,
      isNew ? m.privacy(this.deps.privacyLink) : "",
    ];
    return { text: parts.filter(Boolean).join("\n\n"), lang, ...(guide ? { country: guide } : {}) };
  }

  private aiReadsFiles(): boolean {
    return Boolean(this.deps.aiFiles && this.deps.answerer.mode === "ai");
  }

  /**
   * A file for the answering AI: it looks at it, runs the checks it judges useful (the fixed document checks,
   * registers, the agency list, the guides) and gives a verdict, with the fixed checks as a floor
   * (src/ai/verdict.ts). The file goes to the AI provider only; history keeps a one-line note.
   */
  private async answerFile(
    msg: IncomingMessage,
    file: IncomingFile,
    opts: HandleOptions,
    s: { user: UserRecord; isNew: boolean; caption: string; masked: boolean; lang: Lang },
  ): Promise<Reply | null> {
    const { store, guard } = this.deps;
    const { user, isNew, caption, masked, lang } = s;
    const m = MESSAGES[lang];
    const maxBytes = this.deps.aiFiles?.maxBytes ?? 0;
    const mb = Math.floor(maxBytes / (1024 * 1024));
    if (file.size !== undefined && file.size > maxBytes) return { text: m.fileTooBig(mb), lang };
    if (opts.progress) await opts.progress(m.fileReading).catch(() => undefined);
    let data: Uint8Array;
    try {
      data = await file.fetch();
    } catch (err) {
      logger.warn({ err: describeError(err), channel: msg.channel }, "Could not download a sent file");
      return { text: m.fileFailed, lang };
    }
    if (data.byteLength > maxBytes) return { text: m.fileTooBig(mb), lang };

    const kb = this.deps.kb();
    const country = user.country && kb.guide(user.country) ? user.country : undefined;
    const expected = openEvidence(user.checkFlow);
    const context = await buildContext(store, user, this.deps.contextTokenBudget);
    // One register check per document against the person's daily limit, however often the AI calls the tool.
    let taken = false;
    const checkLimit = {
      take: async () => {
        if (taken) return true;
        taken = (await guard.employerCheck(msg.channel, msg.userKey)).ok;
        return taken;
      },
      refund: async () => {
        if (!taken) return;
        taken = false;
        await guard.refundEmployerCheck(msg.channel, msg.userKey).catch(() => undefined);
      },
    };
    let answer: Answer;
    try {
      answer = await this.deps.answerer.answer({
        channel: msg.channel,
        userKey: msg.userKey,
        text: caption,
        lang,
        country,
        kb,
        context,
        file: { data, mediaType: file.mediaType },
        ...(expected ? { expected } : {}),
        checkLimit,
      });
      if (answer.costUsd) await guard.addCost(msg.channel, answer.costUsd);
    } catch (err) {
      logger.error({ err: describeError(err), channel: msg.channel }, "Answering a file failed");
      return { text: m.error, lang };
    }
    // The evidence session: opened when only the person can search the employer's register, closed when a
    // screenshot answered it (as in src/docs/flow.ts).
    const assessment = answer.document?.assessment;
    const evidence = assessment?.evidence ?? (assessment?.comparison ? null : undefined);
    if (evidence !== undefined)
      await store.setCheckFlow(msg.userKey, evidence ? { ...evidenceState(evidence, lang) } : null);
    const kind = assessment?.kind ?? "document";
    await store.addTurn(
      msg.userKey,
      "user",
      [m.fileJudged(kind, answer.document?.risk ?? "unknown"), caption].filter(Boolean).join(" "),
    );
    await store.addTurn(msg.userKey, "bot", maskPersonal(answer.text).text);
    if (this.deps.afterAnswer) {
      const task = this.deps
        .afterAnswer({ userKey: msg.userKey, lang, channel: msg.channel })
        .catch((err) => logger.warn({ err: describeError(err) }, "Updating the profile or summary failed"));
      if (this.deps.defer) this.deps.defer(task);
    }
    const parts = [
      masked ? m.personalRemoved : "",
      answer.text,
      isNew ? m.privacy(this.deps.privacyLink) : "",
    ];
    return { text: parts.filter(Boolean).join("\n\n"), lang, ...(country ? { country } : {}) };
  }

  /** The welcome (Telegram /start, or a first "hi"), with the privacy notice for a new person. */
  private welcome(lang: Lang, isNew: boolean): string {
    const m = MESSAGES[lang];
    const welcome = m.welcome(countryList(this.deps.kb(), lang));
    return isNew ? `${welcome}\n\n${m.privacy(this.deps.privacyLink)}` : welcome;
  }
}
