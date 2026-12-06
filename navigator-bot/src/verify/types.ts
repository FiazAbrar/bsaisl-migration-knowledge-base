/**
 * The employer check's shared contract (company-verification/build-plan.md, section 4).
 * Every source (a business register or a labour-ministry list) declares a manifest and one search function,
 * and returns records in the same shape; the core does matching, limits, verdicts and wording.
 * This folder never imports the rest of the bot, so it can move to its own service later.
 */

/** The shared status list. `statusRaw` on each record keeps the registry's own words. */
export const STATUSES = ["active", "distressed", "closed", "unknown"] as const;
export type Status = (typeof STATUSES)[number];

/** How well a record matches what the person typed. */
export type Band = "exact" | "strong" | "possible" | "none";

export type Lang = "en" | "bn";

/** What the person gave us. At least one of number or name. */
export interface CheckRequest {
  /** A source country id, e.g. "fr" (see sources.ts). */
  country: string;
  number?: string;
  /** The name in Latin letters. */
  nameLatin?: string;
  /** The name in the country's own script (Japanese, Arabic, Greek…), when the source searches in it. */
  nameLocal?: string;
}

export interface NumberFormat {
  /** Shown to the person, e.g. "SIREN (9 digits)". */
  label: Record<Lang, string>;
  /** Finds the number inside a message (also keeps it from being masked as a personal number). */
  find: RegExp;
  /** The number in its canonical form, or undefined if it isn't valid (wrong length or check digit). */
  normalise: (raw: string) => string | undefined;
}

export interface Terms {
  url: string;
  licence: string;
  /** Date someone read the terms (YYYY-MM-DD); a source without it stays off. */
  reviewedOn: string | undefined;
  automationAllowed: boolean;
  note?: string;
}

export interface SourceManifest {
  id: string;
  /** Bumped when the source's code or mapping changes; logged with each check. */
  version: string;
  /** Country id (ISO 3166-1 alpha-2, lower case; a subdivision as "us_de"). */
  country: string;
  kind: "registry" | "labour-list";
  name: Record<Lang, string>;
  /** The page a person can open to check for themselves. */
  publicUrl: string;
  access: "api" | "http" | "file" | "browser";
  needsKey: boolean;
  searchBy: { number: boolean; name: boolean };
  numberFormats: NumberFormat[];
  scripts: ("latin" | "local")[];
  /** What the register covers and leaves out, quoted when a name isn't found. */
  coverage: Record<Lang, string>;
  /**
   * Set when a number missing from this source isn't proof the company doesn't exist (the data lags, or
   * only the exact printed form is found): a miss by number is then "couldn't confirm", with this reason,
   * never a red flag.
   */
  weakNumberMiss?: Record<Lang, string>;
  /** Shown with every "found and active" from this source, when its status is coarse. */
  foundCaveat?: Record<Lang, string>;
  /** Registry status value → shared status. Anything not listed counts as "unknown" and is logged. */
  statusMap: Record<string, Status>;
  rateLimit: { perSecond: number };
  /** Most calls a day from this bot, kept below the register's own limit. */
  dailyBudget: number;
  /** Hosts this source may call; nothing else is allowed. */
  hosts: string[];
  terms: Terms;
  /** A company that must always be found: the daily live check. */
  healthCheck: { name?: string; number?: string; expectId: string };
  enabled: boolean;
}

export interface RegistryRecord {
  name: string;
  formerNames?: string[];
  /** The registration number, canonical form. */
  id: string;
  legalForm?: string;
  status: Status;
  statusRaw: string;
  address?: string;
  town?: string;
  incorporatedOn?: string;
  /** Source-specific facts (e.g. a sponsor rating). */
  extra?: Record<string, string>;
  /** A link a person can open for this record. */
  sourceUrl: string;
  fetchedAt: string;
}

export interface SearchQuery {
  number?: string;
  name?: string;
}

export interface HttpRequestOptions {
  method?: string;
  /** Sent as JSON. */
  body?: unknown;
  /** Sent as an HTML form, as a search page's own form does. */
  form?: Record<string, string>;
  /** Extra headers, e.g. a register's API key. */
  headers?: Record<string, string>;
}

export interface HttpLike {
  json<T>(sourceId: string, url: string, init?: HttpRequestOptions): Promise<T>;
  /** The reply as text (HTML search pages). */
  text(sourceId: string, url: string, init?: HttpRequestOptions): Promise<string>;
}

export interface SourceContext {
  http: HttpLike;
  now: () => Date;
  /** Called for a registry status value the manifest doesn't map. */
  onUnmappedStatus: (sourceId: string, raw: string) => void;
}

export interface SearchResult {
  records: RegistryRecord[];
  /** How many records the register has for the query, when it says (more than `records` = cut off). */
  total?: number;
}

export interface Source {
  manifest: SourceManifest;
  search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult>;
}

export interface Candidate {
  record: RegistryRecord;
  band: Band;
  score: number;
  reasons: MatchReason[];
}

export type MatchReason =
  | "number_matches"
  | "same_name"
  | "close_spelling"
  | "all_words_found"
  | "some_words_found"
  | "legal_form_differs";

export type SourceOutcome =
  | "match"
  | "possible"
  | "none_by_number"
  | "none_by_number_weak"
  | "none_by_name"
  | "unavailable";

export interface SourceResult {
  sourceId: string;
  searchedBy: "number" | "name";
  outcome: SourceOutcome;
  candidates: Candidate[];
  /** For a name match found by number: how well the name the person typed fits. */
  nameCheck?: Band;
  /** The register had more results than were read (a name search on a common name). */
  truncated?: boolean;
  error?: string;
}

export type Verdict = "found_active" | "red_flag" | "cannot_confirm" | "cannot_check";

export type VerdictReason =
  | "active"
  | "closed"
  | "distressed"
  | "status_unknown"
  | "number_not_found"
  | "number_not_found_weak"
  | "number_name_mismatch"
  | "name_differs"
  | "similar_name"
  | "name_not_found"
  | "several_candidates"
  | "close_name_only"
  | "source_unavailable"
  | "no_source";

export interface CheckResult {
  version: 1;
  request: CheckRequest;
  verdict: Verdict;
  reason: VerdictReason;
  /** The candidate the verdict is about, when there is one. */
  chosen?: Candidate;
  sources: SourceResult[];
  checkedAt: string;
}
