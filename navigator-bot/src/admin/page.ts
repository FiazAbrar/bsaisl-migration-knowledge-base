/**
 * The admin dashboard's pages, written on the server as plain HTML (no script, so the page's strict content
 * policy holds). Every value from the database is escaped. Charts are inline SVG bars.
 *
 * Look: the Probash design kit (design/DESIGN.md). The page links the kit's tokens.css and components.css, served
 * from the web page's copy (web/src/design) at /admin/kit/, and builds from the pb- classes: pb-shell and pb-side
 * for the fixed side menu (a details menu on phones, no script), pb-crumbs for the breadcrumb. ADMIN_CSS below
 * holds only the admin's own layout rules, made from the kit's tokens: no new colours. Text in English, as the kit
 * allows on staff screens; the Bangla flat logo, as everywhere in Probash.
 */
import { memoryItems } from "../memory/view.ts";
import type { Overview, UserDetail, UserRow } from "./queries.ts";

export function esc(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const fmtTime = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);

const short = (key: string) => key.slice(0, 8);
const clip = (text: string, n: number) => (text.length > n ? `${text.slice(0, n)}…` : text);
const KIT = "/admin/kit";

/** Which page is open, for the side menu. */
export type Current = "overview" | "people" | "memory" | "rated" | "spend" | "countries" | "checks" | "";

/** The side menu: groups of pages, each its own route. */
export const MENU: { label: string; pages: { id: Current; href: string; label: string }[] }[] = [
  { label: "Usage", pages: [{ id: "overview", href: "/admin", label: "Overview" }] },
  {
    label: "People",
    pages: [
      { id: "people", href: "/admin/users", label: "People" },
      { id: "memory", href: "/admin/memory", label: "Memory cards" },
      { id: "rated", href: "/admin/rated", label: "Rated not useful" },
    ],
  },
  {
    label: "Bot",
    pages: [
      { id: "spend", href: "/admin/spend", label: "AI spend" },
      { id: "countries", href: "/admin/countries", label: "Countries asked" },
      { id: "checks", href: "/admin/checks", label: "Company checks" },
    ],
  },
];

/** When the page was read and from which database, shown under every title. */
export interface Read {
  database: string;
  at: Date;
}

const MENU_ICON =
  '<svg class="pb-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" /></svg>';

function sideNav(current: Current): string {
  return `<nav class="pb-side-nav" aria-label="Admin">${MENU.map(
    (g) =>
      `<p>${esc(g.label)}</p><ul>${g.pages
        .map(
          (pg) =>
            `<li><a href="${pg.href}"${pg.id === current ? ' aria-current="page"' : ""}>${esc(pg.label)}</a></li>`,
        )
        .join("")}</ul>`,
  ).join("")}</nav>`;
}

interface Frame {
  /** The page's name: browser tab, breadcrumb and heading. */
  title: string;
  /** The heading as HTML, when it needs more than the escaped title. */
  heading?: string;
  current: Current;
  read?: Read;
  /** Pages between "Probash admin" and this one in the breadcrumb. */
  trail?: { href: string; label: string }[];
  /** A second line under the heading (HTML). */
  sub?: string;
}

