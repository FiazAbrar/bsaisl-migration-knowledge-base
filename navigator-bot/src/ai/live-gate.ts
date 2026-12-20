/**
 * Lets the web page show a reply while the model is still writing it, one finished sentence at a time, tidied as the
 * finished reply is: a phone number or web address that nothing read holds is taken out before its sentence is shown
 * (numbers.ts withoutUnconfirmed), so the finished reply carries on from what was shown. Amounts hold nothing back.
 * The source line and raw ids are never shown: a source mark becomes its number as the finished reply's does (cited.ts),
 * and a sentence isn't cut off from a mark written after its full stop. Only when the finished reply doesn't carry on (text
 * from a step that went on to call tools, a second try after a reply cut off at the length limit) does the web handler
 * replace what was shown (channels/handler.ts).
 */

export interface LiveGateOptions {
  /** Called with the reply so far, tidied, each time it grows. */
  emit: (text: string) => void;
  /** The reply so far as people see it: the same tidying and the same phone and link check as the finished reply. */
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
    count(text, "⟨") <= count(text, "⟩") &&
    count(text, "«") <= count(text, "»")
  );
}

/**
 * What may come after a sentence's full stop and still belong to it: a source mark, "⟨src …⟩", "⟨web …⟩", "[PN0123]". A
 * sentence is cut only once something else follows, so its mark is never left to the next.
 */
const MAYBE_MARK = /^[ \t]*(?:$|[⟨[(]|P(?:N\d*)?$|N(?:W\d*)?$|[a-z0-9-]+\/?$)/u;

/** Marks right after a full stop, up to here. */
const AFTER_STOP_MARKS = /[।?!.](?:\s*(?:⟨[^⟩\n]*⟩|\[[^\]\n]*\]|\([^)\n]*\)))+$/u;

/** The end of the last finished sentence after `from`: after a line break, or after "।", "?", "!" or "." and a space. */
export function lastCut(text: string, from = 0): number {
  for (let i = text.length - 1; i >= from; i--) {
    const ch = text[i] ?? "";
    const next = text[i + 1];
    const spaced = next !== undefined && /\s/u.test(next);
    // A full stop, or the end of a mark written after one.
    const stop =
      spaced && ("।?!.".includes(ch) || ("⟩])".includes(ch) && AFTER_STOP_MARKS.test(text.slice(0, i + 1))));
    // Not yet if what follows on the line may still be the sentence's mark.
    const ends = ch === "\n" || (stop && !MAYBE_MARK.test(text.slice(i + 1).split("\n")[0] ?? ""));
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

  /** Nothing more is shown: the reply is finished, or the model went on to another step. */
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
    if (text.length <= this.sent.length) return;
    if (!text.startsWith(this.sent)) {
      this.stopped = true;
      return;
    }
    this.sent = text;
    this.opts.emit(text);
  }
}
