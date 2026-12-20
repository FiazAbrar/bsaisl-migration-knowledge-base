/**
 * The sites we trust: the Bangladesh government's own, the labour and immigration ministries of the main destinations,
 * and a few national newspapers. The model's own web search (web-search.ts) is told to prefer them (prompts/system.md)
 * but isn't held to them; here they decide which source chips carry the official tick (cited.ts).
 *
 * Until 21 Dec 2026 a second model searched only these sites for news at the start of each answer. The answering model
 * now searches the web itself whenever something may have changed, so that search was dropped: one mechanism.
 */

/** Official sites: what they say may be given as the rule, with who says it. */
export const OFFICIAL_SITES = [
  // Bangladesh: ministries, BMET, BOESL, the Welfare Board, embassies (mofa.gov.bd subdomains).
  "*.gov.bd",
  // Destination labour and immigration ministries, and the ILO.
  "hrsd.gov.sa",
  "mohre.gov.ae",
  "u.ae",
  "mol.gov.qa",
  "pam.gov.kw",
  "mol.gov.om",
  "mohr.gov.my",
  "imi.gov.my",
  "mom.gov.sg",
  "eps.go.kr",
  "isa.go.jp",
  "mol.gov.jo",
  "workinromania.gov.ro",
  "ilo.org",
] as const;

/** National newspapers: what they say is said as reported, with the paper and the date. */
export const NEWS_SITES = [
  "thedailystar.net",
  "prothomalo.com",
  "en.prothomalo.com",
  "tbsnews.net",
  "bdnews24.com",
  "dhakatribune.com",
  "newagebd.net",
  "bssnews.net",
] as const;

export const TRUSTED_SITES: readonly string[] = [...OFFICIAL_SITES, ...NEWS_SITES];

/** The host matches a site in the list ("*.gov.bd" takes any subdomain of gov.bd). */
export function siteKind(url: string): "official" | "news" | undefined {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return undefined;
  }
  const matches = (site: string) =>
    site.startsWith("*.") ? host.endsWith(site.slice(1)) : host === site || host.endsWith(`.${site}`);
  if (OFFICIAL_SITES.some(matches)) return "official";
  if (NEWS_SITES.some(matches)) return "news";
  return undefined;
}
