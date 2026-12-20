/**
 * Shows a reply word by word at a steady pace, the way chat apps show a streamed answer. The server sends each reply
 * only after its figures and sources are checked, so it usually arrives whole; this paces it on screen. The page lays
 * the whole reply out once and only reveals its words (each fading in), so nothing earlier moves or flips from
 * "**" to bold while it types. Text that really streams in is laid out again as it grows and typed on from there.
 */

/** Words a second: steady, and faster for a long reply so that typing it never takes more than `maxMs`. */
export function wordsPerSecond(words: number, maxMs = 3000, base = 35): number {
  return Math.max(base, (words * 1000) / maxMs);
}

/** What the typewriter drives: lays out text with every word hidden, and shows the first `count` words. */
export interface TypedView {
  /** Lays out the whole text, every word hidden; returns how many words (units) it has. */
  render(text: string): number;
  /** Shows units up to `count`; `fade` false shows them without the fade (re-laid text, a flush). */
  reveal(count: number, fade: boolean): void;
}

export interface Typewriter {
  /** The whole text received so far; typing carries on toward it. */
  update(text: string): void;
  /** Show everything received at once (a hidden tab, a tap, an error). */
  flush(): void;
  /** No more text will come; resolves once all of it is on screen. */
  finish(): Promise<void>;
}

export interface TypewriterOptions {
  /** Show text at once, without typing (reduced motion, a hidden tab). */
  instant?: () => boolean;
  /** Calls back on the next frame with a timestamp in ms; requestAnimationFrame in the page. */
  frame?: (cb: (now: number) => void) => void;
}

export function typewriter(view: TypedView, opts: TypewriterOptions = {}): Typewriter {
  const frame = opts.frame ?? ((cb) => requestAnimationFrame(cb));
  let text = "";
  let total = 0;
  let pos = 0; // words shown, with the fraction of the next one
  let rate = 0;
  let last = 0;
  let running = false;
  let ended = false;
  let resolveDone: () => void = () => undefined;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });

  const shown = () => Math.floor(pos);
  const settle = () => {
    if (ended && shown() >= total) resolveDone();
  };
  const showAll = () => {
    pos = total;
    view.reveal(total, false);
  };
  const tick = (now: number) => {
    if (opts.instant?.()) {
      running = false;
      showAll();
      settle();
      return;
    }
    // Real time between frames, so a slow phone still finishes on time; a long pause (a hidden tab shows all at once
    // anyway) isn't one jump.
    const ms = last ? Math.min(250, Math.max(0, now - last)) : 16;
    last = now;
    const before = shown();
    pos = Math.min(total, pos + (rate * ms) / 1000);
    if (shown() > before) view.reveal(shown(), true);
    if (shown() < total) frame(tick);
    else {
      running = false;
      last = 0;
      settle();
    }
  };

  return {
    update(next) {
      if (next === text) return;
      text = next;
      total = view.render(text);
      pos = Math.min(pos, total);
      rate = wordsPerSecond(total);
      if (opts.instant?.()) {
        showAll();
        return;
      }
      view.reveal(shown(), false); // what was shown before stays shown, without fading in again
      if (!running && shown() < total) {
        running = true;
        frame(tick);
      }
    },
    flush() {
      if (shown() < total) showAll();
      settle();
    },
    finish() {
      ended = true;
      settle();
      return done;
    },
  };
}
