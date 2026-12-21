/**
 * One message in, at most one reply out, the same way for every channel:
 *   not text → "send text" · empty → "send text" · command (reset, delete, /start) → done
 *   → too long → abuse limits → personal numbers removed → remember → answer → remember.
 * A refused message gets a reply only the first time in a window (Decision.notify), so a flood gets
 * silence. Channels turn the reply's *bold* into their own format.
 * An employer check ("check company", src/checks/chat/company-flow.ts) takes over after the abuse limits
 * while it lasts; it may send one "checking…" message (`progress`) before its reply.
 * A visa check ("check visa", src/checks/chat/visa-flow.ts) works the same way and comes first; a
 * screenshot sent while its screenshot session is open goes to it (src/checks/visa/screenshot.ts).
 * A photo, screenshot or PDF is part of the person's message: the answering model reads it with their caption and the
 * conversation, as in any chat app. Only while a check waits for a screenshot of its register search does the file go
 * to that check (the visa check's src/checks/visa/screenshot.ts, the company check's src/checks/documents/flow.ts).
 * A voice note is transcribed (src/voice/flow.ts) when voice is on, then answered exactly as if it had been
 * typed, with a "🎤 I heard: …" echo on top so the person can correct a misheard number or name.
 */

import { hasSourceLine, withoutSourceLine } from "../ai/source-line.ts";
import type { CheckFlow } from "../checks/chat/company-flow.ts";
import { coverageNote } from "../checks/chat/coverage.ts";
import type { VisaFlow } from "../checks/chat/visa-flow.ts";
import { evidenceState, openEvidence } from "../checks/documents/evidence.ts";
import type { DocFlow, IncomingFile } from "../checks/documents/flow.ts";
import { openVisaEvidence } from "../checks/visa/screenshot.ts";
import { type Guard, MAX_CHARS } from "../guard/guard.ts";
import type { KnowledgeBase } from "../kb/index.ts";
import type { Channel, MemoryStore, UserRecord } from "../memory/store.ts";
import { removeMemoryItem, renderMemory } from "../memory/view.ts";
import { describeError, logger } from "../ops/logger.ts";
import { heard, type IncomingAudio, type VoiceFlow } from "../voice/flow.ts";
import type { Answerer, AttachedFile, CheckStart, EnabledChecks, LiveView } from "./answerer.ts";
import type { Buttons, MenuItem, RatingSampler } from "./buttons.ts";
import { isGreeting, parseCommand, parseRemove } from "./commands.ts";
import { buildContext } from "./context.ts";
import { type Abilities, bilingual, detectLang, forChannel, type Lang, MESSAGES } from "./i18n.ts";
import { languageAsked, onlyAsksLanguage, replyLanguage, writtenIn } from "./language.ts";
import { charCount, cleanText, maskBotReply, maskPersonal } from "./safeguards.ts";

export interface IncomingMessage {
  channel: Channel;
  /** The person, already hashed (memory/store.ts userKey). */
  userKey: string;
  /** Web only: the visitor's IP address, hashed. */
  ipKey?: string;
  /**
   * "file" for a readable photo, screenshot or PDF; "voice" for voice notes and audio; "other" for stickers,
   * videos and the rest.
   */
  kind: "text" | "file" | "voice" | "other";
  /** The typed text; for a file, its caption; for voice, anything typed with it. */
  text?: string;
  file?: IncomingFile;
  audio?: readonly IncomingAudio[];
}

export interface Reply {
  text: string;
  lang: Lang;
  /** Buttons to show under the reply, where the channel has them (conversation/buttons.ts). */
  buttons?: Buttons;
  /** The web page may ask 👍/👎 under it: a factual answer from the guides. */
  rate?: boolean;
}

