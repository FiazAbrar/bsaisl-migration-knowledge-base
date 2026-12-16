/**
 * Reads a photo, screenshot or PDF a person sends (a company-register result, job offer, contract, visa,
 * BMET permission letter, foreign work permit, receipt) with a vision model, into a fixed shape (DocReading). The model only
 * transcribes and labels: it never judges whether a document is real. The checks and every word the person
 * is told come from src/docs/assess.ts, from fixed templates.
 *
 * Privacy: the file goes to the model provider (OpenRouter, providers that don't keep data) and is never
 * stored or logged here. The model is told to leave out people's names and ID, passport, visa and phone
 * numbers; free text it returns is masked again before use (src/docs/assess.ts).
 */
import { generateText, type LanguageModel, Output } from "ai";
import { z } from "zod";
import { costOf } from "../ai/answerer.ts";

/** What can be read: images (JPEG, PNG, WebP, GIF) and PDFs. */
export const READABLE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
] as const;
export type ReadableType = (typeof READABLE_TYPES)[number];

export function readableType(mediaType: string | undefined): ReadableType | undefined {
  const t = (mediaType ?? "").toLowerCase().split(";")[0]?.trim() ?? "";
  const known = t === "image/jpg" ? "image/jpeg" : t;
  return (READABLE_TYPES as readonly string[]).includes(known) ? (known as ReadableType) : undefined;
}

export const DOC_KINDS = [
  "registry_result",
  "job_offer",
  "employment_contract",
  "visa",
  "permission_letter",
  "work_permit",
  "demand_letter",
  "receipt",
  "id_document",
  "other",
] as const;

export const SIGN_CODES = [
  "payment_to_personal_account",
  "payment_before_documents",
  "visit_visa_for_work",
  "missing_employer_details",
  "names_do_not_match",
  "looks_edited",
  "urgent_pressure",
  "unrealistic_promise",
  "passport_kept_by_employer",
  "no_receipt",
  "court_order_on_company",
] as const;

/**
 * Plain strings, "" when not shown: Anthropic allows at most 16 nullable fields in a schema. No length limit
 * in the schema: one over-long field (a Kuwaiti company name with a court notice in it runs past 200
 * characters) would throw the whole reading away. Lengths are cut after reading instead (`clampReading`).
 */
const text = (_typicalMax: number) => z.string();

const Company = z.object({
  name: text(160).describe(
    "The company's name exactly as written, in Latin letters if written so; else empty",
  ),
  nameLocal: text(160).describe("The name in another script (Arabic, Cyrillic, Greek, Khmer…) if shown"),
  nameLatin: text(160).describe(
    "Only when the name is shown in another script and not in Latin letters: how it is usually written in Latin letters (e.g. شركة المراعي → Almarai Company); else empty",
  ),
  number: text(60).describe("Its registration, CR, licence or UEN number exactly as printed, else empty"),
  numberLabel: text(60).describe('The label printed next to that number, e.g. "CR No.", "UEN"'),
  status: text(80).describe("The status words exactly as shown, in their own language, else empty"),
  statusMeaning: z
    .enum(["active", "closed", "in_liquidation", "suspended", "expired", "unknown"])
    .describe("What the status words mean; unknown if no status is shown"),
  expiry: text(20).describe(
    "Licence or registration expiry date as a Gregorian YYYY-MM-DD. A Hijri date (e.g. 1447/03/10 هـ): convert it only if you are sure, else leave empty",
  ),
  city: text(80),
  issuer: text(120).describe(
    'The authority that issued the licence or registration, if shown (e.g. a "Licensing authority" column), else empty',
  ),
  role: z.enum(["employer", "recruiting_agency", "other"]),
});

