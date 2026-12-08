/**
 * Japan: the National Tax Agency's Corporate Number Publication Site (国税庁法人番号公表サイト), read by
 * corporate number (法人番号, 13 digits) through its public record page
 * (company-verification/research/east-south-asia.md § Japan, route 3; tested 8 Dec 2026):
 * GET https://www.houjin-bangou.nta.go.jp/henkorireki-johoto.html?selHouzinNo=<13 digits>. No key, login,
 * cookie or CAPTCHA. The page gives the name (商号又は名称), head-office address, the English name and
 * address when the company registered them, and a 状態 (state) line only when the record is closed
 * (登記記録の閉鎖等, with the cause). A number it doesn't know gives "対象の法人番号は存在しません".
 *
 * Name search is not used: the site's search form needs its own session and names are in Japanese.
 * It comes with the NTA Web-API, which needs a free application ID (2 weeks to a month to issue).
 *
 * Terms (https://www.houjin-bangou.nta.go.jp/riyokiyaku/, read 8 Dec 2026): the site's content may be used
 * under the Public Data License 1.0 (CC BY compatible), citing "国税庁法人番号公表サイト（国税庁）" with the
 * page URL, and saying when it was processed. The answer names the site and links the record page.
 *
 * Coverage: every company registered in Japan (and foreign companies registered there). Sole proprietors
 * have no corporate number. A company that is dissolved but still being wound up shows as open until its
 * record is closed.
 */
import { z } from "zod";
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  SourceManifest,
} from "../types.ts";
import { cellText } from "./html.ts";

const SITE = "https://www.houjin-bangou.nta.go.jp";
const recordUrl = (n: string) => `${SITE}/henkorireki-johoto.html?selHouzinNo=${n}`;

/** The status shown when the record has no 状態 line: the corporate number is published and not closed. */
export const OPEN = "公表中（閉鎖なし）";

/** The 13-digit corporate number's first digit is a check digit over the other 12. */
export function validCorporateNumber(n: string): boolean {
  if (!/^\d{13}$/.test(n)) return false;
  const base = n.slice(1);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = Number(base[11 - i]);
    sum += digit * (i % 2 === 0 ? 1 : 2);
  }
  return Number(n[0]) === 9 - (sum % 9);
}

/** Full-width digits and spaces or dashes in a typed number evened out. */
export function normaliseCorporateNumber(raw: string): string | undefined {
  const d = raw.normalize("NFKC").replace(/[\s.\-‐ー－]/g, "");
  return validCorporateNumber(d) ? d : undefined;
}

const CLOSED_CAUSES: Record<string, Record<"en" | "bn", string>> = {
  清算の結了等: { en: "liquidation completed", bn: "অবসায়ন শেষ" },
  合併による解散等: { en: "dissolved by merger", bn: "একীভূত হয়ে বিলুপ্ত" },
  登記官による閉鎖: { en: "closed by the registrar", bn: "নিবন্ধক বন্ধ করেছেন" },
  その他の清算の結了等: { en: "other completion of liquidation", bn: "অন্যভাবে অবসায়ন শেষ" },
};

function glossJp(word: string, lang: "en" | "bn"): string | undefined {
  if (word === OPEN)
    return lang === "en" ? "registered; the record is not closed" : "নিবন্ধিত; রেকর্ড বন্ধ করা হয়নি";
  const closed = word.match(/^登記記録の閉鎖等(?:（(.+)）)?$/);
  if (closed) {
    const cause = closed[1] ? CLOSED_CAUSES[closed[1]]?.[lang] : undefined;
    const head = lang === "en" ? "record closed" : "রেকর্ড বন্ধ";
    return cause ? `${head}: ${cause}` : head;
  }
  return undefined;
}

