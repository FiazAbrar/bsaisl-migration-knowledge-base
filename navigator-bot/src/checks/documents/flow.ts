/**
 * The company check's screenshot step: while a company check waits for the screenshot of a register search
 * (src/checks/documents/evidence.ts), the file sent is read (src/checks/documents/reader.ts), checked against the company asked about
 * (src/checks/documents/assess.ts) and answered. Any other photo or PDF goes to the answering model with the person's message
 * (src/conversation/pipeline.ts). One screenshot counts as one employer check against the person's daily limit
 * (GUARD_CHECKS_PER_DAY), because it may search a register; one that couldn't be read is refunded.
 *
 * The file is fetched from the channel, sent to the model and dropped: it is never stored or logged. The
 * conversation keeps only a one-line note of what was read, so a follow-up question has context.
 */
import type { Lang } from "../../conversation/i18n.ts";
import type { Guard } from "../../guard/guard.ts";
import type { Channel } from "../../memory/store.ts";
import { describeError, logger } from "../../ops/logger.ts";
import type { CountryCatalogEntry } from "../company/catalog-types.ts";
import type { VerifyService } from "../company/service.ts";
import { assess, type DocAssessment } from "./assess.ts";
import type { Expected } from "./evidence.ts";
import type { DocReader, ReadableType } from "./reader.ts";

export interface IncomingFile {
  mediaType: ReadableType;
  /** Bytes, when the channel says (WhatsApp and Telegram usually do). */
  size?: number;
  /** Downloads the file from the channel. */
  fetch: () => Promise<Uint8Array>;
}

export interface DocTurn {
  channel: Channel;
  userKey: string;
  lang: Lang;
  file: IncomingFile;
  caption?: string;
  /** An open evidence session: the company the person was asked to search for themselves. */
  expected?: Expected;
  progress?: (text: string) => Promise<void>;
}

export interface DocFlowDeps {
  reader: DocReader;
  verifier: VerifyService;
  catalog: readonly CountryCatalogEntry[];
  guard: Guard;
  maxBytes: number;
}

export interface DocAnswer {
  text: string;
  /** A short line for the conversation history (no personal data). */
  note: string;
  assessment?: DocAssessment;
  /** The evidence session after this document: a new one to open, null to close the open one. */
  evidence?: Expected | null;
}

const T = {
  en: {
    reading: "Reading your document… this can take a few seconds.",
    tooBig: (mb: number) => `That file is too large. Please send a photo, screenshot or PDF under ${mb} MB.`,
    limit: "You have reached today's limit for document and employer checks. Please try again tomorrow.",
    failed:
      "Sorry, I couldn't read that file just now. Please try again in a few minutes, or type the company's name and number.",
    note: (kind: string, risk: string) => `[Sent a document: ${kind}; risk ${risk}]`,
  },
  bn: {
    reading: "আপনার কাগজটি পড়া হচ্ছে… কয়েক সেকেন্ড লাগতে পারে।",
    tooBig: (mb: number) => `ফাইলটি অনেক বড়। ${mb} MB-এর কম ছবি, স্ক্রিনশট বা PDF পাঠান।`,
    limit: "আজকের কাগজ ও কোম্পানি যাচাইয়ের সীমা শেষ। আগামীকাল আবার চেষ্টা করুন।",
    failed: "দুঃখিত, ফাইলটি এখন পড়া গেল না। কয়েক মিনিট পরে আবার পাঠান, অথবা কোম্পানির নাম ও নম্বর লিখে পাঠান।",
    note: (kind: string, risk: string) => `[একটি কাগজ পাঠিয়েছেন: ${kind}; ঝুঁকি ${risk}]`,
  },
} as const;

export class DocFlow {
  private readonly deps: DocFlowDeps;

  constructor(deps: DocFlowDeps) {
    this.deps = deps;
  }

  async handle(turn: DocTurn): Promise<DocAnswer> {
    const t = T[turn.lang];
    const { guard, maxBytes } = this.deps;
    const mb = Math.floor(maxBytes / (1024 * 1024));
    if (turn.file.size !== undefined && turn.file.size > maxBytes) return { text: t.tooBig(mb), note: "" };

    const decision = await guard.employerCheck(turn.channel, turn.userKey);
    if (!decision.ok) return { text: t.limit, note: "" };
    const refund = () => guard.refundEmployerCheck(turn.channel, turn.userKey).catch(() => undefined);

    if (turn.progress) await turn.progress(t.reading).catch(() => undefined);
    let data: Uint8Array;
    try {
      data = await turn.file.fetch();
    } catch (err) {
      logger.warn({ err: describeError(err), channel: turn.channel }, "Could not download a sent file");
      await refund();
      return { text: t.failed, note: "" };
    }
    if (data.byteLength > maxBytes) {
      await refund();
      return { text: t.tooBig(mb), note: "" };
    }

    try {
      const { reading, costUsd } = await this.deps.reader.read({
        data,
        mediaType: turn.file.mediaType,
        ...(turn.caption ? { caption: turn.caption } : {}),
      });
      if (costUsd) await guard.addCost(turn.channel, costUsd).catch(() => undefined);
      if (!reading.legible) await refund();
      const assessment = await assess(reading, {
        service: this.deps.verifier,
        catalog: this.deps.catalog,
        lang: turn.lang,
        ...(turn.expected ? { expected: turn.expected } : {}),
      });
      logger.info(
        {
          channel: turn.channel,
          kind: assessment.kind,
          risk: assessment.risk,
          country: assessment.country?.id,
          checks: assessment.checks.map((c) => `${c.id}:${c.outcome}`).join(","),
          ...(assessment.evidence ? { evidence: "opened" } : {}),
          ...(assessment.comparison ? { evidence: "answered", comparison: assessment.comparison } : {}),
        },
        "Document checked",
      );
      // A screenshot answers the open session; a document from a country only a person can search opens one.
      const evidence = assessment.evidence ?? (assessment.comparison ? null : undefined);
      return {
        text: assessment.message,
        note: t.note(assessment.kind, assessment.risk),
        assessment,
        ...(evidence !== undefined ? { evidence } : {}),
      };
    } catch (err) {
      logger.warn({ err: describeError(err), channel: turn.channel }, "Reading a document failed");
      await refund();
      return { text: t.failed, note: "" };
    }
  }
}
