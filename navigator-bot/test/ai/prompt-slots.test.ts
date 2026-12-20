import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Not the prompt's wording (that is judged by reading the bot's answers): only the slots the code fills in, without
// which the bot silently loses its guides.
const prompt = readFileSync(new URL("../../prompts/system.md", import.meta.url), "utf8");

describe("the system prompt", () => {
  it("keeps every slot the code fills in", () => {
    for (const slot of [
      "{{TODAY}}",
      "{{COUNTRIES}}",
      "{{SHARED_GUIDES}}",
      "{{KB_BUILT_AT}}",
      "{{COUNTRY_SUMMARIES}}",
      "{{SHARED_CONTENTS}}",
      "{{COUNTRY_CONTENTS}}",
    ])
      expect(prompt).toContain(slot);
  });
});
