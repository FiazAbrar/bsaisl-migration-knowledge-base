/* Migration Navigator web chat.
 *
 * Safety rules for this file:
 * - Text from the visitor or the server is only ever placed with textContent or createTextNode.
 *   Never innerHTML, outerHTML, insertAdjacentHTML or document.write.
 * - Links in replies are rebuilt as <a> elements only for https URLs, opened with rel="noopener noreferrer".
 * - Icons are fixed shapes in index.html, referenced by fixed ids from this file; nothing from the server.
 * - No keys live here: the page talks only to its own server (/api/...), which holds the secrets.
 *
 * Look and markup follow the Probash design kit (design/DESIGN.md): pb- classes from design/components.html, the
 * home layout from design/screens/home.html and the chat from design/screens/chat.html.
 */
import { charCount, cleanText, maskPersonal } from "../../src/conversation/safeguards.ts";
import { parseHistory, type Restored, type RestoredTurn, savedAnswer } from "./history.ts";
import {
  footnotes,
  isFootnote,
  LINK_SOURCE,
  linkFor,
  NAMED_LINK_SOURCE,
  namedLink,
  plainReply,
  type Source,
  withoutSourceList,
} from "./links.ts";
import { readReply } from "./stream.ts";
import { type Lang, STR, type StrKey, TOPICS } from "./strings.ts";
import { type TypedView, typewriter } from "./typewriter.ts";

const MIN_GAP_MS = 1500; // shortest time between two sends from this page
const REQUEST_TIMEOUT_MS = 90_000;
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SVG_NS = "http://www.w3.org/2000/svg";

interface TurnstileApi {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function el<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing #${id}`);
  return found as T;
}

const chatEl = el("chat");
const feed = el("feed");
const form = el<HTMLFormElement>("composer");
const input = el<HTMLTextAreaElement>("composer-input");
const sendBtn = el<HTMLButtonElement>("send");
const statusEl = el("status");
const newChatBtn = el<HTMLButtonElement>("new-chat");
const forgetBtn = el<HTMLButtonElement>("forget");
const botCheckEl = el("bot-check");
const welcomeTpl = el<HTMLTemplateElement>("tpl-welcome");
const attachBtn = el<HTMLButtonElement>("attach");
const micBtn = el<HTMLButtonElement>("mic");
const fileInput = el<HTMLInputElement>("file-input");
const attachmentEl = el("attachment");
const composerHome = el("dock"); // the bottom of the page, where the message box lives during a chat
const askEl = el("ask");
const offlineEl = el("offline");
const confirmDlg = el<HTMLDialogElement>("confirm");
const globeSrc = (document.querySelector(".brand-globe") as HTMLImageElement | null)?.src ?? "";

// The page is in Bangla only (no language button). STR.en stays as a fallback for any missing Bangla text.
const lang = "bn" as Lang;
let maxChars = 20_000;
let siteKey = "";
let guidesUpdated = ""; // YYYY-MM-DD from /api/config
let busy = false;
let lastSend = 0;
let sessionPromise: Promise<void> | null = null;
let turnstileWidget: string | null = null;
let turnstileWaiter: { resolve: (t: string) => void; reject: (e: Error) => void } | null = null;
let conversationId = newId();
let fileMaxBytes = 0; // the largest photo or PDF the server reads (0: none), from /api/config
let voiceMaxSeconds = 0; // the longest voice message the server writes down (0: voice off), from /api/config

/** A photo or PDF waiting to go with the next message. Read only in this page, then sent once. */
interface PendingFile {
  blob: Blob;
  name: string;
  mediaType: string;
  preview?: string; // an object URL for a photo's thumbnail
}
let pendingFile: PendingFile | null = null;

const PHOTO_MAX_SIDE = 1600; // pixels: enough to read a visa or contract, far less data than a phone photo
const READABLE_PHOTOS = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function newId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ---------- language ----------

