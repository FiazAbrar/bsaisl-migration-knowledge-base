/**
 * Guided visa checks: the person searches the official page themselves (a CAPTCHA or a login stops the bot)
 * and sends a screenshot of the result. The bot reads it with a vision model into a fixed shape and checks,
 * from fixed rules and templates:
 *   - the website: one of the country's official check pages, or another site (a fake look-alike);
 *   - the status: valid / being processed / not found, rejected, cancelled or expired;
 *   - the visa's purpose: a visit or tourist visa offered for a job is a red flag;
 *   - the expiry date: in the past is a red flag;
 *   - the same visa as asked about: the last 4 characters of its number, when the caller gave them.
 * A screenshot can be edited, and the answer says so. The bot never touches the CAPTCHA.
 *
 * Privacy: the model is told not to copy any name, passport number or full visa number; it returns only the
 * last 4 characters of the visa or application number. The image is never stored or logged. An evidence
 * session holds only the country, the check and those 4 characters.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { generateText, type LanguageModel, Output } from "ai";
import { z } from "zod";
import { HELP } from "./answer.ts";
import type { VisaCatalogEntry } from "./catalog-types.ts";
import { plain } from "./sources/read.ts";
import type { Lang, VisaVerdict } from "./types.ts";

export const VISA_EVIDENCE_TTL_MS = 24 * 3600_000;

// ---------------------------------------------------------------- reading

const text = (max: number) => z.string().max(max);

export const VisaReadingSchema = z.object({
  legible: z.boolean().describe("false if the image is too blurred, cut off or dark to read"),
  page: z
    .enum(["visa_check_result", "visa_document", "other"])
    .describe(
      "visa_check_result: a government website's visa, permit or application status result; visa_document: a visa, permit or e-visa itself (paper, sticker or PDF); other: anything else",
    ),
  websiteShown: text(200).describe(
    "A web address or domain visible in the image (address bar, header), else empty",
  ),
  statusText: text(80).describe("The status words exactly as shown, in their own language, else empty"),
  statusMeaning: z
    .enum(["valid", "processing", "not_found", "rejected", "cancelled", "expired", "unknown"])
    .describe(
      "valid for Valid, Valid To Use, Approved, Issued, Active, LULUS, CETAK, Ready To Print; processing for Under Process, Pending, Received, BARU, TANGGUH; not_found for Not Found, No Record, Tiada Rekod, Employee not found; rejected for Rejected, TOLAK; cancelled for Cancelled, BATAL, Revoked; expired for Expired; else unknown",
    ),
  visaType: text(80).describe(
    "The visa or permit type exactly as written (e.g. Work, Employment, Visit, Tourist, E-9)",
  ),
  purpose: z
    .enum(["work", "visit_or_tourist", "family", "student", "other", "unknown"])
    .describe("What the visa is for, from its type"),
  employer: text(160).describe(
    "The employer or sponsor company name as written, else empty (never a person's name)",
  ),
  occupation: text(120).describe("The occupation or job as written, else empty"),
  validUntil: text(20).describe(
    "Expiry date as a Gregorian YYYY-MM-DD. A Hijri date: convert only if sure, else leave empty",
  ),
  numberLast4: text(4).describe(
    "Only the LAST 4 characters of the visa, permit, IPA or application number shown, else empty. Never the full number",
  ),
});
export type VisaReading = z.infer<typeof VisaReadingSchema>;

const INSTRUCTIONS = `You read one image that a Bangladeshi migrant worker sent to a safety helpline after checking a visa on a government website: usually a screenshot of a visa, work permit or application status result, sometimes the visa itself.

Transcribe what is there into the fields. Rules:
- Copy status words, the visa type, the employer or sponsor company and the occupation exactly as shown. Never guess: leave a field empty ("") if you can't read it.
- websiteShown: only an address you can actually see in the image.
- Do not copy any person's name, passport number, date of birth, photo description, phone number or national ID.
- numberLast4: only the last 4 characters of the visa/permit/application number. Never the full number.
- Do not judge whether the visa is genuine. If the image is unreadable, set legible to false and leave the rest empty.`;

export interface VisaReader {
  read(input: {
    data: Uint8Array;
    mediaType: string;
    caption?: string;
  }): Promise<{ reading: VisaReading; costUsd: number }>;
}

export class AiVisaReader implements VisaReader {
  private readonly model: LanguageModel;
  private readonly timeoutMs: number;
  private readonly costOf: (meta: unknown) => number;

  constructor(opts: { model: LanguageModel; timeoutMs: number; costOf?: (meta: unknown) => number }) {
    this.model = opts.model;
    this.timeoutMs = opts.timeoutMs;
    this.costOf = opts.costOf ?? (() => 0);
  }

  async read(input: { data: Uint8Array; mediaType: string; caption?: string }) {
    const caption = input.caption?.trim()
      ? `The person wrote with it (context only, may be wrong): "${input.caption.trim().slice(0, 300)}"`
      : "No message came with it.";
    const result = await generateText({
      model: this.model,
      output: Output.object({ schema: VisaReadingSchema }),
      system: INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: [
            { type: "file", data: input.data, mediaType: input.mediaType },
            { type: "text", text: caption },
          ],
        },
      ],
      temperature: 0,
      maxOutputTokens: 800,
      maxRetries: 2,
      abortSignal: AbortSignal.timeout(this.timeoutMs),
    });
    return { reading: result.output, costUsd: this.costOf(result.providerMetadata) };
  }
}

// ---------------------------------------------------------------- evidence sessions

/** The visa a screenshot should show. */
export interface VisaExpected {
  country: string;
  /** The last 4 characters of the visa or application number, when the person or caller gave them. */
  last4?: string;
}

