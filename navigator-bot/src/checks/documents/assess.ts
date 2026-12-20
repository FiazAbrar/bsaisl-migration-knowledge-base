/**
 * Turns what the reader saw in a document (src/checks/documents/reader.ts) into a tentative risk note: fixed checks,
 * fixed wording, never "fake" or "genuine". A person makes the final call.
 *
 * Checks:
 * - a register screenshot: is the web address the official register's, what does the status say, has the
 *   licence expired;
 * - any document naming the employer: the employer is looked up in the official register where the bot can
 *   (src/checks/company/lookup.ts), or the person gets the official page and steps where only a person can, and is
 *   asked to send a screenshot of their own search (src/checks/documents/evidence.ts);
 * - a screenshot sent for such a search: is it the same company as asked about (number, else name). In those
 *   countries the person's own search is the register check, so the bot doesn't look it up again; where the
 *   bot can search, it does, which also catches an edited screenshot;
 * - a work permit issued abroad: its validity, age and type code against the country's rules, and who can
 *   confirm it (src/checks/company/catalog.ts, `rules.workPermit`);
 * - money: fees to a person's own account, cash, any fee at all (get a receipt);
 * - warning signs the reader saw (a visit visa for a job, pressure to pay fast, edits).
 *
 * Free text the model wrote (its "detail" notes) is never shown: it may hold a person's name. Only company
 * names, numbers, status words and the job title are shown, cleaned like any registry text.
 */
import { bnIn, bnOf } from "../bangla.ts";
import { safeText } from "../company/answer.ts";
import type { CountryCatalogEntry, WorkPermitRules } from "../company/catalog-types.ts";
import {
  type EffectiveMode,
  effectiveMode,
  findCountry,
  type LookupResponse,
  lookup,
} from "../company/lookup.ts";
import type { VerifyService } from "../company/service.ts";
import type { Lang } from "../company/types.ts";
import { COMMON_FALLBACK, findVisaCountry } from "../visa/catalog.ts";
import {
  type Comparison,
  canonNumber,
  compareWithExpected,
  EVIDENCE_ASK,
  type Expected,
} from "./evidence.ts";
import type { DocReading } from "./reader.ts";

export type CheckOutcome = "ok" | "warning" | "red_flag" | "could_not_check";
export type Risk = "low" | "medium" | "high" | "unknown";

export interface DocCheck {
  id: string;
  outcome: CheckOutcome;
  text: string;
}

export interface DocAssessment {
  version: 1;
  kind: DocReading["kind"];
  risk: Risk;
  country?: { id: string; name: Record<Lang, string>; mode: EffectiveMode };
  company?: { name?: string; number?: string; status?: string };
  checks: DocCheck[];
  /** The register lookup for the employer, when one ran (the same shape as POST /api/v1/verify). */
  registry?: LookupResponse;
  /** Only a person can search this register: the company their screenshot should show (an evidence session). */
  evidence?: Expected;
  /** This was a screenshot for an open evidence session: how it compared with the company asked about. */
  comparison?: Comparison["outcome"];
  /** The reply for the person, in their language (Markdown). */
  message: string;
}

const HELP: Record<Lang, string> = {
  en: "Probashi helpline 16135 (free from Bangladesh) or +880 9610102030 from abroad",
  bn: "প্রবাসী হেল্পলাইন 16135 (বাংলাদেশ থেকে বিনামূল্যে), বিদেশ থেকে +880 9610102030",
};

const KIND: Record<DocReading["kind"], Record<Lang, string>> = {
  registry_result: { en: "a company-register search result", bn: "কোম্পানি নিবন্ধন তালিকার খোঁজের ফল" },
  job_offer: { en: "a job offer", bn: "চাকরির প্রস্তাবপত্র" },
  employment_contract: { en: "an employment contract", bn: "চাকরির চুক্তিপত্র" },
  visa: { en: "a visa", bn: "ভিসা" },
  permission_letter: { en: "a BMET permission letter", bn: "বিএমইটি অনুমতিপত্র" },
  work_permit: { en: "a work permit", bn: "বিদেশের কাজের অনুমতিপত্র" },
  demand_letter: { en: "a demand letter", bn: "ডিমান্ড লেটার" },
  receipt: { en: "a receipt", bn: "টাকার রসিদ" },
  id_document: { en: "an ID document", bn: "পরিচয়পত্র" },
  other: { en: "a document", bn: "একটি কাগজ" },
};