function t(key: StrKey, vars?: Record<string, string | number>): string {
  let s = STR[lang][key] || STR.en[key] || "";
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

function applyLang(): void {
  document.documentElement.lang = lang;
  document.title = t("title");
  for (const node of document.querySelectorAll<HTMLElement>("[data-i18n]")) {
    node.textContent = t(node.dataset.i18n as StrKey);
  }
  for (const node of document.querySelectorAll<HTMLElement>("[data-i18n-label]")) {
    node.setAttribute("aria-label", t(node.dataset.i18nLabel as StrKey));
  }
  for (const node of document.querySelectorAll<HTMLElement>("[data-i18n-placeholder]")) {
    node.setAttribute("placeholder", t(node.dataset.i18nPlaceholder as StrKey));
  }
  renderAttachment();
  renderWelcome();
}

// Answers follow the page's language button. The choice is sent when it changes and again after "New chat"
// or "Delete my data" (which clear it on the server); if there is no chat yet, before the first message.
let langPending = false;

/** Tells the bot which language to answer in (POST /api/lang), once. A failure tries again next message. */
async function syncLang(): Promise<void> {
  if (!langPending) return;
  const res = await post("/api/lang", { lang }).catch(() => null);
  if (res?.ok) langPending = false;
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// ---------- building blocks (text only, never HTML) ----------

function icon(id: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "pb-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#${id}`);
  svg.appendChild(use);
  return svg;
}

/** The globe beside each reply (design kit: logo/globe.svg, the chat avatar). */
function avatar(): HTMLImageElement {
  const img = document.createElement("img");
  img.src = globeSrc;
  img.alt = t("bot");
  img.width = 36;
  img.height = 36;
  return img;
}

function formatDate(iso: string): string {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  try {
    // English digits everywhere (a project decision over the design kit), with Bangla month names.
    return date.toLocaleDateString(lang === "bn" ? "bn-BD-u-nu-latn" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return iso;
  }
}

// ---------- home screen: one message box in the middle, four tasks, a few example questions ----------

/** The four tasks under the message box. "Ask" only puts the cursor in the box; "photo" needs file reading. */
const TASKS = [
  { id: "ask", icon: "i-ask", label: "task_ask" },
  { id: "visa", icon: "i-visa", label: "check_visa" },
  { id: "company", icon: "i-agency", label: "task_company" },
  { id: "photo", icon: "i-camera", label: "task_photo" },
] as const satisfies readonly { id: string; icon: string; label: StrKey }[];

// Three topics as example questions, picked once per visit so they don't jump when the language changes.
const EXAMPLES = [...TOPICS].sort(() => Math.random() - 0.5).slice(0, 3);

/** One row of shortcuts under the message box, an icon over a short label, like a browser's new-tab page. */
function renderTasks(container: HTMLElement): void {
  container.replaceChildren();
  for (const task of TASKS) {
    if (task.id === "ask") continue; // the box itself is the way to ask
    // The document check isn't offered on the home row until its answers have been checked (Abrar, 20 Dec 2026).
    if (task.id === "photo") continue;
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "home-action";
    b.disabled = busy;
    const label = document.createElement("span");
    label.textContent = t(task.label);
    b.append(icon(task.icon), label);
    b.addEventListener("click", () => {
      void send(t(`check_${task.id}_cmd` as StrKey));
    });
    li.appendChild(b);
    container.appendChild(li);
  }
}

/** Kit .pb-chip: a short question on the chip; the full question is what is sent. */
function renderExamples(container: HTMLElement): void {
  container.replaceChildren();
  for (const topic of EXAMPLES) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pb-chip";
    b.disabled = busy;
    b.textContent = t(`topicc_${topic.id}` as StrKey);
    b.addEventListener("click", () => void send(t(`topicq_${topic.id}` as StrKey)));
    li.appendChild(b);
    container.appendChild(li);
  }
}

/** True while the home screen is up: before the first message, and again after "New chat". */
function atHome(): boolean {
  return feed.querySelector(".home") !== null;
}

/**
 * The message box sits in the home screen (tall, kit .pb-ask) and at the bottom during a chat (one line,
 * .pb-ask.line). Home is page-wide (.pb-wrap); a chat is one reading column (.pb-read).
 */
function placeComposer(): void {
  const slot = feed.querySelector<HTMLElement>('.home [data-slot="composer"]');
  const home = slot !== null;
  document.body.classList.toggle("is-home", home);
  askEl.classList.toggle("line", !home);
  feed.classList.toggle("pb-wrap", home);
  feed.classList.toggle("pb-read", !home);
  const target = slot ?? composerHome;
  if (form.parentElement !== target) {
    const hadFocus = document.activeElement === input;
    target.appendChild(form);
    if (hadFocus) input.focus();
  }
}

function leaveHome(): void {
  feed.querySelector(".home")?.remove();
  placeComposer();
}

// The home screen; rebuilt when the language or the server's settings change, if it is showing.
function renderWelcome(): void {
  const old = feed.querySelector(".home");
  if (!old && feed.childElementCount > 0) return; // a chat is under way: no home screen
  const node = welcomeTpl.content.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
  if (!node) return;
  for (const w of node.querySelectorAll<HTMLElement>("[data-w]")) w.textContent = t(w.dataset.w as StrKey);
  const dateEl = node.querySelector("[data-note-date]");
  if (dateEl) dateEl.textContent = guidesUpdated ? t("noteDate", { date: formatDate(guidesUpdated) }) : "";
  const tasks = node.querySelector<HTMLElement>("[data-tasks]");
  if (tasks) renderTasks(tasks);
  const examples = node.querySelector<HTMLElement>("[data-examples]");
  if (examples) renderExamples(examples);
  for (const b of node.querySelectorAll<HTMLButtonElement>("[data-forget]"))
    b.addEventListener("click", () => forgetBtn.click());
  if (old) {
    // keep the message box: move it out before the old screen goes
    composerHome.appendChild(form);
    old.replaceWith(node);
  } else feed.prepend(node);
  placeComposer();
}

// Bold, https links, and what a phone should open with a tap (links.ts).
const TOKEN_RE = new RegExp(
  String.raw`(${NAMED_LINK_SOURCE}|\[\d{1,2}\](?:\s*\[\d{1,2}\])*|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|https?:\/\/[^\s<>"'\u0060]+|${LINK_SOURCE})`,
  "gu",
);

function safeLink(raw: string): HTMLAnchorElement | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null; // plain http and every other scheme stay as text
    const a = document.createElement("a");
    a.href = url.href;
    a.textContent = raw;
    a.target = "_blank";
    a.rel = "noopener noreferrer nofollow";
    return a;
  } catch {
    return null;
  }
}

// Bot replies use a tiny Markdown subset: **bold**, bare links and line breaks.
/**
 * The sources a sentence used, as ChatGPT and Claude show them: a small chip after it with the first source's name
 * ("প্রথম আলো +1"), teal when every source in it is official. Pointing at it (or the first tap on a phone) shows a
 * card with each source: who published it, its title, the source's own words if short, its date, each opening the
 * page (a video at its minute). Before the sources have come, while the reply is written, it is a plain chip.
 */
function citation(tok: string, notes: Map<string, Source>): HTMLElement {
  const chip = document.createElement("span");
  chip.className = "cite";
  const numbers = [...new Set(tok.match(/\d{1,2}/g) ?? [])];
  const sources = numbers.map((n) => notes.get(n)).filter((s) => s !== undefined);
  const first = sources[0];
  if (!first) {
    chip.textContent = t("sourceChip");
    chip.classList.add("pending");
    return chip;
  }
  // An old official page on http is named but not opened: the page opens only https.
  const a: HTMLElement = safeLink(first.href) ?? document.createElement("span");
  if (a.tagName !== "A") a.tabIndex = 0;
  a.textContent = `${nameAndDate(first).name}${sources.length > 1 ? ` +${sources.length - 1}` : ""}`;
  a.className = "cite-chip";
  if (sources.every((s) => s.official)) chip.classList.add("official");
  a.setAttribute("aria-label", sources.map((s) => s.text).join("; "));
  const card = document.createElement("span");
  card.className = "cite-card";
  card.setAttribute("role", "tooltip");
  for (const source of sources) {
    const link = safeLink(source.href);
    const item: HTMLElement = link ?? document.createElement("span");
    item.className = "cite-item";
    item.replaceChildren();
    const { name, date } = nameAndDate(source);
    const site = document.createElement("span");
    site.className = "cite-site";
    site.textContent = name;
    if (source.official) {
      const checked = document.createElement("span");
      checked.className = "cite-official";
      checked.textContent = `✓ ${t("officialSource")}`;
      site.append(" ", checked);
    }
    item.append(site);
    if (source.title) {
      const says = document.createElement("span");
      says.className = "cite-says";
      says.textContent = source.title;
      item.append(says);
    }
    if (source.quote) {
      const quote = document.createElement("span");
      quote.className = "cite-quote";
      quote.textContent = `«${source.quote}»`;
      item.append(quote);
    }
    const when = document.createElement("span");
    when.className = "cite-date";
    const open = link ? `${t(source.video ? "watchMinute" : "openSource")} ↗` : "";
    when.textContent = [date, open].filter(Boolean).join(" · ");
    item.append(when);
    card.append(item);
  }
  // A phone has no pointing: the first tap shows the card, a source in it opens the page.
  a.addEventListener("click", (e) => {
    if (!coarsePointer.matches || chip.classList.contains("open")) return;
    e.preventDefault();
    for (const other of document.querySelectorAll(".cite.open")) other.classList.remove("open");
    chip.classList.add("open");
  });
  chip.append(a, card);
  return chip;
}

