/**
 * The admin dashboard at /admin (Probash · admin): usage numbers, each person's memory card and their messages. Read-only.
 * On only when ADMIN_TOKEN is set (at least 16 characters); the browser asks for it (user name "admin").
 *   GET /admin               overview: headline numbers, people and questions per day, latest questions
 *   GET /admin/users         people, most recently seen first
 *   GET /admin/users/:key    one person's memory card, summary and messages
 *   GET /admin/memory        what the memory cards hold
 *   GET /admin/rated         answers rated not useful
 *   GET /admin/spend         AI spend per day and channel
 *   GET /admin/countries     countries on people's memory cards
 *   GET /admin/checks        company checks and their verdicts
 * Every page has the same side menu (src/admin/page.ts) and reads the same queries (src/admin/queries.ts).
 */
import path from "node:path";
import { serveStatic } from "@hono/node-server/serve-static";
import type { Hono } from "hono";
import { basicAuth } from "hono/basic-auth";
import type { Db } from "../db/client.ts";
import {
  ADMIN_CSS,
  checksPage,
  countriesPage,
  memoryPage,
  notFoundPage,
  overviewPage,
  ratedPage,
  spendPage,
  userPage,
  usersPage,
} from "./page.ts";
import { AdminQueries } from "./queries.ts";

export const ADMIN_TOKEN_MIN = 16;
const PER_PAGE = 50;
/** The design kit's copy that the web page uses (tokens.css, components.css, fonts, logo), served at /admin/kit/. */
const KIT_DIR = path.resolve(import.meta.dirname, "../../web/src/design");

export function registerAdmin(app: Hono, opts: { db: Db; token: string; database: string }): void {
  const q = new AdminQueries(opts.db);
  app.use("/admin", basicAuth({ username: "admin", password: opts.token, realm: "Probash admin" }));
  app.use("/admin/*", basicAuth({ username: "admin", password: opts.token, realm: "Probash admin" }));
  app.use("/admin", noStore);
  app.use("/admin/*", noStore);

  app.get(
    "/admin/kit/*",
    serveStatic({ root: KIT_DIR, rewriteRequestPath: (p) => p.replace(/^\/admin\/kit/, "") }),
  );
  app.get("/admin/admin.css", (c) => c.body(ADMIN_CSS, 200, { "content-type": "text/css; charset=utf-8" }));
  const read = () => ({ database: opts.database, at: new Date() });
  const pages = {
    "/admin": overviewPage,
    "/admin/memory": memoryPage,
    "/admin/rated": ratedPage,
    "/admin/spend": spendPage,
    "/admin/countries": countriesPage,
    "/admin/checks": checksPage,
  };
  for (const [route, render] of Object.entries(pages))
    app.get(route, async (c) => c.html(render(await q.overview(), read())));
  app.get("/admin/users", async (c) => {
    const page = Math.max(1, Math.min(10_000, Number.parseInt(c.req.query("page") ?? "1", 10) || 1));
    return c.html(usersPage(await q.users(PER_PAGE, (page - 1) * PER_PAGE), page, PER_PAGE, read()));
  });
  app.get("/admin/users/:key", async (c) => {
    const key = c.req.param("key");
    const detail = /^[0-9a-f]{8,64}$/.test(key) ? await q.user(key) : undefined;
    return detail ? c.html(userPage(detail, read())) : c.html(notFoundPage(), 404);
  });
}

async function noStore(c: { header: (k: string, v: string) => void }, next: () => Promise<void>) {
  await next();
  c.header("Cache-Control", "no-store");
  c.header("X-Robots-Tag", "noindex, nofollow");
}
