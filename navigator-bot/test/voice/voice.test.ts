import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MODELS } from "../../src/ai/models.ts";
import { audioFile, toIncoming } from "../../src/channels/handler.ts";
import { CheckFlow } from "../../src/checks/chat/company-flow.ts";
import { createVerifier } from "../../src/checks/company/index.ts";
import { loadConfig } from "../../src/config.ts";
import type { AnswerInput } from "../../src/conversation/answerer.ts";
import { MESSAGES } from "../../src/conversation/i18n.ts";
import { Conversation, type IncomingMessage } from "../../src/conversation/pipeline.ts";
import { REMOVED } from "../../src/conversation/safeguards.ts";
import type { Database } from "../../src/db/client.ts";
import { Guard } from "../../src/guard/guard.ts";
import { KnowledgeBase } from "../../src/kb/index.ts";
import { MemoryStore } from "../../src/memory/store.ts";
import {
  heard,
  type IncomingAudio,
  MAX_TRANSCRIPT_CHARS,
  VOICE_TEXTS,
  VoiceFlow,
} from "../../src/voice/flow.ts";
import {
  audioType,
  oggDurationSeconds,
  type TranscribeInput,
  type Transcriber,
  type Transcript,
  TranscriptTooLongError,
} from "../../src/voice/transcriber.ts";
import { frenchFetch } from "../checks/company/helpers.ts";
import { StandInAnswerer } from "../helpers/answerer.ts";
import { memoryDb } from "../helpers/db.ts";
import { makeKb } from "../helpers/kb-fixture.ts";
import { askedForEnglish } from "../helpers/people.ts";

/** One Ogg page: header, one segment table entry per 255 bytes, then the body (CRC not checked). */
function oggPage(granule: bigint, body: Uint8Array): Uint8Array {
  const segments: number[] = [];
  for (let left = body.byteLength; ; left -= 255) {
    segments.push(Math.min(left, 255));
    if (left < 255) break;
  }
  const page = new Uint8Array(27 + segments.length + body.byteLength);
  const view = new DataView(page.buffer);
  page.set([..."OggS"].map((c) => c.charCodeAt(0)));
  view.setBigInt64(6, granule, true);
  page[26] = segments.length;
  page.set(segments, 27);
  page.set(body, 27 + segments.length);
  return page;
}

/** An Ogg/Opus file that plays for `seconds` (pre-skip 312, as WhatsApp's encoder writes). */
function opusFile(seconds: number): Uint8Array {
  const head = new Uint8Array(19);
  head.set([..."OpusHead"].map((c) => c.charCodeAt(0)));
  head[8] = 1;
  head[9] = 1;
  new DataView(head.buffer).setUint16(10, 312, true);
  new DataView(head.buffer).setUint32(12, 16_000, true);
  const pages = [
    oggPage(0n, head),
    oggPage(0n, new Uint8Array(40)),
    oggPage(BigInt(Math.round(seconds * 48_000) + 312), new Uint8Array(300)),
  ];
  const out = new Uint8Array(pages.reduce((n, p) => n + p.byteLength, 0));
  let at = 0;
  for (const p of pages) {
    out.set(p, at);
    at += p.byteLength;
  }
  return out;
}

class FakeTranscriber implements Transcriber {
  calls: TranscribeInput[] = [];
  private readonly results: (Transcript | Error)[];
  constructor(...results: (Transcript | Error)[]) {
    this.results = results;
  }
  async transcribe(input: TranscribeInput) {
    this.calls.push(input);
    const next = this.results.length > 1 ? this.results.shift() : this.results[0];
    if (!next || next instanceof Error) throw next ?? new Error("no result");
    return { transcript: next, costUsd: 0.0005 };
  }
}

const said = (text: string, language: Transcript["language"] = "en"): Transcript => ({
  text,
  language,
  clear: true,
});
const silence: Transcript = { text: "", language: "none", clear: false };

