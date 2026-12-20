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
