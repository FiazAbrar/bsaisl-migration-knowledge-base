/**
 * Serbia: the Business Registers Agency's (APR) open-data register of companies, downloaded whole and
 * searched locally (company-verification/research/serbia-russia-belarus.md § Serbia, re-read 6 Dec 2026).
 * GET https://openapi.apr.gov.rs/api/opendata/companies returns one JSON document (58 MB, 134,203 companies
 * on 6 Dec 2026, cut-off 2026-11-30): {"DatumPreseka": date, "Podaci": {"<matični broj>": {PoslovnoIme,
 * NazivOpstine, NazivStatus, DatumOsnivanja, NazivPravneForme, …}}}. There is no per-company query, and
 * APR's own search site blocks programs, so the bot loads the file monthly (bulk.ts).
 *
 * Licence: Serbian Open Data Licence (data.gov.rs/sr/terms): re-use "for commercial and non-commercial
 * purposes" with the source, the download date and URL cited.
 *
 * The file holds active companies and those in liquidation or bankruptcy only: closed or struck-off
 * companies and sole traders are left out, so a number missing here is "couldn't confirm", never a red flag.
 * The server sends its certificate without the intermediate, so the intermediate is supplied below (from
 * the certificate's own AIA address, crt.sectigo.com; valid to 2034). Verification stays on.
 */
import type { Readable } from "node:stream";
import type {
  BulkContext,
  RegistryRecord,
  SearchQuery,
  Source,
  SourceManifest,
  StoredRow,
} from "../types.ts";
import { mapStatus, searchLocal } from "./local.ts";

const URL_DUMP = "https://openapi.apr.gov.rs/api/opendata/companies";

/** "SSL2BUY EMEA RSA Domain Validation Secure Server CA", issued by Sectigo Public Server Authentication Root R46. */
const APR_INTERMEDIATE = `-----BEGIN CERTIFICATE-----
MIIGSzCCBDOgAwIBAgIRAJvUQHUeRiPp62D8LGqVNMcwDQYJKoZIhvcNAQEMBQAw
XzELMAkGA1UEBhMCR0IxGDAWBgNVBAoTD1NlY3RpZ28gTGltaXRlZDE2MDQGA1UE
AxMtU2VjdGlnbyBQdWJsaWMgU2VydmVyIEF1dGhlbnRpY2F0aW9uIFJvb3QgUjQ2
MB4XDTI0MDczMTAwMDAwMFoXDTM0MDczMDIzNTk1OVowZjELMAkGA1UEBhMCQUUx
GTAXBgNVBAoTEFNTTDJCVVkgRU1FQSBMTEMxPDA6BgNVBAMTM1NTTDJCVVkgRU1F
QSBSU0EgRG9tYWluIFZhbGlkYXRpb24gU2VjdXJlIFNlcnZlciBDQTCCAaIwDQYJ
KoZIhvcNAQEBBQADggGPADCCAYoCggGBALsbge3dwtQ6DNyJOcsZ+ZNJw/wpFgoW
xtz5f07UlYcc5ob1YU5hUbwTdfCHl3p2NiIjYedo2jb0qmgD8x0fycJ4yNG0hQRy
ptIUSkzyCEfG5QbNLK8osOPq/b274qVYuh7FeGk08JO050i7yJdUyYT3FlrTr/BA
hy2ckfwu27j63NVWzmT+piryjtCa2md1Txpmn0P2JedZKdzO3nopLYrvQ7ulxh0k
kZFG0QJbTwIC2miuExxTsLfr88dy2OiArQ7mts4aJJTWGxKGP14qTQiv9La5GUwV
y1j4tSxMVJtrQyhdXrAqydo7Z/CP8Crw/5aUlK1DRu7kTQ36S2CJD1M65h7sYaZc
TuXUGcgmeQXBeVsUYPQB7jsrkgaZLEwliyrWF8YUJcYfYHzKqb5TVuMljDsKLweI
1dowbB6B21QpWHwf0n2kCJPR0R2daKClSR9cVi/WyyMBy7zBnMVW6XvfQqH6qrs3
7oGjZhS+XmzgIJIrW9+G46zhw02QiyclLQIDAQABo4IBeTCCAXUwHwYDVR0jBBgw
FoAUVnNYZJX5khqwEioEYnmhQBWIIUkwHQYDVR0OBBYEFIFZSMm65QBv37f/UMWr
793m5K6QMA4GA1UdDwEB/wQEAwIBhjASBgNVHRMBAf8ECDAGAQH/AgEAMB0GA1Ud
JQQWMBQGCCsGAQUFBwMBBggrBgEFBQcDAjATBgNVHSAEDDAKMAgGBmeBDAECATBU
BgNVHR8ETTBLMEmgR6BFhkNodHRwOi8vY3JsLnNlY3RpZ28uY29tL1NlY3RpZ29Q
dWJsaWNTZXJ2ZXJBdXRoZW50aWNhdGlvblJvb3RSNDYuY3JsMIGEBggrBgEFBQcB
AQR4MHYwTwYIKwYBBQUHMAKGQ2h0dHA6Ly9jcnQuc2VjdGlnby5jb20vU2VjdGln
b1B1YmxpY1NlcnZlckF1dGhlbnRpY2F0aW9uUm9vdFI0Ni5wN2MwIwYIKwYBBQUH
MAGGF2h0dHA6Ly9vY3NwLnNlY3RpZ28uY29tMA0GCSqGSIb3DQEBDAUAA4ICAQAI
Lv4hSPNBcCiZPejKD1/xCJsZjLEHiQDEMCABEQ3wzmdKlCGxeKBhyi46URu0BKLY
SoDHT/qXa1QOxt8lUYn1LkGwiN2jWgUn8UK3VloGxmHgKQ9OuAH893TyQNktvZLr
35Ve9qREIBlBNtfNlwqBsm2Z3Vyzd1r+iZJioqG63dSx29Tm9YUcRPzkFXEsrWvp
3uTpSWWnSEo7FPEKk66RuCy1qDViOuAB5DOAWdM/dB5OL52UxisLf91EvZfZHOu2
G5KVA45DvXi7Jmgq/9zL9hM74ziNAudWjruOE/cPfPr2HbW5MTXcmcMctSXy93Df
RqIXoMVHj5ZrZRpxO6vvxNm6wxyizkqOg6WndgTFa13o0Tmva6fVzqVsdm06lNT1
dQA8tu7c+fdWw98ZIUSNeR9S0b/Rzjl0nr0mITVliDwJJhfsPjijLaCLCXBQqA1h
nYTWaGt1HYWEVK0L0SpZRqPcBa15QMHX3Y6wd3nNcRrU2OkgMHox0pKnuhbsVblM
wf5onD0m/CIPJ2pIEKn60Pv8oAXVk19hwHA8IhzSZi8u9atuNJC5vjDj2Uo9bUW1
UJj7MuKhTihTxYlaib8dh1Oq6k9S6AISeQJFgz/eEYPqyTm+irLaFMM/S6eg9M84
J/LdTC0VaJ+lSR+7k+6h3usVo1OXybt5lV9hC+Ymqg==
-----END CERTIFICATE-----
`;

