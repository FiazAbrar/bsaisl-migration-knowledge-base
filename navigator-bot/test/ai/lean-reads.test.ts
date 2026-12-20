import { describe, expect, it } from "vitest";
import { STICKY_ROUTE } from "../../src/ai/factory.ts";
import { sameStretch } from "../../src/ai/tools.ts";

describe("what an answer sends", () => {
  it("gives one stretch of a video once: a second cut sharing half its words is left out", () => {
    // Two notes from one video, 74 words apart: the cuts are nearly the same text (21 Dec 2026).
    expect(sameStretch({ from: 1, to: 1500 }, { from: 79, to: 1578 })).toBe(true);
    // Two notes from one video, far apart: different stretches, both kept.
    expect(sameStretch({ from: 4207, to: 5706 }, { from: 1, to: 1500 })).toBe(false);
    // A short video comes whole for both notes.
    expect(sameStretch({ from: 1, to: 600 }, { from: 1, to: 600 })).toBe(true);
  });

  it("routes every answer with one fixed key that names no person", () => {
    expect(STICKY_ROUTE).toBe("navigator-answers");
  });
});
