/**
 * What the employer check can do in each destination, most important first (OEP clearances, 2026).
 * Facts come from verification/company/research/*.md (researched 4 Dec 2026) and the summary in
 * verification/company/automation-research.md. Every URL is copied from those notes; where the notes give
 * no page a person can open, there is no `official` entry. Contract: catalog-types.ts.
 */
import type { CountryCatalogEntry } from "./catalog-types.ts";
import type { Lang } from "./types.ts";

type Text = Record<Lang, string>;

/** whyManual for a page whose register the bot itself searches (when its source is switched on). */
const SECOND_CHECK: Text = {
  en: "The bot can search this register itself. This page lets you check with your own eyes as well.",
  bn: "এই রেজিস্টার বট নিজেই খুঁজতে পারে। নিজের চোখে আরেকবার দেখতে চাইলে এই পেজটি খুলুন।",
};

/** The BMET permission letter: names the employer and city, never a registration number. */
export const BMET_LETTER: Text = {
  en: "Ask the agency to show you BMET's permission letter for your job. The employer's name and city on it should be the same as on your visa and contract.",
  bn: "আপনার চাকরির জন্য BMET-এর নিয়োগানুমতি পত্রটি এজেন্সির কাছে দেখতে চান। সেখানে নিয়োগকর্তার নাম ও শহর আপনার ভিসা ও চুক্তিপত্রের সাথে একই হওয়া উচিত।",
};

/** whyManual for Russia's two tax-service searches (egrul.nalog.ru, pb.nalog.ru). */
const RU_FNS_WHY: Text = {
  en: "A picture check (CAPTCHA) can switch on at any time, and we found no rules on whether a program may use this search, so the bot does not search it.",
  bn: "যেকোনো সময় ছবির যাচাই (CAPTCHA) চালু হতে পারে, আর প্রোগ্রাম দিয়ে এই সার্চ ব্যবহারের কোনো নিয়ম আমরা পাইনি, তাই বট এটি খোঁজে না।",
};

/** A Korean business registration number (사업자등록번호), checked by its check digit, as 10 digits. */
export function normaliseKoreanBizNo(raw: string): string | undefined {
  const d = raw.replace(/[\s.-]/g, "");
  if (!/^\d{10}$/.test(d)) return undefined;
  const w = [1, 3, 7, 1, 3, 7, 1, 3, 5];
  let sum = w.reduce((acc, weight, i) => acc + Number(d[i]) * weight, 0);
  sum += Math.floor((Number(d[8]) * 5) / 10);
  return (10 - (sum % 10)) % 10 === Number(d[9]) ? d : undefined;
}