const T = {
  en: {
    read: "**What I read:**",
    risk: {
      high: "**Risk: high.** Some things here are serious warning signs. Please don't pay anyone until they are cleared up.",
      medium: "**Risk: medium.** Some things need checking before you pay or sign.",
      low: "**Risk: low, from what I could check.** That still doesn't prove the job is real.",
      unknown: "**Risk: unknown.** I couldn't check enough to say.",
    },
    job: (title: string, pay: string) => `Job: ${title}${pay ? `, ${pay}` : ""}`,
    unreadable:
      "I couldn't read this clearly. Please send a sharper photo of the whole page, in good light, or the PDF.",
    siteOk: (host: string) => `The screenshot shows the official register's website (${host}).`,
    siteWrong: (host: string, url: string) =>
      `The screenshot shows ${host}, which is not the official register. Search the official one yourself: ${url}`,
    siteUnseen: (url: string) =>
      `I can't see the web address in the screenshot. Make sure you searched the official register yourself, not a link someone sent you: ${url}`,
    siteUnknown: "I can't see the web address in the screenshot, so I can't tell which website it is from.",
    statusActive: (raw: string) => `The register shows the company as active ("${raw}").`,
    statusBad: (raw: string) => `The register does not show the company as active ("${raw}").`,
    statusUnknown: (raw: string) =>
      raw ? `I couldn't tell what the status "${raw}" means.` : "I couldn't see the company's status.",
    goodResult: (text: string) => `On this register, a good result is: ${text}`,
    expired: (date: string) => `The licence or registration expired on ${date}.`,
    noEmployer: "I couldn't find the employer's name or registration number on it. Ask the agency for both.",
    registryOk: "The employer is in the official register and active.",
    registryBad: "The official register check found a problem with the employer (see below).",
    registryUnsure: "The official register check couldn't confirm the employer (see below).",
    registryManual: "Only a person can search this country's register. See the steps below.",
    registryNone: "This country has no public company search we can use. See below for what to do instead.",
    registryDown: "The official register didn't answer just now. Please try again later.",
    registryHeading: "**Register check:**",
    same: "It is the same company you asked about.",
    sameRead: (shown: string, read: string) =>
      `The name "${shown}" reads "${read}": the company you asked about.`,
    searchError: (url: string) =>
      `The search didn't work: the page shows an error, not a result. Search again (solve the check again if it asks), then send a screenshot of the result: ${url}`,
    formOnly: (url: string) =>
      `The screenshot shows only the search form, not a result. Press the search button, then send a screenshot of the result: ${url}`,
    noRecord: "The register found nothing for this search.",
    severalSameNumber: (rows: string) =>
      `Several licences on this page have this number: ${rows}. Different authorities give the same number to different companies. Find the one whose name is on your visa and job offer, and check its status.`,
    sameNumberCheckName: (shown: string) =>
      `The number is the same. But here different authorities can give the same number to different companies, so check the name too: the screenshot shows "${shown}". It must be the company on your visa and job offer.`,
    sameNumberOtherName: (shown: string, asked: string) =>
      `The number is the same, but the screenshot shows "${shown}", not "${asked}". Here different authorities can give the same number to different companies: this may be another company. Ask the agency why.`,
    notRegister: (url: string) =>
      `This isn't a result page of the official register, so it doesn't show the company is registered. Search the official one yourself and send a screenshot of the result: ${url}`,
    differentNumber: (shown: string, asked: string) =>
      `The screenshot shows number ${shown}, but the company you asked about has ${asked}. It may be a different company: ask the agency why.`,
    differentName: (shown: string, asked: string) =>
      `The screenshot shows "${shown}", but the company you asked about is "${asked}". It may be a different company: ask the agency why.`,
    similarName: (shown: string, asked: string) =>
      `The name is close but not the same ("${shown}" and "${asked}"). Compare it word by word with your papers.`,
    notComparable: (asked: string) =>
      `I can't compare the names (different alphabets). Check that this is the company on your papers: ${asked}.`,
    nothingShown: "I couldn't see a company name or number in the screenshot.",
    severalRows: (rows: string, named: boolean) =>
      `This page shows several companies or entries: ${rows}. I can't tell which one is your employer, so I haven't judged any of them. Find the one with the exact name and number on your visa or BMET permission letter (with any branch number, such as -3), and check its status. ${named ? "Send me that number" : "Send me that name or number"}, then the screenshot again, and I'll check that one.`,
    noneMatch: (asked: string, n: number) =>
      `None of the ${n} companies on this page is "${asked}". Search again with the name or number exactly as on your papers, and send a screenshot of the result. If it still isn't there, ask the agency why.`,
    noEndDate:
      "No end date is shown, so the register counts the company as active (this register shows no status word).",
    personalAccount:
      "Money is to be paid into a person's own account. Pay fees only to the licensed agency's bank account, and get a receipt in the agency's name.",
    cash: "Money is to be paid in cash. Pay only by bank to the licensed agency, and get a receipt.",
    payment:
      "A fee is mentioned. Check it against the official cost for this country, and pay only the licensed agency, with a receipt.",
    sign: {
      payment_to_personal_account:
        "Money is to be paid into a person's own account. Pay fees only to the licensed agency's bank account, and get a receipt in the agency's name.",
      payment_before_documents:
        "You are asked to pay before you see the visa or the BMET permission. Don't pay before you can check them.",
      visit_visa_for_work:
        "It offers a job on a visit or tourist visa. Working on a visit visa is illegal and can lead to arrest and deportation.",
      missing_employer_details:
        "The employer's details (full name, address, number) are missing or incomplete.",
      names_do_not_match:
        "The employer's name is written differently in different places. Compare it word by word with your BMET permission letter.",
      looks_edited: "Parts of it may have been changed (different fonts or edits on names or numbers).",
      urgent_pressure: `It pushes you to pay or decide fast. Don't pay before the visa is checked. ${COMMON_FALLBACK.en[0]}`,
      unrealistic_promise: "It promises something unusual (guaranteed visa, very high pay).",
      passport_kept_by_employer:
        "It says the employer or agency will keep your passport. Your passport stays with you: don't sign until this is taken out.",
      no_receipt:
        "It says no receipt will be given for a payment. Pay only the licensed agency, by bank, and only with a receipt in the agency's name.",
      court_order_on_company:
        'The register notes a court order on this company (for example "Execution Seizure": its money or property is held to pay a debt). Ask the agency about it before you pay.',
    },
    passportBanned: (country: string) =>
      `It says the employer will keep your passport. In ${country} the law never allows this: don't sign until it is taken out.`,
    feeOverCap: (paid: string, cap: string, country: string) =>
      `It asks for Tk ${paid}. The government's maximum cost for ${country} is Tk ${cap}, everything included, and your BMET permission letter may set it lower.`,
    permitTooLong: (permit: string, months: number, max: number) =>
      `It says it is valid for ${months} months, but a ${permit} is valid for at most ${max} months from the day it is issued. Don't pay anyone until it is confirmed (how: below).`,
    permitOld: (permit: string, date: string, max: number, olderOk: string) =>
      `It was issued on ${date}. A ${permit} is valid for at most ${max} months, so it may have expired. ${olderOk}`,
    permitEnded: (date: string) => `The date on it passed on ${date}.`,
    permitCheck: (official: string | undefined) =>
      official
        ? `I can't confirm a foreign work permit from a photo. Check it yourself on the country's official visa or permit check: ${official}.`
        : "I can't confirm a foreign work permit from a photo, and I know of no official online check for one in this country.",
    editedCheck: (official: string) => `Check the visa yourself on the official page: ${official}.`,
    hoursOver: (hours: number, max: number, domestic: number | undefined) =>
      `It says ${hours} hours a day. Normal hours are at most ${max} a day${domestic ? ` (${domestic} for house workers)` : ""}; any more is overtime and must be paid extra.`,
    hoursOverDomestic: (hours: number, max: number) =>
      `It says ${hours} hours a day. Even house workers may not be made to work more than ${max} hours a day.`,
    idDoc:
      "This looks like an ID document. Please don't send passports or ID cards in chats. I didn't read the numbers.",
    screenshotNote:
      "A screenshot can be edited. The safest check is to search the official register yourself.",
    notProof:
      "This is a first check, not proof that the document is real or fake. Also check the BMET permission letter for your job: the employer's name and city must match.",
    help: (h: string) => `For questions or a problem, call the ${h}.`,
  },
  bn: {
    read: "**যা পড়লাম:**",
    risk: {
      high: "**ঝুঁকি: বেশি।** এখানে কিছু গুরুতর সতর্ক সংকেত আছে। এগুলো পরিষ্কার না হওয়া পর্যন্ত কাউকে টাকা দেবেন না।",
      medium: "**ঝুঁকি: মাঝারি।** টাকা দেওয়া বা সই করার আগে কিছু বিষয় যাচাই করা দরকার।",
      low: "**ঝুঁকি: কম, যতটুকু যাচাই করতে পেরেছি।** তবু এতে চাকরিটি সত্যি কি না, প্রমাণ হয় না।",
      unknown: "**ঝুঁকি: বোঝা গেল না।** বলার মতো যথেষ্ট যাচাই করতে পারিনি।",
    },
    job: (title: string, pay: string) => `চাকরি: ${title}${pay ? `, ${pay}` : ""}`,
    unreadable: "এটি পরিষ্কার পড়তে পারিনি। পুরো পাতার একটি স্পষ্ট ছবি ভালো আলোতে তুলে পাঠান, অথবা PDF পাঠান।",
    siteOk: (host: string) => `স্ক্রিনশটে সরকারি নিবন্ধন তালিকার ওয়েবসাইট দেখা যাচ্ছে (${host})।`,
    siteWrong: (host: string, url: string) =>
      `স্ক্রিনশটে ${host} দেখা যাচ্ছে, যা সরকারি নিবন্ধন তালিকা নয়। সরকারি তালিকায় নিজে খুঁজুন: ${url}`,
    siteUnseen: (url: string) =>
      `স্ক্রিনশটে ওয়েবসাইটের ঠিকানা দেখা যাচ্ছে না। কারও পাঠানো লিংক নয়, সরকারি তালিকায় নিজে খুঁজেছেন কি না নিশ্চিত হোন: ${url}`,
    siteUnknown: "স্ক্রিনশটে ওয়েবসাইটের ঠিকানা দেখা যাচ্ছে না, তাই এটি কোন ওয়েবসাইটের তা বলতে পারছি না।",
    statusActive: (raw: string) => `নিবন্ধন তালিকায় কোম্পানিটি চালু দেখাচ্ছে ("${raw}")।`,
    statusBad: (raw: string) => `নিবন্ধন তালিকায় কোম্পানিটি চালু দেখাচ্ছে না ("${raw}")।`,
    statusUnknown: (raw: string) =>
      raw ? `"${raw}" অবস্থার মানে বুঝতে পারিনি।` : "কোম্পানিটির অবস্থা (স্ট্যাটাস) দেখা যাচ্ছে না।",
    goodResult: (text: string) => `এই তালিকায় ঠিক থাকলে যা দেখবেন: ${text}`,
    expired: (date: string) => `লাইসেন্স বা নিবন্ধনের মেয়াদ ${date} তারিখে শেষ হয়ে গেছে।`,
    noEmployer: "এতে নিয়োগকর্তার নাম বা নিবন্ধন নম্বর পাইনি। এজেন্সির কাছে দুটোই চান।",
    registryOk: "নিয়োগকর্তা সরকারি নিবন্ধন তালিকায় আছে এবং চালু।",
    registryBad: "সরকারি নিবন্ধন তালিকায় যাচাই করে নিয়োগকর্তার বিষয়ে সমস্যা পাওয়া গেছে (নিচে দেখুন)।",
    registryUnsure: "সরকারি নিবন্ধন তালিকায় নিয়োগকর্তাকে নিশ্চিত করা গেল না (নিচে দেখুন)।",
    registryManual: "এই দেশের নিবন্ধন তালিকায় শুধু মানুষ নিজে খুঁজতে পারেন। নিচের ধাপগুলো দেখুন।",
    registryNone: "এই দেশে আমরা ব্যবহার করতে পারি এমন কোম্পানি খোঁজার ব্যবস্থা নেই। এর বদলে কী করবেন, নিচে দেখুন।",
    registryDown: "সরকারি নিবন্ধন তালিকা এখন সাড়া দেয়নি। পরে আবার চেষ্টা করুন।",
    registryHeading: "**নিবন্ধন তালিকায় যাচাই:**",
    same: "এটি আপনি যে কোম্পানির কথা জিজ্ঞেস করেছিলেন, সেই কোম্পানিই।",
    sameRead: (shown: string, read: string) =>
      `"${shown}" নামটি পড়লে হয় "${read}": আপনি যে কোম্পানির কথা জিজ্ঞেস করেছিলেন, সেটিই।`,
    searchError: (url: string) =>
      `খোঁজাটি কাজ করেনি: পাতায় ফলাফলের বদলে একটি ত্রুটির বার্তা দেখাচ্ছে। আবার খুঁজুন (যাচাইয়ের ধাপ চাইলে আবার করুন), তারপর ফলাফলের স্ক্রিনশট পাঠান: ${url}`,
    formOnly: (url: string) =>
      `স্ক্রিনশটে শুধু খোঁজার ফর্ম দেখা যাচ্ছে, ফলাফল নয়। খোঁজার বোতাম চাপুন, তারপর ফলাফলের স্ক্রিনশট পাঠান: ${url}`,
    noRecord: "এই খোঁজে নিবন্ধন তালিকায় কিছু পাওয়া যায়নি।",
    severalSameNumber: (rows: string) =>
      `এই পাতায় একাধিক লাইসেন্সের এই নম্বর: ${rows}। ভিন্ন ভিন্ন কর্তৃপক্ষ ভিন্ন কোম্পানিকে একই নম্বর দেয়। যেটির নাম আপনার ভিসা ও চাকরির প্রস্তাবপত্রে আছে, সেটি খুঁজে নিন, আর তার অবস্থা (স্ট্যাটাস) দেখুন।`,
    sameNumberCheckName: (shown: string) =>
      `নম্বর একই। কিন্তু এখানে ভিন্ন ভিন্ন কর্তৃপক্ষ ভিন্ন কোম্পানিকে একই নম্বর দিতে পারে, তাই নামও মিলিয়ে দেখুন: স্ক্রিনশটে "${shown}" দেখা যাচ্ছে। এটি আপনার ভিসা ও চাকরির প্রস্তাবপত্রের কোম্পানিই হতে হবে।`,
    sameNumberOtherName: (shown: string, asked: string) =>
      `নম্বর একই, কিন্তু স্ক্রিনশটে "${shown}" দেখা যাচ্ছে, "${asked}" নয়। এখানে ভিন্ন ভিন্ন কর্তৃপক্ষ ভিন্ন কোম্পানিকে একই নম্বর দিতে পারে: এটি অন্য কোম্পানি হতে পারে। এজেন্সির কাছে কারণ জানতে চান।`,
    notRegister: (url: string) =>
      `এটি সরকারি নিবন্ধন তালিকার খোঁজের ফল নয়, তাই কোম্পানিটি নিবন্ধিত কি না তা এতে বোঝা যায় না। সরকারি তালিকায় নিজে খুঁজুন, আর ফলাফলের স্ক্রিনশট পাঠান: ${url}`,
    differentNumber: (shown: string, asked: string) =>
      `স্ক্রিনশটে নম্বর ${shown} দেখা যাচ্ছে, কিন্তু আপনি যে কোম্পানির কথা জিজ্ঞেস করেছিলেন তার নম্বর ${asked}। এটি অন্য কোম্পানি হতে পারে: এজেন্সির কাছে কারণ জানতে চান।`,
    differentName: (shown: string, asked: string) =>
      `স্ক্রিনশটে "${shown}" দেখা যাচ্ছে, কিন্তু আপনি জিজ্ঞেস করেছিলেন "${asked}"-এর কথা। এটি অন্য কোম্পানি হতে পারে: এজেন্সির কাছে কারণ জানতে চান।`,
    similarName: (shown: string, asked: string) =>
      `নাম কাছাকাছি, কিন্তু এক নয় ("${shown}" আর "${asked}")। আপনার কাগজের সঙ্গে প্রতিটি শব্দ মিলিয়ে দেখুন।`,
    notComparable: (asked: string) =>
      `নাম দুটি ভিন্ন বর্ণমালায়, তাই মেলাতে পারছি না। এটি আপনার কাগজের কোম্পানি কি না দেখুন: ${asked}।`,
    nothingShown: "স্ক্রিনশটে কোম্পানির নাম বা নম্বর দেখা যাচ্ছে না।",
    severalRows: (rows: string, named: boolean) =>
      `এই পাতায় একাধিক কোম্পানি বা এন্ট্রি দেখা যাচ্ছে: ${rows}। এর কোনটি আপনার নিয়োগকর্তা, আমি বুঝতে পারছি না, তাই কোনোটির বিষয়ে রায় দিইনি। আপনার ভিসা বা বিএমইটি অনুমতিপত্রে যে নাম ও নম্বর আছে (শাখা নম্বরসহ, যেমন -3), হুবহু সেটি খুঁজে নিন, আর তার অবস্থা (স্ট্যাটাস) দেখুন। ${named ? "সেই নম্বরটি" : "সেই নাম বা নম্বর"} আমাকে পাঠান, তারপর স্ক্রিনশটটি আবার পাঠান, আমি সেটি যাচাই করে দেব।`,
    noneMatch: (asked: string, n: number) =>
      `এই পাতার ${n}টি কোম্পানির কোনোটিই "${asked}" নয়। আপনার কাগজে যেভাবে আছে, হুবহু সেই নাম বা নম্বর দিয়ে আবার খুঁজুন, আর ফলাফলের স্ক্রিনশট পাঠান। তবুও না পেলে এজেন্সির কাছে কারণ জানতে চান।`,
    noEndDate: "কোনো বন্ধের তারিখ দেখানো নেই, তাই নিবন্ধন তালিকায় কোম্পানিটি চালু (এই তালিকা কোনো স্ট্যাটাস শব্দ দেখায় না)।",
    personalAccount:
      "টাকা একজন ব্যক্তির নিজের অ্যাকাউন্টে দিতে বলা হয়েছে। ফি শুধু লাইসেন্সপ্রাপ্ত এজেন্সির ব্যাংক অ্যাকাউন্টে দিন, আর এজেন্সির নামে রসিদ নিন।",
    cash: "টাকা নগদে দিতে বলা হয়েছে। শুধু ব্যাংকের মাধ্যমে লাইসেন্সপ্রাপ্ত এজেন্সিকে দিন, আর রসিদ নিন।",
    payment:
      "একটি ফি-র কথা আছে। এই দেশের সরকারি খরচের সঙ্গে মিলিয়ে দেখুন, আর শুধু লাইসেন্সপ্রাপ্ত এজেন্সিকে রসিদসহ টাকা দিন।",
    sign: {
      payment_to_personal_account:
        "টাকা একজন ব্যক্তির নিজের অ্যাকাউন্টে দিতে বলা হয়েছে। ফি শুধু লাইসেন্সপ্রাপ্ত এজেন্সির ব্যাংক অ্যাকাউন্টে দিন, আর এজেন্সির নামে রসিদ নিন।",
      payment_before_documents: "ভিসা বা বিএমইটি অনুমতি দেখার আগেই টাকা চাওয়া হচ্ছে। যাচাই করতে পারার আগে টাকা দেবেন না।",
      visit_visa_for_work:
        "ভিজিট বা ট্যুরিস্ট ভিসায় চাকরির কথা বলা হয়েছে। ভিজিট ভিসায় কাজ করা অবৈধ, এতে গ্রেপ্তার ও দেশে ফেরত পাঠানো হতে পারে।",
      missing_employer_details: "নিয়োগকর্তার তথ্য (পুরো নাম, ঠিকানা, নম্বর) নেই বা অসম্পূর্ণ।",
      names_do_not_match:
        "নিয়োগকর্তার নাম বিভিন্ন জায়গায় ভিন্নভাবে লেখা। আপনার বিএমইটি অনুমতিপত্রের সঙ্গে প্রতিটি শব্দ মিলিয়ে দেখুন।",
      looks_edited: "এর কিছু অংশ বদলানো হয়ে থাকতে পারে (নাম বা নম্বরে ভিন্ন ফন্ট বা কাটাকাটি)।",
      urgent_pressure: `দ্রুত টাকা দিতে বা সিদ্ধান্ত নিতে চাপ দেওয়া হচ্ছে। ভিসা যাচাইয়ের আগে টাকা দেবেন না। ${COMMON_FALLBACK.bn[0]}`,
      unrealistic_promise: "অস্বাভাবিক প্রতিশ্রুতি দেওয়া হয়েছে (নিশ্চিত ভিসা, অনেক বেশি বেতন)।",
      passport_kept_by_employer:
        "এতে লেখা আছে, নিয়োগকর্তা বা এজেন্সি আপনার পাসপোর্ট রেখে দেবে। পাসপোর্ট আপনার কাছেই থাকবে: এই শর্ত বাদ না দেওয়া পর্যন্ত সই করবেন না।",
      no_receipt:
        "এতে লেখা আছে, টাকার রসিদ দেওয়া হবে না। শুধু লাইসেন্সপ্রাপ্ত এজেন্সিকে ব্যাংকের মাধ্যমে টাকা দিন, আর এজেন্সির নামে রসিদ নিন।",
      court_order_on_company:
        'নিবন্ধন তালিকায় এই কোম্পানির ওপর আদালতের একটি আদেশ লেখা আছে (যেমন "Execution Seizure": দেনা শোধের জন্য এর টাকা বা সম্পদ আটকে রাখা হয়েছে)। টাকা দেওয়ার আগে এজেন্সির কাছে এ বিষয়ে জানতে চান।',
    },
    passportBanned: (country: string) =>
      `এতে লেখা আছে, নিয়োগকর্তা আপনার পাসপোর্ট রেখে দেবে। ${bnIn(country)} আইন কখনোই এটি করতে দেয় না: এই শর্ত বাদ না দেওয়া পর্যন্ত সই করবেন না।`,
    feeOverCap: (paid: string, cap: string, country: string) =>
      `এতে ${paid} টাকা চাওয়া হয়েছে। ${bnOf(country)} জন্য সরকার-নির্ধারিত সর্বোচ্চ খরচ সব মিলিয়ে ${cap} টাকা, আর আপনার বিএমইটি অনুমতিপত্রে এর চেয়েও কম লেখা থাকতে পারে।`,
    permitTooLong: (permit: string, months: number, max: number) =>
      `এতে মেয়াদ ${months} মাস লেখা, কিন্তু ${permit} ইস্যুর দিন থেকে সর্বোচ্চ ${max} মাস বৈধ থাকে। নিশ্চিত না হওয়া পর্যন্ত কাউকে টাকা দেবেন না (কীভাবে: নিচে দেখুন)।`,
    permitOld: (permit: string, date: string, max: number, olderOk: string) =>
      `এটি ইস্যু হয়েছে ${date} তারিখে। ${permit} সর্বোচ্চ ${max} মাস বৈধ থাকে, তাই এর মেয়াদ শেষ হয়ে থাকতে পারে। ${olderOk}`,
    permitEnded: (date: string) => `এতে লেখা মেয়াদ ${date} তারিখে শেষ হয়েছে।`,
    permitCheck: (official: string | undefined) =>
      official
        ? `ছবি দেখে বিদেশের কাজের অনুমতিপত্র নিশ্চিত করা যায় না। ওই দেশের সরকারি ভিসা বা পারমিট যাচাইয়ে নিজে দেখুন: ${official}।`
        : "ছবি দেখে বিদেশের কাজের অনুমতিপত্র নিশ্চিত করা যায় না, আর এই দেশে এর কোনো সরকারি অনলাইন যাচাই আমাদের জানা নেই।",
    editedCheck: (official: string) => `ভিসাটি সরকারি পেজে নিজে যাচাই করুন: ${official}।`,
    hoursOver: (hours: number, max: number, domestic: number | undefined) =>
      `এতে দিনে ${hours} ঘণ্টা কাজের কথা আছে। স্বাভাবিক কাজের সময় দিনে সর্বোচ্চ ${max} ঘণ্টা${domestic ? ` (গৃহকর্মীদের ${domestic} ঘণ্টা)` : ""}; এর বেশি হলে তা ওভারটাইম, আর তার জন্য বাড়তি টাকা দিতে হবে।`,
    hoursOverDomestic: (hours: number, max: number) =>
      `এতে দিনে ${hours} ঘণ্টা কাজের কথা আছে। গৃহকর্মীদেরও দিনে ${max} ঘণ্টার বেশি কাজ করানো যায় না।`,
    idDoc: "এটি একটি পরিচয়পত্র মনে হচ্ছে। চ্যাটে পাসপোর্ট বা পরিচয়পত্র পাঠাবেন না। আমি নম্বরগুলো পড়িনি।",
    screenshotNote: "স্ক্রিনশট বদলানো যায়। সবচেয়ে নিরাপদ হলো সরকারি তালিকায় নিজে খোঁজা।",
    notProof:
      "এটি প্রাথমিক যাচাই, কাগজটি আসল না নকল তার প্রমাণ নয়। আপনার চাকরির বিএমইটি অনুমতিপত্রও মিলিয়ে দেখুন: নিয়োগকর্তার নাম ও শহর মিলতে হবে।",
    help: (h: string) => `প্রশ্ন বা সমস্যা হলে ${h}-এ ফোন করুন।`,
  },
};