function layout(f: Frame, body: string): string {
  const crumbs = [{ href: "/admin", label: "Probash admin" }, ...(f.trail ?? [])]
    .map((c) => `<a href="${c.href}">${esc(c.label)}</a>`)
    .concat(`<span aria-current="page">${esc(f.title)}</span>`)
    .join('<span aria-hidden="true">/</span>');
  const lines = [
    f.sub ? `<p class="pb-muted pb-small">${f.sub}</p>` : "",
    f.read
      ? `<p class="pb-muted pb-small">Read ${esc(fmtTime(f.read.at))} (Dhaka time) from ${esc(f.read.database)}</p>`
      : "",
  ].join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#211A26">
<title>${esc(f.title)} · Probash · admin</title>
<link rel="icon" href="${KIT}/logo/globe.svg" type="image/svg+xml">
<link rel="stylesheet" href="${KIT}/tokens.css">
<link rel="stylesheet" href="${KIT}/components.css">
<link rel="stylesheet" href="/admin/admin.css">
</head>
<body class="pb ad">
<div class="pb-shell">
<aside class="pb-side">
<a href="/admin" class="pb-brand"><img src="${KIT}/logo/probash-bn-flat.svg" alt="প্রবাস" width="112" height="38"><span>admin</span></a>
${sideNav(f.current)}
<details class="pb-side-menu"><summary>${MENU_ICON}Menu</summary>${sideNav(f.current)}</details>
</aside>
<div class="pb-shell-main">
<main class="ad-main">
<div class="ad-head"><nav class="pb-crumbs" aria-label="Breadcrumb">${crumbs}</nav>
<h1>${f.heading ?? esc(f.title)}</h1>${lines}</div>
${body}
</main>
<footer class="pb-foot pb-small ad-foot">Read-only. Users appear only as a scrambled code; ID and phone numbers were removed before storing.
Everything is kept until the person sends "delete my data".</footer>
</div>
</div>
</body>
</html>`;
}

function stat(label: string, value: string, note = ""): string {
  return `<div><dt>${esc(label)}</dt><dd><b>${esc(value)}</b>${note ? `<span>${esc(note)}</span>` : ""}</dd></div>`;
}
const stats = (...tiles: string[]) => `<dl class="ad-stats">${tiles.join("")}</dl>`;

/** A bar chart of one or two series by day (the second drawn thinner, in front). Labels are HTML, not SVG text,
 *  so they keep the kit's type sizes however wide the chart is drawn. */
function dayChart(
  days: { day: string; a: number; b?: number }[],
  labels: { a: string; b?: string },
  tall = false,
): string {
  const w = 720;
  const h = 100;
  const max = Math.max(1, ...days.map((d) => Math.max(d.a, d.b ?? 0)));
  const step = w / Math.max(1, days.length);
  const bw = Math.max(2, step * 0.7);
  const y = (v: number) => h - (v / max) * h;
  const bars = days
    .map((d, i) => {
      const x = i * step;
      const a = `<rect class="ad-a" x="${x.toFixed(1)}" y="${y(d.a).toFixed(1)}" width="${bw.toFixed(1)}" height="${(h - y(d.a)).toFixed(1)}"><title>${esc(d.day)}: ${d.a} ${esc(labels.a)}</title></rect>`;
      const b =
        d.b === undefined
          ? ""
          : `<rect class="ad-b" x="${(x + bw * 0.25).toFixed(1)}" y="${y(d.b).toFixed(1)}" width="${(bw * 0.5).toFixed(1)}" height="${(h - y(d.b)).toFixed(1)}"><title>${esc(d.day)}: ${d.b} ${esc(labels.b ?? "")}</title></rect>`;
      return a + b;
    })
    .join("");
  const legend = `<p class="ad-legend pb-small"><span class="ad-sw ad-a"></span>${esc(labels.a)}${
    labels.b ? `<span class="ad-sw ad-b"></span>${esc(labels.b)}` : ""
  }<span class="ad-max">top of the chart: ${max}</span></p>`;
  const first = days[0]?.day.slice(5) ?? "";
  const last = days.at(-1)?.day.slice(5) ?? "";
  return `${legend}<svg class="ad-chart${tall ? " tall" : ""}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${esc(
    labels.a,
  )} per day"><line class="ad-grid" x1="0" x2="${w}" y1="0.5" y2="0.5"/><line class="ad-grid" x1="0" x2="${w}" y1="${h - 0.5}" y2="${h - 0.5}"/>${bars}</svg><p class="ad-days pb-small pb-muted"><span>${esc(
    first,
  )}</span><span>${esc(last)}</span></p>`;
}

function hbars(rows: { label: string; n: number }[], of?: number): string {
  if (rows.length === 0) return `<p class="pb-muted">Nothing yet.</p>`;
  const max = of ?? Math.max(1, ...rows.map((r) => r.n));
  return `<ul class="ad-hbars">${rows
    .map(
      (r) =>
        `<li><span>${esc(r.label)}</span><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><rect class="ad-track" width="100" height="10"/><rect class="ad-a" width="${((r.n / max) * 100).toFixed(1)}" height="10"/></svg><span class="num">${r.n}${
          of ? ` <span class="pb-muted">(${Math.round((r.n / Math.max(1, of)) * 100)}%)</span>` : ""
        }</span></li>`,
    )
    .join("")}</ul>`;
}

const tag = (text: string) => `<span class="pb-chip ad-tag">${esc(text)}</span>`;
const personLink = (key: string) => `<a href="/admin/users/${esc(key)}"><code>${esc(short(key))}</code></a>`;
const sec = (title: string, body: string) =>
  `<section class="ad-sec"><h2>${esc(title)}</h2>${body}</section>`;
const pct = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "–");

/** Usage: the headline numbers, the daily charts and the newest questions. */
export function overviewPage(o: Overview, read: Read): string {
  const t = o.totals;
  const rated = t.ratingsUp + t.ratingsDown;
  const tiles = stats(
    stat("People", String(t.users), `${t.active7} active in 7 days · ${t.active30} in 30`),
    stat("Came back", String(t.returning), "seen again a day or more after their first message"),
    stat(
      "With a memory card",
      String(t.withMemory),
      t.users ? `${pct(t.withMemory, t.users)} of people` : "",
    ),
    stat("Questions", String(t.questions), "messages from people, all time"),
    stat("Rated useful", pct(t.ratingsUp, rated), `${t.ratingsUp} useful · ${t.ratingsDown} not useful`),
    stat("AI spend, 30 days", `$${t.spend30.toFixed(2)}`, `${t.checks30} company checks`),
  );
  const questions = o.latestQuestions.length
    ? `<ul class="ad-list">${o.latestQuestions
        .map(
          (q) =>
            `<li><p class="ad-meta pb-small">${personLink(q.userKey)} · ${esc(fmtTime(q.at))}${
              q.destination ? ` ${tag(q.destination)}` : ""
            }</p><p>${esc(clip(q.text, 300))}</p></li>`,
        )
        .join("")}</ul>`
    : `<p class="pb-muted">No questions yet.</p>`;
  return layout(
    { title: "Overview", current: "overview", read },
    `${tiles}
