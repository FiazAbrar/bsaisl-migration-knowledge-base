/**
 * Human-in-the-loop register checks, for countries whose official company search only a person can use
 * (a CAPTCHA, a login, or terms that forbid programs: src/checks/company/access.ts).
 *
 * The bot never touches those CAPTCHAs. Instead:
 *   1. The person asks about an employer there ("check company", or by sending a job offer or contract).
 *   2. The bot gives the official page and steps, and opens an evidence session for that company.
 *   3. The person searches the official page in their own browser and sends a screenshot of the result.
 *   4. The bot reads it (src/checks/documents/reader.ts) and checks: the official website, the status, and that it is the
 *      same company as asked about (number, else name) (src/checks/documents/assess.ts).
 *
 * A session holds only company data (country, name, number), never anything about the person. In the chat
 * it is kept in the person's check state for 24 hours. Through the API it is a signed token the caller keeps
 * (no server storage, survives restarts): base64url(JSON) + "." + HMAC-SHA256.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { cleanName, jaroWinkler, matchName, sameScript } from "../company/core/match.ts";
import type { Lang } from "../company/types.ts";

export const EVIDENCE_TTL_MS = 24 * 3600_000;

/** The company a screenshot should show. */
export interface Expected {
  country: string;
  name?: string;
  number?: string;
}

/** The chat's saved session (in the person's check state, next to src/checks/chat/company-flow.ts). */
export interface EvidenceState extends Expected {
  step: "evidence";
  lang?: Lang;
  at: number;
}

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined;

function expectedOf(o: Record<string, unknown>): Expected | undefined {
  const country = str(o.country, 2);
  if (!country || !/^[a-z]{2}$/.test(country)) return undefined;
  const name = str(o.name, 160);
  const number = str(o.number, 40);
  return { country, ...(name ? { name } : {}), ...(number ? { number } : {}) };
}

/** The open session in a saved check state, if there is one and it hasn't expired. */
export function openEvidence(raw: unknown, now: number = Date.now()): Expected | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const s = raw as Record<string, unknown>;
  if (s.step !== "evidence" || typeof s.at !== "number" || now - s.at > EVIDENCE_TTL_MS) return undefined;
  return expectedOf(s);
}

export function evidenceState(expected: Expected, lang: Lang, now: number = Date.now()): EvidenceState {
  return { step: "evidence", ...expected, lang, at: now };
}

// ---------- API tokens ----------

/** A key for evidence tokens, derived from a server secret (so no new setting is needed). */
export function evidenceSecret(serverSecret: string): string {
  return createHmac("sha256", serverSecret).update("navigator/evidence-token/v1").digest("hex");
}

const b64 = (b: Buffer) => b.toString("base64url");
const sign = (secret: string, body: string) => createHmac("sha256", secret).update(body).digest();

export function issueToken(
  secret: string,
  expected: Expected,
  now: number = Date.now(),
): { token: string; expiresAt: string } {
  const exp = now + EVIDENCE_TTL_MS;
  const body = b64(Buffer.from(JSON.stringify({ v: 1, ...expected, exp })));
  return { token: `${body}.${b64(sign(secret, body))}`, expiresAt: new Date(exp).toISOString() };
}

export type TokenCheck = { ok: true; expected: Expected } | { ok: false; reason: "invalid" | "expired" };