const RED_SIGNS = new Set([
  "payment_to_personal_account",
  "visit_visa_for_work",
  "looks_edited",
  "names_do_not_match",
  "passport_kept_by_employer",
  "no_receipt",
]);
/** Words in a job title that mean house (domestic) work, where a longer day is allowed in some countries. */
const DOMESTIC_JOB = /\b(house|home|domestic|maid|nanny|housekeep\w*)\b|গৃহ|বাসা/i;
const TAKA = /^(bdt|tk\.?|taka|৳|টাকা)$/i;

/** 480000 → "4,80,000" (lakh grouping, as people in Bangladesh write it). */
export function formatTaka(n: number): string {
  const whole = Math.round(n).toString();
  if (whole.length <= 3) return whole;
  const rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${whole.slice(-3)}`;
}
const EMPLOYER_KINDS = new Set([
  "job_offer",
  "employment_contract",
  "visa",
  "permission_letter",
  "work_permit",
  "demand_letter",
]);
const ICON: Record<CheckOutcome, string> = { ok: "✅", warning: "⚠️", red_flag: "🚩", could_not_check: "❔" };

/** A web address's host without "www." ("https://www.bizfile.gov.sg/x" → "bizfile.gov.sg"). */
export function hostOf(address: string): string | undefined {
  const a = address.trim();
  if (!a) return undefined;
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(a) ? a : `https://${a}`);
    return url.hostname.toLowerCase().replace(/^www\./, "") || undefined;
  } catch {
    return undefined;
  }
}

