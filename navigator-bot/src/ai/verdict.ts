/**
 * The AI's verdict on a document (record_risk), shown as a fixed risk line at the top of its reply. The AI
 * decides the risk; code only writes the line, so every reply about a document starts the same way and the
 * verdict can be counted. The fixed checks (src/docs/assess.ts) are evidence the AI weighs, not a floor.
 */
import type { Lang } from "../verify/types.ts";

export type AgentRisk = "high" | "medium" | "no_signs" | "cannot_assess";

const LINE: Record<Lang, Record<AgentRisk, string>> = {
  bn: {
    high: "🚩 *ঝুঁকি: বেশি*",
    medium: "⚠️ *ঝুঁকি: মাঝারি, সতর্কসংকেত আছে*",
    no_signs: "✅ *বড় কোনো সতর্কসংকেত দেখা যায়নি*",
    cannot_assess: "❔ *এই কাগজ দেখে ঝুঁকি বলা যাচ্ছে না*",
  },
  en: {
    high: "🚩 *Risk: high*",
    medium: "⚠️ *Risk: medium, warning signs*",
    no_signs: "✅ *No major warning signs seen*",
    cannot_assess: "❔ *Can't judge the risk from this document*",
  },
};

/** The AI's verdict, or cannot_assess when it gave none. */
export function riskOf(agentRisk: AgentRisk | undefined): AgentRisk {
  return agentRisk ?? "cannot_assess";
}

/** The risk line, then the AI's reply. */
export function withVerdict(text: string, risk: AgentRisk, lang: Lang): string {
  return [LINE[lang][risk], text.trim()].filter(Boolean).join("\n\n");
}