export function readToken(secret: string, token: string, now: number = Date.now()): TokenCheck {
  const [body, mac, extra] = token.trim().split(".");
  if (!body || !mac || extra !== undefined || token.length > 2000) return { ok: false, reason: "invalid" };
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

// ---------- comparing the screenshot with what was asked ----------

export type Comparison =
  | { outcome: "same_number" | "same_name" }
  /** Same name, read across alphabets: the screenshot's name and its Latin spelling, for the person to see. */
  | { outcome: "same_name_read"; shown: string; read: string }
  | { outcome: "similar_name" | "different_name"; shown: string; asked: string }
  | { outcome: "different_number"; shown: string; asked: string }
  | { outcome: "not_comparable"; asked: string }
  | { outcome: "nothing_asked" | "nothing_shown" };

/** Registration numbers compared without spaces, dashes, dots or case ("1010-123 456" = "1010123456"). */
export const canonNumber = (n: string) => n.toUpperCase().replace(/[^0-9A-Z]/g, "");

/** Arabic company-form words as they come out in Latin letters ("Sharikat Almarai"): not part of the name. */
const READ_FORMS = new Set([
  "sharikat",
  "sharika",
  "sharikah",
  "sherkat",
  "muassasat",
  "muassasa",
  "muassasah",
  "mu",
  "assasat",
]);

/** A name as one string of letters, for names read across alphabets: "Al-Marai Co." and "Almarai" → "marai". */
export function readKey(name: string): string {
  return cleanName(name)
    .core.filter((w) => !READ_FORMS.has(w))
    .map((w) => (w.length > 4 ? w.replace(/^(al|el)/, "") : w))
    .join("");
}

/**
 * The name asked about against the Latin spelling the reader gave for a name shown in another script
 * (شركة المراعي → "Almarai Company"). Spellings vary ("Al Marai", "Almarai"), so the words are compared run
 * together, then letter by letter.
 */
function compareRead(asked: string, shownLocal: string, read: string): Comparison {
  const a = readKey(asked);
  const b = readKey(read);
  if (!a || !b) return { outcome: "not_comparable", asked };
  const band = matchName(asked, read).band;
  const close = jaroWinkler(a, b);
  const shown = `${shownLocal} (${read})`;
  if (a === b || band === "exact" || band === "strong" || close >= 0.92)
    return { outcome: "same_name_read", shown: shownLocal, read };
  if (band === "possible" || close >= 0.8) return { outcome: "similar_name", shown, asked };
  return { outcome: "different_name", shown, asked };
}

export function compareWithExpected(
  expected: Expected,
  shown: {
    name?: string | undefined;
    nameLocal?: string | undefined;
    nameLatin?: string | undefined;
    number?: string | undefined;
  },
): Comparison {
  const askedNumber = expected.number ? canonNumber(expected.number) : "";
  const shownNumber = shown.number ? canonNumber(shown.number) : "";
  if (!askedNumber && !expected.name) return { outcome: "nothing_asked" };
  if (!shownNumber && !shown.name && !shown.nameLocal) return { outcome: "nothing_shown" };

  // The number decides when both are known: names are spelled many ways, numbers aren't.
  if (askedNumber && shownNumber) {
    return askedNumber === shownNumber
      ? { outcome: "same_number" }
      : { outcome: "different_number", shown: shown.number ?? "", asked: expected.number ?? "" };
  }
  const asked = expected.name ?? expected.number ?? "";
  if (!expected.name) return { outcome: "not_comparable", asked };
  const candidate = [shown.name, shown.nameLocal].find((n) => n && sameScript(expected.name ?? "", n));
  if (!candidate) {
    // Only another alphabet is shown: compare with the reader's Latin spelling of it, if there is one.
    const local = shown.nameLocal || shown.name;
    if (local && shown.nameLatin && sameScript(expected.name, shown.nameLatin))
      return compareRead(expected.name, local, shown.nameLatin);
    return { outcome: "not_comparable", asked };
  }
  const band = matchName(expected.name, candidate).band;
  if (band === "exact" || band === "strong") return { outcome: "same_name" };
  if (band === "possible") return { outcome: "similar_name", shown: candidate, asked: expected.name };
  return { outcome: "different_name", shown: candidate, asked: expected.name };
}

/** What the person is told to do next, after the official page and steps. */
export const EVIDENCE_ASK: Record<Lang, string> = {
  en: "**When you have searched:** send me a screenshot of the result page, with the web address showing. I'll check the website, the status, and that it is the same company. (I'll remember this company for 24 hours.)",
  bn: "**খোঁজা শেষ হলে:** ফলাফলের পাতার একটি স্ক্রিনশট পাঠান, যেন ওয়েবসাইটের ঠিকানা দেখা যায়। আমি ওয়েবসাইট, অবস্থা (স্ট্যাটাস) আর কোম্পানিটি একই কি না, যাচাই করে দেব। (এই কোম্পানির তথ্য ২৪ ঘণ্টা মনে রাখব।)",
};
