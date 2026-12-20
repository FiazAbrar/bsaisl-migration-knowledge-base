/**
 * Every destination the visa check covers, with its official checks, from the country guides
 * (countries/<guide>/doc.md; fact ids in countries/<guide>/facts.csv) and the pages opened from Bangladesh on
 * 6 Dec 2026 (verification/visa/build-plan.md). Names and the words people type come from the employer
 * check's catalogue, so both checks recognise a country the same way.
 *
 * Never weaken a "bad result" line or add a page that wasn't opened: a person may decide whether to pay
 * lakhs of taka on what this file says.
 */
import { CATALOG as EMPLOYER_CATALOG } from "../company/catalog.ts";
import type { VisaCatalogEntry, VisaOfficialCheck } from "./catalog-types.ts";
import type { Lang } from "./types.ts";

type Base = Pick<VisaCatalogEntry, "name" | "aliases">;

function base(id: string): Base {
  const e = EMPLOYER_CATALOG.find((c) => c.id === id);
  if (!e) throw new Error(`Visa catalogue: no country ${id} in src/checks/company/catalog.ts`);
  return { name: e.name, aliases: e.aliases };
}

const L = (en: string, bn: string): Record<Lang, string> => ({ en, bn });
const LL = (en: string[], bn: string[]): Record<Lang, string[]> => ({ en, bn });

const CAPTCHA_WHY = L(
  "The page asks you to type letters from a picture or tick a robot check, which only a person can do.",
  "পেজটি ছবি দেখে অক্ষর লিখতে বা রোবট-যাচাইয়ে টিক দিতে বলে, যা শুধু মানুষ করতে পারে।",
);

// ---------------------------------------------------------------- Saudi Arabia

const SA_TRACKER: VisaOfficialCheck = {
  id: "sa-ksavisa",
  authority: L(
    "Saudi Ministry of Foreign Affairs: KSA Visa, Track Application",
    "সৌদি পররাষ্ট্র মন্ত্রণালয়: KSA Visa, Track Application",
  ),
  url: "https://ksavisa.sa/track-application",
  hosts: ["ksavisa.sa", "visa.mofa.gov.sa", "mofa.gov.sa"],
  covers: L("Work and other visas issued for Saudi Arabia", "সৌদি আরবের কাজের ও অন্যান্য ভিসা"),
  when: "before_travel",
  needs: L(
    "The 10-digit visa number (on the visa and on the BMET permission letter) and your passport number. Before the agency files your application, the visa number and the sponsor's ID, iqama or CR number.",
    "১০ সংখ্যার ভিসা নম্বর (ভিসায় ও বিএমইটি অনুমতিপত্রে থাকে) আর আপনার পাসপোর্ট নম্বর। এজেন্সি আবেদন জমা দেওয়ার আগে: ভিসা নম্বর আর স্পন্সরের আইডি, ইকামা বা সিআর নম্বর।",
  ),
  steps: LL(
    [
      "Open the page on your phone.",
      "Choose to search by visa number.",
      "Type the visa number and your passport number.",
      "Type the letters from the picture, then press Search.",
      "Press View to see the occupation, sponsor, visa type and validity.",
    ],
    [
      "ফোনে পেজটি খুলুন।",
      "ভিসা নম্বর দিয়ে খোঁজার অপশন বেছে নিন।",
      "ভিসা নম্বর আর আপনার পাসপোর্ট নম্বর লিখুন।",
      "ছবির অক্ষরগুলো লিখে Search চাপুন।",
      "View চাপলে পেশা, স্পন্সর, ভিসার ধরন আর মেয়াদ দেখা যাবে।",
    ],
  ),
  goodResult: L(
    "Your visa shows a work visa type, the occupation you were promised, the same sponsor (employer) as on your BMET permission letter, and a validity date in the future.",
    "আপনার ভিসায় কাজের ভিসার ধরন, যে পেশার কথা বলা হয়েছে সেটি, বিএমইটি অনুমতিপত্রের একই স্পন্সর (নিয়োগকর্তা), আর ভবিষ্যতের মেয়াদ দেখায়।",
  ),
  badResult: L(
    "Nothing is found, it is a visit or tourist visa, the occupation or sponsor is different from what you were promised, or it has expired. Don't pay or fly.",
    "কিছু পাওয়া যায় না, ভিজিট বা ট্যুরিস্ট ভিসা, পেশা বা স্পন্সর যা বলা হয়েছে তার থেকে আলাদা, অথবা মেয়াদ শেষ। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: L(
    "Letters from a picture (an image CAPTCHA) on every search.",
    "প্রতিবার খোঁজায় ছবির অক্ষর লিখতে হয় (ক্যাপচা)।",
  ),
  facts: ["B0073", "B0074", "B0075", "B0076"],
};

const SA_HRSD: VisaOfficialCheck = {
  id: "sa-hrsd",
  authority: L(
    "Saudi labour ministry (HRSD): expatriate employee inquiry",
    "সৌদি শ্রম মন্ত্রণালয় (HRSD): প্রবাসী কর্মীর তথ্য",
  ),
  url: "https://es.hrsd.gov.sa/services/inquiry/nonsaudiempinquiry.aspx",
  hosts: ["hrsd.gov.sa"],
  covers: L(
    "A worker already in Saudi Arabia: employer and status, including an absence (huroob) report",
    "সৌদিতে থাকা কর্মী: নিয়োগকর্তা ও অবস্থা, হুরুব (পলাতক) রিপোর্টসহ",
  ),
  when: "after_arrival",
  needs: L(
    "Your iqama number, or passport number and nationality.",
    "আপনার ইকামা নম্বর, অথবা পাসপোর্ট নম্বর ও জাতীয়তা।",
  ),
  steps: LL(
    [
      "Open the page.",
      "Type your iqama number (or passport number and nationality).",
      "Type the code from the picture and search.",
    ],
    ["পেজটি খুলুন।", "ইকামা নম্বর (অথবা পাসপোর্ট নম্বর ও জাতীয়তা) লিখুন।", "ছবির কোড লিখে খুঁজুন।"],
  ),
  goodResult: L(
    "Your employer is the one in your contract, with no absence (huroob) report.",
    "আপনার নিয়োগকর্তা চুক্তির নিয়োগকর্তাই, কোনো হুরুব রিপোর্ট নেই।",
  ),
  badResult: L(
    "A different employer, or an absence (huroob) report. Contact the Bangladesh Embassy labour wing before paying anyone to 'remove' it.",
    "অন্য নিয়োগকর্তা, অথবা হুরুব রিপোর্ট। কাউকে টাকা দিয়ে তা 'সরানোর' আগে বাংলাদেশ দূতাবাসের শ্রম উইংয়ে যোগাযোগ করুন।",
  ),
  barrier: "captcha",
  whyManual: CAPTCHA_WHY,
  facts: ["C0111", "C0113"],
};

// ---------------------------------------------------------------- Qatar

const QA_MOI: VisaOfficialCheck = {
  id: "qa-moi",
  authority: L("Qatar Ministry of Interior: Visa Inquiry", "কাতার স্বরাষ্ট্র মন্ত্রণালয়: Visa Inquiry"),
  url: "https://fees2.moi.gov.qa/moipay/visa/inquiry?language=en",
  hosts: ["moi.gov.qa", "gov.qa"],
  covers: L("Work, family and other visas issued by Qatar", "কাতারের কাজের, পারিবারিক ও অন্যান্য ভিসা"),
  when: "before_travel",
  needs: L("The visa number and your passport number.", "ভিসা নম্বর আর আপনার পাসপোর্ট নম্বর।"),
  steps: LL(
    [
      "Open the page (it must end in gov.qa).",
      "Choose to search by visa number.",
      "Type the visa number and your passport number, and choose Bangladesh as nationality.",
      "Type the code from the picture and search.",
    ],
    [
      "পেজটি খুলুন (ঠিকানার শেষে অবশ্যই gov.qa থাকবে)।",
      "ভিসা নম্বর দিয়ে খোঁজা বেছে নিন।",
      "ভিসা নম্বর ও পাসপোর্ট নম্বর লিখুন, জাতীয়তা Bangladesh বেছে নিন।",
      "ছবির কোড লিখে খুঁজুন।",
    ],
  ),
  goodResult: L(
    'Status "Valid To Use" (or "Ready To Print"), a work visa type, the sponsor named on your BMET permission letter, and a validity date in the future.',
    'স্ট্যাটাস "Valid To Use" (বা "Ready To Print"), কাজের ভিসার ধরন, বিএমইটি অনুমতিপত্রের স্পন্সর, আর ভবিষ্যতের মেয়াদ।',
  ),
  badResult: L(
    '"Not Found", "Cancelled", "Rejected" or "Visa Expired", or a visit or Hayya visa for a job. Don\'t pay or fly; report a fake visa to the Ministry on 2367111.',
    '"Not Found", "Cancelled", "Rejected" বা "Visa Expired", অথবা চাকরির জন্য ভিজিট বা হায়া ভিসা। টাকা দেবেন না, যাবেন না; ভুয়া ভিসা মন্ত্রণালয়কে 2367111 নম্বরে জানান।',
  ),
  barrier: "captcha",
  whyManual: L(
    "A code from a picture (an image CAPTCHA) on every search.",
    "প্রতিবার খোঁজায় ছবির কোড লিখতে হয় (ক্যাপচা)।",
  ),
  facts: ["W0062", "V0057", "V0058", "V0059", "N0034", "N0035", "N0036", "V0138"],
};