/** Is `shown` the official host or one of its subdomains? ("efiling.drcor.mcit.gov.cy" for "drcor.mcit.gov.cy") */
export function isOfficialHost(shown: string, official: readonly string[]): boolean {
  return official.some((h) => shown === h || shown.endsWith(`.${h}`));
}

/** The official register hosts for a country: its catalogue pages and its sources' pages. */
function officialHosts(entry: CountryCatalogEntry, service: VerifyService): string[] {
  const urls = [
    ...(entry.official ?? []).flatMap((o) => (o.url ? [o.url] : [])),
    ...service.allSources().flatMap((s) => (s.manifest.country === entry.id ? [s.manifest.publicUrl] : [])),
  ];
  const hosts = [
    ...urls.map(hostOf),
    ...(entry.official ?? []).flatMap((o) => o.hosts ?? []),
    ...service.allSources().flatMap((s) => (s.manifest.country === entry.id ? s.manifest.hosts : [])),
  ];
  return [...new Set(hosts.filter((h): h is string => Boolean(h)).map((h) => h.replace(/^www\./, "")))];
}

/** The official check whose page the screenshot shows (Saudi Arabia has a tax check and a visa check), else the first. */
function checkShown(entry: CountryCatalogEntry | undefined, shown: string | undefined) {
  const pageHost = (o: { url?: string }) => (o.url ? hostOf(o.url) : undefined);
  return (
    entry?.official?.find((o) => {
      const h = pageHost(o);
      return Boolean(shown && h && isOfficialHost(shown, [h]));
    }) ?? entry?.official?.[0]
  );
}