/** "The Daily Star, 13 December 2026" as its name and its date. */
function nameAndDate(source: Source): { name: string; date: string } {
  const at = source.text.lastIndexOf(", ");
  const date = at > 0 ? source.text.slice(at + 2) : "";
  return /\d{4}$/.test(date) ? { name: source.text.slice(0, at), date } : { name: source.text, date: "" };
}

const coarsePointer = window.matchMedia("(hover: none)");
document.addEventListener("click", (e) => {
  if (!(e.target as Element | null)?.closest?.(".cite"))
    for (const open of document.querySelectorAll(".cite.open")) open.classList.remove("open");
});

function appendInline(parent: HTMLElement, line: string, notes: Map<string, Source> = new Map()): void {
  // In the list itself, "[1]" is the item's number, not a citation.
  const listItem = isFootnote(line);
  let last = 0;
  for (const m of line.matchAll(TOKEN_RE)) {
    const at = m.index ?? 0;
    if (at > last) parent.appendChild(document.createTextNode(line.slice(last, at)));
    const tok = m[0];
    const named = namedLink(tok);
    if (/^\[\d{1,2}\]/.test(tok)) {
      parent.appendChild(listItem ? document.createTextNode(tok) : citation(tok, notes));
    } else if (named) {
      // A source in the list (copy and share keep it): its name opens the page; its title shows when pointed at.
      const a = safeLink(named.href);
      if (a) {
        a.textContent = named.text;
        if (named.title) a.title = named.title;
      }
      parent.appendChild(a ?? document.createTextNode(named.text));
    } else if (tok.startsWith("http")) {
      const trimmed = tok.replace(/[.,;:!?)\]]+$/, "");
      parent.appendChild(safeLink(trimmed) ?? document.createTextNode(trimmed));
      if (trimmed.length < tok.length) parent.appendChild(document.createTextNode(tok.slice(trimmed.length)));
    } else if (tok.startsWith("*")) {
      const strong = document.createElement("strong");
      strong.textContent = tok.replace(/^\*{1,2}|\*{1,2}$/g, "");
      parent.appendChild(strong);
    } else {
      const link = linkFor(tok);
      if (link) {
        const a = document.createElement("a");
        a.href = link.href;
        a.textContent = link.text;
        if (link.href.startsWith("https:")) {
          a.target = "_blank";
          a.rel = "noopener noreferrer nofollow";
        }
        parent.appendChild(a);
        if (link.rest) parent.appendChild(document.createTextNode(link.rest));
      } else parent.appendChild(document.createTextNode(tok));
    }
    last = at + tok.length;
  }
  if (last < line.length) parent.appendChild(document.createTextNode(line.slice(last)));
}

function renderRich(target: HTMLElement, text: string): void {
  target.replaceChildren();
  // What copy and share give: the addresses written out, which a named link hides.
  target.dataset.plain = plainReply(text);
  const notes = footnotes(text);
  // The list of sources is in the chips: the page leaves it out, copy and share keep it.
  // A chip goes after the sentence's full stop, as in ChatGPT: "…নিচ্ছে।" then the chip, not before the "।".
  const shown = (notes.size > 0 ? withoutSourceList(text) : text).replace(
    /((?:\s*\[\d{1,2}\])+)([।.!?])(?=\s|$)/gu,
    "$2$1",
  );
  for (const line of shown.split("\n")) {
    const p = document.createElement("p");
    if (line.trim()) appendInline(p, line, notes);
    else p.className = "gap";
    target.appendChild(p);
  }
}

function scrollToEnd(): void {
  chatEl.scrollTop = chatEl.scrollHeight;
}

/**
 * Down toward the end of a reply, but never past its start: on a phone most replies are longer than the screen,
 * and following them to the end left people at the bottom of a reply they had to scroll back up to read. The page
 * stops once the question (or the reply, after a long question) reaches the top. Never scrolls up, and at once:
 * a smooth scroll started on every typed word restarts itself and stutters.
 */
function scrollToward(bubble: HTMLElement): void {
  const row = bubble.closest(".pb-reply") as HTMLElement | null;
  const question = row?.previousElementSibling as HTMLElement | null;
  const anchor =
    question?.classList.contains("pb-you") && question.offsetHeight < chatEl.clientHeight * 0.4
      ? question
      : row;
  const chatTop = chatEl.getBoundingClientRect().top;
  const limit = anchor ? anchor.getBoundingClientRect().top - chatTop + chatEl.scrollTop - 12 : Infinity;
  const to = Math.min(chatEl.scrollHeight - chatEl.clientHeight, limit);
  if (to > chatEl.scrollTop + 1) chatEl.scrollTo({ top: to, behavior: "instant" });
}

/**
 * A reply laid out whole, then shown word by word (typewriter.ts). Each word, with the space after it, is a unit
 * hidden until its turn, and a paragraph stays hidden until its first word, so the bubble grows line by line and
 * nothing already shown moves, re-wraps or turns from "**" into bold.
 */
function typedView(target: () => HTMLElement | null): TypedView {
  let units: HTMLElement[] = [];
  let shown = 0;
  // Follow the typing down unless the person scrolls up themselves; back at the bottom, follow again.
  let follow = true;
  let touchY = 0;
  const wheel = (e: WheelEvent) => {
    if (e.deltaY < 0) follow = false;
  };
  const touchStart = (e: TouchEvent) => {
    touchY = e.touches[0]?.clientY ?? 0;
  };
  const touchMove = (e: TouchEvent) => {
    if ((e.touches[0]?.clientY ?? 0) > touchY + 4) follow = false; // finger moving down: reading back up
  };
  chatEl.addEventListener("wheel", wheel, { passive: true });
  chatEl.addEventListener("touchstart", touchStart, { passive: true });
  chatEl.addEventListener("touchmove", touchMove, { passive: true });
  return {
    render(text) {
      const bubble = target();
      if (!bubble) return 0;
      renderRich(bubble, text);
      units = [];
      shown = 0;
      for (const p of Array.from(bubble.children) as HTMLElement[]) {
        p.dataset.tw = "0";
        if (p.classList.contains("gap")) {
          units.push(p);
          continue;
        }
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        const texts: Text[] = [];
        for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n as Text);
        for (const node of texts) {
          const words = (node.data.match(/\S+\s*|\s+/gu) ?? []).map((w) => {
            const span = document.createElement("span");
            span.dataset.tw = "0";
            span.textContent = w;
            return span;
          });
          node.replaceWith(...words);
          units.push(...words);
        }
      }
      return units.length;
    },
    reveal(count, fade) {
      if (!follow && chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 4) follow = true;
      for (; shown < count && shown < units.length; shown++) {
        const unit = units[shown] as HTMLElement;
        unit.dataset.tw = fade && unit.tagName === "SPAN" ? "1" : "";
        const p = unit.closest("p");
        if (p && p.dataset.tw === "0") p.dataset.tw = "";
      }
      const bubble = target();
      if (follow && bubble) scrollToward(bubble);
      if (shown >= units.length) {
        chatEl.removeEventListener("wheel", wheel);
        chatEl.removeEventListener("touchstart", touchStart);
        chatEl.removeEventListener("touchmove", touchMove);
      }
    },
  };
}