export interface VisaEvidenceState extends VisaExpected {
  step: "visa_evidence";
  lang?: Lang;
  at: number;
}

const last4Of = (v: unknown) =>
  typeof v === "string" && /^[0-9A-Za-z]{4}$/.test(v.trim()) ? v.trim().toUpperCase() : undefined;

function expectedOf(o: Record<string, unknown>): VisaExpected | undefined {
  const country = typeof o.country === "string" && /^[a-z]{2}$/.test(o.country) ? o.country : undefined;
  if (!country) return undefined;
  const last4 = last4Of(o.last4);
  return { country, ...(last4 ? { last4 } : {}) };
}

export function visaEvidenceState(
  expected: VisaExpected,
  lang: Lang,
  now: number = Date.now(),
): VisaEvidenceState {
  return { step: "visa_evidence", ...expected, lang, at: now };
}

/** The open visa session in a saved check state, if there is one and it hasn't expired. */
export function openVisaEvidence(raw: unknown, now: number = Date.now()): VisaExpected | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const s = raw as Record<string, unknown>;
  if (s.step !== "visa_evidence" || typeof s.at !== "number" || now - s.at > VISA_EVIDENCE_TTL_MS)
    return undefined;
  return expectedOf(s);
}

export function visaEvidenceSecret(serverSecret: string): string {
  return createHmac("sha256", serverSecret).update("navigator/visa-evidence-token/v1").digest("hex");
}

const sign = (secret: string, body: string) => createHmac("sha256", secret).update(body).digest();

export function issueVisaToken(secret: string, expected: VisaExpected, now: number = Date.now()) {
  const exp = now + VISA_EVIDENCE_TTL_MS;
  const body = Buffer.from(JSON.stringify({ v: 1, ...expected, exp })).toString("base64url");
  return {
    token: `${body}.${sign(secret, body).toString("base64url")}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function readVisaToken(
  secret: string,
  token: string,
  now: number = Date.now(),
): { ok: true; expected: VisaExpected } | { ok: false; reason: "invalid" | "expired" } {
  const [body, mac, extra] = token.trim().split(".");
  if (!body || !mac || extra !== undefined || token.length > 1000) return { ok: false, reason: "invalid" };
  const given = Buffer.from(mac, "base64url");
  const want = sign(secret, body);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return { ok: false, reason: "invalid" };
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Record<string, unknown>;
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (data.v !== 1 || typeof data.exp !== "number") return { ok: false, reason: "invalid" };
  if (now > data.exp) return { ok: false, reason: "expired" };
  const expected = expectedOf(data);
  return expected ? { ok: true, expected } : { ok: false, reason: "invalid" };
}

// ---------------------------------------------------------------- assessing

export type VisaCheckOutcome = "ok" | "warning" | "red_flag";

export interface VisaScreenshotCheck {
  id: "readable" | "official_site" | "status" | "purpose" | "expired" | "same_visa";
  outcome: VisaCheckOutcome;
  text: string;
}

export interface VisaScreenshotAssessment {
  version: 1;
  country?: { id: string; name: Record<Lang, string> };
  /** valid only when every check passed and the status is valid; never "genuine". */
  verdict: Exclude<VisaVerdict, "needs_your_step">;
  checks: VisaScreenshotCheck[];
  shown: { status?: string; visaType?: string; employer?: string; occupation?: string; validUntil?: string };
  message: string;
}

/** A web address's host without "www.". */
export function hostOf(address: string): string | undefined {
  const a = address.trim();
  if (!a) return undefined;
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(a) ? a : `https://${a}`);
    return url.hostname.toLowerCase().replace(/^www\./, "") || undefined;
  } catch {
    return undefined;
  }
}

