/**
 * Keeps "typing…" on screen while the bot works on a reply. Each channel hides the indicator on its own: WhatsApp after
 * about 25 s, Telegram after 5 s, and both as soon as the bot sends a message. An answer takes 13 to 16 s and a check
 * up to 30 s, so one indicator at the start leaves the person looking at nothing and thinking the bot has stopped.
 * It is sent again before it runs out, until the reply goes, a "checking…" message included (the next one shows
 * typing again), and never for longer than KEEP_MAX_MS.
 */
import type { Channel } from "../memory/store.ts";

/** How often to send it again: a little before each channel hides it. The web page shows its own steps. */
export const TYPING_EVERY_MS: Partial<Record<Channel, number>> = {
  whatsapp: 20_000,
  telegram: 4_000,
};

/** A reply that takes longer than this has hung; the indicator stops even if the reply never comes. */
export const KEEP_MAX_MS = 180_000;

export class TypingKeeper {
  private timer: ReturnType<typeof setInterval> | undefined;
  private inFlight: Promise<unknown> = Promise.resolve();
  private readonly startedAt = Date.now();
  private readonly send: () => Promise<unknown>;

  /** `send` shows the indicator once (thread.startTyping); a failure is ignored, as a missing indicator harms no one. */
  constructor(send: () => Promise<unknown>, everyMs: number) {
    this.send = send;
    this.tick();
    this.timer = setInterval(() => {
      if (Date.now() - this.startedAt >= KEEP_MAX_MS) void this.stop();
      else this.tick();
    }, everyMs);
    this.timer.unref?.();
  }

  private tick(): void {
    this.inFlight = this.send().catch(() => undefined);
  }

  /**
   * No more indicators. Waits for one already on its way, so it can't land after the reply and show "typing…" again
   * under an answer that has already come.
   */
  async stop(): Promise<void> {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    await this.inFlight;
  }
}

/** A keeper for this channel, or nothing where the channel has no indicator to keep (the web). */
export function keepTyping(channel: Channel, send: () => Promise<unknown>): TypingKeeper | undefined {
  const every = TYPING_EVERY_MS[channel];
  return every ? new TypingKeeper(send, every) : undefined;
}
