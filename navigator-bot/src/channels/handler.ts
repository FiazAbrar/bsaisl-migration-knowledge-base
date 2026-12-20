/**
 * The bridge between Chat SDK and the conversation: every channel's messages arrive here.
 *
 * 1. The message is written to the inbox (restart safety), unless it is already there (a repeat delivery).
 * 2. A typing indicator is shown (WhatsApp also marks the message read) and sent again until the reply goes
 *    (channels/typing.ts).
 * 3. The conversation works out the reply, which is posted as Markdown; each adapter converts it.
 * 4. The inbox entry is deleted.
 *
 * Messages that arrive while the previous one is being answered are handed over together by Chat SDK
 * (`context.skipped`); they are answered as one question, so nothing is lost.
 *
 * On WhatsApp and Telegram a reply may come with buttons (conversation/buttons.ts), posted as a second,
 * short message: the answer's follow-up choices, or "was this useful?". A tap arrives at `onAction`.
 */
import {
  type ActionEvent,
  Actions,
  type Attachment,
  Button,
  Card,
  CardText,
  type Message,
  type MessageContext,
  type Thread,
} from "chat";
import { plainLinks } from "../ai/news-line.ts";
import type { IncomingFile } from "../checks/documents/flow.ts";
import { readableType } from "../checks/documents/reader.ts";
import { type Buttons, MENU_WORDS, type MenuItem } from "../conversation/buttons.ts";
import { type Lang, MESSAGES } from "../conversation/i18n.ts";
import type { Conversation, IncomingMessage } from "../conversation/pipeline.ts";
import type { Inbox } from "../memory/inbox.ts";
import { type Channel, userKey } from "../memory/store.ts";
import { describeError, logger } from "../ops/logger.ts";
import type { IncomingAudio } from "../voice/flow.ts";
import { audioType } from "../voice/transcriber.ts";
import { keepTyping } from "./typing.ts";

export interface HandlerDeps {
  conversation: Conversation;
  inbox: Inbox;
  userHashSecret: string;
  /** Web only: the hashed IP address of the request that carried a message. */
  ipKeyFor?: (threadId: string) => string | undefined;
  /** Stores a "was this useful?" tap (MemoryStore.rate); false if the answer isn't this person's. */
  rate?: (userKey: string, turnId: number, rating: "up" | "down") => Promise<boolean>;
  onError?: (err: unknown, channel: Channel) => void;
}

export function channelOf(threadId: string): Channel | undefined {
  const prefix = threadId.split(":")[0];
  return prefix === "whatsapp" || prefix === "telegram" || prefix === "web" ? prefix : undefined;
}

/**
 * Text the adapters put in place of a voice note, photo, sticker, video, document or location
 * (WhatsApp: "[Voice message]", "[Image]", "[Location: ...]"). It is not something the person typed.
 */
const PLACEHOLDER =
  /^\[(?:voice message|audio message|image|video|sticker|document|location|file|photo|audio|voice)\b[^\]]*\]$/i;

export function isPlaceholder(text: string): boolean {
  return PLACEHOLDER.test(text.trim());
}

/** A photo, screenshot or PDF the bot can read; photos without a type are taken as JPEG (Telegram). */
export function readableFile(a: Attachment): IncomingFile | undefined {
  if (a.type !== "image" && a.type !== "file") return undefined;
  const mediaType = readableType(a.mimeType ?? (a.type === "image" ? "image/jpeg" : undefined));
  const { data, fetchData } = a;
  if (!mediaType || (!fetchData && !data)) return undefined;
  return {
    mediaType,
    ...(a.size !== undefined ? { size: a.size } : {}),
    fetch: async () => {
      const raw = fetchData ? await fetchData() : data;
      if (raw instanceof Blob) return new Uint8Array(await raw.arrayBuffer());
      if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
      if (raw) return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
      throw new Error("The attachment has no data");
    },
  };
}

/**
 * A voice note or audio file (WhatsApp "audio/ogg; codecs=opus", Telegram voice "audio/ogg", Telegram audio
 * MP3 or M4A, also when sent as a document). `durationS` comes from the channel's own message where it says
 * (Telegram's `voice.duration` / `audio.duration`). The audio is downloaded only when it is transcribed.
 */
export function audioFile(a: Attachment, durationS?: number): IncomingAudio | undefined {
  const mime = a.mimeType?.toLowerCase();
  if (a.type !== "audio" && !(a.type === "file" && mime?.startsWith("audio/"))) return undefined;
  const { data, fetchData } = a;
  if (!fetchData && !data) return undefined;
  return {
    // A voice note without a type is Telegram's or WhatsApp's own: Ogg/Opus.
    mediaType: mime ? audioType(mime) : "audio/ogg",
    ...(a.size !== undefined ? { size: a.size } : {}),
    ...(durationS !== undefined ? { durationS } : {}),
    fetch: async () => {
      const raw = fetchData ? await fetchData() : data;
      if (raw instanceof Blob) return new Uint8Array(await raw.arrayBuffer());
      if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
      if (raw) return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
      throw new Error("The attachment has no data");
    },
  };
}