/** The official hosts of a country's checks: their pages and extra hosts. */
export function officialHosts(entry: VisaCatalogEntry): string[] {
  const hosts = entry.checks.flatMap((c) => [...(c.url ? [hostOf(c.url)] : []), ...(c.hosts ?? [])]);
  return [...new Set(hosts.filter((h): h is string => Boolean(h)).map((h) => h.replace(/^www\./, "")))];
}

const isOfficial = (shown: string, official: readonly string[]) =>
  official.some((h) => shown === h || shown.endsWith(`.${h}`));

const T = {
  en: {
    unreadable: "I couldn't read the screenshot. Please send a clearer one, with the web address showing.",
    siteOk: (h: string) => `The page is the official one (${h}).`,
    siteWrong: (h: string, official: string) =>
      `The page is ${h}, not an official check (${official}). Look-alike sites show fake results.`,
    siteUnseen: (official: string) =>
      `I can't see the web address. Take the screenshot again with the address showing; the official page is ${official}.`,
    valid: (s: string) => `The status is valid${s ? ` ("${s}")` : ""}.`,
    processing: (s: string) =>
      `It is still being processed${s ? ` ("${s}")` : ""}: not decided yet. Don't fly before it is valid.`,
    notFound: (s: string) =>
      `The official check found nothing${s ? ` ("${s}")` : ""}. Check the typing once; if it is right, the visa isn't genuine.`,
    rejected: (s: string) => `The status says rejected or cancelled${s ? ` ("${s}")` : ""}.`,
    expiredStatus: (s: string) => `The status says expired${s ? ` ("${s}")` : ""}.`,
    statusUnknown: (s: string) =>
      `I can't tell what the status means${s ? ` ("${s}")` : ""}. Compare it with the good result in the steps.`,
    visit: (t: string) =>
      `This is a visit or tourist visa${t ? ` ("${t}")` : ""}. Working on it is illegal and ends in arrest and deportation.`,
    expired: (d: string) => `It expired on ${d}.`,
    same: "It is the same visa you asked about (the last 4 characters of the number match).",
    different: (shown: string, asked: string) =>
      `The number on the screenshot ends in ${shown}, not ${asked}: it is a different visa.`,
    numberUnseen: "I can't see the visa number, so I can't tell whether it is the same visa.",
    head: {
      valid: "**The screenshot shows a valid visa on the official check.**",
      red_flag: "**Warning: the screenshot shows a problem.**",
      cannot_confirm: "**I couldn't confirm the visa from this screenshot.**",
      cannot_check: "**I couldn't read this screenshot.**",
    } as Record<Exclude<VisaVerdict, "needs_your_step">, string>,
    shown: "Shown",
    editable:
      "A screenshot can be edited. Only trust a result you saw yourself, on the official page, on your own phone.",
    notProof:
      "This doesn't prove the job is real: match the employer, job and salary with your BMET permission letter and contract.",
    redNext: (help: string) =>
      `**Don't pay anyone and don't hand over your passport.** Contact BMET, the ${help}, or the Bangladesh embassy's labour wing.`,
  },
  bn: {
    unreadable: "স্ক্রিনশটটি পড়তে পারিনি। ওয়েবসাইটের ঠিকানা দেখা যায় এমন একটি পরিষ্কার স্ক্রিনশট পাঠান।",
    siteOk: (h: string) => `পেজটি সরকারি (${h})।`,
    siteWrong: (h: string, official: string) =>
      `পেজটি ${h}, সরকারি যাচাইয়ের পেজ নয় (${official})। দেখতে একই রকম সাইট ভুয়া ফল দেখায়।`,
    siteUnseen: (official: string) =>
      `ওয়েবসাইটের ঠিকানা দেখা যাচ্ছে না। ঠিকানা দেখা যায় এমনভাবে আবার স্ক্রিনশট নিন; সরকারি পেজটি হলো ${official}।`,
    valid: (s: string) => `অবস্থা বৈধ${s ? ` ("${s}")` : ""}।`,
    processing: (s: string) => `এখনো প্রক্রিয়া চলছে${s ? ` ("${s}")` : ""}: সিদ্ধান্ত হয়নি। বৈধ হওয়ার আগে যাবেন না।`,
    notFound: (s: string) =>
      `সরকারি যাচাইয়ে কিছুই পাওয়া যায়নি${s ? ` ("${s}")` : ""}। একবার বানান মিলিয়ে দেখুন; ঠিক থাকলে ভিসাটি আসল নয়।`,
    rejected: (s: string) => `অবস্থা প্রত্যাখ্যাত বা বাতিল${s ? ` ("${s}")` : ""}।`,
    expiredStatus: (s: string) => `অবস্থা মেয়াদোত্তীর্ণ${s ? ` ("${s}")` : ""}।`,
    statusUnknown: (s: string) =>
      `অবস্থার মানে বুঝতে পারছি না${s ? ` ("${s}")` : ""}। ধাপগুলোতে দেওয়া ঠিক ফলের সঙ্গে মিলিয়ে দেখুন।`,
    visit: (t: string) =>
      `এটি ভিজিট বা ট্যুরিস্ট ভিসা${t ? ` ("${t}")` : ""}। এতে কাজ করা অবৈধ, শেষ হয় গ্রেপ্তার ও দেশে ফেরত পাঠানোয়।`,
    expired: (d: string) => `এর মেয়াদ শেষ হয়েছে ${d} তারিখে।`,
    same: "এটি আপনি যে ভিসার কথা বলেছেন সেটিই (নম্বরের শেষ ৪টি অক্ষর মিলেছে)।",
    different: (shown: string, asked: string) => `স্ক্রিনশটের নম্বরের শেষে ${shown}, ${asked} নয়: এটি অন্য ভিসা।`,
    numberUnseen: "ভিসা নম্বর দেখা যাচ্ছে না, তাই একই ভিসা কি না বলতে পারছি না।",
    head: {
      valid: "**স্ক্রিনশটে সরকারি যাচাইয়ে বৈধ ভিসা দেখা যাচ্ছে।**",
      red_flag: "**সতর্কতা: স্ক্রিনশটে সমস্যা দেখা যাচ্ছে।**",
      cannot_confirm: "**এই স্ক্রিনশট থেকে ভিসা নিশ্চিত করতে পারিনি।**",
      cannot_check: "**এই স্ক্রিনশট পড়তে পারিনি।**",
    } as Record<Exclude<VisaVerdict, "needs_your_step">, string>,
    shown: "দেখা যাচ্ছে",
    editable: "স্ক্রিনশট বদলানো যায়। শুধু নিজের ফোনে, সরকারি পেজে নিজে যা দেখেছেন সেটিই বিশ্বাস করুন।",
    notProof: "এতে চাকরি সত্যি কি না প্রমাণ হয় না: বিএমইটি অনুমতিপত্র ও চুক্তির সঙ্গে নিয়োগকর্তা, কাজ ও বেতন মিলিয়ে নিন।",
    redNext: (help: string) =>
      `**কাউকে টাকা দেবেন না, পাসপোর্টও দেবেন না।** বিএমইটি, ${help}, অথবা বাংলাদেশ দূতাবাসের শ্রম উইংয়ে যোগাযোগ করুন।`,
  },
};