export interface ConversationDeps {
  kb: () => KnowledgeBase;
  store: MemoryStore;
  guard: Guard;
  answerer: Answerer;
  contextTokenBudget: number;
  /** Link to the privacy notice, shown in "help". */
  privacyLink?: string;
  /** Runs work after the reply is sent (profile and summary updates). */
  defer?: (task: Promise<unknown>) => void;
  /** Called after each answered message (the AI layer updates the profile and summary here). */
  afterAnswer?: (info: { userKey: string; lang: Lang; channel: Channel }) => Promise<void>;
  /** The employer check (only when EMPLOYER_CHECK is on). */
  checkFlow?: CheckFlow;
  /**
   * Photos, screenshots and PDFs sent in the chat go to the answering model with the text (only when DOC_READING is
   * on). `maxBytes`: the largest file read, as the web page and server already enforce.
   */
  files?: { maxBytes: number };
  /** The company check's screenshot step: reads the register result a company check asked for (DOC_READING). */
  docFlow?: DocFlow;
  /** The visa check (only when VISA_CHECK is on). */
  visaFlow?: VisaFlow;
  /** Transcribing voice notes (only when VOICE_NOTES is on). */
  voiceFlow?: VoiceFlow;
  /** Which answers get "was this useful?" (FEEDBACK_EVERY); never without it. */
  ratingSampler?: RatingSampler;
}

export interface HandleOptions {
  /** Posts a message before the reply (the employer check's "checking…"). */
  progress?: (text: string) => Promise<void>;
  /** The web page's live view of an AI answer: what the bot is doing, then the reply as it is written. */
  live?: LiveView;
}

export class Conversation {
  private readonly deps: ConversationDeps;
  /** The checks switched on and where each works, worked out once: it is part of the AI's cached tools. */
  private checksOn?: EnabledChecks | null;

  constructor(deps: ConversationDeps) {
    this.deps = deps;
  }

  /**
   * The reply's language. English if the person asked for it (`chosen`, kept in users.reply_lang; see
   * conversation/language.ts). Otherwise answers are in Bangla (prompts/system.md, Language), and so are
   * the texts around them: a person who taps "Saudi Arabia" or writes Banglish shouldn't get an English
   * privacy notice.
   */
  replyLang(chosen?: string | null): Lang {
    return chosen === "en" ? "en" : "bn";
  }

  /**
   * The language to answer a message in that doesn't ask for one (conversation/language.ts): the message's own,
   * then the one they chose, then that of their last message whose language can be told.
   */
  private async languageFor(userKey: string, text: string): Promise<Lang> {
    const chosen = await this.chosenLang(userKey);
    if (writtenIn(text) !== undefined || chosen === "en" || chosen === "bn")
      return replyLanguage(text, chosen);
    // "ok" or a place name: their earlier messages decide, newest first.
    const earlier = (await this.deps.store.recentTurns(userKey, 8))
      .filter((t) => t.role === "user")
      .map((t) => t.text)
      .reverse();
    return replyLanguage(text, chosen, earlier);
  }

  /** The language this person chose earlier, if any. */
  private async chosenLang(userKey: string): Promise<string | null | undefined> {
    return (await this.deps.store.get(userKey))?.replyLang;
  }

  async handle(msg: IncomingMessage, opts: HandleOptions = {}): Promise<Reply | null> {
    const readsFiles = Boolean(this.deps.files || this.deps.docFlow || this.deps.visaFlow?.readsScreenshots);
    const sendText = bilingual((m) => (readsFiles ? m.sendTextOrFile : m.sendText));
    if (msg.kind === "file" && msg.file && readsFiles) return this.handleFile(msg, msg.file, opts);
    if (msg.kind === "voice" && msg.audio?.length && this.deps.voiceFlow)
      return this.handleVoice(msg, msg.audio, this.deps.voiceFlow, opts);
    // Voice notes off: anything typed with the note is still answered.
    const typedWithVoice = msg.kind === "voice" && cleanText(msg.text ?? "") !== "";
    if (msg.kind !== "text" && !typedWithVoice) return { text: sendText, lang: "bn" };
    const text = cleanText(msg.text ?? "");
    if (!text) return { text: sendText, lang: "bn" };
    return this.respond(msg, text, opts);
  }