/** How an error looks: no internet (the offline icon) or anything else (take care). */
type ErrorKind = "offline" | "care";

/**
 * A message in the conversation. The person's own: kit .pb-you (pink). Probash's: kit .pb-reply, no bubble, with
 * the globe, the text, and .pb-acts under it (শুনুন first). An error is a kit .pb-note: icon, bold first sentence,
 * then what to do. `bubble` is where the reply's text goes; `meta` is its row of actions.
 */
function addMessage(
  role: "user" | "bot",
  text: string,
  { error, file }: { error?: ErrorKind; file?: PendingFile } = {},
): { row: HTMLElement; bubble: HTMLElement; meta: HTMLElement } {
  if (role === "user") {
    const row = document.createElement("div");
    row.className = "pb-you";
    if (file) row.appendChild(fileTag(file));
    if (text) row.appendChild(document.createTextNode(text));
    feed.appendChild(row);
    scrollToEnd();
    return { row, bubble: row, meta: row };
  }
  const row = document.createElement("article");
  row.className = "pb-reply";
  const body = document.createElement("div");
  const bubble = document.createElement("div");
  const meta = document.createElement("div");
  meta.className = "pb-acts";
  if (error) {
    bubble.className = `pb-note ${error === "offline" ? "" : "care"}`.trim();
    const [first = text, ...more] = text.split(/(?<=[।.!?])\s+/u);
    const p = document.createElement("p");
    const b = document.createElement("b");
    b.textContent = first;
    p.appendChild(b);
    if (more.length) p.appendChild(document.createTextNode(more.join(" ")));
    bubble.append(icon(error === "offline" ? "i-offline" : "i-care"), p);
    body.appendChild(bubble);
  } else {
    bubble.className = "reply-text";
    renderRich(bubble, text);
    if (canSpeak()) meta.appendChild(listenButton(bubble));
    if (navigator.clipboard) meta.appendChild(copyButton(bubble));
    body.append(bubble, meta);
  }
  row.append(avatar(), body);
  feed.appendChild(row);
  scrollToEnd();
  return { row, bubble, meta };
}

/** The photo, PDF or voice message that went with a sent message, inside its pink bubble. */
function fileTag(file: PendingFile): HTMLElement {
  if (file.preview) {
    const img = document.createElement("img");
    img.src = file.preview;
    img.alt = file.name;
    return img;
  }
  const tag = document.createElement("span");
  tag.className = "you-file";
  tag.appendChild(icon(file.mediaType.startsWith("audio/") ? "i-mic" : "i-document"));
  const name = document.createElement("span");
  name.textContent = file.name;
  tag.appendChild(name);
  return tag;
}

/** One button in a reply's .pb-acts: an icon, and words unless it is icon-only (then an aria-label). */
function actButton(iconId: string, label: string, iconOnly = false): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.appendChild(icon(iconId));
  if (iconOnly) {
    b.setAttribute("aria-label", label);
    b.title = label;
  } else {
    const span = document.createElement("span");
    span.textContent = label;
    b.appendChild(span);
  }
  return b;
}

/** Swap a button's icon (copy to check, listen to stop). */
function setIcon(b: HTMLElement, id: string): void {
  b.querySelector("use")?.setAttribute("href", `#${id}`);
}

/**
 * 👍/👎 under the latest factual answer; the server stores it with that answer (/api/rate). A restored answer
 * names its turn; a live one is the latest answer.
 */
function addRating(meta: HTMLElement, turnId?: number): void {
  for (const old of feed.querySelectorAll(".rate")) old.remove();
  const box = document.createElement("span");
  box.className = "rate";
  const ask = document.createElement("span");
  ask.className = "rate-ask";
  ask.textContent = t("rateAsk");
  box.appendChild(ask);
  for (const [rating, ic, labelKey] of [
    ["up", "i-yes", "rateUp"],
    ["down", "i-no", "rateDown"],
  ] as const) {
    const b = actButton(ic, t(labelKey), true);
    b.addEventListener("click", async () => {
      for (const x of box.querySelectorAll("button")) x.disabled = true;
      try {
        const res = await post("/api/rate", turnId === undefined ? { rating } : { rating, turn_id: turnId });
        const data = res.ok ? await readJson(res) : null;
        if (data?.ok !== true) throw new Error("not stored");
        const thanks = document.createElement("span");
        thanks.className = "acts-note";
        thanks.textContent = t(rating === "up" ? "rateThanks" : "rateSorry");
        box.replaceChildren(thanks);
      } catch {
        box.remove(); // a rating that didn't go through isn't worth an error message
      }
    });
    box.appendChild(b);
  }
  meta.appendChild(box);
}

// ---------- read an answer aloud (the phone's own text-to-speech) ----------

/** A voice for the page's language on this phone, if any (Bangla voices are missing on many computers). */
function speechVoice(): SpeechSynthesisVoice | undefined {
  if (!("speechSynthesis" in window)) return undefined;
  return window.speechSynthesis
    .getVoices()
    .find((v) => v.lang.toLowerCase().startsWith(lang === "bn" ? "bn" : "en"));
}

// Phones load their voices after the page; asking once starts that.
if ("speechSynthesis" in window) window.speechSynthesis.getVoices();

function canSpeak(): boolean {
  return speechVoice() !== undefined;
}