${sec(
  "People and questions, last 30 days",
  dayChart(
    o.days.map((d) => ({ day: d.day, a: d.questions, b: d.activeUsers })),
    { a: "questions", b: "people who asked" },
    true,
  ),
)}
${sec(
  "New people per day",
  dayChart(
    o.days.map((d) => ({ day: d.day, a: d.newUsers })),
    { a: "new people" },
  ),
)}
${sec("Latest questions", questions)}`,
  );
}

/** People: what the memory cards hold. */
export function memoryPage(o: Overview, read: Read): string {
  const t = o.totals;
  return layout(
    { title: "Memory cards", current: "memory", read },
    `${stats(
      stat(
        "With a memory card",
        String(t.withMemory),
        t.users ? `${pct(t.withMemory, t.users)} of ${t.users} people` : "",
      ),
    )}
${sec(
  "What the cards hold",
  `<p class="pb-muted pb-small ad-note">How many people's cards have each field (of ${t.users}).</p>${hbars(
    o.memoryFields.map((f) => ({ label: f.field, n: f.n })),
    t.users,
  )}`,
)}`,
  );
}

/** People: answers rated not useful, newest first. */
export function ratedPage(o: Overview, read: Read): string {
  const t = o.totals;
  const rated = t.ratingsUp + t.ratingsDown;
  const down = o.downRated.length
    ? `<ul class="ad-list">${o.downRated
        .map(
          (r) => `<li><p class="ad-meta pb-small">${personLink(r.userKey)} · ${esc(fmtTime(r.at))}</p>
<p><span class="pb-muted">Asked:</span> ${esc(clip(r.question, 240))}</p><p class="pb-muted"><span>Answer:</span> ${esc(clip(r.answer, 400))}</p></li>`,
        )
        .join("")}</ul>`
    : `<p class="pb-muted">No answer rated not useful yet.</p>`;
  return layout(
    { title: "Rated not useful", current: "rated", read },
    `${stats(
      stat("Rated useful", pct(t.ratingsUp, rated), `${t.ratingsUp} useful`),
      stat("Rated not useful", String(t.ratingsDown), rated ? `${pct(t.ratingsDown, rated)} of ratings` : ""),
    )}