// ---------------------------------------------------------------- UAE

const AE_GDRFA: VisaOfficialCheck = {
  id: "ae-gdrfa",
  authority: L("Dubai immigration (GDRFA): Visa Status", "দুবাই ইমিগ্রেশন (GDRFA): Visa Status"),
  url: "https://smart.gdrfad.gov.ae/Public_Th/StatusInquiry_New.aspx",
  hosts: ["gdrfad.gov.ae"],
  covers: L("Visas and entry permits issued in Dubai", "দুবাই থেকে দেওয়া ভিসা ও প্রবেশ অনুমতি"),
  when: "before_travel",
  needs: L(
    "The file number on the entry permit and your date of birth (or the application number, transaction number and payment date).",
    "প্রবেশ অনুমতিপত্রের ফাইল নম্বর আর আপনার জন্মতারিখ (অথবা আবেদন নম্বর, লেনদেন নম্বর ও ফি দেওয়ার তারিখ)।",
  ),
  steps: LL(
    [
      "Open the page (it is in Arabic).",
      "Choose ملف (file) and type the file number.",
      "Choose nationality 207 (Bangladesh) and type your date of birth.",
      "Complete the robot check and search. Help: +971 4 313 9999.",
    ],
    [
      "পেজটি খুলুন (আরবিতে)।",
      "ملف (ফাইল) বেছে নিয়ে ফাইল নম্বর লিখুন।",
      "জাতীয়তা 207 (বাংলাদেশ) বেছে নিন, জন্মতারিখ লিখুন।",
      "রোবট-যাচাই শেষ করে খুঁজুন। সাহায্য: +971 4 313 9999।",
    ],
  ),
  goodResult: L(
    "Your permit shows as valid, with an employment type and a date in the future.",
    "আপনার অনুমতিপত্র বৈধ দেখায়, চাকরির ধরন ও ভবিষ্যতের তারিখসহ।",
  ),
  badResult: L(
    "Nothing found, cancelled, expired, or a visit visa for a job. Don't pay or fly.",
    "কিছু পাওয়া যায় না, বাতিল, মেয়াদ শেষ, অথবা চাকরির জন্য ভিজিট ভিসা। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: L(
    "A robot check (hCaptcha or reCAPTCHA) on every search.",
    "প্রতিবার খোঁজায় রোবট-যাচাই (hCaptcha বা reCAPTCHA)।",
  ),
  facts: ["W0083", "W0084", "W0085", "W0058", "V0189", "L0221"],
};

const AE_ICP: VisaOfficialCheck = {
  id: "ae-icp",
  authority: L(
    "UAE federal immigration (ICP): File Validity",
    "আমিরাতের কেন্দ্রীয় ইমিগ্রেশন (ICP): File Validity",
  ),
  url: "https://smartservices.icp.gov.ae/echannels/web/client/default.html#/fileValidity",
  hosts: ["icp.gov.ae"],
  covers: L(
    "Visas from Abu Dhabi, Sharjah and the other emirates (not Dubai)",
    "আবুধাবি, শারজাহসহ অন্যান্য আমিরাতের ভিসা (দুবাই নয়)",
  ),
  when: "before_travel",
  needs: L(
    "The file number (or your passport details), your nationality and date of birth.",
    "ফাইল নম্বর (অথবা পাসপোর্টের তথ্য), জাতীয়তা ও জন্মতারিখ।",
  ),
  steps: LL(
    [
      "Open the page and leave GCC Citizen unticked.",
      "Search by File No. or by Passport Information, and choose Visa.",
      "Type the number, choose Bangladesh, and type your date of birth.",
      "Complete the robot check and search. Help: 600522222.",
    ],
    [
      "পেজটি খুলুন, GCC Citizen-এ টিক দেবেন না।",
      "File No. বা Passport Information দিয়ে খুঁজুন, Visa বেছে নিন।",
      "নম্বর লিখুন, Bangladesh বেছে নিন, জন্মতারিখ লিখুন।",
      "রোবট-যাচাই শেষ করে খুঁজুন। সাহায্য: 600522222।",
    ],
  ),
  goodResult: L("The file shows as valid, with a date in the future.", "ফাইলটি বৈধ দেখায়, ভবিষ্যতের তারিখসহ।"),
  badResult: L(
    "Nothing found, cancelled or expired. Don't pay or fly.",
    "কিছু পাওয়া যায় না, বাতিল বা মেয়াদ শেষ। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: L(
    "A robot check (reCAPTCHA and Cloudflare) on every search.",
    "প্রতিবার খোঁজায় রোবট-যাচাই (reCAPTCHA ও Cloudflare)।",
  ),
  facts: ["W0055", "MC0006", "MC0007", "MC0008", "MC0009", "MC0010", "MC0011", "V0188"],
};

