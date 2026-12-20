/**
 * Lets the web page show a reply while the model is still writing it, one finished sentence at a time, and only
 * sentences that pass the same code checks as the whole reply: every number, link and ratio found in what the bot
 * read. The source line and the ids in square brackets are never shown. The checks that need the whole reply (the
 * second tries, the edit) still run at the end; if the finished reply doesn't carry on from what was shown, the web
 * handler replaces it (channels/handler.ts).
 */

export interface LiveGateOptions {
  /** Called with the reply so far, tidied, each time it grows. */
  emit: (text: string) => void;
  /** Whether the reply so far, as the model wrote it, may be shown. */
  passes: (raw: string) => boolean;
  /** The reply so far as people see it: the same tidying as the finished reply. */
  tidy: (raw: string) => string;
}

/** The source line under a factual answer; nothing from it on is shown live. */
const SOURCE_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)(?![\p{L}\p{M}])/mu;

/** A reply that is one Bangla sentence so far: withoutGarbledSympathy may still drop it once a second one comes. */
const ONE_SENTENCE = /^[^।\n]+।\s*$/u;

const count = (text: string, ch: string) => text.split(ch).length - 1;

/**
 * Whether the reply may be cut here: not inside bold, brackets or a quoted claim, which the tidying would change
 * once they close ("*Step one. Then*" becomes bold only when the second star comes).
 */
function canCutAt(text: string): boolean {
  const line = text.slice(text.lastIndexOf("\n") + 1);
  return (
    count(line, "*") % 2 === 0 &&
    count(text, "(") <= count(text, ")") &&
    count(text, "[") <= count(text, "]") &&
    count(text, "«") <= count(text, "»")
  );
}

/** The end of the last finished sentence after `from`: after a line break, or after "।", "?", "!" or "." and a space. */
export function lastCut(text: string, from = 0): number {
  for (let i = text.length - 1; i >= from; i--) {
    const ch = text[i] ?? "";
    const next = text[i + 1];
    const ends = ch === "\n" || ("।?!.".includes(ch) && next !== undefined && /\s/u.test(next));
    if (ends && canCutAt(text.slice(0, i + 1))) return i + 1;
  }
  return -1;
}

export class LiveGate {
  private readonly opts: LiveGateOptions;
  private raw = "";
  private cut = 0;
  private sent = "";
  private stopped = false;

  constructor(opts: LiveGateOptions) {
    this.opts = opts;
  }

  /** What has been shown. */
  get shown(): string {
    return this.sent;
  }

  /** Nothing more is shown: a sentence failed a check, or the model went on to another step. */
  stop(): void {
    this.stopped = true;
  }

  /**
   * The model starts a step. Text from a step that ended in tool calls isn't part of the reply: it is dropped if
   * none of it was shown; if some was, nothing more is, and the finished reply replaces it.
   */
  newStep(): void {
    if (this.sent) this.stopped = true;
    this.raw = "";
    this.cut = 0;
  }

  write(delta: string): void {
    if (this.stopped) return;
    this.raw += delta;
    const source = this.raw.search(SOURCE_LINE);
    const upTo = source >= 0 ? this.raw.slice(0, source) : this.raw;
    const at = lastCut(upTo, this.cut);
    if (at > this.cut) this.release(at);
    if (source >= 0) this.stopped = true;
  }

  private release(at: number): void {
    const raw = this.raw.slice(0, at);
    const text = this.opts.tidy(raw);
    // Wait for a second sentence before the first is shown.
    if (!this.sent && ONE_SENTENCE.test(text)) return;
    this.cut = at;
    if (!this.opts.passes(raw)) {
      this.stopped = true;
      return;
    }
    if (text.length <= this.sent.length) return;
    if (!text.startsWith(this.sent)) {
      this.stopped = true;
      return;
    }
    this.sent = text;
    this.opts.emit(text);
  }
}