/**
 * The short message carrying a reply's buttons. A choice sends its digit back; a rating, "up:<turn id>"; a
 * menu item, its name ("company").
 */
export function buttonsCard(buttons: Buttons, lang: Lang) {
  const m = MESSAGES[lang];
  if (buttons.kind === "menu") {
    const label = { company: m.menuCompany, visa: m.menuVisa, help: m.menuHelp };
    return Card({
      children: [
        CardText(m.menuAsk),
        Actions(buttons.items.map((item) => Button({ id: "menu", label: label[item], value: item }))),
      ],
    });
  }
  return Card({
    children: [
      CardText(m.rateAsk),
      Actions([
        Button({ id: "rate", label: m.rateYes, value: `up:${buttons.turnId}` }),
        Button({ id: "rate", label: m.rateNo, value: `down:${buttons.turnId}` }),
      ]),
    ],
  });
}

/** Telegram says how long a voice message or audio file is; WhatsApp doesn't. */
function durationOf(raw: unknown): number | undefined {
  const r = raw as { voice?: { duration?: unknown }; audio?: { duration?: unknown } } | null | undefined;
  const d = r?.voice?.duration ?? r?.audio?.duration;
  return typeof d === "number" && Number.isFinite(d) ? d : undefined;
}

/**
 * The photo or PDF sent from the web page: the AI SDK's file part, a base64 data URL in the message itself
 * (`raw.parts`), which the web adapter passes on without making it an attachment. Read in memory, never stored.
 */
export function webFiles(raw: unknown): Attachment[] {
  const parts = (raw as { parts?: unknown } | null | undefined)?.parts;
  if (!Array.isArray(parts)) return [];
  const files: Attachment[] = [];
  for (const part of parts as { type?: unknown; url?: unknown; mediaType?: unknown; filename?: unknown }[]) {
    if (part?.type !== "file" || typeof part.url !== "string") continue;
    const m = /^data:([\w.+-]+\/[\w.+-]+)(?:;[\w=.+-]+)*;base64,([A-Za-z0-9+/=\s]+)$/.exec(part.url);
    if (!m?.[1] || !m[2]) continue;
    const data = Buffer.from(m[2], "base64");
    files.push({
      type: m[1].startsWith("image/") ? "image" : m[1].startsWith("audio/") ? "audio" : "file",
      mimeType: m[1],
      data,
      size: data.byteLength,
      ...(typeof part.filename === "string" ? { name: part.filename.slice(0, 120) } : {}),
    });
  }
  return files;
}

/**
 * What the person sent, as the conversation sees it. A readable photo or PDF becomes a "file" (the first one,
 * if several came together), with any typed text as its caption. Otherwise voice notes become "voice", with
 * any typed text kept alongside.
 */
export function toIncoming(
  channel: Channel,
  key: string,
  messages: readonly (Pick<Message, "text" | "attachments"> & { raw?: unknown })[],
  ipKey?: string,
): IncomingMessage {
  const texts = messages.map((m) => m.text.trim()).filter((t) => t && !isPlaceholder(t));
  const base = { channel, userKey: key, ...(ipKey ? { ipKey } : {}) };
  const typed = texts.length ? { text: texts.join("\n") } : {};
  // The web page sends a photo, PDF or voice recording inside the message (webFiles).
  const attached = messages.map((m) => ({
    raw: m.raw,
    attachments: [...(m.attachments ?? []), ...(channel === "web" ? webFiles(m.raw) : [])],
  }));
  const file = attached
    .flatMap((m) => m.attachments)
    .map(readableFile)
    .find((f) => f !== undefined);
  if (file) return { ...base, kind: "file", file, ...typed };
  const audio = attached.flatMap((m) =>
    m.attachments.map((a) => audioFile(a, durationOf(m.raw))).filter((a) => a !== undefined),
  );
  if (audio.length) return { ...base, kind: "voice", audio, ...typed };
  if (texts.length === 0) return { ...base, kind: "other" };
  return { ...base, kind: "text", text: texts.join("\n") };
}

export class MessageHandler {
  private readonly deps: HandlerDeps;

  constructor(deps: HandlerDeps) {
    this.deps = deps;
  }