describe("audio from the channels", () => {
  const bytes = Buffer.from([1, 2, 3]);

  it("names the audio types the model takes, without their parameters", () => {
    expect(audioType("audio/ogg; codecs=opus")).toBe("audio/ogg");
    expect(audioType("AUDIO/OGG")).toBe("audio/ogg");
    expect(audioType("audio/mp3")).toBe("audio/mpeg");
    expect(audioType("audio/x-m4a")).toBe("audio/mp4");
    expect(audioType("audio/amr")).toBe(undefined);
    expect(audioType("audio/webm")).toBe(undefined);
  });

  it("reads how long an Ogg/Opus voice note plays", () => {
    expect(oggDurationSeconds(opusFile(7.5))).toBeCloseTo(7.5, 3);
    expect(oggDurationSeconds(opusFile(185))).toBeCloseTo(185, 3);
    expect(oggDurationSeconds(new Uint8Array(200))).toBe(undefined);
  });

  it("a WhatsApp voice note (placeholder text, Ogg/Opus, no size or length) becomes 'voice'", async () => {
    const msg = toIncoming("whatsapp", "u", [
      {
        text: "[Voice message]",
        attachments: [
          { type: "audio", mimeType: "audio/ogg; codecs=opus", name: "voice", fetchData: async () => bytes },
        ],
      },
    ]);
    expect(msg.kind).toBe("voice");
    expect(msg.text).toBe(undefined);
    expect(msg.audio).toHaveLength(1);
    expect(msg.audio?.[0]).toMatchObject({ mediaType: "audio/ogg" });
    expect(msg.audio?.[0]?.size).toBe(undefined);
    expect(msg.audio?.[0]?.durationS).toBe(undefined);
    expect(Array.from((await msg.audio?.[0]?.fetch()) ?? [])).toEqual([1, 2, 3]);
  });

  it("a Telegram voice message and audio file carry their size and length", () => {
    const voice = toIncoming("telegram", "u", [
      {
        text: "",
        attachments: [{ type: "audio", mimeType: "audio/ogg", size: 9000, fetchData: async () => bytes }],
        raw: { voice: { duration: 7, mime_type: "audio/ogg" } },
      },
    ]);
    expect(voice.kind).toBe("voice");
    expect(voice.audio?.[0]).toMatchObject({ mediaType: "audio/ogg", size: 9000, durationS: 7 });
    const mp3 = toIncoming("telegram", "u", [
      {
        text: "saudi",
        attachments: [{ type: "audio", mimeType: "audio/mpeg", size: 50_000, fetchData: async () => bytes }],
        raw: { audio: { duration: 30 } },
      },
    ]);
    expect(mp3).toMatchObject({ kind: "voice", text: "saudi" });
    expect(mp3.audio?.[0]).toMatchObject({ mediaType: "audio/mpeg", durationS: 30 });
    // An M4A sent as a document, and a voice note without a type.
    expect(
      audioFile({ type: "file", mimeType: "audio/x-m4a", fetchData: async () => bytes })?.mediaType,
    ).toBe("audio/mp4");
    expect(audioFile({ type: "audio", fetchData: async () => bytes })?.mediaType).toBe("audio/ogg");
    // An AMR recording is kept as voice, so the person is told the format can't be played.
    expect(audioFile({ type: "audio", mimeType: "audio/amr", data: bytes })?.mediaType).toBe(undefined);
    expect(audioFile({ type: "image", data: bytes })).toBe(undefined);
  });

  it("a photo sent with a voice note is still read as a photo", () => {
    const msg = toIncoming("whatsapp", "u", [
      { text: "[Image]", attachments: [{ type: "image", mimeType: "image/jpeg", data: bytes }] },
      { text: "[Voice message]", attachments: [{ type: "audio", mimeType: "audio/ogg", data: bytes }] },
    ]);
    expect(msg.kind).toBe("file");
    expect(msg.file?.mediaType).toBe("image/jpeg");
  });
});