/** "Listen" (শুনুন): reads the answer aloud, without its source line; a second tap stops it. */
function listenButton(bubble: HTMLElement): HTMLButtonElement {
  const b = actButton("i-listen", t("listen"));
  const label = b.querySelector("span") as HTMLSpanElement;
  const reset = () => {
    label.textContent = t("listen");
    setIcon(b, "i-listen");
    b.setAttribute("aria-pressed", "false");
  };
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("click", () => {
    const synth = window.speechSynthesis;
    if (b.dataset.speaking) {
      synth.cancel();
      return;
    }
    synth.cancel(); // one answer at a time
    // biome-ignore lint/performance/useDomNodeTextContent: line breaks become pauses
    const text = bubble.innerText.replace(/\n\s*(🎥|📰|📚|(সূত্র|Source)\s*:)[\s\S]*$/u, "").trim();
    const say = new SpeechSynthesisUtterance(text);
    const voice = speechVoice();
    if (voice) {
      say.voice = voice;
      say.lang = voice.lang;
    }
    say.rate = 0.95;
    say.onend = say.onerror = () => {
      delete b.dataset.speaking;
      reset();
    };
    b.dataset.speaking = "1";
    b.setAttribute("aria-pressed", "true");
    label.textContent = t("listenStop");
    setIcon(b, "i-stop");
    synth.speak(say);
  });
  return b;
}

// ---------- voice messages: recorded here, written down by the bot like a WhatsApp voice note ----------

const OGG_OPUS = "audio/ogg;codecs=opus";
let recorder: MediaRecorder | null = null;
let recordTimer = 0;
let recordStart = 0;

function renderMic(): void {
  micBtn.hidden =
    voiceMaxSeconds === 0 || typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia;
}

function clock(s: number): string {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

micBtn.addEventListener("click", () => {
  if (recorder) stopRecording();
  else void startRecording();
});

async function startRecording(): Promise<void> {
  if (busy || recorder) return;
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    const name = err instanceof DOMException ? err.name : "";
    // Blocked by the person or the browser; no microphone; anything else (in-app browsers, for one).
    setStatus(
      t(
        name === "NotAllowedError" || name === "SecurityError"
          ? "voiceDenied"
          : name === "NotFoundError"
            ? "voiceNoMic"
            : "voiceFailed",
      ),
    );
    return;
  }
  // Ogg/Opus where the browser records it (the bot takes it as is); anything else becomes WAV below.
  const rec = MediaRecorder.isTypeSupported(OGG_OPUS)
    ? new MediaRecorder(stream, { mimeType: OGG_OPUS })
    : new MediaRecorder(stream);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  rec.onstop = () => {
    for (const track of stream.getTracks()) track.stop();
    void finishRecording(new Blob(chunks, { type: rec.mimeType }), (Date.now() - recordStart) / 1000);
  };
  recorder = rec;
  recordStart = Date.now();
  rec.start();
  micBtn.setAttribute("aria-pressed", "true");
  micBtn.setAttribute("aria-label", t("voiceStop"));
  setIcon(micBtn, "i-stop");
  setStatus(t("recording", { time: clock(0) }));
  recordTimer = window.setInterval(() => {
    const s = (Date.now() - recordStart) / 1000;
    setStatus(t("recording", { time: clock(s) }));
    if (s >= voiceMaxSeconds) stopRecording();
  }, 250);
}

function stopRecording(): void {
  window.clearInterval(recordTimer);
  const rec = recorder;
  recorder = null;
  micBtn.setAttribute("aria-pressed", "false");
  micBtn.setAttribute("aria-label", t("voice"));
  setIcon(micBtn, "i-mic");
  setStatus("");
  if (rec && rec.state !== "inactive") rec.stop();
}

async function finishRecording(blob: Blob, seconds: number): Promise<void> {
  if (seconds < 1 || blob.size === 0) {
    setStatus(t("voiceShort"));
    return;
  }
  let audio = blob;
  let mediaType = "audio/ogg";
  if (!blob.type.startsWith("audio/ogg")) {
    try {
      audio = await toWav(blob);
      mediaType = "audio/wav";
    } catch {
      setStatus(t("voiceFailed"));
      return;
    }
  }
  await send("", { file: { blob: audio, name: `🎤 ${clock(seconds)}`, mediaType } });
}

/**
 * WebM or MP4 (what most browsers record) as 16 kHz mono WAV, which the transcriber takes: about 32 KB a
 * second, so 2 minutes stay under the 5 MB voice limit.
 */
async function toWav(blob: Blob): Promise<Blob> {
  const ctx = new AudioContext();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
  } finally {
    void ctx.close();
  }
  const rate = 16_000;
  const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * rate)), rate);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const ascii = (at: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i));
  };
  ascii(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  ascii(8, "WAVE");
  ascii(12, "fmt ");
  view.setUint32(16, 16, true); // format chunk size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true); // bytes a second
  view.setUint16(32, 2, true); // bytes a sample
  view.setUint16(34, 16, true); // bits a sample
  ascii(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i] ?? 0));
    view.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
  }
  return new Blob([view], { type: "audio/wav" });
}

/** "Copy" (কপি), then "Copied" (কপি হয়েছে) with a tick for a moment. */
function copyButton(bubble: HTMLElement): HTMLButtonElement {
  const b = actButton("i-copy", t("copy"));
  const label = b.querySelector("span") as HTMLSpanElement;
  b.addEventListener("click", async () => {
    try {
      // innerText, not textContent: it keeps the line breaks between paragraphs.
      // biome-ignore lint/performance/useDomNodeTextContent: line breaks matter when copying
      await navigator.clipboard.writeText(bubble.dataset.plain ?? bubble.innerText);
      label.textContent = t("copied");
      setIcon(b, "i-check");
      setTimeout(() => {
        label.textContent = t("copy");
        setIcon(b, "i-copy");
      }, 1800);
    } catch {
      // copying not allowed here; nothing to do
    }
  });
  return b;
}

/** Working: kit .pb-wait, naming the work (never just dots). Screen readers hear it too (the row is a status). */
function showTyping(label: string): HTMLElement {
  const row = document.createElement("article");
  row.className = "pb-reply";
  row.setAttribute("role", "status");
  const body = document.createElement("div");
  const wait = document.createElement("span");
  wait.className = "pb-wait";
  const step = document.createElement("span");
  step.className = "typing-step";
  step.textContent = label;
  wait.append(document.createElement("i"), step);
  body.appendChild(wait);
  row.append(avatar(), body);
  feed.appendChild(row);
  scrollToEnd();
  return row;
}

/** What the bot starts on: the question, or the photo, paper or voice message sent with it. */
function firstStep(file: PendingFile | null): string {
  if (!file) return t("stepStart");
  if (file.mediaType.startsWith("audio/")) return t("stepVoice");
  if (file.mediaType.startsWith("image/")) return t("stepPhoto");
  return t("stepPdf");
}

