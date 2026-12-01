/**
 * France: the State's open company search API (API Recherche d'entreprises, run by the Annuaire des
 * Entreprises team). Open access, no key. Official record (data.gouv.fr, read 2 Dec 2026): "7 appels /
 * seconde", which the administration may lower; leaves out companies that opted out of publication
 * ("non-diffusibles") and those refused entry in the trade register (RCS).
 * People's names: sole traders' records carry a person's name; nothing of the dirigeants list is read.
 */
import { digitsOnly, luhnValid } from "../core/ids.ts";
import type { RegistryRecord, SearchQuery, Source, SourceContext, SourceManifest } from "../types.ts";

const BASE = "https://recherche-entreprises.api.gouv.fr";

export const manifest: SourceManifest = {
  id: "fr-rne",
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
      label: { en: "SIREN (9 digits) or SIRET (14 digits)", bn: "SIREN (৯ সংখ্যা) বা SIRET (১৪ সংখ্যা)" },
      find: /\b\d(?:[ .]?\d){8}(?:(?:[ .]?\d){5})?\b/,
      normalise: (raw) => {
        const d = digitsOnly(raw);
        if (d.length === 9 && luhnValid(d)) return d;
        if (d.length === 14 && luhnValid(d)) return d.slice(0, 9); // SIRET → its company's SIREN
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

interface ApiResult {
  siren: string;
  nom_complet: string | null;
  nom_raison_sociale: string | null;
  sigle: string | null;
  etat_administratif: string | null;
  date_creation: string | null;
  nature_juridique: string | null;
  siege?: { adresse?: string | null; libelle_commune?: string | null } | null;
}

interface ApiResponse {
  results: ApiResult[];
}

function toRecord(r: ApiResult, ctx: SourceContext): RegistryRecord | undefined {
  const name = r.nom_raison_sociale || r.nom_complet;
  if (!name || !r.siren) return undefined; // an empty shell record (seen for unknown numbers)
  const raw = r.etat_administratif ?? "";
  const status = manifest.statusMap[raw];
  if (!status) ctx.onUnmappedStatus(manifest.id, raw);
  return {
    name,
    ...(r.sigle ? { formerNames: [r.sigle] } : {}),
    id: r.siren,
    ...(r.nature_juridique ? { legalForm: r.nature_juridique } : {}),
    status: status ?? "unknown",
    statusRaw: raw === "A" ? "Active (A)" : raw === "C" ? "Cessée / closed (C)" : raw || "unknown",
    ...(r.siege?.adresse ? { address: r.siege.adresse } : {}),
    ...(r.siege?.libelle_commune ? { town: r.siege.libelle_commune } : {}),
    ...(r.date_creation ? { incorporatedOn: r.date_creation } : {}),
    sourceUrl: `https://annuaire-entreprises.data.gouv.fr/entreprise/${r.siren}`,
    fetchedAt: ctx.now().toISOString(),
  };
}

async function search(query: SearchQuery, ctx: SourceContext): Promise<RegistryRecord[]> {
  const q = query.number ?? query.name;
  if (!q) return [];
  const url = `${BASE}/search?${new URLSearchParams({ q, per_page: "10", page: "1" })}`;
  const data = await ctx.http.json<ApiResponse>(manifest.id, url);
  if (!data || !Array.isArray(data.results)) throw new Error("Unexpected reply from the French API");
  const records = data.results.map((r) => toRecord(r, ctx)).filter((r): r is RegistryRecord => !!r);
  return query.number ? records.filter((r) => r.id === query.number) : records;
}

export const frRne: Source = { manifest, search };
