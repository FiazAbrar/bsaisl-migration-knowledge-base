/**
 * What the bot remembers about a person, shown to them ("what do you know about me", "আমার তথ্য") as a
 * numbered list, so they can remove a wrong fact ("remove 2", "মুছুন ২") without deleting everything.
 * Made by code from the profile card (src/ai/memory.ts), with no AI call. The bot's own notes of what it
 * already told them (`told`) are not shown: they are about the bot's replies, not about the person.
 */
import type { Lang } from "../conversation/i18n.ts";

/** One line of the list: a field, or one entry of a list field. */
export interface MemoryItem {
  field: string;
  index?: number;
  label: string;
  value: string;
}

/** The fields shown, in this order, with their labels. */
const LABELS: Record<string, Record<Lang, string>> = {
  goal: { en: "What you want to do", bn: "আপনি যা করতে চান" },
  destination: { en: "Country", bn: "দেশ" },
  job: { en: "Job or visa", bn: "কাজ বা ভিসা" },
  experience: { en: "Work experience", bn: "কাজের অভিজ্ঞতা" },
  district: { en: "Home district", bn: "নিজের জেলা" },
  stage: { en: "Where you are now", bn: "এখন কোন ধাপে" },
  hasPassport: { en: "Passport", bn: "পাসপোর্ট" },
  oepRegistered: { en: "Registered on OEP", bn: "OEP-তে নিবন্ধন" },
  hasOffer: { en: "Job or visa offer", bn: "চাকরি বা ভিসার প্রস্তাব" },
  moneyPaid: { en: "Money paid", bn: "যত টাকা দিয়েছেন" },
  agency: { en: "Agency or dalal", bn: "এজেন্সি বা দালাল" },
  sex: { en: "You are", bn: "আপনি" },
  worries: { en: "Still open for you", bn: "যা এখনো জানার বাকি" },
  guesses: { en: "My guess (you didn't say it)", bn: "আমার ধারণা (আপনি বলেননি)" },
};

/** The profile's fixed choices, as the person reads them. */
const CHOICES: Record<string, Record<Lang, string>> = {
  thinking: { en: "thinking about it", bn: "ভাবছেন" },
  "talking to an agency or dalal": {
    en: "talking to an agency or dalal",
    bn: "এজেন্সি বা দালালের সঙ্গে কথা বলছেন",
  },
  "papers in progress": { en: "papers in progress", bn: "কাগজপত্র চলছে" },
  "visa received": { en: "visa received", bn: "ভিসা পেয়েছেন" },
  abroad: { en: "abroad", bn: "বিদেশে আছেন" },
  "back home": { en: "back home", bn: "দেশে ফিরেছেন" },
  yes: { en: "yes", bn: "হ্যাঁ" },
  no: { en: "no", bn: "না" },
  woman: { en: "a woman", bn: "নারী" },
  man: { en: "a man", bn: "পুরুষ" },
};

const filled = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/** The profile as a numbered list (numbering starts at 1 when shown). */
export function memoryItems(profile: Record<string, unknown>, lang: Lang): MemoryItem[] {
  const items: MemoryItem[] = [];
  for (const [field, label] of Object.entries(LABELS)) {
    const value = profile[field];
    if (Array.isArray(value)) {
      value.forEach((v, index) => {
        if (filled(v)) items.push({ field, index, label: label[lang], value: v.trim() });
      });
    } else if (filled(value)) {
      items.push({ field, label: label[lang], value: CHOICES[value]?.[lang] ?? value.trim() });
    }
  }
  return items;
}

const TEXT = {
  en: {
    empty:
      "I don't have anything saved about you yet. As you tell me your country, job and situation, I keep a short note so you don't have to repeat it.",
    head: "This is what I remember about you:",
    how: "To remove something wrong, send **remove** and its number, for example **remove 2**. Or just tell me what's right (for example: I want to go to Qatar).",
    erase: "To erase everything: **delete my data**.",
    removed: (what: string) => `Removed: ${what}`,
    notFound: (n: number) => `There is no number ${n} in what I remember. Send **my info** to see the list.`,
  },
  bn: {
    empty:
      "এখনো আপনার সম্পর্কে কিছু সংরক্ষণ করিনি। আপনি দেশ, কাজ বা আপনার অবস্থার কথা বললে ছোট একটা নোট রাখি, যাতে বারবার বলতে না হয়।",
    head: "আপনার সম্পর্কে আমি যা মনে রেখেছি:",
    how: "কোনোটা ভুল হলে **মুছুন** আর নম্বরটা লিখুন, যেমন **মুছুন 2**। অথবা ঠিক তথ্যটা লিখে দিন (যেমন: আমি কাতার যেতে চাই)।",
    erase: "সব মুছতে: **আমার তথ্য মুছে দিন**।",
    removed: (what: string) => `মুছে ফেলেছি: ${what}`,
    notFound: (n: number) => `মনে রাখা তালিকায় ${n} নম্বর নেই। তালিকা দেখতে লিখুন **আমার তথ্য**।`,
  },
} as const;

/** The reply to "what do you know about me". */
export function renderMemory(profile: Record<string, unknown>, lang: Lang): string {
  const t = TEXT[lang];
  const items = memoryItems(profile, lang);
  if (items.length === 0) return `${t.empty}\n${t.erase}`;
  const lines = items.map((item, i) => `${i + 1}. ${item.label}: ${item.value}`);
  return [t.head, ...lines, "", t.how, t.erase].join("\n");
}

/**
 * The profile without item `n` (as numbered by renderMemory), and the reply to send. `profile` is unchanged
 * (undefined) when there is no such item.
 */
export function removeMemoryItem(
  profile: Record<string, unknown>,
  n: number,
  lang: Lang,
): { profile?: Record<string, unknown>; text: string } {
  const t = TEXT[lang];
  const item = memoryItems(profile, lang)[n - 1];
  if (!item) return { text: t.notFound(n) };
  const next = { ...profile };
  if (item.index === undefined) {
    delete next[item.field];
  } else {
    const list = (profile[item.field] as unknown[]).filter((_, i) => i !== item.index);
    if (list.length > 0) next[item.field] = list;
    else delete next[item.field];
  }
  return {
    profile: next,
    text: `${t.removed(`${item.label}: ${item.value}`)}\n\n${renderMemory(next, lang)}`,
  };
}
