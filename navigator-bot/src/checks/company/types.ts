/**
 * The employer check's shared contract (verification/company/build-plan.md, section 4).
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
  /**
   * The number has 13 or more digits (Japan's corporate number), so it is the length of an NID or a bank card.
   * Set this to keep a valid one (check digit included) out of masking while the person is answering that
   * country's number question; without it such numbers are always masked.
   */
  long?: true;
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
  /**
   * The meaning of a register's own word the answer shows (status, town) when it is in a script the person
   * may not read: "قائمة" is shown as "قائمة (সক্রিয়)". Undefined for a word it doesn't know.
   */
  gloss?: (word: string, lang: Lang) => string | undefined;
  /** Registry status value → shared status. Anything not listed counts as "unknown" and is logged. */
  statusMap: Record<string, Status>;
  rateLimit: { perSecond: number };
  /** Most calls a day from this bot, kept below the register's own limit. */
  dailyBudget: number;
  /** Hosts this source may call; nothing else is allowed. */
  hosts: string[];
  /**
   * The intermediate certificate (PEM) a register's server fails to send, so its chain can be checked against
   * the usual trusted roots. Verification stays on; this adds the one missing link.
   */
  intermediateCa?: string;
  terms: Terms;
  /**
   * A company that must always be found: the daily live check. `notFromGitHub`: why the register can't be
   * searched from GitHub's servers (the daily run), which then skips it; the bot still logs every failed search.
   */
  healthCheck: { name?: string; number?: string; expectId: string; notFromGitHub?: string };
  enabled: boolean;
}

export interface RegistryRecord {
  name: string;
  formerNames?: string[];
  /**
   * The name spelled in Latin letters by a fixed table (Mongolia's Cyrillic names), so a name search typed in
   * Latin can be matched. Used only by name searches, never to judge a name given with a number.
   */
  latinName?: string;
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
  /**
   * A cookie jar for one search (name → value): sent with the request, and filled from the reply's
   * Set-Cookie. For search pages that need the session cookie from the page they served (Jordan).
   */
  cookies?: Map<string, string>;
}

export interface HttpLike {
  json<T>(sourceId: string, url: string, init?: HttpRequestOptions): Promise<T>;
  /** The reply as text (HTML search pages). */
  text(sourceId: string, url: string, init?: HttpRequestOptions): Promise<string>;
}

/** One company from a register downloaded whole as open data (Serbia, Mongolia). Company data only. */
export interface StoredRow {
  id: string;
  /** A second number for the same company (Mongolia's state registration number). */
  altId?: string;
  name: string;
  statusRaw: string;
  legalForm?: string;
  town?: string;
  address?: string;
  incorporatedOn?: string;
}

/** Where downloaded registers are kept and searched (Postgres in the bot: src/db/register-store.ts). */
export interface RegisterStore {
  /** Rows whose number or second number is `id`. */
  byNumber(sourceId: string, id: string): Promise<StoredRow[]>;
  /** Rows whose folded name (core/fold.ts searchKey) contains every word, at most `limit`, and how many in all. */
  byName(sourceId: string, words: string[], limit: number): Promise<{ rows: StoredRow[]; total: number }>;
  /** The load searches read now, or undefined if the register was never loaded. */
  loaded(sourceId: string): Promise<{ rowCount: number; loadedAt: Date; dataDate?: string } | undefined>;
  /**
   * Replaces the register with these rows; searches switch to them only once all are written. `dataDate` is
   * read after the last row (a file may state its cut-off date anywhere in it).
   */
  replace(
    sourceId: string,
    rows: AsyncIterable<StoredRow>,
    dataDate?: () => string | undefined,
  ): Promise<number>;
}

/** What a downloaded register's loader gets (src/checks/company/bulk.ts). */
export interface BulkContext {
  /** Streams a file from one of the source's hosts (https, no redirects, size-capped). */
  download(url: string, opts?: { ca?: string }): Promise<AsyncIterable<Uint8Array>>;
  /** The register's own cut-off date, when the file states one. */
  setDataDate(date: string): void;
}

export interface BulkLoader {
  /** Reload when the stored copy is older than this. */
  maxAgeDays: number;
  /** Reading the file and keeping these fields only (never people's names). */
  rows(ctx: BulkContext): AsyncIterable<StoredRow>;
}

export interface SourceContext {
  http: HttpLike;
  now: () => Date;
  /** Called for a registry status value the manifest doesn't map. */
  onUnmappedStatus: (sourceId: string, raw: string) => void;
  /** Downloaded registers (absent when the bot has no database, e.g. the command line without one). */
  store?: RegisterStore;
}

export interface SearchResult {
  records: RegistryRecord[];
  /** How many records the register has for the query, when it says (more than `records` = cut off). */
  total?: number;
}

export interface Source {
  manifest: SourceManifest;
  search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult>;
  /** Set for a register downloaded whole and searched locally (manifest.access "file"). */
  bulk?: BulkLoader;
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
