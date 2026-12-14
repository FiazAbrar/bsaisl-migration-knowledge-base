import { describe, expect, it } from "vitest";
import { verifyTurnstile } from "../../src/web/security.ts";

// A stand-in for Cloudflare's check service, answering with the given JSON.
function answering(body: unknown): typeof fetch {
  return (async () => new Response(JSON.stringify(body))) as unknown as typeof fetch;
}

describe("the bot check (Cloudflare Turnstile)", () => {
  it("passes a token Cloudflare accepts for our site", async () => {
    const ok = await verifyTurnstile(
      "s",
      "t",
      "1.2.3.4",
      "bot.example",
      answering({ success: true, hostname: "bot.example" }),
    );
    expect(ok).toBe(true);
  });

  it("fails a token Cloudflare refuses, or one made for another site", async () => {
    expect(
      await verifyTurnstile(
        "s",
        "t",
        "1.2.3.4",
        "bot.example",
        answering({ success: false, "error-codes": ["timeout-or-duplicate"] }),
      ),
    ).toBe(false);
    expect(
      await verifyTurnstile(
        "s",
        "t",
        "1.2.3.4",
        "bot.example",
        answering({ success: true, hostname: "other.example" }),
      ),
    ).toBe(false);
  });

  it("fails when Cloudflare can't be reached", async () => {
    const down = (async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    expect(await verifyTurnstile("s", "t", "1.2.3.4", "bot.example", down)).toBe(false);
  });
});
