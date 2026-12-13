/**
 * "Answer in English" and "answer in Bangla". Answers are in Bangla unless the person asks for English; the
 * choice is kept (users.reply_lang) until they ask for Bangla again or delete their data. Only a request
 * counts: a question about English ("do I need an English test?") changes nothing.
 */
import type { Lang } from "./i18n.ts";

const ENGLISH = String.raw`(?:english|engl[ie]sh|inglish|ingli[sh]h?|ingre[jz]i|ইংরেজি|ইংরেজী|ইংলিশ|ইংলিশ)`;
const BANGLA = String.raw`(?:bangla|bengali|bangali|বাংলা)`;

/** The request forms, for one language's word. */
function requests(word: string): RegExp[] {
  const end = String.raw`\s*(?:$|[.?!,।])`;
  return [
    // The whole message: "English", "in English please", "English only", "Banglay", "ইংরেজিতে".
    new RegExp(
      String.raw`^(?:(?:please|plz|pls|only)\s+)?(?:in\s+)?${word}(?:e|a|y|te|ey|তে|য়|য়|ে)?(?:\s+(?:please|plz|pls|only|language))?$`,
      "u",
    ),
    // "reply in English", "can you answer me in English", "explain this in Bangla".
    new RegExp(
      String.raw`\b(?:reply|answer|respond|write|speak|talk|explain|tell|say|text|chat|continue)(?:\s+(?:me|to|us|back|it|this|that|please|pls|plz|now|only|all|everything|from|on))*\s+(?:in|into)\s+${word}\b`,
      "u",
    ),
    // "can you speak English?", "do you understand English".
    new RegExp(
      String.raw`\b(?:can|could|do|will)\s+you\s+(?:speak|understand|talk|write|reply|answer)\s+(?:in\s+)?${word}\b`,
      "u",
    ),
    // "...? English please", "in English only." at the end of a longer message.
    new RegExp(
      String.raw`(?:^|[.?!,।\n]\s*)(?:(?:please|plz|pls)\s+)?(?:in\s+)?${word}\s+(?:please|plz|pls|only)${end}`,
      "u",
    ),
    // Banglish: "english e bolen", "englishe uttor den", "bangla te likhen".
    new RegExp(
      String.raw`${word}\s*(?:e|a|y|te|ey)?\s+(?:bolen|bolo|bolun|bol|likhen|likho|likhun|lekhen|uttor|answer|reply|dao|den|din|kotha\s+(?:bolen|bolo|bolun)|bujhan|bujhao|bujhiye|janan)(?![\p{L}\p{M}])`,
      "u",
    ),
    // Bangla script: "ইংরেজিতে বলুন", "বাংলায় উত্তর দিন".
    new RegExp(
      `${word}(?:তে|য়|য়|ে)?\\s*(?:বলুন|বলেন|বলো|বল|লিখুন|লিখেন|লেখো|লিখো|উত্তর|জবাব|দিন|দেন|দাও|কথা\\s*(?:বলুন|বলেন|বলো)|বুঝিয়ে|বুঝান|জানান)(?![\\p{L}\\p{M}])`,
      "u",
    ),
  ];
}

/** A question that also names the language: it asks for both, so it is answered (never only a request). */
function withQuestion(word: string): RegExp[] {
  return [
    // "explain the Saudi cost in English", "tell me the steps in Bangla please".
    new RegExp(
      String.raw`^(?:(?:please|plz|pls|can you|could you)\s+)?(?:explain|tell|say|write|give|answer|reply|describe|show)\b.{0,200}\b(?:in|into)\s+${word}(?:\s+(?:please|plz|pls))?\s*[.!?]?$`,
      "u",
    ),
  ];
}

// REQUESTS are removed from a message to see if anything else is asked; ASKS also include the forms that
// carry a question.
const REQUESTS: Record<Lang, RegExp[]> = { en: requests(ENGLISH), bn: requests(BANGLA) };
const ASKS: Record<Lang, RegExp[]> = {
  en: [...REQUESTS.en, ...withQuestion(ENGLISH)],
  bn: [...REQUESTS.bn, ...withQuestion(BANGLA)],
};

// Words that can sit around a language request without asking anything else.
const FILLER =
  /\b(?:please|plz|pls|kindly|can|could|you|me|to|in|now|from|on|onwards|the|only|ok|okay|sir|bhai|vai|apni|apnar|ki|ekhon|theke|ektu|language|reply|answer|talk|speak|write|with|i|want|need|would|like|prefer|uttor|den|din|dao|diben|deben|koren|korun|bolen|bolun)\b|দয়া|করে|প্লিজ|এখন|থেকে|একটু|ভাই|আপনি|কি|স্যার|পারবেন|পারেন|চাই|ভাষায়|ভাষায়|উত্তর|দিন|দেন|দাও|দেবেন|দিবেন|করুন|করেন|বলুন|বলেন/gu;

function normalise(text: string): string {
  return text.normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ");
}

/** The language the message asks for, or undefined if it asks for none. */
export function languageAsked(text: string): Lang | undefined {
  const t = normalise(text);
  if (!t || t.length > 600) return undefined;
  for (const lang of ["en", "bn"] as const) if (ASKS[lang].some((re) => re.test(t))) return lang;
  return undefined;
}

/** True when the message asks for a language and nothing else ("English please", "বাংলায় বলুন"). */
export function onlyAsksLanguage(text: string): boolean {
  const lang = languageAsked(text);
  if (!lang) return false;
  let rest = normalise(text);
  for (const re of REQUESTS[lang]) rest = rest.replace(re, " ");
  rest = rest.replace(new RegExp(lang === "en" ? ENGLISH : BANGLA, "gu"), " ").replace(FILLER, " ");
  return !/\p{L}/u.test(rest);
}
