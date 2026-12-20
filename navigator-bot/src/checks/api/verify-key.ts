/**
 * Makes a new key for the employer-check API:
 *
 *   npm run verify:key -- <caller name>
 *
 * Prints the key (give it to the caller once, privately) and the line to add to VERIFY_API_KEYS on the
 * host. Only the hash is stored there, so a leaked settings page doesn't leak working keys.
 */
/* biome-ignore-all lint/suspicious/noConsole: a command-line tool prints to the console */
import { randomBytes } from "node:crypto";
import { hashKey } from "./company-api.ts";

const name = (process.argv[2] ?? "").trim();
if (!/^[a-z0-9-]{2,30}$/.test(name)) {
  console.error("Usage: npm run verify:key -- <caller name: lower-case letters, digits, hyphens>");
  process.exit(1);
}
const key = `nav_${randomBytes(24).toString("base64url")}`;
console.log(`Key for ${name} (give it to them once, privately; it isn't stored anywhere):\n  ${key}\n`);
console.log(
  `Add to VERIFY_API_KEYS on the host (comma-separated with any others):\n  ${name}:${hashKey(key)}`,
);