const AE_MOHRE: VisaOfficialCheck = {
  id: "ae-mohre",
  authority: L(
    "UAE labour ministry (MOHRE): job offer and work permit inquiry",
    "আমিরাতের শ্রম মন্ত্রণালয় (MOHRE): চাকরির প্রস্তাব ও ওয়ার্ক পারমিট",
  ),
  url: "https://inquiry.mohre.gov.ae/",
  hosts: ["mohre.gov.ae"],
  covers: L(
    "The job offer and work permit behind a UAE work visa",
    "আমিরাতের কাজের ভিসার পেছনের চাকরির প্রস্তাব ও ওয়ার্ক পারমিট",
  ),
  when: "before_travel",
  needs: L(
    "The transaction number and the establishment (company) number on the job offer.",
    "চাকরির প্রস্তাবের লেনদেন নম্বর আর প্রতিষ্ঠানের (কোম্পানির) নম্বর।",
  ),
  steps: LL(
    [
      'Open the page and choose "Inquire about job offers".',
      "Type the transaction number and the establishment number.",
      "Type the code from the picture and search.",
    ],
    [
      'পেজটি খুলে "Inquire about job offers" বেছে নিন।',
      "লেনদেন নম্বর ও প্রতিষ্ঠানের নম্বর লিখুন।",
      "ছবির কোড লিখে খুঁজুন।",
    ],
  ),
  goodResult: L(
    "The offer is in your name, with the same job and salary you agreed.",
    "প্রস্তাবটি আপনার নামে, যে কাজ ও বেতনে রাজি হয়েছেন সেটিই।",
  ),
  badResult: L(
    "No offer, or a different job or a lower salary. Don't pay or fly.",
    "কোনো প্রস্তাব নেই, অথবা অন্য কাজ বা কম বেতন। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: CAPTCHA_WHY,
  facts: ["W0050", "MC0001", "MC0002", "MC0003", "MC0004", "MC0005", "W0082"],
};

// ---------------------------------------------------------------- Singapore

const SG_MOM: VisaOfficialCheck = {
  id: "sg-mom",
  authority: L(
    "Singapore Ministry of Manpower (MOM): check work pass and application status",
    "সিঙ্গাপুরের জনশক্তি মন্ত্রণালয় (MOM): ওয়ার্ক পাস ও আবেদনের অবস্থা",
  ),
  url: "https://service2.mom.gov.sg/workpass/enquiry",
  hosts: ["mom.gov.sg"],
  covers: L(
    "Work Permit, S Pass and other work pass applications (the IPA) and passes",
    "ওয়ার্ক পারমিট, এস পাস ও অন্যান্য ওয়ার্ক পাসের আবেদন (IPA) ও পাস",
  ),
  when: "before_travel",
  needs: L(
    "The FIN printed on your IPA (In-Principle Approval letter), or your passport number and date of birth.",
    "আপনার IPA (In-Principle Approval চিঠি)-তে ছাপা FIN, অথবা পাসপোর্ট নম্বর ও জন্মতারিখ।",
  ),
  steps: LL(
    [
      "Open the page (no login needed; it is also in Bengali).",
      "Type the FIN from your IPA, or your passport number and date of birth.",
      "For a Work Permit, also type the Date of Application from the IPA to see the salary MOM holds.",
      "Tick the robot check and search. Save the result as a PDF.",
    ],
    [
      "পেজটি খুলুন (লগইন লাগে না; বাংলাতেও আছে)।",
      "IPA-এর FIN লিখুন, অথবা পাসপোর্ট নম্বর ও জন্মতারিখ।",
      "ওয়ার্ক পারমিট হলে IPA-এর Date of Application-ও লিখুন, তাহলে MOM-এর কাছে থাকা বেতন দেখা যাবে।",
      "রোবট-যাচাইয়ে টিক দিয়ে খুঁজুন। ফলাফল PDF হিসেবে রেখে দিন।",
    ],
  ),
  goodResult: L(
    "Your application is approved or your pass is valid, with the same employer and salary as on your IPA.",
    "আপনার আবেদন অনুমোদিত বা পাস বৈধ, IPA-এর একই নিয়োগকর্তা ও বেতনসহ।",
  ),
  badResult: L(
    "No record, the FIN doesn't exist, or a different employer or a lower salary than you agreed. Don't pay or fly.",
    "কোনো রেকর্ড নেই, FIN-টির অস্তিত্ব নেই, অথবা অন্য নিয়োগকর্তা বা রাজি হওয়ার চেয়ে কম বেতন। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: L(
    "Google's robot check (reCAPTCHA) on every search.",
    "প্রতিবার খোঁজায় গুগলের রোবট-যাচাই (reCAPTCHA)।",
  ),
  facts: ["R0237", "R0238", "R0239", "R0242", "R0243", "R0244", "P0105", "P0106", "P0107", "P0108"],
};

const SG_ICA: VisaOfficialCheck = {
  id: "sg-ica",
  authority: L(
    "Singapore immigration (ICA): Enquire Application Status (visit e-Visa)",
    "সিঙ্গাপুর ইমিগ্রেশন (ICA): ভিজিট ই-ভিসার অবস্থা",
  ),
  url: "https://eservices.ica.gov.sg/esvclandingpage/save",
  hosts: ["ica.gov.sg"],
  covers: L("Visit e-Visas only (they never allow work)", "শুধু ভিজিট ই-ভিসা (এতে কাজ করা যায় না)"),
  when: "before_travel",
  needs: L("The visa reference number and your passport number.", "ভিসার রেফারেন্স নম্বর আর পাসপোর্ট নম্বর।"),
  steps: LL(
    ["Open the page.", "Type the visa reference number and your passport number, and search."],
    ["পেজটি খুলুন।", "ভিসার রেফারেন্স নম্বর ও পাসপোর্ট নম্বর লিখে খুঁজুন।"],
  ),
  goodResult: L(
    "A genuine e-Visa comes up there. It is for a visit only.",
    "আসল ই-ভিসা সেখানে দেখা যায়। এটি শুধু বেড়ানোর জন্য।",
  ),
  badResult: L(
    "Nothing found, or a visit visa offered for a job. Don't pay or fly.",
    "কিছু পাওয়া যায় না, অথবা চাকরির জন্য ভিজিট ভিসা দেওয়া হচ্ছে। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: CAPTCHA_WHY,
  facts: ["V0102", "V0103", "V0086", "V0090"],
};

// ---------------------------------------------------------------- Malaysia

const MY_PRA: VisaOfficialCheck = {
  id: "my-pra",
  authority: L(
    "Malaysia Immigration: Status Permohonan Pekerja Asing (foreign worker application status)",
    "মালয়েশিয়া ইমিগ্রেশন: Status Permohonan Pekerja Asing (বিদেশি কর্মীর আবেদনের অবস্থা)",
  ),
  url: "https://imigresen-online.imi.gov.my/eservices/main?pra",
  hosts: ["imi.gov.my"],
  covers: L(
    "Foreign worker and domestic helper visa applications (VDR, VP(TE))",
    "বিদেশি কর্মী ও গৃহকর্মীর ভিসার আবেদন (VDR, VP(TE))",
  ),
  when: "before_travel",
  needs: L(
    "The employer's company registration number (or, for an individual employer, the employer's identity card number) and the application number. Both come from the employer.",
    "নিয়োগকর্তা কোম্পানির নিবন্ধন নম্বর (ব্যক্তি নিয়োগকর্তা হলে তাঁর পরিচয়পত্রের নম্বর) আর আবেদন নম্বর। দুটোই নিয়োগকর্তার কাছ থেকে আসে।",
  ),
  steps: LL(
    [
      "Open the page.",
      "Type the employer's company registration number (No Pendaftaran Syarikat), or the employer's identity card number.",
      "Type the application number (Nombor Permohonan) and press Carian.",
    ],
    [
      "পেজটি খুলুন।",
      "নিয়োগকর্তা কোম্পানির নিবন্ধন নম্বর (No Pendaftaran Syarikat), অথবা নিয়োগকর্তার পরিচয়পত্রের নম্বর লিখুন।",
      "আবেদন নম্বর (Nombor Permohonan) লিখে Carian চাপুন।",
    ],
  ),
  goodResult: L(
    "LULUS (approved), BAYAR (paid) or CETAK (visa sticker printed).",
    "LULUS (অনুমোদিত), BAYAR (ফি দেওয়া) বা CETAK (ভিসা স্টিকার ছাপা)।",
  ),
  badResult: L(
    "Tiada Rekod Dijumpai (no record), TOLAK (rejected) or BATAL (cancelled). Don't pay or fly. BARU or TANGGUH means it isn't decided yet.",
    "Tiada Rekod Dijumpai (কোনো রেকর্ড নেই), TOLAK (প্রত্যাখ্যাত) বা BATAL (বাতিল)। টাকা দেবেন না, যাবেন না। BARU বা TANGGUH মানে এখনো সিদ্ধান্ত হয়নি।",
  ),
  barrier: "none",
  whyManual: L(
    "The bot checks this one itself when you have the employer's company number; an individual employer's identity card number is never asked for.",
    "নিয়োগকর্তা কোম্পানির নম্বর থাকলে বট নিজেই এটি যাচাই করে; ব্যক্তি নিয়োগকর্তার পরিচয়পত্রের নম্বর বট কখনো চায় না।",
  ),
  facts: ["W0065"],
};

const MY_EVISA: VisaOfficialCheck = {
  id: "my-evisa",
  authority: L("Malaysia Immigration: eVISA Status Check", "মালয়েশিয়া ইমিগ্রেশন: eVISA Status Check"),
  url: "https://malaysiavisa.imi.gov.my/evisa/check-evisa",
  hosts: ["imi.gov.my"],
  covers: L(
    "Tourist, student and other eVISAs made on the official site",
    "অফিসিয়াল সাইটে করা ট্যুরিস্ট, স্টুডেন্ট ও অন্যান্য eVISA",
  ),
  when: "before_travel",
  needs: L("Your passport number and the visa sticker number.", "পাসপোর্ট নম্বর আর ভিসা স্টিকারের নম্বর।"),
  steps: LL(
    ["Open the page.", "Type your passport number and the visa sticker number.", "Type the code and search."],
    ["পেজটি খুলুন।", "পাসপোর্ট নম্বর ও ভিসা স্টিকারের নম্বর লিখুন।", "কোড লিখে খুঁজুন।"],
  ),
  goodResult: L(
    "Your eVISA shows, with your passport number. A tourist eVISA never allows work.",
    "আপনার eVISA দেখা যায়, আপনার পাসপোর্ট নম্বরসহ। ট্যুরিস্ট eVISA-তে কখনো কাজ করা যায় না।",
  ),
  badResult: L(
    "Nothing found, or a tourist eVISA offered for a job. Don't pay or fly.",
    "কিছু পাওয়া যায় না, অথবা চাকরির জন্য ট্যুরিস্ট eVISA। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: CAPTCHA_WHY,
  facts: ["V0067", "V0006"],
};

// ---------------------------------------------------------------- Maldives

const MV_XPAT: VisaOfficialCheck = {
  id: "mv-xpat",
  authority: L("Maldives Xpat: Work Permit Verification", "মালদ্বীপ Xpat: Work Permit Verification"),
  url: "https://xpat.egov.mv/Home/WorkPermitVerify",
  hosts: ["xpat.egov.mv", "egov.mv"],
  covers: L("Maldives work permits", "মালদ্বীপের ওয়ার্ক পারমিট"),
  when: "before_travel",
  needs: L(
    "The work permit number (WP and 8 digits) and your first name as on the passport.",
    "ওয়ার্ক পারমিট নম্বর (WP এবং ৮টি সংখ্যা) আর পাসপোর্টে যেভাবে আছে সেভাবে নামের প্রথম অংশ।",
  ),
  steps: LL(
    [
      "Open the page.",
      "Type the work permit number (WP…).",
      "Type your first name as on the passport, and press Verify.",
    ],
    ["পেজটি খুলুন।", "ওয়ার্ক পারমিট নম্বর (WP…) লিখুন।", "পাসপোর্টে যেভাবে আছে সেভাবে নামের প্রথম অংশ লিখে Verify চাপুন।"],
  ),
  goodResult: L(
    "Your permit details show, with your photo, the employer and job you were promised, and a valid status.",
    "আপনার পারমিটের তথ্য দেখায়, আপনার ছবি, যে নিয়োগকর্তা ও কাজের কথা বলা হয়েছে সেটি, আর বৈধ অবস্থাসহ।",
  ),
  badResult: L(
    '"Employee not found. Please Enter correct details", a different employer or job, or an expired permit. Check your typing once; if it still fails, don\'t pay or fly.',
    '"Employee not found. Please Enter correct details", অন্য নিয়োগকর্তা বা কাজ, অথবা মেয়াদ শেষ। একবার বানান মিলিয়ে দেখুন; তারপরও না এলে টাকা দেবেন না, যাবেন না।',
  ),
  barrier: "terms",
  whyManual: L(
    "There is no CAPTCHA, but the site's terms forbid copying or passing on its content, so the bot waits for the Ministry's permission.",
    "ক্যাপচা নেই, কিন্তু সাইটের শর্তে এর তথ্য কপি বা অন্যকে দেওয়া নিষেধ, তাই বট মন্ত্রণালয়ের অনুমতির অপেক্ষায় আছে।",
  ),
  facts: ["W0051", "W0054", "W0055", "B0087"],
};

// ---------------------------------------------------------------- Kyrgyzstan

const KG_EVISA: VisaOfficialCheck = {
  id: "kg-evisa",
  authority: L(
    "Kyrgyz Foreign Ministry: e-Visa portal, Check status",
    "কিরগিজস্তান পররাষ্ট্র মন্ত্রণালয়: ই-ভিসা পোর্টাল, Check status",
  ),
  url: "https://www.evisa.e-gov.kg/",
  hosts: ["evisa.e-gov.kg", "e-gov.kg"],
  covers: L(
    "The Unified Permit (work e-visa) and other e-visas",
    "ইউনিফায়েড পারমিট (কাজের ই-ভিসা) ও অন্যান্য ই-ভিসা",
  ),
  when: "before_travel",
  needs: L(
    "The 8-character reference number sent by email when the application was made.",
    "আবেদনের সময় ইমেইলে পাঠানো ৮ অক্ষরের রেফারেন্স নম্বর।",
  ),
  steps: LL(
    [
      "Open the portal and go to Services, then Check status.",
      "Type the 8-character reference number.",
      "Type the code and search.",
    ],
    ["পোর্টাল খুলে Services, তারপর Check status-এ যান।", "৮ অক্ষরের রেফারেন্স নম্বর লিখুন।", "কোড লিখে খুঁজুন।"],
  ),
  goodResult: L(
    "Approved, and the permit shows your name, passport number, employer, job and period as promised. Don't buy a ticket before it is approved.",
    "অনুমোদিত, আর পারমিটে আপনার নাম, পাসপোর্ট নম্বর, নিয়োগকর্তা, কাজ ও মেয়াদ যা বলা হয়েছে তা-ই। অনুমোদনের আগে টিকিট কিনবেন না।",
  ),
  badResult: L(
    "No record, a tourist visa, or a different employer or job. A quota letter from the old ework.e-gov.kg portal (closed 25 Dec 2024) is not a permit. Don't pay or fly.",
    "কোনো রেকর্ড নেই, ট্যুরিস্ট ভিসা, অথবা অন্য নিয়োগকর্তা বা কাজ। পুরনো ework.e-gov.kg পোর্টালের (২৫ ডিসেম্বর ২০২৪ বন্ধ) কোটা চিঠি পারমিট নয়। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: CAPTCHA_WHY,
  facts: ["W0043", "W0044", "V0091", "W0039", "W0141", "W0138"],
};

// ---------------------------------------------------------------- Cambodia

const KH_EVISA: VisaOfficialCheck = {
  id: "kh-evisa",
  authority: L(
    "Cambodia Foreign Ministry: e-Visa, Check & Change",
    "কম্বোডিয়া পররাষ্ট্র মন্ত্রণালয়: ই-ভিসা, Check & Change",
  ),
  url: "https://www.evisa.gov.kh",
  hosts: ["evisa.gov.kh"],
  covers: L("Cambodian e-visas (business E or tourist T)", "কম্বোডিয়ার ই-ভিসা (বিজনেস E বা ট্যুরিস্ট T)"),
  when: "before_travel",
  needs: L("The e-visa application reference number.", "ই-ভিসা আবেদনের রেফারেন্স নম্বর।"),
  steps: LL(
    [
      "Open the page (only evisa.gov.kh, not a look-alike).",
      "Choose Check & Change and type the reference number.",
      "Complete the security check and look at the visa.",
    ],
    [
      "পেজটি খুলুন (শুধু evisa.gov.kh, দেখতে একই রকম অন্য সাইট নয়)।",
      "Check & Change বেছে নিয়ে রেফারেন্স নম্বর লিখুন।",
      "নিরাপত্তা-যাচাই শেষ করে ভিসাটি দেখুন।",
    ],
  ),
  goodResult: L(
    "Your e-visa shows your passport number and type E (Business), the type needed for work.",
    "আপনার ই-ভিসায় আপনার পাসপোর্ট নম্বর আর E (Business) ধরন দেখায়, কাজের জন্য যেটি লাগে।",
  ),
  badResult: L(
    "Nothing found, another passport number, or type T (Tourist) for a job. Don't pay or fly.",
    "কিছু পাওয়া যায় না, অন্য পাসপোর্ট নম্বর, অথবা চাকরির জন্য T (Tourist) ধরন। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: L("A security code (bot check) on the page.", "পেজে নিরাপত্তা কোড (বট-যাচাই)।"),
  facts: ["W0013", "W0014", "W0015", "W0016", "V0023", "V0008"],
};

// ---------------------------------------------------------------- South Korea

const KR_KVAC: VisaOfficialCheck = {
  id: "kr-kvac",
  authority: L(
    "Korea Visa Application Centre Dhaka (KVAC, run by VFS for the Embassy): Track your application",
    "কোরিয়া ভিসা আবেদন কেন্দ্র ঢাকা (KVAC, দূতাবাসের পক্ষে VFS চালায়): Track your application",
  ),
  url: "https://www.visaforkorea-bd.com/",
  hosts: ["visaforkorea-bd.com"],
  covers: L(
    "Visa applications lodged at KVAC Dhaka, including E-9 after the CCVI",
    "KVAC ঢাকায় জমা দেওয়া ভিসার আবেদন, CCVI-এর পর E-9 সহ",
  ),
  when: "before_travel",
  needs: L(
    "The ICR (invoice-cum-receipt) reference number and your last name.",
    "ICR (ইনভয়েস-কাম-রসিদ) রেফারেন্স নম্বর আর নামের শেষ অংশ।",
  ),
  steps: LL(
    [
      "Open the page and choose Track your application.",
      "Type the ICR reference number and your last name, and search.",
    ],
    ["পেজটি খুলে Track your application বেছে নিন।", "ICR রেফারেন্স নম্বর ও নামের শেষ অংশ লিখে খুঁজুন।"],
  ),
  goodResult: L(
    "Your application shows as processed or the visa as issued.",
    "আপনার আবেদন প্রক্রিয়া হয়েছে বা ভিসা দেওয়া হয়েছে দেখায়।",
  ),
  badResult: L(
    "Nothing found for your receipt. Don't pay anyone who says they can 'speed up' a Korean visa.",
    "আপনার রসিদে কিছু পাওয়া যায় না। কোরিয়ার ভিসা 'দ্রুত' করে দেওয়ার কথা বললে কাউকে টাকা দেবেন না।",
  ),
  barrier: "terms",
  whyManual: L(
    "Run by VFS, a private company: its terms must allow a program before the bot uses it.",
    "VFS নামের একটি বেসরকারি কোম্পানি চালায়: বট ব্যবহারের আগে এর শর্তে অনুমতি থাকতে হবে।",
  ),
  facts: ["V0039", "V0012"],
};

const KR_EPS: VisaOfficialCheck = {
  id: "kr-eps",
  authority: L("Employment Permit System (EPS, HRD Korea)", "এমপ্লয়মেন্ট পারমিট সিস্টেম (EPS, HRD Korea)"),
  url: "https://www.eps.go.kr",
  hosts: ["eps.go.kr"],
  covers: L(
    "E-9 jobs: roster, employer selection, labour contract",
    "E-9 চাকরি: রোস্টার, নিয়োগকর্তার বাছাই, শ্রম চুক্তি",
  ),
  when: "before_travel",
  needs: L("Your own EPS login.", "আপনার নিজের EPS লগইন।"),
  steps: LL(
    [
      "Log in to EPS (or the EPS app) with your own ID.",
      "Open your job progress: roster, selection by an employer, labour contract.",
    ],
    ["নিজের আইডি দিয়ে EPS-এ (বা EPS অ্যাপে) লগইন করুন।", "চাকরির অগ্রগতি দেখুন: রোস্টার, নিয়োগকর্তার বাছাই, শ্রম চুক্তি।"],
  ),
  goodResult: L(
    "An employer has selected you and a labour contract is issued. BOESL sees the same.",
    "কোনো নিয়োগকর্তা আপনাকে বাছাই করেছে এবং শ্রম চুক্তি হয়েছে। BOESL-ও একই তথ্য দেখে।",
  ),
  badResult: L(
    "Nothing there, yet someone asks money to 'pick' you. E-9 goes only through EPS and BOESL.",
    "সেখানে কিছু নেই, তবু কেউ 'বাছাই' করিয়ে দেওয়ার জন্য টাকা চাইছে। E-9 শুধু EPS ও BOESL-এর মাধ্যমে হয়।",
  ),
  barrier: "login",
  whyManual: L("Needs your own login.", "আপনার নিজের লগইন লাগে।"),
  facts: ["R0101", "R0162"],
};

// ---------------------------------------------------------------- Oman

const OM_ROP: VisaOfficialCheck = {
  id: "om-rop",
  authority: L(
    "Royal Oman Police: eVisa, Track Your Application",
    "রয়্যাল ওমান পুলিশ: ই-ভিসা, Track Your Application",
  ),
  url: "https://evisa.rop.gov.om/en/track-your-application",
  hosts: ["rop.gov.om"],
  covers: L(
    "Visit e-visas (an employment visa shows only in the sponsor's account)",
    "ভিজিট ই-ভিসা (চাকরির ভিসা শুধু স্পন্সরের অ্যাকাউন্টে দেখা যায়)",
  ),
  when: "before_travel",
  needs: L("The visa application number and your passport number.", "ভিসার আবেদন নম্বর আর পাসপোর্ট নম্বর।"),
  steps: LL(
    [
      "Open the page.",
      "Type the application number and your passport number, and choose BANGLADESH.",
      "Type the verification text and search.",
    ],
    ["পেজটি খুলুন।", "আবেদন নম্বর ও পাসপোর্ট নম্বর লিখুন, BANGLADESH বেছে নিন।", "যাচাইয়ের লেখাটি লিখে খুঁজুন।"],
  ),
  goodResult: L(
    "The visa shows there. A visit visa never allows work: changing it to a work visa is banned.",
    "ভিসাটি সেখানে দেখা যায়। ভিজিট ভিসায় কাজ করা যায় না: একে কাজের ভিসায় বদলানো নিষিদ্ধ।",
  ),
  badResult: L(
    "A visa that doesn't show there isn't real. Don't pay or fly.",
    "সেখানে যে ভিসা দেখা যায় না, সেটি আসল নয়। টাকা দেবেন না, যাবেন না।",
  ),
  barrier: "captcha",
  whyManual: CAPTCHA_WHY,
  facts: ["V0128", "V0041", "R0024"],
};

// ---------------------------------------------------------------- shared lines

/** For every country: BMET's own check, and never paying before a check. */
export const COMMON_FALLBACK = LL(
  [
    "BMET checks a visa for free: take copies of the visa and your passport's visa page to BMET, 89/2 Kakrail, Dhaka, or your district manpower office (DEMO). It takes about 3 working days.",
    "Don't pay the agency or a broker, and don't hand over your passport, before the visa is checked.",
  ],
  [
    "বিএমইটি বিনামূল্যে ভিসা যাচাই করে: ভিসা আর পাসপোর্টের ভিসার পাতার কপি নিয়ে বিএমইটি, 89/2 কাকরাইল, ঢাকা, অথবা জেলা জনশক্তি অফিসে (DEMO) যান। প্রায় 3 কর্মদিবস লাগে।",
    "ভিসা যাচাইয়ের আগে এজেন্সি বা দালালকে টাকা দেবেন না, পাসপোর্টও দেবেন না।",
  ],
);

/**
 * How to complain to BMET about an agency or broker, from the guides (global/dalal-scams, "Complain to BMET"): the
 * how behind a red flag's "report it", in place of a bare "contact BMET".
 */
export const BMET_COMPLAINT: Record<"en" | "bn", string> = {
  en: "To complain about the agency or a broker: it is free, online on OEP (the Overseas Employment Platform), or on BMET's paper form (Form Ka) at BMET, 89/2 Kakrail, Dhaka, or your district manpower office (DEMO). The form asks for your NID, passport and BMET smart card numbers and the agency's or broker's details; BMET is to decide within 30 working days.",
  bn: "এজেন্সি বা দালালের বিরুদ্ধে অভিযোগ বিনামূল্যে করা যায়: অনলাইনে OEP (ওভারসিজ এমপ্লয়মেন্ট প্ল্যাটফর্ম)-এ, অথবা বিএমইটির কাগজের ফর্মে (ফরম ক) বিএমইটি, 89/2 কাকরাইল, ঢাকা, বা আপনার জেলা জনশক্তি অফিসে (DEMO)। ফর্মে আপনার এনআইডি, পাসপোর্ট ও বিএমইটি স্মার্ট কার্ডের নম্বর এবং এজেন্সি বা দালালের তথ্য লাগে; 30 কর্মদিবসের মধ্যে বিএমইটির সিদ্ধান্ত দেওয়ার কথা।",
};

export const VISA_CATALOG: readonly VisaCatalogEntry[] = [
  {
    id: "sa",
    ...base("sa"),
    guide: "saudi-arabia",
    mode: "guided",
    checks: [SA_TRACKER, SA_HRSD],
    fallback: LL(
      ["BMET also checks Saudi visas online, free; ask at BMET or your DEMO."],
      ["বিএমইটি সৌদি ভিসা অনলাইনেও বিনামূল্যে যাচাই করে; বিএমইটি বা আপনার DEMO-তে জিজ্ঞেস করুন।"],
    ),
    warnings: LL(
      [
        'A "free visa" (azad visa) is a real visa with no real job behind it: the tracker shows it as genuine. Match the sponsor and occupation with your BMET permission letter and contract.',
        "A PDF or WhatsApp photo of a visa can belong to someone else, or be a different 3-month visa. Only the tracker's answer for your own passport counts.",
      ],
      [
        '"ফ্রি ভিসা" (আজাদ ভিসা) আসল ভিসা, কিন্তু এর পেছনে আসল কোনো কাজ নেই: ট্র্যাকারে একে আসল দেখায়। স্পন্সর ও পেশা বিএমইটি অনুমতিপত্র ও চুক্তির সঙ্গে মিলিয়ে নিন।',
        "ভিসার PDF বা হোয়াটসঅ্যাপ ছবি অন্য কারও হতে পারে, বা ৩ মাসের অন্য ভিসা হতে পারে। শুধু আপনার নিজের পাসপোর্টে ট্র্যাকারের উত্তরই গণ্য।",
      ],
    ),
    automation: {
      path: "permission",
      next: L(
        "Access to BMET's online visa check, or an agreement with the Foreign Ministry.",
        "বিএমইটির অনলাইন ভিসা যাচাইয়ে প্রবেশাধিকার, অথবা পররাষ্ট্র মন্ত্রণালয়ের সঙ্গে চুক্তি।",
      ),
    },
    facts: ["B0073", "B0077", "B0078", "A0079", "RC0019", "RC0020"],
    checkedOn: "2026-12-06",
  },
  {
    id: "qa",
    ...base("qa"),
    guide: "qatar",
    mode: "guided",
    checks: [QA_MOI],
    fallback: LL(
      [
        "BMET checks Qatar visas online, free, within 3 working days.",
        "Ami Probashi helpline 16768 checks a Qatar visa for a small fee and replies valid or invalid by SMS.",
      ],
      [
        "বিএমইটি কাতারের ভিসা অনলাইনে বিনামূল্যে, 3 কর্মদিবসে যাচাই করে।",
        "আমি প্রবাসী হেল্পলাইন 16768 সামান্য ফিতে কাতারের ভিসা যাচাই করে, বৈধ কি না এসএমএসে জানায়।",
      ],
    ),
    warnings: LL(
      [
        'A bought "free visa" also shows as genuine: the check proves only that the visa exists. Match the sponsor with your BMET permission letter.',
        "Real Qatar government sites end in gov.qa. Look-alikes (gov-qa.com) are fake.",
        "A Hayya or tourist visa never allows work.",
      ],
      [
        'কেনা "ফ্রি ভিসা"-ও আসল দেখায়: যাচাইয়ে শুধু ভিসাটি আছে কি না প্রমাণ হয়। স্পন্সর বিএমইটি অনুমতিপত্রের সঙ্গে মিলিয়ে নিন।',
        "কাতারের আসল সরকারি সাইটের শেষে gov.qa থাকে। দেখতে একই রকম সাইট (gov-qa.com) ভুয়া।",
        "হায়া বা ট্যুরিস্ট ভিসায় কখনো কাজ করা যায় না।",
      ],
    ),
    automation: {
      path: "permission",
      next: L(
        "Access to BMET's online visa check, or an agreement with the Interior Ministry.",
        "বিএমইটির অনলাইন ভিসা যাচাইয়ে প্রবেশাধিকার, অথবা স্বরাষ্ট্র মন্ত্রণালয়ের সঙ্গে চুক্তি।",
      ),
    },
    facts: ["W0062", "QH0025", "N0030", "V0024", "B0014", "B0015", "N0032", "U0015"],
    checkedOn: "2026-12-06",
  },
  {
    id: "ae",
    ...base("ae"),
    guide: "united-arab-emirates",
    mode: "guided",
    checks: [AE_GDRFA, AE_ICP, AE_MOHRE],
    fallback: LL(["BMET checks UAE visas online, free."], ["বিএমইটি আমিরাতের ভিসা অনলাইনে বিনামূল্যে যাচাই করে।"]),
    warnings: LL(
      [
        'There is no "free visa" in UAE law. A partner or investor visa doesn\'t let you work for someone else.',
        'Visit-visa "job packages" with an "airport contract" end in no job.',
        "Visas were cancelled while people were home on leave: check before flying back.",
      ],
      [
        'আমিরাতের আইনে "ফ্রি ভিসা" বলে কিছু নেই। পার্টনার বা ইনভেস্টর ভিসায় অন্যের কাজ করা যায় না।',
        'ভিজিট ভিসার "জব প্যাকেজ" আর "এয়ারপোর্ট কন্ট্রাক্ট"-এর শেষে কোনো চাকরি থাকে না।',
        "ছুটিতে দেশে থাকার সময় ভিসা বাতিল হয়েছে এমন ঘটেছে: ফেরার আগে যাচাই করুন।",
      ],
    ),
    automation: {
      path: "permission",
      next: L(
        "Access to BMET's online visa check, or an agreement with ICP and GDRFA.",
        "বিএমইটির অনলাইন ভিসা যাচাইয়ে প্রবেশাধিকার, অথবা ICP ও GDRFA-এর সঙ্গে চুক্তি।",
      ),
    },
    facts: ["N0111", "N0113", "V0199", "N0001", "L0220", "B0019"],
    checkedOn: "2026-12-06",
  },
  {
    id: "sg",
    ...base("sg"),
    guide: "singapore",
    mode: "guided",
    checks: [SG_MOM, SG_ICA],
    fallback: LL(
      ["BMET's online visa check covers Singapore IPAs."],
      ["বিএমইটির অনলাইন ভিসা যাচাইয়ে সিঙ্গাপুরের IPA দেখা যায়।"],
    ),
    warnings: LL(
      [
        'An "approved" screenshot sent by an agent proves nothing: check the IPA yourself on MOM\'s page.',
        "A salary on the IPA lower than you agreed is a warning sign: the IPA salary is what MOM holds.",
      ],
      [
        'এজেন্টের পাঠানো "approved" স্ক্রিনশট কিছুই প্রমাণ করে না: MOM-এর পেজে নিজে IPA যাচাই করুন।',
        "রাজি হওয়ার চেয়ে IPA-তে কম বেতন সতর্কসংকেত: MOM-এর কাছে IPA-এর বেতনই থাকে।",
      ],
    ),
    automation: {
      path: "permission",
      next: L(
        "Access to BMET's online visa check, or data access from MOM.",
        "বিএমইটির অনলাইন ভিসা যাচাইয়ে প্রবেশাধিকার, অথবা MOM-এর তথ্য-অনুমতি।",
      ),
    },
    facts: ["R0237", "KB0005", "B0045", "B0047"],
    checkedOn: "2026-12-06",
  },
  {
    id: "my",
    ...base("my"),
    guide: "malaysia",
    mode: "automatic",
    checks: [MY_PRA, MY_EVISA],
    fallback: LL(
      [
        "The Malaysian High Commission's visa section in Dhaka will say whether a visa is real: dhaka@imi.gov.my. Phone: +88 02 4108 1918.",
      ],
      ["ঢাকার মালয়েশিয়ান হাইকমিশনের ভিসা শাখা ভিসা আসল কি না জানাবে: dhaka@imi.gov.my। ফোন: +88 02 4108 1918।"],
    ),
    warnings: LL(
      [
        'A "free visa" or a job with a different employer than on the visa ends in arrest: the visa ties you to that employer.',
        "Fake e-PLKS work-pass copies are sold for about RM150. Only Immigration's own page counts.",
        "Sabah has no recruitment agreement: a Sabah job offer is a warning sign.",
      ],
      [
        '"ফ্রি ভিসা" বা ভিসার নিয়োগকর্তা ছাড়া অন্য কারও কাজ শেষ হয় গ্রেপ্তারে: ভিসা আপনাকে ওই নিয়োগকর্তার সঙ্গে বাঁধে।',
        "ভুয়া e-PLKS ওয়ার্ক-পাসের কপি প্রায় RM150-এ বিক্রি হয়। শুধু ইমিগ্রেশনের নিজের পেজই গণ্য।",
        "সাবাহর জন্য কোনো নিয়োগ চুক্তি নেই: সাবাহর চাকরির প্রস্তাব সতর্কসংকেত।",
      ],
    ),
    automation: {
      path: "free",
      next: L(
        "Built: the bot checks it with the employer's company number and the application number.",
        "তৈরি হয়েছে: নিয়োগকর্তা কোম্পানির নম্বর ও আবেদন নম্বর দিয়ে বট নিজেই যাচাই করে।",
      ),
    },
    facts: ["W0065", "W0061", "D0045", "N0049"],
    checkedOn: "2026-12-06",
  },
  {
    id: "mv",
    ...base("mv"),
    guide: "maldives",
    mode: "automatic",
    checks: [MV_XPAT],
    fallback: LL(
      [
        "The work e-visa shows only in the employer's Xpat account: ask the employer for a copy.",
        'Check that the demand letter\'s "Block visa number" (BHC-MALE…) matches its attestation number.',
      ],
      [
        "কাজের ই-ভিসা শুধু নিয়োগকর্তার Xpat অ্যাকাউন্টে দেখা যায়: নিয়োগকর্তার কাছে কপি চান।",
        'ডিমান্ড লেটারের "Block visa number" (BHC-MALE…) তার সত্যায়ন নম্বরের সঙ্গে মিলছে কি না দেখুন।',
      ],
    ),
    warnings: LL(
      [
        "Business or special visas sold as work visas, and the tourist visa on arrival, are not work permits.",
        'Check the employer on Xpat\'s list of "negligent" employers before paying.',
      ],
      [
        "বিজনেস বা স্পেশাল ভিসা কাজের ভিসা বলে বিক্রি হয়; অন-অ্যারাইভাল ট্যুরিস্ট ভিসাও ওয়ার্ক পারমিট নয়।",
        'টাকা দেওয়ার আগে Xpat-এর "অবহেলাকারী" নিয়োগকর্তার তালিকায় নিয়োগকর্তাকে খুঁজুন।',
      ],
    ),
    automation: {
      path: "free",
      next: L(
        "Built and on: the bot checks it with the work permit number and first name. The Xpat terms forbid passing on its content, so the Department of Foreign Labour's written OK is still to be asked.",
        "তৈরি ও চালু: বট ওয়ার্ক পারমিট নম্বর ও নামের প্রথম অংশ দিয়ে যাচাই করে। Xpat-এর শর্তে এর তথ্য অন্যকে দেওয়া নিষেধ, তাই বৈদেশিক শ্রম বিভাগের লিখিত অনুমতি এখনো চাইতে হবে।",
      ),
    },
    facts: ["W0051", "W0054", "W0055", "W0056", "W0005", "B0152"],
    checkedOn: "2026-12-06",
  },
  {
    id: "kg",
    name: L("Kyrgyzstan", "কিরগিজস্তান"),
    aliases: ["kyrgyzstan", "kyrgyz", "kirgizstan", "bishkek", "কিরগিজস্তান", "কিরগিস্তান"],
    guide: "kyrgyzstan",
    mode: "guided",
    checks: [KG_EVISA],
    fallback: LL(
      [
        "Ask the Foreign Ministry with your name, passport number, company and reference number: e-visa@mfa.gov.kg. Visa Center WhatsApp +996703428865, 24-hour hotline +996999312002.",
      ],
      [
        "আপনার নাম, পাসপোর্ট নম্বর, কোম্পানি ও রেফারেন্স নম্বর দিয়ে পররাষ্ট্র মন্ত্রণালয়ে জিজ্ঞেস করুন: e-visa@mfa.gov.kg। ভিসা সেন্টার হোয়াটসঅ্যাপ +996703428865, ২৪ ঘণ্টার হটলাইন +996999312002।",
      ],
    ),
    warnings: LL(
      [
        "Tourist visas have been sold as work visas; at Dhaka airport they had no online record.",
        '"Europe through Kyrgyzstan" is a trap: the permit is only for Kyrgyzstan.',
      ],
      [
        "ট্যুরিস্ট ভিসা কাজের ভিসা বলে বিক্রি হয়েছে; ঢাকা বিমানবন্দরে সেগুলোর অনলাইন রেকর্ড ছিল না।",
        '"কিরগিজস্তান হয়ে ইউরোপ" একটি ফাঁদ: পারমিট শুধু কিরগিজস্তানের জন্য।',
      ],
    ),
    automation: {
      path: "permission",
      next: L(
        "Permission from the Foreign Ministry (e-visa@mfa.gov.kg).",
        "পররাষ্ট্র মন্ত্রণালয়ের অনুমতি (e-visa@mfa.gov.kg)।",
      ),
    },
    facts: ["W0045", "W0046", "W0047", "W0048", "N0116"],
    checkedOn: "2026-12-06",
  },
  {
    id: "kh",
    ...base("kh"),
    guide: "cambodia",
    mode: "guided",
    checks: [KH_EVISA],
    fallback: LL(
      [
        "The work permit has no online check and is issued only after arrival. Ask the labour ministry (MLVT) on 099 555 339 or 012 583 933, or the FWCMS help lines 085 936 834 and 011 566 686 (online.fwcms@gmail.com).",
        "The E-Visa Office answers on (855) 23 224 973; embassies can't check an e-visa's status.",
      ],
      [
        "ওয়ার্ক পারমিটের কোনো অনলাইন যাচাই নেই, আর এটি পৌঁছানোর পরই দেওয়া হয়। শ্রম মন্ত্রণালয়ে (MLVT) 099 555 339 বা 012 583 933, অথবা FWCMS হেল্পলাইন 085 936 834 ও 011 566 686 (online.fwcms@gmail.com)-এ জিজ্ঞেস করুন।",
        "ই-ভিসা অফিস (855) 23 224 973 নম্বরে উত্তর দেয়; দূতাবাস ই-ভিসার অবস্থা দেখতে পারে না।",
      ],
    ),
    warnings: LL(
      [
        "Look-alike sites (cambodia-e-arrival.online, cambodiaivisa.com) are not the government's.",
        "A tourist visa can't be turned into a work visa; workers sent on one have ended up in scam compounds.",
      ],
      [
        "দেখতে একই রকম সাইট (cambodia-e-arrival.online, cambodiaivisa.com) সরকারের নয়।",
        "ট্যুরিস্ট ভিসা কাজের ভিসায় বদলানো যায় না; এভাবে পাঠানো কর্মীরা প্রতারণা-কেন্দ্রে আটকা পড়েছেন।",
      ],
    ),
    automation: {
      path: "permission",
      next: L(
        "Permission from the E-Visa Office; the work permit has no online check.",
        "ই-ভিসা অফিসের অনুমতি; ওয়ার্ক পারমিটের কোনো অনলাইন যাচাই নেই।",
      ),
    },
    facts: ["W0019", "W0022", "W0024", "W0016"],
    checkedOn: "2026-12-06",
  },
  {
    id: "kr",
    ...base("kr"),
    guide: "south-korea",
    mode: "guided",
    checks: [KR_EPS, KR_KVAC],
    fallback: LL(
      [
        "The CCVI (visa issuance number) comes from Korea's Justice Ministry through HRD Korea and BOESL. Ask BOESL.",
      ],
      ["CCVI (ভিসা ইস্যু নম্বর) কোরিয়ার বিচার মন্ত্রণালয় থেকে HRD Korea ও BOESL হয়ে আসে। BOESL-এ জিজ্ঞেস করুন।"],
    ),
    warnings: LL(
      [
        'E-9 jobs go only through EPS and BOESL. Nobody can sell a place, "put you back on the roster" or guarantee selection.',
        "A visit visa sold as a job, and paid proxies for the EPS-TOPIK test, end in refusal or arrest.",
      ],
      [
        'E-9 চাকরি শুধু EPS ও BOESL-এর মাধ্যমে হয়। কেউ জায়গা বিক্রি করতে, "রোস্টারে ফিরিয়ে দিতে" বা বাছাই নিশ্চিত করতে পারে না।',
        "চাকরির নামে ভিজিট ভিসা, আর EPS-TOPIK পরীক্ষায় টাকার বিনিময়ে অন্য কাউকে বসানো শেষ হয় প্রত্যাখ্যান বা গ্রেপ্তারে।",
      ],
    ),
    automation: {
      path: "unknown",
      next: L(
        "Test the KVAC tracker (no CAPTCHA seen) and read VFS's terms.",
        "KVAC ট্র্যাকার পরীক্ষা করা (ক্যাপচা দেখা যায়নি) আর VFS-এর শর্ত পড়া।",
      ),
    },
    facts: ["R0101", "R0162", "V0039"],
    checkedOn: "2026-12-06",
  },
  {
    id: "om",
    ...base("om"),
    guide: "oman",
    mode: "guided",
    checks: [OM_ROP],
    fallback: LL(
      [
        "An employment visa's status shows only in the sponsor's eVisa account: ask the employer for the visa PDF, or ask the ROP eVisa centre (Info-OmaneVisa@rop.gov.om). Phone: +968 22848200.",
        "The Bangladesh Embassy in Muscat's labour wing confirms that a demand letter and block visa number (BEM/04/010/…) are attested: +968 24698440.",
      ],
      [
        "চাকরির ভিসার অবস্থা শুধু স্পন্সরের ই-ভিসা অ্যাকাউন্টে দেখা যায়: নিয়োগকর্তার কাছে ভিসার PDF চান, অথবা ROP ই-ভিসা সেন্টারে জিজ্ঞেস করুন (Info-OmaneVisa@rop.gov.om)। ফোন: +968 22848200।",
        "মাসকটে বাংলাদেশ দূতাবাসের শ্রম উইং জানাবে ডিমান্ড লেটার ও ব্লক ভিসা নম্বর (BEM/04/010/…) সত্যায়িত কি না: +968 24698440।",
      ],
    ),
    warnings: LL(
      [
        'Posts saying "Oman is open" or offering a "free visa" were warned against by the Embassy in August 2026.',
        "A visit visa can't be changed to a work visa (banned since October 2023).",
      ],
      [
        'দূতাবাস আগস্ট ২০২৬-এ "ওমান খুলেছে" বা "ফ্রি ভিসা"-র পোস্ট নিয়ে সতর্ক করেছে।',
        "ভিজিট ভিসা কাজের ভিসায় বদলানো যায় না (অক্টোবর ২০২৩ থেকে নিষিদ্ধ)।",
      ],
    ),
    automation: {
      path: "blocked",
      next: L(
        "None open: an employment visa's status is in the sponsor's login only.",
        "কোনো পথ খোলা নেই: চাকরির ভিসার অবস্থা শুধু স্পন্সরের লগইনে।",
      ),
    },
    facts: ["R0161", "R0162", "R0163", "R0114", "R0119", "R0106", "R0108"],
    checkedOn: "2026-12-06",
  },
  {
    id: "kw",
    ...base("kw"),
    guide: "kuwait",
    mode: "fallback",
    checks: [],
    fallback: LL(
      [
        'Kuwait has no online check for a work visa. Read the visa: it must say "Visa No. 18", not 14 or 20.',
        "Ask which Kuwait-Embassy-authorised processing agency in Dhaka handles your visa.",
        "Ask for the Bangladesh Embassy in Kuwait's attestation of the demand letter or visa: its labour wing checks the salary, and the sponsor must appear with his Civil ID.",
        "Kuwait Interior Ministry, residency affairs: 25582960 or 25582961.",
      ],
      [
        'কুয়েতের কাজের ভিসার কোনো অনলাইন যাচাই নেই। ভিসাটি পড়ুন: তাতে "Visa No. 18" লেখা থাকতে হবে, 14 বা 20 নয়।',
        "ঢাকায় কুয়েত দূতাবাস-অনুমোদিত কোন প্রসেসিং এজেন্সি আপনার ভিসা দেখছে, জিজ্ঞেস করুন।",
        "কুয়েতে বাংলাদেশ দূতাবাসের ডিমান্ড লেটার বা ভিসার সত্যায়ন চান: এর শ্রম উইং বেতন যাচাই করে, আর স্পন্সরকে তাঁর সিভিল আইডিসহ হাজির হতে হয়।",
        "কুয়েত স্বরাষ্ট্র মন্ত্রণালয়, রেসিডেন্সি বিষয়ক: 25582960 বা 25582961।",
      ],
    ),
    warnings: LL(
      [
        'A bought single visa (up to KD 2,000) or a "free visa" often ends in no job; some workers learn on arrival that the visa was fake or unpaid.',
        "A visit visa sold as a job is illegal work.",
      ],
      [
        'কেনা একক ভিসা (2,000 দিনার পর্যন্ত) বা "ফ্রি ভিসা"-র শেষে প্রায়ই কোনো চাকরি থাকে না; কেউ কেউ পৌঁছে জেনেছেন ভিসা ভুয়া বা ফি দেওয়া হয়নি।',
        "চাকরির নামে ভিজিট ভিসা অবৈধ কাজ।",
      ],
    ),
    automation: {
      path: "no_public_check",
      next: L("No online check for the Article 18 work visa.", "আর্টিকেল ১৮ কাজের ভিসার কোনো অনলাইন যাচাই নেই।"),
    },
    facts: ["W0074", "B0087", "B0093", "B0112", "W0061", "N0002", "B0199", "K0050"],
    checkedOn: "2026-12-06",
  },
  {
    id: "jo",
    ...base("jo"),
    guide: "jordan",
    mode: "fallback",
    checks: [],
    fallback: LL(
      [
        "Jordan has no visa check a worker can use: visas are issued in the Interior Ministry's e-services, which need an account.",
        'Your BMET permission letter shows the block visa number, how many visas, the employer and "Attested: Yes". The Bangladesh Embassy in Amman attests the demand.',
        "For a garment or factory job, check the recruiting office is active on the labour ministry's list (www.mol.gov.jo).",
      ],
      [
        "জর্ডানে কর্মী ব্যবহার করতে পারেন এমন কোনো ভিসা যাচাই নেই: ভিসা দেওয়া হয় স্বরাষ্ট্র মন্ত্রণালয়ের ই-সার্ভিসে, যেখানে অ্যাকাউন্ট লাগে।",
        'আপনার বিএমইটি অনুমতিপত্রে ব্লক ভিসা নম্বর, ভিসার সংখ্যা, নিয়োগকর্তা আর "Attested: Yes" থাকে। আম্মানে বাংলাদেশ দূতাবাস ডিমান্ড সত্যায়ন করে।',
        "গার্মেন্টস বা কারখানার চাকরি হলে শ্রম মন্ত্রণালয়ের তালিকায় (www.mol.gov.jo) নিয়োগ অফিসটি সক্রিয় কি না দেখুন।",
      ],
    ),
    warnings: LL(
      ["Brokers sell places on the BOESL route; BOESL itself doesn't sell places."],
      ["দালালেরা BOESL-এর পথে জায়গা বিক্রি করে; BOESL নিজে জায়গা বিক্রি করে না।"],
    ),
    automation: {
      path: "no_public_check",
      next: L(
        "The Interior Ministry's portal needs an account; there is no worker check.",
        "স্বরাষ্ট্র মন্ত্রণালয়ের পোর্টালে অ্যাকাউন্ট লাগে; কর্মীর জন্য কোনো যাচাই নেই।",
      ),
    },
    facts: ["G0071", "G0072", "G0037", "G0154", "D0014"],
    checkedOn: "2026-12-06",
  },
  {
    id: "bn",
    ...base("bn"),
    guide: "brunei",
    mode: "fallback",
    checks: [],
    fallback: LL(
      [
        "Brunei has no e-visa and no online visa check. Work visas go through BOESL, and the Bangladesh High Commission attests the visa.",
        'Check the employer against the High Commission\'s list of 29 blacklisted companies (bandarseribegawan.mofa.gov.bd, "Blacklisted Companies").',
        "The E-Arrival Card is not a visa.",
      ],
      [
        "ব্রুনাইয়ের কোনো ই-ভিসা বা অনলাইন ভিসা যাচাই নেই। কাজের ভিসা BOESL-এর মাধ্যমে হয়, আর বাংলাদেশ হাইকমিশন ভিসা সত্যায়ন করে।",
        'হাইকমিশনের ২৯টি কালো তালিকাভুক্ত কোম্পানির তালিকায় নিয়োগকর্তাকে খুঁজুন (bandarseribegawan.mofa.gov.bd, "Blacklisted Companies")।',
        "ই-অ্যারাইভাল কার্ড ভিসা নয়।",
      ],
    ),
    warnings: LL(
      ['A "free visa" from a blacklisted or shell company has no job behind it.'],
      ['কালো তালিকাভুক্ত বা কাগুজে কোম্পানির "ফ্রি ভিসা"-র পেছনে কোনো চাকরি থাকে না।'],
    ),
    automation: {
      path: "no_public_check",
      next: L(
        "No e-visa; the High Commission's attestation is the only check.",
        "ই-ভিসা নেই; হাইকমিশনের সত্যায়নই একমাত্র যাচাই।",
      ),
    },
    facts: ["R0228", "R0107", "V0202"],
    checkedOn: "2026-12-06",
  },
  {
    id: "it",
    ...base("it"),
    guide: "italy",
    mode: "fallback",
    checks: [],
    fallback: LL(
      [
        "Italy has no public page to check a nulla osta (the work permission). The Embassy checks every nulla osta registered on the VFS form before giving an appointment; in May 2025 over 70% were fake or invalid.",
        "Email the Embassy's visa section, visti.dhaka@esteri.it, with the nulla osta attached.",
        "Check that the name, surname, sex and date of birth on the nulla osta are exactly yours.",
      ],
      [
        "ইতালিতে নুল্লা ওস্তা (কাজের অনুমতি) যাচাইয়ের কোনো সরকারি পেজ নেই। দূতাবাস অ্যাপয়েন্টমেন্ট দেওয়ার আগে VFS ফর্মে নিবন্ধিত প্রতিটি নুল্লা ওস্তা যাচাই করে; মে ২০২৫-এ ৭০%-এর বেশি ভুয়া বা অবৈধ ছিল।",
        "নুল্লা ওস্তা সংযুক্ত করে দূতাবাসের ভিসা শাখায় ইমেইল করুন: visti.dhaka@esteri.it।",
        "নুল্লা ওস্তায় নাম, পদবি, লিঙ্গ ও জন্মতারিখ হুবহু আপনার কি না দেখুন।",
      ],
    ),
    warnings: LL(
      [
        'Nobody "knows someone at the Embassy"; people who claimed it were arrested in 2025. Paid "guaranteed" VFS appointments are a scam.',
        "A nulla osta in an employer's name without its knowledge, or with no job, is common.",
      ],
      [
        'কেউ "দূতাবাসে পরিচিত লোক" রাখে না; এমন দাবিদাররা ২০২৫-এ গ্রেপ্তার হয়েছে। টাকার বিনিময়ে "নিশ্চিত" VFS অ্যাপয়েন্টমেন্ট প্রতারণা।',
        "নিয়োগকর্তার অজান্তে তার নামে, বা চাকরি ছাড়া নুল্লা ওস্তা প্রায়ই দেখা যায়।",
      ],
    ),
    automation: {
      path: "no_public_check",
      next: L(
        "No nulla osta lookup; the VFS form needs an emailed code.",
        "নুল্লা ওস্তা খোঁজার ব্যবস্থা নেই; VFS ফর্মে ইমেইলে পাঠানো কোড লাগে।",
      ),
    },
    facts: ["QA0027", "QA0028", "W0129", "M0031", "M0005", "W0106", "W0113"],
    checkedOn: "2026-12-06",
  },
  {
    id: "jp",
    ...base("jp"),
    guide: "japan",
    mode: "fallback",
    checks: [],
    fallback: LL(
      [
        "Japan has no page to look up a COE (Certificate of Eligibility) or visa. A genuine electronic COE is emailed from an address ending @rasens-immi.moj.go.jp to the employer, who forwards it.",
        "A COE and a visa are free; only the VFS fee (Tk 2,090) is paid.",
        "Immigration's call centre: 0570-013904 (from abroad +81 3-5796-7112), no Bengali line.",
      ],
      [
        "জাপানে COE (Certificate of Eligibility) বা ভিসা খোঁজার কোনো পেজ নেই। আসল ইলেকট্রনিক COE @rasens-immi.moj.go.jp দিয়ে শেষ হওয়া ঠিকানা থেকে নিয়োগকর্তার কাছে ইমেইলে আসে, তিনি তা পাঠিয়ে দেন।",
        "COE ও ভিসা বিনামূল্যে; শুধু VFS ফি (২,০৯০ টাকা) দিতে হয়।",
        "ইমিগ্রেশনের কল সেন্টার: 0570-013904 (বিদেশ থেকে +81 3-5796-7112), বাংলা লাইন নেই।",
      ],
    ),
    warnings: LL(
      [
        "A COE sent by a broker or from another address, or offered before any interview, is a warning sign.",
        '"Japan will take 100,000 Bangladeshis" was denied by the Foreign Ministry on 29 October 2026.',
      ],
      [
        "দালালের পাঠানো বা অন্য ঠিকানা থেকে আসা COE, বা কোনো সাক্ষাৎকারের আগেই দেওয়া COE সতর্কসংকেত।",
        '"জাপান ১ লাখ বাংলাদেশি নেবে" খবরটি পররাষ্ট্র মন্ত্রণালয় ২৯ অক্টোবর ২০২৬-এ অস্বীকার করেছে।',
      ],
    ),
    automation: {
      path: "no_public_check",
      next: L("No COE or visa lookup.", "COE বা ভিসা খোঁজার ব্যবস্থা নেই।"),
    },
    facts: ["P0150", "P0151", "P0152", "R0246"],
    checkedOn: "2026-12-06",
  },
];

/** The entry for an id, a name or an alias ("my", "Malaysia", "মালয়েশিয়া"). */
export function findVisaCountry(
  input: string,
  catalog: readonly VisaCatalogEntry[] = VISA_CATALOG,
): VisaCatalogEntry | undefined {
  const norm = (s: string) => s.normalize("NFC").trim().toLowerCase();
  const q = norm(input);
  if (!q) return undefined;
  return catalog.find(
    (c) =>
      c.id === q || norm(c.name.en) === q || norm(c.name.bn) === q || c.aliases.some((a) => norm(a) === q),
  );
}

/** The country named anywhere in a message (Bangla anywhere; Latin as whole words). */
export function detectVisaCountry(
  text: string,
  catalog: readonly VisaCatalogEntry[] = VISA_CATALOG,
): VisaCatalogEntry | undefined {
  const lower = text.normalize("NFC").toLowerCase();
  return catalog.find((c) =>
    [c.name.en, ...c.aliases].some((alias) => {
      const a = alias.normalize("NFC").toLowerCase();
      if (/[ঀ-৿]/.test(a)) return lower.includes(a);
      const escaped = a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|[^\\p{L}])${escaped}([^\\p{L}]|$)`, "u").test(lower);
    }),
  );
}