export const CATALOG: readonly CountryCatalogEntry[] = [
  {
    id: "sa",
    name: { en: "Saudi Arabia", bn: "সৌদি আরব" },
    aliases: [
      "saudi arabia",
      "saudi",
      "soudi",
      "sowdi",
      "saudia",
      "ksa",
      "riyadh",
      "jeddah",
      "সৌদি",
      "সৌদি আরব",
    ],
    guide: "saudi-arabia",
    mode: "guided",
    // The unified number (700…, on the CR certificate and in ZATCA's check) and the CR number: 10 digits.
    companyNumbers: [
      {
        label: {
          en: "unified number (10 digits starting with 7) or CR number (10 digits)",
          bn: "ইউনিফায়েড নম্বর (7 দিয়ে শুরু, 10 সংখ্যা) বা সিআর নম্বর (10 সংখ্যা)",
        },
        find: /\b[1-57]\d{9}\b/,
        normalise: (raw) => {
          const d = raw.replace(/[\s.-]/g, "");
          return /^[1-57]\d{9}$/.test(d) ? d : undefined;
        },
      },
    ],
    // The Ministry of Commerce's company search (mc.gov.sa … Commercial-data.aspx) now starts with a Nafath
    // login for a Saudi ID or Iqama holder (tested from Bangladesh, 5 Dec 2026): a worker can't use it, and
    // typing a company number there sends a login request to whoever holds that ID. Never point people to it.
    official: [
      {
        // ZATCA's public VAT check (countries/saudi-arabia facts CV0007-CV0011): by the unified number, no login;
        // Google reCAPTCHA Enterprise stops programs. Opened from Bangladesh on 5 Dec 2026.
        authority: {
          en: "Before you apply, no passport needed: VAT check of ZATCA (Saudi tax authority), by the company's number",
          bn: "আবেদনের আগে, পাসপোর্ট লাগবে না: ZATCA (সৌদি কর কর্তৃপক্ষ)-এর ভ্যাট যাচাই, কোম্পানির নম্বর দিয়ে",
        },
        url: "https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx",
        steps: {
          en: [
            "Ask the agency for the employer's unified number (it starts with 7 and is on the CR certificate).",
            "Under Type, choose CR National Number, then type the number.",
            'Tick "I confirm reading terms and conditions" and press Send.',
          ],
          bn: [
            "এজেন্সির কাছে নিয়োগকর্তার ইউনিফাইড নম্বর চান (৭ দিয়ে শুরু, CR সনদে লেখা থাকে)।",
            "Type-এ CR National Number বেছে নিন, তারপর নম্বরটি লিখুন।",
            '"I confirm reading terms and conditions"-এ টিক দিয়ে Send চাপুন।',
          ],
        },
        goodResult: {
          en: '"Validated successfully", "Registered with VAT: Yes", and the name (in Arabic) is your employer\'s. Not found? A business earning under SAR 375,000 a year doesn\'t have to register for VAT: use the QR code instead.',
          bn: '"Validated successfully", "Registered with VAT: Yes", আর নামটি (আরবিতে) আপনার নিয়োগকর্তার। না পেলে: বছরে 3,75,000 রিয়ালের কম আয়ের ব্যবসার ভ্যাট নিবন্ধন বাধ্যতামূলক নয়, তাই QR কোড দিয়ে যাচাই করুন।',
        },
        whyManual: {
          en: "The page is protected by Google reCAPTCHA, which stops programs.",
          bn: "পেজটি Google reCAPTCHA দিয়ে সুরক্ষিত, যা প্রোগ্রাম আটকায়।",
        },
      },
      {
        authority: {
          en: "Before you apply, no passport needed: the QR code on the employer's commercial registration (CR) certificate (Ministry of Commerce)",
          bn: "আবেদনের আগে, পাসপোর্ট লাগবে না: নিয়োগকর্তার কমার্শিয়াল রেজিস্ট্রেশন (CR) সনদের QR কোড (বাণিজ্য মন্ত্রণালয়)",
        },
        // No link: the check is the code on the paper. Source: mc.gov.sa/ar/mediacenter/News/Pages/25-05-25-01.aspx
        hosts: ["gov.sa", "business.sa"],
        steps: {
          en: [
            "Ask the agency for the employer's CR certificate (a one-page certificate since 2025, with a QR code on the left).",
            "Scan the QR code with your phone's camera.",
            "Check the web address that opens ends in .gov.sa, and that the company name and number are the same as on your job offer.",
          ],
          bn: [
            "এজেন্সির কাছে নিয়োগকর্তার CR সনদ চান (২০২৫ থেকে এক পাতার সনদ, বাঁ দিকে একটি QR কোড)।",
            "ফোনের ক্যামেরা দিয়ে QR কোডটি স্ক্যান করুন।",
            "যে পেজ খোলে তার ঠিকানা .gov.sa দিয়ে শেষ হচ্ছে কি না দেখুন, আর কোম্পানির নাম ও নম্বর চাকরির অফারের সাথে একই কি না মিলিয়ে নিন।",
          ],
        },
        goodResult: {
          en: "The company's data (activities, registration date, annual confirmation date, managers) under the same name. New certificates have no expiry date; an old annual confirmation date is a warning sign.",
          bn: "একই নামে কোম্পানির তথ্য (কাজের ধরন, নিবন্ধনের তারিখ, বার্ষিক নিশ্চিতকরণের তারিখ, পরিচালক)। নতুন সনদে মেয়াদের তারিখ থাকে না; বার্ষিক নিশ্চিতকরণের তারিখ অনেক পুরোনো হলে সতর্ক হোন।",
        },
        whyManual: {
          en: "The Ministry's company search now needs a login with a Saudi ID or Iqama (Nafath), and its paid data service (Wathq) needs a Saudi account holder.",
          bn: "মন্ত্রণালয়ের কোম্পানি খোঁজার পেজে এখন সৌদি আইডি বা ইকামা দিয়ে লগইন (নাফাথ) লাগে, আর টাকা দিয়ে নেওয়া তথ্যসেবা (Wathq) চালু করতে সৌদি অ্যাকাউন্টধারী লাগে।",
        },
      },
      {
        authority: {
          en: "After the agency applies for your visa: KSA Visa (Saudi Ministry of Foreign Affairs), Track Application",
          bn: "এজেন্সি ভিসার আবেদন করার পর: KSA Visa (সৌদি পররাষ্ট্র মন্ত্রণালয়), Track Application",
        },
        url: "https://ksavisa.sa/track-application",
        steps: {
          en: [
            "Type the visa number (10 digits) or the application number. Before the visa is issued, ask the agency for the application number.",
            "Type your own passport number.",
            "Type the letters from the picture and press Track my application, then View.",
            "Check the sponsor (employer), the occupation and the visa type: they must be the same as on your job offer and BMET permission letter, and the visa must be a work visa.",
          ],
          bn: [
            "ভিসা নম্বর (১০ সংখ্যা) বা আবেদন নম্বর লিখুন। ভিসা হওয়ার আগে এজেন্সির কাছে আবেদন নম্বর চান।",
            "আপনার নিজের পাসপোর্ট নম্বর লিখুন।",
            "ছবির অক্ষরগুলো লিখে Track my application চাপুন, তারপর View চাপুন।",
            "স্পনসর (নিয়োগকর্তা), পেশা আর ভিসার ধরন দেখুন: চাকরির অফার ও বিএমইটি অনুমতিপত্রের সাথে মিলতে হবে, আর ভিসাটি কাজের ভিসা হতে হবে।",
          ],
        },
        goodResult: {
          en: "A work visa, with the same sponsor and occupation as on your job offer.",
          bn: "কাজের ভিসা, আর স্পনসর ও পেশা চাকরির অফারের সাথে একই।",
        },
        whyManual: {
          en: "A picture check (CAPTCHA) on every search, and it needs your own passport number, which the bot never asks for.",
          bn: "প্রতিবার খোঁজার সময় ছবির অক্ষর (CAPTCHA) লিখতে হয়, আর আপনার নিজের পাসপোর্ট নম্বর লাগে, যা বট কখনো চায় না।",
        },
      },
    ],
    fallback: {
      en: [
        "Don't type a company number on the Ministry of Commerce's own company search: it asks for a Saudi ID or Iqama and a Nafath login.",
        "Take copies of the visa and your passport's visa page to BMET (89/2 Kakrail, Dhaka) or your DEMO office: they check the visa online, free, within 3 working days.",
        BMET_LETTER.en,
      ],
      bn: [
        "বাণিজ্য মন্ত্রণালয়ের নিজস্ব কোম্পানি খোঁজার পেজে কোম্পানির নম্বর লিখবেন না: সেখানে সৌদি আইডি বা ইকামা আর নাফাথ লগইন চায়।",
        "ভিসা ও পাসপোর্টের ভিসার পাতার কপি নিয়ে বিএমইটি (89/2 কাকরাইল, ঢাকা) বা আপনার জেলার DEMO অফিসে যান: তারা বিনা খরচে 3 কর্মদিবসের মধ্যে ভিসা অনলাইনে যাচাই করে।",
        BMET_LETTER.bn,
      ],
    },
    // countries/saudi-arabia: C0001 (8 hours a day, more is overtime: C0005), D0004 (house workers 10),
    // A0013 (Tk 165,000 cap, 2016), C0022 (the employer may never keep the passport).
    rules: {
      maxHoursPerDay: 8,
      domesticMaxHoursPerDay: 10,
      feeCapBdt: 165000,
      passportKeepingBanned: true,
      facts: ["C0001", "C0005", "D0004", "A0013", "C0022"],
    },
    evidence:
      "research/gulf.md § Saudi Arabia; countries/saudi-arabia/doc.md Step 1 (ZATCA VAT check, CV0007-CV0011) and Step 7 (ksavisa.sa, BMET visa check); mc.gov.sa news 25-05-25-01 (CR QR); Nafath login on Commercial-data.aspx seen 5 Dec 2026",
    checkedOn: "2026-12-05",
  },
  {
    id: "sg",
    name: { en: "Singapore", bn: "সিঙ্গাপুর" },
    aliases: ["singapore", "singapur", "shingapur", "সিঙ্গাপুর", "সিংগাপুর"],
    guide: "singapore",
    mode: "automatic",
    evidence: "research/sea.md § Singapore",
    checkedOn: "2026-12-04",
  },
  {
    id: "qa",
    name: { en: "Qatar", bn: "কাতার" },
    aliases: ["qatar", "katar", "kotar", "doha", "কাতার"],
    guide: "qatar",
    mode: "fallback",
    official: [
      {
        authority: {
          en: "Qatar Financial Centre Authority (QFCA): QFC public register",
          bn: "কাতার ফাইন্যান্সিয়াল সেন্টার অথরিটি (QFCA): QFC পাবলিক রেজিস্টার",
        },
        url: "https://www.qfc.qa/en/public-register",
        steps: {
          en: [
            "Open the public register and type the company's name, or its 5-digit QFC number.",
            "Only firms licensed in the Qatar Financial Centre (finance and professional services) are listed. Most employers of migrant workers are not, so a company missing here proves nothing.",
          ],
          bn: [
            "পাবলিক রেজিস্টার খুলে কোম্পানির নাম বা 5 সংখ্যার QFC নম্বর লিখুন।",
            "এখানে শুধু কাতার ফাইন্যান্সিয়াল সেন্টারের লাইসেন্স পাওয়া প্রতিষ্ঠান (আর্থিক ও পেশাদার সেবা) থাকে। প্রবাসী শ্রমিক নেয় এমন বেশিরভাগ কোম্পানি এখানে নেই, তাই এখানে না পাওয়া মানে কিছু প্রমাণ হয় না।",
          ],
        },
        goodResult: {
          en: 'Status "Licensed". "In Liquidation", "Inactive" or "Suspended" means trouble; "Licence Withdrawn" or "Not Licensed" means closed.',
          bn: 'স্ট্যাটাস "Licensed"। "In Liquidation", "Inactive" বা "Suspended" মানে সমস্যা আছে; "Licence Withdrawn" বা "Not Licensed" মানে বন্ধ।',
        },
        whyManual: {
          en: "It covers only QFC firms, and its terms bar storing results, so the bot does not search it.",
          bn: "এতে শুধু QFC-র প্রতিষ্ঠান থাকে, আর এর শর্তে ফলাফল সংরক্ষণ নিষেধ, তাই বট এটি খোঁজে না।",
        },
      },
    ],
    fallback: {
      en: [
        "Qatar's company register (Ministry of Commerce and Industry, MOCI) can only be searched with a Qatari ID login and the company's consent.",
        'Ask the agency for the employer\'s commercial registration (CR) number and its "Regulatory Record Report", which the company itself gets from MOCI.',
        BMET_LETTER.en,
        "Ask the labour wing of the Bangladesh embassy in Doha whether it attested this employer's demand letter (contacts in the BRAC Qatar guide).",
      ],
      bn: [
        "কাতারের কোম্পানি রেজিস্টার (বাণিজ্য ও শিল্প মন্ত্রণালয়, MOCI) খুঁজতে কাতারি আইডি দিয়ে লগইন আর কোম্পানির সম্মতি লাগে।",
        'এজেন্সির কাছে নিয়োগকর্তার কমার্শিয়াল রেজিস্ট্রেশন (CR) নম্বর এবং "Regulatory Record Report" চান; কোম্পানি নিজে এটি MOCI থেকে নিতে পারে।',
        BMET_LETTER.bn,
        "দোহায় বাংলাদেশ দূতাবাসের শ্রম উইংকে জিজ্ঞেস করুন, তারা এই নিয়োগকর্তার ডিমান্ড লেটার সত্যায়ন করেছে কি না (যোগাযোগের তথ্য BRAC-এর কাতার গাইডে আছে)।",
      ],
    },
    evidence: "research/gulf.md § Qatar",
    checkedOn: "2026-12-04",
  },
  {
    id: "mv",
    name: { en: "Maldives", bn: "মালদ্বীপ" },
    // Not "male" (Malé): it would match "I am male".
    aliases: ["maldives", "maldip", "maldwip", "মালদ্বীপ"],
    guide: "maldives",
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Maldives Business Registry (Ministry of Economic Development)",
          bn: "মালদ্বীপ বিজনেস রেজিস্ট্রি (অর্থনৈতিক উন্নয়ন মন্ত্রণালয়)",
        },
        url: "https://business.egov.mv/BusinessRegistry",
        steps: {
          en: [
            "Type the company's name (at least 3 letters), or its registration number exactly as printed, e.g. C-0024/1988.",
            "Only 18 results show, so type the full name.",
          ],
          bn: [
            "কোম্পানির নাম (অন্তত 3 অক্ষর) লিখুন, অথবা নিবন্ধন নম্বরটি ঠিক যেভাবে ছাপা আছে সেভাবে লিখুন, যেমন C-0024/1988।",
            "সর্বোচ্চ 18টি ফলাফল দেখায়, তাই পুরো নাম লিখুন।",
          ],
        },
        goodResult: {
          en: 'Status "Registered" (a company) or "Issued" (a business name). "Winding Up" means the company is closing.',
          bn: 'স্ট্যাটাস "Registered" (কোম্পানি) বা "Issued" (ব্যবসার নাম)। "Winding Up" মানে কোম্পানিটি বন্ধ হওয়ার প্রক্রিয়ায় আছে।',
        },
        whyManual: SECOND_CHECK,
      },
    ],
    evidence: "research/sea.md § Maldives",
    checkedOn: "2026-12-04",
  },
  {
    id: "kw",
    name: { en: "Kuwait", bn: "কুয়েত" },
    aliases: ["kuwait", "kuweit", "koweit", "কুয়েত"],
    guide: "kuwait",
    mode: "guided",
    // The commercial registration (CR) number: short (Kuwait Finance House 26066, Zain 36025, Gulf Bank 8347,
    // in their own filings). Short numbers are common in names ("… 2000 Co."), so it counts only at the end of
    // the message, after a colon, after "CR" or "number", or on its own.
    companyNumbers: [
      {
        label: {
          en: "commercial registration (CR) number (up to 6 digits)",
          bn: "কমার্শিয়াল রেজিস্ট্রেশন (সিআর) নম্বর (৬ সংখ্যা পর্যন্ত)",
        },
        find: /(?:^|:|\b(?:cr|no|number)\b\.?|সিআর|নম্বর|নং)\s*\d{3,6}\s*$/i,
        normalise: (raw) => {
          const d = raw.replace(/\D/g, "");
          return /^\d{3,6}$/.test(d) ? d : undefined;
        },
      },
    ],
    official: [
      {
        authority: {
          en: "Ministry of Commerce and Industry (MOCI): company search",
          bn: "বাণিজ্য ও শিল্প মন্ত্রণালয় (MOCI): কোম্পানি সার্চ",
        },
        // Moved under /WebPages/ (the old /COMPANY_SEARCH.aspx gives 404). Form seen in a person's browser on
        // 7 Dec 2026: "Inquiry about partnerships, joint-stock companies, and sole proprietorships", with
        // Civil entity number, Central number, Registry number and Company Name, and an "inquiry" button.
        url: "https://info.ereg.moci.gov.kw/WebPages/COMPANY_SEARCH.aspx",
        steps: {
          en: [
            'Open the page. If it shows a "Human Verification" puzzle (CAPTCHA), solve it.',
            'Type the commercial registration (CR) number in "Registry number", or the company\'s name in "Company Name".',
            'Press "inquiry".',
            "Check that the company shown has the same name as on your visa.",
          ],
          bn: [
            'পেজটি খুলুন। "Human Verification" ধাঁধা (CAPTCHA) এলে সমাধান করুন।',
            '"Registry number" ঘরে কমার্শিয়াল রেজিস্ট্রেশন (সিআর) নম্বর, অথবা "Company Name" ঘরে কোম্পানির নাম লিখুন।',
            '"inquiry" চাপুন।',
            "যে কোম্পানি আসে, তার নাম আপনার ভিসার নামের সাথে মিলিয়ে দেখুন।",
          ],
        },
        goodResult: {
          // Seen 7 Dec 2026 for Kuwait Finance House (26066) and Zain (36025): "the condition: Effective".
          en: '"Effective" next to "the condition", and the same company name and Commercial Registration Number as on your visa. A note after the name such as "Execution Seizure" is a court order against the company: ask the agency about it.',
          bn: '"the condition"-এর পাশে "Effective", আর কোম্পানির নাম ও Commercial Registration Number আপনার ভিসার সাথে একই। নামের পরে "Execution Seizure"-এর মতো কিছু লেখা থাকলে তা কোম্পানির বিরুদ্ধে আদালতের আদেশ: এজেন্সির কাছে জানতে চান।',
        },
        whyManual: {
          en: "A CAPTCHA puzzle before every search.",
          bn: "প্রতিবার খোঁজার আগে একটি CAPTCHA ধাঁধা সমাধান করতে হয়।",
        },
      },
    ],
    evidence: "research/gulf.md § Kuwait",
    checkedOn: "2026-12-04",
  },
  {
    id: "ae",
    name: { en: "United Arab Emirates", bn: "সংযুক্ত আরব আমিরাত" },
    aliases: [
      "uae",
      "united arab emirates",
      "emirates",
      "dubai",
      "abu dhabi",
      "sharjah",
      "দুবাই",
      "আমিরাত",
      "আরব আমিরাত",
    ],
    guide: "united-arab-emirates",
    mode: "guided",
    // A Dubai trade licence number: 5 to 7 digits (Emirates Islamic Bank 107585, Emaar Development 543667,
    // in offer documents). As for Kuwait, a short number counts only at the end of the message: after a colon,
    // after "licence" or "number", or on its own, never from inside a name.
    companyNumbers: [
      {
        label: {
          en: "trade licence number (5 to 7 digits)",
          bn: "ট্রেড লাইসেন্স নম্বর (৫ থেকে ৭ সংখ্যা)",
        },
        find: /(?:^|:|\b(?:licen[cs]e|no|number)\b\.?|লাইসেন্স|নম্বর|নং)\s*\d{5,7}\s*$/i,
        normalise: (raw) => {
          const d = raw.replace(/\D/g, "");
          return /^\d{5,7}$/.test(d) ? d : undefined;
        },
      },
    ],
    // Seen 7 Dec 2026: Invest in Dubai's search for 107585 lists Emirates Islamic Bank (Department of Economy and
    // Tourism, DET) and "The Four Provinces FZ-LLC" (Dubai Development Authority, DDA): the same number.
    numbersNotUnique: true,
    official: [
      // Abu Dhabi's Tahaqaq licence check (tamm.abudhabi/wb/ded/tahaqaq) now redirects to a UAE PASS login
      // (seen from Bangladesh, 5 Dec 2026): a worker abroad can't use it, so it is in the fallback, not here.
      {
        authority: {
          en: "Invest in Dubai: licence search (Dubai)",
          bn: "Invest in Dubai: লাইসেন্স সার্চ (দুবাই)",
        },
        url: "https://app.invest.dubai.ae/search-license",
        steps: {
          // The page as seen on 7 Dec 2026: "Search License Information", one search box, and a list of results
          // (DUL No., License No., Licensing Authority, Business Name in English and Arabic, License Status).
          en: [
            "In the search box, type the licence number, the Dubai Unified License (DUL) number, or the company's name. Press the magnifier. If a picture check (hCaptcha) appears, solve it.",
            "A list appears. Find the row whose License No. and Business Name are the ones on your visa and job offer: different authorities give the same number to different companies.",
            "Check that row's Licensing Authority and License Status.",
          ],
          bn: [
            "সার্চ বক্সে লাইসেন্স নম্বর, Dubai Unified License (DUL) নম্বর, অথবা কোম্পানির নাম লিখুন। ম্যাগনিফায়ার (খোঁজার চিহ্ন) চাপুন। ছবির যাচাই (hCaptcha) এলে সমাধান করুন।",
            "একটি তালিকা আসবে। যে সারির License No. আর Business Name আপনার ভিসা ও চাকরির প্রস্তাবপত্রের সাথে মেলে, সেটি খুঁজুন: ভিন্ন ভিন্ন কর্তৃপক্ষ ভিন্ন কোম্পানিকে একই নম্বর দেয়।",
            "সেই সারির Licensing Authority আর License Status দেখুন।",
          ],
        },
        goodResult: {
          en: '"Active" under License Status, on the row with your employer\'s name and licence number. "Cancelled" means the licence is no longer valid.',
          bn: 'আপনার নিয়োগকর্তার নাম ও লাইসেন্স নম্বরের সারিতে License Status-এ "Active"। "Cancelled" মানে লাইসেন্সটি আর বৈধ নয়।',
        },
        whyManual: {
          en: "A picture check (hCaptcha) and a bot blocker stop programs, but the page opens in a browser in Bangladesh. The UAE's federal register needs a UAE Pass login.",
          bn: "ছবির যাচাই (hCaptcha) ও বট-ঠেকানো ব্যবস্থা প্রোগ্রাম আটকায়, তবে বাংলাদেশ থেকে ব্রাউজারে পেজটি খোলে। আমিরাতের কেন্দ্রীয় রেজিস্টার দেখতে UAE Pass লগইন লাগে।",
        },
      },
    ],
    fallback: {
      en: [
        "Abu Dhabi's licence check (Tahaqaq, on TAMM) now needs a UAE PASS login (the UAE's digital ID), so you can't use it from Bangladesh. Sites with similar names, like tamabudhabi.com, are not the government's: the real one is on tamm.abudhabi.",
        BMET_LETTER.en,
      ],
      bn: [
        "আবুধাবির লাইসেন্স যাচাই (TAMM-এর Tahaqaq) এখন UAE PASS (আমিরাতের ডিজিটাল আইডি) লগইন চায়, তাই বাংলাদেশ থেকে ব্যবহার করা যায় না। একই রকম নামের সাইট, যেমন tamabudhabi.com, সরকারের নয়: আসলটি tamm.abudhabi-তে।",
        BMET_LETTER.bn,
      ],
    },
    evidence: "research/gulf.md § United Arab Emirates; Tahaqaq UAE PASS login seen 5 Dec 2026",
    checkedOn: "2026-12-05",
  },
  {
    id: "jo",
    name: { en: "Jordan", bn: "জর্ডান" },
    aliases: ["jordan", "amman", "জর্ডান"],
    guide: "jordan",
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Companies Control Department (CCD): search by company name",
          bn: "কোম্পানিজ কন্ট্রোল ডিপার্টমেন্ট (CCD): কোম্পানির নাম দিয়ে খোঁজা",
        },
        url: "https://portal.ccd.gov.jo/search/bylink12.aspx",
        steps: {
          en: [
            "Type the company's name in Arabic, without the word «شركة» (company). Names are registered in Arabic only.",
            "Press «بحث» (Search).",
          ],
          bn: [
            "কোম্পানির নাম আরবিতে লিখুন, «شركة» (কোম্পানি) শব্দটি বাদ দিয়ে। নাম শুধু আরবিতেই নিবন্ধিত হয়।",
            "«بحث» (Search) চাপুন।",
          ],
        },
        goodResult: {
          en: "Status (الحالة) shows «قائمة» (active). «مفسوخة» or «مشطوبة» means closed; «تحت التصفية» means under liquidation.",
          bn: "স্ট্যাটাস (الحالة) ঘরে «قائمة» (সক্রিয়) দেখাবে। «مفسوخة» বা «مشطوبة» মানে বন্ধ; «تحت التصفية» মানে অবসায়নের (লিকুইডেশন) প্রক্রিয়ায়।",
        },
        whyManual: SECOND_CHECK,
      },
      {
        authority: {
          en: "Companies Control Department (CCD): search by national establishment number",
          bn: "কোম্পানিজ কন্ট্রোল ডিপার্টমেন্ট (CCD): ন্যাশনাল এস্টাবলিশমেন্ট নম্বর দিয়ে খোঁজা",
        },
        url: "https://portal.ccd.gov.jo/search/bylink11.aspx",
        steps: {
          en: ["Type the company's national establishment number (9 digits, e.g. 200012583) and search."],
          bn: ["কোম্পানির ন্যাশনাল এস্টাবলিশমেন্ট নম্বর (9 সংখ্যা, যেমন 200012583) লিখে খুঁজুন।"],
        },
        goodResult: {
          en: "Status (الحالة) shows «قائمة» (active).",
          bn: "স্ট্যাটাস (الحالة) ঘরে «قائمة» (সক্রিয়) দেখাবে।",
        },
        whyManual: SECOND_CHECK,
      },
    ],
    evidence: "research/mena-africa.md § Jordan",
    checkedOn: "2026-12-04",
  },
  {
    id: "it",
    name: { en: "Italy", bn: "ইতালি" },
    aliases: ["italy", "italia", "itali", "rome", "ইতালি"],
    guide: "italy",
    mode: "guided",
    official: [
      {
        authority: {
          en: "Registro Imprese (Italian Chambers of Commerce, run by InfoCamere)",
          bn: "Registro Imprese (ইতালির চেম্বার অব কমার্স, পরিচালনায় InfoCamere)",
        },
        url: "https://registroimprese.it",
        steps: {
          en: [
            "Use the free search (in Italian).",
            "Type the company's name, or its partita IVA / codice fiscale (11 digits).",
            "Check that the name and town match your nulla osta and job offer.",
          ],
          bn: [
            "বিনামূল্যের সার্চ ব্যবহার করুন (ইতালীয় ভাষায়)।",
            "কোম্পানির নাম, অথবা partita IVA / codice fiscale (11 সংখ্যা) লিখুন।",
            "নাম ও শহর আপনার nulla osta ও চাকরির অফারের সাথে মিলিয়ে দেখুন।",
          ],
        },
        goodResult: {
          en: 'Status "Registrata" (registered).',
          bn: 'স্ট্যাটাস "Registrata" (নিবন্ধিত)।',
        },
        whyManual: {
          en: "An invisible Google check (reCAPTCHA) runs on every search, so only a person's browser can use it.",
          bn: "প্রতিটি খোঁজায় চোখে-না-দেখা একটি Google যাচাই (reCAPTCHA) চলে, তাই শুধু মানুষের ব্রাউজার থেকেই এটি কাজ করে।",
        },
      },
    ],
    rules: {
      workPermit: {
        name: { en: "nulla osta", bn: "nulla osta (কাজের অনুমতিপত্র)" },
        maxMonths: 6,
        olderOk: {
          en: "Registering it on VFS's work-visa form stops it expiring: ask for proof that it was registered in your name.",
          bn: "VFS-এর কাজের ভিসার ফর্মে নিবন্ধন করা থাকলে মেয়াদ শেষ হয় না: আপনার নামে নিবন্ধনের প্রমাণ চান।",
        },
        codes: [
          {
            code: "L/N",
            text: {
              en: 'Its number has the code L/N. The Embassy says this code is for highly qualified jobs, and warns about brokers who sell an "L/N carta blu": very few Bangladeshis with one got the visa.',
              bn: 'এর নম্বরে L/N কোড আছে। দূতাবাস বলে, এই কোড উচ্চ দক্ষতার কাজের জন্য, আর যে দালালরা "L/N carta blu" বিক্রি করে তাদের থেকে সাবধান করে: এটি নিয়ে খুব কম বাংলাদেশিই ভিসা পেয়েছেন।',
            },
          },
        ],
        check: {
          en: "No public website checks a nulla osta by its number. Email it to the Italian Embassy in Dhaka, visti.dhaka@esteri.it, and ask the employer for the emails it got from the immigration desk (SUI). Your name, sex and date of birth on it must be exactly as in your passport.",
          bn: "নম্বর দিয়ে nulla osta যাচাইয়ের কোনো সরকারি ওয়েবসাইট নেই। এটি ঢাকার ইতালীয় দূতাবাসে ইমেইল করুন: visti.dhaka@esteri.it। নিয়োগকর্তার কাছে ইতালির অভিবাসন অফিসের (SUI) পাঠানো ইমেইলগুলো চান। এতে আপনার নাম, লিঙ্গ ও জন্মতারিখ পাসপোর্টের সঙ্গে হুবহু মিলতে হবে।",
        },
      },
      facts: ["W0037", "W0127", "M0013", "M0014", "M0015", "QA0027", "QA0028", "W0129"],
    },
    evidence: "research/europe.md § Italy",
    checkedOn: "2026-12-04",
  },
  {
    id: "pt",
    name: { en: "Portugal", bn: "পর্তুগাল" },
    aliases: ["portugal", "portugel", "lisbon", "পর্তুগাল"],
    mode: "fallback",
    // No official check works from Bangladesh (5 Dec 2026): the commercial register (conservatoria.justica.gov.pt)
    // refuses Bangladesh on broadband and 4G, and the EU's e-Justice company search blocks the country. The EU's
    // VIES VAT check opens, but its disclaimer allows only businesses checking trading partners and forbids
    // passing its data on, so neither the bot nor a worker should use it for this.
    fallback: {
      en: [
        "Portugal's company register (conservatoria.justica.gov.pt) and the EU's company search (e-Justice) both block connections from Bangladesh, so no official check works from here.",
        "Ask the agency for the company's certidão permanente access code (código de acesso). Someone in Portugal can open it on the register and check that the company's name and NIPC (9 digits) match your contract.",
        BMET_LETTER.en,
      ],
      bn: [
        "পর্তুগালের কোম্পানি রেজিস্টার (conservatoria.justica.gov.pt) আর ইইউ-এর কোম্পানি সার্চ (e-Justice) দুটোই বাংলাদেশ থেকে খোলে না, তাই এখান থেকে কোনো সরকারি যাচাই চলে না।",
        "এজেন্সির কাছে কোম্পানির certidão permanente-এর অ্যাক্সেস কোড (código de acesso) চান। পর্তুগালে থাকা কেউ রেজিস্টারে এটি খুলে দেখতে পারেন কোম্পানির নাম ও NIPC (৯ সংখ্যা) আপনার চুক্তিপত্রের সাথে মেলে কি না।",
        BMET_LETTER.bn,
      ],
    },
    evidence:
      "research/europe.md § Portugal; register and e-Justice blocks from Bangladesh, VIES disclaimer read, 5 Dec 2026",
    checkedOn: "2026-12-05",
  },
  {
    id: "iq",
    name: { en: "Iraq", bn: "ইরাক" },
    aliases: ["iraq", "irak", "baghdad", "erbil", "kurdistan", "ইরাক", "বাগদাদ"],
    mode: "fallback",
    fallback: {
      en: [
        "Iraq's online company search (Ministry of Trade, business.mot.gov.iq) returns no results, so it can't be used yet.",
        "Ask the agency for the employer's registration certificate from the Ministry of Trade's Companies Registration Department, and a copy of its licence.",
        "For a company in the Kurdistan Region, the trade-name search on business.digital.gov.krd shows only that a name is registered, not that the company is active.",
        BMET_LETTER.en,
        "Ask the Bangladesh embassy in Iraq whether it attested this employer's demand letter.",
      ],
      bn: [
        "ইরাকের অনলাইন কোম্পানি সার্চ (বাণিজ্য মন্ত্রণালয়, business.mot.gov.iq) কোনো ফলাফল দেয় না, তাই এখনো এটি ব্যবহার করা যায় না।",
        "এজেন্সির কাছে বাণিজ্য মন্ত্রণালয়ের কোম্পানি নিবন্ধন বিভাগের দেওয়া নিয়োগকর্তার নিবন্ধন সনদ এবং লাইসেন্সের কপি চান।",
        "কুর্দিস্তান অঞ্চলের কোম্পানির জন্য business.digital.gov.krd-এর ট্রেড-নেম সার্চ শুধু দেখায় নামটি নিবন্ধিত কি না; কোম্পানিটি চালু আছে কি না, তা দেখায় না।",
        BMET_LETTER.bn,
        "ইরাকে বাংলাদেশ দূতাবাসকে জিজ্ঞেস করুন, তারা এই নিয়োগকর্তার ডিমান্ড লেটার সত্যায়ন করেছে কি না।",
      ],
    },
    evidence: "research/mena-africa.md § Iraq",
    checkedOn: "2026-12-04",
  },
  {
    id: "rs",
    name: { en: "Serbia", bn: "সার্বিয়া" },
    aliases: ["serbia", "serbiya", "sarbia", "belgrade", "সার্বিয়া", "সারবিয়া"],
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Serbian Business Registers Agency (APR): unified entity search",
          bn: "সার্বিয়ার বিজনেস রেজিস্টার্স এজেন্সি (APR): প্রতিষ্ঠান সার্চ",
        },
        url: "https://pretraga2.apr.gov.rs/unifiedentitysearch",
        steps: {
          en: [
            "Type the company's registration number (matični broj, 8 digits, e.g. 17162543) or its name.",
            "Check that the name and town match your work permit and contract.",
          ],
          bn: [
            "কোম্পানির নিবন্ধন নম্বর (matični broj, 8 সংখ্যা, যেমন 17162543) বা নাম লিখুন।",
            "নাম ও শহর আপনার ওয়ার্ক পারমিট ও চুক্তিপত্রের সাথে মিলিয়ে দেখুন।",
          ],
        },
        goodResult: {
          en: 'Status "Активан" (active). "У ликвидацији" or "У принудној ликвидацији" means the company is being wound up; "У стечају" means bankruptcy. The bot\'s copy of this register leaves out closed companies and sole traders (preduzetnici), so if the bot does not find a company, that alone does not prove it is fake.',
          bn: 'স্ট্যাটাস "Активан" (সক্রিয়)। "У ликвидацији" বা "У принудној ликвидацији" মানে কোম্পানিটি অবসায়নের (লিকুইডেশন) প্রক্রিয়ায়; "У стечају" মানে দেউলিয়া। বটের কাছে থাকা এই রেজিস্টারের কপিতে বন্ধ কোম্পানি ও একক মালিকানার ব্যবসা (preduzetnici) থাকে না, তাই বট কোনো কোম্পানি খুঁজে না পেলে শুধু সেটুকু দিয়ে প্রমাণ হয় না যে কোম্পানিটি ভুয়া।',
        },
        whyManual: {
          en: "The bot can search APR's open data itself. This page blocked our test computer, so we have not seen it working; it may open for you.",
          bn: "APR-এর ওপেন ডেটা বট নিজেই খুঁজতে পারে। এই পেজটি আমাদের পরীক্ষার কম্পিউটার আটকে দিয়েছে, তাই এটি কেমন কাজ করে তা আমরা দেখিনি; আপনার জন্য হয়তো খুলবে।",
        },
      },
    ],
    evidence: "research/serbia-russia-belarus.md § Serbia",
    checkedOn: "2026-12-04",
  },
  {
    id: "la",
    name: { en: "Laos", bn: "লাওস" },
    aliases: ["laos", "lao", "vientiane", "লাওস"],
    mode: "guided",
    official: [
      {
        authority: {
          en: "Ministry of Industry and Commerce (MoIC): eBRS public search (electronic Business Registration System)",
          bn: "শিল্প ও বাণিজ্য মন্ত্রণালয় (MoIC): eBRS পাবলিক সার্চ (ইলেকট্রনিক ব্যবসা নিবন্ধন ব্যবস্থা)",
        },
        url: "https://ebrs.moic.gov.la/#/publicSearch",
        steps: {
          en: [
            'In "Registered enterprises", search by English name, Lao name or registration number: the 12-digit TIN, or R and 8 digits for a new individual enterprise (e.g. R00025399).',
          ],
          bn: [
            '"Registered enterprises" অংশে ইংরেজি নাম, লাও নাম বা নিবন্ধন নম্বর দিয়ে খুঁজুন: 12 সংখ্যার TIN, অথবা নতুন একক মালিকানার ব্যবসার জন্য R আর 8 সংখ্যা (যেমন R00025399)।',
          ],
        },
        goodResult: {
          en: 'Status "Active". "Suspended" or "Under Liquidation" means trouble; "Dissolved", "Merged" or "Divided" means closed.',
          bn: 'স্ট্যাটাস "Active"। "Suspended" বা "Under Liquidation" মানে সমস্যা আছে; "Dissolved", "Merged" বা "Divided" মানে বন্ধ।',
        },
        whyManual: {
          en: "It only works in a browser, and we found no rules on automated use, so the bot does not search it.",
          bn: "এটি শুধু ব্রাউজারে কাজ করে, আর প্রোগ্রাম দিয়ে ব্যবহারের কোনো নিয়ম আমরা পাইনি, তাই বট এটি খোঁজে না।",
        },
      },
      {
        authority: {
          en: "Ministry of Industry and Commerce (MoIC): National Enterprise Database (NED) search",
          bn: "শিল্প ও বাণিজ্য মন্ত্রণালয় (MoIC): ন্যাশনাল এন্টারপ্রাইজ ডেটাবেস (NED) সার্চ",
        },
        url: "http://ned.moic.gov.la/Search.asp?lang=EN",
        steps: {
          en: [
            "Type the company's name in English or Lao, or its enterprise number (10 characters, e.g. 0100002344) or tax number (TIN, 12 digits).",
            'If it says the search "returned too many records", type more of the name.',
            "Open the record and check that the name and province match your papers. If a company has more than one entry, the one with the latest registration date is the current one.",
            "From Bangladesh this page may not open (it timed out on 12 Dec 2026). Then use the eBRS search.",
          ],
          bn: [
            "কোম্পানির নাম ইংরেজি বা লাও ভাষায় লিখুন, অথবা এন্টারপ্রাইজ নম্বর (10 অক্ষর, যেমন 0100002344) বা কর নম্বর (TIN, 12 সংখ্যা) লিখুন।",
            '"returned too many records" লেখা এলে নামের আরও বেশি অংশ লিখুন।',
            "রেকর্ডটি খুলে নাম ও প্রদেশ আপনার কাগজের সাথে মিলিয়ে দেখুন। একই কোম্পানির একাধিক এন্ট্রি থাকলে যেটির নিবন্ধনের তারিখ সবচেয়ে নতুন, সেটিই বর্তমান।",
            "বাংলাদেশ থেকে এই পাতা না-ও খুলতে পারে (12 ডিসেম্বর 2026-এ খোলেনি)। তখন eBRS সার্চ ব্যবহার করুন।",
          ],
        },
        goodResult: {
          en: 'Status "Active". "Suspended Enterprise Registration Certificate" means the registration is suspended; "Cancelled" with a date means closed.',
          bn: 'স্ট্যাটাস "Active"। "Suspended Enterprise Registration Certificate" মানে নিবন্ধন স্থগিত; তারিখসহ "Cancelled" মানে বন্ধ।',
        },
        whyManual: {
          en: "It is not a secure (https) page, so type nothing there but the company's name or number. Its rules on automated use are unclear, and the ministry opens its data service only to state agencies, so the bot does not search it.",
          bn: "এটি সুরক্ষিত (https) পেজ নয়, তাই সেখানে কোম্পানির নাম বা নম্বর ছাড়া আর কিছু লিখবেন না। প্রোগ্রাম দিয়ে ব্যবহারের নিয়ম স্পষ্ট নয়, আর মন্ত্রণালয় তার ডেটা সেবা শুধু সরকারি সংস্থাকে দেয়, তাই বট এটি খোঁজে না।",
        },
      },
    ],
    fallback: {
      en: [
        "Laos has suspended new work permits, recruitment approvals and LA-B2 labour visas for Bangladeshis from 1 September to the end of 2026 (Prothom Alo, 17 September 2026).",
        "On 4 November 2026 the Ministry of Expatriates' Welfare told BMET not to give clearance for Laos without the ministry's approval.",
        "Ask the agency for the employer's enterprise number or tax number (TIN).",
        BMET_LETTER.en,
      ],
      bn: [
        "লাওস 1 সেপ্টেম্বর থেকে 2026 সালের শেষ পর্যন্ত বাংলাদেশিদের জন্য নতুন ওয়ার্ক পারমিট, নিয়োগ অনুমোদন ও LA-B2 শ্রম ভিসা দেওয়া স্থগিত রেখেছে (প্রথম আলো, 17 সেপ্টেম্বর 2026)।",
        "4 নভেম্বর 2026 প্রবাসী কল্যাণ মন্ত্রণালয় BMET-কে জানিয়েছে, মন্ত্রণালয়ের অনুমোদন ছাড়া লাওসের জন্য কাউকে ছাড়পত্র (ক্লিয়ারেন্স) না দিতে।",
        "এজেন্সির কাছে নিয়োগকর্তার এন্টারপ্রাইজ নম্বর বা কর নম্বর (TIN) চান।",
        BMET_LETTER.bn,
      ],
    },
    evidence: "research/laos-mongolia-congo.md § Laos (and the corridor context at the top)",
    checkedOn: "2026-12-04",
  },
  {
    id: "kh",
    name: { en: "Cambodia", bn: "কম্বোডিয়া" },
    aliases: ["cambodia", "kambodia", "phnom penh", "কম্বোডিয়া"],
    guide: "cambodia",
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Ministry of Commerce (MOC): business registration search",
          bn: "বাণিজ্য মন্ত্রণালয় (MOC): ব্যবসা নিবন্ধন সার্চ",
        },
        url: "https://www.businessregistration.moc.gov.kh/en/view-instance",
        steps: {
          en: [
            "Type the start of the company's name in English or Khmer (the full legal name works best), or its Single ID (8 or 10 digits).",
            'If nothing comes up, try the name without "CO., LTD.".',
          ],
          bn: [
            "কোম্পানির নামের শুরুটা ইংরেজি বা খেমার ভাষায় লিখুন (পুরো আইনি নাম লিখলে সবচেয়ে ভালো), অথবা Single ID (8 বা 10 সংখ্যা) লিখুন।",
            'কিছু না এলে নামের শেষের "CO., LTD." বাদ দিয়ে আবার চেষ্টা করুন।',
          ],
        },
        goodResult: {
          en: 'The company appears as "Registered". Closed companies are not shown at all, so a company that is missing may be closed or may never have existed.',
          bn: 'কোম্পানিটি "Registered" হিসেবে আসবে। বন্ধ কোম্পানি এখানে একেবারেই দেখায় না, তাই কোম্পানি না পেলে সেটি বন্ধ হতে পারে, অথবা কখনো ছিলই না।',
        },
        whyManual: SECOND_CHECK,
      },
    ],
    evidence: "research/sea.md § Cambodia",
    checkedOn: "2026-12-04",
  },
  {
    id: "lb",
    name: { en: "Lebanon", bn: "লেবানন" },
    aliases: ["lebanon", "beirut", "লেবানন"],
    guide: "lebanon",
    mode: "fallback",
    official: [
      {
        authority: {
          en: "Beirut Chamber of Commerce (CCIB): member directory",
          bn: "বৈরুত চেম্বার অব কমার্স (CCIB): সদস্য তালিকা",
        },
        url: "https://directory.ccib.org.lb/",
        steps: {
          en: ["Type the company's name in English or Arabic."],
          bn: ["ইংরেজি বা আরবিতে কোম্পানির নাম লিখুন।"],
        },
        goodResult: {
          en: "The company is listed. This only shows it is a Chamber member: there is no registration number or status.",
          bn: "কোম্পানিটি তালিকায় আছে। এতে শুধু বোঝা যায় এটি চেম্বারের সদস্য; কোনো নিবন্ধন নম্বর বা স্ট্যাটাস দেখায় না।",
        },
        whyManual: {
          en: "A hidden Google check (reCAPTCHA) on every search. It lists Chamber members only.",
          bn: "প্রতিটি খোঁজায় লুকানো Google যাচাই (reCAPTCHA) আছে। এতে শুধু চেম্বারের সদস্যরা থাকে।",
        },
      },
    ],
    fallback: {
      en: [
        "Lebanon's commercial register search (Ministry of Justice) returns empty pages, so it can't be used.",
        "Ask the agency for the employer's commercial register number and a copy of its registration.",
        BMET_LETTER.en,
        "Ask the labour wing of the Bangladesh embassy in Beirut to get the employer's certificate from the commercial register at the court in the company's region (contacts in the BRAC Lebanon guide).",
      ],
      bn: [
        "লেবাননের বাণিজ্যিক রেজিস্টার সার্চ (বিচার মন্ত্রণালয়) ফাঁকা পেজ দেখায়, তাই এটি ব্যবহার করা যায় না।",
        "এজেন্সির কাছে নিয়োগকর্তার বাণিজ্যিক রেজিস্টার নম্বর ও নিবন্ধনের কপি চান।",
        BMET_LETTER.bn,
        "বৈরুতে বাংলাদেশ দূতাবাসের শ্রম উইংকে অনুরোধ করুন, কোম্পানির এলাকার আদালতের বাণিজ্যিক রেজিস্টার অফিস থেকে নিয়োগকর্তার সনদ এনে দিতে (যোগাযোগের তথ্য BRAC-এর লেবানন গাইডে আছে)।",
      ],
    },
    evidence: "research/mena-africa.md § Lebanon",
    checkedOn: "2026-12-04",
  },
  {
    id: "mu",
    name: { en: "Mauritius", bn: "মরিশাস" },
    aliases: ["mauritius", "morishas", "moritius", "port louis", "মরিশাস"],
    mode: "guided",
    official: [
      {
        authority: {
          en: "Corporate and Business Registration Department (CBRD) online search, run by Mauritius Network Services (MNS)",
          bn: "কর্পোরেট অ্যান্ড বিজনেস রেজিস্ট্রেশন ডিপার্টমেন্ট (CBRD)-এর অনলাইন সার্চ, পরিচালনায় Mauritius Network Services (MNS)",
        },
        // onlinesearch.mns.mu now redirects to onlinesearch.mns.global (5 Dec 2026); both are MNS's.
        url: "https://onlinesearch.mns.global/",
        hosts: ["mns.mu", "mns.global"],
        steps: {
          en: [
            "Type the company's name, its file number, or its Business Registration Number (BRN).",
            'Wait for the "verify you are human" check (Cloudflare) to pass, then search.',
          ],
          bn: [
            "কোম্পানির নাম, ফাইল নম্বর, অথবা Business Registration Number (BRN) লিখুন।",
            '"আপনি মানুষ" যাচাইটি (Cloudflare) শেষ হওয়া পর্যন্ত অপেক্ষা করুন, তারপর খুঁজুন।',
          ],
        },
        goodResult: {
          en: "The company appears under the same name as on your job offer, with a status column. We have not yet seen the status words this page uses.",
          bn: "চাকরির অফারের নামের সাথে একই নামে কোম্পানিটি আসবে, পাশে স্ট্যাটাসের ঘর থাকবে। এই পেজ স্ট্যাটাস কোন শব্দে দেখায় তা আমরা এখনো দেখিনি।",
        },
        whyManual: {
          en: 'A Cloudflare "human" check (Turnstile) before every search.',
          bn: 'প্রতিবার খোঁজার আগে Cloudflare-এর "মানুষ" যাচাই (Turnstile) পার হতে হয়।',
        },
      },
    ],
    evidence: "research/mena-africa.md § Mauritius",
    checkedOn: "2026-12-04",
  },
  {
    id: "fj",
    name: { en: "Fiji", bn: "ফিজি" },
    aliases: ["fiji", "suva", "ফিজি"],
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Registrar of Companies (digitalFIJI): entity search",
          bn: "রেজিস্ট্রার অব কোম্পানিজ (digitalFIJI): প্রতিষ্ঠান সার্চ",
        },
        url: "https://roc.digital.gov.fj/BuyInformation/Search",
        steps: {
          en: [
            "Type the company's name or number (e.g. 2022RC000786). Searching needs no login and no email.",
            "Find the exact name in the list: a name search returns many similar names.",
          ],
          bn: [
            "কোম্পানির নাম বা নম্বর (যেমন 2022RC000786) লিখুন। খুঁজতে লগইন বা ইমেইল লাগে না।",
            "তালিকা থেকে হুবহু নামটি খুঁজে নিন: নাম দিয়ে খুঁজলে অনেক কাছাকাছি নাম আসে।",
          ],
        },
        goodResult: {
          en: 'Status "ACTIVE". "CEASED" or "DE-REGISTERED" means closed.',
          bn: 'স্ট্যাটাস "ACTIVE"। "CEASED" বা "DE-REGISTERED" মানে বন্ধ।',
        },
        whyManual: SECOND_CHECK,
      },
    ],
    evidence: "research/americas-oceania.md § Fiji",
    checkedOn: "2026-12-04",
  },
  {
    id: "ru",
    name: { en: "Russia", bn: "রাশিয়া" },
    aliases: ["russia", "rashia", "rasia", "rossiya", "moscow", "রাশিয়া", "রুশ"],
    mode: "guided",
    // EGRUL's result list prints no status word: a company is active unless an end date is shown (12 Dec 2026).
    activeWithoutStatus: true,
    official: [
      {
        authority: {
          en: "Federal Tax Service (FNS): company register extract (EGRUL)",
          bn: "ফেডারেল ট্যাক্স সার্ভিস (FNS): কোম্পানি রেজিস্টারের তথ্য (EGRUL)",
        },
        url: "https://egrul.nalog.ru/index.html",
        steps: {
          en: [
            "Type the employer's INN (tax number, 10 digits), its OGRN (registration number, 13 digits), or its name in Russian (Cyrillic letters).",
            "If a picture check (CAPTCHA) appears, solve it, then search.",
            "A name search returns many similar names: find the one with the same INN as on your papers.",
          ],
          bn: [
            "নিয়োগকর্তার INN (কর নম্বর, 10 সংখ্যা), OGRN (নিবন্ধন নম্বর, 13 সংখ্যা), অথবা রুশ ভাষায় (সিরিলিক অক্ষরে) নাম লিখুন।",
            "ছবির যাচাই (CAPTCHA) এলে সেটি সমাধান করে খুঁজুন।",
            "নাম দিয়ে খুঁজলে অনেক কাছাকাছি নাম আসে: আপনার কাগজের INN-এর সাথে যেটি মেলে, সেটি খুঁজে নিন।",
          ],
        },
        goodResult: {
          en: 'The company appears with the same name and INN as on your papers, with no "Дата прекращения деятельности" (date activity ended) and no "Дата признания регистрации недействительной" (date registration declared invalid). Either date means the company is closed or its registration is invalid.',
          bn: 'আপনার কাগজের মতো একই নাম ও INN-সহ কোম্পানিটি আসবে, এবং "Дата прекращения деятельности" (কার্যক্রম বন্ধের তারিখ) বা "Дата признания регистрации недействительной" (নিবন্ধন অবৈধ ঘোষণার তারিখ) থাকবে না। এর যেকোনো একটি তারিখ থাকলে কোম্পানিটি বন্ধ, অথবা তার নিবন্ধন অবৈধ।',
        },
        whyManual: RU_FNS_WHY,
      },
      {
        authority: {
          en: "Federal Tax Service (FNS): Transparent Business (Прозрачный бизнес)",
          bn: "ফেডারেল ট্যাক্স সার্ভিস (FNS): স্বচ্ছ ব্যবসা (Прозрачный бизнес)",
        },
        url: "https://pb.nalog.ru",
        steps: {
          en: [
            "Type the company's INN, OGRN or name in Russian (Cyrillic letters).",
            "If a picture check (CAPTCHA) appears, solve it, then search.",
          ],
          bn: [
            "কোম্পানির INN, OGRN অথবা রুশ ভাষায় (সিরিলিক অক্ষরে) নাম লিখুন।",
            "ছবির যাচাই (CAPTCHA) এলে সেটি সমাধান করে খুঁজুন।",
          ],
        },
        goodResult: {
          en: 'Status "Действующая организация" (active organisation). "Деятельность прекращена" (activity ended) means closed.',
          bn: 'স্ট্যাটাস "Действующая организация" (সক্রিয় প্রতিষ্ঠান)। "Деятельность прекращена" (কার্যক্রম বন্ধ) মানে বন্ধ।',
        },
        whyManual: RU_FNS_WHY,
      },
    ],
    evidence: "research/serbia-russia-belarus.md § Russia",
    checkedOn: "2026-12-04",
  },
  {
    id: "cy",
    name: { en: "Cyprus", bn: "সাইপ্রাস" },
    aliases: ["cyprus", "saiprus", "nicosia", "সাইপ্রাস"],
    mode: "automatic",
    evidence: "research/europe.md § Cyprus",
    checkedOn: "2026-12-04",
  },
  {
    id: "by",
    name: { en: "Belarus", bn: "বেলারুশ" },
    aliases: ["belarus", "belarush", "minsk", "বেলারুশ", "বেলারুস"],
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Ministry of Taxes and Duties (MNS): State Register of Payers",
          bn: "কর ও শুল্ক মন্ত্রণালয় (MNS): করদাতাদের রাষ্ট্রীয় রেজিস্টার",
        },
        url: "https://grp.nalog.gov.by/grp",
        steps: {
          en: [
            "Type the employer's UNP (taxpayer number, 9 digits, e.g. 600122610). If it is not on your papers, ask the agency for it.",
            "Search by UNP only: the name search asks for a picture check (CAPTCHA), and names are in Russian or Belarusian (Cyrillic letters).",
          ],
          bn: [
            "নিয়োগকর্তার UNP (করদাতা নম্বর, 9 সংখ্যা, যেমন 600122610) লিখুন। আপনার কাগজে না থাকলে এজেন্সির কাছে চান।",
            "শুধু UNP দিয়ে খুঁজুন: নাম দিয়ে খুঁজতে ছবির যাচাই (CAPTCHA) লাগে, আর নাম থাকে রুশ বা বেলারুশ ভাষায় (সিরিলিক অক্ষরে)।",
          ],
        },
        goodResult: {
          en: 'Status "Действующий" (active). Any other status, or a liquidation date, means the company is not active; "Неактивный плательщик более 12-и месяцев" means it has not been an active taxpayer for over 12 months.',
          bn: 'স্ট্যাটাস "Действующий" (সক্রিয়)। অন্য যেকোনো স্ট্যাটাস, বা অবসায়নের (লিকুইডেশন) তারিখ থাকলে কোম্পানিটি সক্রিয় নয়; "Неактивный плательщик более 12-и месяцев" মানে 12 মাসের বেশি সময় ধরে এটি সক্রিয় করদাতা নয়।',
        },
        whyManual: SECOND_CHECK,
      },
    ],
    evidence: "research/serbia-russia-belarus.md § Belarus",
    checkedOn: "2026-12-04",
  },
  {
    id: "mn",
    name: { en: "Mongolia", bn: "মঙ্গোলিয়া" },
    aliases: ["mongolia", "mongoliya", "ulaanbaatar", "ulan bator", "মঙ্গোলিয়া", "মংগোলিয়া"],
    mode: "automatic",
    official: [
      {
        authority: {
          en: "General Authority for State Registration (GASR): open data",
          bn: "রাষ্ট্রীয় নিবন্ধন সাধারণ কর্তৃপক্ষ (GASR): ওপেন ডেটা",
        },
        url: "https://opendata.burtgel.gov.mn/",
        steps: {
          en: [
            "On a computer, download entities.csv from the downloads list (about 159 MB; free, no sign-up).",
            "Search it for the employer's register number (7 digits, e.g. 2693321).",
            "Company names are in Mongolian Cyrillic only, so an English name on your papers may not match: ask the agency for the register number.",
          ],
          bn: [
            "কম্পিউটারে ডাউনলোড তালিকা থেকে entities.csv ফাইলটি নামান (প্রায় 159 MB; বিনামূল্যে, নিবন্ধন লাগে না)।",
            "ফাইলে নিয়োগকর্তার রেজিস্টার নম্বর (7 সংখ্যা, যেমন 2693321) খুঁজুন।",
            "কোম্পানির নাম শুধু মঙ্গোলীয় সিরিলিক অক্ষরে থাকে, তাই আপনার কাগজের ইংরেজি নাম না-ও মিলতে পারে: এজেন্সির কাছে রেজিস্টার নম্বরটি চান।",
          ],
        },
        goodResult: {
          en: 'Status "Хэвийн" (normal). "Хориг тавьсан" (ban imposed) or "Татан бууж байна" (being liquidated) means trouble; "Улсын бүртгэлээс хасагдсан" (removed from the state register) or "Татан буугдсан" (liquidated) means closed.',
          bn: 'স্ট্যাটাস "Хэвийн" (স্বাভাবিক)। "Хориг тавьсан" (নিষেধাজ্ঞা আরোপিত) বা "Татан бууж байна" (অবসায়নের প্রক্রিয়ায়) মানে সমস্যা আছে; "Улсын бүртгэлээс хасагдсан" (রাষ্ট্রীয় রেজিস্টার থেকে বাদ) বা "Татан буугдсан" (অবসায়িত) মানে বন্ধ।',
        },
        whyManual: SECOND_CHECK,
      },
    ],
    evidence: "research/laos-mongolia-congo.md § Mongolia",
    checkedOn: "2026-12-04",
  },
  {
    id: "cg",
    name: { en: "Republic of the Congo", bn: "কঙ্গো প্রজাতন্ত্র" },
    aliases: [
      "congo",
      "republic of the congo",
      "congo brazzaville",
      "brazzaville",
      "pointe-noire",
      "kongo",
      "কঙ্গো",
      "কংগো",
    ],
    mode: "fallback",
    fallback: {
      en: [
        "On 4 November 2026 the Ministry of Expatriates' Welfare told BMET not to give clearance for Congo without the ministry's approval.",
        "The Republic of the Congo (Brazzaville) has no public company search: companies are registered (RCCM) at the commercial courts in Brazzaville and Pointe-Noire.",
        "Ask the agency for the company's RCCM extract (extrait RCCM). The RCCM number looks like CG-BZV-01-2023-B13-00576: its town code (BZV Brazzaville, PNR Pointe-Noire) should match the employer's city.",
        "Ask ACPCE, the agency that registers new companies (infos@acpce.cg), to confirm the company is registered. Phone: +242 06 628 7290.",
        BMET_LETTER.en,
        'If the job is in the Democratic Republic of the Congo (Kinshasa), search the company\'s name on https://rccm.cd/ instead: status "En activité" means active.',
      ],
      bn: [
        "4 নভেম্বর 2026 প্রবাসী কল্যাণ মন্ত্রণালয় BMET-কে জানিয়েছে, মন্ত্রণালয়ের অনুমোদন ছাড়া কঙ্গোর জন্য কাউকে ছাড়পত্র (ক্লিয়ারেন্স) না দিতে।",
        "কঙ্গো প্রজাতন্ত্রে (ব্রাজাভিল) কোম্পানি খোঁজার কোনো পাবলিক সার্চ নেই: ব্রাজাভিল ও পয়েন্ট-নোয়ারের বাণিজ্যিক আদালতে কোম্পানির নিবন্ধন (RCCM) হয়।",
        "এজেন্সির কাছে কোম্পানির RCCM নিবন্ধনের কপি (extrait RCCM) চান। RCCM নম্বর দেখতে CG-BZV-01-2023-B13-00576-এর মতো: এর শহরের কোড (BZV ব্রাজাভিল, PNR পয়েন্ট-নোয়ার) নিয়োগকর্তার শহরের সাথে মিলতে হবে।",
        "নতুন কোম্পানি নিবন্ধনের সংস্থা ACPCE-কে (infos@acpce.cg) জিজ্ঞেস করুন, কোম্পানিটি নিবন্ধিত কি না। ফোন: +242 06 628 7290।",
        BMET_LETTER.bn,
        'চাকরিটি গণতান্ত্রিক কঙ্গো প্রজাতন্ত্রে (কিনশাসা) হলে https://rccm.cd/ সাইটে কোম্পানির নাম দিয়ে খুঁজুন: স্ট্যাটাস "En activité" মানে সক্রিয়।',
      ],
    },
    evidence: "research/laos-mongolia-congo.md § Congo (Republic of the Congo, Brazzaville)",
    checkedOn: "2026-12-04",
  },
  {
    id: "my",
    name: { en: "Malaysia", bn: "মালয়েশিয়া" },
    aliases: [
      "malaysia",
      "malaysian",
      "malayshia",
      "malaysiya",
      "maleshia",
      "kuala lumpur",
      "মালয়েশিয়া",
      "মালয়শিয়া",
      "মালেশিয়া",
    ],
    guide: "malaysia",
    mode: "guided",
    official: [
      {
        authority: {
          en: "Companies Commission of Malaysia (SSM): e-Search",
          bn: "মালয়েশিয়ার কোম্পানিজ কমিশন (SSM): e-Search",
        },
        url: "https://www.ssm.com.my/Pages/e-Search.aspx",
        steps: {
          en: [
            "Type the company's SSM registration number: 12 digits (e.g. 196001000142) or the old form (e.g. 3813-K). The free search does not take names.",
            'Tick "I\'m not a robot" (reCAPTCHA), then press Search.',
            "Check that the name shown is the same as on your demand letter and calling visa.",
          ],
          bn: [
            "কোম্পানির SSM নিবন্ধন নম্বর লিখুন: 12 সংখ্যা (যেমন 196001000142) বা পুরোনো ধরন (যেমন 3813-K)। বিনামূল্যের সার্চে নাম দিয়ে খোঁজা যায় না।",
            '"I\'m not a robot" (reCAPTCHA) টিক দিয়ে Search চাপুন।',
            "যে নাম আসে, তা আপনার ডিমান্ড লেটার ও কলিং ভিসার নামের সাথে মিলিয়ে দেখুন।",
          ],
        },
        goodResult: {
          en: 'The number brings up the same company name as on your demand letter, with status "EXISTING" (registered and active). For full details, SSM e-Info sells a Company Profile for RM15.40.',
          bn: 'নম্বরটি দিলে ডিমান্ড লেটারের মতো একই কোম্পানির নাম আসবে, স্ট্যাটাস "EXISTING" (নিবন্ধিত ও চালু)। পুরো তথ্যের জন্য SSM e-Info থেকে RM15.40-এ Company Profile কেনা যায়।',
        },
        whyManual: {
          en: "A Google check (reCAPTCHA) on every search. SSM's data service for programs is paid, price on request.",
          bn: "প্রতিটি খোঁজায় Google যাচাই (reCAPTCHA) আছে। প্রোগ্রামের জন্য SSM-এর তথ্যসেবা টাকা দিয়ে নিতে হয়; দাম জানতে আবেদন করতে হয়।",
        },
      },
    ],
    evidence: "research/sea.md § Malaysia",
    checkedOn: "2026-12-04",
  },
  {
    id: "fr",
    name: { en: "France", bn: "ফ্রান্স" },
    aliases: ["france", "french", "paris", "ফ্রান্স", "ফ্রান্সে"],
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Annuaire des Entreprises (French government company directory)",
          bn: "Annuaire des Entreprises (ফরাসি সরকারের কোম্পানি তালিকা)",
        },
        url: "https://annuaire-entreprises.data.gouv.fr/",
        steps: {
          en: ["Type the company's name or its SIREN number (9 digits)."],
          bn: ["কোম্পানির নাম বা SIREN নম্বর (9 সংখ্যা) লিখুন।"],
        },
        goodResult: {
          en: "The company appears under the same name as on your contract and is shown as active, not closed.",
          bn: "চুক্তিপত্রের নামের সাথে একই নামে কোম্পানিটি আসবে এবং চালু (বন্ধ নয়) দেখাবে।",
        },
        whyManual: SECOND_CHECK,
      },
    ],
    evidence:
      "research/BRIEF.md § Context (France built); navigator-bot/src/checks/company/sources/fr-rne.ts",
    checkedOn: "2026-12-02",
  },
  {
    id: "gb",
    name: { en: "United Kingdom", bn: "যুক্তরাজ্য" },
    aliases: [
      "uk",
      "united kingdom",
      "england",
      "britain",
      "london",
      "bilet",
      "যুক্তরাজ্য",
      "ইংল্যান্ড",
      "লন্ডন",
      "বিলেত",
    ],
    guide: "united-kingdom",
    mode: "automatic",
    evidence: "research/europe.md § United Kingdom",
    checkedOn: "2026-12-04",
  },
  {
    id: "bn",
    name: { en: "Brunei", bn: "ব্রুনাই" },
    aliases: ["brunei", "bandar seri begawan", "ব্রুনাই"],
    guide: "brunei",
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Registry of Companies and Business Names (Ministry of Finance and Economy, One Common Portal)",
          bn: "রেজিস্ট্রি অব কোম্পানিজ অ্যান্ড বিজনেস নেমস (অর্থ ও অর্থনীতি মন্ত্রণালয়, One Common Portal)",
        },
        url: "https://eservices.ocp.mofe.gov.bn/public/search",
        steps: {
          en: [
            "Type the company's name, or its number: RC and 8 digits for a company (e.g. RC00003275), P and 8 digits for a business name.",
          ],
          bn: [
            "কোম্পানির নাম, অথবা নম্বর লিখুন: কোম্পানির জন্য RC আর 8 সংখ্যা (যেমন RC00003275), ব্যবসার নামের জন্য P আর 8 সংখ্যা।",
          ],
        },
        goodResult: {
          en: 'Status "Registered". "Ceased", "Removed", "Struck Off" or "Dissolved" means closed; "Undergoing" winding up, striking off or dissolution means it is closing.',
          bn: 'স্ট্যাটাস "Registered"। "Ceased", "Removed", "Struck Off" বা "Dissolved" মানে বন্ধ; "Undergoing" দিয়ে শুরু (winding up, striking off বা dissolution) মানে বন্ধ হওয়ার প্রক্রিয়ায় আছে।',
        },
        whyManual: SECOND_CHECK,
      },
      {
        authority: {
          en: "Overseas Employment Platform (OEP), Bangladesh: job circulars",
          bn: "ওভারসিজ এমপ্লয়মেন্ট প্ল্যাটফর্ম (OEP), বাংলাদেশ: চাকরির বিজ্ঞপ্তি",
        },
        url: "https://www.oep.gov.bd/job-circulars",
        steps: {
          en: [
            "Look for the employer's name in the list of job circulars.",
            "These jobs go through BOESL, the government's own recruiting agency (RL0147); each shows the vacancies, salary and last date to apply.",
          ],
          bn: [
            "চাকরির বিজ্ঞপ্তির তালিকায় নিয়োগকর্তার নাম খুঁজুন।",
            "এই চাকরিগুলো সরকারি রিক্রুটিং এজেন্সি BOESL (RL0147)-এর মাধ্যমে হয়; প্রতিটিতে পদের সংখ্যা, বেতন ও আবেদনের শেষ তারিখ দেওয়া থাকে।",
          ],
        },
        goodResult: {
          en: "The employer and the job are listed, with the same salary you were offered. Only a few employers are listed at a time, so a missing employer proves nothing.",
          bn: "নিয়োগকর্তা ও চাকরিটি তালিকায় আছে, আপনাকে যে বেতনের কথা বলা হয়েছে সেই বেতনে। একবারে অল্প কয়েকটি নিয়োগকর্তা থাকে, তাই না পেলে কিছু প্রমাণ হয় না।",
        },
        whyManual: {
          en: "The bot does not read this list yet.",
          bn: "বট এখনো এই তালিকা পড়ে না।",
        },
      },
    ],
    evidence: "research/sea.md § Brunei; research/cross-country.md § 5 (OEP job circulars)",
    checkedOn: "2026-12-04",
  },
  {
    id: "jp",
    name: { en: "Japan", bn: "জাপান" },
    aliases: ["japan", "tokyo", "জাপান"],
    guide: "japan",
    mode: "automatic",
    official: [
      {
        authority: {
          en: "Organization for Technical Intern Training (OTIT): licensed supervising organisations",
          bn: "অর্গানাইজেশন ফর টেকনিক্যাল ইন্টার্ন ট্রেনিং (OTIT): লাইসেন্সপ্রাপ্ত তত্ত্বাবধায়ক সংস্থা",
        },
        url: "https://www.otit.go.jp/implementer/basic/search_supervisor/",
        steps: {
          en: [
            "For technical intern training only.",
            'Open the English Excel lists ("Excellent" and "Normal") on the page.',
            "Find the supervising organisation named in your papers, and check that BGD (Bangladesh) is among its receiving countries.",
          ],
          bn: [
            "শুধু টেকনিক্যাল ইন্টার্ন ট্রেনিংয়ের জন্য।",
            'পেজ থেকে ইংরেজি Excel তালিকা দুটি ("Excellent" ও "Normal") খুলুন।',
            "আপনার কাগজে যে তত্ত্বাবধায়ক সংস্থার (supervising organisation) নাম আছে তা খুঁজুন, এবং দেখুন তার গ্রহণকারী দেশের তালিকায় BGD (বাংলাদেশ) আছে কি না।",
          ],
        },
        goodResult: {
          en: "The organisation is listed, its licence has not expired, and BGD is among its receiving countries.",
          bn: "সংস্থাটি তালিকায় আছে, লাইসেন্সের মেয়াদ শেষ হয়নি, এবং গ্রহণকারী দেশের মধ্যে BGD আছে।",
        },
        whyManual: {
          en: "These lists name supervising organisations, not employers, and OTIT's permission is needed before a program loads them.",
          bn: "এই তালিকায় নিয়োগকর্তা নয়, তত্ত্বাবধায়ক সংস্থার নাম থাকে; আর প্রোগ্রামে তুলতে আগে OTIT-এর অনুমতি লাগে।",
        },
      },
      {
        authority: {
          en: "Immigration Services Agency (ISA): registered support organisations for Specified Skilled Workers",
          bn: "ইমিগ্রেশন সার্ভিসেস এজেন্সি (ISA): Specified Skilled Worker-দের নিবন্ধিত সহায়তা সংস্থা",
        },
        url: "https://www.moj.go.jp/isa/applications/ssw/nyuukokukanri07_00205.html",
        steps: {
          en: [
            "For Specified Skilled Worker (SSW) jobs only.",
            "Open the English Excel list on the page.",
            "Find the support organisation named in your papers, by name or registration number (e.g. 19登-000002).",
          ],
          bn: [
            "শুধু Specified Skilled Worker (SSW) চাকরির জন্য।",
            "পেজ থেকে ইংরেজি Excel তালিকাটি খুলুন।",
            "আপনার কাগজে যে সহায়তা সংস্থার (support organisation) নাম আছে, তা নাম বা নিবন্ধন নম্বর (যেমন 19登-000002) দিয়ে খুঁজুন।",
          ],
        },
        goodResult: {
          en: "The organisation is listed. Organisations removed after registration are not listed.",
          bn: "সংস্থাটি তালিকায় আছে। নিবন্ধনের পর বাদ পড়া সংস্থা তালিকায় থাকে না।",
        },
        whyManual: {
          en: "This list names support organisations, not employers, and the bot does not read it yet.",
          bn: "এই তালিকায় নিয়োগকর্তা নয়, সহায়তা সংস্থার নাম থাকে; আর বট এখনো এটি পড়ে না।",
        },
      },
    ],
    evidence: "research/east-south-asia.md § Japan",
    checkedOn: "2026-12-04",
  },
  {
    id: "kr",
    name: { en: "South Korea", bn: "দক্ষিণ কোরিয়া" },
    aliases: ["south korea", "korea", "koriya", "seoul", "eps korea", "দক্ষিণ কোরিয়া", "কোরিয়া"],
    guide: "south-korea",
    // Not automatic: the tax service's status API (data.go.kr) needs a Korean account, and the pension
    // service's workplace file (588,075 rows, 115 MB) is too big for the bot's database plan (8 Dec 2026).
    mode: "guided",
    // The business registration number (사업자등록번호): 10 digits, printed 3-2-5, the last a check digit.
    companyNumbers: [
      {
        label: {
          en: "business registration number, 사업자등록번호 (10 digits, e.g. 124-81-00998)",
          bn: "ব্যবসা নিবন্ধন নম্বর, 사업자등록번호 (10 সংখ্যা, যেমন 124-81-00998)",
        },
        find: /(?<!\d)\d{3}[\s-]?\d{2}[\s-]?\d{5}(?!\d)/,
        normalise: normaliseKoreanBizNo,
      },
    ],
    official: [
      {
        // research/east-south-asia.md § South Korea, route 3; result wording from the NTS status service.
        authority: {
          en: "Hometax (Korea's National Tax Service): business status check, by the business registration number",
          bn: "হোমট্যাক্স (কোরিয়ার জাতীয় কর সেবা): ব্যবসার অবস্থা যাচাই, ব্যবসা নিবন্ধন নম্বর দিয়ে",
        },
        url: "https://hometax.go.kr/websquare/websquare.html?w2xPath=/ui/pp/index_pp.xml&tmIdx=43&tm2lIdx=4306000000&tm3lIdx=4306080000",
        steps: {
          en: [
            "Ask for the employer's business registration number (사업자등록번호, 10 digits). It is on the employer's business registration certificate (사업자등록증).",
            "Open the page. No login is needed. The page is in Korean.",
            "Type the 10 digits in the box (사업자등록번호) and press 조회 (Search).",
            "From Bangladesh the search may keep loading with no answer (seen on 12 Dec 2026). Then try again later, or ask someone in Korea to search it for you.",
          ],
          bn: [
            "নিয়োগকর্তার ব্যবসা নিবন্ধন নম্বর (사업자등록번호, 10 সংখ্যা) চান। এটি নিয়োগকর্তার ব্যবসা নিবন্ধন সনদে (사업자등록증) থাকে।",
            "পেজটি খুলুন। লগইন লাগে না। পেজটি কোরিয়ান ভাষায়।",
            "বক্সে (사업자등록번호) 10টি সংখ্যা লিখে 조회 (খুঁজুন) চাপুন।",
            "বাংলাদেশ থেকে খুঁজলে পাতাটি উত্তর ছাড়াই ঘুরতে (লোড হতে) পারে (12 ডিসেম্বর 2026-এ এমন দেখা গেছে)। তখন পরে আবার চেষ্টা করুন, অথবা কোরিয়ায় থাকা কাউকে খুঁজে দিতে বলুন।",
          ],
        },
        goodResult: {
          en: 'It shows the tax type (for example 부가가치세 일반과세자, a general VAT taxpayer) and no 휴업 (suspended) or 폐업 (closed). "국세청에 등록되어 있지 않은 사업자등록번호" means the number is not registered with the tax service.',
          bn: 'করের ধরন দেখাবে (যেমন 부가가치세 일반과세자, সাধারণ ভ্যাটদাতা), আর 휴업 (সাময়িক বন্ধ) বা 폐업 (বন্ধ) লেখা থাকবে না। "국세청에 등록되어 있지 않은 사업자등록번호" মানে নম্বরটি কর সেবায় নিবন্ধিত নয়।',
        },
        whyManual: {
          en: "The tax service's data service for programs needs a Korean account.",
          bn: "প্রোগ্রামের জন্য কর সেবার তথ্যসেবায় কোরিয়ান অ্যাকাউন্ট লাগে।",
        },
      },
      {
        // countries/south-korea guide: only BOESL sends EPS workers; it has no agent and takes no cash.
        authority: {
          en: "EPS jobs: BOESL, the government's recruiting company, is the only one that may send you",
          bn: "EPS চাকরি: সরকারি রিক্রুটিং প্রতিষ্ঠান BOESL-ই একমাত্র প্রতিষ্ঠান যে আপনাকে পাঠাতে পারে",
        },
        url: "https://eps.boesl.gov.bd",
        steps: {
          en: [
            "Korea's factory, farm and fishing jobs (EPS, E-9 visa) go only through BOESL.",
            "Register only on eps.boesl.gov.bd when BOESL announces a round; once you are on the roster, track it on www.eps.go.kr.",
          ],
          bn: [
            "কোরিয়ার কারখানা, খামার ও মাছ ধরার চাকরি (EPS, E-9 ভিসা) শুধু BOESL-এর মাধ্যমে হয়।",
            "BOESL রাউন্ড ঘোষণা করলে শুধু eps.boesl.gov.bd-তে নিবন্ধন করুন; রোস্টারে নাম উঠলে www.eps.go.kr ওয়েবসাইটে অবস্থা দেখুন।",
          ],
        },
        goodResult: {
          en: 'Any agency or person selling a "Korea visa" outside BOESL is a scam: BOESL has no agent and takes no cash.',
          bn: 'BOESL-এর বাইরে কোনো এজেন্সি বা ব্যক্তি "কোরিয়া ভিসা" বিক্রি করলে তা প্রতারণা: BOESL-এর কোনো দালাল নেই, আর নগদ টাকা নেয় না।',
        },
        whyManual: {
          en: "This is a rule, not a register.",
          bn: "এটি একটি নিয়ম, কোনো নিবন্ধন তালিকা নয়।",
        },
      },
    ],
    evidence:
      "research/east-south-asia.md § South Korea (Hometax, NTS API, NPS file); countries/south-korea (BOESL, EPS)",
    checkedOn: "2026-12-08",
  },
  {
    id: "ro",
    name: { en: "Romania", bn: "রোমানিয়া" },
    aliases: ["romania", "rumania", "bucharest", "রোমানিয়া"],
    mode: "automatic",
    evidence: "research/europe.md § Romania",
    checkedOn: "2026-12-04",
  },
  {
    id: "om",
    name: { en: "Oman", bn: "ওমান" },
    aliases: ["oman", "muscat", "ওমান"],
    guide: "oman",
    mode: "guided",
    official: [
      {
        authority: {
          en: "Ministry of Commerce, Industry and Investment Promotion (MOCIIP): Oman Business Platform",
          bn: "বাণিজ্য, শিল্প ও বিনিয়োগ প্রসার মন্ত্রণালয় (MOCIIP): Oman Business Platform",
        },
        url: "https://www.business.gov.om/portal/searchEstablishments",
        steps: {
          en: [
            "Type the company's name or its commercial registration (CR) number.",
            "Type the letters from the picture (CAPTCHA) and search.",
            "Check that the name shown is the same as on your visa.",
          ],
          bn: [
            "কোম্পানির নাম বা কমার্শিয়াল রেজিস্ট্রেশন (CR) নম্বর লিখুন।",
            "ছবির অক্ষরগুলো (CAPTCHA) লিখে খুঁজুন।",
            "যে নাম আসে, তা আপনার ভিসার নামের সাথে মিলিয়ে দেখুন।",
          ],
        },
        goodResult: {
          en: 'The company appears under the same name as on your visa, with commercial-register status "نشط" (active) and an expiry date that has not passed.',
          bn: 'ভিসার নামের সাথে একই নামে কোম্পানিটি আসবে, স্ট্যাটাস "نشط" (চালু), আর মেয়াদ শেষের তারিখ (تاريخ الانتهاء) পার হয়ে যায়নি।',
        },
        whyManual: {
          en: "A picture check (CAPTCHA) on every search.",
          bn: "প্রতিবার খোঁজার সময় ছবির অক্ষর (CAPTCHA) লিখতে হয়।",
        },
      },
    ],
    evidence: "research/gulf.md § Oman",
    checkedOn: "2026-12-04",
  },
  {
    id: "bh",
    name: { en: "Bahrain", bn: "বাহরাইন" },
    aliases: ["bahrain", "bahrin", "manama", "বাহরাইন"],
    mode: "guided",
    official: [
      {
        authority: {
          en: "Ministry of Industry and Commerce (MOIC): Sijilat commercial registration search",
          bn: "শিল্প ও বাণিজ্য মন্ত্রণালয় (MOIC): Sijilat কমার্শিয়াল রেজিস্ট্রেশন সার্চ",
        },
        url: "https://www.sijilat.bh/public-search-cr/search-cr-2.aspx",
        steps: {
          en: [
            "Type the company's CR number, or its name in English or Arabic.",
            "Each branch is a separate row (CR number and branch, e.g. 11700-15): find the one named in your papers.",
          ],
          bn: [
            "কোম্পানির CR নম্বর, অথবা ইংরেজি বা আরবিতে নাম লিখুন।",
            "প্রতিটি শাখা আলাদা সারিতে আসে (CR নম্বর আর শাখা নম্বর, যেমন 11700-15): আপনার কাগজে যেটির নাম আছে সেটি খুঁজুন।",
          ],
        },
        goodResult: {
          en: 'Status "ACTIVE". "DELETED WITH PAYMENT" means closed.',
          bn: 'স্ট্যাটাস "ACTIVE"। "DELETED WITH PAYMENT" মানে বন্ধ।',
        },
        whyManual: {
          en: "The search has no CAPTCHA, but we have not yet confirmed how a program can reach it, or asked the ministry's permission.",
          bn: "এই সার্চে CAPTCHA নেই, তবে প্রোগ্রাম কীভাবে এটি ব্যবহার করবে তা আমরা এখনো নিশ্চিত করিনি, আর মন্ত্রণালয়ের অনুমতিও চাইনি।",
        },
      },
    ],
    evidence: "research/gulf.md § Bahrain",
    checkedOn: "2026-12-04",
  },
];
