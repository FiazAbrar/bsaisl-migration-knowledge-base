/**
 * A voice note (or a few sent together): check its size and length, download it, transcribe it
 * (src/voice/transcriber.ts) and hand back the text. The conversation then answers it exactly as if it had
 * been typed (src/conversation/pipeline.ts), after a short "🎤 I heard: …" echo so the person can correct a
 * misheard number or name.
 *
 * Limits: each note counts once against GUARD_VOICE_PER_DAY (a note that couldn't be downloaded or
 * transcribed is given back), on top of the usual message limits; what the model cost goes to the channel's
 * daily AI budget. Notes over VOICE_MAX_MB or VOICE_MAX_SECONDS are refused before they reach the model.
 *
 * The audio is fetched from the channel, sent to the model and dropped: it is never stored or logged. Logs
 * say only how long it was, its language and whether it was clear, never what was said.
 */
import type { Lang } from "../conversation/i18n.ts";
import type { Guard } from "../guard/guard.ts";
import type { Channel } from "../memory/store.ts";
import { describeError, logger } from "../ops/logger.ts";
import {
  type AudioType,
  oggDurationSeconds,
  type Transcriber,
  TranscriptTooLongError,
} from "./transcriber.ts";

export interface IncomingAudio {
  /** undefined: an audio type the model can't take (AMR, WebM). */
  mediaType: AudioType | undefined;
  /** Bytes, when the channel says (Telegram does, WhatsApp doesn't). */
  size?: number;
  /** Seconds, when the channel says (Telegram does, WhatsApp doesn't). */
  durationS?: number;
  /** Downloads the audio from the channel. */
  fetch: () => Promise<Uint8Array>;
}

export interface VoiceTurn {
  channel: Channel;
  userKey: string;
  audio: readonly IncomingAudio[];
}

export interface VoiceFlowDeps {
  transcriber: Transcriber;
  guard: Guard;
  maxBytes: number;
  maxSeconds: number;
}

export type VoiceProblem = "too_big" | "too_long" | "unsupported" | "unclear" | "failed" | "limit";

export type VoiceResult =
  | { ok: true; text: string }
  | { ok: false; problem: VoiceProblem /** Bangla, then English. */; text: string };

/** Notes transcribed from one batch (several sent quickly are answered together); the rest are ignored. */
export const MAX_NOTES = 3;
/** Longest transcript taken: about what 2 minutes of speech gives. Over it, a shorter note is asked for. */
export const MAX_TRANSCRIPT_CHARS = 20_000;
/**
 * Compressed audio whose length can't be read (an MP3, M4A or AAC forwarded on WhatsApp) is capped by size
 * instead: 24,000 bytes a second (192 kbit/s) times VOICE_MAX_SECONDS, so a long low-quality file can't run
 * for many minutes at the model's cost. WAV and FLAC are far bigger per second, so VOICE_MAX_MB is their cap.
 */
export const UNKNOWN_LENGTH_BYTES_PER_SECOND = 24_000;
const COMPRESSED: readonly string[] = ["audio/mpeg", "audio/mp4", "audio/aac"];

const minutes = (s: number, unit: { min: string; sec: string }) =>
  s % 60 === 0 ? `${s / 60} ${unit.min}` : `${s} ${unit.sec}`;

export const VOICE_TEXTS = {
  en: {
    heard: (said: string) => `🎤 I heard: “${said}”`,
    tooBig: (mb: number) =>
      `That voice message is too large. Please send one under ${mb} MB, or type your question.`,
    tooLong: (s: number) =>
      `That voice message is too long. Please send a shorter one (under ${minutes(s, { min: "minutes", sec: "seconds" })}), or type your question.`,
    unclear:
      "Sorry, I couldn't hear clearly what you said. Please send the voice message again from a quiet place, or type your question.",
    unsupported:
      "I can't play that kind of audio file. Please send a WhatsApp or Telegram voice message, or type your question.",
    failed:
      "Sorry, I couldn't listen to that voice message just now. Please try again in a few minutes, or type your question.",
    limit:
      "You have reached today's limit for voice messages. Please type your question, or try again tomorrow.",
  },
  bn: {
    heard: (said: string) => `🎤 আমি শুনলাম: “${said}”`,
    tooBig: (mb: number) => `ভয়েস মেসেজটি অনেক বড়। ${mb} MB-এর কম ভয়েস মেসেজ পাঠান, অথবা প্রশ্নটি লিখে পাঠান।`,
    tooLong: (s: number) =>
      `ভয়েস মেসেজটি অনেক লম্বা। ${minutes(s, { min: "মিনিটের", sec: "সেকেন্ডের" })} কম একটি ভয়েস মেসেজ পাঠান, অথবা প্রশ্নটি লিখে পাঠান।`,
    unclear: "দুঃখিত, আপনার কথা পরিষ্কার শোনা যায়নি। শান্ত জায়গা থেকে আবার ভয়েস মেসেজ পাঠান, অথবা প্রশ্নটি লিখে পাঠান।",
    unsupported:
      "এই ধরনের অডিও ফাইল আমি শুনতে পারি না। WhatsApp বা Telegram-এর ভয়েস মেসেজ পাঠান, অথবা প্রশ্নটি লিখে পাঠান।",
    failed: "দুঃখিত, ভয়েস মেসেজটি এখন শোনা গেল না। কয়েক মিনিট পরে আবার পাঠান, অথবা প্রশ্নটি লিখে পাঠান।",
    limit: "আজকের ভয়েস মেসেজের সীমা শেষ। প্রশ্নটি লিখে পাঠান, অথবা আগামীকাল আবার চেষ্টা করুন।",
  },
} as const;

