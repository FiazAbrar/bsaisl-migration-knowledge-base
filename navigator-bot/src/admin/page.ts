/**
 * The admin dashboard's pages, written on the server as plain HTML (no script, so the page's strict content
 * policy holds). Every value from the database is escaped. Charts are inline SVG bars.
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

function layout(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)} · Navigator admin</title>
<link rel="stylesheet" href="/admin/admin.css">
</head>
<body>
<header class="top"><a href="/admin" class="brand">Navigator · admin</a>
<nav><a href="/admin">Overview</a><a href="/admin/users">People</a></nav></header>
<main>${body}</main>
<footer>Read-only. Users appear only as a scrambled code; ID and phone numbers were removed before storing.
Everything is kept until the person sends "delete my data".</footer>
</body>
</html>`;
}

function tile(label: string, value: string, note = ""): string {
  return `<div class="tile"><div class="tile-label">${esc(label)}</div><div class="tile-value">${esc(value)}</div>${
    note ? `<div class="tile-note">${esc(note)}</div>` : ""
  }</div>`;
}

/** A bar chart of one or two series by day (the second drawn thinner, in front). */
function dayChart(
  days: { day: string; a: number; b?: number }[],
  labels: { a: string; b?: string },
  height = 140,
): string {
  const w = 720;
  const pad = 24;
  const max = Math.max(1, ...days.map((d) => Math.max(d.a, d.b ?? 0)));
  const step = (w - pad) / Math.max(1, days.length);
  const bw = Math.max(2, step * 0.7);
  const y = (v: number) => height - 18 - (v / max) * (height - 32);
  const bars = days
    .map((d, i) => {
      const x = pad + i * step;
      const a = `<rect class="bar-a" x="${x.toFixed(1)}" y="${y(d.a).toFixed(1)}" width="${bw.toFixed(1)}" height="${(height - 18 - y(d.a)).toFixed(1)}" rx="2"><title>${esc(d.day)}: ${d.a} ${esc(labels.a)}</title></rect>`;
      const b =
        d.b === undefined
          ? ""
          : `<rect class="bar-b" x="${(x + bw * 0.25).toFixed(1)}" y="${y(d.b).toFixed(1)}" width="${(bw * 0.5).toFixed(1)}" height="${(height - 18 - y(d.b)).toFixed(1)}" rx="1"><title>${esc(d.day)}: ${d.b} ${esc(labels.b ?? "")}</title></rect>`;
      const tick =
        (i % 7 === 0 && days.length - 1 - i >= 4) || i === days.length - 1
          ? `<text class="tick" x="${(x + bw / 2).toFixed(1)}" y="${height - 4}" text-anchor="middle">${esc(d.day.slice(5))}</text>`
          : "";
      return a + b + tick;
    })
    .join("");
  const axis = `<text class="tick" x="0" y="${y(max) + 4}">${max}</text><line class="grid" x1="${pad}" x2="${w}" y1="${y(max)}" y2="${y(max)}"/>`;
  const legend = `<div class="legend"><span class="sw sw-a"></span>${esc(labels.a)}${
    labels.b ? `<span class="sw sw-b"></span>${esc(labels.b)}` : ""
  }</div>`;
  return `${legend}<svg class="chart" viewBox="0 0 ${w} ${height}" role="img">${axis}${bars}</svg>`;
}

function hbars(rows: { label: string; n: number }[], of?: number): string {
  if (rows.length === 0) return `<p class="muted">Nothing yet.</p>`;
  const max = of ?? Math.max(1, ...rows.map((r) => r.n));
  return `<ul class="hbars">${rows
    .map(
      (r) =>
        `<li><span class="hb-label">${esc(r.label)}</span><svg class="hb" viewBox="0 0 100 8" preserveAspectRatio="none"><rect class="bar-a" width="${((r.n / max) * 100).toFixed(1)}" height="8" rx="2"/></svg><span class="hb-n">${r.n}${
          of ? ` <span class="muted">(${Math.round((r.n / Math.max(1, of)) * 100)}%)</span>` : ""
        }</span></li>`,
    )
    .join("")}</ul>`;
}

