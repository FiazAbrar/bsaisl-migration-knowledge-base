/**
 * Why a program can't search each register a person can: the CAPTCHA or login in the way, and the
 * authorized route that would let the bot search it itself. Seen on our tests on 4–5 Dec 2026; sources in
 * company-verification/captcha-inventory.md, hard-countries.md and research/.
 *
 * The bot never solves, skips or hands off these checks to a solving service: that breaks the registers'
 * terms and the CAPTCHA providers' terms. Until an authorized route exists, the person searches and sends a
 * screenshot (src/docs/evidence.ts).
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
      en: "None open now: Abu Dhabi's Tahaqaq licence check moved behind a UAE PASS login (Dec 2026). Dubai has hCaptcha; the federal register needs UAE PASS.",
      bn: "এখন খোলা পথ নেই: আবুধাবির Tahaqaq লাইসেন্স যাচাইয়ে এখন UAE PASS লগইন লাগে (ডিসেম্বর ২০২৬)। দুবাইয়ে hCaptcha; ফেডারেল তালিকায় UAE PASS লাগে।",
    },
  },
  it: {
    barrier: ["recaptcha_enterprise"],
    authorizedRoute: {
      en: "InfoCamere's paid company-data service.",
      bn: "InfoCamere-এর টাকা দিয়ে নেওয়া কোম্পানি-তথ্যসেবা।",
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
      en: "SSM's paid data service for programs (price on request).",
      bn: "SSM-এর টাকা দিয়ে নেওয়া তথ্যসেবা (দাম জানতে চাইতে হবে)।",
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
      en: "Not researched yet: ask the Ministry of Commerce, Industry and Investment Promotion.",
      bn: "এখনো খোঁজা হয়নি: বাণিজ্য, শিল্প ও বিনিয়োগ মন্ত্রণালয়ের কাছে জানতে চাইতে হবে।",
    },
  },
  bh: {
    barrier: ["terms"],
    authorizedRoute: {
      en: "Permission from the Ministry of Industry and Commerce to search Sijilat from a program.",
      bn: "Sijilat প্রোগ্রাম দিয়ে খোঁজার জন্য শিল্প ও বাণিজ্য মন্ত্রণালয়ের অনুমতি।",
    },
  },
};
