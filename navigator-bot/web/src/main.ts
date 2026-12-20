/* Migration Navigator web chat.
 *
 * Safety rules for this file:
 * - Text from the visitor or the server is only ever placed with textContent or createTextNode.
 *   Never innerHTML, outerHTML, insertAdjacentHTML or document.write.
 * - Links in replies are rebuilt as <a> elements only for https URLs, opened with rel="noopener noreferrer".
 * - Icons are fixed shapes in index.html, referenced by fixed ids from this file; nothing from the server.
 * - No keys live here: the page talks only to its own server (/api/...), which holds the secrets.
 */
import { followUpChoices } from "../../src/conversation/buttons.ts";
import { charCount, cleanText, maskPersonal } from "../../src/conversation/safeguards.ts";
import {
  footnotes,
  isFootnote,
  LINK_SOURCE,
  linkFor,
  NAMED_LINK_SOURCE,
  namedLink,
  plainReply,
  type Source,
} from "./links.ts";
import { readReply } from "./stream.ts";
import { CHECKS, type Lang, STR, type StrKey, TOPICS } from "./strings.ts";
import { type TypedView, typewriter } from "./typewriter.ts";

const MIN_GAP_MS = 1500; // shortest time between two sends from this page
const REQUEST_TIMEOUT_MS = 90_000;
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SVG_NS = "http://www.w3.org/2000/svg";

interface Country {
  slug: string;
  en: string;
  bn: string;
}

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
const langBtn = el<HTMLButtonElement>("lang-toggle");
const langLabel = el("lang-label");
const themeBtn = el<HTMLButtonElement>("theme-toggle");
const sidebar = el("sidebar");
const scrim = el("scrim");
const menuBtn = el<HTMLButtonElement>("menu-btn");
const menuCloseBtn = el<HTMLButtonElement>("menu-close");
const guideChip = el<HTMLButtonElement>("guide-chip");
const themeIcon = document.getElementById("theme-icon") as unknown as SVGUseElement;
const newChatBtn = el<HTMLButtonElement>("new-chat");
const forgetBtn = el<HTMLButtonElement>("forget");
const botCheckEl = el("bot-check");
const welcomeTpl = el<HTMLTemplateElement>("tpl-welcome");
const sideTopics = document.querySelector<HTMLElement>('[data-topics="list"]');
const sideChecks = document.querySelector<HTMLElement>('[data-checks="list"]');
const attachBtn = el<HTMLButtonElement>("attach");
const micBtn = el<HTMLButtonElement>("mic");
const fileInput = el<HTMLInputElement>("file-input");
const attachmentEl = el("attachment");

let lang: Lang = loadLang();
let maxChars = 20_000;
let siteKey = "";
let countries: Country[] = [];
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

function loadLang(): Lang {
  try {
    const saved = localStorage.getItem("navigator.lang");
    if (saved === "en" || saved === "bn") return saved;
  } catch {
    // storage blocked: fall back to Bangla
  }
  return "bn";
}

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
  langLabel.textContent = t("langButton");
  langBtn.setAttribute("lang", lang === "bn" ? "en" : "bn");
  langBtn.setAttribute("aria-label", t("langLabel"));
  renderTopics(sideTopics, "row");
  renderChecks(sideChecks, "row");
  renderAttachment();
  renderWelcome();
  showTheme();
}

langBtn.addEventListener("click", () => {
  lang = lang === "bn" ? "en" : "bn";
  try {
    localStorage.setItem("navigator.lang", lang);
  } catch {
    // not saved; still applies to this visit
  }
  applyLang();
  langPending = true;
  void syncLang();
});

// Answers follow the page's language button. The choice is sent when it changes and again after "New chat"
// or "Delete my data" (which clear it on the server); if there is no chat yet, before the first message.
let langPending = false;

/** Tells the bot which language to answer in (POST /api/lang), once. A failure tries again next message. */
async function syncLang(): Promise<void> {
  if (!langPending) return;
  const res = await post("/api/lang", { lang }).catch(() => null);
  if (res?.ok) langPending = false;
}

