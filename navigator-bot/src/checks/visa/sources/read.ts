/**
 * Helpers for visa sources that read an HTML reply. No HTML parser: the page is flattened to labelled text
 * and each source picks its few fields out. Anything that doesn't look like a result is refused ("couldn't
 * check"), never read as "not found". Images (the holder's photo) and the holder's name are never read.
 */
import { decodeEntities } from "../../company/sources/html.ts";

/**
 * The page as text lines: scripts, styles and images dropped, form values (`<input value="…">`) kept as text,
 * one line per block element or table cell.
 */
export function pageLines(html: string): string[] {
  const text = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<img\b[^>]*>/gi, " ")
    .replace(/<input\b[^>]*\bvalue\s*=\s*"([^"]*)"[^>]*>/gi, " $1 ")
    .replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d|\/dt|\/dd|\/label|\/th|\/td|\/span)\b[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  return decodeEntities(text)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/**
 * The value written after a label: on the same line ("Status: Active") or on the next line (a label cell
 * followed by its value cell). Undefined if the label isn't there or has no value.
 */
export function labelled(lines: readonly string[], label: RegExp): string | undefined {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] as string;
    const m = label.exec(line);
    if (!m) continue;
    const rest = line
      .slice(m.index + m[0].length)
      .replace(/^\s*[:：-]\s*/, "")
      .trim();
    if (rest) return rest.slice(0, 160);
    const next = lines[i + 1]?.replace(/^\s*[:：]\s*/, "").trim();
    if (next) return next.slice(0, 160);
  }
  return undefined;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/**
 * A date as YYYY-MM-DD: "2027-03-12", "12/03/2027", "12-03-2027", "12.03.2027" (day first, as in the
 * Maldives and Malaysia), "12 Mar 2027", "12-Mar-2027". Undefined if it isn't one of those.
 */
export function isoDate(text: string | undefined): string | undefined {
  if (!text) return undefined;
  const t = text.trim();
  const pad = (n: number) => String(n).padStart(2, "0");
  const ok = (y: number, m: number, d: number) =>
    y >= 1990 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${pad(m)}-${pad(d)}` : undefined;
  let m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t);
  if (m) return ok(Number(m[1]), Number(m[2]), Number(m[3]));
  m = /(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(t);
  if (m) return ok(Number(m[3]), Number(m[2]), Number(m[1]));
  m = /(\d{1,2})[\s-]([A-Za-z]{3})[A-Za-z]*[\s-,]+(\d{4})/.exec(t);
  if (m) {
    const month = MONTHS.indexOf((m[2] as string).toLowerCase()) + 1;
    return month ? ok(Number(m[3]), month, Number(m[1])) : undefined;
  }
  return undefined;
}

/** Text from a site, made safe to quote: no Markdown or line breaks, shortened. */
export function plain(text: string | undefined, max = 80): string | undefined {
  const t = (text ?? "")
    .replace(/[*_`#[\]<>|\\]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
  return t || undefined;
}
