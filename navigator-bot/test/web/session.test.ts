import { describe, expect, it } from "vitest";
import { MEMORY_SECONDS, newSessionCookie, rememberedId, sessionId } from "../../src/web/security.ts";

const DAY = 24 * 3600;

describe("web sessions", () => {
  it("needs a new bot check after a day, but keeps the same id for 30 days, so the bot remembers the visitor", () => {
    const start = 1_800_000_000;
    const first = newSessionCookie("secret", start);
    const sid = sessionId("secret", first, start + 60);
    expect(sid).toBeDefined();
    expect(sessionId("secret", first, start + DAY + 1)).toBeUndefined();

    // Back after 10 days: a new check keeps the id.
    const later = start + 10 * DAY;
    expect(rememberedId("secret", first, later)).toBe(sid);
    const renewed = newSessionCookie("secret", later, rememberedId("secret", first, later));
    expect(sessionId("secret", renewed, later + 60)).toBe(sid);

    // Gone 30 days: a new id, and nothing is remembered.
    expect(rememberedId("secret", first, start + MEMORY_SECONDS + 1)).toBeUndefined();
  });

  it("refuses a cookie signed with another secret or changed by hand", () => {
    const now = 1_800_000_000;
    const cookie = newSessionCookie("secret", now);
    expect(rememberedId("other", cookie, now)).toBeUndefined();
    const [sid, ts, sig] = cookie.split(".");
    expect(rememberedId("secret", `${sid}x.${ts}.${sig}`, now)).toBeUndefined();
  });
});