export const DocReadingSchema = z.object({
  kind: z.enum(DOC_KINDS),
  legible: z.boolean().describe("false if the image is too blurred, cut off or dark to read"),
  country: text(2).describe("ISO 3166-1 alpha-2 code (lower case) of the country the job or company is in"),
  websiteShown: text(200).describe(
    "A web address or domain visible in the image (address bar, header), else empty",
  ),
  pageResult: z
    .enum(["result", "no_record", "error", "form_only", "not_a_page"])
    .describe(
      "A web page: result (it shows a record), no_record (the search ran and found nothing), error (an error message instead of an answer), form_only (only the search form, no answer). not_a_page for a paper document or photo",
    ),
  companies: z.array(Company),
  job: z
    .object({
      title: text(120),
      salaryAmount: z.number().describe("0 if not shown"),
      salaryCurrency: text(10),
      salaryPeriod: z.enum(["month", "week", "day", "hour", "year", "unknown"]),
      hoursPerDay: z.number().describe("0 if not shown"),
      contractMonths: z.number().describe("0 if not shown"),
    })
    .describe("The job offered; empty strings and zeros if there is no job in the document"),
  permit: z
    .object({
      issuedOn: text(20).describe(
        "The day it was issued, as YYYY-MM-DD (05/01/2026 in Europe is 2026-01-05)",
      ),
      validUntil: text(20).describe("The last day it is valid, as YYYY-MM-DD, only if a date is printed"),
      validMonths: z.number().describe("Its validity in months, only if the paper says so; 0 if not shown"),
      typeCode: text(10).describe(
        "Only the letters of its type code in the reference number (P-RM/L/N/2026/123456 → L/N); never the number itself",
      ),
    })
    .describe("Only for a work_permit; empty strings and 0 for every other document"),
  payments: z
    .array(
      z.object({
        amount: z.number().describe("0 if not shown. Write the full number: Tk 4,80,000 is 480000"),
        currency: text(10),
        purpose: text(120),
        payTo: z.enum(["company_account", "personal_account", "cash", "unknown"]),
      }),
    )
    .describe("Money the worker is asked to pay or has paid"),
  signs: z
    .array(z.object({ code: z.enum(SIGN_CODES), detail: z.string() }))
    .describe("Only warning signs you can see in the document itself, each with what you saw"),
});
export type DocReading = z.infer<typeof DocReadingSchema>;

/** Longest text kept from any field, and most items kept from each list. */
const MAX_FIELD = 300;
const MAX_ITEMS = { companies: 8, payments: 5, signs: 8 } as const;

/** Cuts a reading to sane sizes (the schema itself sets no limits; see `text`). */
export function clampReading(r: DocReading): DocReading {
  const cut = <T>(v: T): T => {
    if (typeof v === "string") return v.slice(0, MAX_FIELD) as T;
    if (Array.isArray(v)) return v.map(cut) as T;
    if (v && typeof v === "object")
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cut(x)])) as T;
    return v;
  };
  const c = cut(r);
  return {
    ...c,
    country: c.country.trim().toLowerCase().slice(0, 2),
    companies: c.companies.slice(0, MAX_ITEMS.companies),
    payments: c.payments.slice(0, MAX_ITEMS.payments),
    signs: c.signs.slice(0, MAX_ITEMS.signs),
  };
}