${sec("Answers rated not useful", down)}`,
  );
}

/** Bot: what the AI cost, per day and per channel. */
export function spendPage(o: Overview, read: Read): string {
  const byChannel = new Map<string, number>();
  for (const s of o.spend) byChannel.set(s.channel, (byChannel.get(s.channel) ?? 0) + s.usd);
  const spendDays = o.days.map((d) => ({
    day: d.day,
    a: Number(
      o.spend
        .filter((s) => s.day === d.day)
        .reduce((sum, s) => sum + s.usd, 0)
        .toFixed(3),
    ),
  }));
  return layout(
    { title: "AI spend", current: "spend", read },
    `${stats(
      stat("Last 30 days", `$${o.totals.spend30.toFixed(2)}`, "all channels, USD"),
      ...[...byChannel].map(([c, usd]) => stat(c, `$${usd.toFixed(2)}`, "last 30 days")),
    )}
${sec(
  "AI spend per day (USD)",
  `${dayChart(spendDays, { a: "USD" })}<p class="pb-muted pb-small">${
    [...byChannel].map(([c, usd]) => `${esc(c)}: $${usd.toFixed(2)}`).join(" · ") || "No spend recorded."
  }</p>`,
)}`,
  );
}

/** Bot: the countries on people's memory cards. */
export function countriesPage(o: Overview, read: Read): string {
  return layout(
    { title: "Countries asked", current: "countries", read },
    sec(
      "Countries people ask about",
      `<p class="pb-muted pb-small ad-note">The country on each person's memory card.</p>${hbars(
        o.destinations.map((d) => ({ label: d.name, n: d.n })),
      )}`,
    ),
  );
}

/** Bot: company checks and their verdicts. */
export function checksPage(o: Overview, read: Read): string {
  return layout(
    { title: "Company checks", current: "checks", read },
    `${stats(stat("Last 30 days", String(o.totals.checks30), "company checks run"))}
${sec("Verdicts, last 30 days", hbars(o.checks.map((c) => ({ label: c.verdict, n: c.n }))))}`,
  );
}

function chips(profile: Record<string, unknown>): string {
  return ["destination", "job", "stage"]
    .map((k) => profile[k])
    .filter((v): v is string => typeof v === "string" && v !== "")
    .map((v) => tag(clip(v, 40)))
    .join("");
}

export function usersPage(
  list: { rows: UserRow[]; total: number },
  page: number,
  perPage: number,
  read: Read,
): string {
  const pages = Math.max(1, Math.ceil(list.total / perPage));
  const rows = list.rows
    .map(
      (u) => `<tr><td>${personLink(u.userKey)}</td>
<td data-label="Last seen">${esc(fmtTime(u.lastSeen))}</td><td data-label="First seen">${esc(fmtTime(u.createdAt))}</td><td class="num" data-label="Messages">${u.turns}</td>
<td><span class="ad-tags">${chips(u.profile) || '<span class="pb-muted">no card</span>'}</span></td></tr>`,
    )
    .join("");
  const nav = `<p class="ad-pager">${page > 1 ? `<a class="pb-btn quiet" href="/admin/users?page=${page - 1}">← Newer</a>` : ""}
