import { readFileSync } from "node:fs";
import { HttpClient } from "../../../src/checks/company/core/http.ts";
import { VisaService } from "../../../src/checks/visa/service.ts";
import { mvXpat } from "../../../src/checks/visa/sources/mv-xpat.ts";
import { myImms } from "../../../src/checks/visa/sources/my-imms.ts";
import type { VisaSource } from "../../../src/checks/visa/types.ts";

export const page = (name: string) =>
  readFileSync(new URL(`./fixtures/${name}.html`, import.meta.url), "utf8");

/** An application the made-up Malaysian result page lists as LULUS (approved). */
export const MY_APPROVED = "PLKS2026000123456";
/** One it lists as TOLAK (rejected). */
export const MY_REJECTED = "PLKS2026000999999";
export const MY_EMPLOYER = "202001054321";

/** The Maldives source as it will be once the Ministry agrees (its terms switched on). */
export const mvOn: VisaSource = {
  ...mvXpat,
  manifest: { ...mvXpat.manifest, terms: { ...mvXpat.manifest.terms, automationAllowed: true } },
};

/**
 * A fake network for both sites. Malaysia: the search page on GET; on POST, the made-up result table for the
 * two applications above, else the real "Tiada Rekod" page. Maldives: a found record for WP12345678 RAHIM.
 */
export function visaFetch(opts: { fail?: boolean; calls?: string[]; bodies?: string[] } = {}): typeof fetch {
  return async (input, init) => {
    const url = String(input);
    const body = typeof init?.body === "string" ? init.body : init?.body ? String(init.body) : "";
    opts.calls?.push(`${init?.method ?? "GET"} ${url}`);
    opts.bodies?.push(body);
    if (opts.fail) throw new TypeError("fetch failed");
    const html = (text: string) =>
      new Response(text, { status: 200, headers: { "Content-Type": "text/html" } });
    if (url.includes("imigresen-online.imi.gov.my")) {
      if ((init?.method ?? "GET") === "GET") return html(page("my-imms-page"));
      const params = new URLSearchParams(body);
      const app = params.get("madApplNo") ?? "";
      return html(
        [MY_APPROVED, MY_REJECTED].includes(app) ? page("my-imms-found") : page("my-imms-not-found"),
      );
    }
    if (url.includes("xpat.egov.mv")) {
      const params = new URLSearchParams(body);
      const found = params.get("workPermitNumber") === "WP12345678" && params.get("firstName") === "RAHIM";
      return html(found ? page("mv-xpat-found") : page("mv-xpat-not-found"));
    }
    return new Response("not here", { status: 404 });
  };
}

export function visaService(
  opts: {
    sources?: readonly VisaSource[];
    fail?: boolean;
    calls?: string[];
    bodies?: string[];
    now?: () => Date;
  } = {},
) {
  const sources = opts.sources ?? [myImms, mvOn];
  const http = new HttpClient(
    sources.map((s) => s.manifest),
    {
      userAgent: "test",
      fetchFn: visaFetch(opts),
      sleep: async () => undefined,
      maxQueueMs: Number.MAX_SAFE_INTEGER,
      ...(opts.now ? { now: () => (opts.now as () => Date)().getTime() } : {}),
    },
  );
  return new VisaService({ http, sources, ...(opts.now ? { now: opts.now } : {}) });
}