/** The steps the server names (ai/answerer.ts, TOOL_STEP), and what the page says for each. */
const STEP_LABEL: Record<string, StrKey | undefined> = {
  reading: "stepReading",
  employers: "stepEmployers",
  searching: "stepSearching",
  people: "stepPeople",
  writing: "stepWriting",
  checking: "stepChecking",
};

/** What the bot is doing now, in the working line. */
function showStep(row: HTMLElement, label: string): void {
  const el = row.querySelector<HTMLElement>(".typing-step");
  if (el) el.textContent = label;
}

function setStatus(text: string): void {
  statusEl.textContent = text || "";
}

// ---------- input ----------

function looksPersonal(text: string): boolean {
  return maskPersonal(text).masked;
}

function refreshInput(): void {
  input.style.height = ""; // empty box: CSS height (one line)
  input.style.overflowY = "";
  if (input.value) {
    input.style.height = "auto";
    const want = input.scrollHeight;
    input.style.height = `${Math.max(42, Math.min(want, 160))}px`;
    if (want > 160) input.style.overflowY = "auto";
  }
  const n = charCount(input.value);
  sendBtn.disabled = busy || (!cleanText(input.value) && !pendingFile) || n > maxChars;
}

function setBusy(on: boolean): void {
  busy = on;
  form.setAttribute("aria-busy", on ? "true" : "false");
  for (const b of document.querySelectorAll<HTMLButtonElement>(".home .pb-task, .home .pb-chip"))
    b.disabled = on;
  attachBtn.disabled = on;
  micBtn.disabled = on;
  newChatBtn.disabled = on;
  forgetBtn.disabled = on;
  refreshInput();
}

input.addEventListener("input", refreshInput);
input.addEventListener("keydown", (e) => {
  // isComposing: don't send while a Bangla keyboard is still building a letter.
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault();
    form.requestSubmit();
  }
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  void send(input.value, { fromInput: true });
});

// ---------- photo or PDF ----------

attachBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  fileInput.value = ""; // choosing the same file again still fires "change"
  if (file) void chooseFile(file);
});

/** Take a chosen photo (made smaller, to save data) or PDF, or say why not. */
async function chooseFile(file: File): Promise<void> {
  setStatus("");
  const mb = Math.floor(fileMaxBytes / (1024 * 1024));
  let chosen: PendingFile | null = null;
  if (file.type === "application/pdf") {
    chosen = { blob: file, name: file.name || "document.pdf", mediaType: file.type };
  } else if (file.type.startsWith("image/")) {
    const small = await shrinkPhoto(file);
    if (small) chosen = { blob: small, name: file.name || "photo.jpg", mediaType: "image/jpeg" };
    else if (READABLE_PHOTOS.includes(file.type))
      chosen = { blob: file, name: file.name || "photo", mediaType: file.type };
  }
  if (!chosen) return setStatus(t("fileType"));
  if (chosen.blob.size > fileMaxBytes) return setStatus(t("fileTooBig", { mb }));
  clearFile();
  if (chosen.mediaType.startsWith("image/")) chosen.preview = URL.createObjectURL(chosen.blob);
  pendingFile = chosen;
  renderAttachment();
  refreshInput();
  input.focus();
}

/** A photo redrawn at most PHOTO_MAX_SIDE pixels on its longest side, as JPEG; undefined if it can't be read. */
async function shrinkPhoto(file: File): Promise<Blob | undefined> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    ctx.fillStyle = "#fff"; // a transparent PNG would turn black as JPEG
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return (await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85))) ?? undefined;
  } catch {
    return undefined;
  }
}

function clearFile(): void {
  if (pendingFile?.preview) URL.revokeObjectURL(pendingFile.preview);
  pendingFile = null;
  renderAttachment();
  refreshInput();
}

/** Kit .pb-file inside the message box: the photo's thumbnail or a paper icon, its name, "never stored", and ✕. */
function renderAttachment(): void {
  attachBtn.hidden = !fileMaxBytes;
  attachmentEl.replaceChildren();
  attachmentEl.hidden = !pendingFile;
  if (!pendingFile) return;
  let thumb: Element;
  if (pendingFile.preview) {
    const img = document.createElement("img");
    img.src = pendingFile.preview;
    img.alt = "";
    thumb = img;
  } else thumb = icon("i-document");
  const text = document.createElement("div");
  const name = document.createElement("b");
  name.textContent = pendingFile.name;
  const note = document.createElement("span");
  note.textContent = t("fileNote");
  text.append(name, note);
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "pb-tool";
  remove.setAttribute("aria-label", t("removeFile"));
  remove.appendChild(icon("i-close"));
  remove.addEventListener("click", () => {
    clearFile();
    input.focus();
  });
  attachmentEl.append(thumb, text, remove);
}

function dataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("read"));
    reader.readAsDataURL(blob);
  });
}

// ---------- server ----------

class HttpError extends Error {
  readonly status: number;
  readonly data: Record<string, unknown> | null;
  constructor(status: number, data: Record<string, unknown> | null) {
    super(String(data?.error ?? status));
    this.status = status;
    this.data = data;
  }
}

async function readJson(res: Response): Promise<Record<string, unknown> | null> {
  try {
    if (!(res.headers.get("content-type") ?? "").includes("application/json")) return null;
    const data = (await res.json()) as unknown;
    return data && typeof data === "object" ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function post(path: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  return fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    cache: "no-store",
    body: JSON.stringify(body),
    signal: signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

async function loadConfig(): Promise<void> {
  try {
    const res = await fetch("/api/config", { credentials: "same-origin", cache: "no-store" });
    const data = res.ok ? await readJson(res) : null;
    if (data) {
      const n = Number(data.max_chars);
      if (Number.isInteger(n) && n > 0 && n <= 5000) {
        maxChars = n;
      }
      if (typeof data.turnstile_site_key === "string" && /^[\w-]{1,100}$/.test(data.turnstile_site_key)) {
        siteKey = data.turnstile_site_key;
      }
      if (typeof data.guides_updated === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.guides_updated)) {
        guidesUpdated = data.guides_updated;
      }
      const voiceMax = Number(data.voice_max_seconds);
      if (Number.isInteger(voiceMax) && voiceMax >= 0 && voiceMax <= 600) {
        voiceMaxSeconds = voiceMax;
        renderMic();
      }
      const fileMax = Number(data.file_max_bytes);
      if (Number.isInteger(fileMax) && fileMax >= 0 && fileMax <= 50 * 1024 * 1024) {
        fileMaxBytes = fileMax;
        renderAttachment();
        renderWelcome();
      }
    }
  } catch {
    // the page still works; the first send will report any problem
  }
  refreshInput();
}

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = TURNSTILE_SRC;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("bot_check")));
    s.onerror = () => reject(new Error("bot_check"));
    document.head.appendChild(s);
  });
}