function officialPage(entry: CountryCatalogEntry, service: VerifyService): string | undefined {
  return (
    entry.official?.find((o) => o.url)?.url ??
    service.allSources().find((s) => s.manifest.country === entry.id)?.manifest.publicUrl
  );
}

const clean = (s: string | undefined, max = 120) => {
  const t = safeText(s ?? "", max);
  return t ? t : undefined;
};

/** The company the document is about: the employer first, else the first one with a name or number. */
type Row = DocReading["companies"][number];

/** A row's name with the authority that issued it, when shown: "The Four Provinces FZ-LLC (Dubai Development Authority - DDA)". */
function rowLabel(c: Row): string {
  const name = clean(c.name) ?? clean(c.nameLocal) ?? clean(c.number, 40) ?? "";
  const issuer = clean(c.issuer, 80);
  return issuer ? `${name} (${issuer})` : name;
}

/**
 * The company a screenshot is about. A search often returns a list (Dubai's licence search: 14 rows for one
 * number; "Fincantieri" in Italy: 61 companies; Bahrain's CR 11700: branches -2, -3 and -4). The first row is
 * never taken on trust (12 Dec 2026: it named the wrong company in Italy, Mauritius and Bahrain):
 * - with a company asked about: the rows with its number (a branch of it counts: "11700-3" for "11700"), then
 *   those with its name. One left, or several that agree (same number and status): that one. Several that
 *   differ: `several`, and nothing is said about any one row. None: `noneMatch`.
 * - nothing asked about: one company (or rows that agree) is that one; several different ones are `several`.
 * A paper document (a job offer naming an employer and an agency) keeps its employer.
 */
function chooseCompany(
  r: DocReading,
  expected: Expected | undefined,
  /** Numbers shared by different companies (the UAE): only the same name picks a row. */
  strictNames = false,
): { company?: Row; sameNumber: Row[]; several: Row[]; noneMatch: boolean } {
  const named = r.companies.filter((c) => c.name.trim() || c.nameLocal.trim() || c.number.trim());
  const one = (company: Row | undefined, sameNumber: Row[] = []) => ({
    ...(company ? { company } : {}),
    sameNumber,
    several: [],
    noneMatch: false,
  });
  if (named.length <= 1 || r.kind !== "registry_result") return one(mainCompany(r));
  const asked = expected?.number ? canonNumber(expected.number) : "";
  const sameNumber = asked ? named.filter((c) => numberMatches(c.number, asked)) : [];
  if (asked && !sameNumber.length && !expected?.name) return { sameNumber, several: [], noneMatch: true };
  let pool = sameNumber.length ? sameNumber : named;
  if (expected?.name) {
    const outcome = (c: Row) =>
      compareWithExpected(
        { country: expected.country, name: expected.name },
        { name: c.name, nameLocal: c.nameLocal, nameLatin: c.nameLatin },
      ).outcome;
    const same = pool.filter((c) => ["same_name", "same_name_read"].includes(outcome(c)));
    // A short or trading name ("Batelco" for "BAHRAIN TELECOMMUNICATION CO. B.S.C. (BATELCO)") is only close.
    const close = pool.filter((c) => outcome(c) === "similar_name");
    const unclear = pool.filter((c) => outcome(c) === "not_comparable");
    if (same.length) pool = same;
    else if (close.length && !strictNames) pool = close;
    else if (!unclear.length || strictNames)
      // The number is there but under other names: the borrowed-number trick (judged in assess).
      return { sameNumber, several: [], noneMatch: true };
  }
  if (agree(pool)) return one(pool[0], sameNumber);
  return { sameNumber, several: pool, noneMatch: false };
}

