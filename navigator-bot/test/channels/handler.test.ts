import { describe, expect, it } from "vitest";
import { isPlaceholder, toIncoming, webFiles } from "../../src/channels/handler.ts";

const msg = (text: string) => ({ text, attachments: [] });

describe("isPlaceholder", () => {
  it.each([
    "[Voice message]",
    "[Audio message]",
    "[Image]",
    "[Sticker]",
    "[Video]",
    "[Document: cv.pdf]",
    "[Location: Dhaka - Mirpur]",
  ])("treats %s as not typed by the person", (text) => expect(isPlaceholder(text)).toBe(true));
  it("keeps real text, including text in brackets", () => {
    expect(isPlaceholder("Saudi visa [urgent]")).toBe(false);
    expect(isPlaceholder("[visa cost?]")).toBe(false);
  });
});

describe("toIncoming", () => {
  it("turns a voice note or photo into 'other'", () => {
    expect(toIncoming("whatsapp", "u", [msg("[Voice message]")]).kind).toBe("other");
    expect(toIncoming("whatsapp", "u", [msg("")]).kind).toBe("other");
  });
  it("keeps a photo's caption as the question, and joins quick follow-ups", () => {
    expect(toIncoming("whatsapp", "u", [msg("[Image]"), msg("Is this visa real?")])).toMatchObject({
      kind: "text",
      text: "Is this visa real?",
    });
    expect(toIncoming("telegram", "u", [msg("Saudi"), msg("medical test")]).text).toBe("Saudi\nmedical test");
  });
});

describe("webFiles", () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
  const part = (url: string, extra: object = {}) => ({ type: "file", mediaType: "image/png", url, ...extra });

  it("reads a photo or PDF sent from the web page as a data URL, with the typed text as its caption", async () => {
    const raw = {
      parts: [
        { type: "text", text: "Is this visa real?" },
        part(`data:image/png;base64,${png.toString("base64")}`, { filename: "visa.png" }),
      ],
    };
    const incoming = toIncoming("web", "u", [{ text: "Is this visa real?", attachments: [], raw }]);
    expect(incoming).toMatchObject({
      kind: "file",
      text: "Is this visa real?",
      file: { mediaType: "image/png" },
    });
    expect(incoming.file && [...(await incoming.file.fetch())]).toEqual([...png]);
    // A photo alone, with no text, is still a file.
    expect(toIncoming("web", "u", [{ text: "", attachments: [], raw: { parts: [raw.parts[1]] } }]).kind).toBe(
      "file",
    );
  });

  it("ignores links, other parts and other channels", () => {
    expect(webFiles({ parts: [part("https://example.com/x.png"), { type: "text", text: "hi" }] })).toEqual(
      [],
    );
    expect(webFiles({ parts: [part("data:image/png,notbase64")] })).toEqual([]);
    expect(webFiles(null)).toEqual([]);
    const raw = { parts: [part(`data:image/png;base64,${png.toString("base64")}`)] };
    expect(toIncoming("whatsapp", "u", [{ text: "hi", attachments: [], raw }]).kind).toBe("text");
  });

  it("takes a voice recording from the web page as a voice note", async () => {
    const wav = Buffer.from("RIFF....WAVEfmt ");
    const raw = {
      parts: [
        { type: "file", mediaType: "audio/wav", url: `data:audio/wav;base64,${wav.toString("base64")}` },
      ],
    };
    const incoming = toIncoming("web", "u", [{ text: "", attachments: [], raw }]);
    expect(incoming.kind).toBe("voice");
    expect(incoming.audio?.[0]?.mediaType).toBe("audio/wav");
    expect(Buffer.from((await incoming.audio?.[0]?.fetch()) ?? [])).toEqual(wav);
  });
});