  /**
   * A voice note: the abuse limits, then transcribe it (src/voice/flow.ts) and answer the transcript as if it
   * had been typed. Anything typed with it comes first.
   */
  private async handleVoice(
    msg: IncomingMessage,
    audio: readonly IncomingAudio[],
    voice: VoiceFlow,
    opts: HandleOptions,
  ): Promise<Reply | null> {
    const typed = cleanText(msg.text ?? "");
    const lang = this.replyLang(await this.chosenLang(msg.userKey));
    if (charCount(typed) > MAX_CHARS) return { text: MESSAGES[lang].tooLong, lang };
    const decision = await this.deps.guard.check(msg.channel, msg.userKey, msg.ipKey);
    if (!decision.ok)
      return decision.notify
        ? { text: forChannel(MESSAGES[lang].refusal[decision.reason ?? "minute"], lang, msg.channel), lang }
        : null;
    const result = await voice.transcribe({ channel: msg.channel, userKey: msg.userKey, audio });
    if (!result.ok) {
      if (!typed) return { text: result.text, lang: "bn" };
      // The note couldn't be used, but the person also typed: say why, then answer what they typed.
      const answer = await this.respond(msg, typed, opts, { lang, echo: false });
      return answer
        ? { ...answer, text: `${result.text}\n\n${answer.text}` }
        : { text: result.text, lang: "bn" };
    }
    const said = cleanText(result.text);
    const text = [typed, said].filter(Boolean).join("\n");
    return this.respond(msg, text, opts, { lang: detectLang(said) });
  }

