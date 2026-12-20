/**
 * The visa check's shared contract (verification/visa/build-plan.md). It follows the employer check
 * (src/checks/company): every official visa or work-permit check a program may use is one source, with a manifest and
 * one search function; the core does the verdict and the wording, from fixed templates.
 *
 * Unlike the employer check, a visa check sends a person's own details (a permit number and a first name, an
 * application number) to the official site. They are sent only there, only for that one search, and are
 * never stored, cached or logged: the cache key is a hash, and the check log keeps only the country, source
 * and verdict.
 */
import type { HttpLike, Lang, Terms } from "../company/types.ts";

export type { Lang } from "../company/types.ts";

/**
 * The shared status list. `statusRaw` keeps the official site's own words.
 * - valid: issued, approved, active, printed;
 * - pending: received and being processed, deferred;
 * - problem: rejected, cancelled, revoked, not valid;
 * - unknown: shown, but not a word we know.
 */
export const VISA_STATUSES = ["valid", "pending", "problem", "unknown"] as const;
export type VisaStatus = (typeof VISA_STATUSES)[number];

/** One thing the person must give (a permit number, a first name). */
export interface FieldSpec {
  id: string;
  label: Record<Lang, string>;
  /** Where the person finds it ("on the work permit card, after WP"). */
  where: Record<Lang, string>;
  /** Finds it inside a message, so it can be kept out of personal-number masking at its question. */
  find?: RegExp;
  /** The value in canonical form, or undefined if it isn't valid. */
  normalise: (raw: string) => string | undefined;
}

export interface VisaSourceManifest {
  id: string;
  /** Bumped when the source's code or mapping changes; logged with each check. */
  version: string;
  /** Country id (ISO 3166-1 alpha-2, lower case), as in src/checks/company/catalog.ts. */
  country: string;
  /** What it checks. */
  document: "work_permit" | "visa_application";
  name: Record<Lang, string>;
  /** The page a person can open to check for themselves. */
  publicUrl: string;
  access: "http";
  /** Asked in this order. */
  fields: FieldSpec[];
  /** What the check covers and leaves out, quoted in the answer. */
  coverage: Record<Lang, string>;
  /** Official status words → shared status. Anything else is "unknown" and logged. */
  statusMap: Record<string, VisaStatus>;
  rateLimit: { perSecond: number };
  dailyBudget: number;
  /** Hosts this source may call; nothing else is allowed. */
  hosts: string[];
  intermediateCa?: string;
  terms: Terms;
  enabled: boolean;
}

/** What the official site showed. Only these fields are kept: never the holder's name, photo or passport. */
export interface VisaRecord {
  status: VisaStatus;
  statusRaw: string;
  /** The kind of pass or visa, as written ("Work Permit", "VP(TE)"). */
  documentType?: string;
  /** The employer's name, as written. */
  employer?: string;
  occupation?: string;
  /** YYYY-MM-DD, when shown. */
  validUntil?: string;
  sourceUrl: string;
  fetchedAt: string;
}

export interface VisaSearchResult {
  /** The official site found the permit or application. */
  found: boolean;
  record?: VisaRecord;
}

export interface VisaSourceContext {
  http: HttpLike;
  now: () => Date;
  onUnmappedStatus: (sourceId: string, raw: string) => void;
}

export interface VisaSource {
  manifest: VisaSourceManifest;
  /** `fields` are already normalised, keyed by FieldSpec.id. Throws when the site fails or changed. */
  search(fields: Record<string, string>, ctx: VisaSourceContext): Promise<VisaSearchResult>;
}

/**
 * - valid: found, and the official status is issued/approved/active (never "the job is real");
 * - red_flag: not found, rejected, cancelled, or expired;
 * - cannot_confirm: found but still being processed, or a status we can't read;
 * - cannot_check: the site didn't answer, or there is no check;
 * - needs_your_step: only a person can use the official check (a CAPTCHA, a login): guided steps.
 */
export type VisaVerdict = "valid" | "red_flag" | "cannot_confirm" | "cannot_check" | "needs_your_step";

export type VisaReason =
  | "valid"
  | "pending"
  | "problem"
  | "expired"
  | "status_unknown"
  | "not_found"
  | "invalid_input"
  | "source_unavailable"
  | "source_not_ready"
  | "manual_check"
  | "no_source";

export interface VisaCheckResult {
  version: 1;
  country: string;
  sourceId?: string;
  verdict: VisaVerdict;
  reason: VisaReason;
  record?: VisaRecord;
  error?: string;
  checkedAt: string;
}
