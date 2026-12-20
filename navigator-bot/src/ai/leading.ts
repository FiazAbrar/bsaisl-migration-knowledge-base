/**
 * Someone at the start ("I want to work in a shop in Malaysia, what do I need to do?") is led one step at a time
 * (see GUIDE_THEM in tools.ts). The guides are full of prices, dates and what happened to others, and the model kept
 * passing them on however it was told not to, so a reply to such a person is checked here, and edited once.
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

/** For a first reply that named one step and stopped. */
export const NO_ROAD =
  "A first draft told them one step and left out the rest of the way. They asked what they have to do: after saying " +
  "whether they can go and what the work is, describe the whole way in one paragraph, from the government's list to " +
  "BMET clearance and the flight, each part with what it is for. Then one sentence with the main papers, and that you " +
  "can give the full list whenever they want it. Then one question. No news, no dates, no warnings.";

const REGISTERED =
  /(?:regist\w*|নিবন্ধন|রেজিস্ট্রেশন|oep)[^।\n]{0,20}(?:kor(?:s|ch|e)|hoi|ase|ache|কর(?:ছ|েছ|স)|হয়|হয়|আছে)/iu;

/** What to add when a reply says "register" and not where, with what or for how much. Undefined: nothing. */
export function registeringLeftOut(
  reply: string,
  question: string,
  turns: readonly Turn[],
  how: string | undefined,
): string | undefined {
  if (!how || /oep\.gov\.bd\/employee|employee\.oep/.test(reply)) return undefined;
  if (turns.some((t) => t.role === "bot" && t.text.includes("employee.oep"))) return undefined;
  if (
    [question, ...turns.filter((t) => t.role === "user").map((t) => t.text)].some((t) => REGISTERED.test(t))
  )
    return undefined;
  return `Explain how to register on OEP in three or four joined sentences, in place of any summary of the whole way: why it comes first, what to have ready, the web address, the fee if it is given here, and what they will have at the end. From the guide:\n"""${how}"""`;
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
 * full. Told to give "the next step only", the bot put off a man who asked twice for the list of papers, and the edit
 * below cut the list out of the reply it had ready (18 Dec 2026).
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
const NEWS =
  /news report|YouTube|ইউটিউব|খবরে এসেছে|শ্রমিকরা বলছেন|reports? say|খবর অনুযায়ী|খবর অনুযায়ী|তথ্য অনুযায়ী|তথ্য অনুযায়ী|ভিডিও|\b20[12]\d\b/u;
/** Lakhs, five figures of taka, or an amount in foreign money. A step's own fee (Tk 200, Tk 4,025) is fine. */
const BIG_MONEY = /লাখ|\d{2,3},\d{3}\s*টাকা|\b(?:RM|SR|QR|AED|KD|OMR|S\$|USD)\s?\d/u;
const NOT_IN_GUIDE = /(?:গাইডে[^।\n]{0,60}নেই|আলাদা (?:কোনো |করে )[^।\n]{0,40}নেই)/u;
const WOMEN = /নারী|মহিলা|মেয়ে|মেয়ে/u;
const SAYS_WOMAN = /নারী|মহিলা|মেয়ে|মেয়ে|স্ত্রী|\b(?:mohila|meye|nari|bou|woman|female|wife|girl)/iu;
const MAX_WORDS = 150;

/** An earlier reply told them of a rule about women. */
export function womenTold(turns: readonly Turn[]): boolean {
  return turns.some((t) => t.role === "bot" && WOMEN.test(t.text));
}

const body = (reply: string) => reply.split(/^[ \t]*\**[ \t]*(?:সূত্র|Source)/mu)[0] ?? reply;
const wordsIn = (text: string) => text.trim().split(/\s+/).length;
/** Lines of a list. Numbered ones too: a "•" list is numbered before it is sent and saved (numberedBullets). */
const bullets = (text: string) => (text.match(/^\s*(?:[-•*]|\d+\.)\s/gm) ?? []).length;

/** "করুন … লিখুন … দিন" in a row reads like a teacher. "15 দিন" is fifteen days; a warning about money may be firm. */
const ORDER =
  /(?<!\d\s?)(?<![\p{L}\p{M}])(?:করুন|লিখুন|দিন|খুলুন|রাখুন|নিন|চাপুন|যান|দেখুন|আনুন|পাঠান|নামান)(?![\p{L}\p{M}])/gu;
const TWO_IN_ONE = /(?:,\s*(?:আর|নাকি কেউ)|\sএবং)\s[^।?\n]*\?/u;

/** "পাসপোর্ট আছে কি, আর তার মেয়াদ কত?" asks two things: the first is kept. Done here, as the edit missed it. */
export function oneQuestion(reply: string): string {
  return reply.replace(
    /([^।?\n]*(?<!\p{L})(?:কি|কী|কত|কোন|কে|কোথায়|কোথায়)(?!\p{L})[^।?\n]*?),\s*(?:আর|এবং)\s[^।?\n]*\?/gu,
    "$1?",
  );
}

/** How a reply should sound, whoever it goes to: no row of orders, and one question. */
function manner(text: string): string[] {
  const out: string[] = [];
  const orders = [...new Set([...text.matchAll(ORDER)].map((m) => m[0].trim()))];
  if ((text.match(ORDER) ?? []).length >= 2)
    out.push(
      `These sound like orders from a teacher: ${orders.join(", ")}. Say the same things the way an officer helps a visitor: "… লাগবে", "… করে নিতে পারেন", "… করলে হবে", "… পাওয়া যায়". Only a warning about losing money or a passport stays firm, once.`,
    );
  if (
    /বিনা খরচে|বিনামূল্যে|ফ্রি(?! ভিসা)/u.test(text) &&
    /নিবন্ধন/u.test(text) &&
    /20[02]\s*টাকা|Tk 20[02]/.test(text)
  )
    out.push(
      "Registering on OEP has a government fee, so never call it free. Say that the fee is all they pay for it, and to nobody else.",
    );
  if ((text.match(/\?/g) ?? []).length > 1 || TWO_IN_ONE.test(text))
    out.push(
      "Keep one question only, about one thing, at the end: about them or their next step, not whether they are a man or a woman.",
    );
  return out;
}

const MAX_LIST_WORDS = 280;
const MAX_REST_WORDS = 190;
const POLICE = /পুলিশ ক্লিয়ারেন্স|পুলিশ ক্লিয়ারেন্স/u;
const OFFER = /প্রস্তাব|অফার|চাকরি (?:ঠিক|পাকা|নিশ্চিত|পাওয়া|পাওয়া|পেলে)/u;

/** What to change in a reply that gives what they asked for. The list itself is never cut: see keepsTheList. */
export function listChanges(
  reply: string,
  alreadyHasIt = false,
  /** What the guides said, to see whether the agency asks for photos. */
  guide = "",
): string[] {
  const text = body(reply);
  const out = manner(text);
  if (POLICE.test(text) && !OFFER.test(text))
    out.push(
      "Where it speaks of the police clearance, say it is applied for once they have a real job offer, because it stays valid only for a few months. If it says to begin the clearance early or first, take that out; the passport is the one to start on now.",
    );
  if (!alreadyHasIt && bullets(text) >= 5 && /white[- ]background photo/i.test(guide) && !/সাদা/u.test(text))
    out.push(
      "Add one line to the list, after the passport: photos on a white background, which the agency asks for.",
    );
  if (alreadyHasIt && (bullets(text) >= 5 || wordsIn(text) > MAX_REST_WORDS)) {
    out.push(
      "They have this list from your last reply. Put no list in this one: write three short paragraphs, at most 150 words in all. First, in one sentence, that the list they have stands. Then the order things are done in, and how long the slow ones take. Then what they pay themselves in all and to whom, what the agency does, and the most it may charge next to what people really pay, if the reply has both. Leave out what each paper is for, age limits, how the skill test works, what the job pays, how long a debt takes to repay, corrections of an earlier reply, and advice they didn't ask for; the NID is something they have, not a step. A paper missing from the list they have is named in one sentence.",
    );
    return out;
  }
  if (wordsIn(text) > MAX_LIST_WORDS)
    out.push(
      `Make it shorter, about 180 words. Every line of the list stays, each with its name, fee and web address, in at most 15 words. Shorten or drop what is said around the list, and anything said twice.`,
    );
  return out;
}

/** An edit may shorten the lines of a list, not lose one. */
export function keepsTheList(before: string, after: string): boolean {
  return bullets(body(after)) >= bullets(body(before));
}

/** They want everything at once, so what it costs belongs in the reply too. */
export function wantsAll(message: string): boolean {
  return ALL_OF_IT.test(message) && !PAPERS.test(message);
}

/** Everything about going, with no word of the agency's charge: the largest cost by far. */
export function chargeLeftOut(reply: string, agencyCharge: string | undefined): string | undefined {
  if (!agencyCharge || /লাখ|lakh/iu.test(body(reply))) return undefined;
  return `The largest cost is missing. Add, right after their own fees, in one or two sentences: the most an agency may take in all, and what people really pay (one figure and one range; if the lines say news report, say in plain words that it is reported, "খবরে এসেছে"). From the guide:\n"""${agencyCharge}"""`;
}

/**
 * They have the list of papers from an earlier reply, and now ask for everything at once: the rest, not the list
 * again. Only that message: any later question used to count, and "What happens if I'm laid off?" got "the list I
 * gave you stands" (18 Dec 2026).
 */
export function hasTheList(message: string, turns: readonly Turn[]): boolean {
  return wantsAll(message) && turns.some((t) => t.role === "bot" && bullets(body(t.text)) >= 5);
}

/** What has to come out of a reply to someone who is starting, as instructions for the edit. Empty: send it. */
export function notAskedFor(
  reply: string,
  question: string,
  shown: boolean,
  /** A rule that shuts out women, if no earlier reply has told them. */
  womenRule?: string,
): string[] {
  const text = body(reply);
  const out: string[] = [];
  const money = ASKS_MONEY.test(question);
  // A date on which a fee changes is part of the fee.
  const news = text.split(/(?<=[।?])|\n/u).filter((s) => NEWS.test(s) && !/ফি(?!\p{L})/u.test(s));
  if (!money && news.length > 0)
    out.push(
      `Say these without any date, year, news, video or count of people, or leave them out if nothing they need is left. If the way is open or shut, it is so "এখন":\n${news.map((s) => `  "${s.trim()}"`).join("\n")}`,
    );
  if (!money && BIG_MONEY.test(text))
    out.push("Take out prices, pay and debts. Keep only the fee of the one step being explained.");
  if (/[^।\n]*(?:ভুল ছিল|ভুল বলেছি|ঠিক ছিল না)/u.test(text))
    out.push(
      "Take out the sentences that say something in an earlier reply was wrong: it came from the guide. Put nothing in their place.",
    );
  // A clearance is good for months only, so it waits for an offer; the passport is what to start on.
  // The first reply is told to say it waits for an offer: said that way, there is nothing to change.
  if (!shown && POLICE.test(text) && !OFFER.test(text))
    out.push(
      "If it tells them to get or start a police clearance or a medical now, change that: the passport is the one to start on now. The police clearance and the medical come once they have a real job offer, because they stay valid only for a few months.",
    );
  if (!shown && /বয়স|বয়স/u.test(text) && !WOMEN.test(text) && !/boyos|age\b|বয়স|বয়স/iu.test(question))
    out.push("Take out the age limit: they didn't ask, and it comes later.");
  if (NOT_IN_GUIDE.test(text)) out.push("Take out the remark that the guide has nothing on their job.");
  if ((text.match(/^\s*(?:[-•*]|\d\.)\s/gm) ?? []).length >= 2)
    out.push(
      "Write the bullets and numbers as two or three short paragraphs of ordinary sentences that lead into each other (প্রথমে, এরপর, তারপর). Keep everything they say, with each web address.",
    );
  // "নারীদের নেওয়া হয়" (Jordan's garment work) is who the job is for, and stays.
  const shutsOutWomen = text
    .split(/[।\n]/u)
    .some((s) => WOMEN.test(s) && /নেই|নয়|নয়|(?<!\p{L})না(?!\p{L})/u.test(s));
  if (!shown && shutsOutWomen && !SAYS_WOMAN.test(question))
    out.push("Take out what it says about women: they didn't ask, and it comes in the next reply.");
  if (shown && womenRule && !WOMEN.test(text))
    out.push(
      `Add this in one or two short sentences before the question at the end, as something to know if they are a woman: who says it, what they say and why. "${womenRule}"`,
    );
  out.push(...manner(text));
  if (wordsIn(text) > (shown && out.length > 0 ? MAX_WORDS - 40 : MAX_WORDS))
    out.push(
      "Make the whole reply shorter, at most 120 words with everything above in it: keep the one step they should do now, and what it is for.",
    );
  return out;
}

export const EDITOR = `You edit one WhatsApp reply, in Bangla or in English (keep its language), from BRAC's migration help desk to a person in Bangladesh who wants to work abroad. Make exactly the changes listed and leave the rest of the wording as it is. Add no new fact, number, name or promise beyond what a change gives you. Never take out something the person asked for. What an office says stays that office's word, never turned into your own advice. Keep every web address, phone number, office name and fee, the reason for each step, the question at the end and the source line at the bottom, unchanged. It should read as a courteous, well-informed officer talking to someone across the desk: ordinary spoken Bangla, full sentences that lead into each other, polite (করে নিতে পারেন, লাগবে), never orders or scolding. English digits. Answer with the finished reply only.`;

/** The message that goes to the editor. */
export function editRequest(reply: string, question: string, changes: readonly string[]): string {
  return `Their message:\n${question}\n\nThe reply:\n${reply}\n\nChanges:\n${changes.map((c) => `- ${c}`).join("\n")}`;
}

const SAME_FOR_ALL = [
  'At most one "?" in the whole reply, about one thing, with no "আর", "এবং", "নাকি কেউ" or "and" joining a second question to it.',
  'At most one sentence gives an order (করুন, দিন, নিন, যান, দেখুন, রাখুন, লিখুন, খুলুন, পাঠান, আনুন); every other one offers: "করে নিতে পারেন", "লাগবে", "করলে হবে", "পাওয়া যায়".',
  'Registering on OEP is never called free ("বিনা খরচে", "ফ্রি"): its fee is all they pay, and to nobody else.',
];

const NOT_THEIR_QUESTION = [
  'Unless they asked about money: no year, no "news report", "খবর", "ভিডিও", "YouTube" or "তথ্য অনুযায়ী" (a date on which a fee changes may stay with that fee); and no amount in lakh, no taka amount of 10,000 or more, no amount in foreign money.',
  "No line begins with a bullet or a number: paragraphs only.",
  'Nothing says an earlier reply was wrong ("ভুল ছিল", "ভুল বলেছি"), and nothing says the guide has no part on their job.',
];

/**
 * What code looks for in a finished reply to someone finding their way (the checks in this file), said to the model
 * before it writes. Until 20 Dec 2026 the model heard of these only when a draft failed one: 9 of 10 such replies were
 * edited by a second call, and 3 of 41 written again, while the person waited. Keep each line next to its check.
 */
export function checkedAfter(kind: "first" | "next" | "asked", hasTheList = false): string {
  const lines =
    kind === "asked"
      ? [
          ...SAME_FOR_ALL,
          "Where the police clearance is named, the same sentence says it is applied for after a real job offer (চাকরির প্রস্তাব পেলে), never early or first.",
          'If "what_it_costs" above gives the agency\'s charge, the reply has it, in lakh.',
          hasTheList
            ? "No list in this reply (fewer than 5 list lines), and at most 170 words."
            : "A full list of papers has a line for photos on a white background, if the text above asks for them. At most 200 words; no line of the list is dropped to get there.",
        ]
      : kind === "first"
        ? [
            "It names BMET clearance and the flight: the way is told to its end.",
            ...NOT_THEIR_QUESTION,
            "If the police clearance is named, the same sentence says it comes after a real job offer (চাকরির প্রস্তাব পেলে).",
            "No age limit unless they gave their age, and no rule about women unless they said who they are.",
            ...SAME_FOR_ALL,
            "At most 110 words.",
          ]
        : [
            ...NOT_THEIR_QUESTION,
            'If "how_to_register" is above and they haven\'t said they are registered, the reply gives its web address in full.',
            'If "rule_for_women" is above and no earlier reply told them, the reply has it.',
            ...SAME_FOR_ALL,
            "At most 130 words.",
          ];
  return `Before you send, hold your draft against this list, line by line, and rewrite whatever fails. Code checks every line after you write; a reply that fails one is written again or edited by someone who hasn't read the guides, while the person waits:\n${lines.map((l) => `- ${l}`).join("\n")}`;
}
