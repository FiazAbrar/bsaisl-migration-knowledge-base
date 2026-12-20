import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MessageHandler } from "../../src/channels/handler.ts";
import { KEEP_MAX_MS, keepTyping, TYPING_EVERY_MS } from "../../src/channels/typing.ts";
import type { Channel } from "../../src/memory/store.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const WA = TYPING_EVERY_MS.whatsapp ?? 0;
const TG = TYPING_EVERY_MS.telegram ?? 0;

describe("keepTyping", () => {
  it("sends the indicator again before each channel hides it (WhatsApp ~25 s, Telegram 5 s)", async () => {
    expect(WA).toBeLessThan(25_000);
    expect(TG).toBeLessThan(5_000);
    const send = vi.fn(async () => undefined);
    const keeper = keepTyping("whatsapp", send);
    expect(send).toHaveBeenCalledTimes(1); // at once
    await vi.advanceTimersByTimeAsync(WA * 3);
    expect(send).toHaveBeenCalledTimes(4);
    await keeper?.stop();
    await vi.advanceTimersByTimeAsync(WA * 3);
    expect(send).toHaveBeenCalledTimes(4);
  });

  it("has nothing to keep on the web, which shows its own steps", () => {
    const send = vi.fn(async () => undefined);
    expect(keepTyping("web", send)).toBeUndefined();
    expect(send).not.toHaveBeenCalled();
  });

  it("ignores a failed indicator and keeps trying", async () => {
    const send = vi.fn(async () => {
      throw new Error("Graph API down");
    });
    const keeper = keepTyping("telegram", send);
    await vi.advanceTimersByTimeAsync(TG * 2);
    expect(send).toHaveBeenCalledTimes(3);
    await expect(keeper?.stop()).resolves.toBeUndefined();
  });

  it("gives up after KEEP_MAX_MS if the reply never comes", async () => {
    const send = vi.fn(async () => undefined);
    keepTyping("whatsapp", send);
    await vi.advanceTimersByTimeAsync(KEEP_MAX_MS + WA * 5);
    const sent = send.mock.calls.length;
    expect(sent).toBeLessThanOrEqual(KEEP_MAX_MS / WA + 1);
    await vi.advanceTimersByTimeAsync(WA * 5);
    expect(send).toHaveBeenCalledTimes(sent);
  });

  it("waits for an indicator already on its way, so it can't land after the reply", async () => {
    let land: () => void = () => undefined;
    const send = vi.fn(() => new Promise<void>((resolve) => (land = resolve)));
    const keeper = keepTyping("whatsapp", send);
    let stopped = false;
    const stopping = keeper?.stop().then(() => (stopped = true));
    await Promise.resolve();
    expect(stopped).toBe(false);
    land();
    await stopping;
    expect(stopped).toBe(true);
  });
});

describe("MessageHandler keeps typing on until the reply", () => {
  /** A conversation that takes `ms` to answer. */
  function setup(channel: Channel, ms: number) {
    const log: string[] = [];
    const conversation = {
      handle: async () => {
        await new Promise((r) => setTimeout(r, ms));
        return { text: "The answer.", lang: "en" };
      },
      replyLang: () => "en",
    };
    const inbox = { receive: async () => true, done: async () => undefined };
    const handler = new MessageHandler({ conversation, inbox, userHashSecret: "s" } as never);
    const thread = {
      id: `${channel}:p:u`,
      post: vi.fn(async () => void log.push("reply")),
      startTyping: vi.fn(async () => void log.push("typing")),
    };
    const message = { id: "m1", text: "visa cost?", attachments: [], author: { userId: "u", isMe: false } };
    return { handler, thread, message, log };
  }

  it("on WhatsApp, a 45 s answer shows typing at the start, at 20 s and at 40 s, then the reply, then nothing", async () => {
    const { handler, thread, message, log } = setup("whatsapp", 45_000);
    const done = handler.onMessage(thread as never, message as never);
    await vi.advanceTimersByTimeAsync(45_000);
    await done;
    expect(log).toEqual(["typing", "typing", "typing", "reply"]);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(log).toHaveLength(4);
  });

  it("on Telegram, it is sent every 4 s", async () => {
    const { handler, thread, message, log } = setup("telegram", 13_000);
    const done = handler.onMessage(thread as never, message as never);
    await vi.advanceTimersByTimeAsync(13_000);
    await done;
    expect(log).toEqual(["typing", "typing", "typing", "typing", "reply"]);
  });

  it("not on the web", async () => {
    const { handler, thread, message } = setup("web", 30_000);
    const done = handler.onMessage(thread as never, message as never);
    await vi.advanceTimersByTimeAsync(30_000);
    await done;
    expect(thread.startTyping).not.toHaveBeenCalled();
  });

  it("not when replaying after a restart, when WhatsApp no longer knows the message", async () => {
    const { handler, thread, log } = setup("whatsapp", 30_000);
    const done = handler.answer(
      thread as never,
      { channel: "whatsapp", userKey: "u", kind: "text", text: "visa cost?" },
      "whatsapp:m1",
    );
    await vi.advanceTimersByTimeAsync(30_000);
    await done;
    expect(log).toEqual(["reply"]);
  });
});