// ---------- colour theme: follow the phone, light or dark ----------

type Theme = "system" | "light" | "dark";
const THEMES: Theme[] = ["system", "light", "dark"];
const THEME_ICON: Record<Theme, string> = { system: "i-auto", light: "i-sun", dark: "i-moon" };
const THEME_LABEL: Record<Theme, StrKey> = { system: "themeSystem", light: "themeLight", dark: "themeDark" };

function currentTheme(): Theme {
  const theme = document.documentElement.getAttribute("data-theme");
  return theme === "light" || theme === "dark" ? theme : "system";
}

function showTheme(): void {
  const theme = currentTheme();
  themeIcon?.setAttribute("href", `#${THEME_ICON[theme]}`);
  themeBtn.setAttribute("aria-label", t(THEME_LABEL[theme]));
  themeBtn.setAttribute("title", t(THEME_LABEL[theme]));
}

themeBtn.addEventListener("click", () => {
  const next = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length] ?? "system";
  if (next === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", next);
  try {
    if (next === "system") localStorage.removeItem("navigator.theme");
    else localStorage.setItem("navigator.theme", next);
  } catch {
    // not saved; still applies to this visit
  }
  showTheme();
});

// ---------- menu (phones): the sidebar slides in ----------

const narrow = window.matchMedia("(max-width: 1023px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function openMenu(): void {
  sidebar.classList.add("open");
  scrim.hidden = false;
  menuBtn.setAttribute("aria-expanded", "true");
  menuCloseBtn.focus();
}

function closeMenu(returnFocus = true): void {
  if (!sidebar.classList.contains("open")) return;
  sidebar.classList.remove("open");
  scrim.hidden = true;
  menuBtn.setAttribute("aria-expanded", "false");
  if (returnFocus) menuBtn.focus();
}

menuBtn.addEventListener("click", openMenu);
menuCloseBtn.addEventListener("click", () => closeMenu());
scrim.addEventListener("click", () => closeMenu());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
narrow.addEventListener("change", () => closeMenu(false));

// ---------- the country list ----------

guideChip.addEventListener("click", () => {
  const section = feed.querySelector('[data-section="countries"]');
  if (!section) return;
  section.scrollIntoView({ block: "center" });
  section.querySelector<HTMLElement>(".country")?.focus({ preventScroll: true });
});

// ---------- building blocks (text only, never HTML) ----------

function icon(id: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#${id}`);
  svg.appendChild(use);
  return svg;
}

function avatar(): HTMLElement {
  const a = document.createElement("span");
  a.className = "avatar";
  a.setAttribute("aria-hidden", "true");
  a.appendChild(icon("i-compass"));
  return a;
}

function renderTopics(container: HTMLElement | null, kind: "row" | "card"): void {
  if (!container) return;
  container.replaceChildren();
  for (const topic of TOPICS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = kind === "row" ? "topic-row" : "topic-card";
    b.disabled = busy;
    const ic = document.createElement("span");
    ic.className = "topic-icon";
    ic.appendChild(icon(topic.icon));
    const label = document.createElement("span");
    label.textContent = t(`topic_${topic.id}` as StrKey);
    b.append(ic, label);
    b.addEventListener("click", () => {
      closeMenu(false);
      void send(t(`topicq_${topic.id}` as StrKey));
    });
    container.appendChild(b);
  }
}

/** The check buttons: the company and visa checks start with their words; "photo" opens the file picker. */
function renderChecks(container: HTMLElement | null, kind: "row" | "card"): void {
  if (!container) return;
  container.replaceChildren();
  for (const check of CHECKS) {
    if (check.id === "photo" && !fileMaxBytes) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.className = kind === "row" ? "topic-row" : "topic-card";
    b.disabled = busy;
    const ic = document.createElement("span");
    ic.className = "topic-icon";
    ic.appendChild(icon(check.icon));
    const label = document.createElement("span");
    label.textContent = t(`check_${check.id}` as StrKey);
    b.append(ic, label);
    b.addEventListener("click", () => {
      closeMenu(false);
      if (check.id === "photo") fileInput.click();
      else void send(t(`check_${check.id}_cmd` as StrKey));
    });
    container.appendChild(b);
  }
}

