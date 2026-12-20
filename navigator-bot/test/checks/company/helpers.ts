import { readFileSync } from "node:fs";

/** A saved reply from a source (test/checks/company/fixtures/<source>/<name>.json). */
export function fixture(source: string, name: string): unknown {
  return JSON.parse(readFileSync(new URL(`./fixtures/${source}/${name}.json`, import.meta.url), "utf8"));
}

/** A valid SIREN (Luhn) that is not in the fixtures: the "number not in the register" case. */
export const UNKNOWN_SIREN = "732829320";
/** A valid SIREN the register knows but shows no details for (a company that hid them). */
export const HIDDEN_SIREN = "100000009";

/**
 * A fake fetch for the French API, answering from saved replies by the `q` parameter.
 * `fail` makes every call fail like a network error. Queries under 3 characters get HTTP 400, as the
 * real API does ("3 caractères minimum").
 */
export function frenchFetch(opts: { fail?: boolean; calls?: string[] } = {}): typeof fetch {
  return async (input) => {
    const url = new URL(String(input));
    opts.calls?.push(url.toString());
    if (opts.fail) throw new TypeError("fetch failed");
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    if (q.length < 3) return new Response('{"erreur":"3 caractères minimum"}', { status: 400 });
    const name =
      q === "380129866"
        ? "number-380129866"
        : q === UNKNOWN_SIREN
          ? "number-none"
          : q === HIDDEN_SIREN
            ? "number-hidden"
            : q === "orange"
              ? "name-orange"
              : q === "thomas cook voyages"
                ? "name-thomas-cook-voyages"
                : q.startsWith("thomas cook")
                  ? "name-thomas-cook-closed"
                  : "name-none";
    return new Response(JSON.stringify(fixture("fr-rne", name)), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };
}
