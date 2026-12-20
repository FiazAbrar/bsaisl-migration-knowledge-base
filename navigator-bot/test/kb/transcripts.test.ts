import { describe, expect, it } from "vitest";
import { passageOf } from "../../src/kb/transcripts.ts";

const text = [
  "- video: https://www.youtube.com/watch?v=abcdefghijk",
  "- title: A driver in Kuwait",
  "- channel: Somebody",
  "- published: 20250301",
  "",
  "## Transcript",
  "",
  "[0:10] Hello.",
  "[1:30] I came on a driver visa.",
  "[2:40] The company paid KD 120.",
  "[4:45] Much later.",
].join("\n");

describe("passageOf", () => {
  it("gives the minute before a note's second and two after, with the video's header", () => {
    const p = passageOf(text, 120);
    expect(p.lines).toEqual(["[1:30] I came on a driver visa.", "[2:40] The company paid KD 120."]);
    expect(p.title).toBe("A driver in Kuwait");
    expect(p.published).toBe("2025-03-01");
  });
  it("starts at the top when a note has no second", () => {
    expect(passageOf(text, undefined).lines[0]).toBe("[0:10] Hello.");
  });
});
