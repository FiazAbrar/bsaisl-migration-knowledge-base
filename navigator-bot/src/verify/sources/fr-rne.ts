/**
 * France: the State's open company search API (API Recherche d'entreprises, run by the Annuaire des
 * Entreprises team). Open access, no key. Official record (data.gouv.fr, read 2 Dec 2026): "7 appels /
 * seconde", which the administration may lower; leaves out companies that opted out of publication
 * ("non-diffusibles") and those refused entry in the trade register (RCS).
 * People's names: sole traders' records carry a person's name; nothing of the dirigeants list is read.
 */

import { z } from "zod";
import { digitsOnly, luhnValid } from "../core/ids.ts";
import type {
  RegistryRecord,
  SearchQuery,
  SearchResult,
  Source,
  SourceContext,
  SourceManifest,
} from "../types.ts";

const BASE = "https://recherche-entreprises.api.gouv.fr";
const PER_PAGE = 20;

export const manifest: SourceManifest = {
  id: "fr-rne",
  version: "2",
  country: "fr",
  kind: "registry",
  name: {
    en: "French company directory (Annuaire des Entreprises, French government)",
    bn: "ফ্রান্সের কোম্পানি তালিকা (Annuaire des Entreprises, ফরাসি সরকার)",
  },
  publicUrl: "https://annuaire-entreprises.data.gouv.fr/",
  access: "api",
  needsKey: false,
  searchBy: { number: true, name: true },
  numberFormats: [
    {
      // Ask for the 9-digit SIREN: a 14-digit SIRET is accepted but, being card-length, is still masked in chat.
      label: { en: "SIREN (9 digits)", bn: "SIREN (৯ সংখ্যা)" },
      // A number standing on its own: not 9 digits cut out of a longer run (a pasted phone number).
      find: /(?<![\d+][ .]?)(?<!\d)\b\d(?:[ .]?\d){8}(?:(?:[ .]?\d){5})?\b(?![ .]?\d)/,
      normalise: (raw) => {
        const d = digitsOnly(raw);
        if (d.length === 9 && luhnValid(d)) return d;
        // SIRET → its company's SIREN; both check digits must hold.
        if (d.length === 14 && luhnValid(d) && luhnValid(d.slice(0, 9))) return d.slice(0, 9);
        return undefined;
      },
    },
  ],
  scripts: ["latin"],
  coverage: {
    en: "This directory leaves out companies that chose not to publish their details (many sole traders) and companies refused by the trade register.",
    bn: "এই তালিকায় যেসব প্রতিষ্ঠান তথ্য প্রকাশ না করার সিদ্ধান্ত নিয়েছে (অনেক একক মালিকানার ব্যবসা) এবং যাদের ট্রেড রেজিস্টার নিবন্ধন বাতিল হয়েছে, তারা থাকে না।",
  },
  statusMap: { A: "active", C: "closed" },
  rateLimit: { perSecond: 2 },
  dailyBudget: 20_000,
  hosts: ["recherche-entreprises.api.gouv.fr"],
  terms: {
    url: "https://www.data.gouv.fr/dataservices/api-recherche-dentreprises",
    licence: "Open access (data.gouv.fr access_type: open); Sirene data under Licence Ouverte 2.0",
    reviewedOn: "2026-12-02",
    automationAllowed: true,
    note: "Published limit 7 calls/second, may be lowered under load; we use 2.",
  },
  healthCheck: { number: "380129866", expectId: "380129866" },
  enabled: true,
};

const nullableText = z.string().nullable().optional();
/** The parts of the API's reply we read, checked: anything else in the reply is ignored. */
const ApiResult = z.object({
  siren: z.string(),
  nom_complet: nullableText,
  nom_raison_sociale: nullableText,
  sigle: nullableText,
  etat_administratif: nullableText,
  date_creation: nullableText,
  nature_juridique: nullableText,
  /** "O" = published; anything else ("P", partly hidden) is treated as hidden. */
  statut_diffusion: nullableText,
  siege: z.object({ adresse: nullableText, libelle_commune: nullableText }).nullable().optional(),
});
const ApiResponse = z.object({ results: z.array(ApiResult), total_results: z.number().optional() });
type ApiResult = z.infer<typeof ApiResult>;

const HIDDEN = "Details not published (non-diffusible)";

function toRecord(r: ApiResult, ctx: SourceContext): RegistryRecord {
  const name = r.nom_raison_sociale || r.nom_complet;
  const published = r.statut_diffusion == null || r.statut_diffusion === "O";
  if (!name || !published) {
    // The register has this number but shows no details: a company that chose not to publish them.
    // Its status can't be read, so it is "unknown" (couldn't confirm), never "not in the register".
    return {
      name: "",
      id: r.siren,
      status: "unknown",
      statusRaw: HIDDEN,
      sourceUrl: `https://annuaire-entreprises.data.gouv.fr/entreprise/${r.siren}`,
      fetchedAt: ctx.now().toISOString(),
    };
  }
  const raw = r.etat_administratif ?? "";
  const status = manifest.statusMap[raw];
  if (!status) ctx.onUnmappedStatus(manifest.id, raw);
  return {
    name,
    id: r.siren,
    ...(r.nature_juridique ? { legalForm: r.nature_juridique } : {}),
    status: status ?? "unknown",
    statusRaw: raw === "A" ? "Active (A)" : raw === "C" ? "Cessée / closed (C)" : raw || "unknown",
    ...(r.siege?.adresse ? { address: r.siege.adresse } : {}),
    ...(r.siege?.libelle_commune ? { town: r.siege.libelle_commune } : {}),
    ...(r.date_creation ? { incorporatedOn: r.date_creation } : {}),
    // An acronym is kept for display only: "SNCF" typed by someone must not count as an exact name match.
    ...(r.sigle ? { extra: { acronym: r.sigle } } : {}),
    sourceUrl: `https://annuaire-entreprises.data.gouv.fr/entreprise/${r.siren}`,
    fetchedAt: ctx.now().toISOString(),
  };
}

async function search(query: SearchQuery, ctx: SourceContext): Promise<SearchResult> {
  const q = query.number ?? query.name;
  if (!q) return { records: [] };
  const url = `${BASE}/search?${new URLSearchParams({ q, per_page: String(PER_PAGE), page: "1" })}`;
  const parsed = ApiResponse.safeParse(await ctx.http.json<unknown>(manifest.id, url));
  if (!parsed.success) throw new Error("Unexpected reply from the French API");
  const records = parsed.data.results.map((r) => toRecord(r, ctx));
  if (query.number) return { records: records.filter((r) => r.id === query.number) };
  // A name search: records without a name can't match a name.
  return {
    records: records.filter((r) => r.name),
    ...(parsed.data.total_results !== undefined ? { total: parsed.data.total_results } : {}),
  };
}

export const frRne: Source = { manifest, search };
