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
    for (const route of [
      "/admin/memory",
      "/admin/rated",
      "/admin/spend",
      "/admin/countries",
      "/admin/checks",
    ])
      expect((await app.request(route)).status, route).toBe(401);
    expect((await app.request("/admin")).headers.get("www-authenticate")).toContain('realm="Probash admin"');
  });

  it("shows the overview with the side menu, breadcrumb and when and where it was read", async () => {
    const res = await app.request("/admin", { headers: auth });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    const html = await res.text();
    expect(html).toContain("With a memory card");
    expect(html).toContain("Latest questions");
    expect(html).toContain('<img src="/admin/kit/logo/probash-bn-flat.svg" alt="প্রবাস"');
    expect(html).not.toContain("probash-en-flat");
    expect(html).toContain('<a href="/admin" aria-current="page">Overview</a>');
    expect(html).toContain('<a href="/admin/users">People</a>');
    expect(html).toContain('<details class="pb-side-menu">');
    expect(html).toContain(
      '<a href="/admin">Probash admin</a><span aria-hidden="true">/</span><span aria-current="page">Overview</span>',
    );
    expect(html).toMatch(/Read \d+ \w{3}, \d\d:\d\d \(Dhaka time\) from pglite/);
    expect(html).toContain("I want to go to Qatar as a driver &lt;script&gt;");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("<title>Overview · Probash · admin</title>");
    expect(html).toContain('<body class="pb ad">');
    expect(html).not.toMatch(/<script|style="/);
  });

  it("splits the rest into its own pages, each highlighted in the menu", async () => {
    const pages: [string, string, string][] = [
      ["/admin/memory", "Memory cards", "destination"],
      ["/admin/rated", "Rated not useful", "Here is how the Qatar driver visa works."],
      ["/admin/spend", "AI spend", "web: $0.05"],
      ["/admin/countries", "Countries asked", "Qatar"],
      ["/admin/checks", "Company checks", "Verdicts, last 30 days"],
    ];
    for (const [route, title, shows] of pages) {
      const res = await app.request(route, { headers: auth });
      expect(res.status, route).toBe(200);
      expect(res.headers.get("cache-control")).toBe("no-store");
      const html = await res.text();
      expect(html).toContain(`<title>${title} · Probash · admin</title>`);
      expect(html).toContain(`<a href="${route}" aria-current="page">${title}</a>`);
      expect(html).toContain(`<span aria-current="page">${title}</span>`);
      expect(html).toContain(shows);
      expect(html).not.toMatch(/<script|style="/);
    }
    const rated = await (await app.request("/admin/rated", { headers: auth })).text();
    expect(rated).toContain("I want to go to Qatar as a driver &lt;script&gt;");
    expect(rated).not.toContain("<script>alert(1)</script>");
  });

  it("serves the design kit's files behind the same password", async () => {
    for (const file of [
      "tokens.css",
      "components.css",
      "logo/probash-bn-flat.svg",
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
    expect(one).toContain('<a href="/admin/users" aria-current="page">People</a>');
    expect(one).toContain(
      '<a href="/admin/users">People</a><span aria-hidden="true">/</span><span aria-current="page">Person 01234567</span>',
    );
    expect((await app.request("/admin/users/not-a-key", { headers: auth })).status).toBe(404);
  });
});
