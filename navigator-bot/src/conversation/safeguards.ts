/**
 * Checks on what people send, before it is stored or reaches the AI.
 * - Control characters are removed and line endings normalised.
 * - Numbers that look like a Bangladeshi mobile number, NID, passport or bank card are replaced, so they
 *   are never stored or sent on. The web page also warns before sending (web/src/personal.ts, same rules).
 */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export const PERSONAL_PATTERNS: readonly RegExp[] = [
  /(?:\+?880|\b0)1[3-9]\d{8}\b/g, // Bangladeshi mobile number
  /\b(?:\d{10}|\d{13}|\d{17})\b/g, // NID (10, 13 or 17 digits)
  /\b[A-Z]{1,2}\d{7,8}\b/gi, // passport number
  /\b\d(?:[ -]?\d){12,18}\b/g, // bank card number (13–19 digits, spaces or dashes between)
];

export const REMOVED = "[number removed]";

export function cleanText(text: string): string {
  return (
    text
      .replace(/\r\n?/g, "\n")
      // biome-ignore lint/suspicious/noControlCharactersInRegex: removing control characters is the point
      .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
      .trim()
  );
}

/** Characters as people count them (an emoji or a Bangla letter is one). */
export function charCount(text: string): number {
  return Array.from(text).length;
}

/** Bangla digits as ASCII digits; same length, so positions line up with the original text. */
function asciiDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}

/**
 * The text with personal numbers replaced, and whether anything was replaced.
 * `keep`: character ranges to leave alone. Only the employer check passes these, for a valid company
 * registration number while the person is answering "what is the company's number?"
 * (src/checks/chat/company-flow.ts); a personal-looking number lying inside one of them is kept.
 */
export function maskPersonal(
  text: string,
  keep: readonly [number, number][] = [],
): { text: string; masked: boolean } {
  const ascii = asciiDigits(text);
  const spans: [number, number][] = [];
  for (const pattern of PERSONAL_PATTERNS) {
    for (const m of ascii.matchAll(pattern)) {
      const span: [number, number] = [m.index, m.index + m[0].length];
      if (keep.some(([s, e]) => span[0] >= s && span[1] <= e)) continue;
      spans.push(span);
    }
  }
  if (spans.length === 0) return { text, masked: false };
  spans.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const span of spans) {
    const last = merged.at(-1);
    if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
    else merged.push([...span]);
  }
  let out = "";
  let at = 0;
  for (const [start, end] of merged) {
    out += text.slice(at, start) + REMOVED;
    at = end;
  }
  return { text: out + text.slice(at), masked: true };
}

/**
 * Parts of the bot's own fixed text that only look personal: the overseas help line (10 digits, like an NID), web
 * addresses ("…tm2lIdx=4306000000") and a sample number shown after "e.g."/"যেমন" ("যেমন 0100002344").
 */
const OWN_NUMBERS: readonly RegExp[] = [
  /\+?880[ -]?9610102030|\b09610102030\b/g,
  /https?:\/\/\S+/g,
  /(?:\be\.g\.|\bfor example|যেমন)\s*[A-Za-z0-9-]+/g,
];

/**
 * A bot reply as it is saved to the history: personal-looking numbers removed (a reply can repeat a number read from
 * a file or a register), but the bot's own help line, links and sample numbers kept, so the reply reads the same after
 * a reload and the AI still sees the help line later in the conversation.
 */
export function maskBotReply(text: string): string {
  const ascii = asciiDigits(text);
  const keep: [number, number][] = [];
  for (const pattern of OWN_NUMBERS)
    for (const m of ascii.matchAll(pattern)) keep.push([m.index, m.index + m[0].length]);
  return maskPersonal(text, keep).text;
}
