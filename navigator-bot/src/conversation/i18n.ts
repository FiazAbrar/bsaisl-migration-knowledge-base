/**
 * Every fixed message the bot sends, in English and Bangla. With AI answers on, everything is in Bangla, as
 * the answers are (prompts/system.md, Language); in test mode these texts go by the script of the message:
 * Bangla script gets Bangla, anything else English (Conversation.replyLang). Numbers use English digits, as
 * the AI answers do. Texts are Markdown (`**bold**`); each channel converts it to its own format.
 */

import type { RefusalReason } from "../guard/guard.ts";
import { MAX_CHARS } from "../guard/guard.ts";

export type Lang = "en" | "bn";

/** Bangla script anywhere in the message means Bangla. */
export function detectLang(text: string): Lang {
  return /[ঀ-৿]/.test(text) ? "bn" : "en";
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export function bnDigits(n: number | string): string {
  return String(n).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export const HELP_LINE: Record<Lang, string> = {
  en: "For urgent help, call 16135 (free from Bangladesh) or +880 9610102030 from abroad.",
  bn: "জরুরি সাহায্যের জন্য ফোন করুন 16135 (বাংলাদেশ থেকে বিনামূল্যে), বিদেশ থেকে +880 9610102030।",
};

/** What the bot can do here, so the examples and buttons offer only what is switched on. */
export interface Abilities {
  company: boolean;
  visa: boolean;
  files: boolean;
  voice: boolean;
}

interface Messages {
  welcome: (countries: string) => string;
  /** The examples sent for "help" (commands.ts), ending with the urgent-help numbers. */
  help: (can: Abilities) => string;
  /** Above the greeting's buttons (conversation/buttons.ts), and their labels (20 characters at most). */
  menuAsk: string;
  menuCompany: string;
  menuVisa: string;
  menuHelp: string;
  privacy: (link: string | undefined) => string;
  deleted: string;
  reset: string;
  /** After "English please" or "বাংলায় বলুন" (conversation/language.ts), in the language now chosen. */
  langSet: string;
  whichCountry: (countries: string) => string;
  testMode: string;
  guideChosen: (guide: string) => string;
  welcomeBack: (guide: string) => string;
  noMatch: (guide: string) => string;
  closest: (guide: string) => string;
  sendText: string;
  /** sendText when the bot can read photos and PDFs. */
  sendTextOrFile: string;
  /** History note for a file that wasn't read. */
  fileNote: string;
  tooLong: string;
  personalRemoved: string;
  error: string;
  refusal: Record<RefusalReason, string>;
  /** Above the follow-up choice buttons (conversation/buttons.ts). */
  choose: string;
  /** "Was this useful?" and its two buttons (20 characters at most), then the replies to a tap. */
  rateAsk: string;
  rateYes: string;
  rateNo: string;
  rateThanks: string;
  rateSorry: string;
}

export const MESSAGES: Record<Lang, Messages> = {
  en: {
    welcome: (countries) =>
      "Hello! I answer questions about going abroad to work, from BRAC's guides for Bangladeshi workers.\n" +
      `I have guides for: ${countries}.\n` +
      "Ask your question with the country, for example: **How much does it cost to go to Malaysia?**\n" +
      "To check a company or a visa, and for more examples, send **help**.\n" +
      "Send **reset** to start over, or **delete my data** to erase your history.",
    help: (can) =>
      [
        "Some ways to use me:",
        "• Ask a question in Bangla, Banglish or English, for example: **How much does it cost to go to Malaysia?** or **dalal 3 lakh chaiche, thik ache?**",
        can.company
          ? "• **check company**: I look up the foreign employer in the official company register."
          : "",
        can.visa ? "• **check visa**: I help you check that your visa is real." : "",
        can.files ? "• Send a **photo or PDF** of a job offer, contract or visa, and I'll check it." : "",
        can.voice ? "• Send your question as a **voice message**." : "",
        "Say the country, the job, and whether you are a man or a woman: the answer will fit you better.",
        "Answers in Bangla: **Bangla**. Start over: **reset**. Erase your data: **delete my data**.",
        HELP_LINE.en,
      ]
        .filter(Boolean)
        .join("\n"),
    menuAsk: "Tap one, or type your question:",
    menuCompany: "Check a company",
    menuVisa: "Check a visa",
    menuHelp: "Examples",
    privacy: (link) =>
      "Privacy: to help you next time, I keep a short note about your situation for 12 months after your last " +
      "message, and our messages for 90 days. Never send your NID, passport or bank details. " +
      `Send **delete my data** at any time to erase everything.${link ? ` More: ${link}` : ""}`,
    deleted: "Your conversation history with this bot has been deleted.",
    reset: "OK, let's start again. Which country are you asking about?",
    langSet: "OK, I'll answer in English from now on. To switch back to Bangla, send **Bangla**.",
    whichCountry: (countries) => `Which country are you asking about? I have guides for: ${countries}.`,
    testMode: "(Test mode: AI answers are not connected yet.)",
    guideChosen: (guide) => `OK, the **${guide}** guide. What would you like to know?`,
    welcomeBack: (guide) =>
      `Hello again! We were talking about the **${guide}** guide. Ask your question, or name another country. For examples, send **help**.`,
    noMatch: (guide) =>
      `Guide: **${guide}**. I couldn't find a section that matches your words. Try other words, or English keywords.`,
    closest: (guide) => `Closest sections in the **${guide}** guide:`,
    sendText: "Please send your question as a text message.",
    sendTextOrFile:
      "Please send your question as a text message. I can also check a photo, screenshot or PDF of a job offer, contract, visa or company-register result.",
    fileNote: "[Sent a document]",
    tooLong: `Please send a shorter question, under ${MAX_CHARS} characters.`,
    personalRemoved:
      "For your safety, I removed what looked like an ID, passport, card or phone number from your message. Never share these in a chat.",
    error: "Sorry, something went wrong. Please try again in a minute.",
    choose: "Tap to choose:",
    rateAsk: "Was this answer useful?",
    rateYes: "Yes",
    rateNo: "No",
    rateThanks: "Thank you!",
    rateSorry: "Thank you for telling us. Write what was missing or wrong, and I'll try again.",
    refusal: {
      minute: "You're sending messages very fast. Please wait a minute, then ask again.",
      day: `You've reached today's limit of questions. Please come back tomorrow. ${HELP_LINE.en}`,
      ip: `Too many questions are coming from your network today. Please try again tomorrow. ${HELP_LINE.en}`,
      sessions: `Too many new chats are coming from your network. Please try again in an hour. ${HELP_LINE.en}`,
      budget: `The Navigator is very busy today. Please try again tomorrow. ${HELP_LINE.en}`,
      busy: `The Navigator is very busy right now. Please try again in a minute. ${HELP_LINE.en}`,
    },
  },
  bn: {
    welcome: (countries) =>
      "হ্যালো! বিদেশে কাজে যাওয়া নিয়ে আপনার প্রশ্নের উত্তর দিই, বাংলাদেশি কর্মীদের জন্য ব্র্যাকের গাইড থেকে।\n" +
      `যেসব দেশের গাইড আছে: ${countries}।\n` +
      "দেশের নামসহ প্রশ্ন লিখুন, যেমন: **মালয়েশিয়া যেতে কত টাকা লাগে?**\n" +
      "কোম্পানি বা ভিসা যাচাই করতে আর আরও উদাহরণ দেখতে **সাহায্য** লিখুন।\n" +
      "নতুন করে শুরু করতে **reset** লিখুন, আর আপনার সব তথ্য মুছতে **আমার তথ্য মুছে দিন** লিখুন।",
    help: (can) =>
      [
        "যেভাবে আমাকে ব্যবহার করতে পারেন:",
        "• বাংলা, Banglish বা English-এ প্রশ্ন করুন, যেমন: **মালয়েশিয়া যেতে কত টাকা লাগে?** বা **dalal 3 lakh chaiche, thik ache?**",
        can.company
          ? "• **কোম্পানি যাচাই** লিখুন: বিদেশের নিয়োগকর্তার কোম্পানি সরকারি নিবন্ধন তালিকায় আছে কি না দেখব।"
          : "",
        can.visa ? "• **ভিসা যাচাই** লিখুন: আপনার ভিসা আসল কি না যাচাই করতে সাহায্য করব।" : "",
        can.files ? "• চাকরির অফার, চুক্তি বা ভিসার **ছবি বা PDF** পাঠান, আমি সেটা যাচাই করব।" : "",
        can.voice ? "• **ভয়েস মেসেজে** প্রশ্ন বলতে পারেন।" : "",
        "কোন দেশ, কী কাজ, আর আপনি নারী না পুরুষ, লিখলে উত্তর আপনার সঙ্গে বেশি মিলবে।",
        "উত্তর ইংরেজিতে চাইলে: **English**। নতুন করে শুরু: **reset**। সব তথ্য মুছতে: **আমার তথ্য মুছে দিন**।",
        HELP_LINE.bn,
      ]
        .filter(Boolean)
        .join("\n"),
    menuAsk: "বোতাম চাপুন, অথবা প্রশ্ন লিখুন:",
    menuCompany: "কোম্পানি যাচাই",
    menuVisa: "ভিসা যাচাই",
    menuHelp: "উদাহরণ দেখুন",
    privacy: (link) =>
      "গোপনীয়তা: পরের বার সাহায্য করতে আপনার অবস্থা নিয়ে একটি ছোট নোট আপনার শেষ বার্তার পর 12 মাস, " +
      "আর আমাদের বার্তাগুলো 90 দিন রাখা হয়। কখনো আপনার এনআইডি, পাসপোর্ট বা ব্যাংকের তথ্য পাঠাবেন না। " +
      `সব মুছতে যেকোনো সময় **আমার তথ্য মুছে দিন** লিখুন।${link ? ` বিস্তারিত: ${link}` : ""}`,
    deleted: "এই বটের সঙ্গে আপনার কথোপকথন ও তথ্য মুছে ফেলা হয়েছে।",
    reset: "ঠিক আছে, নতুন করে শুরু করি। কোন দেশ নিয়ে জানতে চান?",
    langSet: "ঠিক আছে, এখন থেকে বাংলায় উত্তর দেব। ইংরেজিতে চাইলে **English** লিখুন।",
    whichCountry: (countries) => `কোন দেশ নিয়ে জানতে চান? যেসব দেশের গাইড আছে: ${countries}।`,
    testMode: "(পরীক্ষামূলক: এআই উত্তর এখনো চালু হয়নি।)",
    guideChosen: (guide) => `ঠিক আছে, **${guide}** গাইড। কী জানতে চান?`,
    welcomeBack: (guide) =>
      `আবার স্বাগতম! আমরা **${guide}** গাইড নিয়ে কথা বলছিলাম। আপনার প্রশ্ন লিখুন, অথবা অন্য দেশের নাম লিখুন। উদাহরণ দেখতে **সাহায্য** লিখুন।`,
    noMatch: (guide) =>
      `গাইড: **${guide}**। আপনার কথার সঙ্গে মেলে এমন অংশ পাইনি। অন্য শব্দে, বা ইংরেজি শব্দে চেষ্টা করুন।`,
    closest: (guide) => `**${guide}** গাইডের সবচেয়ে কাছের অংশ:`,
    sendText: "দয়া করে আপনার প্রশ্নটি লিখে পাঠান।",
    sendTextOrFile:
      "দয়া করে আপনার প্রশ্নটি লিখে পাঠান। চাকরির অফার, চুক্তি, ভিসা বা কোম্পানি নিবন্ধনের ফলাফলের ছবি, স্ক্রিনশট বা PDF পাঠালে আমি সেটাও যাচাই করতে পারি।",
    fileNote: "[একটি কাগজ পাঠিয়েছেন]",
    tooLong: `দয়া করে প্রশ্নটি ছোট করে পাঠান, ${MAX_CHARS} অক্ষরের কম।`,
    personalRemoved:
      "আপনার নিরাপত্তার জন্য বার্তা থেকে এনআইডি, পাসপোর্ট, কার্ড বা ফোন নম্বরের মতো নম্বরটি সরিয়ে দিয়েছি। চ্যাটে এগুলো কখনো পাঠাবেন না।",
    error: "দুঃখিত, একটা সমস্যা হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।",
    choose: "বেছে নিতে চাপুন:",
    rateAsk: "এই উত্তর কি কাজে লেগেছে?",
    rateYes: "হ্যাঁ",
    rateNo: "না",
    rateThanks: "ধন্যবাদ!",
    rateSorry: "জানানোর জন্য ধন্যবাদ। কী বাকি ছিল বা ভুল ছিল, লিখে জানান, আমি আবার চেষ্টা করব।",
    refusal: {
      minute: "আপনি খুব দ্রুত বার্তা পাঠাচ্ছেন। এক মিনিট অপেক্ষা করে আবার জিজ্ঞেস করুন।",
      day: `আজকের প্রশ্নের সীমা শেষ। দয়া করে আগামীকাল আবার আসুন। ${HELP_LINE.bn}`,
      ip: `আজ আপনার নেটওয়ার্ক থেকে অনেক বেশি প্রশ্ন আসছে। দয়া করে আগামীকাল আবার চেষ্টা করুন। ${HELP_LINE.bn}`,
      sessions: `আপনার নেটওয়ার্ক থেকে অনেক নতুন চ্যাট খোলা হচ্ছে। এক ঘণ্টা পরে আবার চেষ্টা করুন। ${HELP_LINE.bn}`,
      budget: `নেভিগেটর আজ খুব ব্যস্ত। দয়া করে আগামীকাল আবার চেষ্টা করুন। ${HELP_LINE.bn}`,
      busy: `নেভিগেটর এখন খুব ব্যস্ত। এক মিনিট পরে আবার চেষ্টা করুন। ${HELP_LINE.bn}`,
    },
  },
};

/** For messages whose language we can't tell (a voice note, a photo): both languages. */
export function bilingual(pick: (m: Messages) => string): string {
  return `${pick(MESSAGES.bn)}\n${pick(MESSAGES.en)}`;
}