/** A row's number is the one asked about, or a numbered branch of it ("11700-3" for "11700"). */
function numberMatches(shown: string, asked: string): boolean {
  if (canonNumber(shown) === asked) return true;
  const base = shown.trim().split(/\s*[-/]\s*\d{1,3}$/)[0] ?? "";
  return base !== shown.trim() && canonNumber(base) === asked;
}

/** Rows that are one company: the same number and the same status (a list that shows one record twice). */
function agree(rows: readonly Row[]): boolean {
  if (rows.length <= 1) return true;
  const key = (c: Row) => `${canonNumber(c.number)}|${statusMeaning(c)}|${cleanName(c)}`;
  return new Set(rows.map(key)).size === 1;
}

const cleanName = (c: Row) => (c.name || c.nameLocal).trim().toLowerCase().replace(/\s+/g, " ");

/**
 * What a row's status means. The reader's own call, else these status words seen on registers (12 Dec 2026:
 * SSM's "EXISTING" came back "unknown" two times in three), also as a browser translates them.
 */
const ACTIVE_WORDS =
  /^(active|existing|live|registered|registrata|in force|effective|نشط|قائم|فعال|ساري|действующ)|일반과세자|간이과세자|계속사업자/iu;
const NOT_ACTIVE = /휴업|폐업|deleted|struck|cancel|dissolv|liquidat|suspend|expired|прекращ|недействит/iu;
function statusMeaning(c: Row): Row["statusMeaning"] {
  if (c.statusMeaning !== "unknown") return c.statusMeaning;
  const s = c.status.trim();
  return s && ACTIVE_WORDS.test(s) && !NOT_ACTIVE.test(s) ? "active" : "unknown";
}

/** A row in a list for the person: name (authority), number, status, and a passed expiry date. */
function rowLine(c: Row, now: Date, lang: Lang): string {
  const number = clean(c.number, 40);
  const status = clean(c.status, 60);
  const exp = c.expiry.trim();
  const word = lang === "bn" ? "মেয়াদ শেষ" : "expired";
  const expired =
    /^(19|20)\d{2}-\d{2}-\d{2}$/.test(exp) && Date.parse(exp) < now.getTime() ? ` (${word} ${exp})` : "";
  return [rowLabel(c), number, status ? `${status}${expired}` : expired.trim()].filter(Boolean).join(", ");
}

/** Up to six rows, then how many more. */
function rowList(rows: readonly Row[], now: Date, lang: Lang): string {
  const shown = rows.slice(0, 6).map((c) => rowLine(c, now, lang));
  const more = rows.length - shown.length;
  const tail = more > 0 ? (lang === "bn" ? `; আরও ${more}টি` : `; and ${more} more`) : "";
  return `${shown.join("; ")}${tail}`;
}

/**
 * The employer, else the first company named. On a paper document (a job offer, a visa) the recruiting agency
 * is never taken for the employer: it is a Bangladeshi agency, not a company in the destination's register.
 */
function mainCompany(r: DocReading) {
  const named = r.companies.filter((c) => c.name.trim() || c.nameLocal.trim() || c.number.trim());
  const employer = named.find((c) => c.role === "employer");
  if (employer) return employer;
  return r.kind === "registry_result" ? named[0] : named.find((c) => c.role !== "recruiting_agency");
}

/**
 * The taka the worker is asked to pay, all lines together. A receipt lists its items and then their total:
 * a line equal to the sum of all the others, or one labelled as a total, is that total and is not added again.
 */
export function takaAskedFor(payments: DocReading["payments"]): number {
  const lines = payments.filter((p) => TAKA.test(p.currency.trim()) && p.amount > 0);
  if (lines.length < 2) return lines[0]?.amount ?? 0;
  const sum = lines.reduce((total, p) => total + p.amount, 0);
  const isTotal = (p: DocReading["payments"][number]) =>
    TOTAL_WORDS.test(p.purpose) || Math.abs(p.amount * 2 - sum) < 0.5;
  const totals = lines.filter(isTotal);
  return totals.length ? Math.max(...totals.map((p) => p.amount)) : sum;
}
const TOTAL_WORDS = /\b(sub-?total|total|grand total|net payable|total amount)\b|মোট|সর্বমোট/i;

function payText(r: DocReading): string {
  const j = r.job;
  if (!j.salaryAmount) return "";
  const period = j.salaryPeriod === "unknown" ? "" : `/${j.salaryPeriod}`;
  return `${j.salaryAmount.toLocaleString("en-US")} ${clean(j.salaryCurrency, 10) ?? ""}${period}`.trim();
}

function riskOf(checks: readonly DocCheck[]): Risk {
  if (checks.some((c) => c.outcome === "red_flag")) return "high";
  if (checks.some((c) => c.outcome === "warning")) return "medium";
  if (checks.some((c) => c.outcome === "ok")) return "low";
  return "unknown";
}

export interface AssessOptions {
  service: VerifyService;
  catalog: readonly CountryCatalogEntry[];
  lang: Lang;
  /** A country to assume when the document doesn't show one (the country the person asked about). */
  countryHint?: string;
  /** An open evidence session: the company the person was asked to search for (src/checks/documents/evidence.ts). */
  expected?: Expected;
  now?: () => Date;
}

