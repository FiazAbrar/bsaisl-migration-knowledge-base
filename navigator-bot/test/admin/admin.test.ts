import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { registerAdmin } from "../../src/admin/routes.ts";
import type { Database } from "../../src/db/client.ts";
import { Guard } from "../../src/guard/guard.ts";
import { MemoryStore } from "../../src/memory/store.ts";
import { memoryDb } from "../helpers/db.ts";

const TOKEN = "a-long-admin-token-1234";
const auth = { authorization: `Basic ${Buffer.from(`admin:${TOKEN}`).toString("base64")}` };
const KEY = "0123456789abcdef0123456789abcdef";

let database: Database;
let app: Hono;

beforeAll(async () => {
  database = await memoryDb();
  const store = new MemoryStore(database.db);
  await store.touch(KEY);
  await store.setProfile(KEY, {
    destination: "Qatar",
    job: "driver",
    stage: "papers in progress",
    told: ["Qatar visa check: MOI site"],
  });
  await store.addTurn(KEY, "user", "I want to go to Qatar as a driver <script>alert(1)</script>");
  const answer = await store.addTurn(KEY, "bot", "Here is how the Qatar driver visa works.");
  await store.rate(KEY, answer, "down");
  await store.touch("fedcba9876543210fedcba9876543210");
  await new Guard(database.db).addCost("web", 0.05);
  app = new Hono();
  registerAdmin(app, { db: database.db, token: TOKEN, database: "pglite" });
});
afterAll(() => database.close());

describe("the admin dashboard", () => {
  it("asks for the password, and refuses a wrong one", async () => {
    expect((await app.request("/admin")).status).toBe(401);
    const wrong = { authorization: `Basic ${Buffer.from("admin:nope").toString("base64")}` };
    expect((await app.request("/admin/users", { headers: wrong })).status).toBe(401);
    expect((await app.request("/admin/users/0123456789abcdef")).status).toBe(401);
    expect((await app.request("/admin/kit/tokens.css")).status).toBe(401);
    expect((await app.request("/admin")).headers.get("www-authenticate")).toContain('realm="Probash admin"');
  });

  it("shows the numbers, memory fields, countries, spend and answers rated not useful", async () => {
    const res = await app.request("/admin", { headers: auth });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const html = await res.text();
    expect(html).toContain("With a memory card");
    expect(html).toContain("Qatar");
    expect(html).toContain("web: $0.05");
    expect(html).toContain("Here is how the Qatar driver visa works.");
    expect(html).toContain("Latest questions");
    expect(html).toContain("I want to go to Qatar as a driver &lt;script&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("<title>Overview · Probash · admin</title>");
    expect(html).toContain('<body class="pb ad">');
    expect(html).not.toMatch(/<script|style="/);
  });

  it("serves the design kit's files behind the same password", async () => {
    for (const file of [
      "tokens.css",
      "components.css",
      "logo/probash-en-flat.svg",
      "fonts/hind-siliguri-latin-400-normal.woff2",
    ]) {
      const res = await app.request(`/admin/kit/${file}`, { headers: auth });
      expect(res.status, file).toBe(200);
      expect(res.headers.get("cache-control")).toBe("no-store");
    }
    expect((await app.request("/admin/kit/../../package.json", { headers: auth })).status).toBe(404);
  });

  it("lists people with their card, and shows one person's card and messages, escaped", async () => {
    const list = await (await app.request("/admin/users", { headers: auth })).text();
    expect(list).toContain("2 people");
    expect(list).toContain('<span class="pb-chip ad-tag">driver</span>');
    const one = await (await app.request(`/admin/users/${KEY}`, { headers: auth })).text();
    expect(one).toContain("<dt>Country</dt><dd>Qatar</dd>");
    expect(one).toContain("Qatar visa check: MOI site");
    expect(one).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(one).not.toContain("<script>");
    expect(one).toContain("rated not useful");
    expect((await app.request("/admin/users/not-a-key", { headers: auth })).status).toBe(404);
  });
});
