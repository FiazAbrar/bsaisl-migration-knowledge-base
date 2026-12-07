/**
 * The floor under the AI's verdict on a document. The AI judges the document as a whole (record_risk); the
 * fixed checks (src/docs/assess.ts) can only raise that verdict, never lower it. Code, not the model, writes
 * the risk line at the top of the reply, adds any red flag the AI's verdict left out, and, when nothing
 * wrong was seen, says that this is not proof the document is real.
 */
import type { DocAssessment } from "../docs/assess.ts";
import type { Lang } from "../verify/types.ts";

export type AgentRisk = "high" | "medium" | "no_signs" | "cannot_assess";

const RANK: Record<AgentRisk, number> = { no_signs: 0, cannot_assess: 1, medium: 2, high: 3 };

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

const NOT_PROOF: Record<Lang, string> = {
  bn: "এটি কাগজটি আসল হওয়ার প্রমাণ নয়: ফটো দেখে আসল-নকল নিশ্চিত হওয়া যায় না। টাকা দেওয়ার আগে যে অফিস কাগজটি দিয়েছে, তাদের অফিসিয়াল সাইট বা অফিসে যাচাই করুন।",
  en: "This is not proof the document is real: a photo can't show that. Before paying, check it with the office that issued it, on its official site or in person.",
};

const FIXED_CHECKS: Record<Lang, string> = {
  bn: "*নির্দিষ্ট যাচাইয়ে যা পাওয়া গেছে:*",
  en: "*What the fixed checks found:*",
};

/** What the fixed checks alone say, as a floor: only their warnings and red flags count. */
export function floorOf(assessment: DocAssessment | undefined): AgentRisk | undefined {
  if (!assessment) return undefined;
  if (assessment.risk === "high") return "high";
  if (assessment.risk === "medium") return "medium";
  return undefined;
}

export interface Verdict {
  risk: AgentRisk;
  /** The AI's own verdict, before the floor. */
  agentRisk: AgentRisk | undefined;
  /** True when the fixed checks raised the AI's verdict. */
  raised: boolean;
}

export function decide(agentRisk: AgentRisk | undefined, assessment: DocAssessment | undefined): Verdict {
  const own = agentRisk ?? "cannot_assess";
  const floor = floorOf(assessment);
  const risk = floor && RANK[floor] > RANK[own] ? floor : own;
  return { risk, agentRisk, raised: risk !== own };
}

/**
 * The reply around the AI's text: the risk line first; when the floor raised the verdict, the fixed checks'
 * warnings and red flags; and the "not proof" line when nothing wrong was seen.
 */
export function withVerdict(
  text: string,
  verdict: Verdict,
  assessment: DocAssessment | undefined,
  lang: Lang,
): string {
  const parts = [LINE[lang][verdict.risk], text.trim()];
  if (verdict.raised && assessment) {
    const flagged = assessment.checks.filter((c) => c.outcome === "red_flag" || c.outcome === "warning");
    if (flagged.length) {
      parts.push(
        [
          FIXED_CHECKS[lang],
          ...flagged.map((c) => `${c.outcome === "red_flag" ? "🚩" : "⚠️"} ${c.text}`),
        ].join("\n"),
      );
    }
  }
  if (verdict.risk === "no_signs") parts.push(NOT_PROOF[lang]);
  return parts.filter(Boolean).join("\n\n");
}