/** Serbian Cyrillic → the official Latin alphabet (one fixed letter for each). */
const SR_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  ђ: "đ",
  е: "e",
  ж: "ž",
  з: "z",
  и: "i",
  ј: "j",
  к: "k",
  л: "l",
  љ: "lj",
  м: "m",
  н: "n",
  њ: "nj",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  ћ: "ć",
  у: "u",
  ф: "f",
  х: "h",
  ц: "c",
  ч: "č",
  џ: "dž",
  ш: "š",
};

/** "НОВИ САД" → "Novi Sad", "Београд (град)" → "Beograd (grad)": each word capitalised as the register has it. */
export function srLatin(text: string): string {
  return text.replace(/\p{L}+/gu, (word) => {
    const latin = [...word.toLowerCase()].map((ch) => SR_LATIN[ch] ?? ch).join("");
    const capital = word[0] !== word[0]?.toLowerCase();
    return capital ? latin[0]?.toUpperCase() + latin.slice(1) : latin;
  });
}

const STATUS_GLOSS: Record<string, Record<"en" | "bn", string>> = {
  Активан: { en: "active", bn: "সক্রিয়" },
  "У ликвидацији": { en: "in liquidation", bn: "অবসায়ন চলছে" },
  "У принудној ликвидацији": { en: "in forced liquidation", bn: "বাধ্যতামূলক অবসায়ন চলছে" },
  "У стечају": { en: "in bankruptcy", bn: "দেউলিয়া প্রক্রিয়ায়" },
};

