/**
 * Any destination a person may name, whether or not a check covers it: every country in the employer check's
 * catalogue, the visa check's, and the web page's country buttons. A check uses it to tell "a country we
 * can't check" (say so at once, and what to do instead) from a typo or no country at all (ask again).
 */
import { DISPLAY } from "../../kb/countries.ts";
import { CATALOG } from "../company/catalog.ts";
import { VISA_CATALOG } from "../visa/catalog.ts";

export interface NamedCountry {
  /** The guide id or catalogue id, for the logs. */
  id: string;
  name: { en: string; bn: string };
}

interface Known extends NamedCountry {
  aliases: string[];
}

const fold = (s: string) => s.normalize("NFC").toLowerCase().trim();
const BANGLA = /[ঀ-৿]/;

function known(): Known[] {
  const byName = new Map<string, Known>();
  const add = (id: string, name: { en: string; bn: string }, aliases: readonly string[]) => {
    const key = fold(name.en);
    const entry = byName.get(key) ?? { id, name, aliases: [] };
    entry.aliases.push(...[name.en, name.bn, ...aliases].map(fold).filter(Boolean));
    byName.set(key, entry);
  };
  for (const e of CATALOG) add(e.id, e.name, e.aliases);
  for (const e of VISA_CATALOG) add(e.id, e.name, e.aliases);
  // The buttons say "UAE"; the catalogues call it the United Arab Emirates and already know "uae".
  for (const [id, en, bn] of DISPLAY) if (en !== "UAE") add(id, { en, bn }, []);
  return [...byName.values()];
}

let KNOWN: Known[] | undefined;

/** Whether `alias` is in `text` as a word (Latin) or anywhere (Bangla, which joins endings to the name). */
export function mentions(text: string, alias: string): boolean {
  const t = fold(text);
  const a = fold(alias);
  if (!a) return false;
  if (BANGLA.test(a)) return t.includes(a);
  return new RegExp(`(^|[^\\p{L}])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\p{L}]|$)`, "u").test(t);
}

/** The destination named in `text`, the longest name first ("South Korea" before "Korea"), or undefined. */
export function namedCountry(text: string): NamedCountry | undefined {
  KNOWN ??= known();
  let best: { entry: Known; length: number } | undefined;
  for (const entry of KNOWN)
    for (const alias of entry.aliases)
      if (alias.length > (best?.length ?? 0) && mentions(text, alias)) best = { entry, length: alias.length };
  return best ? { id: best.entry.id, name: best.entry.name } : undefined;
}