/** The echo before the answer, in the language the person spoke (Bangla script → Bangla). */
export function heard(said: string, lang: Lang): string {
  return VOICE_TEXTS[lang].heard(said.replace(/\s+/g, " ").trim());
}

export class VoiceFlow {
  private readonly deps: VoiceFlowDeps;

  constructor(deps: VoiceFlowDeps) {
    this.deps = deps;
  }

  private problem(problem: VoiceProblem): VoiceResult {
    const { maxBytes, maxSeconds } = this.deps;
    const mb = Math.floor(maxBytes / (1024 * 1024));
    const pick = (lang: Lang) => {
      const t = VOICE_TEXTS[lang];
      if (problem === "too_big") return t.tooBig(mb);
      if (problem === "too_long") return t.tooLong(maxSeconds);
      return t[problem];
    };
    return { ok: false, problem, text: `${pick("bn")}\n${pick("en")}` };
  }

  async transcribe(turn: VoiceTurn): Promise<VoiceResult> {
    const { guard, maxBytes, maxSeconds, transcriber } = this.deps;
    const notes = turn.audio.slice(0, MAX_NOTES);
    // What the channel already says: refused before anything is counted or downloaded.
    if (notes.some((a) => a.mediaType === undefined)) return this.problem("unsupported");
    if (notes.some((a) => a.size !== undefined && a.size > maxBytes)) return this.problem("too_big");
    if (notes.some((a) => a.durationS !== undefined && a.durationS > maxSeconds))
      return this.problem("too_long");

    const refund = () => guard.refundVoice(turn.channel, turn.userKey).catch(() => undefined);
    const said: string[] = [];
    for (const note of notes) {
      const mediaType = note.mediaType as AudioType;
      const decision = await guard.voice(turn.channel, turn.userKey);
      // The daily limit reached mid-batch: answer the notes already written down.
      if (!decision.ok) {
        if (said.length) break;
        return this.problem("limit");
      }
      let data: Uint8Array;
      try {
        data = await note.fetch();
      } catch (err) {
        logger.warn({ err: describeError(err), channel: turn.channel }, "Could not download a voice message");
        await refund();
        return this.problem("failed");
      }
      if (data.byteLength > maxBytes) {
        await refund();
        return this.problem("too_big");
      }
      const durationS = note.durationS ?? (mediaType === "audio/ogg" ? oggDurationSeconds(data) : undefined);
      if (durationS !== undefined && durationS > maxSeconds) {
        await refund();
        return this.problem("too_long");
      }
      if (
        durationS === undefined &&
        COMPRESSED.includes(mediaType) &&
        data.byteLength > maxSeconds * UNKNOWN_LENGTH_BYTES_PER_SECOND
      ) {
        await refund();
        return this.problem("too_long");
      }
      try {
        const { transcript, costUsd } = await transcriber.transcribe({ data, mediaType });
        if (costUsd) await guard.addCost(turn.channel, costUsd).catch(() => undefined);
        logger.info(
          {
            channel: turn.channel,
            mediaType,
            bytes: data.byteLength,
            ...(durationS !== undefined ? { seconds: Math.round(durationS) } : {}),
            language: transcript.language,
            clear: transcript.clear,
            chars: transcript.text.length,
          },
          "Voice message transcribed",
        );
        if ([...transcript.text].length > MAX_TRANSCRIPT_CHARS) {
          // Not usable, like a note cut off below: given back, as the README says for notes not written down.
          await refund();
          return this.problem("too_long");
        }
        if (transcript.clear && transcript.text) said.push(transcript.text);
      } catch (err) {
        if (err instanceof TranscriptTooLongError) {
          await refund();
          return this.problem("too_long");
        }
        logger.warn(
          { err: describeError(err), channel: turn.channel },
          "Transcribing a voice message failed",
        );
        await refund();
        return this.problem("failed");
      }
    }
    const text = said.join("\n").trim();
    if (!text) return this.problem("unclear");
    return { ok: true, text };
  }
}
