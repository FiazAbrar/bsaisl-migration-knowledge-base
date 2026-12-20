/**
 * What a phone should open with a tap in a reply: phone numbers (to call), email addresses (to write) and web
 * addresses written without "https://", as the guides give them ("evisa.rop.gov.om/en/track-your-application").
 * Links with "https://" are handled by the page itself.
 */

/** International numbers ("+880 9610102030"), Bangladesh mobiles ("01712345678") and the two hotlines. */
const PHONE = String.raw`\+\d[\d -]{6,16}\d|(?<!\d)01[3-9]\d{8}(?!\d)|(?<![\d,.])(?:16135|16699)(?![\d,.])`;
const EMAIL = String.raw`[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+`;
/** A web address without "https://": ends in a country or common domain, with an optional path. */
const SITE = String.raw`(?<![\w@./-])(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|gov|edu|info|int|bd|om|sa|my|qa|ae|kw|bh|sg|jo|mv|bn|it|de|kr|jp|uk)(?![\w-])(?:\/[^\s<>"'\u0060)]*)?`;

/** The pattern, to put inside the page's own token pattern. */
export const LINK_SOURCE = `${EMAIL}|${PHONE}|${SITE}`;

export interface Link {
  href: string;
  /** The text shown as the link; anything after it (a full stop ending the sentence) stays plain. */
  text: string;
  rest: string;
}

/** The link for one matched token, or null if it is none of the three. */
export function linkFor(token: string): Link | null {
  const text = token.replace(/[.,;:!?)\]]+$/u, "");
  const rest = token.slice(text.length);
  if (new RegExp(`^(?:${EMAIL})$`, "u").test(text)) return { href: `mailto:${text}`, text, rest };
  if (new RegExp(`^(?:${PHONE})$`, "u").test(text))
    return { href: `tel:${text.replace(/[^\d+]/gu, "")}`, text, rest };
  if (new RegExp(`^(?:${SITE})$`, "u").test(text)) return { href: `https://${text}`, text, rest };
  return null;
}

/**
 * A news source under a reply, written "[The Daily Star, 13 December 2026](https://… "what it says")": shown as the
 * name, opening the page (src/ai/news-line.ts). Only https; the title is optional.
 */
export const NAMED_LINK_SOURCE = String.raw`\[[^\]\n]+\]\(https:\/\/[^\s)]+(?: "[^"\n]*")?\)`;
const NAMED_LINK = /^\[([^\]\n]+)\]\((https:\/\/[^\s)]+)(?: "([^"\n]*)")?\)$/u;

export interface Source {
  /** "The Daily Star, 13 December 2026". */
  text: string;
  href: string;
  /** What the article says, in a line. */
  title?: string;
}

/** The name, address and title of a "[name](address "title")" token, or null. */
export function namedLink(token: string): Source | null {
  const m = NAMED_LINK.exec(token);
  if (!m?.[1] || !m[2]) return null;
  return { text: m[1], href: m[2], ...(m[3] ? { title: m[3] } : {}) };
}

/** A line of the list under a reply: "[1] [name](address "title")". */
const FOOTNOTE = /^\[(\d)\] (\[[^\]\n]+\]\(https:\/\/[^\s)]+(?: "[^"\n]*")?\))\s*$/u;

/** Whether a line is one of the sources listed under a reply. */
export const isFootnote = (line: string) => FOOTNOTE.test(line);

/** The sources listed under a reply, by number, so "[1]" in the text can show and open its page, as on Wikipedia. */
export function footnotes(text: string): Map<string, Source> {
  const out = new Map<string, Source>();
  for (const line of text.split("\n")) {
    const m = FOOTNOTE.exec(line);
    const source = m?.[2] ? namedLink(m[2]) : null;
    if (m?.[1] && source) out.set(m[1], source);
  }
  return out;
}

/** The reply without the list of sources and its heading ("📰 …"), for a page that shows them in chips. */
export function withoutSourceList(text: string): string {
  return text
    .split("\n")
    .filter((line) => !FOOTNOTE.test(line) && !/^\s*📰/u.test(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** The reply as text to copy or share: each named link as "name: address", so the address isn't lost. */
export function plainReply(text: string): string {
  return text
    .replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)(?: "[^"\n]*")?\)/gu, "$1: $2")
    .replace(/\*\*([^*\n]+?)\*\*/gu, "$1")
    .replace(/(?<![*\w])\*([^*\n]+?)\*(?![*\w])/gu, "$1");
}
