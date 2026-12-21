/**
 * The admin dashboard's pages, written on the server as plain HTML (no script, so the page's strict content
 * policy holds). Every value from the database is escaped. Charts are inline SVG bars.
 *
 * Look: the Probash design kit (design/DESIGN.md). The page links the kit's tokens.css and components.css, served
 * from the web page's copy (web/src/design) at /admin/kit/, and builds from the pb- classes. ADMIN_CSS below holds
 * only the admin's own layout rules, made from the kit's tokens: no new colours. English, as the kit allows on
 * staff screens, so the English flat logo.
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

type Current = "overview" | "people" | "";

function layout(title: string, current: Current, body: string): string {
  const link = (href: string, label: string, here: boolean) =>
    `<a href="${href}"${here ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#211A26">
<title>${esc(title)} · Probash · admin</title>
<link rel="icon" href="${KIT}/logo/globe.svg" type="image/svg+xml">
<link rel="stylesheet" href="${KIT}/tokens.css">
<link rel="stylesheet" href="${KIT}/components.css">
<link rel="stylesheet" href="/admin/admin.css">
</head>
<body class="pb ad">
<header class="pb-bar">
<a href="/admin" class="pb-brand ad-brand"><img src="${KIT}/logo/probash-en-flat.svg" alt="Probash" width="157" height="38"><span>admin</span></a>
<nav class="pb-nav" aria-label="Admin">${link("/admin", "Overview", current === "overview")}${link(
    "/admin/users",
    "People",
    current === "people",
  )}</nav>
</header>
<main class="pb-wrap ad-main">${body}</main>
<footer class="pb-wrap pb-foot pb-small">Read-only. Users appear only as a scrambled code; ID and phone numbers were removed before storing.
Everything is kept until the person sends "delete my data".</footer>
</body>
</html>`;
}

function stat(label: string, value: string, note = ""): string {
  return `<div><dt>${esc(label)}</dt><dd><b>${esc(value)}</b>${note ? `<span>${esc(note)}</span>` : ""}</dd></div>`;
}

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

export function overviewPage(o: Overview, database: string): string {
  const t = o.totals;
  const rated = t.ratingsUp + t.ratingsDown;
  const stats = [
    stat("People", String(t.users), `${t.active7} active in 7 days · ${t.active30} in 30`),
    stat("Came back", String(t.returning), "seen again a day or more after their first message"),
    stat(
      "With a memory card",
      String(t.withMemory),
      t.users ? `${Math.round((t.withMemory / t.users) * 100)}% of people` : "",
    ),
    stat("Questions", String(t.questions), "messages from people, all time"),
    stat(
      "Rated useful",
      rated ? `${Math.round((t.ratingsUp / rated) * 100)}%` : "–",
      `${t.ratingsUp} useful · ${t.ratingsDown} not useful`,
    ),
    stat("AI spend, 30 days", `$${t.spend30.toFixed(2)}`, `${t.checks30} company checks`),
  ].join("");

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

  const down = o.downRated.length
    ? `<ul class="ad-list">${o.downRated
        .map(
          (r) => `<li><p class="ad-meta pb-small">${personLink(r.userKey)} · ${esc(fmtTime(r.at))}</p>
<p><span class="pb-muted">Asked:</span> ${esc(clip(r.question, 240))}</p><p class="pb-muted"><span>Answer:</span> ${esc(clip(r.answer, 400))}</p></li>`,
        )
        .join("")}</ul>`
    : `<p class="pb-muted">No answer rated not useful yet.</p>`;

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
    "Overview",
    "overview",
    `<div class="ad-head"><h1>Overview</h1><p class="pb-muted pb-small">Database: ${esc(database)}</p></div>
<dl class="ad-stats">${stats}</dl>
<section class="ad-sec"><h2>Latest questions</h2>${questions}</section>
<section class="ad-sec"><h2>People and questions, last 30 days</h2>${dayChart(
      o.days.map((d) => ({ day: d.day, a: d.questions, b: d.activeUsers })),
      { a: "questions", b: "people who asked" },
      true,
    )}</section>
<section class="ad-sec"><h2>New people per day</h2>${dayChart(
      o.days.map((d) => ({ day: d.day, a: d.newUsers })),
      { a: "new people" },
    )}</section>
<div class="ad-cols">
<section class="ad-sec"><h2>What the memory cards hold</h2>
<p class="pb-muted pb-small">How many people's cards have each field (of ${t.users}).</p>
${hbars(
  o.memoryFields.map((f) => ({ label: f.field, n: f.n })),
  t.users,
)}</section>
<section class="ad-sec"><h2>Countries people ask about</h2>${hbars(o.destinations.map((d) => ({ label: d.name, n: d.n })))}
<h2 class="ad-h2-next">Company checks, 30 days</h2>${hbars(o.checks.map((c) => ({ label: c.verdict, n: c.n })))}</section>
</div>
<section class="ad-sec"><h2>AI spend per day (USD)</h2>${dayChart(spendDays, { a: "USD" })}
<p class="pb-muted pb-small">${[...byChannel].map(([c, usd]) => `${esc(c)}: $${usd.toFixed(2)}`).join(" · ") || "No spend recorded."}</p></section>
<section class="ad-sec"><h2>Answers rated not useful</h2>${down}</section>`,
  );
}

function chips(profile: Record<string, unknown>): string {
  return ["destination", "job", "stage"]
    .map((k) => profile[k])
    .filter((v): v is string => typeof v === "string" && v !== "")
    .map((v) => tag(clip(v, 40)))
    .join("");
}

export function usersPage(list: { rows: UserRow[]; total: number }, page: number, perPage: number): string {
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
    "People",
    "people",
    `<div class="ad-head"><h1>People</h1><p class="pb-muted pb-small">Most recently seen first.</p></div>
<div class="pb-scroll"><table class="pb-table ad-table"><thead><tr><th>Code</th><th>Last seen</th><th>First seen</th><th class="num">Messages</th><th>Memory card</th></tr></thead>
<tbody>${rows || '<tr><td colspan="5" class="pb-muted">Nobody yet.</td></tr>'}</tbody></table></div>${nav}`,
  );
}

export function userPage(d: UserDetail): string {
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
    `Person ${short(u.userKey)}`,
    "people",
    `<p><a class="pb-btn quiet ad-back" href="/admin/users">← People</a></p>
<div class="ad-head"><h1>Person <code>${esc(short(u.userKey))}</code></h1>
<p class="pb-muted pb-small">First seen ${esc(fmtTime(u.createdAt))} · last seen ${esc(fmtTime(u.lastSeen))} · answers in ${
      u.replyLang === "en" ? "English" : "Bangla"
    }${u.checkFlow ? " · in a company check" : ""}</p></div>
<div class="ad-cols">
<section class="ad-sec"><h2>Memory card</h2>${card}
${told.length ? `<h3>Already told them</h3><ul class="ad-told">${told.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>
<section class="ad-sec"><h2>Summary of older messages</h2>${
      u.summary
        ? `<p class="ad-text">${esc(u.summary)}</p>`
        : `<p class="pb-muted">None yet: the whole chat still fits.</p>`
    }</section>
</div>
<section class="ad-sec"><h2>Messages (${d.turns.length})</h2><div class="ad-log">${
      messages || '<p class="pb-muted">No messages kept.</p>'
    }</div></section>`,
  );
}

export function notFoundPage(): string {
  return layout(
    "Not found",
    "",
    `<div class="ad-head"><h1>Not found</h1></div><p><a class="pb-btn quiet ad-back" href="/admin/users">← People</a></p>`,
  );
}

/** The admin's own layout, from the kit's tokens only (design/tokens.css): no new colours. */
export const ADMIN_CSS = `
.ad-brand{gap:var(--s3);color:var(--muted);text-decoration:none;font-size:var(--t-small)}
.ad-brand img{height:38px;width:auto}
@media(max-width:700px){.ad .pb-nav{display:flex}.ad-brand span{display:none}}
.ad-main{display:grid;gap:var(--s6);padding-block:var(--s6) var(--s7)}
.ad-main>*{min-width:0}
.ad-head{display:grid;gap:var(--s1)}
.ad-main h2{font-size:var(--t-2);margin-bottom:var(--s4)}
.ad-main h3{margin:var(--s5) 0 var(--s2)}
.ad-h2-next{margin-top:var(--s6)}
.ad-main code{font:inherit;font-variant-numeric:tabular-nums;letter-spacing:.02em}
.ad-sec{border-top:1px solid var(--line);padding-top:var(--s5)}
.ad-stats+.ad-sec{border-top:0;padding-top:0}
.ad-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0;margin:0}
.ad-stats>div{padding:var(--s4) var(--s4) var(--s4) 0;border-bottom:1px solid var(--line)}
.ad-stats dt{color:var(--muted);font-size:var(--t-small)}
.ad-stats dd{margin:0;display:grid}
.ad-stats b{font:700 var(--t-1)/1.2 var(--display)}
.ad-stats span{color:var(--muted);font-size:var(--t-small);line-height:1.5}
.ad-cols{display:grid;gap:var(--s6)}
@media(min-width:900px){.ad-cols{grid-template-columns:1fr 1fr;gap:var(--s7)}}
.ad-chart{display:block;width:100%;height:110px}.ad-chart.tall{height:160px}
.ad-a{fill:var(--pink);background:var(--pink)}.ad-b{fill:var(--pink-text);background:var(--pink-text)}
.ad-track{fill:var(--raised)}.ad-grid{stroke:var(--line);stroke-width:1;vector-effect:non-scaling-stroke}
.ad-legend{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2) var(--s2);color:var(--muted);margin-bottom:var(--s2)}
.ad-sw{display:inline-block;width:14px;height:14px;border-radius:3px}
.ad-sw+.ad-sw,.ad-legend .ad-sw:not(:first-child){margin-inline-start:var(--s3)}
.ad-max{margin-inline-start:auto}
.ad-days{display:flex;justify-content:space-between;margin-top:var(--s1)}
.ad-hbars{display:grid;gap:var(--s2);padding:0;list-style:none}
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
