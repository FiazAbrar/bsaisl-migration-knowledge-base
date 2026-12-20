/**
 * Why a program can't search each register a person can: the CAPTCHA or login in the way, and the
 * authorized route that would let the bot search it itself. Seen on our tests on 4–8 Dec 2026; sources in
 * verification/company/captcha-inventory.md, hard-countries.md and research/.
 *
 * The bot never solves, skips or hands off these checks to a solving service: that breaks the registers'
 * terms and the CAPTCHA providers' terms. Until an authorized route exists, the person searches and sends a
 * screenshot (src/checks/documents/evidence.ts).
 */
import type { Lang } from "./types.ts";

export type Barrier =
  | "image_captcha" // letters or numbers in a picture
  | "aws_waf_captcha" // AWS WAF "Human Verification" puzzle
  | "recaptcha" // Google reCAPTCHA v2/v3
  | "recaptcha_enterprise" // Google reCAPTCHA Enterprise (invisible, score-based)
  | "hcaptcha"
  | "turnstile" // Cloudflare Turnstile
  | "login" // a national-ID login (UAE Pass, Qatari ID)
  | "session_token" // no CAPTCHA, but needs a page session token: permission first
  | "terms" // no technical barrier; the terms or the owner don't allow programs
  | "geo_block" // the site refuses connections from Bangladesh
  | "none";

export interface RegisterAccess {
  barrier: Barrier[];
  /** The authorized way for the bot to search it itself, and who has to act. */
  authorizedRoute: Record<Lang, string>;
}