describe("voice notes in the chat", () => {
  let kb: KnowledgeBase;
  let cleanupKb: () => Promise<void>;
  let database: Database;
  let store: MemoryStore;
  let n = 0;
  let user: string;

  beforeAll(async () => {
    const fixture = await makeKb();
    cleanupKb = fixture.cleanup;
    kb = await KnowledgeBase.build(fixture.dir);
    database = await memoryDb();
  });
  afterAll(async () => {
    await database.close();
    await cleanupKb();
  });
  beforeEach(() => {
    store = new MemoryStore(database.db);
    user = `voice-user-${++n}`;
  });
  afterEach(() => vi.unstubAllEnvs());

  function chat(
    transcriber?: Transcriber,
    opts: { maxBytes?: number; maxSeconds?: number; check?: boolean } = {},
  ) {
    const guard = new Guard(database.db);
    const voiceFlow = transcriber
      ? new VoiceFlow({
          transcriber,
          guard,
          maxBytes: opts.maxBytes ?? 1024 * 1024,
          maxSeconds: opts.maxSeconds ?? 120,
        })
      : undefined;
    const checkFlow = opts.check
      ? new CheckFlow({ verifier: createVerifier({ fetchFn: frenchFetch() }), store, guard })
      : undefined;
    const answerer = new StandInAnswerer();
    return {
      guard,
      answerer,
      conversation: new Conversation({
        kb: () => kb,
        store,
        guard,
        answerer,
        contextTokenBudget: 3000,
        ...(voiceFlow ? { voiceFlow } : {}),
        ...(checkFlow ? { checkFlow } : {}),
      }),
    };
  }

  let fetches = 0;
  const note = (over: Partial<IncomingAudio> = {}, data = opusFile(5)): IncomingAudio => ({
    mediaType: "audio/ogg",
    fetch: async () => {
      fetches++;
      return data;
    },
    ...over,
  });
  const voiceMsg = (audio: IncomingAudio[], who = user, text?: string): IncomingMessage => ({
    channel: "whatsapp",
    userKey: who,
    kind: "voice",
    audio,
    ...(text ? { text } : {}),
  });
  const typedMsg = (text: string, who: string): IncomingMessage => ({
    channel: "whatsapp",
    userKey: who,
    kind: "text",
    text,
  });

  it("echoes what it heard, then answers exactly as if it had been typed", async () => {
    const question = "Saudi Arabia medical test cost";
    const transcriber = new FakeTranscriber(said(question));
    const { conversation, answerer } = chat(transcriber);
    const spoken = await conversation.handle(voiceMsg([note()]));
    const typist = chat();
    const typed = await typist.conversation.handle(typedMsg(question, `${user}-typed`));
    expect(transcriber.calls).toHaveLength(1);
    expect(transcriber.calls[0]?.mediaType).toBe("audio/ogg");
    expect(spoken?.text).toBe(`🎤 I heard: “${question}”\n\n${typed?.text}`);
    const given = ({ text, lang, context }: AnswerInput) => ({ text, lang, context });
    expect(answerer.inputs.map(given)).toEqual(typist.answerer.inputs.map(given));
    expect(answerer.inputs[0]?.text).toBe(question);
    // The history keeps the transcript as a typed message would be kept; never the audio.
    const turns = await store.recentTurns(user, 10);
    expect(turns.map((t) => [t.role, t.text])).toEqual(
      (await store.recentTurns(`${user}-typed`, 10)).map((t) => [t.role, t.text]),
    );
  });

  it("echoes Bangla in Bangla, and masks personal numbers in the echo and the history", async () => {
    const { conversation } = chat(new FakeTranscriber(said("আমার ফোন 01712345678, সৌদি ভিসা কত টাকা?", "bn")));
    const reply = await conversation.handle(voiceMsg([note()]));
    expect(reply?.text.startsWith("🎤 আমি শুনলাম: “আমার ফোন")).toBe(true);
    expect(reply?.text).toContain(REMOVED);
    expect(reply?.text).not.toContain("01712345678");
    const turns = await store.recentTurns(user, 10);
    expect(turns.some((t) => t.text.includes("01712345678"))).toBe(false);
  });

  it("puts anything typed with the voice note first", async () => {
    const { conversation } = chat(new FakeTranscriber(said("what does the medical test cost")));
    await conversation.handle(voiceMsg([note()], user, "Saudi Arabia"));
    const turns = await store.recentTurns(user, 10);
    expect(turns[0]?.text).toBe("Saudi Arabia\nwhat does the medical test cost");
  });

  it("transcribes several notes sent together and answers them as one message", async () => {
    const transcriber = new FakeTranscriber(said("Saudi Arabia"), said("medical test cost"));
    const reply = await chat(transcriber).conversation.handle(voiceMsg([note(), note()]));
    expect(transcriber.calls).toHaveLength(2);
    expect(reply?.text).toContain("“Saudi Arabia medical test cost”");
  });

  it("asks to try again or type when the note is silent or unclear", async () => {
    const transcriber = new FakeTranscriber(silence);
    const reply = await chat(transcriber).conversation.handle(voiceMsg([note()]));
    expect(reply?.text).toBe(`${VOICE_TEXTS.bn.unclear}\n${VOICE_TEXTS.en.unclear}`);
    expect(await store.recentTurns(user, 10)).toHaveLength(0);
    // "clear" but empty, or only an ellipsis, is unclear too.
    const empty = new FakeTranscriber({ text: "", language: "bn", clear: true });
    expect((await chat(empty).conversation.handle(voiceMsg([note()])))?.text).toContain(
      VOICE_TEXTS.en.unclear,
    );
  });

  it("refuses a note over the size limit: before downloading when the channel gives the size", async () => {
    const transcriber = new FakeTranscriber(said("hello"));
    const { conversation } = chat(transcriber, { maxBytes: 1024 * 1024 });
    fetches = 0;
    const big = await conversation.handle(voiceMsg([note({ size: 2 * 1024 * 1024 })]));
    expect(big?.text).toContain(VOICE_TEXTS.en.tooBig(1));
    expect(fetches).toBe(0);
    // WhatsApp gives no size: checked after downloading, before the model.
    const blob = new Uint8Array(2 * 1024 * 1024);
    const after = await conversation.handle(voiceMsg([note({ mediaType: "audio/mpeg" }, blob)]));
    expect(after?.text).toContain("too large");
    expect(transcriber.calls).toHaveLength(0);
  });

  it("refuses a note that is too long: from Telegram's length, or from the Ogg file itself", async () => {
    const transcriber = new FakeTranscriber(said("hello"));
    const { conversation } = chat(transcriber, { maxSeconds: 120 });
    fetches = 0;
    const telegram = await conversation.handle(voiceMsg([note({ durationS: 300 })]));
    expect(telegram?.text).toBe(`${VOICE_TEXTS.bn.tooLong(120)}\n${VOICE_TEXTS.en.tooLong(120)}`);
    expect(telegram?.text).toContain("under 2 minutes");
    expect(fetches).toBe(0);
    const whatsapp = await conversation.handle(voiceMsg([note({}, opusFile(185))]));
    expect(whatsapp?.text).toContain("too long");
    expect(transcriber.calls).toHaveLength(0);
  });

  it("says when the audio type can't be played", async () => {
    const transcriber = new FakeTranscriber(said("hello"));
    const reply = await chat(transcriber).conversation.handle(voiceMsg([note({ mediaType: undefined })]));
    expect(reply?.text).toContain(VOICE_TEXTS.en.unsupported);
    expect(transcriber.calls).toHaveLength(0);
  });

  it("counts each note against the daily voice limit, gives back a failed one, and records the cost", async () => {
    vi.stubEnv("GUARD_VOICE_PER_DAY", "1");
    const failing = new FakeTranscriber(new Error("provider down"));
    const failed = await chat(failing).conversation.handle(voiceMsg([note()]));
    expect(failed?.text).toContain(VOICE_TEXTS.en.failed);
    const { conversation, guard } = chat(new FakeTranscriber(said("Saudi Arabia medical test cost")));
    const before = (await guard.spending()).whatsapp.spentUsd;
    const ok = await conversation.handle(voiceMsg([note()]));
    expect(ok?.text).toContain("🎤 I heard");
    expect((await guard.spending()).whatsapp.spentUsd).toBeCloseTo(before + 0.0005, 6);
    const over = await conversation.handle(voiceMsg([note()]));
    expect(over?.text).toContain(VOICE_TEXTS.en.limit);
  });

  it("goes into an open employer check, as typed answers do", async () => {
    const { conversation } = chat(new FakeTranscriber(said("380 129 866"), said("Orange")), { check: true });
    await askedForEnglish(store, user);
    const r1 = await conversation.handle(typedMsg("check company france", user));
    expect(r1?.text).toContain("SIREN");
    const r2 = await conversation.handle(voiceMsg([note()]));
    expect(r2?.text).toContain("🎤 I heard: “380 129 866”");
    expect(r2?.text).toContain("company's name");
    const r3 = await conversation.handle(voiceMsg([note()]));
    expect(r3?.text).toContain("🎤 I heard: “Orange”");
    expect(r3?.text).toContain("Found in the official register, and active");
  });

  it("with voice off, a voice note gets the old 'send text' reply", async () => {
    const reply = await chat().conversation.handle(voiceMsg([note()]));
    expect(reply?.text).toContain(MESSAGES.en.sendText);
  });

  it("review 8 Dec: text typed with a voice note keeps the flood limit", async () => {
    const transcriber = new FakeTranscriber(said("hello"));
    const reply = await chat(transcriber).conversation.handle(voiceMsg([note()], user, "x ".repeat(12_000)));
    expect(reply?.text).toBe(MESSAGES.bn.tooLong);
    expect(transcriber.calls).toHaveLength(0);
  });

  it("review 8 Dec: with voice off, text typed with a voice note is still answered", async () => {
    const reply = await chat().conversation.handle(
      voiceMsg([note()], user, "Saudi Arabia medical test cost"),
    );
    expect(reply?.text).toBe("stand-in answer");
  });

  it("review 8 Dec: the transcript limit is per note, so three long notes together are answered", async () => {
    const long = "word ".repeat(300).trim();
    const transcriber = new FakeTranscriber(said(long), said(long), said(long));
    const reply = await chat(transcriber).conversation.handle(voiceMsg([note(), note(), note()]));
    expect(reply?.text).toContain("🎤 I heard");
    const tooLong = new FakeTranscriber(said("w".repeat(MAX_TRANSCRIPT_CHARS + 1)));
    const refused = await chat(tooLong).conversation.handle(voiceMsg([note()]));
    expect(refused?.text).toContain("too long");
  });

  it("review 8 Dec: audio whose length can't be read is capped by size before the model", async () => {
    const transcriber = new FakeTranscriber(said("hello"));
    const { conversation } = chat(transcriber, { maxBytes: 5 * 1024 * 1024, maxSeconds: 10 });
    // 10 s × 24,000 bytes = 240,000: a 300,000-byte MP3 with no length is refused as too long.
    const reply = await conversation.handle(
      voiceMsg([note({ mediaType: "audio/mpeg" }, new Uint8Array(300_000))]),
    );
    expect(reply?.text).toContain("too long");
    expect(transcriber.calls).toHaveLength(0);
    const small = await conversation.handle(
      voiceMsg([note({ mediaType: "audio/mpeg" }, new Uint8Array(100_000))]),
    );
    expect(small?.text).toContain("🎤 I heard");
  });

  it("review 8 Dec: a transcript cut off by the model's output cap is 'too long', and the note is given back", async () => {
    vi.stubEnv("GUARD_VOICE_PER_DAY", "1");
    const { conversation } = chat(new FakeTranscriber(new TranscriptTooLongError()));
    const cut = await conversation.handle(voiceMsg([note()]));
    expect(cut?.text).toContain("too long");
    const next = await chat(new FakeTranscriber(said("hello"))).conversation.handle(voiceMsg([note()]));
    expect(next?.text).toContain("🎤 I heard");
  });

  it("review 8 Dec: the daily limit reached mid-batch answers the notes already written down", async () => {
    vi.stubEnv("GUARD_VOICE_PER_DAY", "1");
    const transcriber = new FakeTranscriber(said("first note"), said("second note"));
    const reply = await chat(transcriber).conversation.handle(voiceMsg([note(), note()]));
    expect(reply?.text).toContain("first note");
    expect(transcriber.calls).toHaveLength(1);
  });

  it("review 8 Dec: a note that can't be used still gets the typed text answered", async () => {
    const transcriber = new FakeTranscriber(said("hello"));
    const reply = await chat(transcriber).conversation.handle(
      voiceMsg([note({ mediaType: undefined })], user, "Saudi Arabia medical test cost"),
    );
    expect(reply?.text).toContain(VOICE_TEXTS.en.unsupported);
    expect(reply?.text).not.toContain("🎤 I heard");
    expect(reply?.text.endsWith("\n\nstand-in answer")).toBe(true);
  });

  it("review 8 Dec: WAV isn't held to the compressed-audio size cap", async () => {
    const transcriber = new FakeTranscriber(said("hello"));
    const { conversation } = chat(transcriber, { maxBytes: 5 * 1024 * 1024, maxSeconds: 10 });
    const reply = await conversation.handle(
      voiceMsg([note({ mediaType: "audio/wav" }, new Uint8Array(300_000))]),
    );
    expect(reply?.text).toContain("🎤 I heard");
  });

  it("review 8 Dec: a transcript over the limit isn't counted against the daily voice limit", async () => {
    vi.stubEnv("GUARD_VOICE_PER_DAY", "1");
    const long = await chat(
      new FakeTranscriber(said("w".repeat(MAX_TRANSCRIPT_CHARS + 1))),
    ).conversation.handle(voiceMsg([note()]));
    expect(long?.text).toContain("too long");
    const next = await chat(new FakeTranscriber(said("hello"))).conversation.handle(voiceMsg([note()]));
    expect(next?.text).toContain("🎤 I heard");
  });

  it("the echo collapses line breaks into one line", () => {
    expect(heard("Saudi\nmedical  test", "en")).toBe("🎤 I heard: “Saudi medical test”");
  });
});

describe("voice settings", () => {
  const base = { OPENROUTER_API_KEY: "k" };
  it("are on with the AI, with a default audio model, and can be switched off", () => {
    const on = loadConfig(base);
    expect(on.voice).toMatchObject({ enabled: true, maxBytes: 5 * 1024 * 1024, maxSeconds: 120 });
    expect(on.voice.model).toMatch(/^google\/gemini/);
    expect(loadConfig({ ...base, VOICE_NOTES: "off" }).voice.enabled).toBe(false);
    expect(loadConfig({}).voice.enabled).toBe(false);
  });
  it("takes models from the code, whatever the server's settings say", () => {
    const old = {
      LLM_MODEL: "anthropic/claude-sonnet-5.5",
      LLM_SMALL_MODEL: "x/y",
      VOICE_MODEL: "x/y",
      DOC_MODEL: "x/y",
    };
    const c = loadConfig({ ...base, ...old });
    expect([c.ai.model, c.ai.smallModel, c.docs.model, c.voice.model]).toEqual([
      MODELS.answer,
      MODELS.memory,
      MODELS.documents,
      MODELS.voice,
    ]);
  });
});
