import { readFileSync } from "node:fs";

/** A saved reply from a source (test/verify/fixtures/<source>/<name>.json). */
export function fixture(source: string, name: string): unknown {
  return JSON.parse(readFileSync(new URL(`./fixtures/${source}/${name}.json`, import.meta.url), "utf8"));
}

/** A valid SIREN (Luhn) that is not in the fixtures: the "number not in the register" case. */
export const UNKNOWN_SIREN = "732829320";

/**
 * A fake fetch for the French API, answering from saved replies by the `q` parameter.
 * `fail` makes every call fail like a network error.
 */
export function frenchFetch(opts: { fail?: boolean; calls?: string[] } = {}): typeof fetch {
  return async (input) => {
    const url = new URL(String(input));
    opts.calls?.push(url.toString());
    if (opts.fail) throw new TypeError("fetch failed");
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const name =
      q === "380129866"
        ? "number-380129866"
        : q === UNKNOWN_SIREN
          ? "number-none"
          : q === "orange"
            ? "name-orange"
            : q.startsWith("thomas cook")
              ? "name-thomas-cook-closed"
              : "name-none";
    return new Response(JSON.stringify(fixture("fr-rne", name)), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
}