  /** Chat SDK's onDirectMessage handler. */
  async onMessage(thread: Thread, message: Message, context?: MessageContext): Promise<void> {
    const channel = channelOf(thread.id);
    if (!channel || message.author.isMe) return;
    const key = userKey(`${channel}:${message.author.userId}`, this.deps.userHashSecret);
    const all = [...(context?.skipped ?? []), message];
    const incoming = toIncoming(channel, key, all, this.deps.ipKeyFor?.(thread.id));
    const inboxId = `${channel}:${message.id}`;
    const fresh = await this.deps.inbox.receive({
      id: inboxId,
      channel,
      threadId: thread.id,
      userKey: key,
      text: incoming.text ?? "",
    });
    if (!fresh) return; // already being answered (a repeat delivery)
    await this.answer(thread, incoming, inboxId, () => thread.startTyping());
  }

  /**
   * A button tap (Chat SDK's onAction). A choice is answered exactly as if its digit had been typed, and a
   * menu item as if its words had been, through the inbox like any message; a rating is stored with the
   * answer and thanked.
   */
  async onAction(
    event: Pick<ActionEvent, "actionId" | "value" | "threadId" | "messageId" | "user" | "thread">,
  ) {
    const channel = channelOf(event.threadId);
    const thread = event.thread;
    if (!channel || channel === "web" || !thread || event.user.isMe) return;
    const key = userKey(`${channel}:${event.user.userId}`, this.deps.userHashSecret);
    const value = event.value ?? "";
    const typed =
      event.actionId === "choice" && /^[1-3]$/.test(value)
        ? value
        : event.actionId === "menu" && Object.hasOwn(MENU_WORDS, value)
          ? MENU_WORDS[value as MenuItem][this.deps.conversation.replyLang("")]
          : undefined;
    if (typed) {
      const incoming: IncomingMessage = { channel, userKey: key, kind: "text", text: typed };
      const inboxId = `${channel}:${event.messageId}`;
      const fresh = await this.deps.inbox.receive({
        id: inboxId,
        channel,
        threadId: thread.id,
        userKey: key,
        text: typed,
      });
      if (!fresh) return;
      await this.answer(thread, incoming, inboxId, () => thread.startTyping());
      return;
    }
    const rating = /^(up|down):(\d+)$/.exec(value);
    if (event.actionId === "rate" && rating && this.deps.rate) {
      const stored = await this.deps.rate(key, Number(rating[2]), rating[1] as "up" | "down").catch((err) => {
        logger.warn({ err: describeError(err), channel }, "Could not store a rating");
        return false;
      });
      const m = MESSAGES[this.deps.conversation.replyLang("")];
      if (stored) await thread.post({ markdown: rating[1] === "up" ? m.rateThanks : m.rateSorry });
    }
  }

  /** Telegram's /start, /help, /reset and /delete arrive as commands rather than messages. */
  async onCommand(
    post: (text: string) => Promise<unknown>,
    channel: Channel,
    authorId: string,
    command: string,
  ) {
    const key = userKey(`${channel}:${authorId}`, this.deps.userHashSecret);
    const reply = await this.deps.conversation.handle({ channel, userKey: key, kind: "text", text: command });
    if (reply) await post(reply.text);
  }

  /**
   * Answer one incoming message and post the reply. Used live and when replaying after a restart. `typing` shows the
   * channel's typing indicator once; it is kept on until the reply is posted. A replay has none: after a restart
   * WhatsApp no longer knows which message to show it under.
   */
  async answer(
    thread: Pick<Thread, "post">,
    incoming: IncomingMessage,
    inboxId: string,
    typing?: () => Promise<unknown>,
  ): Promise<void> {
    let live: LiveReply | undefined;
    const typingKeeper = typing ? keepTyping(incoming.channel, typing) : undefined;
    try {
      // A "checking…" message before a slow employer check; not on the web, where one reply streams back.
      const progress =
        incoming.channel === "web"
          ? undefined
          : async (text: string) => void (await thread.post({ markdown: text }));
      // On the web, an AI answer is shown as it is written, sentence by sentence (ai/live-gate.ts).
      live = incoming.channel === "web" ? new LiveReply((chunks) => thread.post(chunks)) : undefined;
      const reply = await this.deps.conversation.handle(incoming, {
        ...(progress ? { progress } : {}),
        ...(live
          ? { live: { step: (step: string) => live?.step(step), text: (text: string) => live?.show(text) } }
          : {}),
      });
      // The web page shows "[name](address)" as a link under the name; other chats get the address written out.
      const text = reply ? (incoming.channel === "web" ? reply.text : plainLinks(reply.text)) : undefined;
      await typingKeeper?.stop();
      if (reply && text !== undefined && live?.started) await live.finish(text, reply.rate === true);
      // On the web, a factual answer carries a flag after its text, so the page can ask 👍/👎 under it.
      else if (reply && text !== undefined)
        await thread.post(reply.rate ? withRateFlag(text) : { markdown: text });
      await this.deps.inbox.done(inboxId);
      if (reply?.buttons && incoming.channel !== "web")
        // The answer is already sent; buttons that fail to post are only logged.
        await thread.post(buttonsCard(reply.buttons, reply.lang)).catch((err) => {
          logger.warn({ err: describeError(err), channel: incoming.channel }, "Could not post buttons");
        });
    } catch (err) {
      logger.error({ err: describeError(err), channel: incoming.channel }, "Could not answer a message");
      this.deps.onError?.(err, incoming.channel);
      // Tell the person something went wrong, if the channel still works; the inbox keeps the message
      // so it is answered again after a restart.
      const lang = this.deps.conversation.replyLang(incoming.text ?? "");
      await typingKeeper?.stop();
      if (live?.started) await live.finish(MESSAGES[lang].error, false).catch(() => undefined);
      else await thread.post({ markdown: MESSAGES[lang].error }).catch(() => undefined);
    }
  }
}