export const manifest: SourceManifest = {
  id: "jp-nta",
  version: "1",
  country: "jp",
  kind: "registry",
  name: {
    en: "Japan National Tax Agency, Corporate Number Publication Site (国税庁法人番号公表サイト)",
    bn: "জাপানের জাতীয় কর সংস্থা (NTA), কর্পোরেট নম্বর প্রকাশ সাইট (国税庁法人番号公表サイト)",
  },
  publicUrl: SITE,
  access: "http",
  needsKey: false,
  searchBy: { number: true, name: false },
  numberFormats: [
    {
      label: {
        en: "Corporate number, 法人番号 (13 digits, e.g. 5010001008846)",
        bn: "কর্পোরেট নম্বর, 法人番号 (13 সংখ্যা, যেমন 5010001008846)",
      },
      find: /(?<!\d)\d{13}(?!\d)/,
      normalise: normaliseCorporateNumber,
      // 13 digits, as long as an old NID: kept from masking only at Japan's number question, check digit valid.
      long: true,
    },
  ],
  scripts: ["local", "latin"],
  coverage: {
    en: "The National Tax Agency publishes every company registered in Japan by its 13-digit corporate number (法人番号). The bot checks Japan by this number only: ask the employer or the agency for it (it is on the company's registration and tax papers). Sole proprietors, such as many small farms, have no corporate number.",
    bn: "জাপানের জাতীয় কর সংস্থা (NTA) জাপানে নিবন্ধিত প্রতিটি কোম্পানি 13 সংখ্যার কর্পোরেট নম্বর (法人番号) দিয়ে প্রকাশ করে। বট জাপানের কোম্পানি শুধু এই নম্বর দিয়ে যাচাই করে: নিয়োগকর্তা বা এজেন্সির কাছে নম্বরটি চান (কোম্পানির নিবন্ধন ও করের কাগজে থাকে)। একক মালিকের ব্যবসার (যেমন অনেক ছোট খামার) কর্পোরেট নম্বর থাকে না।",
  },
  foundCaveat: {
    en: "The NTA site shows only that the company is registered and its record is not closed (a company being wound up still looks open). It does not show whether the company may hire foreign workers: for technical intern training, also check the supervising organisation on OTIT's list; for Specified Skilled Worker jobs, the support organisation on the Immigration Services Agency's list. Source: 国税庁法人番号公表サイト（国税庁）, read and summarised by the bot.",
    bn: "NTA সাইট শুধু দেখায় যে কোম্পানিটি নিবন্ধিত এবং তার রেকর্ড বন্ধ হয়নি (বিলুপ্তির প্রক্রিয়ায় থাকা কোম্পানিও খোলা দেখায়)। কোম্পানি বিদেশি কর্মী নিতে পারে কি না, তা দেখায় না: টেকনিক্যাল ইন্টার্ন ট্রেনিংয়ের জন্য OTIT-এর তালিকায় তত্ত্বাবধায়ক সংস্থাটিও দেখুন; Specified Skilled Worker চাকরির জন্য ইমিগ্রেশন সার্ভিসেস এজেন্সির তালিকায় সহায়তা সংস্থাটি দেখুন। উৎস: 国税庁法人番号公表サイト（国税庁）, বট পড়ে সংক্ষেপ করেছে।",
  },
  gloss: glossJp,
  statusMap: {
    [OPEN]: "active",
    登記記録の閉鎖等: "closed",
    "登記記録の閉鎖等（清算の結了等）": "closed",
    "登記記録の閉鎖等（合併による解散等）": "closed",
    "登記記録の閉鎖等（登記官による閉鎖）": "closed",
    "登記記録の閉鎖等（その他の清算の結了等）": "closed",
  },
  rateLimit: { perSecond: 1 },
  dailyBudget: 500,
  hosts: ["www.houjin-bangou.nta.go.jp"],
  terms: {
    url: "https://www.houjin-bangou.nta.go.jp/riyokiyaku/",
    licence:
      "Public Data License 1.0 (cite 国税庁法人番号公表サイト（国税庁） and the page URL; say it was processed)",
    reviewedOn: "2026-12-08",
    automationAllowed: true,
    note: "Site terms allow re-use of its content under PDL 1.0; they set no rule against reading single record pages by program. One page per check, at most 1 a second. The Web-API (needs an application ID) has its own terms, not used yet.",
  },
  healthCheck: { number: "5010001008846", expectId: "5010001008846" },
  enabled: true,
};

const Record_ = z.object({
  id: z.string().regex(/^\d{13}$/),
  name: z.string().min(1),
  address: z.string(),
  enName: z.string(),
  enAddress: z.string(),
  statusRaw: z.string().min(1),
});
type JpRecord = z.infer<typeof Record_>;

/** The value (<dd>) after the heading (<dt>) `label`, as text ("" if there is none). */
function field(html: string, label: string): string {
  const at = html.indexOf(`<dt>${label}</dt>`);
  if (at < 0) return "";
  const rest = html.slice(at + label.length + 9);
  const cell = rest.match(/^\s*<dd[^>]*>([\s\S]*?)<\/dd>/);
  return cell ? cellText(cell[1] ?? "") : "";
}

/**
 * The record on a corporate-number page, or undefined for "no such number". Throws for anything else (an
 * error page, a changed layout), so the answer is "couldn't check", never "not found".
 */
export function parseRecord(html: string): JpRecord | undefined {
  if (html.includes("対象の法人番号は存在しません")) return undefined;
  // Only the latest information, not the change history below it.
  const latestAt = html.indexOf("最新情報");
  // The page's <meta name="description"> also says 変更履歴情報: look only after the latest block starts.
  const historyAt = html.indexOf("変更履歴情報", latestAt);
  if (latestAt < 0) throw new Error("Unexpected reply from the NTA corporate number site");
  const latest = html.slice(latestAt, historyAt >= 0 ? historyAt : undefined);
  const state = field(latest, "状態");
  const closed = state.match(/^(登記記録の閉鎖等(?:（[^）]+）)?)/);
  return Record_.parse({
    id: field(latest, "法人番号").replace(/\D/g, ""),
    name: field(latest, "商号又は名称").normalize("NFKC"),
    address: field(latest, "本店又は主たる事務所の所在地").normalize("NFKC"),
    enName: field(latest, "商号又は名称（英語表記）"),
    enAddress: field(latest, "本店又は主たる事務所の所在地（英語表記）"),
    statusRaw: state ? (closed?.[1] ?? state) : OPEN,
  });
}

function toRecord(r: JpRecord, ctx: SourceContext): RegistryRecord {
  const status = manifest.statusMap[r.statusRaw];
  if (!status) ctx.onUnmappedStatus(manifest.id, r.statusRaw);
  return {
    name: r.name,
    // The English name, when the company registered one: compared with a name typed in English, and shown
    // (most workers read only that).
    ...(r.enName ? { formerNames: [r.enName], extra: { englishName: r.enName } } : {}),
    id: r.id,
    status: status ?? "unknown",
    statusRaw: r.statusRaw,
    ...(r.enAddress || r.address ? { address: r.enAddress || r.address } : {}),
    sourceUrl: recordUrl(r.id),
    fetchedAt: ctx.now().toISOString(),
  };
}

async function search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
  if (!query.number) return { records: [] };
  const html = await ctx.http.text(manifest.id, recordUrl(query.number));
  const r = parseRecord(html);
  return { records: r && r.id === query.number ? [toRecord(r, ctx)] : [] };
}

export const jpNta: Source = { manifest, search };