function renderCountries(container: HTMLElement): void {
  container.replaceChildren();
  for (const c of countries) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "country";
    b.disabled = busy;
    const name = lang === "bn" ? c.bn : c.en;
    b.textContent = name;
    b.addEventListener("click", () => void send(name));
    container.appendChild(b);
  }
  const section = container.closest<HTMLElement>(".welcome-section");
  if (section) section.hidden = countries.length === 0;
}

function formatDate(iso: string): string {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  try {
    return date.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return iso;
  }
}

// The welcome card sits at the top of the conversation; it is rebuilt when the language changes.
function renderWelcome(): void {
  const node = welcomeTpl.content.firstElementChild?.cloneNode(true) as HTMLElement | undefined;
  if (!node) return;
  for (const w of node.querySelectorAll<HTMLElement>("[data-w]")) w.textContent = t(w.dataset.w as StrKey);
  const dateEl = node.querySelector("[data-note-date]");
  if (dateEl) dateEl.textContent = guidesUpdated ? t("noteDate", { date: formatDate(guidesUpdated) }) : "";
  const grid = node.querySelector<HTMLElement>("[data-countries]");
  if (grid) renderCountries(grid);
  renderTopics(node.querySelector<HTMLElement>('[data-topics="grid"]'), "card");
  renderChecks(node.querySelector<HTMLElement>('[data-checks="grid"]'), "card");
  const old = feed.querySelector(".welcome");
  if (old) old.replaceWith(node);
  else feed.prepend(node);
}

// Bold, https links, and what a phone should open with a tap (links.ts).
const TOKEN_RE = new RegExp(
  String.raw`(${NAMED_LINK_SOURCE}|\[\d\]|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*|https?:\/\/[^\s<>"'\u0060]+|${LINK_SOURCE})`,
  "gu",
);