  /**
   * A typed message, or a voice note's transcript (`voice`: already counted against the limits, and its
   * length checked by the voice flow). A voice reply starts with what was heard, masked as it was used
   * (`echo: false`: text typed with a voice note that couldn't be used, already counted, shown without echo).
   */
  private async respond(
    msg: IncomingMessage,
    text: string,
    opts: HandleOptions,
    voice?: { lang: Lang; echo?: false },
  ): Promise<Reply | null> {
    // "English please" or "বাংলায় বলুন" sets the language from this message on; otherwise it is the language they write in.
    const asked = languageAsked(text);
    const lang = asked ?? (await this.languageFor(msg.userKey, text));
    const m = MESSAGES[lang];
    const { store, guard } = this.deps;
    const out = <R extends Reply | null>(reply: R, shown: string): R =>
      reply && voice && voice.echo !== false
        ? { ...reply, text: `${heard(shown, voice.lang)}\n\n${reply.text}` }
        : reply;

    const command = parseCommand(text);
    if (command) {
      const decision = await guard.command(msg.channel, msg.userKey);
      if (!decision.ok)
        return out(
          decision.notify
            ? { text: forChannel(m.refusal[decision.reason ?? "minute"], lang, msg.channel), lang }
            : null,
          text,
        );
      if (command === "delete") {
        await store.forget(msg.userKey);
        return out({ text: m.deleted, lang }, text);
      }
      if (command === "reset") {
        await store.clearConversation(msg.userKey);
        return out({ text: m.reset, lang }, text);
      }
      if (command === "memory") {
        // Not stored as a turn: the list would copy what they told the bot into the messages.
        const user = await store.get(msg.userKey);
        return out({ text: renderMemory(user?.profile ?? {}, lang), lang }, text);
      }
      await store.touch(msg.userKey);
      const menu = this.menu(msg);
      const reply =
        command === "help"
          ? forChannel(m.help(this.abilities(), this.deps.privacyLink), lang, msg.channel)
          : m.welcome;
      if (command === "help") {
        await store.addTurn(msg.userKey, "user", text);
        await store.addTurn(msg.userKey, "bot", reply);
      }
      return out({ text: reply, lang, ...(menu ? { buttons: menu } : {}) }, text);
    }

    const remove = parseRemove(text);
    if (remove !== undefined) {
      const decision = await guard.command(msg.channel, msg.userKey);
      if (!decision.ok)
        return out(decision.notify ? { text: m.refusal[decision.reason ?? "minute"], lang } : null, text);
      const user = await store.get(msg.userKey);
      const result = removeMemoryItem(user?.profile ?? {}, remove, lang);
      if (user && result.profile) await store.setProfile(msg.userKey, result.profile);
      return out({ text: result.text, lang }, text);
    }

    if (asked && onlyAsksLanguage(text)) {
      const decision = await guard.command(msg.channel, msg.userKey);
      if (!decision.ok)
        return out(
          decision.notify
            ? { text: forChannel(m.refusal[decision.reason ?? "minute"], lang, msg.channel), lang }
            : null,
          text,
        );
      await store.touch(msg.userKey);
      await store.setReplyLang(msg.userKey, asked);
      await store.addTurn(msg.userKey, "user", text);
      await store.addTurn(msg.userKey, "bot", m.langSet);
      const reply = m.langSet;
      const menu = this.menu(msg);
      return out({ text: reply, lang, ...(menu ? { buttons: menu } : {}) }, text);
    }

    if (!voice) {
      if (charCount(text) > MAX_CHARS) return { text: m.tooLong, lang };
      const decision = await guard.check(msg.channel, msg.userKey, msg.ipKey);
      if (!decision.ok)
        return decision.notify
          ? { text: forChannel(m.refusal[decision.reason ?? "minute"], lang, msg.channel), lang }
          : null;
    }

    const { user } = await store.touch(msg.userKey);
    if (asked && asked !== user.replyLang) await store.setReplyLang(msg.userKey, asked);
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
        await store.addTurn(msg.userKey, "bot", maskBotReply(answer.text));
        const parts = [visaMasked ? m.personalRemoved : "", answer.text];
        return out({ text: parts.filter(Boolean).join("\n\n"), lang }, visaText);
      }
      // Not an answer: the visa check has ended (its state is cleared). Carry on as usual.
      user.checkFlow = null;
    }
    const flow = this.deps.checkFlow;
    const inCheck = flow?.wants(text, user) ?? false;
    let { text: safeText, masked } = maskPersonal(text, inCheck && flow ? flow.keepSpans(text, user) : []);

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
        const parts = [masked ? m.personalRemoved : "", answer];
        return out({ text: parts.filter(Boolean).join("\n\n"), lang }, safeText);
      }
      // Not an answer to the check's question: the check has ended. Answer the message as usual below,
      // masked without the check's exception for company numbers.
      ({ text: safeText, masked } = maskPersonal(text));
    }

    if (isGreeting(safeText)) {
      await store.addTurn(msg.userKey, "user", safeText);
      await store.addTurn(msg.userKey, "bot", m.welcome);
      const menu = this.menu(msg);
      return out({ text: m.welcome, lang, ...(menu ? { buttons: menu } : {}) }, safeText);
    }

    return out(
      await this.answerWithAi({
        msg,
        user,
        text: safeText,
        raw: text,
        saved: safeText,
        masked,
        lang,
        opts,
        quiet: Boolean(voice),
      }),
      safeText,
    );
  }

  /**
   * The AI's answer to a message (`text`, personal numbers removed), with a photo or PDF when one was sent. `saved` is
   * what the history keeps of the message (for a file, a one-line note and the caption). `quiet`: the reply will start
   * with something else, so it isn't shown live.
   */
  private async answerWithAi(a: {
    msg: IncomingMessage;
    user: UserRecord;
    text: string;
    /** The message before personal numbers were removed: only a check the AI starts reads it, masked again except for what that check needs. */
    raw?: string;
    saved: string;
    masked: boolean;
    lang: Lang;
    opts: HandleOptions;
    quiet?: boolean;
    file?: AttachedFile;
  }): Promise<Reply> {
    const { msg, user, text, masked, lang, opts } = a;
    const m = MESSAGES[lang];
    const { store, guard } = this.deps;
    // The AI sees every guide and works out for itself which country a message is about. Matching words here told
    // it the wrong one: "I live in Dubai, I want to go to Germany" became the UAE.
    const kb = this.deps.kb();
    const context = await buildContext(store, user, this.deps.contextTokenBudget);
    // Kept before the answer, so a page reloaded mid-answer shows the question as pending (GET /api/history).
    await store.addTurn(msg.userKey, "user", a.saved);
    let answerText: string;
    let check: CheckStart | undefined;
    const checks = this.enabledChecks();
    try {
      const answer = await this.deps.answerer.answer({
        channel: msg.channel,
        userKey: msg.userKey,
        text,
        lang,
        kb,
        context,
        ...(checks ? { checks } : {}),
        ...(a.file ? { file: a.file } : {}),
        ...(opts.live
          ? {
              live: {
                step: opts.live.step,
                // A reply that starts with what was heard or "personal numbers removed" isn't shown live.
                ...(opts.live.text && !a.quiet && !masked ? { text: opts.live.text } : {}),
              },
            }
          : {}),
      });
      answerText = answer.text;
      check = answer.check;
      if (answer.costUsd) await guard.addCost(msg.channel, answer.costUsd);
    } catch (err) {
      logger.error({ err: describeError(err), channel: msg.channel }, "Answering failed");
      return { text: m.error, lang };
    }

    // The AI understood they want a visa or employer check: the check answers, in its own fixed words. It reads the
    // message as sent with the numbers the AI read from it or from a photo, masked again except for what that
    // country's check needs (a visa or company number may look like a passport number and be removed for the AI).
    // Those go only to the official site and are never stored.
    if (check) {
      const sent = [a.raw ?? text, check.numbers].filter(Boolean).join("\n");
      const keep =
        (check.kind === "visa"
          ? this.deps.visaFlow?.startSpans(sent, check.country)
          : this.deps.checkFlow?.startSpans(sent, check.country)) ?? [];
      const { text: checkText, masked: checkMasked } = maskPersonal(sent, keep);
      const turn = {
        channel: msg.channel,
        userKey: msg.userKey,
        text: checkText,
        lang,
        user,
        ...(opts.progress ? { progress: opts.progress } : {}),
      };
      let started: { text: string } | undefined;
      try {
        if (check.kind === "visa") started = await this.deps.visaFlow?.start(turn, check.country);
        else {
          const reply = await this.deps.checkFlow?.start(turn, check.country, check.company);
          started = reply === undefined ? undefined : { text: reply };
        }
      } catch (err) {
        logger.error({ err: describeError(err), kind: check.kind }, "Starting a check failed");
      }
      if (!started) return { text: m.error, lang };
      await store.addTurn(msg.userKey, "bot", maskBotReply(started.text));
      return {
        text: [checkMasked ? m.personalRemoved : "", started.text].filter(Boolean).join("\n\n"),
        lang,
      };
    }

    // Saved with its source line (the bot reads it next time); sent without it.
    const parts = [masked ? m.personalRemoved : "", withoutSourceLine(answerText)];
    const reply = parts.filter(Boolean).join("\n\n");
    const turnId = await store.addTurn(msg.userKey, "bot", answerText);
    const buttons = this.buttonsFor(msg, answerText, turnId);
    const rate = msg.channel === "web" && hasSourceLine(answerText);
    if (this.deps.afterAnswer) {
      const task = this.deps
        .afterAnswer({ userKey: msg.userKey, lang, channel: msg.channel })
        // An error, not a warning: a memory that quietly never updates went unnoticed for a day (18 Dec 2026).
        .catch((err) => logger.error({ err: describeError(err) }, "Updating the profile or summary failed"));
      if (this.deps.defer) this.deps.defer(task);
    }
    return { text: reply, lang, ...(buttons ? { buttons } : {}), ...(rate ? { rate } : {}) };
  }

  /**
   * Buttons under an AI answer, on WhatsApp and Telegram: for a factual answer (one with a source line), sometimes "was this useful?".
   */
  private buttonsFor(msg: IncomingMessage, answer: string, turnId: number): Buttons | undefined {
    if (msg.channel === "web") return undefined;
    if (hasSourceLine(answer) && turnId > 0 && this.deps.ratingSampler?.next(msg.userKey))
      return { kind: "rate", turnId };
    return undefined;
  }

  /** The checks switched on, with where each works, for the AI's start_check tool; undefined when none is. */
  private enabledChecks(): EnabledChecks | undefined {
    if (this.checksOn === undefined) {
      const { checkFlow, visaFlow } = this.deps;
      const coverage = coverageNote({
        ...(checkFlow ? { company: checkFlow.modes() } : {}),
        ...(visaFlow ? { visa: visaFlow.modes() } : {}),
      });
      this.checksOn =
        checkFlow || visaFlow
          ? {
              ...(checkFlow ? { company: true } : {}),
              ...(visaFlow ? { visa: true } : {}),
              ...(coverage ? { coverage } : {}),
            }
          : null;
    }
    return this.checksOn ?? undefined;
  }

  /** What is switched on here, for the help text and the menu. */
  private abilities(): Abilities {
    const d = this.deps;
    return {
      company: Boolean(d.checkFlow),
      visa: Boolean(d.visaFlow),
      files: Boolean(d.files),
      voice: Boolean(d.voiceFlow),
    };
  }

  /** The greeting's and help's menu buttons on WhatsApp and Telegram: the checks that are on, and examples. */
  private menu(msg: IncomingMessage): Buttons | undefined {
    if (msg.channel === "web") return undefined;
    const can = this.abilities();
    const items: MenuItem[] = [
      ...(can.company ? ["company" as const] : []),
      ...(can.visa ? ["visa" as const] : []),
      "help",
    ];
    return { kind: "menu", items };
  }

  /**
   * A photo, screenshot or PDF, with any caption: the abuse limits, then the check waiting for a screenshot if there is
   * one, else the AI's answer with the file as part of the message. The file is never stored or logged.
   */
  private async handleFile(
    msg: IncomingMessage,
    file: IncomingFile,
    opts: HandleOptions,
  ): Promise<Reply | null> {
    const caption = cleanText(msg.text ?? "");
    const lang = await this.languageFor(msg.userKey, caption);
    const m = MESSAGES[lang];
    const { store, guard } = this.deps;
    if (charCount(caption) > MAX_CHARS) return { text: m.tooLong, lang };
    const decision = await guard.check(msg.channel, msg.userKey, msg.ipKey);
    if (!decision.ok)
      return decision.notify
        ? { text: forChannel(m.refusal[decision.reason ?? "minute"], lang, msg.channel), lang }
        : null;

    const { user } = await store.touch(msg.userKey);
    const { text: safeCaption, masked } = maskPersonal(caption);
    const withMasked = (text: string): Reply => ({
      text: [masked ? m.personalRemoved : "", text].filter(Boolean).join("\n\n"),
      lang,
    });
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
      await store.addTurn(msg.userKey, "bot", maskBotReply(answer.text));
      return withMasked(answer.text);
    }
    // A company check waiting for the screenshot of its register search (src/checks/documents/evidence.ts).
    const expected = openEvidence(user.checkFlow);
    if (expected && this.deps.docFlow) {
      const answer = await this.deps.docFlow.handle({
        channel: msg.channel,
        userKey: msg.userKey,
        lang,
        file,
        expected,
        ...(safeCaption ? { caption: safeCaption } : {}),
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
      await store.addTurn(msg.userKey, "bot", maskBotReply(answer.text));
      return withMasked(answer.text);
    }
    const files = this.deps.files;
    if (!files) return { text: bilingual((mm) => mm.sendText), lang: "bn" };

    const mb = Math.floor(files.maxBytes / (1024 * 1024));
    if (file.size !== undefined && file.size > files.maxBytes) return { text: m.fileTooBig(mb), lang };
    let data: Uint8Array;
    try {
      data = await file.fetch();
    } catch (err) {
      logger.warn({ err: describeError(err), channel: msg.channel }, "Could not download a sent file");
      return { text: m.fileFailed, lang };
    }
    if (data.byteLength > files.maxBytes) return { text: m.fileTooBig(mb), lang };
    // The history keeps only that a file was sent, and the caption; the reply says what it showed.
    const note = file.mediaType === "application/pdf" ? m.pdfNote : m.fileNote;
    return this.answerWithAi({
      msg,
      user,
      text: safeCaption,
      raw: caption,
      saved: [note, safeCaption].filter(Boolean).join(" "),
      masked,
      lang,
      opts,
      file: { data, mediaType: file.mediaType },
    });
  }
}
