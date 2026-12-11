import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { DUBAI_PROBE_URLS, probeOne, registerDubaiProbe } from "../../src/web/probe-dubai.ts";

describe("temporary Dubai Pulse probe", () => {
  it("reports status, title and licence links for a page", async () => {
    const fake: typeof fetch = async () =>
      new Response('<html><title>Dubai Pulse</title><a href="/data/ded_license_master-open">x</a></html>', {
        status: 200,
        headers: { "Content-Type": "text/html" },
      });
    const r = await probeOne("https://www.dubaipulse.gov.ae/", fake);
    expect(r).toMatchObject({
      ok: true,
      status: 200,
      title: "Dubai Pulse",
      licenceLinks: ["/data/ded_license_master-open"],
    });
  });

  it("reports a network failure instead of throwing", async () => {
    const fake: typeof fetch = async () => {
      throw new TypeError("fetch failed");
    };
    const r = await probeOne("https://www.dubaipulse.gov.ae/", fake);
    expect(r.ok).toBe(false);
    expect(r.error).toContain("fetch failed");
  });

  it("fetches only the fixed URLs, and caches the result", async () => {
    const seen: string[] = [];
    const fake: typeof fetch = async (input) => {
      seen.push(String(input));
      return new Response("ok");
    };
    const app = new Hono();
    registerDubaiProbe(app, fake);
    const first = await (await app.request("/debug/dubai-pulse?url=https://example.com")).json();
    await app.request("/debug/dubai-pulse");
    expect(seen).toEqual([...DUBAI_PROBE_URLS]);
    expect(first.results).toHaveLength(DUBAI_PROBE_URLS.length);
  });
});
