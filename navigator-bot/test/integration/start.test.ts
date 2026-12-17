import { execFile } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BOT_ROOT, ConfigError, loadConfig, requireAiKey } from "../../src/config.ts";

describe("starting without an AI key", () => {
  it("stops the server at once, naming the missing setting", async () => {
    const run = await new Promise<{ code: unknown; output: string }>((resolve) => {
      execFile(
        process.execPath,
        [path.join(BOT_ROOT, "src", "main.ts")],
        { env: { PATH: process.env.PATH, PORT: "1" }, timeout: 20_000 },
        (err, stdout, stderr) => resolve({ code: err?.code, output: stdout + stderr }),
      );
    });
    expect(run.code).toBe(1);
    expect(run.output).toContain("OPENROUTER_API_KEY must be set");
    expect(run.output.trim().split("\n")).toHaveLength(1);
  }, 30_000);

  it("still reads the settings, for the commands that don't use the AI", () => {
    const settings = loadConfig({});
    expect(() => requireAiKey(settings)).toThrow(ConfigError);
    expect(requireAiKey(loadConfig({ OPENROUTER_API_KEY: "k" }))).toBe("k");
  });
});