<span class="pb-muted pb-small">Page ${page} of ${pages} · ${list.total} people</span>
${page < pages ? `<a class="pb-btn quiet" href="/admin/users?page=${page + 1}">Older →</a>` : ""}</p>`;
  return layout(
    { title: "People", current: "people", read, sub: "Most recently seen first." },
    `<div class="pb-scroll"><table class="pb-table ad-table"><thead><tr><th>Code</th><th>Last seen</th><th>First seen</th><th class="num">Messages</th><th>Memory card</th></tr></thead>
<tbody>${rows || '<tr><td colspan="5" class="pb-muted">Nobody yet.</td></tr>'}</tbody></table></div>${nav}`,
  );
}

export function userPage(d: UserDetail, read: Read): string {
  const u = d.user;
  const items = memoryItems(u.profile, "en");
  const told = Array.isArray(u.profile.told) ? (u.profile.told as unknown[]).map(String) : [];
  const card = items.length
    ? `<dl class="pb-facts">${items.map((i) => `<dt>${esc(i.label)}</dt><dd>${esc(i.value)}</dd>`).join("")}</dl>`
    : `<p class="pb-muted">No memory card yet.</p>`;
  const rated = (r: string | null) => (r ? ` · rated ${r === "up" ? "useful" : "not useful"}` : "");
  const messages = d.turns
    .map((t) =>
      t.role === "user"
        ? `<div class="ad-you"><p class="ad-meta pb-small">Person · ${esc(fmtTime(t.createdAt))}${rated(t.rating)}</p><div class="pb-you">${esc(t.text)}</div></div>`
        : `<div class="pb-reply"><img src="${KIT}/logo/globe.svg" alt="" width="36" height="36"><div><p class="ad-meta pb-small">Bot · ${esc(
            fmtTime(t.createdAt),
          )}${rated(t.rating)}</p><div class="ad-text">${esc(t.text)}</div></div></div>`,
    )
    .join("");
  return layout(
    {
      title: `Person ${short(u.userKey)}`,
      heading: `Person <code>${esc(short(u.userKey))}</code>`,
      current: "people",
      read,
      trail: [{ href: "/admin/users", label: "People" }],
      sub: `First seen ${esc(fmtTime(u.createdAt))} · last seen ${esc(fmtTime(u.lastSeen))} · answers in ${
        u.replyLang === "en" ? "English" : "Bangla"
      }${u.checkFlow ? " · in a company check" : ""}`,
    },
    `<div class="ad-cols">
${sec(
  "Memory card",
  `${card}
${told.length ? `<h3>Already told them</h3><ul class="ad-told">${told.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}`,
)}
${sec(
  "Summary of older messages",
  u.summary
    ? `<p class="ad-text">${esc(u.summary)}</p>`
    : `<p class="pb-muted">None yet: the whole chat still fits.</p>`,
)}
</div>
<section class="ad-sec"><h2>Messages (${d.turns.length})</h2><div class="ad-log">${
      messages || '<p class="pb-muted">No messages kept.</p>'
    }</div></section>`,
  );
}

export function notFoundPage(): string {
  return layout(
    { title: "Not found", current: "" },
    `<p><a class="pb-btn quiet ad-back" href="/admin/users">← People</a></p>`,
  );
}

/** The admin's own layout, from the kit's tokens only (design/tokens.css): no new colours. The side menu and the
 *  breadcrumb are kit components (pb-shell, pb-side, pb-crumbs in components.css). */
