/**
 * What each check can do where, as a few lines for the AI (the start_check tool's description, src/ai/tools.ts), so it
 * knows before calling the tool which countries a check works for and how. The same modes as GET /api/v1/coverage.
 * Built once when the bot starts: it changes only with the sources switched on, and a tool description that changed
 * between answers would invalidate the cached prompt.
 */

/** Country names (English) by what the check does there. */
export interface CheckModes {
  /** The bot searches the official site itself. */
  automatic: string[];
  /** Only a person can search (a CAPTCHA or a login): the bot gives the page and steps, then reads their screenshot. */
  guided: string[];
  /** No official online check: the bot says what to do instead. */
  fallback: string[];
  /** Whether the bot reads the screenshot of a guided search (DOC_READING). */
  screenshots?: boolean;
}

const list = (names: string[]) => [...new Set(names)].sort((a, b) => a.localeCompare(b)).join(", ");

function lines(what: string, modes: CheckModes): string[] {
  return [
    modes.automatic.length
      ? `- ${what}, checked on the official site by the bot: ${list(modes.automatic)}.`
      : "",
    modes.guided.length
      ? `- ${what}, the check gives the official page and steps for the person to search themselves${modes.screenshots ? ", then checks their screenshot" : ""}: ${list(modes.guided)}.`
      : "",
    modes.fallback.length
      ? `- ${what}, no official online search; the check says what to do instead: ${list(modes.fallback)}.`
      : "",
  ].filter(Boolean);
}

/** The coverage note for the AI, or "" when neither check is on. */
export function coverageNote(checks: { company?: CheckModes; visa?: CheckModes }): string {
  const all = [
    ...(checks.visa ? lines("Visa or work permit", checks.visa) : []),
    ...(checks.company ? lines("Employer or company", checks.company) : []),
  ];
  if (all.length === 0) return "";
  return [
    "Where the check works now:",
    ...all,
    "Any other country: the check says at once that it can't check there and what to do instead.",
  ].join("\n");
}