/** The web page's 👍/👎 flag (web/src/main.ts): the reply's text, then a "rate" data part. */
async function* withRateFlag(text: string): AsyncGenerator<string | { type: "plan_update"; title: string }> {
  yield text;
  yield { type: "plan_update", title: RATE_FLAG };
}

export const RATE_FLAG = "rate";

/** Tells the web page to drop what it has shown of a reply: the text after it is the whole reply (web/src/stream.ts). */
export const REPLACE_FLAG = "replace";

/** Starts the flag that says what the bot is doing: "step:reading" (web/src/main.ts). */
export const STEP_FLAG = "step:";

type Chunk = string | { type: "plan_update"; title: string };

/** Chunks handed over one by one, read as an async iterable (what thread.post streams). */
class ChunkQueue implements AsyncIterable<Chunk> {
  private readonly items: Chunk[] = [];
  private closed = false;
  private wake: (() => void) | undefined;

  push(chunk: Chunk): void {
    this.items.push(chunk);
    this.wake?.();
  }

  close(): void {
    this.closed = true;
    this.wake?.();
  }

  async *[Symbol.asyncIterator](): AsyncGenerator<Chunk> {
    for (;;) {
      const next = this.items.shift();
      if (next !== undefined) yield next;
      else if (this.closed) return;
      else await new Promise<void>((resolve) => (this.wake = resolve));
    }
  }
}

/**
 * One web reply streamed while it is written. The post starts with the first sentence shown. At the end, the finished
 * reply usually carries on from what was shown, and only the rest is sent: phone numbers and links are checked before a
 * sentence is shown (ai/live-gate.ts). When it doesn't (text from a step that went on to call tools, a second try after
 * a reply cut off at the length limit), the page is told to replace what it showed with the whole reply.
 */
export class LiveReply {
  private readonly queue = new ChunkQueue();
  private readonly post: (chunks: AsyncIterable<Chunk>) => Promise<unknown>;
  private sent = "";
  private posting: Promise<unknown> | undefined;
  private failed: unknown;
  private readonly startedAt = Date.now();
  private firstAt: number | undefined;
  private lastStep: string | undefined;
  /** Whether the finished reply replaced what was shown (for the logs and tests). */
  replaced = false;

  constructor(post: (chunks: AsyncIterable<Chunk>) => Promise<unknown>) {
    this.post = post;
  }

  get started(): boolean {
    return this.posting !== undefined;
  }

  /** What the bot is doing ("reading", "checking"), for the page to say until the reply's text comes. */
  step(step: string): void {
    if (this.sent || step === this.lastStep) return;
    this.lastStep = step;
    this.queue.push({ type: "plan_update", title: `${STEP_FLAG}${step}` });
    this.begin();
  }

  /** The reply so far; only what it adds to what was sent goes out. */
  show(text: string): void {
    if (text.length <= this.sent.length || !text.startsWith(this.sent)) return;
    this.queue.push(text.slice(this.sent.length));
    this.sent = text;
    this.firstAt ??= Date.now();
    this.begin();
  }

  private begin(): void {
    this.posting ??= this.post(this.queue).catch((err: unknown) => {
      this.failed = err;
    });
  }

  async finish(text: string, rate: boolean): Promise<void> {
    if (text.startsWith(this.sent)) {
      if (text.length > this.sent.length) this.queue.push(text.slice(this.sent.length));
    } else {
      this.replaced = true;
      this.queue.push({ type: "plan_update", title: REPLACE_FLAG });
      this.queue.push(text);
    }
    if (rate) this.queue.push({ type: "plan_update", title: RATE_FLAG });
    this.queue.close();
    logger.info(
      {
        firstTextMs: this.firstAt === undefined ? undefined : this.firstAt - this.startedAt,
        totalMs: Date.now() - this.startedAt,
        shown: this.sent.length,
        final: text.length,
        replaced: this.replaced,
      },
      "Live web reply",
    );
    await this.posting;
    if (this.failed) throw this.failed;
  }
}