export const ADMIN_CSS = `
.ad-main{display:grid;gap:var(--s6);width:min(var(--wide),100%);padding:var(--s6) var(--gutter) var(--s7)}
.ad-main>*{min-width:0}
.ad-foot{padding-inline:var(--gutter)}
.ad-head{display:grid;gap:var(--s1)}
.ad-head h1{margin-top:var(--s1)}
.ad-main h2{font-size:var(--t-2);margin-bottom:var(--s4)}
.ad-main h3{margin:var(--s5) 0 var(--s2)}
.ad-note{margin-bottom:var(--s4)}
.ad-main code{font:inherit;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.ad-sec{border-top:1px solid var(--line);padding-top:var(--s5)}
.ad-stats+.ad-sec{border-top:0;padding-top:0}
.ad-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:var(--s3);margin:0}
.ad-stats>div{display:grid;align-content:start;gap:var(--s1);padding:var(--s3) var(--s4);border:1px solid var(--line);border-radius:var(--r-control)}
.ad-stats dt{color:var(--muted);font-size:var(--t-small)}
.ad-stats dd{margin:0;display:grid}
.ad-stats b{font:700 var(--t-2)/1.25 var(--display)}
.ad-stats span{color:var(--muted);font-size:var(--t-small);line-height:1.5}
@media(max-width:560px){.ad-stats{grid-template-columns:1fr 1fr;gap:var(--s2)}.ad-stats>div{padding:var(--s3)}}
.ad-cols{display:grid;gap:var(--s6)}
@media(min-width:1100px){.ad-cols{grid-template-columns:1fr 1fr;gap:var(--s7)}}
.ad-chart{display:block;width:100%;height:110px}.ad-chart.tall{height:160px}
.ad-a{fill:var(--pink);background:var(--pink)}.ad-b{fill:var(--pink-text);background:var(--pink-text)}
.ad-track{fill:var(--raised)}.ad-grid{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}
.ad-legend{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2) var(--s2);color:var(--muted);margin-bottom:var(--s2)}
.ad-sw{display:inline-block;width:14px;height:14px;border-radius:3px}
.ad-sw+.ad-sw,.ad-legend .ad-sw:not(:first-child){margin-inline-start:var(--s3)}
.ad-max{margin-inline-start:auto}
.ad-days{display:flex;justify-content:space-between;margin-top:var(--s1)}
.ad-hbars{display:grid;gap:var(--s2);padding:0;list-style:none;max-width:var(--read)}
.ad-hbars li{display:grid;grid-template-columns:minmax(90px,140px) minmax(0,1fr) auto;gap:var(--s3);align-items:center}
.ad-hbars svg{width:100%;height:10px;border-radius:var(--r-pill);overflow:hidden}
.ad-hbars .num{text-align:end;white-space:nowrap}
.ad-list{display:grid;padding:0;list-style:none;border-top:1px solid var(--line)}
.ad-list li{display:grid;gap:var(--s1);padding:var(--s3) 0;border-bottom:1px solid var(--line)}
.ad-meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2);color:var(--muted)}
.pb-chip.ad-tag{min-height:0;padding:0 12px;font-size:var(--t-small);border-width:1px;cursor:default}
.pb-chip.ad-tag:hover{background:transparent;border-color:var(--line-strong)}
.ad-tags{display:flex;flex-wrap:wrap;gap:var(--s1) var(--s2)}
.ad-table td{white-space:nowrap}.ad-table .num{padding-inline-end:var(--s6)}.ad-table td:last-child{white-space:normal;min-width:220px}
@media(max-width:700px){
.ad-table thead{display:none}
.ad-table tr{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 var(--s4);padding:var(--s3) 0;border-bottom:1px solid var(--line)}
.ad-table td{padding:0;border:0;text-align:start}
.ad-table td:first-child{grid-column:1/-1;font-weight:600}
.ad-table td[data-label]{display:contents}
.ad-table td[data-label]::before{content:attr(data-label);color:var(--muted)}
.ad-table td:last-child{grid-column:1/-1;min-width:0;margin-top:var(--s2)}}
.ad-pager{display:flex;flex-wrap:wrap;gap:var(--s4);align-items:center;justify-content:center}
.ad-back{margin-inline-start:-12px}
.ad-told{padding-inline-start:var(--s5)}
.ad-log{display:grid;gap:var(--s5);max-width:var(--read)}
.ad-you{display:grid;justify-items:end;gap:var(--s1)}
.ad-you .pb-you,.ad-text{white-space:pre-wrap}
`;