/** Municipalities of the cities of Belgrade and Niš, by their Latin name: the city is added to the gloss. */
const BELGRADE = new Set([
  "Barajevo",
  "Voždovac",
  "Vračar",
  "Grocka",
  "Zvezdara",
  "Zemun",
  "Lazarevac",
  "Mladenovac",
  "Novi Beograd",
  "Obrenovac",
  "Palilula (Beograd)",
  "Rakovica",
  "Savski Venac",
  "Sopot",
  "Stari Grad",
  "Surčin",
  "Čukarica",
  "Beograd (grad)",
]);
const NIS = new Set(["Medijana", "Palilula (Niš)", "Pantelej", "Crveni Krst", "Niška Banja", "Niš (grad)"]);
/** Bangla names of the cities with the most companies. */
const CITY_BN: Record<string, string> = {
  "Novi Sad": "নোভি সাদ",
  Subotica: "সুবোতিৎসা",
  Kragujevac: "ক্রাগুয়েভাৎস",
  Pančevo: "পানচেভো",
  Čačak: "চাচাক",
  Šabac: "শাবাৎস",
  Kraljevo: "ক্রালিয়েভো",
  Zrenjanin: "জ্রেনিয়ানিন",
  "Novi Pazar": "নোভি পাজার",
  Valjevo: "ভালিয়েভো",
  Kruševac: "ক্রুশেভাৎস",
  Leskovac: "লেস্কোভাৎস",
  Smederevo: "স্মেদেরেভো",
  Sombor: "সোম্বর",
};

/** The meaning of a status word, or a municipality's Latin name with its city: "НОВИ БЕОГРАД (Novi Beograd, Belgrade)". */
function glossRs(word: string, lang: "en" | "bn"): string | undefined {
  const status = STATUS_GLOSS[word];
  if (status) return status[lang];
  if (!/[Ѐ-ӿ]/.test(word)) return undefined;
  const latin = srLatin(word);
  const city = BELGRADE.has(latin)
    ? { en: "Belgrade", bn: "বেলগ্রেড" }
    : NIS.has(latin)
      ? { en: "Niš", bn: "নিশ" }
      : CITY_BN[latin]
        ? { en: "", bn: CITY_BN[latin] as string }
        : undefined;
  return city?.[lang] ? `${latin}, ${city[lang]}` : latin;
}

export const manifest: SourceManifest = {
  id: "rs-apr",
  version: "1",
  country: "rs",
  kind: "registry",
  name: {
    en: "Serbian company register (APR open data)",
    bn: "সার্বিয়ার কোম্পানি নিবন্ধন (APR ওপেন ডেটা)",
  },
  publicUrl: "https://pretraga2.apr.gov.rs/unifiedentitysearch",
  access: "file",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      label: {
        en: "Matični broj, the registration number (8 digits, e.g. 17162543)",
        bn: "মাতিচনি ব্রয় (Matični broj), নিবন্ধন নম্বর (8 সংখ্যা, যেমন 17162543)",
      },
      find: /\b\d{8}\b/,
      normalise: (raw) => {
        const d = raw.replace(/[\s.-]/g, "");
        return /^\d{8}$/.test(d) ? d : undefined;
      },
    },
  ],
  scripts: ["latin"],
  coverage: {
    en: "APR's open list has every Serbian company that is active, in liquidation or in bankruptcy. It leaves out companies that were closed or struck off, and sole traders (preduzetnici). It is updated about once a month.",
    bn: "APR-এর খোলা তালিকায় সার্বিয়ার সব সক্রিয় কোম্পানি, আর যেগুলো অবসায়ন (liquidation) বা দেউলিয়া প্রক্রিয়ায় আছে, সেগুলো থাকে। বন্ধ বা বাতিল হওয়া কোম্পানি আর একক মালিকানার ব্যবসা (preduzetnici) থাকে না। মাসে প্রায় একবার হালনাগাদ হয়।",
  },
  weakNumberMiss: {
    en: "APR's open list leaves out closed and struck-off companies, sole traders and companies registered in the last few weeks. Before paying, ask the agency for the company's APR extract (izvod) and check the number on it.",
    bn: "APR-এর খোলা তালিকায় বন্ধ বা বাতিল হওয়া কোম্পানি, একক মালিকানার ব্যবসা আর গত কয়েক সপ্তাহে নিবন্ধিত কোম্পানি থাকে না। টাকা দেওয়ার আগে এজেন্সির কাছে কোম্পানির APR নিবন্ধন সনদ (izvod) চান এবং তাতে নম্বরটি মিলিয়ে দেখুন।",
  },
  foundCaveat: {
    en: "APR's open list is updated about once a month, so a change in the last few weeks may not show.",
    bn: "APR-এর খোলা তালিকা মাসে প্রায় একবার হালনাগাদ হয়, তাই গত কয়েক সপ্তাহের পরিবর্তন না-ও দেখা যেতে পারে।",
  },
  gloss: glossRs,
  statusMap: {
    Активан: "active",
    "У ликвидацији": "distressed",
    "У принудној ликвидацији": "distressed",
    "У стечају": "distressed",
  },
  // Searches are local; the only call out is the monthly download.
  rateLimit: { perSecond: 10 },
  dailyBudget: 100_000,
  hosts: ["openapi.apr.gov.rs"],
  terms: {
    url: "https://data.gov.rs/sr/terms/",
    licence: "Serbian Open Data Licence (cite source, date and URL)",
    reviewedOn: "2026-12-04",
    automationAllowed: true,
    note: "Open-data API listed on data.gov.rs by APR (EU high-value dataset). Re-checked reachable 6 Dec 2026.",
  },
  healthCheck: { number: "17162543", expectId: "17162543" },
  enabled: true,
};