export const ACCESS: Readonly<Record<string, RegisterAccess>> = {
  sa: {
    // The company search itself is behind a Nafath login (Saudi ID or Iqama) since 2026; ZATCA's VAT check
    // has reCAPTCHA Enterprise; the visa tracker (ksavisa.sa) has an image CAPTCHA and needs the worker's
    // own passport number.
    barrier: ["login", "recaptcha_enterprise", "image_captcha"],
    authorizedRoute: {
      en: "Wathq API (Ministry of Commerce data service): paid, needs a Saudi account holder (Saudi ID or Iqama).",
      bn: "Wathq API (বাণিজ্য মন্ত্রণালয়ের তথ্যসেবা): টাকা লাগে, সৌদি আইডি বা ইকামা থাকা অ্যাকাউন্টধারী লাগে।",
    },
  },
  kw: {
    barrier: ["aws_waf_captcha"],
    authorizedRoute: {
      en: "Data access from the Ministry of Commerce and Industry (MOCI); no contact yet.",
      bn: "বাণিজ্য ও শিল্প মন্ত্রণালয়ের (MOCI) কাছ থেকে তথ্য পাওয়ার অনুমতি; যোগাযোগ এখনো হয়নি।",
    },
  },
  ae: {
    barrier: ["hcaptcha", "login", "session_token"],
    authorizedRoute: {
      en: "None open now for Abu Dhabi: its Tahaqaq licence check moved behind a UAE PASS login (Dec 2026); the federal register needs UAE PASS. For Dubai mainland, Dubai Pulse's open licence data, still to test (it needs a permission request).",
      bn: "আবুধাবির জন্য এখন খোলা পথ নেই: Tahaqaq লাইসেন্স যাচাইয়ে এখন UAE PASS লগইন লাগে (ডিসেম্বর ২০২৬); ফেডারেল তালিকায়ও UAE PASS লাগে। দুবাই মূল ভূখণ্ডের জন্য Dubai Pulse-এর খোলা লাইসেন্স-তথ্য, এখনো পরীক্ষা হয়নি (অনুমতির আবেদন লাগে)।",
    },
  },
  it: {
    barrier: ["recaptcha_enterprise"],
    authorizedRoute: {
      en: "InfoCamere's paid company-data service, or the paid reseller OpenAPI (by VAT number or tax code).",
      bn: "InfoCamere-এর টাকা দিয়ে নেওয়া কোম্পানি-তথ্যসেবা, অথবা টাকা দিয়ে নেওয়া OpenAPI (VAT নম্বর বা কর কোড দিয়ে)।",
    },
  },
  pt: {
    // The register and the EU's e-Justice search refuse Bangladesh (5 Dec 2026). VIES opens, but its disclaimer
    // allows only businesses checking trading partners and forbids passing its data on.
    barrier: ["geo_block", "recaptcha", "terms"],
    authorizedRoute: {
      en: "None from Bangladesh. A paid company-data service in Portugal, or someone in Portugal opening the certidão permanente with the company's access code.",
      bn: "বাংলাদেশ থেকে নেই। পর্তুগালের টাকা দিয়ে নেওয়া কোম্পানি-তথ্যসেবা, অথবা পর্তুগালে থাকা কেউ কোম্পানির অ্যাক্সেস কোড দিয়ে certidão permanente খুলে দেখা।",
    },
  },
  la: {
    barrier: ["terms"],
    authorizedRoute: {
      en: "None: the ministry's data service is for state agencies only.",
      bn: "নেই: মন্ত্রণালয়ের তথ্যসেবা শুধু সরকারি সংস্থার জন্য।",
    },
  },
  mu: {
    barrier: ["turnstile"],
    authorizedRoute: {
      en: "API access from MNS, which runs the CBRD site (its APIMall).",
      bn: "CBRD সাইট চালায় MNS; তাদের APIMall থেকে API অনুমতি।",
    },
  },
  ru: {
    barrier: ["image_captcha", "terms"],
    authorizedRoute: {
      en: "A sanctions decision first, then the Federal Tax Service's (FNS) position on programs.",
      bn: "আগে নিষেধাজ্ঞা নিয়ে সিদ্ধান্ত, তারপর ফেডারেল কর সেবার (FNS) অনুমতি।",
    },
  },
  my: {
    barrier: ["recaptcha"],
    authorizedRoute: {
      en: "SSM Search (run by Infomina, certified by SSM): a paid API by registration number, with Infomina's and SSM's approval. Or SSM's own paid data service (price on request).",
      bn: "SSM Search (Infomina চালায়, SSM-এর স্বীকৃত): নিবন্ধন নম্বর দিয়ে টাকা দিয়ে নেওয়া API, Infomina ও SSM-এর অনুমতি লাগে। অথবা SSM-এর নিজের টাকা দিয়ে নেওয়া তথ্যসেবা (দাম জানতে চাইতে হবে)।",
    },
  },
  ro: {
    barrier: ["image_captcha"],
    authorizedRoute: {
      en: "Not researched yet: ask the Trade Register (ONRC) about its data services.",
      bn: "এখনো খোঁজা হয়নি: ট্রেড রেজিস্টারের (ONRC) তথ্যসেবা সম্পর্কে জানতে চাইতে হবে।",
    },
  },
  om: {
    barrier: ["image_captcha"],
    authorizedRoute: {
      en: "No API or paid plan found: a data-sharing agreement with the Ministry of Commerce, Industry and Investment Promotion.",
      bn: "কোনো API বা টাকা দিয়ে নেওয়া সেবা পাওয়া যায়নি: বাণিজ্য, শিল্প ও বিনিয়োগ প্রসার মন্ত্রণালয়ের সঙ্গে তথ্য বিনিময় চুক্তি।",
    },
  },
  bh: {
    barrier: ["terms"],
    authorizedRoute: {
      en: "Permission from the Ministry of Industry and Commerce to search Sijilat from a program.",
      bn: "Sijilat প্রোগ্রাম দিয়ে খোঁজার জন্য শিল্প ও বাণিজ্য মন্ত্রণালয়ের অনুমতি।",
    },
  },
  kr: {
    // Hometax's status check needs no login, but only a person can use it. The tax service's free API on
    // data.go.kr gives a key only to Korean nationals or businesses registered with it (8 Dec 2026).
    barrier: ["terms"],
    authorizedRoute: {
      en: "The National Tax Service's free business-status API on data.go.kr; only a Korean national or Korean-registered business can hold the key, so a partner in Korea, if the tax service agrees.",
      bn: "data.go.kr-এ জাতীয় কর সেবার বিনা খরচের ব্যবসা-অবস্থা API; API কী শুধু কোরিয়ার নাগরিক বা সেখানে নিবন্ধিত ব্যবসা পায়, তাই কর সেবা রাজি হলে কোরিয়ায় একজন অংশীদার।",
    },
  },
};
