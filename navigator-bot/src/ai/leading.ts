/**
 * Who is being led one step at a time ("I want to work in a shop in Malaysia, what do I need to do?"), and who asked
 * for something in particular, told from their words and the conversation so far (see guideThem and askedFor in
 * tools.ts).
 */
import type { Turn } from "../memory/store.ts";

/**
 * It goes through the whole way, to the clearance and the flight. In English too: without it every English reply to
 * someone starting out was asked for again, and no later reply knew the way had been shown (20 Dec 2026).
 */
export function showsRoad(text: string): boolean {
  return (
    /ক্লিয়ারেন্স|ক্লিয়ারেন্স|ছাড়পত্র|ছাড়পত্র|\bclearance\b/iu.test(text) &&
    /ফ্লাইট|বিমান|উড়|উড়|\b(?:flight|fly|plane)\b/iu.test(text)
  );
}

/** The way to the plane has been laid out in an earlier reply. */
export function roadShown(turns: readonly Turn[]): boolean {
  return turns.some((t) => t.role === "bot" && showsRoad(t.text));
}

const WANTS_TO_GO =
  /(?:যেতে|করতে)\s*(?:চাই|চাচ্ছি|চাইতেছি|ইচ্ছা)|(?:jaite|jete|korte|jaibar)\s*(?:chai|cai|chacchi|icc?ha)|want to (?:go|work)|(?:jabo|যাবো|যাব)(?![\p{L}])/iu;
/** An offer, a payment, a visa in hand or trouble: something to look at before leading anyone anywhere. */
const HAS_MORE =
  /লাখ|ভিসা|দালাল|এজেন্সি|চায়|চায়|নিছে|নিয়েছে|দিতে হবে|দিয়েছি|অফার|বেতন|সমস্যা|বিপদ|পালা|দেশে ফির|ফেরত|chay|nise|niche|niyeche|dite hobe|disi|dici|diyechi|lakh|lak\b|visa|dalal|agency|offer|beton|salary|problem|bipod|palai|ferot|fire|which|naki|নাকি|ভালো হবে|bhalo hobe|valo hobe/iu;

const ASKS =
  /[?？]|(?<!\p{L})(?:কী|কি|কত|কোথায়|কোথায়|কীভাবে|কিভাবে|কেন|কখন|কবে)(?!\p{L})|\b(?:ki|koto|kothay|kivabe|kibhabe|keno|kokhon|kobe|how|what|where|when|why)\b/iu;

/** "What now?" is a request for the next step, not for a list or a fact. */
const WHAT_NEXT =
  /(?:ekhon|erpor|tarpor|akhon|এখন|এরপর|তারপর)\s*(?:ami\s*|আমি\s*)?(?:ki|কী|কি)(?!\p{L})|(?:ki|কী|কি)\s*(?:korbo|koro?bo|koroni[yo]|korte hobe|kora lagbe|করব|করবো|করতে হবে|করণীয়|করণীয়)/iu;
const PAPERS = /document|docs?\b|papers?\b|kagoj|kagoz|কাগজ|ডকুমেন্ট|নথি/iu;
const IS_IT_REAL =
  /asol|real|fake|nokol|check|jachai|dekhab|thik (?:ase|ache)|আসল|নকল|যাচাই|দেখাব|ঠিক (?:আছে|কি)/iu;
const ALL_OF_IT =
  /eksathe|ek sathe|ekshathe|in total|full list|\b(?:shob|sob|all)\b|একসাথে|একসঙ্গে|সব (?:তথ্য|কাগজ|কিছু|বল)|পুরো/iu;

/**
 * They asked for something in particular: the papers, everything at once, or a question on the way. It is answered in
 * full. Told to give "the next step only", the bot put off a man who asked twice for the list of papers (18 Dec 2026).
 */
export function asksForIt(message: string, turns: readonly Turn[]): boolean {
  if (PAPERS.test(message)) return !IS_IT_REAL.test(message);
  if (!roadShown(turns) || HAS_MORE.test(message)) return false;
  // "Everything at once, with the costs" names money and is still a request for everything: taken for someone
  // starting out, it got "first register on OEP" and no agency charge (test of 20 Dec 2026).
  if (ALL_OF_IT.test(message)) return true;
  return !ASKS_MONEY.test(message) && ASKS.test(message) && !WHAT_NEXT.test(message);
}

/** They were shown the steps, and this answers the question at the end of them ("I work in a shop in Cumilla"). */
export function answersUs(message: string, turns: readonly Turn[]): boolean {
  return roadShown(turns) && !ASKS.test(message) && !HAS_MORE.test(message);
}

/** "I want to go, what do I need to do?", told by their words: the model's own label was sometimes left out. */
export function wantsToGo(question: string): boolean {
  return WANTS_TO_GO.test(question) && !HAS_MORE.test(question) && !PAPERS.test(question);
}

const ASKS_MONEY =
  /খরচ|বেতন|কত|koto|দাম|ধার|ঋণ|লোন|(?:টাকা|taka)\s*(?:lag|dit|dib|dei|লাগ|দিতে|দেব)|khoro?ch|beton|salary|cost|loan|\brin\b|dhar|lakh|lak\b/iu;
const body = (reply: string) => reply.split(/^[ \t]*\**[ \t]*(?:সূত্র|Source)/mu)[0] ?? reply;
/** Lines of a list, numbered ones too: a reply may write its list either way. */
const bullets = (text: string) => (text.match(/^\s*(?:[-•*]|\d+\.)\s/gm) ?? []).length;

/** They want everything at once, so what it costs belongs in the reply too. */
export function wantsAll(message: string): boolean {
  return ALL_OF_IT.test(message) && !PAPERS.test(message);
}

/**
 * They have the list of papers from an earlier reply, and now ask for everything at once: the rest, not the list
 * again. Only that message: any later question used to count, and "What happens if I'm laid off?" got "the list I
 * gave you stands" (18 Dec 2026).
 */
export function hasTheList(message: string, turns: readonly Turn[]): boolean {
  return wantsAll(message) && turns.some((t) => t.role === "bot" && bullets(body(t.text)) >= 5);
}