export function overviewPage(o: Overview, database: string): string {
  const t = o.totals;
  const rated = t.ratingsUp + t.ratingsDown;
  const tiles = [
    tile("People", String(t.users), `${t.active7} active in 7 days · ${t.active30} in 30`),
    tile("Came back", String(t.returning), "seen again a day or more after their first message"),
    tile(
      "With a memory card",
      String(t.withMemory),
      t.users ? `${Math.round((t.withMemory / t.users) * 100)}% of people` : "",
    ),
    tile("Questions", String(t.questions), "messages from people, all time"),
    tile(
      "Useful?",
      rated ? `${Math.round((t.ratingsUp / rated) * 100)}% 👍` : "–",
      `${t.ratingsUp} 👍 · ${t.ratingsDown} 👎`,
    ),
    tile("AI spend, 30 days", `$${t.spend30.toFixed(2)}`, `${t.checks30} company checks`),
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
    ? `<ul class="list">${o.downRated
        .map(
          (
            r,
          ) => `<li><div class="meta"><a href="/admin/users/${esc(r.userKey)}">${esc(short(r.userKey))}</a> · ${esc(fmtTime(r.at))}</div>
<div class="q">Q: ${esc(clip(r.question, 240))}</div><div class="a">A: ${esc(clip(r.answer, 400))}</div></li>`,
        )
        .join("")}</ul>`
    : `<p class="muted">No 👎 yet.</p>`;

  const questions = o.latestQuestions.length
    ? `<ul class="list">${o.latestQuestions
        .map(
          (q) =>
            `<li><div class="meta"><a href="/admin/users/${esc(q.userKey)}">${esc(short(q.userKey))}</a> · ${esc(
              fmtTime(q.at),
            )}${q.destination ? ` · <span class="chip">${esc(q.destination)}</span>` : ""}</div><div class="q">${esc(
              clip(q.text, 300),
            )}</div></li>`,
        )
        .join("")}</ul>`
    : `<p class="muted">No questions yet.</p>`;

  return layout(
    "Overview",
    `<h1>Overview <span class="muted small">database: ${esc(database)}</span></h1>
<section class="tiles">${tiles}</section>
<section class="card"><h2>Latest questions</h2>${questions}</section>
<section class="card"><h2>People and questions, last 30 days</h2>${dayChart(
      o.days.map((d) => ({ day: d.day, a: d.questions, b: d.activeUsers })),
      { a: "questions", b: "people who asked" },
    )}</section>
<section class="card"><h2>New people per day</h2>${dayChart(
      o.days.map((d) => ({ day: d.day, a: d.newUsers })),
      { a: "new people" },
      100,
    )}</section>
<div class="cols">
<section class="card"><h2>Memory: what the cards hold</h2>
<p class="muted">How many people's cards have each field (of ${t.users}).</p>
${hbars(
  o.memoryFields.map((f) => ({ label: f.field, n: f.n })),
  t.users,
)}</section>
<section class="card"><h2>Countries people ask about</h2>${hbars(o.destinations.map((d) => ({ label: d.name, n: d.n })))}
<h2>Company checks, 30 days</h2>${hbars(o.checks.map((c) => ({ label: c.verdict, n: c.n })))}</section>
</div>
<section class="card"><h2>AI spend per day (USD)</h2>${dayChart(spendDays, { a: "USD" }, 100)}
<p class="muted">${[...byChannel].map(([c, usd]) => `${esc(c)}: $${usd.toFixed(2)}`).join(" · ") || "No spend recorded."}</p></section>
<section class="card"><h2>Answers rated 👎</h2>${down}</section>`,
  );
}

function chips(profile: Record<string, unknown>): string {
  return ["destination", "job", "stage"]
    .map((k) => profile[k])
    .filter((v): v is string => typeof v === "string" && v !== "")
    .map((v) => `<span class="chip">${esc(clip(v, 40))}</span>`)
    .join("");
}

export function usersPage(list: { rows: UserRow[]; total: number }, page: number, perPage: number): string {
  const pages = Math.max(1, Math.ceil(list.total / perPage));
  const rows = list.rows
    .map(
      (u) => `<tr><td><a href="/admin/users/${esc(u.userKey)}"><code>${esc(short(u.userKey))}</code></a></td>
<td>${esc(fmtTime(u.lastSeen))}</td><td>${esc(fmtTime(u.createdAt))}</td><td class="num">${u.turns}</td>
<td>${chips(u.profile) || '<span class="muted">no card</span>'}</td></tr>`,
    )
    .join("");
  const nav = `<p class="pager">${page > 1 ? `<a href="/admin/users?page=${page - 1}">← Newer</a>` : ""}
<span class="muted">Page ${page} of ${pages} · ${list.total} people</span>
${page < pages ? `<a href="/admin/users?page=${page + 1}">Older →</a>` : ""}</p>`;
  return layout(
    "People",
    `<h1>People</h1><section class="card"><table class="grid-table"><thead><tr><th>Code</th><th>Last seen</th><th>First seen</th><th class="num">Messages</th><th>Memory card</th></tr></thead>
<tbody>${rows || '<tr><td colspan="5" class="muted">Nobody yet.</td></tr>'}</tbody></table>${nav}</section>`,
  );
}

export function userPage(d: UserDetail): string {
  const u = d.user;
  const items = memoryItems(u.profile, "en");
  const told = Array.isArray(u.profile.told) ? (u.profile.told as unknown[]).map(String) : [];
  const card = items.length
    ? `<ol class="memory">${items.map((i) => `<li><b>${esc(i.label)}:</b> ${esc(i.value)}</li>`).join("")}</ol>`
    : `<p class="muted">No memory card yet.</p>`;
  const messages = d.turns
    .map(
      (t) =>
        `<div class="msg msg-${t.role}"><div class="meta">${t.role === "user" ? "Person" : "Bot"} · ${esc(fmtTime(t.createdAt))}${
          t.rating ? ` · rated ${t.rating === "up" ? "👍" : "👎"}` : ""
        }</div><div class="text">${esc(t.text)}</div></div>`,
    )
    .join("");
  return layout(
    `Person ${short(u.userKey)}`,
    `<p><a href="/admin/users">← People</a></p>
<h1>Person <code>${esc(short(u.userKey))}</code></h1>
<p class="muted">First seen ${esc(fmtTime(u.createdAt))} · last seen ${esc(fmtTime(u.lastSeen))} · answers in ${
      u.replyLang === "en" ? "English" : "Bangla"
    }${u.checkFlow ? " · in a company check" : ""}</p>
<div class="cols">
<section class="card"><h2>Memory card</h2>${card}
${told.length ? `<h3>Already told them</h3><ul class="memory">${told.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>
<section class="card"><h2>Summary of older messages</h2>${
      u.summary ? `<p>${esc(u.summary)}</p>` : `<p class="muted">None yet: the whole chat still fits.</p>`
    }</section>
</div>
<section class="card"><h2>Messages (${d.turns.length})</h2>${messages || '<p class="muted">No messages kept.</p>'}</section>`,
  );
}

export function notFoundPage(): string {
  return layout("Not found", `<h1>Not found</h1><p><a href="/admin/users">← People</a></p>`);
}

export const ADMIN_CSS = `
:root{color-scheme:dark;--bg:#121214;--card:#1b1b1f;--line:#2c2c33;--ink:#ececf1;--muted:#9a9aa6;--a:#e5007e;--b:#f7a8d3}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,"Noto Sans Bengali",sans-serif}
a{color:var(--b)}code{font-size:.92em}
.top{display:flex;align-items:center;gap:24px;padding:14px 24px;border-bottom:1px solid var(--line)}
.top .brand{color:var(--ink);font-weight:700;text-decoration:none}.top nav a{margin-right:16px;text-decoration:none}
main{max-width:1100px;margin:0 auto;padding:20px 24px}footer{max-width:1100px;margin:0 auto;padding:8px 24px 32px;color:var(--muted);font-size:13px}
h1{font-size:24px;margin:8px 0 16px}h2{font-size:16px;margin:0 0 10px}h3{font-size:14px;margin:14px 0 6px}
.muted{color:var(--muted)}.small{font-size:13px;font-weight:400}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:14px}
.tile,.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.card{margin-bottom:14px}.tile-label{color:var(--muted);font-size:13px}.tile-value{font-size:26px;font-weight:700}.tile-note{color:var(--muted);font-size:12px}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px}.cols .card{margin-bottom:0}.cols{margin-bottom:14px}
.chart{width:100%;height:auto;display:block}.bar-a{fill:var(--a)}.bar-b{fill:var(--b)}.tick{fill:var(--muted);font-size:10px}.grid{stroke:var(--line)}
.legend{font-size:12px;color:var(--muted);margin-bottom:4px}.sw{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 6px 0 12px;vertical-align:-1px}
.sw:first-child{margin-left:0}.sw-a{background:var(--a)}.sw-b{background:var(--b)}
.hbars{list-style:none;padding:0;margin:0 0 12px}.hbars li{display:grid;grid-template-columns:130px 1fr 90px;gap:10px;align-items:center;padding:3px 0;font-size:14px}
.hb{width:100%;height:8px}.hb-n{text-align:right}
.grid-table{width:100%;border-collapse:collapse;font-size:14px}.grid-table th,.grid-table td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line)}
.num{text-align:right}.chip{display:inline-block;background:#2a1a24;color:var(--b);border-radius:999px;padding:1px 10px;margin:2px 4px 2px 0;font-size:13px}
.pager{display:flex;gap:16px;justify-content:center;margin:12px 0 0}
.list{list-style:none;padding:0;margin:0}.list li{border-top:1px solid var(--line);padding:10px 0}.list .q{margin-top:2px}.list .a{color:var(--muted)}
.meta{color:var(--muted);font-size:12px}.memory{margin:0;padding-left:22px}.memory li{margin:3px 0}
.msg{max-width:80%;margin:10px 0;padding:8px 12px;border-radius:12px;white-space:pre-wrap}
.msg-user{margin-left:auto;background:#3a0f27}.msg-bot{background:#24242a}
`;
