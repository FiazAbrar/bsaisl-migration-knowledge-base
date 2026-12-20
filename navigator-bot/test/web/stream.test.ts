import { describe, expect, it } from "vitest";
import { readReply } from "../../web/src/stream.ts";

function body(lines: string[]): ReadableStream<Uint8Array> {
  const bytes = new TextEncoder().encode(lines.map((l) => `data: ${l}\n\n`).join(""));
  return new ReadableStream({
    start(c) {
      c.enqueue(bytes);
      c.close();
    },
  });
}

describe("reading the reply stream", () => {
  it("collects the text and hands over the server's data parts (the 👍/👎 flag)", async () => {
    const data: unknown[] = [];
    const text = await readReply(
      body([
        JSON.stringify({ type: "text-start", id: "a" }),
        JSON.stringify({ type: "text-delta", id: "a", delta: "উত্তর।" }),
        JSON.stringify({ type: "text-end", id: "a" }),
        JSON.stringify({ type: "data-plan", id: "m", data: { title: "rate" } }),
        "[DONE]",
      ]),
      () => undefined,
      (chunk) => data.push(chunk),
    );
    expect(text).toBe("উত্তর।");
    expect(data).toEqual([{ type: "data-plan", id: "m", data: { title: "rate" } }]);
  });

  it("drops what was shown when the server says the finished reply replaces it", async () => {
    const seen: string[] = [];
    const text = await readReply(
      body([
        JSON.stringify({ type: "text-delta", id: "a", delta: "প্রথম খসড়া।" }),
        JSON.stringify({ type: "data-plan", id: "m", data: { title: "replace" } }),
        JSON.stringify({ type: "text-delta", id: "a", delta: "ঠিক উত্তর।" }),
        "[DONE]",
      ]),
      (t) => seen.push(t),
    );
    expect(text).toBe("ঠিক উত্তর।");
    expect(seen).toEqual(["প্রথম খসড়া।", "ঠিক উত্তর।"]);
  });
});
