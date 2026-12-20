import { describe, expect, it } from "vitest";
import { type TypedView, typewriter, wordsPerSecond } from "../../web/src/typewriter.ts";

/** Frames run by hand, 16 ms apart, so a test can step through the typing. */
function frames() {
  let queue: ((now: number) => void)[] = [];
  let now = 0;
  return {
    frame: (cb: (now: number) => void) => void queue.push(cb),
    step() {
      const due = queue;
      queue = [];
      now += 16;
      for (const cb of due) cb(now);
      return due.length > 0;
    },
    runAll(limit = 10_000) {
      let n = 0;
      while (this.step() && n < limit) n++;
      return n;
    },
  };
}

/** A page stand-in: words are the units; records every reveal. */
function view() {
  const v = {
    words: [] as string[],
    shown: 0,
    renders: 0,
    reveals: [] as { count: number; fade: boolean }[],
    text: () => v.words.slice(0, v.shown).join(""),
    render(text: string) {
      v.renders++;
      v.words = text.match(/\S+\s*|\s+/gu) ?? [];
      v.shown = 0;
      return v.words.length;
    },
    reveal(count: number, fade: boolean) {
      v.shown = count;
      v.reveals.push({ count, fade });
    },
  };
  return v satisfies TypedView;
}

const REPLY =
  "Oman is closed to new work visas for Bangladeshis. Don't pay an agent until the visa is checked, and keep every receipt.";

describe("typing a reply out", () => {
  it("goes at a steady 35 words a second, faster for a long reply so it never takes more than 3 seconds", () => {
    expect(wordsPerSecond(60)).toBe(35);
    expect(wordsPerSecond(300)).toBe(100);
  });

  it("lays the reply out once and shows it a word or two at a time, fading in, ending with all of it", async () => {
    const f = frames();
    const v = view();
    const t = typewriter(v, { frame: f.frame });
    t.update(REPLY);
    const done = t.finish();
    const count = f.runAll();
    await done;
    expect(v.renders).toBe(1);
    expect(v.text()).toBe(REPLY);
    expect(count).toBeGreaterThan(10); // about 21 words at 35 a second: over half a second, not a jump
    const steps = v.reveals.filter((r) => r.fade);
    expect(steps.length).toBeGreaterThan(10);
    for (const [i, r] of steps.entries())
      if (i > 0) expect(r.count - (steps[i - 1]?.count ?? 0)).toBeLessThanOrEqual(2);
  });

  it("keeps what was shown when more text arrives, and types on from there", async () => {
    const f = frames();
    const v = view();
    const t = typewriter(v, { frame: f.frame });
    t.update("First part.");
    f.runAll();
    expect(v.text()).toBe("First part.");
    t.update("First part. Second part.");
    expect(v.reveals.at(-1)).toEqual({ count: 2, fade: false });
    const done = t.finish();
    f.runAll();
    await done;
    expect(v.text()).toBe("First part. Second part.");
  });

  it("shows everything at once when told to (reduced motion, a hidden tab) or flushed", async () => {
    const v = view();
    const instant = typewriter(v, { instant: () => true, frame: () => undefined });
    instant.update("All at once.");
    await instant.finish();
    expect(v.text()).toBe("All at once.");
    expect(v.reveals.every((r) => !r.fade)).toBe(true);

    const f = frames();
    const w = view();
    const t = typewriter(w, { frame: f.frame });
    t.update(REPLY);
    f.step();
    t.flush();
    expect(w.text()).toBe(REPLY);
    await t.finish();
  });
});