export async function assess(reading: DocReading, opts: AssessOptions): Promise<DocAssessment> {
  const { lang, service, catalog } = opts;
  const t = T[lang];
  const now = opts.now ?? (() => new Date());
  const checks: DocCheck[] = [];
  const add = (id: string, outcome: CheckOutcome, text: string) => {
    if (!checks.some((c) => c.id === id)) checks.push({ id, outcome, text });
  };

  if (!reading.legible) {
    add("readable", "could_not_check", t.unreadable);
    return finish(reading, opts, checks, undefined, undefined, undefined);
  }

  const entry =
    (reading.country ? findCountry(reading.country, catalog) : undefined) ??
    (opts.expected ? findCountry(opts.expected.country, catalog) : undefined) ??
    (opts.countryHint ? findCountry(opts.countryHint, catalog) : undefined);
  const { company, sameNumber, several, noneMatch } = chooseCompany(
    reading,
    opts.expected,
    entry?.numbersNotUnique,
  );
  // Several different companies, or none that is the one asked about: no one row is judged.
  const unsure = several.length > 0 || noneMatch;
  const name = clean(company?.name);
  const nameLocal = clean(company?.nameLocal);
  const nameLatin = clean(company?.nameLatin);
  const number = clean(company?.number, 40);
  const status = clean(company?.status, 60);
  let comparison: Comparison | undefined;

  if (reading.kind === "id_document") add("id_document", "warning", t.idDoc);

  // A screenshot of an official page: a register result, or another official check (Saudi Arabia's visa
  // tracker) whose address shows. Whose website, what status, the same company as asked about.
  const shown = hostOf(reading.websiteShown);
  const onOfficialSite = Boolean(shown && entry && isOfficialHost(shown, officialHosts(entry, service)));
  const isScreenshot = reading.kind === "registry_result" || onOfficialSite;
  // The page gave no answer (an error, or only the form): nothing to read or compare. Ask for a new search,
  // and keep the session open. Anything read from the form would be what the person typed, not the register.
  const noAnswer = isScreenshot && (reading.pageResult === "error" || reading.pageResult === "form_only");
  if (noAnswer) {
    const page = checkShown(entry, shown)?.url ?? (entry ? officialPage(entry, service) : undefined) ?? "";
    if (shown && entry && !onOfficialSite) add("official_site", "red_flag", t.siteWrong(shown, page));
    add(
      "search_result",
      "could_not_check",
      reading.pageResult === "error" ? t.searchError(page) : t.formOnly(page),
    );
  } else if (isScreenshot) {
    const page = entry ? officialPage(entry, service) : undefined;
    if (shown && entry) {
      if (onOfficialSite) add("official_site", "ok", t.siteOk(shown));
      else add("official_site", "red_flag", t.siteWrong(shown, page ?? ""));
    } else if (page) add("official_site", "warning", t.siteUnseen(page));
    else add("official_site", "warning", t.siteUnknown);

    const good = checkShown(entry, shown)?.goodResult[lang];
    const goodText = good ? ` ${t.goodResult(good)}` : "";
    if (reading.pageResult === "no_record") add("status", "warning", `${t.noRecord}${goodText}`);
    // Several licences with the number: the warning below asks the person to check the status of their own.
    else if (reading.kind === "registry_result" && !unsure) {
      const meaning = company ? statusMeaning(company) : "unknown";
      if (meaning === "active") add("status", "ok", t.statusActive(status ?? ""));
      else if (meaning === "unknown" && !status && company && entry?.activeWithoutStatus)
        add("status", "ok", t.noEndDate);
      else if (meaning === "unknown") add("status", "warning", `${t.statusUnknown(status ?? "")}${goodText}`);
      else add("status", "red_flag", t.statusBad(status ?? meaning));
    }
    if (several.length) {
      const rows = rowList(several, now(), lang);
      add(
        "same_company",
        "warning",
        entry?.numbersNotUnique && sameNumber.length > 1
          ? t.severalSameNumber(rows)
          : t.severalRows(rows, Boolean(opts.expected?.name)),
      );
    } else if (noneMatch && opts.expected?.name && sameNumber.length) {
      const rows = rowList(sameNumber, now(), lang);
      add("same_company", "red_flag", t.sameNumberOtherName(rows, opts.expected.name));
    } else if (noneMatch && opts.expected) {
      const asked = opts.expected.name ?? opts.expected.number ?? "";
      add("same_company", "warning", t.noneMatch(asked, reading.companies.length));
    }

    // The person's own search for an open session: is it the company they asked about? Only an answer the
    // page gave counts: with no record found there is nothing to compare.
    if (opts.expected && reading.pageResult !== "no_record" && !unsure) {
      comparison = compareWithExpected(opts.expected, {
        name: name ?? undefined,
        nameLocal: nameLocal ?? undefined,
        nameLatin: nameLatin ?? undefined,
        number: number ?? undefined,
      });
      const c = comparison;
      // Where a number can belong to several companies (the UAE), a matching number also needs the name.
      const shownName = name ?? nameLocal;
      if (c.outcome === "same_number" && entry?.numbersNotUnique) {
        const byName = opts.expected.name
          ? compareWithExpected(
              { country: opts.expected.country, name: opts.expected.name },
              {
                name: name ?? undefined,
                nameLocal: nameLocal ?? undefined,
                nameLatin: nameLatin ?? undefined,
              },
            )
          : undefined;
        const o = byName?.outcome;
        if (o === "same_name" || o === "same_name_read") add("same_company", "ok", t.same);
        else if (o === "different_name" && shownName && opts.expected.name)
          add("same_company", "red_flag", t.sameNumberOtherName(shownName, opts.expected.name));
        else if (sameNumber.length > 1)
          add("same_company", "warning", t.severalSameNumber(sameNumber.map(rowLabel).join("; ")));
        else if (shownName && company)
          add("same_company", "warning", t.sameNumberCheckName(rowLabel(company)));
        else add("same_company", "warning", t.nothingShown);
      } else if (c.outcome === "same_number" || c.outcome === "same_name") add("same_company", "ok", t.same);
      else if (c.outcome === "same_name_read") add("same_company", "ok", t.sameRead(c.shown, c.read));
      else if (c.outcome === "different_number")
        add("same_company", "red_flag", t.differentNumber(c.shown, c.asked));
      else if (c.outcome === "different_name")
        add("same_company", "red_flag", t.differentName(c.shown, c.asked));
      else if (c.outcome === "similar_name") add("same_company", "warning", t.similarName(c.shown, c.asked));
      else if (c.outcome === "not_comparable") add("same_company", "warning", t.notComparable(c.asked));
      else if (c.outcome === "nothing_shown") add("same_company", "warning", t.nothingShown);
    }
  } else if (opts.expected && reading.kind === "other" && entry) {
    // Sent while a search on the official page is awaited, but it isn't one (a search engine, a social media
    // page): say so, and keep the session open for the real screenshot. Not a red flag: nothing is faked.
    const page = officialPage(entry, service) ?? "";
    add("official_site", "warning", shown ? t.siteWrong(shown, page) : t.notRegister(page));
  }

  // An expired licence or registration, on any document.
  const expiry = unsure ? undefined : company?.expiry?.trim();
  // Gregorian dates only: a Hijri date copied as it is (year 14xx) would wrongly look long expired.
  if (expiry && /^(19|20)\d{2}-\d{2}-\d{2}$/.test(expiry) && Date.parse(expiry) < now().getTime()) {
    add("expired", "red_flag", t.expired(expiry));
  }

  if (reading.kind === "work_permit")
    checkPermit(
      reading.permit,
      entry?.rules?.workPermit,
      now(),
      lang,
      add,
      officialVisaCheck(entry?.id, lang),
    );

  // The employer: in the official register?
  let registry: LookupResponse | undefined;
  if (EMPLOYER_KINDS.has(reading.kind) && !name && !nameLocal && !number) {
    add("employer_details", "warning", t.noEmployer);
  }
  // A register screenshot from a country only a person can search IS the register check: don't send them back.
  const selfSearched = isScreenshot && entry !== undefined && effectiveMode(entry, service) !== "automatic";
  if (
    (EMPLOYER_KINDS.has(reading.kind) || reading.kind === "registry_result") &&
    entry &&
    (name || number) &&
    !selfSearched
  ) {
    try {
      registry = await lookup(
        service,
        catalog,
        {
          country: entry.id,
          ...(number ? { number } : {}),
          ...(name ? { name } : {}),
          ...(nameLocal ? { nameLocal } : {}),
        },
        lang,
      );
      const v = registry.verdict;
      if (v === "found_active") add("registry", "ok", t.registryOk);
      // The name here is printed on the document, not typed: a completely different registered name for
      // its number is the borrowed-number trick, so it stays a red flag (src/checks/company/service.ts).
      else if (v === "red_flag" || registry.reason === "number_name_mismatch") {
        add("registry", "red_flag", t.registryBad);
      } else if (v === "cannot_confirm") add("registry", "warning", t.registryUnsure);
      else if (v === "needs_your_step") add("registry", "could_not_check", t.registryManual);
      else if (registry.reason === "source_unavailable") add("registry", "could_not_check", t.registryDown);
      else add("registry", "could_not_check", t.registryNone);
    } catch {
      add("registry", "could_not_check", t.registryDown);
    }
  }

  // Money.
  const rules = entry?.rules;
  const countryName = entry?.name[lang] ?? "";
  for (const p of reading.payments) {
    if (p.payTo === "personal_account") add("payment_to_personal_account", "red_flag", t.personalAccount);
    else if (p.payTo === "cash") add("payment_cash", "warning", t.cash);
  }
  const takaAsked = takaAskedFor(reading.payments);
  if (rules?.feeCapBdt && takaAsked > rules.feeCapBdt) {
    add(
      "fee_over_cap",
      "red_flag",
      t.feeOverCap(formatTaka(takaAsked), formatTaka(rules.feeCapBdt), countryName),
    );
  } else if (reading.payments.length > 0) add("payment", "warning", t.payment);

  // Working hours against the country's labour law.
  const hours = reading.job.hoursPerDay;
  if (rules?.maxHoursPerDay && hours > rules.maxHoursPerDay) {
    const domesticMax = rules.domesticMaxHoursPerDay;
    if (domesticMax && DOMESTIC_JOB.test(reading.job.title)) {
      if (hours > domesticMax) add("hours", "red_flag", t.hoursOverDomestic(hours, domesticMax));
    } else add("hours", "warning", t.hoursOver(hours, rules.maxHoursPerDay, domesticMax));
  }

  // Signs the reader saw in the document.
  for (const s of reading.signs) {
    if (s.code === "missing_employer_details" && (name || number)) continue;
    const text =
      s.code === "passport_kept_by_employer" && rules?.passportKeepingBanned
        ? t.passportBanned(countryName)
        : t.sign[s.code];
    // An edited-looking visa: the country's official visa check, when the catalogue has one.
    const official =
      s.code === "looks_edited" && reading.kind === "visa" ? officialVisaCheck(entry?.id, lang) : undefined;
    add(
      s.code,
      RED_SIGNS.has(s.code) ? "red_flag" : "warning",
      official ? `${text} ${t.editedCheck(official)}` : text,
    );
  }

  // Several licences with the number and none chosen: show only the number they share.
  const shared =
    several.length && new Set(several.map((c) => canonNumber(c.number))).size === 1
      ? clean(several[0]?.number, 40)
      : undefined;
  const shownCompany = unsure
    ? shared
      ? { number: shared }
      : undefined
    : name || nameLocal || number
      ? {
          ...(name || nameLocal ? { name: name ?? nameLocal } : {}),
          ...(number ? { number } : {}),
          ...(status ? { status } : {}),
        }
      : undefined;
  // Only a person can search here: open an evidence session for the company on this document.
  const evidence: Expected | undefined =
    registry?.verdict === "needs_your_step" && entry
      ? { country: entry.id, ...(name ? { name } : {}), ...(number ? { number } : {}) }
      : undefined;
  const done = finish(reading, opts, checks, entry, shownCompany, registry, evidence, isScreenshot);
  return comparison ? { ...done, comparison: comparison.outcome } : done;
}