function formatTime(d: Date): string {
  try {
    return d.toLocaleTimeString(lang === "bn" ? "bn-BD" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
}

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
 * A citation in the text, as on Wikipedia: a small raised "[1]". Pointing at it (or the first tap on a phone) shows
 * the paper, the date and what the article says; clicking it, or "open" in the card, opens the article. Before the
 * list of sources has come, it is the number alone.
 */
function citation(tok: string, source: Source | undefined): HTMLElement {
  const sup = document.createElement("sup");
  sup.className = "cite";
  const a = source ? safeLink(source.href) : null;
  if (!source || !a) {
    sup.textContent = tok;
    return sup;
  }
  a.textContent = tok;
  a.setAttribute("aria-label", `${source.text}${source.title ? `: ${source.title}` : ""}`);
  const card = document.createElement("span");
  card.className = "cite-card";
  card.setAttribute("role", "tooltip");
  const name = document.createElement("strong");
  name.textContent = source.text;
  card.append(name);
  if (source.title) {
    const says = document.createElement("span");
    says.className = "cite-says";
    says.textContent = source.title;
    card.append(says);
  }
  const open = safeLink(source.href);
  if (open) {
    open.textContent = `${t("openSource")} ↗`;
    open.className = "cite-open";
    card.append(open);
  }
  // A phone has no pointing: the first tap shows the card, the link in it opens the article.
  a.addEventListener("click", (e) => {
    if (!coarsePointer.matches || sup.classList.contains("open")) return;
    e.preventDefault();
    for (const other of document.querySelectorAll("sup.cite.open")) other.classList.remove("open");
    sup.classList.add("open");
  });
  sup.append(a, card);
  return sup;
}

const coarsePointer = window.matchMedia("(hover: none)");
document.addEventListener("click", (e) => {
  if (!(e.target as Element | null)?.closest?.("sup.cite"))
    for (const open of document.querySelectorAll("sup.cite.open")) open.classList.remove("open");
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
    if (/^\[\d\]$/.test(tok)) {
      parent.appendChild(
        listItem ? document.createTextNode(tok) : citation(tok, notes.get(tok.slice(1, -1))),
      );
    } else if (named) {
      // A news source in the list: its name opens the page; what it says shows when pointed at.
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
  for (const line of text.split("\n")) {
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
  const row = bubble.closest(".msg") as HTMLElement | null;
  const question = row?.previousElementSibling as HTMLElement | null;
  const anchor =
    question?.classList.contains("msg-user") && question.offsetHeight < chatEl.clientHeight * 0.4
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

function addMessage(
  role: "user" | "bot",
  text: string,
  { error = false, file }: { error?: boolean; file?: PendingFile } = {},
): { row: HTMLElement; bubble: HTMLElement; meta: HTMLElement } {
  const row = document.createElement("div");
  row.className = `msg msg-${role}${error ? " msg-error" : ""}`;
  const body = document.createElement("div");
  body.className = "msg-body";
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  if (role === "bot") renderRich(bubble, text);
  else bubble.textContent = text;
  if (file) bubble.appendChild(fileTag(file));
  const meta = document.createElement("div");
  meta.className = "meta";
  const who = document.createElement("span");
  who.textContent = role === "user" ? t("you") : t("bot");
  const now = new Date();
  const time = document.createElement("time");
  time.dateTime = now.toISOString();
  time.textContent = formatTime(now);
  meta.append(who, document.createTextNode("·"), time);
  if (role === "bot" && !error && navigator.clipboard) meta.appendChild(copyButton(bubble));
  if (role === "bot" && !error) meta.appendChild(shareButton(bubble));
  if (role === "bot" && !error && canSpeak()) meta.appendChild(listenButton(bubble));
  body.append(bubble, meta);
  if (role === "bot") row.appendChild(avatar());
  row.appendChild(body);
  feed.appendChild(row);
  scrollToEnd();
  return { row, bubble, meta };
}

/** The line under a sent message naming the photo or PDF that went with it. */
function fileTag(file: PendingFile): HTMLElement {
  const tag = document.createElement("span");
  tag.className = "msg-file";
  if (file.preview) {
    const img = document.createElement("img");
    img.src = file.preview;
    img.alt = "";
    tag.appendChild(img);
  } else tag.appendChild(icon(file.mediaType.startsWith("audio/") ? "i-mic" : "i-clip"));
  const name = document.createElement("span");
  name.textContent = file.name;
  tag.appendChild(name);
  return tag;
}

/** "Send on WhatsApp": opens WhatsApp with the answer and this page's address, for the person to send on. */
function shareButton(bubble: HTMLElement): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "copy-btn";
  const label = document.createElement("span");
  label.textContent = t("share");
  b.append(icon("i-share"), label);
  b.addEventListener("click", () => {
    // biome-ignore lint/performance/useDomNodeTextContent: line breaks matter in the shared text
    const text = `${(bubble.dataset.plain ?? bubble.innerText).slice(0, 1800)}\n\n${location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  });
  return b;
}

/**
 * The answer's numbered follow-up choices ("…reply **1** …, **2** …") as buttons under it, read the same way
 * as on WhatsApp (src/conversation/buttons.ts). A tap sends the digit. Only the latest answer has them.
 */
function addChoices(bubble: HTMLElement, reply: string): void {
  const choices = followUpChoices(reply);
  if (choices.length < 2) return;
  const box = document.createElement("div");
  box.className = "choices";
  for (const c of choices) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "choice-btn";
    b.textContent = c.label;
    b.addEventListener("click", () => void send(c.digit));
    box.appendChild(b);
  }
  bubble.after(box);
  scrollToward(bubble);
}

/** 👍/👎 under the latest factual answer; the server stores it with that answer (/api/rate). */
function addRating(meta: HTMLElement): void {
  for (const old of feed.querySelectorAll(".rate")) old.remove();
  const box = document.createElement("span");
  box.className = "rate";
  const ask = document.createElement("span");
  ask.textContent = t("rateAsk");
  box.appendChild(ask);
  for (const [rating, ic, labelKey] of [
    ["up", "i-up", "rateUp"],
    ["down", "i-down", "rateDown"],
  ] as const) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "rate-btn";
    b.setAttribute("aria-label", t(labelKey));
    b.title = t(labelKey);
    b.appendChild(icon(ic));
    b.addEventListener("click", async () => {
      for (const x of box.querySelectorAll("button")) x.disabled = true;
      try {
        const res = await post("/api/rate", { rating });
        const data = res.ok ? await readJson(res) : null;
        if (data?.ok !== true) throw new Error("not stored");
        box.replaceChildren(document.createTextNode(t(rating === "up" ? "rateThanks" : "rateSorry")));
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

/** "Listen": reads the answer aloud, without its source line; a second tap stops it. */
function listenButton(bubble: HTMLElement): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "copy-btn";
  const ic = icon("i-speak");
  const label = document.createElement("span");
  label.textContent = t("listen");
  b.append(ic, label);
  const reset = () => {
    label.textContent = t("listen");
    ic.firstElementChild?.setAttribute("href", "#i-speak");
  };
  b.addEventListener("click", () => {
    const synth = window.speechSynthesis;
    if (b.dataset.speaking) {
      synth.cancel();
      return;
    }
    synth.cancel(); // one answer at a time
    // biome-ignore lint/performance/useDomNodeTextContent: line breaks become pauses
    const text = bubble.innerText.replace(/\n\s*(🎥|📰|(সূত্র|Source)\s*:)[\s\S]*$/u, "").trim();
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
    label.textContent = t("listenStop");
    ic.firstElementChild?.setAttribute("href", "#i-stop");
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
  micBtn.classList.add("recording");
  micBtn.setAttribute("aria-label", t("voiceStop"));
  micBtn.querySelector("use")?.setAttribute("href", "#i-stop");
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
  micBtn.classList.remove("recording");
  micBtn.setAttribute("aria-label", t("voice"));
  micBtn.querySelector("use")?.setAttribute("href", "#i-mic");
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

function copyButton(bubble: HTMLElement): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "copy-btn";
  const ic = icon("i-copy");
  const label = document.createElement("span");
  label.textContent = t("copy");
  b.append(ic, label);
  b.addEventListener("click", async () => {
    try {
      // innerText, not textContent: it keeps the line breaks between paragraphs.
      // biome-ignore lint/performance/useDomNodeTextContent: line breaks matter when copying
      await navigator.clipboard.writeText(bubble.dataset.plain ?? bubble.innerText);
      label.textContent = t("copied");
      ic.firstElementChild?.setAttribute("href", "#i-check");
      setTimeout(() => {
        label.textContent = t("copy");
        ic.firstElementChild?.setAttribute("href", "#i-copy");
      }, 1800);
    } catch {
      // copying not allowed here; nothing to do
    }
  });
  return b;
}

function showTyping(): HTMLElement {
  const row = document.createElement("div");
  row.className = "msg msg-bot";
  row.setAttribute("role", "status");
  row.setAttribute("aria-label", t("typing"));
  const bubble = document.createElement("div");
  bubble.className = "bubble typing";
  for (let i = 0; i < 3; i++) bubble.appendChild(document.createElement("span"));
  const body = document.createElement("div");
  body.className = "msg-body";
  body.appendChild(bubble);
  row.append(avatar(), body);
  feed.appendChild(row);
  scrollToEnd();
  return row;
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

/** What the bot is doing, beside the typing dots; screen readers hear it too (the row is a status). */
function showStep(row: HTMLElement, label: string): void {
  let el = row.querySelector<HTMLElement>(".typing-step");
  if (!el) {
    el = document.createElement("span");
    el.className = "typing-step";
    row.querySelector(".bubble")?.appendChild(el);
  }
  el.textContent = label;
  row.setAttribute("aria-label", label);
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
  for (const b of document.querySelectorAll<HTMLButtonElement>(".country, .topic-card, .topic-row"))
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

/** The chip above the message box: the photo's thumbnail or "PDF", its name, "never stored", and ✕. */
function renderAttachment(): void {
  attachBtn.hidden = !fileMaxBytes;
  attachmentEl.replaceChildren();
  attachmentEl.hidden = !pendingFile;
  if (!pendingFile) return;
  const thumb = document.createElement("span");
  thumb.className = "att-thumb";
  if (pendingFile.preview) {
    const img = document.createElement("img");
    img.src = pendingFile.preview;
    img.alt = "";
    thumb.appendChild(img);
  } else thumb.textContent = "PDF";
  const text = document.createElement("span");
  text.className = "att-text";
  const name = document.createElement("span");
  name.className = "att-name";
  name.textContent = pendingFile.name;
  const note = document.createElement("small");
  note.textContent = t("fileNote");
  text.append(name, note);
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "icon-btn att-remove";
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

function validCountry(c: unknown): c is Country {
  const x = c as Country;
  return (
    !!x &&
    typeof x.slug === "string" &&
    typeof x.en === "string" &&
    typeof x.bn === "string" &&
    x.en.length <= 60 &&
    x.bn.length <= 60
  );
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
        renderChecks(sideChecks, "row");
        renderAttachment();
      }
      if (Array.isArray(data.countries)) {
        countries = data.countries.filter(validCountry).slice(0, 40);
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
  const text = cleanText(raw);
  const file = recorded ?? (fromInput ? pendingFile : null);
  if ((!text && !file) || busy) return;
  if (charCount(text) > maxChars) {
    setStatus(t("tooLong", { n: maxChars }));
    return;
  }
  if (fromInput && text && looksPersonal(text) && !window.confirm(t("piiWarn"))) return;
  const now = Date.now();
  if (!silent && now - lastSend < MIN_GAP_MS) return;
  if (!silent) lastSend = now;

  setStatus("");
  setBusy(true);
  if (!silent) {
    for (const old of feed.querySelectorAll(".choices")) old.remove();
    addMessage("user", text, file ? { file } : {});
  }
  if (fromInput) {
    input.value = "";
    pendingFile = null; // sent with this message; its thumbnail stays in the sent bubble
    renderAttachment();
    refreshInput();
  }
  let typing: HTMLElement | null = silent ? null : showTyping();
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
      spoken.className = "sr-only";
      // innerText, not textContent: the reply as shown, with its paragraph breaks, no "**", links as their text.
      // biome-ignore lint/performance/useDomNodeTextContent: the line breaks between paragraphs are wanted
      spoken.textContent = (bubble as HTMLElement).innerText;
      (bubble as HTMLElement).before(spoken);
    }
    if (!silent && !reply) addMessage("bot", t("busy"), { error: true }); // the server sent nothing back
    if (bubble) addChoices(bubble, reply);
    if (meta && corrected) {
      const note = document.createElement("span");
      note.className = "corrected";
      note.textContent = t("corrected");
      (meta as HTMLElement).appendChild(note);
    }
    if (meta && rate) addRating(meta);
  } catch (e) {
    if (!silent) {
      const msg =
        e instanceof HttpError
          ? errorText(e.status, e.data)
          : e instanceof Error && e.message === "bot_check"
            ? t("botCheck")
            : t("network");
      addMessage("bot", msg, { error: true });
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
  closeMenu(false);
  await send("reset", { silent: true, noNewSession: true }); // clears the server-side memory, if any
  if (lang === "en") langPending = true;
  conversationId = newId();
  setStatus("");
  feed.replaceChildren();
  renderWelcome();
  chatEl.scrollTop = 0;
  input.focus();
});

forgetBtn.addEventListener("click", () => {
  if (busy) return;
  if (window.confirm(t("confirmForget")))
    void send(t("forgetCommand")).then(() => {
      if (lang === "en") langPending = true;
    });
});

// ---------- start ----------

applyLang();
refreshInput();
void loadConfig();