interface AprCompany {
  PoslovnoIme?: string;
  NazivOpstine?: string;
  NazivStatus?: string;
  DatumOsnivanja?: string;
  NazivPravneForme?: string;
}

/**
 * Reads APR's one big JSON object a company at a time, so the 58 MB file never sits in memory whole.
 * Depth 1 is the root ({"DatumPreseka", "Podaci"}), depth 2 the "Podaci" object, depth 3 one company.
 */
export async function* readCompanies(
  chunks: AsyncIterable<Uint8Array | string>,
  onDate: (date: string) => void,
): AsyncGenerator<[string, AprCompany]> {
  const decoder = new TextDecoder();
  let depth = 0;
  let inString = false;
  let escaped = false;
  let capturing = false;
  let str = "";
  let lastString = "";
  let dateNext = false;
  let key = "";
  let obj = "";
  let finished = false;
  for await (const chunk of chunks) {
    const text = typeof chunk === "string" ? chunk : decoder.decode(chunk, { stream: true });
    let from = depth >= 3 ? 0 : -1;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (c === "\\") escaped = true;
        else if (c === '"') {
          inString = false;
          if (capturing) {
            capturing = false;
            lastString = str;
            if (depth === 1 && dateNext) {
              onDate(str);
              dateNext = false;
            } else if (depth === 1 && str === "DatumPreseka") dateNext = true;
          }
          continue;
        }
        if (capturing) str += c;
        continue;
      }
      if (c === '"') {
        inString = true;
        if (depth <= 2) {
          capturing = true;
          str = "";
        }
      } else if (c === "{") {
        depth++;
        if (depth === 3) {
          key = lastString;
          from = i;
          obj = "";
        }
      } else if (c === "}") {
        if (depth === 3) {
          obj += text.slice(from, i + 1);
          from = -1;
          yield [key, JSON.parse(obj) as AprCompany];
          obj = "";
        }
        depth--;
        if (depth === 0) finished = true;
      }
    }
    if (depth >= 3 && from >= 0) obj += text.slice(from);
  }
  if (!finished) throw new Error("APR file ended early");
}

async function* rows(ctx: BulkContext): AsyncGenerator<StoredRow> {
  const body = await ctx.download(URL_DUMP, { ca: APR_INTERMEDIATE });
  for await (const [id, c] of readCompanies(body as Readable, (d) => ctx.setDataDate(d))) {
    if (!/^\d{8}$/.test(id) || !c.PoslovnoIme) continue;
    yield {
      id,
      name: c.PoslovnoIme,
      statusRaw: c.NazivStatus ?? "",
      ...(c.NazivPravneForme ? { legalForm: c.NazivPravneForme } : {}),
      ...(c.NazivOpstine ? { town: c.NazivOpstine } : {}),
      ...(c.DatumOsnivanja ? { incorporatedOn: c.DatumOsnivanja } : {}),
    };
  }
}

export const rsApr: Source = {
  manifest,
  bulk: { maxAgeDays: 31, rows },
  search(query: SearchQuery, ctx) {
    return searchLocal(
      rsApr,
      query,
      ctx,
      (r, fetchedAt): RegistryRecord => ({
        name: r.name,
        id: r.id,
        ...(r.legalForm ? { legalForm: r.legalForm } : {}),
        status: mapStatus(rsApr, r.statusRaw, ctx),
        statusRaw: r.statusRaw || "?",
        ...(r.town ? { town: r.town } : {}),
        ...(r.incorporatedOn ? { incorporatedOn: r.incorporatedOn } : {}),
        sourceUrl: manifest.publicUrl,
        fetchedAt,
      }),
    );
  },
};