const ICON: Record<VisaCheckOutcome, string> = { ok: "✅", warning: "⚠️", red_flag: "🚩" };

export function assessVisaScreenshot(
  reading: VisaReading,
  opts: { entry?: VisaCatalogEntry; expected?: VisaExpected; lang: Lang; now?: () => Date },
): VisaScreenshotAssessment {
  const { entry, expected, lang } = opts;
  const t = T[lang];
  const today = (opts.now ?? (() => new Date()))().toISOString().slice(0, 10);
  const checks: VisaScreenshotCheck[] = [];
  const add = (id: VisaScreenshotCheck["id"], outcome: VisaCheckOutcome, text: string) =>
    checks.push({ id, outcome, text });
  const country = entry ? { id: entry.id, name: entry.name } : undefined;

  if (!reading.legible) {
    add("readable", "warning", t.unreadable);
    return {
      version: 1,
      ...(country ? { country } : {}),
      verdict: "cannot_check",
      checks,
      shown: {},
      message: `${t.head.cannot_check}\n\n${t.unreadable}`,
    };
  }

  const status = plain(reading.statusText, 60) ?? "";
  const visaType = plain(reading.visaType) ?? "";
  const shown = {
    ...(status ? { status } : {}),
    ...(visaType ? { visaType } : {}),
    ...(plain(reading.employer) ? { employer: plain(reading.employer) as string } : {}),
    ...(plain(reading.occupation) ? { occupation: plain(reading.occupation) as string } : {}),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(reading.validUntil) ? { validUntil: reading.validUntil } : {}),
  };

  // The website.
  const host = hostOf(reading.websiteShown);
  const official = entry ? officialHosts(entry) : [];
  const page = entry?.checks.find((c) => c.url)?.url ?? official[0] ?? "";
  if (host && official.length) {
    if (isOfficial(host, official)) add("official_site", "ok", t.siteOk(host));
    else add("official_site", "red_flag", t.siteWrong(host, page));
  } else if (reading.page === "visa_check_result" && page)
    add("official_site", "warning", t.siteUnseen(page));

  // The status.
  switch (reading.statusMeaning) {
    case "valid":
      add("status", "ok", t.valid(status));
      break;
    case "processing":
      add("status", "warning", t.processing(status));
      break;
    case "not_found":
      add("status", "red_flag", t.notFound(status));
      break;
    case "rejected":
    case "cancelled":
      add("status", "red_flag", t.rejected(status));
      break;
    case "expired":
      add("status", "red_flag", t.expiredStatus(status));
      break;
    default:
      if (reading.page === "visa_check_result") add("status", "warning", t.statusUnknown(status));
  }

  if (reading.purpose === "visit_or_tourist") add("purpose", "red_flag", t.visit(visaType));
  if (shown.validUntil && shown.validUntil < today) add("expired", "red_flag", t.expired(shown.validUntil));

  if (expected?.last4) {
    const got = reading.numberLast4.trim().toUpperCase();
    if (!got) add("same_visa", "warning", t.numberUnseen);
    else if (got === expected.last4) add("same_visa", "ok", t.same);
    else add("same_visa", "red_flag", t.different(got, expected.last4));
  }

  const red = checks.some((c) => c.outcome === "red_flag");
  const allOk = checks.length > 0 && checks.every((c) => c.outcome === "ok");
  const verdict: VisaScreenshotAssessment["verdict"] = red
    ? "red_flag"
    : allOk && reading.statusMeaning === "valid" && checks.some((c) => c.id === "official_site")
      ? "valid"
      : "cannot_confirm";

  const order: VisaCheckOutcome[] = ["red_flag", "warning", "ok"];
  const sorted = [...checks].sort((a, b) => order.indexOf(a.outcome) - order.indexOf(b.outcome));
  const shownLines = [
    shown.status,
    shown.visaType,
    shown.employer,
    shown.occupation,
    shown.validUntil,
  ].filter(Boolean);
  const parts = [t.head[verdict]];
  if (sorted.length) parts.push(sorted.map((c) => `${ICON[c.outcome]} ${c.text}`).join("\n"));
  if (shownLines.length) parts.push(`${t.shown}: ${shownLines.join(" · ")}`);
  if (verdict === "red_flag") parts.push(t.redNext(HELP[lang]));
  parts.push(t.editable, t.notProof);
  return { version: 1, ...(country ? { country } : {}), verdict, checks, shown, message: parts.join("\n\n") };
}

/** What the person is told to do after the guided steps. */
export const VISA_EVIDENCE_ASK: Record<Lang, string> = {
  en: "**When you have checked:** send me a screenshot of the result page, with the web address showing. I'll check the website, the status, the visa type and the expiry date. (I'll remember this for 24 hours; send **cancel** to stop.)",
  bn: "**যাচাই শেষ হলে:** ফলাফলের পাতার একটি স্ক্রিনশট পাঠান, যেন ওয়েবসাইটের ঠিকানা দেখা যায়। আমি ওয়েবসাইট, অবস্থা, ভিসার ধরন ও মেয়াদ যাচাই করে দেব। (২৪ ঘণ্টা মনে রাখব; থামাতে **বাতিল** লিখুন।)",
};