/** A work permit issued abroad against what the country's guide says about one (Italy's nulla osta). */
function checkPermit(
  p: DocReading["permit"],
  rules: WorkPermitRules | undefined,
  now: Date,
  lang: Lang,
  add: (id: string, outcome: CheckOutcome, text: string) => void,
  official?: string,
): void {
  const t = T[lang];
  const day = (s: string) =>
    /^20\d{2}-\d{2}-\d{2}$/.test(s.trim()) && !Number.isNaN(Date.parse(s.trim())) ? s.trim() : undefined;
  const issued = day(p.issuedOn);
  const until = day(p.validUntil);
  if (rules) {
    const name = rules.name[lang];
    if (p.validMonths > rules.maxMonths)
      add("permit_validity", "red_flag", t.permitTooLong(name, p.validMonths, rules.maxMonths));
    if (issued) {
      const last = new Date(issued);
      last.setUTCMonth(last.getUTCMonth() + rules.maxMonths);
      if (last.getTime() < now.getTime())
        add("permit_old", "warning", t.permitOld(name, issued, rules.maxMonths, rules.olderOk[lang]));
    }
    const code = p.typeCode.toUpperCase().replace(/[^A-Z]+/g, "/");
    const known = rules.codes?.find((c) => c.code === code.replace(/^\/|\/$/g, ""));
    if (known) add("permit_code", "warning", known.text[lang]);
    add("permit_check", "could_not_check", rules.check[lang]);
  } else add("permit_check", "could_not_check", t.permitCheck(official));
  if (until && Date.parse(until) < now.getTime() - DAY_MS)
    add("permit_ended", "warning", t.permitEnded(until));
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The country's official visa or permit check from the visa catalogue ("authority, url"), if it has one. */
function officialVisaCheck(countryId: string | undefined, lang: Lang): string | undefined {
  const v = countryId ? findVisaCountry(countryId) : undefined;
  const c = v?.checks.find((x) => x.when === "before_travel" && x.url) ?? v?.checks.find((x) => x.url);
  return c?.url ? `${c.authority[lang]}, ${c.url}` : undefined;
}

function finish(
  reading: DocReading,
  opts: AssessOptions,
  checks: DocCheck[],
  entry: CountryCatalogEntry | undefined,
  company: DocAssessment["company"],
  registry: LookupResponse | undefined,
  evidence?: Expected,
  screenshot = reading.kind === "registry_result",
): DocAssessment {
  const { lang } = opts;
  const t = T[lang];
  const risk = riskOf(checks);
  const country = entry
    ? { id: entry.id, name: entry.name, mode: effectiveMode(entry, opts.service) }
    : undefined;

  const what = [
    KIND[reading.kind][lang],
    company ? `${company.name ?? ""}${company.number ? ` (${company.number})` : ""}`.trim() : "",
    country ? country.name[lang] : "",
  ].filter(Boolean);
  const title = clean(reading.job.title);
  const lines = [`${t.read} ${what.join(" · ")}`];
  if (reading.legible && title) lines.push(t.job(title, payText(reading)));

  const parts = [lines.join("\n"), t.risk[risk]];
  // Most serious first.
  const order: CheckOutcome[] = ["red_flag", "warning", "could_not_check", "ok"];
  const sorted = [...checks].sort((a, b) => order.indexOf(a.outcome) - order.indexOf(b.outcome));
  if (sorted.length) parts.push(sorted.map((c) => `${ICON[c.outcome]} ${c.text}`).join("\n"));
  // The register's own answer already says what a register check doesn't prove; else our short note.
  const showRegistry = registry !== undefined && registry.verdict !== "found_active";
  if (showRegistry) parts.push(`${t.registryHeading}\n${registry.message}`);
  if (evidence) parts.push(EVIDENCE_ASK[lang]);
  if (screenshot) parts.push(t.screenshotNote);
  if (reading.legible && !showRegistry) parts.push(t.notProof);
  parts.push(t.help(HELP[lang]));

  return {
    version: 1,
    kind: reading.kind,
    risk,
    ...(country ? { country } : {}),
    ...(company ? { company } : {}),
    checks,
    ...(registry ? { registry } : {}),
    ...(evidence ? { evidence } : {}),
    message: parts.join("\n\n"),
  };
}