const INSTRUCTIONS = `You read one document that a Bangladeshi migrant worker sent to a safety helpline: a screenshot of a government company-register search, a job offer, an employment contract, a visa, a BMET permission letter, a work permit issued abroad (such as Italy's nulla osta), a demand letter, a receipt, or something else.

Transcribe what is there into the fields. Rules:
- Copy company names, numbers and status words exactly as shown. A note the register adds to a name (e.g. "- Execution Seizure in Favor of …", حجز تنفيذي) is not part of the name: leave it out of name and report it as the sign court_order_on_company. Never guess or fill in what you can't read: leave it as an empty string (or 0 for numbers).
- statusMeaning: active for words like Active, Registered, Registrata, Existing, Live, Effective, In force, نشط, قائم, فعال, ساري, Действующий, Действующая организация, or a Yes beside Registered (Saudi tax authority: "Registered with VAT: Yes"); closed for Deregistered, Struck off, Cancelled, Dissolved, مشطوب, ملغى, منتهي القيد, Ликвидирован, 폐업; in_liquidation for liquidation or winding up; suspended for suspended or frozen, 휴업; expired for an expired licence or CR. Korea's tax service (Hometax): active for 계속사업자 or a tax type such as 일반과세자 or 간이과세자 shown with no 휴업 or 폐업. A page your browser translated (e.g. Google Translate) counts the same as the original: read the translated status words the same way. A row that shows a date the company ended or its registration was annulled (e.g. "Дата прекращения деятельности", "Дата признания регистрации недействительной"): copy those words with the date into status, statusMeaning closed. Otherwise unknown.
- Several companies or entries on one page (a list of search results, or several branches of one registration number such as 11700-2 and 11700-3): one entry in companies per row, each with its own number exactly as printed (with any branch suffix), status, expiry and issuer. Never merge rows or pick one.
- nameLatin: the one field where you write something not shown: the Latin spelling of a name written only in another script. Spell what is written; never replace it with another company's name.
- kind: registry_result only for a search result on a government register or authority's own page; a search engine, social media or a news page is other.
- kind: permission_letter only for a letter from Bangladesh's BMET or its ministry. A paper in which another country's authority allows an employer to hire a foreign worker (Italy's "Nulla Osta al lavoro", a work permit, a calling visa approval) is work_permit; fill in permit for it.
- websiteShown: only an address you can actually see in the image.
- A list of search results: one entry in companies per row, top to bottom (at most 8), each with its own number, name, status and issuer.
- pageResult: error for a message such as تعذر التحقق من طلبك ("your request could not be verified"), "try again", "invalid captcha", "session expired". no_record for "no records found", "not registered", لا توجد نتائج, 국세청에 등록되어 있지 않은 사업자등록번호.
- On a search page, take company details only from the answer the page gives, never from the search box or form fields: those are only what the person typed. With no answer (error, form_only), leave companies empty.
- Do not copy any person's name, or any passport, national ID, visa, phone or bank account number. Company details only.
- signs: only what the document itself shows (e.g. fees to be paid into a person's own account, a visit or tourist visa for a job, edits or mismatched fonts on numbers or names, an employer name that differs between two places, the employer or agency keeping the worker's passport, a payment with no receipt, a seizure, attachment, freeze or other court order noted on the company's register record). Do not judge whether the document is genuine.
- If the image is unreadable, set legible to false and leave the rest empty.
- Empty means "" for text and 0 for numbers.`;

export interface ReadInput {
  data: Uint8Array;
  mediaType: ReadableType;
  /** Text the person sent with the file (a caption), as context only. */
  caption?: string;
}

export interface ReadResult {
  reading: DocReading;
  costUsd: number;
}

export interface DocReader {
  read(input: ReadInput): Promise<ReadResult>;
}

export interface AiDocReaderOptions {
  model: LanguageModel;
  timeoutMs: number;
}

export class AiDocReader implements DocReader {
  private readonly opts: AiDocReaderOptions;

  constructor(opts: AiDocReaderOptions) {
    this.opts = opts;
  }

  async read(input: ReadInput): Promise<ReadResult> {
    const caption = input.caption?.trim()
      ? `The person wrote with it (context only, may be wrong): "${input.caption.trim().slice(0, 300)}"`
      : "No message came with it.";
    const result = await generateText({
      model: this.opts.model,
      output: Output.object({ schema: DocReadingSchema }),
      system: INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: [
            { type: "file", data: input.data, mediaType: input.mediaType },
            { type: "text", text: caption },
          ],
        },
      ],
      temperature: 0,
      maxOutputTokens: 4000,
      // Two retries with back-off on rate limits and provider errors; the timeout covers all of them.
      maxRetries: 2,
      abortSignal: AbortSignal.timeout(this.opts.timeoutMs),
    });
    return { reading: clampReading(result.output), costUsd: costOf(result.providerMetadata) };
  }
}