// A fresh bot-check token (Cloudflare Turnstile). Usually invisible; shows a box only if needed.
async function botCheckToken(): Promise<string> {
  const ts = await loadTurnstile();
  return new Promise((resolve, reject) => {
    turnstileWaiter = { resolve, reject };
    if (turnstileWidget === null) {
      turnstileWidget = ts.render(botCheckEl, {
        sitekey: siteKey,
        appearance: "interaction-only",
        language: "auto",
        callback: (token: string) => {
          turnstileWaiter?.resolve(token);
          turnstileWaiter = null;
        },
        "error-callback": () => {
          turnstileWaiter?.reject(new Error("bot_check"));
          turnstileWaiter = null;
        },
      });
    } else {
      ts.reset(turnstileWidget);
    }
  });
}

function ensureSession(force = false): Promise<void> {
  if (sessionPromise && !force) return sessionPromise;
  sessionPromise = (async () => {
    // The bot check sometimes fails once on a phone (slow network, a timed-out check), then passes:
    // try twice before telling the person.
    for (let attempt = 1; ; attempt++) {
      let token = "";
      if (siteKey) {
        setStatus(t("checking"));
        try {
          token = await botCheckToken();
        } catch (e) {
          if (attempt < 2) continue;
          throw e;
        } finally {
          setStatus("");
        }
      }
      const res = await post("/api/session", { turnstile_token: token });
      if (res.ok) break;
      const data = await readJson(res);
      if (attempt < 2 && data?.error === "bot_check") continue;
      throw new HttpError(res.status, data);
    }
    // A new chat starts in Bangla: tell it if the page is in English.
    if (lang === "en") langPending = true;
    await syncLang();
  })();
  sessionPromise.catch(() => {
    sessionPromise = null;
  });
  return sessionPromise;
}

function errorText(status: number, data: Record<string, unknown> | null): string {
  const code = data?.error;
  if (status === 429) {
    if (data?.scope === "day") return t("dailyLimit");
    if (data?.scope === "ip" || data?.scope === "sessions") return t("ipLimit");
    const s = Math.min(Math.max(Number(data?.retry_after) || 30, 1), 3600);
    return t("rateLimited", { s });
  }
  if (status === 503 || code === "busy") return t("busy");
  if (status === 413 || code === "too_large" || code === "too_long") return t("tooLong", { n: maxChars });
  if (code === "bot_check") return t("botCheck");
  return t("server");
}

function chatBody(text: string, file?: { mediaType: string; url: string; filename: string }) {
  // Only the new message: the server keeps the conversation itself. A photo or PDF goes along as a data URL.
  const parts: Record<string, string>[] = text ? [{ type: "text", text }] : [];
  if (file) parts.push({ type: "file", ...file });
  return {
    id: conversationId,
    trigger: "submit-message",
    messages: [{ id: newId(), role: "user", parts }],
  };
}

async function send(
  raw: string,
  {
    fromInput = false,
    silent = false,
    noNewSession = false,
    file: recorded,
  }: { fromInput?: boolean; silent?: boolean; noNewSession?: boolean; file?: PendingFile } = {},
): Promise<void> {
  await restoring; // the saved conversation first, so a new message goes under it
  const text = cleanText(raw);
  const file = recorded ?? (fromInput ? pendingFile : null);
  if ((!text && !file) || busy) return;
  if (charCount(text) > maxChars) {
    setStatus(t("tooLong", { n: maxChars }));
    return;
  }
  if (fromInput && text && looksPersonal(text)) {
    const ok = await confirmBox({ title: "piiTitle", text: "piiWarn", yes: "piiYes", no: "piiNo" });
    if (!ok) return;
  }
  const now = Date.now();
  if (!silent && now - lastSend < MIN_GAP_MS) return;
  if (!silent) lastSend = now;

  setStatus("");
  setBusy(true);
  if (!silent) {
    if (atHome()) leaveHome();
    addMessage("user", text, file ? { file } : {});
  }
  if (fromInput) {
    input.value = "";
    pendingFile = null; // sent with this message; its thumbnail stays in the sent bubble
    renderAttachment();
    refreshInput();
  }
  let typing: HTMLElement | null = silent ? null : showTyping(firstStep(file));
  let restore = fromInput;
  try {
    // Use the cookie we may already have. Ask for a new session only when the server says there is
    // none, so reloading the page doesn't use up a shared network's session allowance.
    const body = chatBody(
      text,
      file ? { mediaType: file.mediaType, url: await dataUrl(file.blob), filename: file.name } : undefined,
    );
    if (!silent) await syncLang();
    let res = await post("/api/chat", body);
    if (res.status === 401 && !noNewSession) {
      await ensureSession(true);
      res = await post("/api/chat", body);
    }
    if (!res.ok || !res.body) throw new HttpError(res.status, await readJson(res));
    let bubble: HTMLElement | null = null;
    let meta: HTMLElement | null = null;
    // The reply is typed out word by word (typewriter.ts); a hidden tab or reduced motion shows it at once.
    const typer = typewriter(
      typedView(() => bubble),
      { instant: () => document.hidden || reducedMotion.matches },
    );
    let rate = false; // a factual answer: the server flags it, so we may ask 👍/👎 (channels/handler.ts)
    let corrected = false; // the finished reply replaced what was shown while it was written
    const reply = await readReply(
      res.body,
      (soFar) => {
        if (silent) return;
        if (!bubble) {
          typing?.remove();
          typing = null;
          ({ bubble, meta } = addMessage("bot", ""));
          // Screen readers hear the reply once, whole, when it is typed (below), not word by word.
          bubble.setAttribute("aria-hidden", "true");
          bubble.addEventListener("click", () => typer.flush(), { once: true });
        }
        typer.update(soFar);
      },
      (chunk) => {
        if (chunk.type === "data-plan" && chunk.data?.title === "rate") rate = true;
        if (chunk.type === "data-plan" && chunk.data?.title === "replace") corrected = true;
        // What the bot is doing (channels/handler.ts, LiveReply.step), said under the dots until the text comes.
        const step = STEP_LABEL[chunk.data?.title?.replace(/^step:/, "") ?? ""];
        if (chunk.type === "data-plan" && step && typing && !silent) showStep(typing, t(step));
      },
    );
    restore = false;
    if (bubble) {
      await typer.finish();
      const spoken = document.createElement("span");
      spoken.className = "pb-hide";
      // innerText, not textContent: the reply as shown, with its paragraph breaks, no "**", links as their text.
      // biome-ignore lint/performance/useDomNodeTextContent: the line breaks between paragraphs are wanted
      spoken.textContent = (bubble as HTMLElement).innerText;
      (bubble as HTMLElement).before(spoken);
    }
    if (!silent && !reply) addMessage("bot", t("busy"), { error: "care" }); // the server sent nothing back
    if (meta && corrected) {
      const note = document.createElement("span");
      note.className = "acts-note";
      note.textContent = t("corrected");
      (meta as HTMLElement).appendChild(note);
    }
    if (meta && rate) addRating(meta);
  } catch (e) {
    if (!silent) {
      const offline = !(e instanceof HttpError) && !(e instanceof Error && e.message === "bot_check");
      const msg =
        e instanceof HttpError
          ? errorText(e.status, e.data)
          : e instanceof Error && e.message === "bot_check"
            ? t("botCheck")
            : t("network");
      addMessage("bot", msg, { error: offline ? "offline" : "care" });
    }
  } finally {
    typing?.remove();
    if (restore && !input.value) input.value = text; // keep the question so it can be resent
    if (restore && file && !pendingFile) {
      pendingFile = file; // and the file, so it can be resent too
      renderAttachment();
    }
    setBusy(false);
    if (fromInput) input.focus();
  }
}

// ---------- buttons ----------

newChatBtn.addEventListener("click", async () => {
  if (busy) return;
  await send("reset", { silent: true, noNewSession: true }); // clears the server-side memory, if any
  if (lang === "en") langPending = true;
  conversationId = newId();
  setStatus("");
  composerHome.appendChild(form); // out of the old chat before it is cleared
  feed.replaceChildren();
  renderWelcome();
  chatEl.scrollTop = 0;
  input.focus();
});

forgetBtn.addEventListener("click", async () => {
  if (busy) return;
  const ok = await confirmBox({
    title: "confirmForgetTitle",
    text: "confirmForget",
    yes: "forgetYes",
    no: "keep",
    danger: true,
  });
  if (ok)
    void send(t("forgetCommand")).then(() => {
      if (lang === "en") langPending = true;
    });
});

// ---------- confirming: the kit's .pb-dialog, opened with showModal() ----------

/**
 * Asks before something that can't be undone or may expose the person. Resolves true for "yes"; Escape or "no"
 * is false. Deleting data uses the kit's red delete button; anything else keeps "no" as the main button, so the
 * safer choice is the obvious one.
 */
function confirmBox(o: {
  title: StrKey;
  text: StrKey;
  yes: StrKey;
  no: StrKey;
  danger?: boolean;
}): Promise<boolean> {
  const title = el("confirm-title");
  const text = el("confirm-text");
  const yes = el<HTMLButtonElement>("confirm-yes");
  const no = el<HTMLButtonElement>("confirm-no");
  title.textContent = t(o.title);
  text.textContent = t(o.text);
  yes.textContent = t(o.yes);
  no.textContent = t(o.no);
  yes.className = `pb-btn ${o.danger ? "delete" : "second"}`;
  no.className = `pb-btn ${o.danger ? "second" : "main"}`;
  return new Promise((resolve) => {
    const done = (answer: boolean) => {
      yes.onclick = no.onclick = null;
      confirmDlg.onclose = null;
      if (confirmDlg.open) confirmDlg.close();
      resolve(answer);
    };
    yes.onclick = () => done(true);
    no.onclick = () => done(false);
    confirmDlg.onclose = () => done(false);
    confirmDlg.showModal();
    no.focus();
  });
}

// ---------- offline: said above the message box while there is no connection ----------

function renderOnline(): void {
  offlineEl.hidden = navigator.onLine;
}
window.addEventListener("online", renderOnline);
window.addEventListener("offline", renderOnline);

// ---------- the saved conversation: a reload or a new tab in this browser shows it again ----------

const HISTORY_POLL_MS = 3000;
const RESTORE_WAIT_MS = 1500; // the longest the page stays blank waiting for the saved conversation
let restoring: Promise<void> = Promise.resolve();

/** This browser's saved conversation (GET /api/history); null with no session yet (401) or on any failure. */
async function fetchHistory(): Promise<Restored | null> {
  try {
    const res = await fetch("/api/history", {
      credentials: "same-origin",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok ? parseHistory(await readJson(res)) : null;
  } catch {
    return null;
  }
}

/** One saved turn, drawn as a live one is: links, chips, read aloud, copy, and 👍/👎 under the latest answer. */
function showTurn(turn: RestoredTurn): void {
  if (turn.role === "user") {
    addMessage("user", turn.text);
    return;
  }
  const { meta } = addMessage("bot", turn.text);
  if (turn.rate && turn.id !== undefined) addRating(meta, turn.id);
}

/** On load: the saved conversation in place of the home screen, if there is one. */
async function restore(): Promise<void> {
  const saved = await fetchHistory();
  if (!saved || saved.turns.length === 0 || !atHome() || busy) return;
  leaveHome();
  feed.setAttribute("aria-busy", "true"); // screen readers aren't read the whole conversation again
  for (const turn of saved.turns) showTurn(turn);
  feed.removeAttribute("aria-busy");
  scrollToEnd();
  if (saved.pending) void awaitAnswer();
}

/**
 * The page was reloaded while an answer was being written. The server finishes it and saves it whole (nothing of
 * a half-written answer is saved), so show the working line and look again every few seconds until it is there.
 */
async function awaitAnswer(): Promise<void> {
  setBusy(true);
  const typing = showTyping(t("stepWriting"));
  const until = Date.now() + REQUEST_TIMEOUT_MS;
  try {
    while (Date.now() < until) {
      await new Promise((r) => setTimeout(r, HISTORY_POLL_MS));
      const now = await fetchHistory();
      if (now && now.turns.length === 0) return; // cleared from another tab
      const answer = now ? savedAnswer(now) : null;
      if (answer) {
        typing.remove();
        for (const turn of answer) showTurn(turn);
        return;
      }
    }
  } finally {
    typing.remove();
    setBusy(false);
  }
}

// ---------- start ----------

applyLang();
document.body.classList.add("restoring");
restoring = Promise.race([restore(), new Promise<void>((r) => setTimeout(r, RESTORE_WAIT_MS))]).finally(() =>
  document.body.classList.remove("restoring"),
);
renderOnline();
refreshInput();
void loadConfig();
